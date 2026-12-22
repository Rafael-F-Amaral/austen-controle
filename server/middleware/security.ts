import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';
import { getAdminApiToken, getSupabaseConfig } from '../config';

const IDENTIFIER_REGEX = /^[a-zA-Z0-9_-]+$/;

export function isValidSqlIdentifier(value: unknown): value is string {
  return typeof value === 'string' && IDENTIFIER_REGEX.test(value.trim());
}

export function normalizeIdentifier(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return IDENTIFIER_REGEX.test(trimmed) ? trimmed : null;
}

export function securityHeaders(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
  res.setHeader('X-XSS-Protection', '0');
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data: https://fonts.gstatic.com",
      "connect-src 'self' https: wss: ws:",
      "frame-ancestors 'self' http://localhost:3000 http://127.0.0.1:3000",
      "object-src 'none'",
      "base-uri 'self'",
    ].join('; ')
  );
  next();
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function createRateLimiter(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${ip}:${req.baseUrl}${req.path}`;
    const now = Date.now();
    const entry = rateBuckets.get(key);

    if (!entry || now > entry.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      if (rateBuckets.size > 5000) {
        for (const [k, v] of rateBuckets.entries()) {
          if (now > v.resetAt) rateBuckets.delete(k);
        }
      }
      next();
      return;
    }

    if (entry.count >= maxRequests) {
      res.status(429).json({ error: 'Muitas tentativas. Aguarde antes de tentar novamente.' });
      return;
    }

    entry.count += 1;
    next();
  };
}

export function safeTimingEqual(aStr: string, bStr: string): boolean {
  if (!aStr || !bStr) return false;
  const a = Buffer.from(aStr, 'utf8');
  const b = Buffer.from(bStr, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyScryptHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, expectedHex.length / 2);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: string;
}

export interface AuthenticatedRequest extends Request {
  authUser?: AuthenticatedUser;
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const header = String(req.headers.authorization || '');
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Autenticação obrigatória.' });
    return;
  }

  const token = header.slice(7).trim();
  if (!token || token === 'direct-token' || token === 'demo-token' || token === 'supa-token') {
    res.status(401).json({ error: 'Token de sessão inválido.' });
    return;
  }

  const adminToken = getAdminApiToken();
  if (adminToken && safeTimingEqual(token, adminToken)) {
    req.authUser = { id: 'admin-api', email: 'admin@austen.local', role: 'admin' };
    next();
    return;
  }

  const { url, key } = getSupabaseConfig();
  if (url && key) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const resp = await fetch(`${url.replace(/\/+$/, '')}/auth/v1/user`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          apikey: key,
        },
        signal: controller.signal,
      });

      if (resp.ok) {
        const user = (await resp.json()) as {
          id?: string;
          email?: string;
          app_metadata?: { role?: string };
          user_metadata?: { role?: string; perfil?: string };
        };
        if (user?.id && user?.email) {
          const role = String(
            user.app_metadata?.role || user.user_metadata?.role || user.user_metadata?.perfil || 'operador'
          ).toLowerCase();
          req.authUser = { id: user.id, email: user.email.toLowerCase(), role };
          next();
          return;
        }
      }
    } catch {
      res.status(503).json({ error: 'Serviço de autenticação indisponível.' });
      return;
    } finally {
      clearTimeout(timer);
    }
  }

  res.status(401).json({ error: 'Sessão inválida ou expirada.' });
}

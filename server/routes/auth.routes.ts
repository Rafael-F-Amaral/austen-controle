import { Router, type Request, type Response } from 'express';
import {
  getLogsPasswordHashes,
  getSupabaseConfig,
  getSupervisorPasswordHashes,
} from '../config';
import {
  createRateLimiter,
  hashPasswordScrypt,
  requireAuth,
  verifyScryptHash,
  type AuthenticatedRequest,
} from '../middleware/security';

export const authRouter = Router();

// Strict brute-force protection on all auth routes
authRouter.use(createRateLimiter(20, 60_000));

authRouter.post('/login', async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as { email?: string; password?: string };
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '').trim();

  if (!email || !password) {
    res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
    return;
  }

  const { url, key } = getSupabaseConfig();
  if (!url || !key) {
    res.status(503).json({ error: 'Serviço de autenticação não configurado no servidor.' });
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const resp = await fetch(`${url.replace(/\/+$/, '')}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: key,
      },
      body: JSON.stringify({ email, password }),
      signal: controller.signal,
    });

    if (!resp.ok) {
      res.status(401).json({ error: 'Credenciais inválidas.' });
      return;
    }

    const payload = (await resp.json()) as {
      access_token?: string;
      user?: {
        id?: string;
        email?: string;
        created_at?: string;
        app_metadata?: { role?: string };
        user_metadata?: { role?: string; perfil?: string; full_name?: string };
      };
    };

    if (!payload.user?.id || !payload.access_token) {
      res.status(401).json({ error: 'Falha ao validar sessão.' });
      return;
    }

    const rawRole = String(
      payload.user.app_metadata?.role ||
        payload.user.user_metadata?.role ||
        payload.user.user_metadata?.perfil ||
        'colaboradora'
    ).toLowerCase();
    const role = rawRole === 'admin' || rawRole === 'administrador' || rawRole === 'supervisor'
      ? 'admin'
      : 'colaboradora';

    res.json({
      token: payload.access_token,
      user: {
        id: payload.user.id,
        email: payload.user.email || email,
        role,
        displayName: payload.user.user_metadata?.full_name || email.split('@')[0].toUpperCase(),
        created_at: payload.user.created_at || new Date().toISOString(),
      },
    });
  } catch {
    res.status(503).json({ error: 'Serviço de autenticação indisponível.' });
  } finally {
    clearTimeout(timer);
  }
});

authRouter.post('/verify-supervisor-password', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const body = (req.body ?? {}) as { password?: string; email?: string };
  const cleanPass = String(body.password || '').trim();
  if (!cleanPass) {
    res.status(400).json({ valid: false, error: 'Senha obrigatória.' });
    return;
  }

  // 1. Server-side scrypt hash verification (fail-closed if env unset)
  const hashes = getSupervisorPasswordHashes();
  for (const storedHash of hashes) {
    if (verifyScryptHash(cleanPass, storedHash)) {
      res.json({ valid: true, email: req.authUser?.email || 'supervisor@austen.local' });
      return;
    }
  }

  // 2. Verify authenticated supervisor's password via Supabase Auth
  const { url, key } = getSupabaseConfig();
  const targetEmail = req.authUser?.email;
  if (url && key && targetEmail) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const resp = await fetch(`${url.replace(/\/+$/, '')}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: key,
        },
        body: JSON.stringify({ email: targetEmail, password: cleanPass }),
        signal: controller.signal,
      });
      if (resp.ok) {
        res.json({ valid: true, email: targetEmail });
        return;
      }
    } catch {
      res.status(503).json({ valid: false, error: 'Serviço de autenticação indisponível.' });
      return;
    } finally {
      clearTimeout(timer);
    }
  }

  res.status(401).json({ valid: false, error: 'Credencial de supervisão inválida.' });
});

authRouter.post('/verify-logs-password', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const body = (req.body ?? {}) as { password?: string };
  const cleanPass = String(body.password || '').trim();
  if (!cleanPass) {
    res.status(400).json({ valid: false, error: 'Informe a senha de acesso.' });
    return;
  }

  const hashes = getLogsPasswordHashes();
  for (const storedHash of hashes) {
    if (verifyScryptHash(cleanPass, storedHash)) {
      res.json({ valid: true, email: req.authUser?.email || 'auditor@austen.local' });
      return;
    }
  }

  const { url, key } = getSupabaseConfig();
  const targetEmail = req.authUser?.email;
  if (url && key && targetEmail) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const resp = await fetch(`${url.replace(/\/+$/, '')}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: key,
        },
        body: JSON.stringify({ email: targetEmail, password: cleanPass }),
        signal: controller.signal,
      });
      if (resp.ok) {
        res.json({ valid: true, email: targetEmail });
        return;
      }
    } catch {
      res.status(503).json({ valid: false, error: 'Serviço de autenticação indisponível.' });
      return;
    } finally {
      clearTimeout(timer);
    }
  }

  res.status(401).json({ valid: false, error: 'Acesso negado: credencial inválida ou não autorizada.' });
});

authRouter.post('/hash-supervisor-password', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  if (req.authUser?.role !== 'admin' && req.authUser?.role !== 'administrador' && req.authUser?.role !== 'supervisor') {
    res.status(403).json({ error: 'Acesso restrito a supervisores e administradores.' });
    return;
  }
  const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
  if (password.length < 8) {
    res.status(400).json({ error: 'A senha deve possuir no mínimo 8 caracteres.' });
    return;
  }
  res.json({ hash: hashPasswordScrypt(password) });
});

import type { Request, Response, NextFunction } from 'express';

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
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-XSS-Protection', '0');
  next();
}

import dotenv from 'dotenv';

dotenv.config();

/**
 * Fallback controlado para ambiente local quando SUPERVISOR_CONTINGENCY_PASSWORDS não é definida.
 */
const DEFAULT_CONTINGENCY_PASSWORDS = ['12345678', '123456', 'austen2026'];

export function getServerPort(): number {
  return Number(process.env.PORT) || 3005;
}

export function getSupabaseConfig(): { url: string | undefined; key: string | undefined } {
  return { url: undefined, key: undefined };
}

export function getContingencyPasswords(): string[] {
  const raw = process.env.SUPERVISOR_CONTINGENCY_PASSWORDS;
  if (typeof raw === 'string') {
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return DEFAULT_CONTINGENCY_PASSWORDS;
}

export function getSupabase(): null {
  return null;
}

export function isSchemaFallbackError(_error: { message?: string; code?: string } | null | undefined): boolean {
  return false;
}

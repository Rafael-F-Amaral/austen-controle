import dotenv from 'dotenv';

dotenv.config();

export function getServerPort(): number {
  return Number(process.env.PORT) || 3005;
}

export function getSupabaseConfig(): { url: string | undefined; key: string | undefined } {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim() || undefined;
  const key = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim() || undefined;
  return { url, key };
}

export function getAdminApiToken(): string {
  return (process.env.ADMIN_API_TOKEN || '').trim();
}

/**
 * Returns configured scrypt hashes for supervisor contingency verification (fail-closed: empty when unset).
 */
export function getSupervisorPasswordHashes(): string[] {
  const raw = process.env.SUPERVISOR_PASSWORD_HASHES || '';
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.startsWith('scrypt$'));
}

/**
 * Returns configured scrypt hashes for audit logs verification (fail-closed: empty when unset).
 */
export function getLogsPasswordHashes(): string[] {
  const raw = process.env.LOGS_PASSWORD_HASHES || '';
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.startsWith('scrypt$'));
}

export function getSupabase(): null {
  return null;
}

export function isSchemaFallbackError(_error: { message?: string; code?: string } | null | undefined): boolean {
  return false;
}

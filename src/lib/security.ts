/**
 * AUSTEN Security Utilities - OWASP Top 10 Safeguards
 * Provides strict input sanitization, safe type casting, and error masking.
 */

/**
 * Sanitizes generic string input by trimming, stripping HTML tags, scripts, and control characters.
 */
export function sanitizeString(input: unknown): string {
  if (typeof input !== 'string') {
    if (input === null || input === undefined) return '';
    return String(input).trim();
  }
  return input
    .trim()
    .replace(/<[^>]*>?/gm, '') // Strip HTML tags
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, ''); // Strip control characters
}

/**
 * Sanitizes QR / Barcode inputs keeping alphanumeric characters, pipe, hyphen, and underscore.
 */
export function sanitizeQRText(input: unknown): string {
  const cleanStr = sanitizeString(input);
  return cleanStr.replace(/[^a-zA-Z0-9\-_|\s]/g, '').trim();
}

/**
 * Validates and converts input to a bounded non-negative integer safely.
 */
export function sanitizeInteger(input: unknown, defaultValue = 0, min = 0, max = 1000000): number {
  if (typeof input === 'number') {
    if (Number.isNaN(input)) return defaultValue;
    return Math.min(max, Math.max(min, Math.floor(input)));
  }
  const str = String(input ?? '').replace(/\D/g, '');
  if (!str) return defaultValue;
  const num = parseInt(str, 10);
  if (Number.isNaN(num)) return defaultValue;
  return Math.min(max, Math.max(min, num));
}

/**
 * Validates identifiers (e.g., machine numbers, schema names, table names) with strict whitelist regex.
 */
export function isValidIdentifier(str: string): boolean {
  if (!str || typeof str !== 'string') return false;
  return /^[a-zA-Z0-9_-]+$/.test(str.trim());
}

/**
 * Masks internal stack traces and raw technical DB errors into user-friendly messages.
 */
export function maskErrorMessage(
  error: unknown,
  fallbackMessage = 'Ocorreu um erro ao processar a requisição. Tente novamente.'
): string {
  if (!error) return fallbackMessage;
  let rawMsg = '';
  if (typeof error === 'string') {
    rawMsg = error;
  } else if (typeof error === 'object' && 'message' in error) {
    rawMsg = String((error as { message?: unknown }).message ?? '');
  }

  if (
    rawMsg.includes('não cadastrado') ||
    rawMsg.includes('inválido') ||
    rawMsg.includes('incorret') ||
    rawMsg.includes('senha') ||
    rawMsg.includes('preencha') ||
    rawMsg.includes('mínimo')
  ) {
    return sanitizeString(rawMsg);
  }

  // Log raw error internally for debugging without exposing stack trace to end users
  console.error('[Austen Security] Internal error masked from UI:', rawMsg);
  return fallbackMessage;
}

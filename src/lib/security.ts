/**
 * AUSTEN Security Utilities - OWASP Top 10 Safeguards
 * Provides HTML entity encoding, strict input validation, safe type casting, and error masking.
 */

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '/': '&#x2F;',
};

/**
 * Encodes HTML special characters into safe entities (prevents XSS without bypassable regex stripping).
 */
export function escapeHtml(input: string): string {
  return input.replace(/[&<>"'/]/g, (ch) => HTML_ESCAPE_MAP[ch] || ch);
}

/**
 * Sanitizes generic string input by trimming, stripping control characters, and escaping HTML entities.
 */
export function sanitizeString(input: unknown): string {
  if (input === null || input === undefined) return '';
  const raw = typeof input === 'string' ? input : String(input);
  // eslint-disable-next-line no-control-regex
  const withoutControls = raw.trim().replace(/[\u0000-\u001F\u007F-\u009F]/g, '');
  return escapeHtml(withoutControls);
}

/**
 * Sanitizes QR / Barcode inputs keeping alphanumeric characters, pipe, hyphen, underscore, and space.
 */
export function sanitizeQRText(input: unknown): string {
  if (input === null || input === undefined) return '';
  // eslint-disable-next-line no-control-regex
  const raw = String(input).trim().replace(/[\u0000-\u001F\u007F-\u009F]/g, '');
  // Reject any HTML/script markers before filtering allowed barcode characters
  const stripped = raw.split('<')[0];
  return stripped.replace(/[^a-zA-Z0-9\-_|\s]/g, '').trim();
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

  console.error('[Austen Security] Internal error masked from UI:', rawMsg);
  return fallbackMessage;
}

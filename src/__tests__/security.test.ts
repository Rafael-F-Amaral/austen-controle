import { describe, expect, it } from 'vitest';
import {
  escapeHtml,
  isValidIdentifier,
  maskErrorMessage,
  sanitizeInteger,
  sanitizeQRText,
  sanitizeString,
} from '../lib/security';

describe('security utilities', () => {
  it('escapes HTML entities and strips control characters in sanitizeString', () => {
    expect(sanitizeString('  <b>Maria</b>\u0007  ')).toBe('&lt;b&gt;Maria&lt;&#x2F;b&gt;');
    expect(escapeHtml('<script>"test"</script>')).toBe('&lt;script&gt;&quot;test&quot;&lt;&#x2F;script&gt;');
    expect(sanitizeString(null)).toBe('');
    expect(sanitizeString(42)).toBe('42');
  });

  it('sanitizes QR text preserving alphanumeric, hyphen, underscore, pipe and space', () => {
    expect(sanitizeQRText('LOTE-01|OP_2<script>')).toBe('LOTE-01|OP_2');
  });

  it('bounds integers safely in sanitizeInteger', () => {
    expect(sanitizeInteger('abc123def', 0, 0, 500)).toBe(123);
    expect(sanitizeInteger(9999, 0, 0, 100)).toBe(100);
    expect(sanitizeInteger(-5, 0, 0, 100)).toBe(0);
    expect(sanitizeInteger(Number.NaN, 10, 0, 100)).toBe(10);
  });

  it('validates SQL/identifier whitelists strictly', () => {
    expect(isValidIdentifier('MQ-01_test')).toBe(true);
    expect(isValidIdentifier('maquinas; DROP TABLE')).toBe(false);
    expect(isValidIdentifier('')).toBe(false);
  });

  it('masks internal errors while allowing safe Portuguese business validation messages', () => {
    expect(maskErrorMessage(new Error('Usuário não cadastrado no sistema'))).toBe(
      'Usuário não cadastrado no sistema'
    );
    expect(maskErrorMessage(new Error('SQLITE_ERROR: syntax error near SELECT'), 'Erro genérico')).toBe(
      'Erro genérico'
    );
  });
});

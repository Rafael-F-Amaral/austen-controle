import { describe, expect, it } from 'vitest';
import {
  calcularHoraExtraAutomatica,
  calcularParadaRefeicao,
  gerarCodigoManualCurto,
  isFeriadoNacional,
  sanitizeInput,
} from '../domain/scannerRules';

describe('scannerRules', () => {
  it('detects national holidays and enforces Nov 20 exception in calcularHoraExtraAutomatica', () => {
    expect(isFeriadoNacional('2026-09-07')).toBe(true);
    expect(calcularHoraExtraAutomatica('2026-09-07', '14:00:00')).toBe('s');

    // 20/11/2026 is Friday and explicitly excluded from national holiday overtime
    expect(calcularHoraExtraAutomatica('2026-11-20', '14:00:00')).toBe('n');

    // Weekend overtime
    expect(calcularHoraExtraAutomatica('2026-10-10', '10:00:00')).toBe('s');

    // Weekday cutoff strictly > 17:00:00
    expect(calcularHoraExtraAutomatica('2026-10-08', '17:00:00')).toBe('n');
    expect(calcularHoraExtraAutomatica('2026-10-08', '17:00:01')).toBe('s');
  });

  it('computes 09:00, 12:00, 15:00 break windows and full-shift 80-minute cap', () => {
    expect(calcularParadaRefeicao('08:50:00', '09:30:00')).toBe('00:10:00');
    expect(calcularParadaRefeicao('11:30:00', '13:15:00')).toBe('01:00:00');
    expect(calcularParadaRefeicao('14:50:00', '15:30:00')).toBe('00:10:00');
    expect(calcularParadaRefeicao('07:00:00', '16:30:00')).toBe('01:20:00');
    expect(calcularParadaRefeicao('10:00:00', '09:00:00')).toBe('00:00:00');
  });

  it('generates 6-char uppercase alphanumeric code and sanitizes HTML brackets', () => {
    expect(gerarCodigoManualCurto()).toMatch(/^[A-Z0-9]{6}$/);
    expect(sanitizeInput('  <abc>123456  ', 6)).toBe('abc123');
  });
});

import { describe, expect, it } from 'vitest';
import {
  calculateBreakDiscountSeconds,
  calculateEffectiveWorkTime,
  calculatePersonDailyWorkTime,
  formatMsToHHMMSS,
  formatSecondsToHHMMSS,
  getOperatorBreaks,
  JORNADA_PADRAO_MAX_SEC,
  matchOperatorName,
  parseTimeToSeconds,
  type OperadoraPausa,
} from '../lib/pausasHelper';

describe('pausasHelper', () => {
  it('converts HH:MM and HH:MM:SS strings to seconds or null when empty', () => {
    expect(parseTimeToSeconds('07:00')).toBe(7 * 3600);
    expect(parseTimeToSeconds('09:30:15')).toBe(9 * 3600 + 30 * 60 + 15);
    expect(parseTimeToSeconds('')).toBeNull();
    expect(parseTimeToSeconds(null)).toBeNull();
  });

  it('formats seconds and milliseconds to HH:MM:SS', () => {
    expect(formatSecondsToHHMMSS(3661)).toBe('01:01:01');
    expect(formatSecondsToHHMMSS(-10)).toBe('00:00:00');
    expect(formatMsToHHMMSS(3661 * 1000)).toBe('01:01:01');
  });

  it('matches operator names ignoring accents, case, and first-name fallback', () => {
    expect(matchOperatorName('Silvânia Silva', 'SILVANIA SILVA')).toBe(true);
    expect(matchOperatorName('Maria Souza', 'Maria')).toBe(true);
    expect(matchOperatorName('Ricardo Nogueira', 'Patrícia Viana')).toBe(false);
  });

  it('returns default breaks (09:30-09:40, 12:00-13:00, 15:30-15:40) when schedule has no match', () => {
    const breaks = getOperatorBreaks('Desconhecida', []);
    expect(breaks).toHaveLength(3);
    expect(breaks[0]).toEqual({ name: 'cafe_manha', start: 9 * 3600 + 30 * 60, end: 9 * 3600 + 40 * 60 });
    expect(breaks[1]).toEqual({ name: 'almoco', start: 12 * 3600, end: 13 * 3600 });
    expect(breaks[2]).toEqual({ name: 'cafe_tarde', start: 15 * 3600 + 30 * 60, end: 15 * 3600 + 40 * 60 });
  });

  it('uses custom operator schedule when present', () => {
    const schedule: OperadoraPausa[] = [
      {
        operadora_nome: 'Maria Costa',
        cafe_manha_inicio: '09:00:00',
        cafe_manha_fim: '09:15:00',
        almoco_inicio: '11:30:00',
        almoco_fim: '12:30:00',
        cafe_tarde_inicio: '15:00:00',
        cafe_tarde_fim: '15:10:00',
      },
    ];
    const breaks = getOperatorBreaks('MARIA COSTA', schedule);
    expect(breaks[0]).toEqual({ name: 'cafe_manha', start: 9 * 3600, end: 9 * 3600 + 15 * 60 });
    expect(breaks[1]).toEqual({ name: 'almoco', start: 11 * 3600 + 30 * 60, end: 12 * 3600 + 30 * 60 });
  });

  it('calculates break discount seconds across overlapping windows', () => {
    const startSec = parseTimeToSeconds('07:00:00')!;
    const endSec = parseTimeToSeconds('16:30:00')!;
    // 10m + 60m + 10m = 80m = 4800s
    expect(calculateBreakDiscountSeconds(startSec, endSec, 'Qualquer', [])).toBe(4800);
  });

  it('calculates net effective work time and detects overtime after 17:15', () => {
    const res = calculateEffectiveWorkTime({
      horarioInicio: '07:00:00',
      horarioTermino: '19:00:00',
      operadoraNome: 'Maria',
      cronogramaPausas: [],
    });
    // 12h (43200s) - 80m breaks (4800s) = 38400s
    expect(res.netSeconds).toBe(38400);
    expect(res.isHoraExtra).toBe(true);
    expect(res.discountSeconds).toBe(4800);
  });

  it('merges overlapping daily sessions without double-counting intervals and enforces 8h47 cap without overtime', () => {
    const mergedRes = calculatePersonDailyWorkTime({
      intervals: [
        { inicio: '07:00:00', termino: '10:00:00' },
        { inicio: '09:00:00', termino: '11:00:00' },
      ],
      operadoraNome: 'Maria',
      cronogramaPausas: [],
    });
    // Span 07:00-11:00 = 4h (14400s) minus 10m morning coffee (600s) = 13800s
    expect(mergedRes.netSeconds).toBe(13800);

    const cappedRes = calculatePersonDailyWorkTime({
      intervals: [{ inicio: '06:00:00', termino: '17:00:00' }],
      operadoraNome: 'Maria',
      cronogramaPausas: [],
    });
    expect(cappedRes.netSeconds).toBe(JORNADA_PADRAO_MAX_SEC);
    expect(cappedRes.isHoraExtra).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import {
  formatarDataBr,
  getLocalTodayBr,
  getLocalTodayIso,
  getSessaoLocalDateIso,
  isHoje,
  normalizeDate,
} from '../lib/dateUtils';

describe('dateUtils', () => {
  it('normalizes DD/MM/YYYY, DD-MM-YYYY and ISO timestamps to YYYY-MM-DD', () => {
    expect(normalizeDate('05/10/2026')).toBe('2026-10-05');
    expect(normalizeDate('5/3/26')).toBe('2026-03-05');
    expect(normalizeDate('05-10-2026')).toBe('2026-10-05');
    expect(normalizeDate('2026-10-05T14:30:00Z')).toBe('2026-10-05');
  });

  it('rejects bare time strings like HH:MM:SS', () => {
    expect(normalizeDate('14:30:00')).toBe('');
    expect(normalizeDate('09:15')).toBe('');
    expect(normalizeDate(null)).toBe('');
  });

  it('formats dates as DD/MM/YYYY preserving day-first rule', () => {
    expect(formatarDataBr('2026-10-05')).toBe('05/10/2026');
    expect(formatarDataBr('05/10/2026')).toBe('05/10/2026');
    expect(formatarDataBr('')).toBe('');
  });

  it('matches local today helpers accurately', () => {
    const todayIso = getLocalTodayIso();
    const todayBr = getLocalTodayBr();
    expect(todayIso).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(todayBr).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
    expect(isHoje(todayIso)).toBe(true);
    expect(isHoje(todayBr)).toBe(true);
    expect(isHoje('2020-01-01')).toBe(false);
  });

  it('extracts local session date from data or created_at', () => {
    expect(getSessaoLocalDateIso({ data: '12/11/2026' })).toBe('2026-11-12');
    expect(getSessaoLocalDateIso({ created_at: '2026-11-12T15:00:00.000Z' })).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(getSessaoLocalDateIso(null)).toBe('');
  });
});

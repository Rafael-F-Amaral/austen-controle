/**
 * Utilitários padronizados para tratamento e filtragem de datas locais (Brasil / Fuso Horário Local)
 * REGRA MANDATÓRIA: O DIA SEMPRE VEM PRIMEIRO (DD/MM/AAAA - ex: 05/10/2026).
 */

export interface SessaoDateLike {
  data?: unknown;
  created_at?: unknown;
  timestamp?: unknown;
}

export const getLocalTodayIso = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getLocalTodayBr = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${d}/${m}/${y}`;
};

export const normalizeDate = (dateVal: unknown): string => {
  if (!dateVal) return '';
  const str = String(dateVal).trim();
  if (!str) return '';

  if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(str)) {
    return '';
  }

  const slashMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  if (slashMatch) {
    const d = slashMatch[1].padStart(2, '0');
    const m = slashMatch[2].padStart(2, '0');
    let y = slashMatch[3];
    if (y.length === 2) y = '20' + y;
    return `${y}-${m}-${d}`;
  }

  const brHyphenMatch = str.match(/^(\d{1,2})-(\d{1,2})-(\d{4})/);
  if (brHyphenMatch) {
    const d = brHyphenMatch[1].padStart(2, '0');
    const m = brHyphenMatch[2].padStart(2, '0');
    const y = brHyphenMatch[3];
    return `${y}-${m}-${d}`;
  }

  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const y = isoMatch[1];
    const m = isoMatch[2];
    const d = isoMatch[3];
    return `${y}-${m}-${d}`;
  }

  try {
    const d = new Date(str);
    if (!Number.isNaN(d.getTime())) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }
  } catch {
    return '';
  }

  return '';
};

export const formatarDataBr = (dateVal: unknown): string => {
  if (!dateVal) return '';
  const clean = normalizeDate(dateVal);
  if (!clean || clean.length !== 10) return String(dateVal);
  const [y, m, d] = clean.split('-');
  return `${d}/${m}/${y}`;
};

export const isHoje = (dateVal: unknown): boolean => {
  const normalized = normalizeDate(dateVal);
  return Boolean(normalized && normalized === getLocalTodayIso());
};

export const getSessaoLocalDateIso = (sessao: SessaoDateLike | null | undefined): string => {
  if (!sessao) return '';
  if (sessao.data) {
    const d = normalizeDate(sessao.data);
    if (d) return d;
  }
  const rawTs = sessao.created_at || sessao.timestamp;
  if (rawTs) {
    const str = String(rawTs).trim();
    if (str.includes('T')) {
      const dt = new Date(str);
      if (!Number.isNaN(dt.getTime())) {
        const y = dt.getFullYear();
        const m = String(dt.getMonth() + 1).padStart(2, '0');
        const day = String(dt.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
      }
    }
    return normalizeDate(str);
  }
  return '';
};

export const isSessaoDeHoje = (sessao: SessaoDateLike | null | undefined): boolean => {
  const hoje = getLocalTodayIso();
  const sessaoDate = getSessaoLocalDateIso(sessao);
  return Boolean(sessaoDate && sessaoDate === hoje);
};

export const formatarDataLabel = (filterVal: string): string => {
  if (!filterVal || filterVal === 'TODAS') return 'Todas as Datas';
  const hoje = getLocalTodayIso();
  if (filterVal === hoje) return `Hoje (${formatarDataBr(hoje)})`;
  return formatarDataBr(filterVal);
};

export const formatIsoDateBR = (dateStr: string): string => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
};

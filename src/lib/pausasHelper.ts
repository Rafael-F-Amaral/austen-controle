// Helper utilitário para cálculo de tempo líquido de trabalho com desconto de pausas e trava das 17h

export interface OperadoraPausa {
  operadora_nome?: string;
  operadora?: string;
  nome?: string;
  nome_operadora?: string;
  cafe_manha_inicio?: string;
  cafe_manha_fim?: string;
  inicio_cafe_manha?: string;
  fim_cafe_manha?: string;
  almoco_inicio?: string;
  almoco_fim?: string;
  inicio_almoco?: string;
  fim_almoco?: string;
  cafe_tarde_inicio?: string;
  cafe_tarde_fim?: string;
  inicio_cafe_tarde?: string;
  fim_cafe_tarde?: string;
}

export function parseTimeToSeconds(timeStr: string | null | undefined): number | null {
  if (!timeStr) return null;
  const clean = String(timeStr).trim();
  const match = clean.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (!match) return null;
  const h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  const s = match[3] ? parseInt(match[3], 10) : 0;
  return h * 3600 + m * 60 + s;
}

export function formatSecondsToHHMMSS(totalSeconds: number): string {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatMsToHHMMSS(ms: number): string {
  return formatSecondsToHHMMSS(ms / 1000);
}

// Normaliza nome de operadora para busca flexível
export function matchOperatorName(opA: string | undefined, opB: string | undefined): boolean {
  if (!opA || !opB) return false;
  const clean = (s: string) => s.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const a = clean(opA);
  const b = clean(opB);
  return a === b || a.includes(b) || b.includes(a);
}

// Obtém o cronograma de pausas da operadora ou retorna os padrões de fábrica (1h20 total)
export function getOperatorBreaks(operadoraNome: string | undefined, cronogramaPausas: OperadoraPausa[] = []) {
  const found = cronogramaPausas.find(p => {
    const pName = p.operadora_nome || p.operadora || p.nome || p.nome_operadora || '';
    return matchOperatorName(pName, operadoraNome);
  });

  const cafeManhaIni = parseTimeToSeconds(found?.cafe_manha_inicio || found?.inicio_cafe_manha) ?? (9 * 3600 + 30 * 60); // 09:30
  const cafeManhaFim = parseTimeToSeconds(found?.cafe_manha_fim || found?.fim_cafe_manha) ?? (9 * 3600 + 40 * 60);       // 09:40 (10 min)

  const almocoIni = parseTimeToSeconds(found?.almoco_inicio || found?.inicio_almoco) ?? (12 * 3600);                      // 12:00
  const almocoFim = parseTimeToSeconds(found?.almoco_fim || found?.fim_almoco) ?? (13 * 3600);                            // 13:00 (1 hora)

  const cafeTardeIni = parseTimeToSeconds(found?.cafe_tarde_inicio || found?.inicio_cafe_tarde) ?? (15 * 3600 + 30 * 60); // 15:30
  const cafeTardeFim = parseTimeToSeconds(found?.cafe_tarde_fim || found?.fim_cafe_tarde) ?? (15 * 3600 + 40 * 60);       // 15:40 (10 min)

  return [
    { name: 'cafe_manha', start: cafeManhaIni, end: cafeManhaFim },
    { name: 'almoco', start: almocoIni, end: almocoFim },
    { name: 'cafe_tarde', start: cafeTardeIni, end: cafeTardeFim }
  ];
}

// Calcula a interseção de segundos entre o apontamento e os intervalos de pausas
export function calculateBreakDiscountSeconds(startSec: number, endSec: number, operadoraNome?: string, cronogramaPausas: OperadoraPausa[] = []): number {
  if (startSec >= endSec) return 0;
  const breaks = getOperatorBreaks(operadoraNome, cronogramaPausas);
  let totalDiscountSec = 0;

  for (const b of breaks) {
    const overlapStart = Math.max(startSec, b.start);
    const overlapEnd = Math.min(endSec, b.end);
    if (overlapEnd > overlapStart) {
      totalDiscountSec += (overlapEnd - overlapStart);
    }
  }

  return totalDiscountSec;
}

export interface WorkTimeCalculationResult {
  netSeconds: number;
  netMs: number;
  discountSeconds: number;
  formattedTime: string;
  isAguardandoFinalizacao: boolean;
  isHoraExtra: boolean;
  effectiveEndSec: number;
}

export function calculateEffectiveWorkTime(params: {
  horarioInicio: string | null | undefined;
  horarioTermino?: string | null | undefined;
  dataRegistro?: string | null | undefined;
  operadoraNome?: string;
  cronogramaPausas?: OperadoraPausa[];
  lastActionTime?: string | null | undefined;
}): WorkTimeCalculationResult {
  const { horarioInicio, horarioTermino, dataRegistro, operadoraNome, cronogramaPausas = [], lastActionTime } = params;
  
  const startSec = parseTimeToSeconds(horarioInicio) ?? (7 * 3600); // padrão 07:00
  let endSec = parseTimeToSeconds(horarioTermino);
  let isAguardandoFinalizacao = false;
  let isHoraExtra = false;

  const now = new Date();
  const currentHourSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  // Verifica se o registro é de uma data anterior à de hoje
  const isPastDay = (() => {
    if (!dataRegistro) return false;
    const cleanDate = String(dataRegistro).trim();
    let regYear = 0;
    let regMonth = 0;
    let regDay = 0;

    if (cleanDate.includes('/')) {
      const parts = cleanDate.split('/');
      if (parts.length >= 3) {
        regDay = parseInt(parts[0], 10);
        regMonth = parseInt(parts[1], 10);
        regYear = parseInt(parts[2].slice(0, 4), 10);
      }
    } else if (cleanDate.includes('-')) {
      const parts = cleanDate.split('-');
      if (parts.length >= 3) {
        regYear = parseInt(parts[0], 10);
        regMonth = parseInt(parts[1], 10);
        regDay = parseInt(parts[2].slice(0, 2), 10);
      }
    }

    if (regYear > 0 && regMonth > 0 && regDay > 0) {
      const regDateObj = new Date(regYear, regMonth - 1, regDay);
      const todayDateObj = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      return regDateObj.getTime() < todayDateObj.getTime();
    }

    const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const todayBr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
    return !cleanDate.includes(todayIso) && !cleanDate.includes(todayBr);
  })();

  const LIMIT_17H = 17 * 3600;       // 17:00:00
  const TOLERANCE_17H15 = 17 * 3600 + 15 * 60; // 17:15:00

  // Se não tem horário de término (sessão em aberto)
  if (endSec === null) {
    if (isPastDay || currentHourSec > TOLERANCE_17H15) {
      // Passou das 17h15 ou é de dia anterior sem finalização manual
      const lastActionSec = parseTimeToSeconds(lastActionTime);
      if (lastActionSec && lastActionSec > TOLERANCE_17H15) {
        // Teve registro após 17h15 -> Hora Extra
        endSec = lastActionSec;
        isHoraExtra = true;
      } else {
        // Trava exatamente nas 17h00 e aguarda finalização
        endSec = LIMIT_17H;
        isAguardandoFinalizacao = true;
      }
    } else {
      // Registro de hoje ainda durante o expediente
      endSec = currentHourSec;
    }
  } else {
    // Apontamento já finalizado
    if (endSec > TOLERANCE_17H15) {
      isHoraExtra = true;
    }
  }

  // Garante que o final não seja anterior ao início
  const grossSeconds = Math.max(0, endSec - startSec);
  const discountSeconds = calculateBreakDiscountSeconds(startSec, endSec, operadoraNome, cronogramaPausas);
  const netSeconds = Math.max(0, grossSeconds - discountSeconds);

  return {
    netSeconds,
    netMs: netSeconds * 1000,
    discountSeconds,
    formattedTime: formatSecondsToHHMMSS(netSeconds),
    isAguardandoFinalizacao,
    isHoraExtra,
    effectiveEndSec: endSec
  };
}

// Limite da jornada padrão de fábrica sem hora extra (8h47 = 8.78 horas decimais = 31.620 segundos)
export const JORNADA_PADRAO_MAX_SEC = 8 * 3600 + 47 * 60; // 31.620 segundos = 8h 47m (8.78h decimais)
export const JORNADA_PADRAO_MAX_MS = JORNADA_PADRAO_MAX_SEC * 1000;

export interface PersonDailyWorkTimeResult {
  netSeconds: number;
  netMs: number;
  formattedTime: string;
  decimalHours: number;
  isHoraExtra: boolean;
  rawSumSeconds: number;
}

/**
 * Calcula o tempo diário total unificado de trabalho de uma colaboradora:
 * 1. Conecta os horários (se uma sessão não tiver término, usa o início da próxima operação).
 * 2. Faz a União de Intervalos (Interval Union) para não contar o mesmo minuto duas vezes caso haja apontamentos simultâneos ou sessões esquecidas.
 * 3. Desconta as pausas oficiais (café manhã, almoço, café tarde).
 * 4. Trava rigorosamente no teto da jornada de fábrica (8h47 = 8.78 horas decimais), a menos que haja hora extra expressamente autorizada.
 */
export function calculatePersonDailyWorkTime(params: {
  intervals: Array<{
    inicio?: string | null;
    termino?: string | null;
    horaExtra?: boolean | string;
    lastActionTime?: string | null;
  }>;
  dataRegistro?: string | null;
  operadoraNome?: string;
  cronogramaPausas?: OperadoraPausa[];
}): PersonDailyWorkTimeResult {
  const { intervals, dataRegistro: _dataRegistro, operadoraNome, cronogramaPausas = [] } = params;

  if (!intervals || intervals.length === 0) {
    return {
      netSeconds: 0,
      netMs: 0,
      formattedTime: '0h 00m (0.00h)',
      decimalHours: 0,
      isHoraExtra: false,
      rawSumSeconds: 0
    };
  }

  const LIMIT_17H = 17 * 3600;                 // 17:00:00
  const TOLERANCE_17H15 = 17 * 3600 + 15 * 60; // 17:15:00

  // 1. Extrair e ordenar intervalos
  const sortedRaw = [...intervals]
    .map(i => ({
      startSec: parseTimeToSeconds(i.inicio) ?? (7 * 3600),
      endSec: parseTimeToSeconds(i.termino),
      horaExtra: String(i.horaExtra).toLowerCase() === 's' || i.horaExtra === true,
      lastActionTime: i.lastActionTime
    }))
    .sort((a, b) => a.startSec - b.startSec);

  const parsedIntervals: Array<{ startSec: number; endSec: number; isOvertime: boolean }> = [];

  sortedRaw.forEach((item, idx) => {
    let end = item.endSec;
    let isOvertime = item.horaExtra;

    if (end === null) {
      // Se tiver uma próxima operação da mesma pessoa, encerra no início da próxima!
      const nextItem = sortedRaw[idx + 1];
      if (nextItem && nextItem.startSec > item.startSec) {
        end = nextItem.startSec;
      } else {
        const lastActionSec = parseTimeToSeconds(item.lastActionTime);
        if (lastActionSec && lastActionSec > TOLERANCE_17H15) {
          end = lastActionSec;
          isOvertime = true;
        } else {
          end = LIMIT_17H;
        }
      }
    }

    if (end > TOLERANCE_17H15) {
      isOvertime = true;
    }

    if (end > item.startSec) {
      parsedIntervals.push({ startSec: item.startSec, endSec: end, isOvertime });
    }
  });

  if (parsedIntervals.length === 0) {
    return {
      netSeconds: 0,
      netMs: 0,
      formattedTime: '0h 00m (0.00h)',
      decimalHours: 0,
      isHoraExtra: false,
      rawSumSeconds: 0
    };
  }

  // 2. Mesclar intervalos sobrepostos (União de intervalos: elimina duplicação de horas)
  parsedIntervals.sort((a, b) => a.startSec - b.startSec);
  const merged: Array<{ startSec: number; endSec: number }> = [];
  let current = { ...parsedIntervals[0] };
  const hasOvertime = parsedIntervals.some(i => i.isOvertime);

  for (let i = 1; i < parsedIntervals.length; i++) {
    const next = parsedIntervals[i];
    if (next.startSec <= current.endSec) {
      current.endSec = Math.max(current.endSec, next.endSec);
    } else {
      merged.push(current);
      current = { ...next };
    }
  }
  merged.push(current);

  // 3. Calcular tempo líquido com desconto de pausas nos intervalos unificados
  let totalNetSeconds = 0;
  for (const interval of merged) {
    const gross = interval.endSec - interval.startSec;
    const discount = calculateBreakDiscountSeconds(interval.startSec, interval.endSec, operadoraNome, cronogramaPausas);
    totalNetSeconds += Math.max(0, gross - discount);
  }

  const rawSumSeconds = totalNetSeconds;

  // 4. Trava estrita de jornada de fábrica (8h47 = 8.78 horas decimais)
  // Sem hora extra autorizada, a colaboradora não pode ultrapassar 8h47
  if (!hasOvertime && totalNetSeconds > JORNADA_PADRAO_MAX_SEC) {
    totalNetSeconds = JORNADA_PADRAO_MAX_SEC;
  }

  const hours = Math.floor(totalNetSeconds / 3600);
  const mins = Math.floor((totalNetSeconds % 3600) / 60);
  const decimalHours = parseFloat((totalNetSeconds / 3600).toFixed(2));
  const formattedTime = `${hours}h ${mins.toString().padStart(2, '0')}m (${decimalHours.toFixed(2)}h)`;

  return {
    netSeconds: totalNetSeconds,
    netMs: totalNetSeconds * 1000,
    formattedTime,
    decimalHours,
    isHoraExtra: hasOvertime,
    rawSumSeconds
  };
}

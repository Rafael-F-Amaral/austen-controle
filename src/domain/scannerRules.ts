export interface ScannerPauseSchedule {
  cafe_manha_inicio?: string;
  cafe_manha_fim?: string;
  almoco_inicio?: string;
  almoco_fim?: string;
  cafe_tarde_inicio?: string;
  cafe_tarde_fim?: string;
}

export const FERIADOS_NACIONAIS = [
  '01-01',
  '04-21',
  '05-01',
  '09-07',
  '10-12',
  '11-02',
  '11-15',
  '12-25',
];

export function gerarCodigoManualCurto(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function sanitizeInput(text: string, maxLength: number): string {
  if (!text) return '';
  return text.trim().replace(/[<>]/g, '').substring(0, maxLength);
}

export function isFeriadoNacional(dataStr: string): boolean {
  const mmdd = dataStr.slice(5, 10);
  return FERIADOS_NACIONAIS.includes(mmdd);
}

export function calcularHoraExtraAutomatica(dataIso?: string, horario?: string): 's' | 'n' {
  const dataHojeStr = dataIso || new Date().toISOString().split('T')[0];
  const d = new Date(dataHojeStr + 'T12:00:00');
  const diaSemana = d.getDay(); // 0 = Domingo, 6 = Sábado

  if (diaSemana === 0 || diaSemana === 6) return 's';

  const is20Nov = dataHojeStr.slice(5, 10) === '11-20';
  if (!is20Nov && isFeriadoNacional(dataHojeStr)) return 's';

  if (horario) {
    const parts = horario.split(':');
    const hh = parseInt(parts[0] || '0', 10);
    const mm = parseInt(parts[1] || '0', 10);
    const ss = parseInt(parts[2] || '0', 10);
    const totalSegundos = hh * 3600 + mm * 60 + ss;
    const limiteSegundos = 17 * 3600; // 17:00:00
    if (totalSegundos > limiteSegundos) return 's';
  }

  return 'n';
}

/**
 * Calcula desconto de parada/refeição específico do Scanner (janelas 09:00, 12:00, 15:00 e trava de 80min).
 * Mantido separado dos demais módulos para preservar paridade exata de negócio.
 */
export function calcularParadaRefeicao(
  inicioStr: string,
  terminoStr: string,
  opPausas?: ScannerPauseSchedule
): string {
  if (!inicioStr || !terminoStr) return '00:00:00';
  try {
    const parseTimeToMinutes = (timeStr: string) => {
      if (!timeStr) return 0;
      const parts = timeStr.split(':');
      const h = parseInt(parts[0] || '0', 10);
      const m = parseInt(parts[1] || '0', 10);
      return h * 60 + m;
    };

    const start = parseTimeToMinutes(inicioStr);
    const end = parseTimeToMinutes(terminoStr);
    if (end <= start) return '00:00:00';

    const cafeManhaStart = parseTimeToMinutes(opPausas?.cafe_manha_inicio || '09:00:00');
    const cafeManhaEnd = parseTimeToMinutes(opPausas?.cafe_manha_fim || '09:10:00');
    const almocoStart = parseTimeToMinutes(opPausas?.almoco_inicio || '12:00:00');
    const almocoEnd = parseTimeToMinutes(opPausas?.almoco_fim || '13:00:00');
    const cafeTardeStart = parseTimeToMinutes(opPausas?.cafe_tarde_inicio || '15:00:00');
    const cafeTardeEnd = parseTimeToMinutes(opPausas?.cafe_tarde_fim || '15:10:00');

    let totalPauseMinutes = 0;
    if (
      (start <= cafeManhaStart + 5 && end >= cafeManhaStart) ||
      (start >= cafeManhaStart && start <= cafeManhaEnd + 45)
    ) {
      totalPauseMinutes += 10;
    }
    if (
      (start <= almocoStart + 30 && end >= almocoStart + 20) ||
      (start >= almocoStart && start <= almocoEnd + 45)
    ) {
      const almocoDur = Math.max(60, almocoEnd - almocoStart);
      totalPauseMinutes += almocoDur;
    }
    if (
      start >= 13 * 60 &&
      ((start <= cafeTardeStart + 5 && end >= cafeTardeStart) ||
        (start >= cafeTardeStart && start <= cafeTardeEnd + 45))
    ) {
      totalPauseMinutes += 10;
    }

    if (start <= 8 * 60 && end >= 16 * 60 + 30) {
      totalPauseMinutes = 80;
    }

    const h = Math.floor(totalPauseMinutes / 60);
    const m = totalPauseMinutes % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`;
  } catch {
    return '00:00:00';
  }
}

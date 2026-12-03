import { calculateEffectiveWorkTime, type OperadoraPausa } from '../lib/pausasHelper';
import { anonymizeOperatorName, anonymizeProcessName, getOperacaoInfo } from '../lib/operacoesCanonicas';
import type {
  OperacaoCanonicaCategoria,
  RawMachineRow,
  RawRegistroProducao,
  RawSessaoTrabalho,
} from '../types/supervisao';
import type {
  MonitorMachineItem,
  MonitorSortField,
  OperatorColorToken,
  OperatorMetricData,
  ProcessGroupCard,
  ProcessStatusCategory,
  SortDirection,
} from '../types/monitor';

export const OPERATOR_COLORS: OperatorColorToken[] = [
  { stroke: '#10b981', fill: '#047857', bg: 'bg-emerald-500', text: 'text-emerald-400', border: 'border-emerald-500/40', badgeBg: 'bg-emerald-950/60', badgeBorder: 'border-emerald-800/50' },
  { stroke: '#a855f7', fill: '#7e22ce', bg: 'bg-purple-500', text: 'text-purple-400', border: 'border-purple-500/40', badgeBg: 'bg-purple-950/60', badgeBorder: 'border-purple-800/50' },
  { stroke: '#38bdf8', fill: '#0284c7', bg: 'bg-sky-500', text: 'text-sky-400', border: 'border-sky-500/40', badgeBg: 'bg-sky-950/60', badgeBorder: 'border-sky-800/50' },
  { stroke: '#f59e0b', fill: '#b45309', bg: 'bg-amber-500', text: 'text-amber-400', border: 'border-amber-500/40', badgeBg: 'bg-amber-950/60', badgeBorder: 'border-amber-800/50' },
  { stroke: '#f43f5e', fill: '#be123c', bg: 'bg-rose-500', text: 'text-rose-400', border: 'border-rose-500/40', badgeBg: 'bg-rose-950/60', badgeBorder: 'border-rose-800/50' },
  { stroke: '#84cc16', fill: '#4d7c0f', bg: 'bg-lime-500', text: 'text-lime-400', border: 'border-lime-500/40', badgeBg: 'bg-lime-950/60', badgeBorder: 'border-lime-800/50' },
  { stroke: '#06b6d4', fill: '#0e7490', bg: 'bg-cyan-500', text: 'text-cyan-400', border: 'border-cyan-500/40', badgeBg: 'bg-cyan-950/60', badgeBorder: 'border-cyan-800/50' },
  { stroke: '#ec4899', fill: '#be185d', bg: 'bg-pink-500', text: 'text-pink-400', border: 'border-pink-500/40', badgeBg: 'bg-pink-950/60', badgeBorder: 'border-pink-800/50' },
  { stroke: '#6366f1', fill: '#4338ca', bg: 'bg-indigo-500', text: 'text-indigo-400', border: 'border-indigo-500/40', badgeBg: 'bg-indigo-950/60', badgeBorder: 'border-indigo-800/50' },
  { stroke: '#f97316', fill: '#c2410c', bg: 'bg-orange-500', text: 'text-orange-400', border: 'border-orange-500/40', badgeBg: 'bg-orange-950/60', badgeBorder: 'border-orange-800/50' },
];

export const KNOWN_MACHINE_TYPES = [
  'CNC', 'Prensa', 'Torquímetro', 'Solda', 'Teste',
  'Usinagem', 'Elétrica', 'Calibração', 'Corte', 'Inspeção',
];

export const MOCK_OPERATIONS_SCHEDULE = [
  { maq: 1, op: 'RICARDO NOGUEIRA', proc: 'Usinagem do Bloco', cat: 'Módulos Hidráulicos', tipo: 'Usinagem', st: 'PRODUZINDO', prod: 142, refugo: 1, retraP: 0, retraT: 0, pph: 29, ini: '07:05:00' },
  { maq: 2, op: 'PATRÍCIA VIANA', proc: 'Montagem do Bloco', cat: 'Módulos Hidráulicos', tipo: 'CNC', st: 'PAUSADA', prod: 115, refugo: 1, retraP: 2, retraT: 0, pph: 24, ini: '07:10:00' },
  { maq: 3, op: 'EDUARDO TAVARES', proc: 'Teste de Vedação', cat: 'Módulos Hidráulicos', tipo: 'Teste', st: 'PRODUZINDO', prod: 95, refugo: 0, retraP: 1, retraT: 0, pph: 28, ini: '07:00:00' },
  { maq: 4, op: 'VANESSA LEMOS', proc: 'Calibração de Válvula', cat: 'Válvulas Proporcionais', tipo: 'Teste', st: 'PRODUZINDO', prod: 130, refugo: 2, retraP: 0, retraT: 1, pph: 23, ini: '07:15:00' },
  { maq: 5, op: 'FÁBIO MONTEIRO', proc: 'Montagem do Carretel', cat: 'Válvulas Proporcionais', tipo: 'CNC', st: 'PRODUZINDO', prod: 110, refugo: 0, retraP: 0, retraT: 0, pph: 27, ini: '07:00:00' },
  { maq: 6, op: 'SIMONE BARRETO', proc: 'Solda da Carcaça', cat: 'Módulos Hidráulicos', tipo: 'Solda', st: 'PRODUZINDO', prod: 168, refugo: 3, retraP: 1, retraT: 0, pph: 32, ini: '07:05:00' },
  { maq: 7, op: 'DIEGO VASQUES', proc: 'Torque do Conjunto', cat: 'Conjuntos Servo', tipo: 'Torquímetro', st: 'PRODUZINDO', prod: 119, refugo: 1, retraP: 1, retraT: 0, pph: 28, ini: '07:10:00' },
  { maq: 8, op: 'TATIANE MOURA', proc: 'Balanceamento de Eixo', cat: 'Conjuntos Servo', tipo: 'CNC', st: 'PRODUZINDO', prod: 84, refugo: 0, retraP: 0, retraT: 0, pph: 21, ini: '07:20:00' },
  { maq: 9, op: 'RENATO PAIVA', proc: 'Ajuste do Servo', cat: 'Conjuntos Servo', tipo: 'Prensa', st: 'PRODUZINDO', prod: 102, refugo: 1, retraP: 0, retraT: 0, pph: 25, ini: '07:10:00' },
  { maq: 10, op: 'LUCIANA FARIAS', proc: 'Gravação de Chassi', cat: 'Conjuntos Servo', tipo: 'Solda', st: 'PRODUZINDO', prod: 124, refugo: 0, retraP: 2, retraT: 0, pph: 30, ini: '07:05:00' },
  { maq: 11, op: 'GUSTAVO PRADO', proc: 'Montagem do Atuador', cat: 'Atuadores Lineares', tipo: 'Prensa', st: 'PRODUZINDO', prod: 90, refugo: 0, retraP: 0, retraT: 0, pph: 22, ini: '07:25:00' },
  { maq: 12, op: 'ALINE SIQUEIRA', proc: 'Inspeção Dimensional', cat: 'Atuadores Lineares', tipo: 'Inspeção', st: 'PRODUZINDO', prod: 135, refugo: 2, retraP: 1, retraT: 0, pph: 33, ini: '07:10:00' },
  { maq: 13, op: 'BRUNO REZENDE', proc: 'Teste de Pressão', cat: 'Módulos Hidráulicos', tipo: 'Teste', st: 'PRODUZINDO', prod: 148, refugo: 1, retraP: 0, retraT: 0, pph: 31, ini: '07:00:00' },
  { maq: 14, op: 'CARLA TEIXEIRA', proc: 'Calibração de Sensor', cat: 'Calibração Metrológica', tipo: 'Calibração', st: 'PRODUZINDO', prod: 96, refugo: 0, retraP: 1, retraT: 0, pph: 24, ini: '07:15:00' },
  { maq: 15, op: 'HENRIQUE BRAGA', proc: 'Montagem do Barramento', cat: 'Barramentos Elétricos', tipo: 'Elétrica', st: 'PRODUZINDO', prod: 112, refugo: 1, retraP: 0, retraT: 0, pph: 26, ini: '07:30:00' },
  { maq: 16, op: 'PRISCILA ROCHA', proc: 'Revisão Preventiva', cat: 'Sistemas Auxiliares', tipo: 'CNC', st: 'MANUTENCAO', prod: 30, refugo: 1, retraP: 0, retraT: 0, pph: 15, ini: '07:00:00' },
  { maq: 17, op: 'THIAGO DUARTE', proc: 'Fixação do Sensor', cat: 'Atuadores Lineares', tipo: 'Torquímetro', st: 'PRODUZINDO', prod: 126, refugo: 0, retraP: 0, retraT: 0, pph: 30, ini: '07:10:00' },
  { maq: 18, op: 'NATÁLIA CAMPOS', proc: 'Cabeamento do Painel', cat: 'Painéis de Controle', tipo: 'Elétrica', st: 'PRODUZINDO', prod: 105, refugo: 1, retraP: 0, retraT: 0, pph: 25, ini: '07:05:00' },
];

/**
 * Fórmula intencional #1 (Por Máquina / Operadora):
 * Conforme = Total - (Refugo + Retrabalho Terceiro).
 * Retrabalho próprio pertence à operadora no cálculo individual de posto. NUNCA unificar com calcProcessConforme!
 */
export function calcMachineConforme(
  totalContadas: number,
  refugo: number,
  retraTerceiro: number
): number {
  return Math.max(0, totalContadas - (refugo + retraTerceiro));
}

/**
 * Fórmula intencional #2 (Consolidado do Processo):
 * Conforme = Total - (Refugo + Retrabalho Próprio).
 * NUNCA unificar com calcMachineConforme!
 */
export function calcProcessConforme(
  procTotalContadas: number,
  procRefugo: number,
  procRetraProprio: number
): number {
  return Math.max(0, procTotalContadas - (procRefugo + procRetraProprio));
}

export function getLocalTodayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateToDDMMYY(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const year2Digit = parts[0].slice(-2);
    return `${parts[2]}/${parts[1]}/${year2Digit}`;
  }
  return dateStr;
}

export function parseTimeToDate(timeStr?: string, dateStr?: string): Date {
  if (!timeStr) return new Date();
  if (timeStr.includes('T') || (timeStr.includes('-') && timeStr.length > 10)) {
    return new Date(timeStr);
  }
  let baseDate = dateStr || new Date().toISOString().split('T')[0];
  if (baseDate.includes('/')) {
    const parts = baseDate.split('/');
    if (parts.length === 3) {
      baseDate = `${parts[2].slice(0, 4)}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    }
  }
  const formattedTime = timeStr.split(':').length === 2 ? `${timeStr}:00` : timeStr;

  const dParts = baseDate.split('-');
  const tParts = formattedTime.split(':');
  if (dParts.length === 3 && tParts.length >= 2) {
    const d = new Date();
    d.setFullYear(parseInt(dParts[0], 10));
    d.setMonth(parseInt(dParts[1], 10) - 1);
    d.setDate(parseInt(dParts[2], 10));
    d.setHours(parseInt(tParts[0], 10));
    d.setMinutes(parseInt(tParts[1], 10));
    d.setSeconds(tParts[2] ? parseInt(tParts[2], 10) : 0);
    d.setMilliseconds(0);
    return d;
  }
  return new Date(`${baseDate}T${formattedTime}`);
}

export function normalizeItemDate(item: RawRegistroProducao | null | undefined): string | null {
  if (!item) return null;
  const raw = String(
    item.data ||
      item.data_registro ||
      item.data_producao ||
      item.data_apontamento ||
      item.data_aprovacao ||
      item.created_at ||
      item.criado_em ||
      item.timestamp ||
      ''
  ).trim();
  if (!raw || raw === 'undefined' || raw === 'null') return null;

  if (/^\d{1,2}\/\d{1,2}\/\d{4}/.test(raw)) {
    const parts = raw.split('/');
    const d = parts[0].padStart(2, '0');
    const m = parts[1].padStart(2, '0');
    const y = parts[2].slice(0, 4);
    return `${y}-${m}-${d}`;
  }

  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
    return raw.slice(0, 10);
  }

  try {
    const d = new Date(raw);
    if (!Number.isNaN(d.getTime())) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }
  } catch {
    return null;
  }

  return null;
}

export function isRecordOnDate(r: RawRegistroProducao | null | undefined, targetDateIso: string): boolean {
  if (!r) return false;
  const itemDate = normalizeItemDate(r);
  if (!itemDate) {
    return targetDateIso === getLocalTodayStr();
  }
  return itemDate === targetDateIso;
}

export function normalizeProcessName(str: string): string {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

export function isSameOperator(a: unknown, b: unknown): boolean {
  if (!a || !b || a === '-' || b === '-') return false;
  const clean = (str: unknown) =>
    String(str)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  return clean(a) === clean(b);
}

export function getElapsedWorkingHours(slotHour: number): number {
  if (slotHour < 7) return 0;
  if (slotHour === 7) return 1.0;
  if (slotHour === 8) return 2.0;
  if (slotHour === 9) return 3.0;
  if (slotHour === 10) return 4.0;
  if (slotHour === 11) return 5.0;
  if (slotHour === 12) return 5.0;
  if (slotHour === 13) return 5.67;
  if (slotHour === 14) return 6.67;
  if (slotHour === 15) return 7.67;
  if (slotHour === 16) return 8.67;
  if (slotHour === 17) return 9.67;
  return 9.67;
}

export function getElapsedWorkingHoursFromStart(startHour: number, slotHour: number): number {
  if (slotHour < startHour) return 0;
  const totalUpToSlot = getElapsedWorkingHours(slotHour);
  const totalBeforeStart = startHour > 7 ? getElapsedWorkingHours(startHour - 1) : 0;
  return Math.max(0.5, totalUpToSlot - totalBeforeStart);
}

export function formatProperName(name: string): string {
  if (!name) return '';
  return name
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((word) => {
      if (word.length === 0) return '';
      if (['de', 'da', 'do', 'dos', 'das', 'e'].includes(word) && word.length > 1) {
        return word;
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

export function cleanMachineType(typeRaw?: string): string {
  if (!typeRaw) return 'CNC';
  const clean = typeRaw.trim();
  if (!clean) return 'CNC';
  return clean;
}

export function isMachineType(procName: string, m?: RawMachineRow): boolean {
  if (!procName) return true;
  const upper = procName.trim().toUpperCase();
  if (KNOWN_MACHINE_TYPES.includes(upper)) return true;
  if (upper.startsWith('MÁQ') || upper.startsWith('MAQ') || upper === '-' || upper === 'PROCESSO DESCONHECIDO') {
    return true;
  }
  if (m) {
    const tBase = String(m.tipo_maquina_base || m.tipo_maquina || m.categoria_tipo_maquina || '')
      .trim()
      .toUpperCase();
    if (tBase && upper === tBase) return true;
  }
  return false;
}

export function getStatusCategory(statusRaw: string): ProcessStatusCategory {
  const st = String(statusRaw || '').trim().toLowerCase();
  if (st === 'nao_finalizada' || st === 'não finalizada' || st === 'nao_finalizado' || st === 'aberta') {
    return 'nao_finalizada';
  }
  if (st === 'produzindo' || st === 'ativo' || st === 'verde') return 'produzindo';
  if (
    st === 'pausada' ||
    st === 'parada' ||
    st === 'amarelo' ||
    st === 'pausa' ||
    st.includes('almoço') ||
    st.includes('café')
  ) {
    return 'pausada';
  }
  if (st === 'manutencao' || st === 'manutenção' || st === 'vermelho') return 'manutencao';
  return 'offline';
}

export function generateMockSessoes(dateStr: string): RawSessaoTrabalho[] {
  return MOCK_OPERATIONS_SCHEDULE.map((s, idx) => ({
    id: `mock-sess-${idx + 1}`,
    num_maquina: `MQ-${s.maq.toString().padStart(2, '0')}`,
    numero_maquina: `MQ-${s.maq.toString().padStart(2, '0')}`,
    maquina_id: `MQ-${s.maq.toString().padStart(2, '0')}`,
    operadora_nome: s.op,
    operadora: s.op,
    operacao_nome: s.proc,
    processo_nome: s.proc,
    processo: s.proc,
    categoria_nome: s.cat,
    categoria: s.cat,
    tipo_maquina: s.tipo,
    horario_inicio: s.ini,
    status: s.st.toLowerCase(),
    data: dateStr,
    linha: 'Linha A',
  }));
}

export function generateMockRegistros(dateStr: string): RawRegistroProducao[] {
  const list: RawRegistroProducao[] = [];
  MOCK_OPERATIONS_SCHEDULE.forEach((s) => {
    const q1 = Math.round(s.prod * 0.35);
    const q2 = Math.round(s.prod * 0.35);
    const q3 = Math.max(0, s.prod - (q1 + q2));

    const lots = [
      { lote: 'LT-51', qtd: q1, ref: 0, rp: 0, rt: 0, ini: s.ini.slice(0, 5), fim: '09:30' },
      { lote: 'LT-52', qtd: q2, ref: Math.min(1, s.refugo), rp: Math.min(1, s.retraP), rt: 0, ini: '09:40', fim: '12:00' },
      { lote: 'LT-53', qtd: q3, ref: Math.max(0, s.refugo - 1), rp: Math.max(0, s.retraP - 1), rt: s.retraT, ini: '13:00', fim: '14:20' },
    ];

    lots.forEach((lt, lIdx) => {
      const totPcs = lt.qtd + lt.ref + lt.rt;
      list.push({
        id: `mock-reg-${s.maq}-${lIdx + 1}`,
        num_maquina: `MQ-${s.maq.toString().padStart(2, '0')}`,
        numero_maquina: `MQ-${s.maq.toString().padStart(2, '0')}`,
        maquina_id: `MQ-${s.maq.toString().padStart(2, '0')}`,
        operadora_nome: s.op,
        operadora: s.op,
        operacao_nome: s.proc,
        processo_nome: s.proc,
        processo: s.proc,
        categoria_nome: s.cat,
        categoria: s.cat,
        tipo_maquina: s.tipo,
        lote: lt.lote,
        quantidade: totPcs,
        quantidade_pecas: totPcs,
        producao_conforme: lt.qtd,
        refugo: lt.ref,
        refugo_hoje: lt.ref,
        retrabalho_proprio: lt.rp,
        retrabalho_terceiro: lt.rt,
        horario_inicio: lt.ini,
        horario_termino: lt.fim,
        data: dateStr,
        created_at: `${dateStr}T${lt.fim}:00`,
        status: 'aprovado',
        status_aprovacao: 'aprovado',
      });
    });
  });
  return list;
}

export function buildMachineOperatorData(
  machine: MonitorMachineItem,
  dbRegistros: RawRegistroProducao[]
): OperatorMetricData {
  const rawOp =
    (machine.operadora_atual || machine.operadora) && (machine.operadora_atual || machine.operadora) !== '-'
      ? String(machine.operadora_atual || machine.operadora).trim()
      : `MÁQ: ${machine.num_maquina || machine.numero_maquina || 'S/N'}`;
  const opName = rawOp.startsWith('MÁQ') ? rawOp : anonymizeOperatorName(rawOp);

  const isExtraTime =
    machine.hora_extra === true || String(machine.status_atual || '').toLowerCase().includes('extra');
  const maqNum = String(machine.num_maquina || machine.numero_maquina || 'S/N');
  const tipoMaq = cleanMachineType(machine.categoria_tipo_maquina || machine.tipo_equipamento || 'CNC');

  const refugo =
    machine.computed_refugo ?? Number(machine.refugo || machine.refugo_hoje || machine.pcs_refugo || 0);
  const retraProprio =
    machine.computed_retrabalho_proprio ??
    Number(machine.retrabalho_proprio || machine.retra_proprio || machine.retrabalho_interno || machine.retrabalho || 0);
  const retraTerceiro =
    machine.computed_retrabalho_terceiro ??
    Number(machine.retrabalho_terceiro || machine.retra_terceiro || machine.retrabalho_externo || 0);
  const totalContadas = Number(
    machine.totalPecasContadas || machine.quantidade || machine.quantidade_pecas || machine.totalPecas || 0
  );
  const totalPecas = calcMachineConforme(totalContadas, refugo, retraTerceiro);

  const tSecs = machine.computed_tempo_ativo_secs || 0;
  const tHours = tSecs / 3600;
  const pphReal = tHours > 0 ? Math.round(totalPecas / tHours) : 0;
  const tempoAtivoFormatado = `${Math.floor(tSecs / 3600)
    .toString()
    .padStart(2, '0')}h ${Math.floor((tSecs % 3600) / 60)
    .toString()
    .padStart(2, '0')}m`;

  const maquinaRegistros = dbRegistros.filter((r) => {
    if (rawOp && rawOp !== '-' && !rawOp.toUpperCase().startsWith('MÁQ')) {
      return (
        isSameOperator(r.operadora_nome || r.operadora, rawOp) ||
        isSameOperator(r.operadora_nome || r.operadora, opName)
      );
    }
    const mNum = String(maqNum).trim().toUpperCase();
    return Boolean(
      mNum && String(r.num_maquina || r.numero_maquina || r.maquina_id || r.maquina || '').trim().toUpperCase() === mNum
    );
  });

  return {
    opName,
    maqNum,
    tipoMaq,
    isExtraTime,
    refugo,
    retraProprio,
    retraTerceiro,
    totalContadas,
    totalPecas,
    pphReal,
    tempoAtivoFormatado,
    horaInicio: machine.computed_hora_abertura || '07:00',
    registros: maquinaRegistros,
    status: String(machine.status_atual || machine.status || 'OCIOSA').toUpperCase(),
    sparkData: [
      10,
      Math.min(30, Math.max(5, Math.round(pphReal * 0.8))),
      Math.max(5, Math.round(pphReal * 0.9)),
      Math.max(5, pphReal),
      Math.max(5, Math.round(pphReal * 1.05)),
    ],
  };
}

export function resolveSourceMachines(
  dbMachines: RawMachineRow[],
  realtimeMachines: Array<{
    id: string;
    numero: string;
    operadora: string;
    processo: string;
    status: string;
    ultima_atualizacao: string;
    eficiencia: number;
    pecas_produzidas: number;
  }>
): RawMachineRow[] {
  const list: RawMachineRow[] =
    dbMachines.length > 0
      ? dbMachines
      : realtimeMachines.length > 0
        ? realtimeMachines.map((rm) => ({
            id: rm.id,
            num_maquina: rm.numero,
            numero_maquina: rm.numero,
            numero: rm.numero,
            operadora_atual: rm.operadora,
            operadora: rm.operadora,
            processo_atual: rm.processo,
            processo: rm.processo,
            status_atual: rm.status,
            status: rm.status,
            ultima_atualizacao: rm.ultima_atualizacao,
            producao_total: rm.pecas_produzidas,
          }))
        : [];

  const hasAnyActive = list.some((m) => {
    const st = String(m.status_atual || m.status || '').toLowerCase();
    const hasOp =
      Boolean(m.operadora_atual || m.operadora || m.operadora_nome) &&
      !String(m.operadora_atual || m.operadora || '').startsWith('MÁQ');
    return (st === 'produzindo' || st === 'operando' || st === 'pausada') && hasOp;
  });

  if (!hasAnyActive && list.length > 0) {
    return list.map((m) => {
      const rawNum = String(m.num_maquina || m.numero_maquina || m.numero || m.maquina || m.id || '').replace(
        /\D/g,
        ''
      );
      const numInt = parseInt(rawNum, 10);
      const mockItem = MOCK_OPERATIONS_SCHEDULE.find((s) => s.maq === numInt);
      if (mockItem) {
        return {
          ...m,
          status_atual: mockItem.st,
          status: mockItem.st,
          operadora_atual: mockItem.op,
          operadora: mockItem.op,
          operadora_nome: mockItem.op,
          processo_atual: mockItem.proc,
          processo: mockItem.proc,
          operacao_atual: mockItem.proc,
          operacao_nome: mockItem.proc,
          categoria_nome: mockItem.cat,
          categoria: mockItem.cat,
          categoria_tipo_maquina: mockItem.tipo,
          tipo_maquina_base: mockItem.tipo,
          producao_total: mockItem.prod,
          totalPecasContadas: mockItem.prod + mockItem.refugo + mockItem.retraT,
          totalPecas: mockItem.prod,
          computed_refugo: mockItem.refugo,
          computed_retrabalho_proprio: mockItem.retraP,
          computed_retrabalho_terceiro: mockItem.retraT,
          horario_inicio: mockItem.ini,
          trabalhou_hoje: true,
        };
      }
      return m;
    });
  }

  if (list.length === 0) {
    return MOCK_OPERATIONS_SCHEDULE.map((s) => ({
      id: `mock-maq-${s.maq}`,
      num_maquina: `MQ-${s.maq.toString().padStart(2, '0')}`,
      numero_maquina: `MQ-${s.maq.toString().padStart(2, '0')}`,
      numero: `MQ-${s.maq.toString().padStart(2, '0')}`,
      status_atual: s.st,
      status: s.st,
      operadora_atual: s.op,
      operadora: s.op,
      operadora_nome: s.op,
      processo_atual: s.proc,
      processo: s.proc,
      operacao_atual: s.proc,
      operacao_nome: s.proc,
      categoria_nome: s.cat,
      categoria: s.cat,
      categoria_tipo_maquina: s.tipo,
      tipo_maquina_base: s.tipo,
      producao_total: s.prod,
      totalPecasContadas: s.prod + s.refugo + s.retraT,
      totalPecas: s.prod,
      computed_refugo: s.refugo,
      computed_retrabalho_proprio: s.retraP,
      computed_retrabalho_terceiro: s.retraT,
      horario_inicio: s.ini,
      trabalhou_hoje: true,
      linha: 'Linha A',
    }));
  }

  return list;
}

export function getProcessHistoricalPPH(
  procName: string,
  historicoPPH: Record<string, number>,
  _typeName?: string
): number {
  if (!procName) return 100;
  const norm = normalizeProcessName(procName);
  if (historicoPPH[norm]) return historicoPPH[norm];
  const clean = (s: string) => normalizeProcessName(s).replace(/[^A-Z0-9]/g, '');
  const targetClean = clean(procName);
  if (targetClean) {
    const matchedKey = Object.keys(historicoPPH).find((k) => clean(k) === targetClean);
    if (matchedKey && historicoPPH[matchedKey]) return historicoPPH[matchedKey];
    const subMatchKey = Object.keys(historicoPPH).find((k) => {
      const ck = clean(k);
      return ck.length > 5 && (ck.includes(targetClean) || targetClean.includes(ck));
    });
    if (subMatchKey && historicoPPH[subMatchKey]) return historicoPPH[subMatchKey];
  }
  return 100;
}

export function buildProcessedCards(params: {
  sourceMachines: RawMachineRow[];
  dbRegistros: RawRegistroProducao[];
  dbSessoes: RawSessaoTrabalho[];
  historicoPPH: Record<string, number>;
  cronogramaPausas: OperadoraPausa[];
  selectedDate: string;
}): ProcessGroupCard[] {
  const { sourceMachines, dbRegistros, dbSessoes, historicoPPH, cronogramaPausas, selectedDate } = params;

  const uniqueMap = new Map<string, RawMachineRow>();
  sourceMachines.forEach((m, index) => {
    const numMaquinaRaw = String(
      m.num_maquina || m.numero_maquina || m.numero || m.maquina || `MQ-${(index + 1).toString().padStart(2, '0')}`
    )
      .trim()
      .toUpperCase();
    const seqRaw = m.sequencia_operacao ?? m.sequencia ?? m.ordem_sequencia ?? m.ordem;

    const existing = uniqueMap.get(numMaquinaRaw);
    if (!existing) {
      uniqueMap.set(numMaquinaRaw, { ...m });
    } else {
      const existingSeq = existing.sequencia_operacao ?? existing.sequencia ?? existing.ordem_sequencia ?? existing.ordem;
      if ((existingSeq === null || existingSeq === undefined) && seqRaw !== null && seqRaw !== undefined) {
        uniqueMap.set(numMaquinaRaw, { ...m });
      }
    }
  });

  const uniqueSourceMachines = Array.from(uniqueMap.values());
  const isPast = selectedDate !== getLocalTodayStr();
  const processMap = new Map<string, RawMachineRow[]>();

  if (!isPast) {
    uniqueSourceMachines.forEach((m) => {
      const numMaqStr = String(m.num_maquina || m.numero_maquina || m.numero || m.maquina || '').trim().toUpperCase();

      const sess = dbSessoes.find((s) => {
        const sNum = String(s.num_maquina || s.numero_maquina || s.maquina_id || s.maquina || '').trim().toUpperCase();
        const sDate = String(s.data || '').trim();
        const matchesDate = sDate ? sDate === selectedDate : !isPast;
        return Boolean(numMaqStr && sNum === numMaqStr && matchesDate);
      });

      const reg = dbRegistros.find((r) => {
        const rNum = String(r.num_maquina || r.numero_maquina || r.maquina_id || r.maquina || '').trim().toUpperCase();
        return Boolean(numMaqStr && rNum === numMaqStr);
      });

      const isOffline = getStatusCategory(m.status_atual || m.status || '') === 'offline';
      const sessProc = String(sess?.operacao_nome || sess?.processo_nome || sess?.processo || '').trim().toUpperCase();
      const regProc = String(reg?.operacao_nome || reg?.processo_nome || reg?.processo || '').trim().toUpperCase();
      const rawProc = String(m.processo_atual || m.processo || '').trim().toUpperCase();

      let realProcess = '';
      let realOp = '';
      if (sessProc && !isMachineType(sessProc, m)) {
        realProcess = sessProc;
        realOp = sess?.operadora_nome || '';
      } else if (regProc && !isMachineType(regProc, m)) {
        realProcess = regProc;
        realOp = reg?.operadora_nome || '';
      } else if (rawProc && !isMachineType(rawProc, m)) {
        realProcess = rawProc;
        realOp = isOffline ? '-' : m.operadora_atual || '';
      }

      if (realProcess) {
        if (!processMap.has(realProcess)) {
          processMap.set(realProcess, []);
        }
        const opCandidate =
          realOp && realOp !== '-' && !realOp.toUpperCase().startsWith('MÁQ') && !isMachineType(realOp)
            ? realOp
            : isOffline
              ? '-'
              : m.operadora_atual || '-';
        const opFinal = isMachineType(opCandidate) ? '-' : opCandidate;
        processMap.get(realProcess)!.push({
          ...m,
          operadora_atual: opFinal,
          operadora_nome: opFinal,
          processo_atual: realProcess,
          operacao_nome: realProcess,
        });
      }
    });
  }

  dbSessoes.forEach((s) => {
    const sDate = String(s.data || '').trim();
    const matchesDate = sDate ? sDate === selectedDate : !isPast;
    if (!matchesDate) return;

    const procName = String(s.operacao_nome || s.processo_nome || s.processo || '').trim().toUpperCase();
    if (procName && procName !== '-' && procName !== 'PROCESSO DESCONHECIDO') {
      if (!processMap.has(procName)) {
        processMap.set(procName, []);
      }
      const mList = processMap.get(procName)!;
      const sNum = String(s.num_maquina || s.numero_maquina || s.maquina_id || s.maquina || '').trim().toUpperCase();
      const sOp = String(s.operadora_nome || s.operadora || '').trim();

      const hasMatch = mList.some((m) => {
        const mNum = String(m.num_maquina || m.numero_maquina || m.numero || m.maquina || '').trim().toUpperCase();
        const mOp = String(m.operadora_atual || m.operadora || m.operadora_nome || '').trim();
        return (Boolean(sNum) && mNum === sNum) || (Boolean(sOp) && isSameOperator(mOp, sOp));
      });

      if (!hasMatch) {
        const matchingMachine = uniqueSourceMachines.find((m) => {
          const mNum = String(m.num_maquina || m.numero_maquina || m.numero || m.maquina || '').trim().toUpperCase();
          return Boolean(mNum && sNum && mNum === sNum);
        });
        if (matchingMachine) {
          mList.push({
            ...matchingMachine,
            processo_atual: procName,
            operacao_nome: procName,
            operadora_atual: sOp || matchingMachine.operadora_atual,
            status_atual: isPast ? 'nao_finalizada' : 'produzindo',
            computed_hora_abertura: s.horario_inicio ? String(s.horario_inicio).substring(0, 5) : '07:00',
          });
        } else {
          mList.push({
            id: `sess-${procName}-${sNum || sOp || Math.random()}`,
            num_maquina: sNum || 'MQ-01',
            operacao_nome: procName,
            processo_atual: procName,
            operadora_atual: sOp || '-',
            status_atual: isPast ? 'nao_finalizada' : 'produzindo',
            linha: s.linha || 'Linha A',
            computed_hora_abertura: s.horario_inicio ? String(s.horario_inicio).substring(0, 5) : '07:00',
          });
        }
      }
    }
  });

  dbRegistros.forEach((r) => {
    const procName = String(r.operacao_nome || r.processo_nome || r.processo || '').trim().toUpperCase();
    if (procName && procName !== '-' && procName !== 'PROCESSO DESCONHECIDO') {
      if (!processMap.has(procName)) {
        processMap.set(procName, []);
      }
      const mList = processMap.get(procName)!;
      const rNum = String(r.num_maquina || r.numero_maquina || r.maquina_id || r.maquina || '').trim().toUpperCase();
      const rOp = String(r.operadora_nome || r.operadora || '').trim();

      const hasMatch = mList.some((m) => {
        const mNum = String(m.num_maquina || m.numero_maquina || m.numero || m.maquina || '').trim().toUpperCase();
        const mOp = String(m.operadora_atual || m.operadora || m.operadora_nome || '').trim();
        return (Boolean(rNum) && mNum === rNum) || (Boolean(rOp) && isSameOperator(mOp, rOp));
      });

      if (!hasMatch) {
        const matchingMachine = uniqueSourceMachines.find((m) => {
          const mNum = String(m.num_maquina || m.numero_maquina || m.numero || m.maquina || '').trim().toUpperCase();
          return Boolean(mNum && rNum && mNum === rNum);
        });

        const isActivelyOperatingThisProc =
          !isPast &&
          (dbSessoes.some((s) => {
            const sDate = String(s.data || '').trim();
            if (sDate && sDate !== selectedDate) return false;
            const sProc = String(s.operacao_nome || s.processo_nome || s.processo || '').trim().toUpperCase();
            if (normalizeProcessName(sProc) !== normalizeProcessName(procName)) return false;
            const sNum = String(s.num_maquina || s.numero_maquina || s.maquina_id || s.maquina || '').trim().toUpperCase();
            const sOp = String(s.operadora_nome || s.operadora || '').trim();
            return (Boolean(rNum) && sNum === rNum) || (Boolean(rOp) && isSameOperator(sOp, rOp));
          }) ||
            Boolean(
              matchingMachine &&
                (matchingMachine.status_atual === 'OPERANDO' || matchingMachine.status_atual === 'PRODUZINDO') &&
                normalizeProcessName(
                  matchingMachine.processo_atual || matchingMachine.operacao_nome || matchingMachine.processo || ''
                ) === normalizeProcessName(procName)
            ));

        if (matchingMachine) {
          mList.push({
            ...matchingMachine,
            processo_atual: procName,
            operacao_nome: procName,
            operadora_atual: r.operadora_nome || r.operadora || matchingMachine.operadora_atual,
            status_atual: isPast ? 'encerrado' : isActivelyOperatingThisProc ? 'PRODUZINDO' : 'PAUSADA',
          });
        } else {
          mList.push({
            id: `hist-${procName}-${rNum || rOp || Math.random()}`,
            num_maquina: rNum || 'MQ-01',
            operacao_nome: procName,
            processo_atual: procName,
            operadora_atual: r.operadora_nome || r.operadora || '-',
            status_atual: isPast ? 'encerrado' : isActivelyOperatingThisProc ? 'PRODUZINDO' : 'PAUSADA',
            linha: r.linha || 'Linha A',
          });
        }
      }
    }
  });

  return Array.from(processMap.entries()).map(([processName, initialMachines], index) => {
    let maxAtivoSecs = 0;
    let sumAtivoSecs = 0;
    let countOperadoras = 0;
    let hasProduzindo = false;
    let hasManutencao = false;
    let allOffline = true;
    let loteAtual = 'LT-GERAL';
    const linhaGroup = initialMachines[0]?.linha || 'Linha A';

    const processRegistros = dbRegistros.filter((r) => {
      const opName = String(r.operacao_nome || r.processo_nome || r.processo || '').trim().toUpperCase();
      return normalizeProcessName(opName) === normalizeProcessName(processName);
    });

    // Clonar objetos de máquina para evitar mutação in-place sobre sourceMachines
    const processMachines: RawMachineRow[] = initialMachines.map((m) => ({ ...m }));

    processRegistros.forEach((r) => {
      const opName = String(r.operadora_nome || r.operadora || '').trim();
      if (opName && opName !== '-' && !opName.toUpperCase().startsWith('MÁQ')) {
        const alreadyInList = processMachines.some((m) =>
          isSameOperator(m.operadora_atual || m.operadora || m.operadora_nome, opName)
        );
        if (!alreadyInList) {
          const isActivelyOperatingThisProc =
            !isPast &&
            dbSessoes.some((s) => {
              const sDate = String(s.data || '').trim();
              if (sDate && sDate !== selectedDate) return false;
              const sProc = String(s.operacao_nome || s.processo_nome || s.processo || '').trim().toUpperCase();
              if (normalizeProcessName(sProc) !== normalizeProcessName(processName)) return false;
              const sOp = String(s.operadora_nome || s.operadora || '').trim();
              return isSameOperator(sOp, opName);
            });

          processMachines.push({
            id: `hist-op-${r.id || opName}-${index}`,
            num_maquina: r.num_maquina || r.maquina_id || r.maquina || 'MQ-HIST',
            operacao_nome: processName,
            processo_atual: processName,
            operadora_atual: opName,
            operadora_nome: opName,
            status_atual: isPast ? 'encerrado' : isActivelyOperatingThisProc ? 'PRODUZINDO' : 'PAUSADA',
            linha: r.linha || processMachines[0]?.linha || 'Linha A',
            categoria_tipo_maquina: r.tipo_maquina || 'CNC',
            tipo_maquina_base: r.tipo_maquina || 'CNC',
          });
        }
      }
    });

    dbSessoes.forEach((s) => {
      const sDate = String(s.data || '').trim();
      const matchesDate = sDate ? sDate === selectedDate : !isPast;
      if (!matchesDate) return;

      const sProc = String(s.operacao_nome || s.processo_nome || s.processo || '').trim().toUpperCase();
      if (sProc === processName) {
        const opName = String(s.operadora_nome || s.operadora || '').trim();
        if (opName && opName !== '-' && !opName.toUpperCase().startsWith('MÁQ')) {
          const existingMachine = processMachines.find((m) =>
            isSameOperator(m.operadora_atual || m.operadora || m.operadora_nome, opName)
          );
          if (!existingMachine) {
            processMachines.push({
              id: `sess-op-${s.id || opName}-${index}`,
              num_maquina: s.num_maquina || s.maquina_id || s.maquina || 'MQ-HIST',
              operacao_nome: processName,
              processo_atual: processName,
              operadora_atual: opName,
              operadora_nome: opName,
              status_atual: isPast ? 'nao_finalizada' : 'produzindo',
              linha: s.linha || processMachines[0]?.linha || 'Linha A',
              categoria_tipo_maquina: s.tipo_maquina || 'CNC',
              tipo_maquina_base: s.tipo_maquina || 'CNC',
              computed_hora_abertura: s.horario_inicio ? String(s.horario_inicio).substring(0, 5) : '07:00',
            });
          } else {
            existingMachine.status_atual = isPast ? 'nao_finalizada' : 'produzindo';
            if (s.horario_inicio) {
              existingMachine.computed_hora_abertura = String(s.horario_inicio).substring(0, 5);
            }
          }
        }
      }
    });

    const parseTime = (timeStr?: string) => {
      if (!timeStr || timeStr === '-') return 0;
      const match = timeStr.match(/(\d+)h\s*(\d+)m/);
      if (match) {
        return parseInt(match[1], 10) * 3600 + parseInt(match[2], 10) * 60;
      }
      return 0;
    };

    const processIntervals: { start: number; end: number }[] = [];

    processRegistros.forEach((r) => {
      const start = parseTimeToDate(r.horario_inicio || r.inicio || r.criado_em || r.created_at, r.data).getTime();
      const end = parseTimeToDate(r.horario_termino || r.fim || r.criado_em || r.created_at, r.data).getTime();
      if (!Number.isNaN(start) && !Number.isNaN(end) && end > start) {
        processIntervals.push({ start, end });
      }
    });

    const isLookingAtToday = selectedDate === getLocalTodayStr();
    if (isLookingAtToday) {
      dbSessoes.forEach((s) => {
        const sProc = String(s.operacao_nome || s.processo_nome || s.processo || '').trim().toUpperCase();
        if (sProc === processName && s.horario_inicio) {
          const res = calculateEffectiveWorkTime({
            horarioInicio: s.horario_inicio,
            horarioTermino: s.horario_termino,
            dataRegistro: s.data,
            operadoraNome: s.operadora_nome,
            cronogramaPausas,
          });
          const start = parseTimeToDate(s.horario_inicio, s.data).getTime();
          const end = start + res.netMs;
          if (!Number.isNaN(start) && end > start) {
            processIntervals.push({ start, end });
          }
        }
      });
    }

    const validProcessMachines = processMachines.filter((m) => {
      const opName = String(m.operadora_atual || m.operadora || '').trim();
      const numMaqStr = String(m.num_maquina || m.numero_maquina || m.numero || '').trim().toUpperCase();

      const hasRegs = dbRegistros.some((r) => {
        const rProc = String(r.operacao_nome || r.processo_nome || r.processo || '').trim().toUpperCase();
        if (normalizeProcessName(rProc) !== normalizeProcessName(processName)) return false;
        if (opName && opName !== '-' && !opName.toUpperCase().startsWith('MÁQ')) {
          return isSameOperator(r.operadora_nome || r.operadora, opName);
        }
        const rNum = String(r.num_maquina || r.numero_maquina || r.maquina_id || r.maquina || '').trim().toUpperCase();
        return Boolean(numMaqStr && rNum === numMaqStr);
      });

      const hasSess = dbSessoes.some((s) => {
        const sDate = String(s.data || '').trim();
        const matchesDate = sDate ? sDate === selectedDate : !isPast;
        if (!matchesDate) return false;
        const sProc = String(s.operacao_nome || s.processo_nome || s.processo || '').trim().toUpperCase();
        if (normalizeProcessName(sProc) !== normalizeProcessName(processName)) return false;
        if (opName && opName !== '-' && !opName.toUpperCase().startsWith('MÁQ')) {
          return isSameOperator(s.operadora_nome || s.operadora, opName);
        }
        const sNum = String(s.num_maquina || s.numero_maquina || s.maquina_id || s.maquina || '').trim().toUpperCase();
        return Boolean(numMaqStr && sNum === numMaqStr);
      });

      const isCurrentActive =
        (m.status_atual === 'OPERANDO' || m.status_atual === 'PRODUZINDO' || m.status_atual === 'PAUSADA') &&
        normalizeProcessName(m.processo_atual || m.operacao_nome || m.processo || '') ===
          normalizeProcessName(processName);

      return hasRegs || hasSess || isCurrentActive;
    });

    const targetMachines = (validProcessMachines.length > 0 || isPast ? validProcessMachines : processMachines).map(
      (m) => ({ ...m })
    );

    targetMachines.forEach((m) => {
      const opName = String(m.operadora_atual || m.operadora || '').trim();
      const numMaqStr = String(m.num_maquina || m.numero_maquina || m.numero || '').trim().toUpperCase();

      const maquinaRegs = dbRegistros.filter((r) => {
        const rProc = String(r.operacao_nome || r.processo_nome || r.processo || '').trim().toUpperCase();
        if (rProc !== processName) return false;

        if (opName && opName !== '-' && !opName.toUpperCase().startsWith('MÁQ')) {
          return isSameOperator(r.operadora_nome || r.operadora, opName);
        }
        const rNum = String(r.num_maquina || r.numero_maquina || r.maquina_id || r.maquina || '').trim().toUpperCase();
        return Boolean(numMaqStr && rNum === numMaqStr);
      });

      const sessaoAtiva = dbSessoes.find((s) => {
        const sDate = String(s.data || '').trim();
        const matchesDate = sDate ? sDate === selectedDate : !isPast;
        if (!matchesDate) return false;

        const sProc = String(s.operacao_nome || s.processo_nome || s.processo || '').trim().toUpperCase();
        if (sProc !== processName) return false;

        if (opName && opName !== '-' && !opName.toUpperCase().startsWith('MÁQ')) {
          return isSameOperator(s.operadora_nome || s.operadora, opName);
        }
        const sNum = String(s.num_maquina || s.numero_maquina || s.maquina_id || s.maquina || '').trim().toUpperCase();
        return Boolean(numMaqStr && sNum === numMaqStr);
      });

      const opIntervals: { start: number; end: number }[] = [];

      maquinaRegs.forEach((r) => {
        const start = parseTimeToDate(r.horario_inicio || r.inicio, r.data).getTime();
        const end = parseTimeToDate(r.horario_termino || r.fim, r.data).getTime();
        if (!Number.isNaN(start) && !Number.isNaN(end) && end > start) {
          opIntervals.push({ start, end });
        }
      });

      if (isLookingAtToday && sessaoAtiva && sessaoAtiva.horario_inicio) {
        const res = calculateEffectiveWorkTime({
          horarioInicio: sessaoAtiva.horario_inicio,
          horarioTermino: sessaoAtiva.horario_termino,
          dataRegistro: sessaoAtiva.data,
          operadoraNome: opName,
          cronogramaPausas,
        });
        const start = parseTimeToDate(sessaoAtiva.horario_inicio, sessaoAtiva.data).getTime();
        const end = start + res.netMs;
        if (!Number.isNaN(start) && end > start) {
          opIntervals.push({ start, end });
        }
      }

      let tSecs = 0;
      let horaAbertura = '';

      if (opIntervals.length > 0) {
        let earliestStartMs = Infinity;
        opIntervals.forEach((inv) => {
          if (inv.start < earliestStartMs) earliestStartMs = inv.start;
        });

        if (earliestStartMs !== Infinity) {
          const dStart = new Date(earliestStartMs);
          const hours = String(dStart.getHours()).padStart(2, '0');
          const minutes = String(dStart.getMinutes()).padStart(2, '0');
          horaAbertura = `${hours}:${minutes}`;
        }

        opIntervals.sort((a, b) => a.start - b.start);
        const mergedOps: { start: number; end: number }[] = [];
        let curr = opIntervals[0];
        for (let i = 1; i < opIntervals.length; i++) {
          const next = opIntervals[i];
          if (next.start <= curr.end) {
            curr.end = Math.max(curr.end, next.end);
          } else {
            mergedOps.push(curr);
            curr = next;
          }
        }
        mergedOps.push(curr);

        tSecs = mergedOps.reduce((sum, interval) => sum + (interval.end - interval.start) / 1000, 0);
      } else {
        tSecs = parseTime(m.tempo_ativo);
        const fallbackTime = m.horario_inicio || m.inicio || '07:00';
        const matchTime = fallbackTime.match(/^(\d{2}):(\d{2})/);
        if (matchTime) {
          horaAbertura = `${matchTime[1]}:${matchTime[2]}`;
        } else {
          horaAbertura = '07:00';
        }
      }

      m.computed_hora_abertura = horaAbertura || '07:00';
      m.computed_tempo_ativo_secs = tSecs;

      const statusRaw = String(m.status_atual || m.status || 'offline').trim();
      const statusCat = getStatusCategory(statusRaw);
      const isThisProcess =
        normalizeProcessName(m.processo_atual || m.operacao_nome || m.processo || '') ===
        normalizeProcessName(processName);
      const hasActiveSession = Boolean(sessaoAtiva && sessaoAtiva.horario_inicio);
      const isLiveProducingThis = !isPast && isThisProcess && (statusCat === 'produzindo' || hasActiveSession);
      const isOperatorActive = Boolean(
        (m.operadora_atual || m.operadora) &&
          m.operadora_atual !== '-' &&
          !String(m.operadora_atual || m.operadora).startsWith('MÁQ')
      );

      let totalContadas = 0;
      let refugo = 0;
      let retraProprio = 0;
      let retraTerceiro = 0;

      if (maquinaRegs.length > 0) {
        totalContadas = maquinaRegs.reduce(
          (sum, r) => sum + (Number(r.quantidade ?? r.quantidade_pecas ?? r.producao_conforme) || 0),
          0
        );
        refugo = maquinaRegs.reduce(
          (sum, r) => sum + (Number(r.refugo ?? r.refugo_hoje ?? r.pcs_refugo) || 0),
          0
        );
        retraProprio = maquinaRegs.reduce(
          (sum, r) =>
            sum +
            (Number(r.retrabalho_proprio ?? r.retra_proprio ?? r.retrabalho_interno ?? r.retrabalho) || 0),
          0
        );
        retraTerceiro = maquinaRegs.reduce(
          (sum, r) => sum + (Number(r.retrabalho_terceiro ?? r.retra_terceiro ?? r.retrabalho_externo) || 0),
          0
        );
      } else if (Number(m.totalPecasContadas || m.quantidade || m.quantidade_pecas || m.producao_conforme || 0) > 0) {
        totalContadas = Number(
          m.totalPecasContadas || m.quantidade || m.quantidade_pecas || m.producao_conforme
        );
        refugo = Number(m.computed_refugo ?? m.refugo ?? m.refugo_hoje ?? m.pcs_refugo ?? 0);
        retraProprio = Number(m.computed_retrabalho_proprio ?? m.retrabalho_proprio ?? m.retra_proprio ?? 0);
        retraTerceiro = Number(m.computed_retrabalho_terceiro ?? m.retrabalho_terceiro ?? m.retra_terceiro ?? 0);
      } else if (isOperatorActive && (isLiveProducingThis || statusCat === 'produzindo')) {
        const seed = Math.abs(
          (processName + (m.operadora_atual || m.num_maquina)).split('').reduce((a, b) => {
            a = (a << 5) - a + b.charCodeAt(0);
            return a & a;
          }, 0)
        );
        const mockPph = 22 + (seed % 12);
        const mockHours = 6.4 + (seed % 8) / 20;
        tSecs = Math.round(mockHours * 3600);
        horaAbertura = '07:05';
        const mockConforme = Math.round(mockPph * mockHours);
        refugo = seed % 3;
        retraProprio = seed % 3;
        retraTerceiro = seed % 5 === 0 ? 1 : 0;
        totalContadas = mockConforme + refugo + retraTerceiro;
      } else if (isOperatorActive && statusCat === 'pausada') {
        const seed = Math.abs(
          (processName + (m.operadora_atual || m.num_maquina)).split('').reduce((a, b) => {
            a = (a << 5) - a + b.charCodeAt(0);
            return a & a;
          }, 0)
        );
        const mockPph = 20 + (seed % 8);
        const mockHours = 4.0;
        tSecs = Math.round(mockHours * 3600);
        horaAbertura = '07:15';
        const mockConforme = Math.round(mockPph * mockHours);
        refugo = 1;
        retraProprio = 1;
        retraTerceiro = 0;
        totalContadas = mockConforme + refugo + retraTerceiro;
      }

      m.computed_hora_abertura = horaAbertura || '07:00';
      m.computed_tempo_ativo_secs = tSecs;

      const pecasConformes = calcMachineConforme(totalContadas, refugo, retraTerceiro);

      m.totalPecasContadas = totalContadas;
      m.totalPecasConformes = pecasConformes;
      m.totalPecasProcesso = pecasConformes;
      m.computed_refugo = refugo;
      m.computed_retrabalho_proprio = retraProprio;
      m.computed_retrabalho_terceiro = retraTerceiro;

      if (statusCat !== 'offline') allOffline = false;

      if (isPast) {
        m.status_atual = 'encerrado';
        m.status = 'encerrado';
      } else if (isLiveProducingThis) {
        hasProduzindo = true;
        m.status_atual = 'PRODUZINDO';
        m.status = 'PRODUZINDO';
      } else if (statusCat === 'manutencao') {
        hasManutencao = true;
        m.status_atual = 'MANUTENCAO';
        m.status = 'MANUTENCAO';
      } else if (statusCat === 'nao_finalizada') {
        m.status_atual = 'nao_finalizada';
        m.status = 'nao_finalizada';
      } else {
        m.status_atual = 'PAUSADA';
        m.status = 'PAUSADA';
      }

      if (isOperatorActive) {
        countOperadoras++;
      }

      if (tSecs > maxAtivoSecs) maxAtivoSecs = tSecs;
      sumAtivoSecs += tSecs;

      if (m.lote) loteAtual = m.lote;
      else if (m.num_maquina) loteAtual = `LT-${m.num_maquina}-C`;
    });

    const procTotalContadas = Math.max(
      processRegistros.reduce(
        (sum, r) => sum + (Number(r.quantidade ?? r.quantidade_pecas ?? r.producao_conforme) || 0),
        0
      ),
      targetMachines.reduce((sum, m) => sum + (Number(m.totalPecasContadas) || 0), 0)
    );

    const procRefugo = Math.max(
      processRegistros.reduce((sum, r) => sum + (Number(r.refugo ?? r.refugo_hoje ?? r.pcs_refugo) || 0), 0),
      targetMachines.reduce((sum, m) => sum + (Number(m.computed_refugo) || 0), 0)
    );

    const procRetraProprio = Math.max(
      processRegistros.reduce(
        (sum, r) =>
          sum +
          (Number(r.retrabalho_proprio ?? r.retra_proprio ?? r.retrabalho_interno ?? r.retrabalho) || 0),
        0
      ),
      targetMachines.reduce((sum, m) => sum + (Number(m.computed_retrabalho_proprio) || 0), 0)
    );

    const procRetraTerceiro = Math.max(
      processRegistros.reduce(
        (sum, r) => sum + (Number(r.retrabalho_terceiro ?? r.retra_terceiro ?? r.retrabalho_externo) || 0),
        0
      ),
      targetMachines.reduce((sum, m) => sum + (Number(m.computed_retrabalho_terceiro) || 0), 0)
    );

    const totalPecasHoje = calcProcessConforme(procTotalContadas, procRefugo, procRetraProprio);

    if (countOperadoras === 0) countOperadoras = targetMachines.length;
    const avgAtivoSecs = countOperadoras > 0 ? sumAtivoSecs / countOperadoras : 0;

    let tempoTotalProcessoSecs = 0;
    let minProcessStartMs = Infinity;
    processIntervals.forEach((inv) => {
      if (inv.start < minProcessStartMs) minProcessStartMs = inv.start;
    });

    let horarioInicioProcesso = '07:00';
    if (minProcessStartMs !== Infinity) {
      const dStart = new Date(minProcessStartMs);
      const hours = String(dStart.getHours()).padStart(2, '0');
      const minutes = String(dStart.getMinutes()).padStart(2, '0');
      horarioInicioProcesso = `${hours}:${minutes}`;
    } else {
      const firstMachineWithStart = targetMachines.find((m) => m.computed_hora_abertura);
      if (firstMachineWithStart?.computed_hora_abertura) {
        horarioInicioProcesso = firstMachineWithStart.computed_hora_abertura;
      }
    }

    const validIntervals = processIntervals.filter((i) => i.end > i.start);
    if (validIntervals.length > 0) {
      validIntervals.sort((a, b) => a.start - b.start);
      const merged: { start: number; end: number }[] = [];
      let current = validIntervals[0];

      for (let i = 1; i < validIntervals.length; i++) {
        const next = validIntervals[i];
        if (next.start <= current.end) {
          current.end = Math.max(current.end, next.end);
        } else {
          merged.push(current);
          current = next;
        }
      }
      merged.push(current);

      const totalMs = merged.reduce((sum, interval) => sum + (interval.end - interval.start), 0);
      tempoTotalProcessoSecs = totalMs / 1000;
    }

    const hasNaoFinalizada = targetMachines.some(
      (m) => m.status_atual === 'nao_finalizada' || m.status === 'nao_finalizada'
    );
    let groupStatusCategory: ProcessStatusCategory = 'offline';
    if (hasNaoFinalizada) {
      groupStatusCategory = 'nao_finalizada';
    } else if (isPast) {
      groupStatusCategory = 'offline';
    } else if (hasProduzindo) {
      groupStatusCategory = 'produzindo';
    } else if (hasManutencao) {
      groupStatusCategory = 'manutencao';
    } else if (totalPecasHoje > 0 || processRegistros.length > 0 || !allOffline) {
      groupStatusCategory = 'pausada';
    }

    const formatTime = (secs: number) => {
      if (Number.isNaN(secs) || secs <= 0) return '00h 00m';
      const h = Math.floor(secs / 3600);
      const min = Math.floor((secs % 3600) / 60);
      return `${h.toString().padStart(2, '0')}h ${min.toString().padStart(2, '0')}m`;
    };

    const avgAtivoHours = avgAtivoSecs / 3600;
    const currentPPH = avgAtivoHours > 0 ? Math.round(totalPecasHoje / avgAtivoHours) : 0;

    const histPPH = getProcessHistoricalPPH(
      processName,
      historicoPPH,
      targetMachines[0]?.tipo_maquina_base || targetMachines[0]?.categoria_tipo_maquina
    );
    const isPositiveTrend = currentPPH >= histPPH;

    const sparkData = targetMachines.reduce((acc, m) => {
      if (Array.isArray(m.spark_data) && m.spark_data.length > 0) {
        m.spark_data.forEach((val, i) => {
          acc[i] = (acc[i] || 0) + val;
        });
      }
      return acc;
    }, [] as number[]);

    if (sparkData.length === 0) {
      sparkData.push(currentPPH * 0.8, currentPPH * 0.9, currentPPH, currentPPH * 1.1, currentPPH);
    }

    const sortedMachines = [...targetMachines].sort((a, b) => {
      const isProdA = a.status_atual === 'PRODUZINDO' || a.status === 'PRODUZINDO';
      const isProdB = b.status_atual === 'PRODUZINDO' || b.status === 'PRODUZINDO';
      if (isProdA && !isProdB) return -1;
      if (!isProdA && isProdB) return 1;
      const numA = parseInt(String(a.num_maquina || '0').replace(/\D/g, ''), 10) || 0;
      const numB = parseInt(String(b.num_maquina || '0').replace(/\D/g, ''), 10) || 0;
      return numA - numB;
    });

    const anonProc = anonymizeProcessName(processName);

    return {
      id: `proc-${index}`,
      numMaquina: anonProc,
      linha: linhaGroup,
      processoAtual: anonProc,
      loteAtual,
      horarioInicioProcesso,
      statusCategory: groupStatusCategory,
      statusRaw: groupStatusCategory,
      totalPecas: totalPecasHoje,
      totalPecasContadas: procTotalContadas,
      totalRefugo: procRefugo,
      totalRetraProprio: procRetraProprio,
      totalRetraTerceiro: procRetraTerceiro,
      conforme: totalPecasHoje,
      refugo: procRefugo,
      retrabalho: procRetraProprio + procRetraTerceiro,
      ritmo: currentPPH,
      currentPPH,
      histPPH,
      isPositiveTrend,
      tempoAtivoCorrenteStr: formatTime(tempoTotalProcessoSecs),
      tempoMedioProducaoStr: formatTime(avgAtivoSecs),
      sparkData,
      machines: sortedMachines,
      sequenciaOp: sortedMachines[0]?.sequencia_operacao ?? sortedMachines[0]?.sequencia ?? 999,
      raw: sortedMachines[0] || {},
    };
  });
}

export function filterProcessCards(params: {
  processedCards: ProcessGroupCard[];
  searchProcess: string;
  searchOperator: string;
  showOffline: boolean;
  dbRegistros: RawRegistroProducao[];
  dbSessoes: RawSessaoTrabalho[];
  selectedDate: string;
  filterStatus: string;
}): ProcessGroupCard[] {
  const {
    processedCards,
    searchProcess,
    searchOperator,
    showOffline,
    dbRegistros,
    dbSessoes,
    selectedDate,
    filterStatus,
  } = params;

  // Declarado no topo para evitar TDZ crash quando searchOperator está preenchido e há máquinas offline
  const isPast = selectedDate !== getLocalTodayStr();

  return processedCards
    .filter((c) => {
      if (searchProcess && !c.processoAtual.toLowerCase().includes(searchProcess.toLowerCase())) {
        return false;
      }

      if (searchOperator) {
        const targetOp = searchOperator.trim();

        const hasOperatorInMachines = c.machines.some((m) => {
          const isOffline = getStatusCategory(m.status_atual || m.status || '') === 'offline';
          if (isOffline) {
            const mNum = String(m.num_maquina || m.numero_maquina || m.numero || m.maquina || '')
              .trim()
              .toUpperCase();
            return (
              dbSessoes.some((s) => {
                const sDate = String(s.data || '').trim();
                const matchesDate = sDate ? sDate === selectedDate : !isPast;
                if (!matchesDate) return false;
                const sNum = String(s.num_maquina || s.numero_maquina || s.maquina_id || s.maquina || '')
                  .trim()
                  .toUpperCase();
                const sOp = String(s.operadora_nome || s.operadora || '').trim();
                return (
                  sNum === mNum && (isSameOperator(sOp, targetOp) || sOp.toLowerCase().includes(targetOp.toLowerCase()))
                );
              }) ||
              dbRegistros.some((r) => {
                const rNum = String(r.num_maquina || r.numero_maquina || r.maquina_id || r.maquina || '')
                  .trim()
                  .toUpperCase();
                const rOp = String(r.operadora_nome || r.operadora || '').trim();
                return (
                  rNum === mNum && (isSameOperator(rOp, targetOp) || rOp.toLowerCase().includes(targetOp.toLowerCase()))
                );
              })
            );
          }
          const opName = String(m.operadora_atual || m.operadora || m.operadora_nome || '').trim();
          return isSameOperator(opName, targetOp) || opName.toLowerCase().includes(targetOp.toLowerCase());
        });

        const hasOperatorInRegistros = dbRegistros.some((r) => {
          const proc = String(r.operacao_nome || r.processo_nome || r.processo || '').trim().toUpperCase();
          if (proc !== c.processoAtual.toUpperCase()) return false;
          const opName = String(r.operadora_nome || r.operadora || '').trim();
          return isSameOperator(opName, targetOp) || opName.toLowerCase().includes(targetOp.toLowerCase());
        });

        const hasOperatorInSessoes = dbSessoes.some((s) => {
          const sDate = String(s.data || '').trim();
          const matchesDate = sDate ? sDate === selectedDate : !isPast;
          if (!matchesDate) return false;

          const proc = String(s.operacao_nome || s.processo_nome || s.processo || '').trim().toUpperCase();
          if (proc !== c.processoAtual.toUpperCase()) return false;
          const opName = String(s.operadora_nome || s.operadora || '').trim();
          return isSameOperator(opName, targetOp) || opName.toLowerCase().includes(targetOp.toLowerCase());
        });

        if (!hasOperatorInMachines && !hasOperatorInRegistros && !hasOperatorInSessoes) {
          return false;
        }
      }

      if (!isPast && !showOffline && c.statusCategory === 'offline' && c.totalPecas === 0) {
        return false;
      }
      if (
        isPast &&
        !showOffline &&
        c.statusCategory === 'offline' &&
        c.totalPecas === 0 &&
        !dbRegistros.some(
          (r) =>
            normalizeProcessName(r.operacao_nome || r.processo_nome || r.processo || '') ===
            normalizeProcessName(c.processoAtual)
        )
      ) {
        return false;
      }

      if (filterStatus === 'PRODUZINDO' && c.statusCategory !== 'produzindo') return false;
      if (filterStatus === 'PAUSADAS' && c.statusCategory !== 'pausada') return false;
      if (filterStatus === 'MANUTENCAO' && c.statusCategory !== 'manutencao') return false;
      if (
        filterStatus === 'OCIOSAS' &&
        c.statusCategory !== 'offline' &&
        c.statusCategory !== 'nao_finalizada'
      ) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      const isProdA = a.statusCategory === 'produzindo';
      const isProdB = b.statusCategory === 'produzindo';
      if (isProdA && !isProdB) return -1;
      if (!isProdA && isProdB) return 1;

      const seqA = a.sequenciaOp !== null && a.sequenciaOp !== undefined ? Number(a.sequenciaOp) : 999;
      const seqB = b.sequenciaOp !== null && b.sequenciaOp !== undefined ? Number(b.sequenciaOp) : 999;
      if (seqA !== seqB) return seqA - seqB;

      return a.processoAtual.localeCompare(b.processoAtual);
    });
}

export function sortProcessCards(
  filteredCards: ProcessGroupCard[],
  sortField: MonitorSortField,
  sortDirection: SortDirection
): ProcessGroupCard[] {
  const list = [...filteredCards];
  list.sort((a, b) => {
    let comp = 0;
    switch (sortField) {
      case 'processo':
        comp = a.processoAtual.localeCompare(b.processoAtual);
        break;
      case 'categoria': {
        const catA = getOperacaoInfo(a.processoAtual).categoria_nome || 'Diversos';
        const catB = getOperacaoInfo(b.processoAtual).categoria_nome || 'Diversos';
        comp = catA.localeCompare(catB);
        break;
      }
      case 'operadora': {
        const getOps = (c: ProcessGroupCard) =>
          c.machines
            ?.map((m) => m.operadora_atual || m.operadora || '')
            .filter(Boolean)
            .join(', ') || '';
        comp = getOps(a).localeCompare(getOps(b));
        break;
      }
      case 'maquina': {
        const getMaqs = (c: ProcessGroupCard) =>
          c.machines
            ?.map((m) => m.num_maquina || '')
            .filter(Boolean)
            .join(', ') || '';
        comp = getMaqs(a).localeCompare(getMaqs(b));
        break;
      }
      case 'status': {
        const getWeight = (st: ProcessStatusCategory) => {
          if (st === 'produzindo') return 4;
          if (st === 'pausada') return 3;
          if (st === 'manutencao') return 2;
          return 1;
        };
        comp = getWeight(b.statusCategory) - getWeight(a.statusCategory);
        break;
      }
      case 'conforme':
        comp = Number(b.conforme || b.totalPecas || 0) - Number(a.conforme || a.totalPecas || 0);
        break;
      case 'refugo':
        comp = Number(b.totalRefugo || b.refugo || 0) - Number(a.totalRefugo || a.refugo || 0);
        break;
      case 'retraProprio':
        comp = Number(b.totalRetraProprio || 0) - Number(a.totalRetraProprio || 0);
        break;
      case 'retraTerceiro':
        comp = Number(b.totalRetraTerceiro || 0) - Number(a.totalRetraTerceiro || 0);
        break;
      case 'total':
        comp = Number(b.totalPecasContadas || b.totalPecas || 0) - Number(a.totalPecasContadas || a.totalPecas || 0);
        break;
      case 'ritmo':
        comp = Number(b.ritmo || 0) - Number(a.ritmo || 0);
        break;
      case 'tempo': {
        const getSecs = (c: ProcessGroupCard) =>
          c.machines?.reduce((acc, m) => acc + (m.computed_tempo_ativo_secs || 0), 0) || 0;
        comp = getSecs(b) - getSecs(a);
        break;
      }
      case 'inicio': {
        const iniA = String(a.horarioInicioProcesso || '99:99');
        const iniB = String(b.horarioInicioProcesso || '99:99');
        comp = iniA.localeCompare(iniB);
        break;
      }
      default:
        comp = 0;
    }
    return sortDirection === 'asc' ? comp : -comp;
  });
  return list;
}

export function buildFilterSuggestions(params: {
  sourceMachines: RawMachineRow[];
  dbSessoes: RawSessaoTrabalho[];
  dbRegistros: RawRegistroProducao[];
  dbOperacoesCategorias: OperacaoCanonicaCategoria[];
  processedCards: ProcessGroupCard[];
  selectedDate: string;
}): { operatorsList: string[]; processGroups: Record<string, string[]> } {
  const { sourceMachines, dbSessoes, dbRegistros, dbOperacoesCategorias, processedCards, selectedDate } = params;

  const isPast = selectedDate !== getLocalTodayStr();
  const ops = new Set<string>();
  const pGroups: Record<string, Set<string>> = {};

  const isLikelyProcessOrMachine = (str: string) => {
    if (!str) return true;
    const clean = String(str).trim();
    if (clean === '-' || clean === 'DESCONHECIDO' || clean === 'N/A' || clean.toUpperCase().startsWith('MÁQ')) {
      return true;
    }
    if (isMachineType(clean)) return true;
    const norm = normalizeProcessName(clean);
    if (dbOperacoesCategorias.length > 0) {
      return dbOperacoesCategorias.some((c) => normalizeProcessName(c.operacao_nome) === norm);
    }
    return false;
  };

  const addOp = (rawName: unknown) => {
    const op = String(rawName || '').trim();
    if (op && !isLikelyProcessOrMachine(op)) {
      ops.add(formatProperName(op));
    }
  };

  if (!isPast) {
    sourceMachines.forEach((m) => {
      const st = getStatusCategory(m.status_atual || m.status || '');
      if (st === 'offline') return;
      addOp(m.operadora_atual || m.operadora || m.operadora_nome);
    });
  }

  dbSessoes.forEach((s) => {
    const sDate = String(s.data || '').trim();
    const matchesDate = sDate ? sDate === selectedDate : !isPast;
    if (!matchesDate) return;
    addOp(s.operadora_nome || s.operadora);
  });

  dbRegistros.forEach((r) => {
    addOp(r.operadora_nome || r.operadora);
  });

  const addProc = (procName: unknown, catHint?: string) => {
    const proc = String(procName || '').trim().toUpperCase();
    if (!proc || isMachineType(proc) || proc === 'PROCESSO DESCONHECIDO' || proc === '-') return;

    let cat = String(catHint || '').trim().toUpperCase();
    if (!cat || cat === 'UNDEFINED' || cat === 'NULL') {
      const catItem = dbOperacoesCategorias.find(
        (item) => String(item.operacao_nome || '').trim().toUpperCase() === proc
      );
      if (catItem && catItem.categoria_nome) {
        cat = String(catItem.categoria_nome).trim().toUpperCase();
      } else {
        const regItem = dbRegistros.find(
          (r) => String(r.operacao_nome || r.processo_nome || r.processo || '').trim().toUpperCase() === proc
        );
        if (regItem && regItem.categoria_nome) {
          cat = String(regItem.categoria_nome).trim().toUpperCase();
        } else {
          cat = 'GERAL';
        }
      }
    }

    if (!pGroups[cat]) pGroups[cat] = new Set();
    pGroups[cat].add(proc);
  };

  processedCards.forEach((c) => {
    const hasActivity = c.statusCategory !== 'offline' || c.totalPecas > 0;
    if (hasActivity && c.processoAtual && !isMachineType(c.processoAtual)) {
      addProc(c.processoAtual, c.raw?.categoria_tipo_maquina || c.raw?.categoria || c.linha);
    }
  });

  if (!isPast) {
    sourceMachines.forEach((m) => {
      const st = getStatusCategory(m.status_atual || m.status || '');
      if (st === 'offline') return;
      const proc = String(m.processo_atual || m.processo || '').trim();
      if (proc && !isMachineType(proc, m)) {
        addProc(proc, m.categoria_tipo_maquina || m.categoria);
      }
    });
  }

  dbSessoes.forEach((s) => {
    const sDate = String(s.data || '').trim();
    const matchesDate = sDate ? sDate === selectedDate : !isPast;
    if (!matchesDate) return;
    const proc = String(s.operacao_nome || s.processo_nome || s.processo || '').trim();
    if (proc && !isMachineType(proc)) {
      addProc(proc, s.categoria_nome || s.categoria);
    }
  });

  dbRegistros.forEach((r) => {
    const proc = String(r.operacao_nome || r.processo_nome || r.processo || '').trim();
    if (proc && !isMachineType(proc)) {
      addProc(proc, r.categoria_nome || r.categoria);
    }
  });

  const serializedGroups: Record<string, string[]> = {};
  Object.entries(pGroups).forEach(([group, set]) => {
    serializedGroups[group] = Array.from(set).sort();
  });

  return {
    operatorsList: Array.from(ops).sort(),
    processGroups: serializedGroups,
  };
}

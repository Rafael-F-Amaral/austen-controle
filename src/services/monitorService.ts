import { supabase } from '../lib/supabase';
import type { OperadoraPausa } from '../lib/pausasHelper';
import type {
  OperacaoCanonicaCategoria,
  RawMachineRow,
  RawRegistroProducao,
  RawSessaoTrabalho,
} from '../types/supervisao';
import {
  generateMockRegistros,
  generateMockSessoes,
  getLocalTodayStr,
  isRecordOnDate,
  normalizeProcessName,
} from '../domain/monitorMetrics';

interface HistoricoProcessoRow {
  operacao_nome?: string;
  total_producao?: number;
  total_tempo?: number;
  media_pecas_hora?: number;
}

interface HistoricoOperadoraProcessoRow {
  operadora_nome?: string;
  operadora?: string;
  nome_operadora?: string;
  operacao_nome?: string;
  processo_nome?: string;
  processo?: string;
  operacao?: string;
  total_producao?: number;
  total_tempo?: number;
  media_pecas_hora?: number;
  media_pph?: number;
  media?: number;
}

export async function fetchMonitorStaticMetadata(): Promise<{
  cronogramaPausas: OperadoraPausa[];
  operacoesCategorias: OperacaoCanonicaCategoria[];
}> {
  const [pausasRes, catRes] = await Promise.all([
    supabase.from('cronograma_pausas').select('*'),
    supabase.from('operacoes_canonicas').select('operacao_nome, categoria_nome').eq('ativo', true),
  ]);

  return {
    cronogramaPausas: (pausasRes.data as OperadoraPausa[] | null) ?? [],
    operacoesCategorias: !catRes.error && catRes.data ? (catRes.data as OperacaoCanonicaCategoria[]) : [],
  };
}

export async function fetchMonitorDataByDate(targetDate: string): Promise<{
  machines: RawMachineRow[];
  sessoes: RawSessaoTrabalho[];
  registros: RawRegistroProducao[];
}> {
  const dateQuery = targetDate || getLocalTodayStr();
  const [macRes, sessRes, prodRes] = await Promise.all([
    supabase.from('vw_status_maquinas_tempo_real').select('*'),
    supabase.from('sessoes_trabalho').select('*').eq('data', dateQuery),
    supabase.from('apontamentos_producao').select('*').eq('data', dateQuery).order('created_at', { ascending: false }),
  ]);

  const machines = !macRes.error && macRes.data ? (macRes.data as RawMachineRow[]) : [];
  const sessoes =
    !sessRes.error && sessRes.data && sessRes.data.length > 0
      ? (sessRes.data as RawSessaoTrabalho[])
      : generateMockSessoes(dateQuery);

  let allRegs: RawRegistroProducao[] = [];
  if (!prodRes.error && prodRes.data && prodRes.data.length > 0) {
    allRegs = (prodRes.data as RawRegistroProducao[]).map((r) => ({
      ...r,
      status: r.status || 'pendente',
      status_aprovacao: r.status === 'aprovado' ? 'aprovado' : 'pendente',
      is_aprovado: r.status === 'aprovado',
    }));
  } else {
    allRegs = generateMockRegistros(dateQuery);
  }

  return {
    machines,
    sessoes,
    registros: allRegs.filter((r) => isRecordOnDate(r, dateQuery)),
  };
}

export async function fetchMonitorHistoricoT30(): Promise<{
  historicoPPH: Record<string, number>;
  historicoOperadoraProcesso: Record<string, Record<string, number>>;
}> {
  const [{ data: procData, error: procErr }, { data: opProcData, error: opProcErr }] = await Promise.all([
    supabase.from('analise_media_t30_processo').select('*'),
    supabase.from('analise_media_t30_operadora_processo').select('*'),
  ]);

  if (procErr) {
    console.warn('[MonitorProcessos] Erro ao buscar analise_media_t30_processo:', procErr);
  }
  if (opProcErr) {
    console.warn('[MonitorProcessos] Erro ao buscar analise_media_t30_operadora_processo:', opProcErr);
  }

  const mediasProc: Record<string, number> = {};
  const procTotals: Record<string, { producao: number; tempo: number; directPph: number }> = {};

  if (Array.isArray(procData)) {
    (procData as HistoricoProcessoRow[]).forEach((row) => {
      const pRaw = String(row.operacao_nome || '').trim();
      const p = normalizeProcessName(pRaw);
      if (!p) return;

      const prod = Number(row.total_producao || 0);
      const tempo = Number(row.total_tempo || 0);
      const pph = Number(row.media_pecas_hora || 0);

      if (!procTotals[p]) {
        procTotals[p] = { producao: 0, tempo: 0, directPph: 0 };
      }
      procTotals[p].producao += prod;
      procTotals[p].tempo += tempo;
      if (pph > 0) procTotals[p].directPph = pph;
    });

    Object.entries(procTotals).forEach(([p, val]) => {
      if (val.tempo > 0) {
        mediasProc[p] = Math.round(val.producao / val.tempo);
      } else if (val.directPph > 0) {
        mediasProc[p] = Math.round(val.directPph);
      }
    });
  }

  const opProcMap: Record<string, Record<string, number>> = {};
  const opProcTotals: Record<string, Record<string, { producao: number; tempo: number; directPph: number }>> = {};

  if (Array.isArray(opProcData)) {
    (opProcData as HistoricoOperadoraProcessoRow[]).forEach((row) => {
      const opRaw = String(row.operadora_nome || row.operadora || row.nome_operadora || '').trim();
      const procRaw = String(row.operacao_nome || row.processo_nome || row.processo || row.operacao || '').trim();
      const op = normalizeProcessName(opRaw);
      const proc = normalizeProcessName(procRaw);
      if (!op || !proc) return;

      const prod = Number(row.total_producao || 0);
      const tempo = Number(row.total_tempo || 0);
      const pph = Number(row.media_pecas_hora || row.media_pph || row.media || 0);

      if (!opProcTotals[op]) opProcTotals[op] = {};
      if (!opProcTotals[op][proc]) {
        opProcTotals[op][proc] = { producao: 0, tempo: 0, directPph: 0 };
      }
      opProcTotals[op][proc].producao += prod;
      opProcTotals[op][proc].tempo += tempo;
      if (pph > 0) opProcTotals[op][proc].directPph = pph;
    });

    Object.entries(opProcTotals).forEach(([op, procs]) => {
      if (!opProcMap[op]) opProcMap[op] = {};
      Object.entries(procs).forEach(([proc, val]) => {
        if (val.tempo > 0) {
          opProcMap[op][proc] = Math.round(val.producao / val.tempo);
        } else if (val.directPph > 0) {
          opProcMap[op][proc] = Math.round(val.directPph);
        }
      });
    });
  }

  return {
    historicoPPH: mediasProc,
    historicoOperadoraProcesso: opProcMap,
  };
}

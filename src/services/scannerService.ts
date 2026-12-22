import { supabase } from '../lib/supabase';
import { isSessaoDeHoje } from '../lib/dateUtils';
import type {
  ApontamentoScannerPayload,
  NovoProcessoPayload,
  OcorrenciaManutencaoPayload,
  OperacaoCatalogoItem,
  SessaoTrabalhoScanner,
} from '../types/scanner';

export async function fetchOperacoesCatalogoScanner(): Promise<OperacaoCatalogoItem[]> {
  const { data } = await supabase
    .from('austen_catalogo_operacoes')
    .select('nome, categoria, tipo_maquina')
    .eq('ativo', true);

  if (!data) return [];
  return (data as Array<{ nome?: string; categoria?: string; tipo_maquina?: string }>).map((p) => ({
    operacao_nome: String(p.nome || '').trim(),
    categoria_nome: String(p.categoria || 'GERAL').trim().toUpperCase(),
    tipo_maquina: String(p.tipo_maquina || 'CNC').trim(),
  }));
}

export async function findSessaoHojeByCodigo(codigo: string): Promise<SessaoTrabalhoScanner | null> {
  const field = codigo.length === 6 ? 'codigo_manual_curto' : 'num_maquina';
  const { data, error } = await supabase.from('austen_sessoes_estacao').select('*').eq(field, codigo);
  if (error || !data || data.length === 0) return null;
  const sessoesHoje = (data as SessaoTrabalhoScanner[]).filter((s) => isSessaoDeHoje(s));
  return sessoesHoje[0] ?? null;
}

export async function fetchTipoMaquinaDefault(codigo: string, fallback = 'CNC'): Promise<string> {
  try {
    const { data } = await supabase
      .from('maquinas')
      .select('tipo_maquina')
      .eq('num_maquina', codigo)
      .maybeSingle();
    if (data && typeof data.tipo_maquina === 'string' && data.tipo_maquina) {
      return data.tipo_maquina;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export async function startNovaSessaoScanner(payload: NovoProcessoPayload): Promise<void> {
  await supabase.from('austen_sessoes_estacao').delete().eq('num_maquina', payload.num_maquina);

  const { error } = await supabase.from('austen_sessoes_estacao').insert([payload]);
  if (error) throw error;
}

export async function registerProducaoScanner(params: {
  apontamento: ApontamentoScannerPayload;
  sessionId?: string | number;
  numMaquina: string;
  continuarSessao?: NovoProcessoPayload | null;
}): Promise<void> {
  const { apontamento, sessionId, numMaquina, continuarSessao } = params;

  const { error: errInsert } = await supabase.from('austen_registros_producao').insert([apontamento]);
  if (errInsert) throw errInsert;

  // AGENTS.md Database Update Lockdown: exclusão pelo ID estrito quando disponível
  if (sessionId) {
    await supabase.from('austen_sessoes_estacao').delete().eq('id', sessionId);
  } else {
    await supabase.from('austen_sessoes_estacao').delete().eq('num_maquina', numMaquina);
  }

  if (continuarSessao) {
    await supabase.from('austen_sessoes_estacao').insert([continuarSessao]);
  }
}

export async function openChamadoManutencao(payload: OcorrenciaManutencaoPayload): Promise<void> {
  const { error } = await supabase.from('austen_ocorrencias_linha').insert([payload]);
  if (error) throw error;
}

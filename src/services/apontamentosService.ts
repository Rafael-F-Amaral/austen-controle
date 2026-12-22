import { supabase } from '../lib/supabase';
import type { RawMachineRow, RawRegistroProducao, RawSessaoTrabalho } from '../types/supervisao';

export interface ApontamentosRawBundle {
  regs: RawRegistroProducao[];
  sess: RawSessaoTrabalho[];
  maqs: RawMachineRow[];
}

export async function fetchApontamentosRawData(): Promise<ApontamentosRawBundle> {
  const [resReg, resSess, resMaq] = await Promise.allSettled([
    supabase.from('registro_apontamentos').select('*').order('created_at', { ascending: false }).limit(200),
    supabase.from('sessoes_producao').select('*').order('created_at', { ascending: false }).limit(200),
    supabase.from('maquinas').select('*'),
  ]);

  return {
    regs: resReg.status === 'fulfilled' && resReg.value?.data ? (resReg.value.data as RawRegistroProducao[]) : [],
    sess: resSess.status === 'fulfilled' && resSess.value?.data ? (resSess.value.data as RawSessaoTrabalho[]) : [],
    maqs: resMaq.status === 'fulfilled' && resMaq.value?.data ? (resMaq.value.data as RawMachineRow[]) : [],
  };
}

export interface AprovacaoRawBundle {
  regs: RawRegistroProducao[];
  term: RawRegistroProducao[];
  aprov: RawRegistroProducao[];
}

export async function fetchAprovacaoRawData(): Promise<AprovacaoRawBundle> {
  const [resRegs, resTerm, resAprov] = await Promise.allSettled([
    supabase.from('registro_apontamentos').select('*').limit(200),
    supabase.from('austen_vw_lotes_terminal').select('*').limit(200),
    supabase.from('austen_vw_lotes_aprovados').select('*').limit(200),
  ]);

  return {
    regs: resRegs.status === 'fulfilled' && resRegs.value?.data ? (resRegs.value.data as RawRegistroProducao[]) : [],
    term: resTerm.status === 'fulfilled' && resTerm.value?.data ? (resTerm.value.data as RawRegistroProducao[]) : [],
    aprov: resAprov.status === 'fulfilled' && resAprov.value?.data ? (resAprov.value.data as RawRegistroProducao[]) : [],
  };
}

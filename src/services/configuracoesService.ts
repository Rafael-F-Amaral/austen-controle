import { supabase } from '../lib/supabase';

export interface SupervisorConfig {
  chave: string;
  valor_hash?: string;
  nome_responsavel?: string;
  updated_at?: string;
}

export async function fetchSupervisoresConfig(): Promise<SupervisorConfig[]> {
  const { data, error } = await supabase
    .from('austen_parametros_sistema')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error) {
    throw error;
  }
  return (data ?? []) as SupervisorConfig[];
}

export async function upsertSupervisorConfig(payload: {
  chave: string;
  nome_responsavel: string;
  updated_at: string;
  valor_hash?: string;
}): Promise<void> {
  const { error } = await supabase.from('austen_parametros_sistema').upsert(payload, { onConflict: 'chave' });
  if (error) {
    throw new Error(`Erro de permissão/RLS no Supabase: ${error.message}`);
  }
}

export async function deleteSupervisorConfig(chave: string): Promise<void> {
  const { error } = await supabase.from('austen_parametros_sistema').delete().eq('chave', chave);
  if (error) {
    throw error;
  }
}

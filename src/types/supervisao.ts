export type StatusOperacional = 'produzindo' | 'pausada' | 'manutencao' | 'offline';

export interface Maquina {
  id: string;
  numero: string; // e.g. "MQ-01"
  operadora: string;
  processo: string;
  status: StatusOperacional;
  ultima_atualizacao: string; // ISO string
  eficiencia: number; // e.g. 94.5
  pecas_produzidas: number;
}

export interface Apontamento {
  id: string;
  timestamp: string; // ISO string or locale datetime
  apontadora: string; // e.g. "MARA SOUZA (AP-01)"
  maquina: string; // MQ-01
  operadora: string; // RICARDO NOGUEIRA
  processo: string; // CADÊNCIA, EMBALAGEM, REVISÃO, DIVERSOS
  quantidade: number;
  status: 'validado' | 'rejeitado' | 'analise';
}

export interface ShiftState {
  totalSeconds: number;
  remainingSeconds: number;
  isPaused: boolean;
  pauseReason: 'cafe_manha' | 'almoco' | 'cafe_tarde' | 'manual' | null;
}

export type ToastType = 'success' | 'error' | 'info';

export type AddToastFn = (text: string, type: ToastType) => void;

export interface RawMachineRow {
  id?: string | number;
  num_maquina?: string;
  numero_maquina?: string;
  numero?: string;
  maquina?: string;
  nome_maquina?: string;
  nome?: string;
  tipo_maquina?: string;
  tipo_maquina_base?: string;
  tipo_equipamento?: string;
  categoria_tipo_maquina?: string;
  categoria_maquina?: string;
  tipo?: string;
  categoria?: string;
  categoria_nome?: string;
  processo_atual?: string;
  processo_nome?: string;
  processo?: string;
  operacao_atual?: string;
  operacao_nome?: string;
  operacao?: string;
  operadora_atual?: string;
  operadora_nome?: string;
  operadora_ativa?: string;
  operadora?: string;
  nome_operadora?: string;
  status_atual?: string;
  status?: string;
  pecas_acumuladas?: number | string;
  pecas_produzidas?: number | string;
  producao_total?: number | string;
  producao_conforme?: number | string;
  quantidade?: number | string;
  quantidade_pecas?: number | string;
  totalPecas?: number | string;
  totalPecasContadas?: number | string;
  totalPecasConformes?: number | string;
  totalPecasProcesso?: number | string;
  refugo?: number | string;
  refugo_hoje?: number | string;
  pcs_refugo?: number | string;
  retrabalho?: number | string;
  retrabalho_proprio?: number | string;
  retra_proprio?: number | string;
  retrabalho_interno?: number | string;
  retrabalho_terceiro?: number | string;
  retra_terceiro?: number | string;
  retrabalho_externo?: number | string;
  computed_refugo?: number;
  computed_retrabalho_proprio?: number;
  computed_retrabalho_terceiro?: number;
  computed_tempo_ativo_secs?: number;
  computed_hora_abertura?: string;
  horario_inicio?: string;
  inicio_sessao?: string;
  data_inicio?: string;
  inicio?: string;
  tempo_ativo?: string;
  ultima_atualizacao?: string;
  created_at?: string;
  trabalhou_hoje?: boolean | string | number;
  observacao_encerramento?: string;
  hora_extra?: boolean | string;
  sequencia_operacao?: number | string | null;
  sequencia?: number | string | null;
  ordem_sequencia?: number | string | null;
  ordem?: number | string | null;
  linha?: string;
  lote?: string;
  spark_data?: number[];
}

export interface RawRegistroProducao {
  id?: string | number;
  data?: string;
  data_registro?: string;
  data_producao?: string;
  data_apontamento?: string;
  data_aprovacao?: string;
  created_at?: string;
  criado_em?: string;
  updated_at?: string;
  timestamp?: string;
  num_maquina?: string;
  numero_maquina?: string;
  maquina_id?: string;
  maquina?: string;
  tipo_maquina?: string;
  operadora_nome?: string;
  operadora?: string;
  colaboradora?: string;
  operacao_nome?: string;
  operacao?: string;
  processo_nome?: string;
  processo?: string;
  produto_nome?: string;
  produto?: string;
  variante?: string;
  categoria_nome?: string;
  categoria?: string;
  linha?: string;
  lote?: string;
  lote_nome?: string;
  lado?: string;
  codigo_manual_curto?: string;
  op_codigo?: string;
  horario_inicio?: string;
  horario_termino?: string;
  hora_inicio?: string;
  hora_fim?: string;
  inicio?: string;
  fim?: string;
  tempo_sessao_str?: string;
  quantidade?: number | string;
  quantidade_pecas?: number | string;
  producao_conforme?: number | string;
  refugo?: number | string;
  refugo_hoje?: number | string;
  pcs_refugo?: number | string;
  retrabalho?: number | string;
  retrabalho_proprio?: number | string;
  retra_proprio?: number | string;
  retrabalho_interno?: number | string;
  retrabalho_terceiro?: number | string;
  retra_terceiro?: number | string;
  retrabalho_externo?: number | string;
  pph?: number | string;
  status?: string;
  status_atual?: string;
  status_aprovacao?: string;
  is_aprovado?: boolean;
  aprovado_analise?: boolean | string;
  aprovado_por?: string;
  aprovado_em?: string;
  observacao?: string;
  hora_extra?: boolean | string;
}

export interface RawSessaoTrabalho {
  id?: string | number;
  data?: string;
  data_registro?: string;
  created_at?: string;
  timestamp?: string;
  num_maquina?: string;
  numero_maquina?: string;
  id_maquina?: string;
  maquina_id?: string;
  maquina?: string;
  tipo_maquina?: string;
  operadora_nome?: string;
  operadora_atual?: string;
  operadora?: string;
  nome_operadora?: string;
  operacao_nome?: string;
  operacao?: string;
  processo_atual?: string;
  processo_nome?: string;
  processo?: string;
  categoria_nome?: string;
  categoria?: string;
  producao_total?: number | string;
  producao_conforme?: number | string;
  producao?: number | string;
  quantidade?: number | string;
  pecas_acumuladas?: number | string;
  horario_inicio?: string;
  horario_termino?: string;
  inicio_sessao?: string;
  data_inicio?: string;
  lote?: string;
  lote_nome?: string;
  lado?: string;
  codigo_manual_curto?: string;
  hora_extra?: boolean | string;
  status_atual?: string;
  status?: string;
  linha?: string;
  materia_prima_inicial?: number | string;
  observacao?: string;
}

export interface OperacaoCanonicaCategoria {
  operacao_nome: string;
  categoria_nome: string;
}

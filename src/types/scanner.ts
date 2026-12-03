export type LadoProducao = 'Esquerdo' | 'Direito' | 'Único';

export interface ScannerAlert {
  show: boolean;
  type: 'success' | 'warning' | 'error' | 'info';
  message: string;
  title?: string;
}

export interface OperacaoCatalogoItem {
  operacao_nome: string;
  categoria_nome: string;
  tipo_maquina: string;
}

export interface SessaoTrabalhoScanner {
  id?: string | number;
  num_maquina: string;
  codigo_manual_curto?: string;
  operadora_nome: string;
  operacao_nome: string;
  lote?: string;
  lado?: LadoProducao;
  tipo_maquina?: string;
  hora_extra?: 's' | 'n' | boolean | string;
  horario_inicio?: string;
  data?: string;
  user_id?: string | null;
  apontadora_nome?: string;
  materia_prima_inicial?: number;
  observacao?: string;
}

export interface NovoProcessoPayload {
  num_maquina: string;
  codigo_manual_curto: string;
  operadora_nome: string;
  operacao_nome: string;
  lote: string;
  lado: LadoProducao;
  tipo_maquina: string;
  hora_extra: 's' | 'n';
  horario_inicio: string;
  data: string;
  user_id: string | null;
  apontadora_nome: string;
  materia_prima_inicial: number;
  observacao: string;
}

export interface ApontamentoScannerPayload {
  data: string;
  operadora_nome: string;
  hora_extra: 's' | 'n' | boolean | string;
  operacao_nome: string;
  tipo_maquina: string;
  lote: string;
  num_maquina: string;
  lado: LadoProducao | string;
  codigo_manual_curto?: string;
  horario_inicio: string;
  horario_termino: string;
  parada_refeicao: string;
  producao_conforme: number;
  retrabalho_proprio: number;
  retrabalho_terceiro: number;
  refugo: number;
  motivo_ocorrencia: string;
  user_id: string | null;
  apontadora_nome: string;
  materia_prima_inicial: number;
  observacao: string;
  status: string;
}

export interface OcorrenciaManutencaoPayload {
  num_maquina: string;
  operadora_nome: string;
  operacao_nome: string;
  tipo_ocorrencia: string;
  descricao: string;
  horario_inicio: string;
  status: string;
  user_id: string | null;
}

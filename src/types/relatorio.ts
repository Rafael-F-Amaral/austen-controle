export type DisplayMode = 'somado' | 'apontamento';
export type PeriodoFiltro = 'TODOS' | 'DATA' | 'SEMANA' | 'MES';
export type LinhaGrupoFiltro = 'TODAS' | 'Linha A' | 'Linha B' | 'Diversos';
export type SubcategoriaFiltro =
  | 'TODAS'
  | 'Válvulas Proporcionais'
  | 'Módulos Hidráulicos'
  | 'Painéis de Controle'
  | 'Atuadores Lineares'
  | 'Atuadores e Painéis'
  | 'Diversos';

export interface ProcessoItem {
  id: string;
  operacao_nome: string;
  linha: string;
  linha_grupo?: 'Linha A' | 'Linha B' | 'Diversos';
  categoria_boletim?: 'Válvulas Proporcionais' | 'Módulos Hidráulicos' | 'Painéis de Controle' | 'Atuadores Lineares' | 'Diversos';
  lote: string;
  lado: string;
  num_maquina: string;
  tipo_maquina: string;
  horario_inicio: string;
  horario_termino: string;
  producao_conforme: number;
  retrabalho_proprio: number;
  retrabalho_terceiro: number;
  refugo: number;
  aprovado_por?: string;
  data_registro?: string;
  is_aprovado?: boolean;
  aprovado_analise?: boolean;
}

export interface ColaboradoraRelatorio {
  nome: string;
  status: 'HOMOLOGADO' | 'PARCIAL' | 'PENDENTE';
  processos: ProcessoItem[];
  totalConforme: number;
  totalRetrabalhoProprio: number;
  totalRetrabalhoTerceiro: number;
  totalRefugo: number;
}

export interface FlatProcessoRow {
  colabNome: string;
  status: string;
  proc: ProcessoItem;
  colabIndex: number;
}

export interface OperacaoChaveResumo {
  id: string;
  label: string;
  badge: string;
  destaque: boolean;
  bgClass: string;
  accentBorder: string;
  badgeClass: string;
  numClass: string;
  totalConforme: number;
  totalRetrabalho: number;
  totalRefugo: number;
  totalOperadoras: number;
}

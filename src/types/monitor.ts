import type { RawMachineRow, RawRegistroProducao } from './supervisao';

export type ProcessStatusCategory =
  | 'produzindo'
  | 'pausada'
  | 'manutencao'
  | 'offline'
  | 'nao_finalizada';

export type MonitorSortField =
  | 'processo'
  | 'categoria'
  | 'operadora'
  | 'maquina'
  | 'status'
  | 'conforme'
  | 'refugo'
  | 'retraProprio'
  | 'retraTerceiro'
  | 'total'
  | 'ritmo'
  | 'tempo'
  | 'inicio';

export type SortDirection = 'asc' | 'desc';

export type MonitorMachineItem = RawMachineRow;

export interface OperatorColorToken {
  stroke: string;
  fill: string;
  bg: string;
  text: string;
  border: string;
  badgeBg: string;
  badgeBorder: string;
}

export interface OperatorMetricData {
  opName: string;
  maqNum: string;
  tipoMaq: string;
  isExtraTime: boolean;
  refugo: number;
  retraProprio: number;
  retraTerceiro: number;
  totalContadas: number;
  totalPecas: number;
  pphReal: number;
  tempoAtivoFormatado: string;
  horaInicio: string;
  registros: RawRegistroProducao[];
  status: string;
  sparkData: number[];
}

export interface ProcessGroupCard {
  id: string;
  numMaquina: string;
  linha: string;
  processoAtual: string;
  loteAtual: string;
  horarioInicioProcesso: string;
  statusCategory: ProcessStatusCategory;
  statusRaw: ProcessStatusCategory;
  totalPecas: number;
  totalPecasContadas: number;
  totalRefugo: number;
  totalRetraProprio: number;
  totalRetraTerceiro: number;
  conforme: number;
  refugo: number;
  retrabalho: number;
  ritmo: number;
  currentPPH: number;
  histPPH: number;
  isPositiveTrend: boolean;
  tempoAtivoCorrenteStr: string;
  tempoMedioProducaoStr: string;
  sparkData: number[];
  machines: MonitorMachineItem[];
  sequenciaOp: number | string;
  raw: MonitorMachineItem;
}

export type HistoricoOperadoraProcesso = Record<string, Record<string, number>>;

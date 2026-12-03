export interface LogFieldChange {
  campo: string;
  label?: string;
  como_era: unknown;
  como_ficou: unknown;
}

export interface LogSnapshotRecord {
  operacao_nome?: string;
  operadora_nome?: string;
  apontadora_nome?: string;
  resumo?: string;
  [key: string]: unknown;
}

export interface LogEditRow {
  id: string;
  data: string;
  hora: string;
  usuario_login: string;
  usuario_nome?: string | null;
  prova_senha: string;
  como_era: LogSnapshotRecord | null;
  como_ficou: LogSnapshotRecord | null;
  campos_alterados?: LogFieldChange[] | null;
  registro_id?: string | null;
  operadora_nome?: string | null;
  apontadora_nome?: string | null;
  operacao_nome?: string | null;
  num_maquina?: string | null;
  lote?: string | null;
  data_producao?: string | null;
  acao?: string | null;
  created_at?: string;
}

export interface ParsedProvaSenha {
  hashOnly: string;
  loginTime: string | null;
}

export interface LogsAuditFilters {
  filterDate: string;
  filterHora: string;
  filterLogin: string;
  filterOperacao: string;
  filterOperadora: string;
  filterApontadora: string;
}

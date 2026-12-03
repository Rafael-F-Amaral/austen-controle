export interface MockEtiqueta {
  id: string;
  codigo_unico: string;
  codigo_d: string;
  codigo_e: string;
  modelo: string;
  tamanho: string;
  unidade: string;
  lote: string;
  quantidade_padrao: number;
  [key: string]: unknown;
}

export interface MockHistoricoItem {
  id: string;
  etiqueta_id: string;
  supervisor_email: string;
  quantidade_caixas: number;
  total_unidades: number;
  lote: string;
  codigo_scaneado: string;
  data_registro: string;
  [key: string]: unknown;
}

export interface MockOcorrencia {
  id: string;
  num_maquina: string;
  tipo_ocorrencia: string;
  descricao: string;
  operacao_nome: string;
  operadora_nome: string;
  horario_inicio: string;
  status: string;
  created_at: string;
  [key: string]: unknown;
}

export type MockRecord = Record<string, unknown>;

export const MOCK_STATUS_MAQUINAS = [
  { num_maquina: 'MQ-01', numero: 'MQ-01', tipo_maquina: 'CNC', processo_atual: 'CNC', operadora_nome: 'RICARDO NOGUEIRA', operadora_atual: 'RICARDO NOGUEIRA', pecas_acumuladas: 145, status: 'PRODUZINDO', status_atual: 'PRODUZINDO' },
  { num_maquina: 'MQ-02', numero: 'MQ-02', tipo_maquina: 'Prensa', processo_atual: 'Prensa', operadora_nome: 'PATRÍCIA VIANA', operadora_atual: 'PATRÍCIA VIANA', pecas_acumuladas: 180, status: 'PRODUZINDO', status_atual: 'PRODUZINDO' },
  { num_maquina: 'MQ-03', numero: 'MQ-03', tipo_maquina: 'Torquímetro', processo_atual: 'Torquímetro', operadora_nome: 'EDUARDO TAVARES', operadora_atual: 'EDUARDO TAVARES', pecas_acumuladas: 98, status: 'PAUSADA', status_atual: 'PAUSADA' },
  { num_maquina: 'MQ-04', numero: 'MQ-04', tipo_maquina: 'CNC', processo_atual: 'CNC', operadora_nome: 'VANESSA LEMOS', operadora_atual: 'VANESSA LEMOS', pecas_acumuladas: 132, status: 'PRODUZINDO', status_atual: 'PRODUZINDO' },
  { num_maquina: 'MQ-05', numero: 'MQ-05', tipo_maquina: 'Teste', processo_atual: 'Teste', operadora_nome: 'FÁBIO MONTEIRO', operadora_atual: 'FÁBIO MONTEIRO', pecas_acumuladas: 45, status: 'MANUTENÇÃO', status_atual: 'MANUTENÇÃO' },
  { num_maquina: 'MQ-06', numero: 'MQ-06', tipo_maquina: 'Solda', processo_atual: 'Solda', operadora_nome: 'SIMONE BARRETO', operadora_atual: 'SIMONE BARRETO', pecas_acumuladas: 112, status: 'PRODUZINDO', status_atual: 'PRODUZINDO' },
  { num_maquina: 'MQ-07', numero: 'MQ-07', tipo_maquina: 'Usinagem', processo_atual: 'Usinagem', operadora_nome: 'DIEGO VASQUES', operadora_atual: 'DIEGO VASQUES', pecas_acumuladas: 0, status: 'DESLIGADA', status_atual: 'DESLIGADA' },
  { num_maquina: 'MQ-08', numero: 'MQ-08', tipo_maquina: 'CNC', processo_atual: 'CNC', operadora_nome: 'TATIANE MOURA', operadora_atual: 'TATIANE MOURA', pecas_acumuladas: 154, status: 'PRODUZINDO', status_atual: 'PRODUZINDO' },
  { num_maquina: 'MQ-09', numero: 'MQ-09', tipo_maquina: 'Solda', processo_atual: 'Solda', operadora_nome: 'RENATO PAIVA', operadora_atual: 'RENATO PAIVA', pecas_acumuladas: 110, status: 'PRODUZINDO', status_atual: 'PRODUZINDO' },
  { num_maquina: 'MQ-10', numero: 'MQ-10', tipo_maquina: 'Prensa', processo_atual: 'Prensa', operadora_nome: 'LUCIANA FARIAS', operadora_atual: 'LUCIANA FARIAS', pecas_acumuladas: 95, status: 'PRODUZINDO', status_atual: 'PRODUZINDO' },
  { num_maquina: 'MQ-11', numero: 'MQ-11', tipo_maquina: 'Teste', processo_atual: 'Teste', operadora_nome: 'GUSTAVO PRADO', operadora_atual: 'GUSTAVO PRADO', pecas_acumuladas: 75, status: 'PAUSADA', status_atual: 'PAUSADA' },
  { num_maquina: 'MQ-12', numero: 'MQ-12', tipo_maquina: 'CNC', processo_atual: 'CNC', operadora_nome: 'ALINE SIQUEIRA', operadora_atual: 'ALINE SIQUEIRA', pecas_acumuladas: 120, status: 'PRODUZINDO', status_atual: 'PRODUZINDO' },
  { num_maquina: 'MQ-13', numero: 'MQ-13', tipo_maquina: 'Torquímetro', processo_atual: 'Torquímetro', operadora_nome: 'BRUNO REZENDE', operadora_atual: 'BRUNO REZENDE', pecas_acumuladas: 0, status: 'DESLIGADA', status_atual: 'DESLIGADA' },
  { num_maquina: 'MQ-14', numero: 'MQ-14', tipo_maquina: 'Usinagem', processo_atual: 'Usinagem', operadora_nome: 'CARLA TEIXEIRA', operadora_atual: 'CARLA TEIXEIRA', pecas_acumuladas: 60, status: 'MANUTENÇÃO', status_atual: 'MANUTENÇÃO' },
];

export const mockStore = {
  etiquetas: [
    { id: 'et-01', codigo_unico: '123456', codigo_d: '123456D', codigo_e: '123456E', modelo: 'Linha A', tamanho: '58', unidade: 'UNID', lote: 'A01', quantidade_padrao: 12 },
    { id: 'et-02', codigo_unico: '38910', codigo_d: '38910D', codigo_e: '38910E', modelo: 'Linha A', tamanho: '60', unidade: 'UNID', lote: 'A02', quantidade_padrao: 12 },
    { id: 'et-03', codigo_unico: '38911', codigo_d: '38911D', codigo_e: '38911E', modelo: 'Linha B', tamanho: '40', unidade: 'UNID', lote: 'B01', quantidade_padrao: 10 },
    { id: 'et-04', codigo_unico: '38912', codigo_d: '38912D', codigo_e: '38912E', modelo: 'Linha C', tamanho: '42', unidade: 'UNID', lote: 'B02', quantidade_padrao: 10 },
  ] as MockEtiqueta[],

  historico: [
    { id: 'reg-01', etiqueta_id: 'et-01', supervisor_email: 'turno1@austen.demo', quantidade_caixas: 2, total_unidades: 24, lote: 'A01', codigo_scaneado: '123456', data_registro: new Date(Date.now() - 7200000).toISOString() },
    { id: 'reg-02', etiqueta_id: 'et-03', supervisor_email: 'turno1@austen.demo', quantidade_caixas: 3, total_unidades: 30, lote: 'B01', codigo_scaneado: '38911', data_registro: new Date(Date.now() - 3600000).toISOString() },
  ] as MockHistoricoItem[],

  apontamentos: [] as MockRecord[],

  ocorrencias: [
    {
      id: 'oc-1',
      num_maquina: 'MQ-05',
      tipo_ocorrencia: 'manutencao',
      descricao: 'Superaquecimento no servomotor do eixo Z e oscilação de pressão na linha hidráulica.',
      operacao_nome: 'FÁBIO MONTEIRO',
      operadora_nome: 'FÁBIO MONTEIRO',
      horario_inicio: '08:45:10',
      status: 'pendente',
      created_at: new Date().toISOString(),
    },
    {
      id: 'oc-2',
      num_maquina: 'MQ-11',
      tipo_ocorrencia: 'finalizacao_antecipada',
      descricao: 'Técnico finalizou o lote antecipadamente por falta de vedações O-ring NBR-70.',
      operacao_nome: 'GUSTAVO PRADO',
      operadora_nome: 'GUSTAVO PRADO',
      horario_inicio: '09:12:30',
      status: 'pendente',
      created_at: new Date().toISOString(),
    },
  ] as MockOcorrencia[],
};

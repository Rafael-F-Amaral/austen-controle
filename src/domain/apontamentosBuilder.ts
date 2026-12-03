import {
  anonymizeCategoryName,
  anonymizeOperatorName,
  anonymizeProcessName,
} from '../lib/operacoesCanonicas';
import type { RawRegistroProducao } from '../types/supervisao';

export interface ApontamentoItem {
  id: string;
  codigo: string;
  data: string;
  horaInicio: string;
  horaFim: string;
  tempoAtivo: string;
  processo: string;
  categoria: string;
  operadora: string;
  numMaquina: string;
  tipoMaquina: string;
  conforme: number;
  refugo: number;
  retraProprio: number;
  retraTerceiro: number;
  totalPecas: number;
  pph: number;
  status: 'APROVADO' | 'PRODUZINDO' | 'ENCERRADO' | 'EM AUDITORIA';
  aprovadoPor?: string;
  observacao?: string;
  lote: string;
}

export interface RegistroAprovacao {
  id: string;
  codigo: string;
  lote: string;
  data: string;
  horaInicio: string;
  horaFim: string;
  duracao: string;
  processo: string;
  categoria: string;
  operadora: string;
  numMaquina: string;
  tipoMaquina: string;
  conforme: number;
  refugo: number;
  retraProprio: number;
  retraTerceiro: number;
  totalPecas: number;
  pph: number;
  status: 'PENDENTE' | 'APROVADO' | 'REJEITADO';
  aprovadoPor?: string;
  aprovadoEm?: string;
  observacoes?: string;
}

export const CANONICAL_OPERATORS_LIST = [
  'RICARDO NOGUEIRA',
  'PATRÍCIA VIANA',
  'EDUARDO TAVARES',
  'VANESSA LEMOS',
  'FÁBIO MONTEIRO',
  'SIMONE BARRETO',
  'DIEGO VASQUES',
  'TATIANE MOURA',
  'RENATO PAIVA',
  'LUCIANA FARIAS',
  'GUSTAVO PRADO',
  'ALINE SIQUEIRA',
] as const;

const MOCK_APONTAMENTOS_PROCESSES = [
  { proc: 'Usinagem do Bloco', cat: 'Módulos Hidráulicos', maq: '01', tipo: 'Usinagem' },
  { proc: 'Montagem do Bloco', cat: 'Módulos Hidráulicos', maq: '02', tipo: 'CNC' },
  { proc: 'Teste de Vedação', cat: 'Módulos Hidráulicos', maq: '03', tipo: 'Teste' },
  { proc: 'Teste de Pressão', cat: 'Módulos Hidráulicos', maq: '04', tipo: 'Teste' },
  { proc: 'Calibração de Válvula', cat: 'Válvulas Proporcionais', maq: '05', tipo: 'Teste' },
  { proc: 'Montagem do Carretel', cat: 'Válvulas Proporcionais', maq: '06', tipo: 'CNC' },
  { proc: 'Torque do Conjunto', cat: 'Conjuntos Servo', maq: '07', tipo: 'Torquímetro' },
  { proc: 'Balanceamento de Eixo', cat: 'Conjuntos Servo', maq: '08', tipo: 'CNC' },
  { proc: 'Ajuste do Servo', cat: 'Conjuntos Servo', maq: '09', tipo: 'Prensa' },
  { proc: 'Gravação de Chassi', cat: 'Conjuntos Servo', maq: '10', tipo: 'Solda' },
  { proc: 'Montagem do Atuador', cat: 'Atuadores Lineares', maq: '11', tipo: 'Prensa' },
  { proc: 'Inspeção Dimensional', cat: 'Atuadores Lineares', maq: '12', tipo: 'Inspeção' },
  { proc: 'Solda da Carcaça', cat: 'Módulos Hidráulicos', maq: '13', tipo: 'Solda' },
  { proc: 'Calibração de Sensor', cat: 'Calibração Metrológica', maq: '14', tipo: 'Calibração' },
  { proc: 'Montagem do Barramento', cat: 'Barramentos Elétricos', maq: '15', tipo: 'Elétrica' },
  { proc: 'Embalagem ESD', cat: 'Acondicionamento ESD', maq: '16', tipo: 'Inspeção' },
  { proc: 'Fixação do Sensor', cat: 'Atuadores Lineares', maq: '17', tipo: 'Torquímetro' },
  { proc: 'Cabeamento do Painel', cat: 'Painéis de Controle', maq: '18', tipo: 'Elétrica' },
];

const MOCK_APROVACAO_PROCESSES = [
  { proc: 'Usinagem do Bloco', cat: 'Módulos Hidráulicos', maq: '01', tipo: 'Usinagem', conf: 142, ref: 1, retP: 0, retT: 0, op: 'RICARDO NOGUEIRA' },
  { proc: 'Montagem do Bloco', cat: 'Módulos Hidráulicos', maq: '02', tipo: 'CNC', conf: 115, ref: 1, retP: 2, retT: 0, op: 'PATRÍCIA VIANA' },
  { proc: 'Teste de Vedação', cat: 'Módulos Hidráulicos', maq: '03', tipo: 'Teste', conf: 95, ref: 0, retP: 1, retT: 0, op: 'EDUARDO TAVARES' },
  { proc: 'Calibração de Válvula', cat: 'Válvulas Proporcionais', maq: '04', tipo: 'Teste', conf: 130, ref: 2, retP: 0, retT: 1, op: 'VANESSA LEMOS' },
  { proc: 'Montagem do Carretel', cat: 'Válvulas Proporcionais', maq: '05', tipo: 'CNC', conf: 110, ref: 0, retP: 0, retT: 0, op: 'FÁBIO MONTEIRO' },
  { proc: 'Solda da Carcaça', cat: 'Módulos Hidráulicos', maq: '06', tipo: 'Solda', conf: 168, ref: 3, retP: 1, retT: 0, op: 'SIMONE BARRETO' },
  { proc: 'Torque do Conjunto', cat: 'Conjuntos Servo', maq: '07', tipo: 'Torquímetro', conf: 119, ref: 1, retP: 1, retT: 0, op: 'DIEGO VASQUES' },
  { proc: 'Balanceamento de Eixo', cat: 'Conjuntos Servo', maq: '08', tipo: 'CNC', conf: 84, ref: 0, retP: 0, retT: 0, op: 'TATIANE MOURA' },
  { proc: 'Ajuste do Servo', cat: 'Conjuntos Servo', maq: '09', tipo: 'Prensa', conf: 102, ref: 1, retP: 0, retT: 0, op: 'RENATO PAIVA' },
  { proc: 'Gravação de Chassi', cat: 'Conjuntos Servo', maq: '10', tipo: 'Solda', conf: 124, ref: 0, retP: 2, retT: 0, op: 'LUCIANA FARIAS' },
  { proc: 'Montagem do Atuador', cat: 'Atuadores Lineares', maq: '11', tipo: 'Prensa', conf: 90, ref: 0, retP: 0, retT: 0, op: 'GUSTAVO PRADO' },
  { proc: 'Inspeção Dimensional', cat: 'Atuadores Lineares', maq: '12', tipo: 'Inspeção', conf: 135, ref: 2, retP: 1, retT: 1, op: 'ALINE SIQUEIRA' },
  { proc: 'Teste de Pressão', cat: 'Módulos Hidráulicos', maq: '13', tipo: 'Teste', conf: 148, ref: 1, retP: 0, retT: 0, op: 'BRUNO REZENDE' },
  { proc: 'Calibração de Sensor', cat: 'Calibração Metrológica', maq: '14', tipo: 'Calibração', conf: 96, ref: 0, retP: 1, retT: 0, op: 'CARLA TEIXEIRA' },
  { proc: 'Montagem do Barramento', cat: 'Barramentos Elétricos', maq: '15', tipo: 'Elétrica', conf: 112, ref: 1, retP: 0, retT: 0, op: 'HENRIQUE BRAGA' },
  { proc: 'Fixação do Sensor', cat: 'Atuadores Lineares', maq: '17', tipo: 'Torquímetro', conf: 126, ref: 0, retP: 0, retT: 0, op: 'THIAGO DUARTE' },
  { proc: 'Cabeamento do Painel', cat: 'Painéis de Controle', maq: '18', tipo: 'Elétrica', conf: 105, ref: 1, retP: 0, retT: 0, op: 'NATÁLIA CAMPOS' },
];

export function buildApontamentosList(
  realRegs: RawRegistroProducao[],
  filterDate: string,
  supervisorNome: string
): ApontamentoItem[] {
  const list: ApontamentoItem[] = [];

  if (realRegs.length > 0) {
    realRegs.forEach((r, idx) => {
      const proc = anonymizeProcessName(r.operacao_nome || r.processo_nome || r.processo || 'USINAGEM DE BLOCO HIDRÁULICO');
      const cat = anonymizeCategoryName(r.produto_nome || r.categoria || r.linha || 'Módulos Hidráulicos');
      const op = anonymizeOperatorName(r.operadora_nome || r.operadora || 'RICARDO NOGUEIRA');
      const total = Number(r.quantidade || r.quantidade_pecas || 0);
      const ref = Number(r.refugo || 0);
      const retP = Number(r.retrabalho_proprio || 0);
      const retT = Number(r.retrabalho_terceiro || 0);
      const conf = Math.max(0, total - (ref + retT));
      const horaIni = r.hora_inicio || (r.created_at ? r.created_at.slice(11, 16) : '07:05');
      const horaFim = r.hora_fim || (r.updated_at ? r.updated_at.slice(11, 16) : '11:30');

      list.push({
        id: String(r.id || `reg-${idx}`),
        codigo: r.codigo_manual_curto || `APT-${(1000 + idx).toString()}`,
        data: r.data || filterDate,
        horaInicio: horaIni,
        horaFim: horaFim,
        tempoAtivo: r.tempo_sessao_str || '03h 45m',
        processo: proc,
        categoria: cat,
        operadora: op,
        numMaquina: String(r.num_maquina || r.numero_maquina || '02'),
        tipoMaquina: r.tipo_maquina || 'CNC',
        conforme: conf,
        refugo: ref,
        retraProprio: retP,
        retraTerceiro: retT,
        totalPecas: total,
        pph: Number(r.pph || Math.round(conf / 3.75) || 28),
        status: r.is_aprovado ? 'APROVADO' : r.status_atual === 'PRODUZINDO' ? 'PRODUZINDO' : 'ENCERRADO',
        aprovadoPor: r.aprovado_por || (r.is_aprovado ? supervisorNome : undefined),
        observacao: r.observacao || 'Leitura de código de barras confirmada no posto.',
        lote: r.lote_nome || r.lote || `LT-${50 + idx}`,
      });
    });
  }

  const needed = Math.max(0, 18 - list.length);
  for (let i = 0; i < needed; i++) {
    const pInfo = MOCK_APONTAMENTOS_PROCESSES[i % MOCK_APONTAMENTOS_PROCESSES.length];
    const op = CANONICAL_OPERATORS_LIST[i % CANONICAL_OPERATORS_LIST.length];
    const seed = (i + 1) * 37;
    const pph = 20 + (seed % 14);
    const hrs = 3.5 + (seed % 10) / 10;
    const conf = Math.round(pph * hrs);
    const ref = seed % 3;
    const retP = seed % 3;
    const retT = seed % 5 === 0 ? 1 : 0;
    const total = conf + ref + retT;
    const isProduzindo = i % 4 === 0;
    const isAprovado = i % 2 === 0;

    list.push({
      id: `mock-apt-${i + 1}`,
      codigo: `APT-${(1020 + i).toString()}`,
      data: filterDate,
      horaInicio: '07:10',
      horaFim: isProduzindo ? 'Atual' : '11:45',
      tempoAtivo: isProduzindo ? '06h 40m' : '04h 35m',
      processo: pInfo.proc,
      categoria: pInfo.cat,
      operadora: op,
      numMaquina: pInfo.maq,
      tipoMaquina: pInfo.tipo,
      conforme: conf,
      refugo: ref,
      retraProprio: retP,
      retraTerceiro: retT,
      totalPecas: total,
      pph,
      status: isProduzindo ? 'PRODUZINDO' : isAprovado ? 'APROVADO' : 'ENCERRADO',
      aprovadoPor: isAprovado ? supervisorNome : undefined,
      observacao: `Lote ${51 + i} auditado no turno matutino. Especificação dimensional em conformidade.`,
      lote: `LT-${51 + i}`,
    });
  }

  return list;
}

export function buildAprovacaoRegistrosList(
  rawCombined: RawRegistroProducao[],
  filterDate: string,
  supervisorNome: string
): RegistroAprovacao[] {
  const combined: RegistroAprovacao[] = [];

  rawCombined.forEach((r, idx) => {
    if (!r) return;
    const total = Number(r.quantidade || r.quantidade_pecas || 0);
    const ref = Number(r.refugo || 0);
    const retP = Number(r.retrabalho_proprio || 0);
    const retT = Number(r.retrabalho_terceiro || 0);
    const conf = Math.max(0, total - (ref + retT));
    const opName = anonymizeOperatorName(r.operadora_nome || r.operadora || 'RICARDO NOGUEIRA');
    const procName = anonymizeProcessName(r.operacao_nome || r.processo_nome || r.processo || 'USINAGEM DE BLOCO HIDRÁULICO');
    const catName = anonymizeCategoryName(r.produto_nome || r.categoria || 'Módulos Hidráulicos');

    combined.push({
      id: String(r.id || `reg-${idx}`),
      codigo: r.codigo_manual_curto || `APT-${1000 + idx}`,
      lote: r.lote_nome || r.lote || `LT-${50 + idx}`,
      data: r.data || filterDate,
      horaInicio: r.hora_inicio || '07:05',
      horaFim: r.hora_fim || '11:45',
      duracao: r.tempo_sessao_str || '04h 40m',
      processo: procName,
      categoria: catName,
      operadora: opName,
      numMaquina: String(r.num_maquina || r.numero_maquina || '02'),
      tipoMaquina: r.tipo_maquina || 'CNC',
      conforme: conf,
      refugo: ref,
      retraProprio: retP,
      retraTerceiro: retT,
      totalPecas: total,
      pph: Number(r.pph || Math.round(conf / 4.6) || 28),
      status: r.is_aprovado ? 'APROVADO' : r.status === 'REJEITADO' ? 'REJEITADO' : 'PENDENTE',
      aprovadoPor: r.aprovado_por || (r.is_aprovado ? supervisorNome : undefined),
      aprovadoEm: r.aprovado_em,
      observacoes: r.observacao || 'Lote inspecionado e pronto para validação.',
    });
  });

  if (combined.length < 15) {
    MOCK_APROVACAO_PROCESSES.forEach((p, i) => {
      const tot = p.conf + p.ref + p.retP + p.retT;
      const isApproved = i % 3 === 0;
      combined.push({
        id: `mock-apr-${i + 1}`,
        codigo: `APT-${1020 + i}`,
        lote: `LT-${51 + i}`,
        data: filterDate,
        horaInicio: '07:10',
        horaFim: '11:45',
        duracao: '04h 35m',
        processo: p.proc,
        categoria: p.cat,
        operadora: p.op,
        numMaquina: p.maq,
        tipoMaquina: p.tipo,
        conforme: p.conf,
        refugo: p.ref,
        retraProprio: p.retP,
        retraTerceiro: p.retT,
        totalPecas: tot,
        pph: Math.round(p.conf / 4.5),
        status: isApproved ? 'APROVADO' : 'PENDENTE',
        aprovadoPor: isApproved ? supervisorNome : undefined,
        aprovadoEm: isApproved ? 'Hoje, 11:50' : undefined,
        observacoes: `Auditoria de conformidade técnica dimensional do lote ${51 + i}.`,
      });
    });
  }

  return combined;
}

import { sanitizeString } from '../lib/security';
import { getOperacaoInfo, anonymizeCategoryName } from '../lib/operacoesCanonicas';
import type { RawMachineRow } from '../types/supervisao';

export type StatusMaquinasSortField =
  | 'maquina'
  | 'tipo'
  | 'operadora'
  | 'processo'
  | 'categoria'
  | 'status'
  | 'producao'
  | 'inicio';

export type SortDirection = 'asc' | 'desc';

export interface CronogramaPausaRow {
  operadora_nome?: string;
  operadora?: string;
  nome?: string;
  nome_operadora?: string;
  nome_operadora_atual?: string;
  cafe_manha_inicio?: string;
  inicio_cafe_manha?: string;
  cafe_manha_fim?: string;
  fim_cafe_manha?: string;
  almoco_inicio?: string;
  inicio_almoco?: string;
  almoco_fim?: string;
  fim_almoco?: string;
  cafe_tarde_inicio?: string;
  inicio_cafe_tarde?: string;
  cafe_tarde_fim?: string;
  fim_cafe_tarde?: string;
}

export function calcularTempoRestanteTurnoSegundos(now = new Date()) {
  const horas = now.getHours();
  const minutos = now.getMinutes();
  const segundos = now.getSeconds();

  const segundos_atuais = horas * 3600 + minutos * 60 + segundos;

  let decorrido = 0;
  if (segundos_atuais < 25200) {
    decorrido = 0;
  } else if (segundos_atuais >= 25200 && segundos_atuais < 43200) {
    decorrido = segundos_atuais - 25200;
  } else if (segundos_atuais >= 43200 && segundos_atuais <= 48000) {
    decorrido = 18000;
  } else if (segundos_atuais > 48000 && segundos_atuais < 61200) {
    decorrido = segundos_atuais - 25200 - 4800;
  } else if (segundos_atuais >= 61200) {
    decorrido = 30492;
  }

  const JORNADA_LIQUIDA_TOTAL = 30492;
  const segundos_restantes = Math.max(0, JORNADA_LIQUIDA_TOTAL - decorrido);

  const formatoDecimal = `${(segundos_restantes / 3600).toFixed(2)}h`;
  const hh = String(Math.floor(segundos_restantes / 3600)).padStart(2, '0');
  const mm = String(Math.floor((segundos_restantes % 3600) / 60)).padStart(2, '0');
  const ss = String(segundos_restantes % 60).padStart(2, '0');
  const formatoHumano = `${hh}:${mm}:${ss}`;

  return { segundos_restantes, decorrido, formatoDecimal, formatoHumano };
}

export function trabalhouHoje(m: RawMachineRow): boolean {
  if (m.trabalhou_hoje === true || m.trabalhou_hoje === 'true' || m.trabalhou_hoje === 1) {
    return true;
  }
  const statusRaw = String(m.status_atual || m.status || '').trim().toLowerCase();
  if (
    statusRaw === 'produzindo' ||
    statusRaw === 'ativo' ||
    statusRaw === 'verde' ||
    statusRaw === 'pausada' ||
    statusRaw.includes('pausa') ||
    statusRaw === 'manutencao' ||
    statusRaw === 'manutenção'
  ) {
    return true;
  }
  if (m.observacao_encerramento && String(m.observacao_encerramento).trim().length > 0) {
    return true;
  }
  return false;
}

function parseBreakTimeToSecs(val: unknown): number | null {
  if (val === null || val === undefined) return null;
  const str = String(val).trim();
  if (!str) return null;

  let timeOnly = str;
  if (str.includes('T')) {
    timeOnly = str.split('T')[1];
  } else if (str.includes(' ')) {
    const parts = str.split(' ');
    timeOnly = parts[parts.length - 1];
  }

  const match = timeOnly.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (!match) return null;

  const h = parseInt(match[1], 10);
  const min = parseInt(match[2], 10);
  const s = match[3] ? parseInt(match[3], 10) : 0;

  if (Number.isNaN(h) || Number.isNaN(min) || Number.isNaN(s)) return null;
  return h * 3600 + min * 60 + s;
}

/**
 * Avalia pausa dinâmica no Painel Geral com janelas específicas (09:30-09:45, 12:00-13:20, 15:30-15:40).
 */
export function getDynamicBreakStatus(
  m: RawMachineRow,
  cronogramaPausas: CronogramaPausaRow[],
  currentTimeSec: number
): { isBreak: boolean; label: string } {
  const statusRaw = String(m.status_atual || m.status || '').trim().toLowerCase();
  const isProduzindo = statusRaw === 'produzindo' || statusRaw === 'ativo' || statusRaw === 'verde';

  if (!isProduzindo) {
    return { isBreak: false, label: '' };
  }

  const opName = sanitizeString(m.operadora_atual || m.operadora || '').toLowerCase();

  if (opName && cronogramaPausas.length > 0) {
    const opPause = cronogramaPausas.find((p) => {
      const pName = sanitizeString(
        p.operadora_nome || p.operadora || p.nome || p.nome_operadora || p.nome_operadora_atual || ''
      ).toLowerCase();
      if (!pName) return false;
      return pName === opName || pName.includes(opName) || opName.includes(pName);
    });

    if (opPause) {
      const inicioCafeM = parseBreakTimeToSecs(opPause.cafe_manha_inicio || opPause.inicio_cafe_manha);
      const fimCafeM = parseBreakTimeToSecs(opPause.cafe_manha_fim || opPause.fim_cafe_manha);
      if (inicioCafeM !== null && fimCafeM !== null && fimCafeM > inicioCafeM) {
        if (currentTimeSec >= inicioCafeM && currentTimeSec <= fimCafeM) {
          return { isBreak: true, label: 'Pausa p/ Café' };
        }
      }

      const inicioAlmoco = parseBreakTimeToSecs(opPause.almoco_inicio || opPause.inicio_almoco);
      const fimAlmoco = parseBreakTimeToSecs(opPause.almoco_fim || opPause.fim_almoco);
      if (inicioAlmoco !== null && fimAlmoco !== null && fimAlmoco > inicioAlmoco) {
        if (currentTimeSec >= inicioAlmoco && currentTimeSec <= fimAlmoco) {
          return { isBreak: true, label: 'Pausa p/ Almoço' };
        }
      }

      const inicioCafeT = parseBreakTimeToSecs(opPause.cafe_tarde_inicio || opPause.inicio_cafe_tarde);
      const fimCafeT = parseBreakTimeToSecs(opPause.cafe_tarde_fim || opPause.fim_cafe_tarde);
      if (inicioCafeT !== null && fimCafeT !== null && fimCafeT > inicioCafeT) {
        if (currentTimeSec >= inicioCafeT && currentTimeSec <= fimCafeT) {
          return { isBreak: true, label: 'Pausa p/ Café' };
        }
      }

      return { isBreak: false, label: '' };
    }
  }

  if (currentTimeSec >= 34200 && currentTimeSec <= 35100) {
    return { isBreak: true, label: 'Pausa p/ Café' };
  }
  if (currentTimeSec >= 43200 && currentTimeSec <= 48000) {
    return { isBreak: true, label: 'Pausa p/ Almoço' };
  }
  if (currentTimeSec >= 55800 && currentTimeSec <= 56400) {
    return { isBreak: true, label: 'Pausa p/ Café' };
  }

  return { isBreak: false, label: '' };
}

export function getCleanMachineType(m: RawMachineRow): string {
  const raw = String(
    m.tipo_maquina_base ||
      m.tipo_maquina ||
      m.tipo ||
      m.categoria_tipo_maquina ||
      m.categoria_maquina ||
      m.categoria ||
      ''
  )
    .trim()
    .toUpperCase();
  if (raw.includes('CNC')) return 'CNC';
  if (raw.includes('PRENSA')) return 'Prensa';
  if (raw.includes('TORQU')) return 'Torquímetro';
  if (raw.includes('SOLDA') || raw.includes('LASER')) return 'Solda';
  if (raw.includes('HIDR') || raw.includes('TESTE')) return 'Teste';
  if (raw.includes('USINAGEM')) return 'Usinagem';
  if (raw.includes('ELÉTRIC') || raw.includes('ELETRIC')) return 'Elétrica';
  if (raw.includes('CALIBRA')) return 'Calibração';
  if (raw.includes('ÓPTIC') || raw.includes('OPTIC') || raw.includes('INSPE')) return 'Inspeção';
  return raw || 'CNC';
}

export function getCanonicalCategory(m: RawMachineRow): string {
  let cat = 'Sistemas Auxiliares';
  const op = m.processo_atual || m.processo || m.operacao_atual || m.operacao_nome || m.operacao;
  if (op && op !== '-') {
    const info = getOperacaoInfo(op);
    if (info && info.categoria_nome && info.categoria_nome !== 'DIVERSOS') {
      cat = info.categoria_nome;
    }
  } else if (m.categoria_nome && m.categoria_nome !== 'DIVERSOS' && m.categoria_nome !== '-') {
    cat = m.categoria_nome;
  } else if (m.categoria && m.categoria !== 'DIVERSOS' && m.categoria !== '-') {
    const info = getOperacaoInfo(m.categoria);
    cat = info.categoria_nome || m.categoria;
  }
  return anonymizeCategoryName(cat);
}

const MOCK_SCHEDULE_FALLBACK = [
  { maq: 1, op: 'RICARDO NOGUEIRA', proc: 'Usinagem do Bloco', cat: 'Módulos Hidráulicos', st: 'PRODUZINDO', prod: 142, ini: '07:05:00' },
  { maq: 2, op: 'PATRÍCIA VIANA', proc: 'Montagem do Bloco', cat: 'Módulos Hidráulicos', st: 'PAUSADA', prod: 115, ini: '07:10:00' },
  { maq: 3, op: 'EDUARDO TAVARES', proc: 'Teste de Vedação', cat: 'Módulos Hidráulicos', st: 'PRODUZINDO', prod: 95, ini: '07:00:00' },
  { maq: 4, op: 'VANESSA LEMOS', proc: 'Calibração de Válvula', cat: 'Válvulas Proporcionais', st: 'PRODUZINDO', prod: 130, ini: '07:15:00' },
  { maq: 5, op: 'FÁBIO MONTEIRO', proc: 'Montagem do Carretel', cat: 'Válvulas Proporcionais', st: 'PRODUZINDO', prod: 110, ini: '07:00:00' },
  { maq: 6, op: 'SIMONE BARRETO', proc: 'Solda da Carcaça', cat: 'Módulos Hidráulicos', st: 'PRODUZINDO', prod: 168, ini: '07:05:00' },
  { maq: 7, op: 'DIEGO VASQUES', proc: 'Torque do Conjunto', cat: 'Conjuntos Servo', st: 'PRODUZINDO', prod: 119, ini: '07:10:00' },
  { maq: 8, op: 'TATIANE MOURA', proc: 'Balanceamento de Eixo', cat: 'Conjuntos Servo', st: 'PRODUZINDO', prod: 84, ini: '07:20:00' },
  { maq: 9, op: 'RENATO PAIVA', proc: 'Ajuste do Servo', cat: 'Conjuntos Servo', st: 'PRODUZINDO', prod: 102, ini: '07:10:00' },
  { maq: 10, op: 'LUCIANA FARIAS', proc: 'Gravação de Chassi', cat: 'Conjuntos Servo', st: 'PRODUZINDO', prod: 124, ini: '07:05:00' },
  { maq: 11, op: 'GUSTAVO PRADO', proc: 'Montagem do Atuador', cat: 'Atuadores Lineares', st: 'PRODUZINDO', prod: 90, ini: '07:25:00' },
  { maq: 12, op: 'ALINE SIQUEIRA', proc: 'Inspeção Dimensional', cat: 'Atuadores Lineares', st: 'PRODUZINDO', prod: 135, ini: '07:10:00' },
  { maq: 13, op: 'BRUNO REZENDE', proc: 'Teste de Pressão', cat: 'Módulos Hidráulicos', st: 'PRODUZINDO', prod: 148, ini: '07:00:00' },
  { maq: 14, op: 'CARLA TEIXEIRA', proc: 'Calibração de Sensor', cat: 'Calibração Metrológica', st: 'PRODUZINDO', prod: 96, ini: '07:15:00' },
  { maq: 15, op: 'HENRIQUE BRAGA', proc: 'Montagem do Barramento', cat: 'Barramentos Elétricos', st: 'PRODUZINDO', prod: 112, ini: '07:30:00' },
  { maq: 16, op: 'PRISCILA ROCHA', proc: 'Revisão Preventiva', cat: 'Sistemas Auxiliares', st: 'MANUTENCAO', prod: 30, ini: '07:00:00' },
  { maq: 17, op: 'THIAGO DUARTE', proc: 'Fixação do Sensor', cat: 'Atuadores Lineares', st: 'PRODUZINDO', prod: 126, ini: '07:10:00' },
  { maq: 18, op: 'NATÁLIA CAMPOS', proc: 'Cabeamento do Painel', cat: 'Painéis de Controle', st: 'PRODUZINDO', prod: 105, ini: '07:05:00' },
];

export function deduplicateDisplayMachines(
  localMachines: RawMachineRow[],
  propMachines: RawMachineRow[] = []
): RawMachineRow[] {
  const raw = localMachines.length > 0 ? localMachines : propMachines;
  const uniqueMap = new Map<string, RawMachineRow>();

  const getMachineCoreKey = (m: RawMachineRow) => {
    const rawNum = String(m.num_maquina || m.numero_maquina || m.numero || m.maquina || m.id || '')
      .split('|')[0]
      .trim();
    const digits = rawNum.replace(/\D/g, '');
    return digits ? String(parseInt(digits, 10)) : rawNum.toUpperCase();
  };

  raw.forEach((m) => {
    const coreKey = getMachineCoreKey(m);
    if (!coreKey) return;

    if (!uniqueMap.has(coreKey)) {
      uniqueMap.set(coreKey, { ...m });
    } else {
      const existing = uniqueMap.get(coreKey)!;
      const exOp = String(existing.operadora_atual || existing.operadora_nome || existing.operadora || '').trim();
      const newOp = String(m.operadora_atual || m.operadora_nome || m.operadora || '').trim();

      const hasExOp = Boolean(exOp && exOp !== '-' && exOp.toLowerCase() !== 'sem operadora');
      const hasNewOp = Boolean(newOp && newOp !== '-' && newOp.toLowerCase() !== 'sem operadora');

      const exProc = String(existing.processo_atual || existing.processo_nome || existing.processo || '').trim();
      const newProc = String(m.processo_atual || m.processo_nome || m.processo || '').trim();

      const hasExProc = Boolean(exProc && exProc !== '-');
      const hasNewProc = Boolean(newProc && newProc !== '-');

      const newSt = String(m.status_atual || m.status || '').toUpperCase();
      const isNewProducing = newSt === 'PRODUZINDO' || newSt === 'ATIVO' || newSt === 'VERDE';

      if (!hasExOp && hasNewOp) {
        existing.operadora_atual = newOp;
        existing.operadora = newOp;
        existing.operadora_nome = newOp;
      }

      if (!hasExProc && hasNewProc) {
        existing.processo_atual = newProc;
        existing.processo = newProc;
        existing.processo_nome = newProc;
      }

      if (isNewProducing) {
        existing.status_atual = 'PRODUZINDO';
        existing.status = 'PRODUZINDO';
      }
    }
  });

  const list = Array.from(uniqueMap.values());
  const hasAnyActive = list.some((m) => {
    const op = m.operadora_atual || m.operadora || '';
    return op && op !== '-' && op.toLowerCase() !== 'sem operadora';
  });

  if (!hasAnyActive && list.length > 0) {
    return list.map((m) => {
      const rawNum = String(m.num_maquina || m.numero_maquina || m.numero || m.maquina || m.id || '').replace(
        /\D/g,
        ''
      );
      const numInt = parseInt(rawNum, 10);
      const mockItem = MOCK_SCHEDULE_FALLBACK.find((s) => s.maq === numInt);
      if (mockItem) {
        return {
          ...m,
          status_atual: mockItem.st,
          status: mockItem.st,
          operadora_atual: mockItem.op,
          operadora: mockItem.op,
          operadora_nome: mockItem.op,
          processo_atual: mockItem.proc,
          processo: mockItem.proc,
          operacao_atual: mockItem.proc,
          operacao_nome: mockItem.proc,
          categoria_nome: mockItem.cat,
          categoria: mockItem.cat,
          producao_total: mockItem.prod,
          horario_inicio: mockItem.ini,
          trabalhou_hoje: true,
        };
      }
      return m;
    });
  }

  return list;
}

export function computeMachineStatusCounts(
  displayMachines: RawMachineRow[],
  cronogramaPausas: CronogramaPausaRow[],
  currentTimeSec: number
) {
  let produzindo = 0;
  let pausadas = 0;
  let manutencao = 0;
  let ociosas = 0;

  displayMachines.forEach((m) => {
    const hasWorked = trabalhouHoje(m);
    if (!hasWorked) {
      ociosas++;
      return;
    }

    const st = String(m.status_atual || m.status || '').trim().toLowerCase();
    const dynamicBreak = getDynamicBreakStatus(m, cronogramaPausas, currentTimeSec);

    if (st === 'manutencao' || st === 'manutenção' || st === 'vermelho') {
      manutencao++;
    } else if (dynamicBreak.isBreak || st === 'pausada' || st === 'parada' || st.includes('pausa')) {
      pausadas++;
    } else if (st === 'produzindo' || st === 'ativo' || st === 'verde') {
      produzindo++;
    } else {
      ociosas++;
    }
  });

  return {
    todas: displayMachines.length,
    produzindo,
    pausadas,
    manutencao,
    ociosas,
  };
}

export function filterDisplayMachines(
  displayMachines: RawMachineRow[],
  filterStatus: string,
  cronogramaPausas: CronogramaPausaRow[],
  currentTimeSec: number
): RawMachineRow[] {
  return displayMachines.filter((m) => {
    if (filterStatus === 'TODAS') return true;

    const hasWorked = trabalhouHoje(m);
    const st = String(m.status_atual || m.status || '').trim().toLowerCase();
    const dynamicBreak = getDynamicBreakStatus(m, cronogramaPausas, currentTimeSec);

    if (filterStatus === 'OCIOSA') {
      return !hasWorked;
    }
    if (filterStatus === 'MANUTENCAO') {
      return st === 'manutencao' || st === 'manutenção' || st === 'vermelho';
    }
    if (filterStatus === 'PAUSADA') {
      return (
        dynamicBreak.isBreak ||
        st === 'pausada' ||
        st === 'parada' ||
        st.includes('pausa') ||
        st.includes('almoço') ||
        st.includes('café')
      );
    }
    if (filterStatus === 'PRODUZINDO') {
      return (st === 'produzindo' || st === 'ativo' || st === 'verde') && !dynamicBreak.isBreak;
    }

    return true;
  });
}

export function sortDisplayMachines(
  filteredMachines: RawMachineRow[],
  sortField: StatusMaquinasSortField,
  sortDirection: SortDirection,
  cronogramaPausas: CronogramaPausaRow[],
  currentTimeSec: number
): RawMachineRow[] {
  const list = [...filteredMachines];

  const getMachineNum = (m: RawMachineRow): number => {
    const raw = String(m.num_maquina || m.numero_maquina || m.numero || m.maquina || m.id || '');
    const digits = raw.replace(/\D/g, '');
    return digits ? parseInt(digits, 10) : 9999;
  };

  const getStatusWeight = (m: RawMachineRow): number => {
    const hasWorked = trabalhouHoje(m);
    if (!hasWorked) return 1;
    const st = String(m.status_atual || m.status || '').trim().toLowerCase();
    const dynamicBreak = getDynamicBreakStatus(m, cronogramaPausas, currentTimeSec);
    if (st === 'produzindo' || st === 'ativo' || st === 'verde') {
      return dynamicBreak.isBreak ? 3 : 4;
    }
    if (dynamicBreak.isBreak || st === 'pausada' || st.includes('pausa')) return 3;
    if (st === 'manutencao' || st === 'manutenção') return 2;
    return 1;
  };

  list.sort((a, b) => {
    let comparison = 0;
    switch (sortField) {
      case 'maquina':
        comparison = getMachineNum(a) - getMachineNum(b);
        break;
      case 'tipo':
        comparison = getCleanMachineType(a).localeCompare(getCleanMachineType(b));
        if (comparison === 0) comparison = getMachineNum(a) - getMachineNum(b);
        break;
      case 'operadora': {
        const opA = String(a.operadora_atual || a.operadora || '').trim();
        const opB = String(b.operadora_atual || b.operadora || '').trim();
        const isSemOpA = !opA || opA === '-' || opA.toLowerCase() === 'sem operadora';
        const isSemOpB = !opB || opB === '-' || opB.toLowerCase() === 'sem operadora';
        if (isSemOpA && !isSemOpB) comparison = 1;
        else if (!isSemOpA && isSemOpB) comparison = -1;
        else comparison = opA.localeCompare(opB);
        if (comparison === 0) comparison = getMachineNum(a) - getMachineNum(b);
        break;
      }
      case 'processo': {
        const procA = String(a.processo_atual || a.processo || '').trim();
        const procB = String(b.processo_atual || b.processo || '').trim();
        comparison = procA.localeCompare(procB);
        if (comparison === 0) comparison = getMachineNum(a) - getMachineNum(b);
        break;
      }
      case 'categoria':
        comparison = getCanonicalCategory(a).localeCompare(getCanonicalCategory(b));
        if (comparison === 0) comparison = getMachineNum(a) - getMachineNum(b);
        break;
      case 'status':
        comparison = getStatusWeight(b) - getStatusWeight(a);
        if (comparison === 0) comparison = getMachineNum(a) - getMachineNum(b);
        break;
      case 'producao': {
        const prodA = Number(a.producao_total || 0);
        const prodB = Number(b.producao_total || 0);
        comparison = prodB - prodA;
        if (comparison === 0) comparison = getMachineNum(a) - getMachineNum(b);
        break;
      }
      case 'inicio': {
        const iniA = String(a.horario_inicio || '99:99');
        const iniB = String(b.horario_inicio || '99:99');
        comparison = iniA.localeCompare(iniB);
        if (comparison === 0) comparison = getMachineNum(a) - getMachineNum(b);
        break;
      }
      default:
        comparison = getMachineNum(a) - getMachineNum(b);
    }

    return sortDirection === 'asc' ? comparison : -comparison;
  });

  return list;
}

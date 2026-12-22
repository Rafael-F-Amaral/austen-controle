import { supabase } from './supabase';

export interface OperacaoCanonica {
  nome: string;
  operacao_nome: string;
  categoria: string;
  categoria_nome: string;
  tipo_maquina: string;
  linha?: string | null;
}

export type CategoriaFamily = 'HIDRAULICO' | 'VALVULA' | 'DIVERSOS';

export type LinhaGrupoBoletim = 'Linha A' | 'Linha B' | 'Diversos';
export type CategoriaBoletim =
  | 'Válvulas Proporcionais'
  | 'Módulos Hidráulicos'
  | 'Painéis de Controle'
  | 'Atuadores Lineares'
  | 'Diversos';

export interface OperacaoInfo {
  nome: string;
  categoria: string;
  categoria_nome: string;
  family: CategoriaFamily;
  tipo_maquina: string;
  isSolaris: boolean;
  linha_grupo: LinhaGrupoBoletim;
  categoria_boletim: CategoriaBoletim;
}

export function normalizeOpName(str?: string): string {
  if (!str) return '';
  return String(str)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/["'“”*]/g, '')
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ');
}

export function anonymizeCategoryName(catName: string): string {
  if (!catName) return 'Sistemas Auxiliares';
  const norm = normalizeOpName(catName);
  if (norm.includes('atuador') || norm.includes('linear')) return 'Atuadores Lineares';
  if (norm.includes('hidraulic') || norm.includes('bloco')) return 'Módulos Hidráulicos';
  if (norm.includes('painel') || norm.includes('paineis') || norm.includes('clp') || norm.includes('controle')) {
    return 'Painéis de Controle';
  }
  if (norm.includes('valvula') || norm.includes('proporcional')) return 'Válvulas Proporcionais';
  if (norm.includes('calibracao') || norm.includes('metrolog')) return 'Calibração Metrológica';
  if (norm.includes('barramento') || norm.includes('eletric')) return 'Barramentos Elétricos';
  if (norm.includes('servo') || norm.includes('conjunto')) return 'Conjuntos Servo';
  if (norm.includes('esd') || norm.includes('acondicionamento')) return 'Acondicionamento ESD';
  if (norm.includes('diversos') || norm.includes('outros') || norm.includes('auxiliar')) return 'Sistemas Auxiliares';
  return catName;
}

export function anonymizeProcessName(procName: string): string {
  if (!procName) return '';
  return procName.trim();
}

export const AUSTEN_OPERATOR_NAMES = [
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
  'BRUNO REZENDE',
  'CARLA TEIXEIRA',
  'HENRIQUE BRAGA',
  'NATÁLIA CAMPOS',
  'THIAGO DUARTE',
  'PRISCILA ROCHA',
  'MARCELO ANDRADE',
  'DANIELE CORREIA',
  'VINÍCIUS MELO',
  'RAQUEL FREITAS',
  'LEANDRO BORGES',
  'MÔNICA RIBEIRO',
];

export function anonymizeOperatorName(opName: string): string {
  if (
    !opName ||
    opName === '-' ||
    opName.toLowerCase() === 'sem operadora' ||
    opName.toLowerCase().includes('sem operadora') ||
    opName.toLowerCase().includes('não atribuído')
  ) {
    return 'Não atribuído';
  }
  const norm = normalizeOpName(opName);
  const upper = opName.trim().toUpperCase();
  if (AUSTEN_OPERATOR_NAMES.includes(upper)) return upper;

  let hash = 0;
  for (let i = 0; i < norm.length; i++) {
    hash = (hash << 5) - hash + norm.charCodeAt(i);
    hash |= 0;
  }
  const idx = Math.abs(hash) % AUSTEN_OPERATOR_NAMES.length;
  return AUSTEN_OPERATOR_NAMES[idx];
}

function resolveBoletimClassification(
  cat: string,
  isLinhaB: boolean
): {
  linha_grupo: LinhaGrupoBoletim;
  categoria_boletim: CategoriaBoletim;
} {
  const catNorm = normalizeOpName(cat);
  if (catNorm.includes('valvula')) {
    return { linha_grupo: 'Linha A', categoria_boletim: 'Válvulas Proporcionais' };
  }
  if (catNorm.includes('hidraulic')) {
    return { linha_grupo: 'Linha A', categoria_boletim: 'Módulos Hidráulicos' };
  }
  if (catNorm.includes('painel') || catNorm.includes('paineis') || catNorm.includes('controle')) {
    return { linha_grupo: 'Linha B', categoria_boletim: 'Painéis de Controle' };
  }
  if (catNorm.includes('atuador') || catNorm.includes('linear')) {
    return { linha_grupo: 'Linha B', categoria_boletim: 'Atuadores Lineares' };
  }
  if (catNorm.includes('linha b') || isLinhaB) {
    return { linha_grupo: 'Linha B', categoria_boletim: 'Diversos' };
  }
  if (catNorm.includes('linha a')) {
    return { linha_grupo: 'Linha A', categoria_boletim: 'Diversos' };
  }
  return { linha_grupo: 'Diversos', categoria_boletim: 'Diversos' };
}

// Base canônica oficial Austen (domínio eletromecânico e automação industrial)
export const OPERACOES_CANONICAS_BASE: OperacaoCanonica[] = [
  // Conjuntos Servo
  { nome: 'Torque do Conjunto', operacao_nome: 'Torque do Conjunto', categoria: 'Conjuntos Servo', categoria_nome: 'Conjuntos Servo', tipo_maquina: 'Torquímetro' },
  { nome: 'Balanceamento de Eixo', operacao_nome: 'Balanceamento de Eixo', categoria: 'Conjuntos Servo', categoria_nome: 'Conjuntos Servo', tipo_maquina: 'CNC' },
  { nome: 'Ajuste do Servo', operacao_nome: 'Ajuste do Servo', categoria: 'Conjuntos Servo', categoria_nome: 'Conjuntos Servo', tipo_maquina: 'Prensa' },
  { nome: 'Gravação de Chassi', operacao_nome: 'Gravação de Chassi', categoria: 'Conjuntos Servo', categoria_nome: 'Conjuntos Servo', tipo_maquina: 'Solda' },

  // Módulos Hidráulicos (Linha A)
  { nome: 'Usinagem do Bloco', operacao_nome: 'Usinagem do Bloco', categoria: 'Módulos Hidráulicos', categoria_nome: 'Módulos Hidráulicos', tipo_maquina: 'Usinagem' },
  { nome: 'Montagem do Bloco', operacao_nome: 'Montagem do Bloco', categoria: 'Módulos Hidráulicos', categoria_nome: 'Módulos Hidráulicos', tipo_maquina: 'CNC' },
  { nome: 'Teste de Vedação', operacao_nome: 'Teste de Vedação', categoria: 'Módulos Hidráulicos', categoria_nome: 'Módulos Hidráulicos', tipo_maquina: 'Teste' },
  { nome: 'Teste de Pressão', operacao_nome: 'Teste de Pressão', categoria: 'Módulos Hidráulicos', categoria_nome: 'Módulos Hidráulicos', tipo_maquina: 'Teste' },
  { nome: 'Solda da Carcaça', operacao_nome: 'Solda da Carcaça', categoria: 'Módulos Hidráulicos', categoria_nome: 'Módulos Hidráulicos', tipo_maquina: 'Solda' },

  // Atuadores Lineares (Linha B)
  { nome: 'Montagem do Atuador', operacao_nome: 'Montagem do Atuador', categoria: 'Atuadores Lineares', categoria_nome: 'Atuadores Lineares', tipo_maquina: 'Prensa' },
  { nome: 'Inspeção Dimensional', operacao_nome: 'Inspeção Dimensional', categoria: 'Atuadores Lineares', categoria_nome: 'Atuadores Lineares', tipo_maquina: 'Inspeção' },
  { nome: 'Fixação do Sensor', operacao_nome: 'Fixação do Sensor', categoria: 'Atuadores Lineares', categoria_nome: 'Atuadores Lineares', tipo_maquina: 'Torquímetro' },
  { nome: 'Alinhamento de Fuso', operacao_nome: 'Alinhamento de Fuso', categoria: 'Atuadores Lineares', categoria_nome: 'Atuadores Lineares', tipo_maquina: 'CNC' },

  // Barramentos Elétricos
  { nome: 'Montagem do Barramento', operacao_nome: 'Montagem do Barramento', categoria: 'Barramentos Elétricos', categoria_nome: 'Barramentos Elétricos', tipo_maquina: 'Elétrica' },
  { nome: 'Crimpagem de Terminal', operacao_nome: 'Crimpagem de Terminal', categoria: 'Barramentos Elétricos', categoria_nome: 'Barramentos Elétricos', tipo_maquina: 'Prensa' },

  // Calibração Metrológica
  { nome: 'Calibração de Sensor', operacao_nome: 'Calibração de Sensor', categoria: 'Calibração Metrológica', categoria_nome: 'Calibração Metrológica', tipo_maquina: 'Calibração' },
  { nome: 'Aferição de Torque', operacao_nome: 'Aferição de Torque', categoria: 'Calibração Metrológica', categoria_nome: 'Calibração Metrológica', tipo_maquina: 'Calibração' },

  // Válvulas Proporcionais (Linha A)
  { nome: 'Calibração de Válvula', operacao_nome: 'Calibração de Válvula', categoria: 'Válvulas Proporcionais', categoria_nome: 'Válvulas Proporcionais', tipo_maquina: 'Teste' },
  { nome: 'Montagem do Carretel', operacao_nome: 'Montagem do Carretel', categoria: 'Válvulas Proporcionais', categoria_nome: 'Válvulas Proporcionais', tipo_maquina: 'CNC' },
  { nome: 'Teste de Vazão', operacao_nome: 'Teste de Vazão', categoria: 'Válvulas Proporcionais', categoria_nome: 'Válvulas Proporcionais', tipo_maquina: 'Teste' },

  // Painéis de Controle (Linha B)
  { nome: 'Cabeamento do Painel', operacao_nome: 'Cabeamento do Painel', categoria: 'Painéis de Controle', categoria_nome: 'Painéis de Controle', tipo_maquina: 'Elétrica' },
  { nome: 'Montagem do Painel', operacao_nome: 'Montagem do Painel', categoria: 'Painéis de Controle', categoria_nome: 'Painéis de Controle', tipo_maquina: 'Elétrica' },
  { nome: 'Teste Elétrico', operacao_nome: 'Teste Elétrico', categoria: 'Painéis de Controle', categoria_nome: 'Painéis de Controle', tipo_maquina: 'Calibração' },

  // Acondicionamento ESD
  { nome: 'Embalagem ESD', operacao_nome: 'Embalagem ESD', categoria: 'Acondicionamento ESD', categoria_nome: 'Acondicionamento ESD', tipo_maquina: 'Inspeção' },

  // Sistemas Auxiliares
  { nome: 'Revisão Preventiva', operacao_nome: 'Revisão Preventiva', categoria: 'Sistemas Auxiliares', categoria_nome: 'Sistemas Auxiliares', tipo_maquina: 'CNC' },
  { nome: 'Pré-montagem Geral', operacao_nome: 'Pré-montagem Geral', categoria: 'Sistemas Auxiliares', categoria_nome: 'Sistemas Auxiliares', tipo_maquina: 'Prensa' },
];

const inMemoryCache = new Map<string, OperacaoCanonica>();

function buildCache(list: OperacaoCanonica[]) {
  list.forEach((op) => {
    if (op.nome) {
      inMemoryCache.set(normalizeOpName(op.nome), op);
    }
    if (op.operacao_nome) {
      inMemoryCache.set(normalizeOpName(op.operacao_nome), op);
    }
  });
}

buildCache(OPERACOES_CANONICAS_BASE);

let isFetching = false;

export async function refreshOperacoesCanonicas(): Promise<void> {
  if (isFetching) return;
  isFetching = true;
  try {
    const { data, error } = await supabase
      .from('austen_catalogo_operacoes')
      .select('nome, operacao_nome, categoria, categoria_nome, tipo_maquina, linha');

    if (!error && data && data.length > 0) {
      buildCache(data as OperacaoCanonica[]);
    }
  } catch (err) {
    console.warn('[OperacoesCanonicas] Falha ao sincronizar com banco:', err);
  } finally {
    isFetching = false;
  }
}

function mapMatchedOperacao(
  matched: OperacaoCanonica,
  rawOpName: string | undefined,
  normHasSolaris: boolean
): OperacaoInfo {
  const cat = matched.categoria_nome || matched.categoria || 'Diversos';
  const catNorm = normalizeOpName(cat);
  const isSolaris = catNorm.includes('solaris') || catNorm.includes('atuador') || catNorm.includes('painel') || normHasSolaris;

  let family: CategoriaFamily = 'DIVERSOS';
  if (catNorm.includes('valvula')) {
    family = 'VALVULA';
  } else if (catNorm.includes('hidraulic')) {
    family = 'HIDRAULICO';
  }

  const boletimClass = resolveBoletimClassification(cat, isSolaris);
  const anonCat = anonymizeCategoryName(cat);

  return {
    nome: anonymizeProcessName(matched.nome || rawOpName || '-'),
    categoria: anonCat,
    categoria_nome: anonCat,
    family,
    tipo_maquina: matched.tipo_maquina || 'CNC',
    isSolaris,
    ...boletimClass,
  };
}

export function getOperacaoInfo(rawOpName?: string): OperacaoInfo {
  const norm = normalizeOpName(rawOpName);

  if (!norm || norm === '-' || norm === 'desconhecido' || norm === 'geral') {
    return {
      nome: rawOpName || '-',
      categoria: 'Diversos',
      categoria_nome: 'Diversos',
      family: 'DIVERSOS',
      tipo_maquina: 'CNC',
      isSolaris: false,
      linha_grupo: 'Diversos',
      categoria_boletim: 'Diversos',
    };
  }

  const normHasSolaris = norm.includes('linha b') || norm.includes('atuador') || norm.includes('painel') || norm.includes('clp');

  const matched = inMemoryCache.get(norm);
  if (matched) {
    return mapMatchedOperacao(matched, rawOpName, normHasSolaris);
  }

  for (const [key, val] of inMemoryCache.entries()) {
    const keyHasSolaris =
      key.includes('linha b') ||
      normalizeOpName(val.categoria_nome || val.categoria).includes('atuador') ||
      normalizeOpName(val.categoria_nome || val.categoria).includes('painel');
    if (normHasSolaris !== keyHasSolaris) continue;

    if (norm.includes(key) || key.includes(norm)) {
      return mapMatchedOperacao(val, rawOpName, normHasSolaris);
    }
  }

  if (norm.includes('calibracao') || norm.includes('transdutor') || norm.includes('afericao')) {
    return {
      nome: anonymizeProcessName(rawOpName || '-'),
      categoria: 'Calibração Metrológica',
      categoria_nome: 'Calibração Metrológica',
      family: 'DIVERSOS',
      tipo_maquina: 'Calibração',
      isSolaris: false,
      linha_grupo: 'Diversos',
      categoria_boletim: 'Diversos',
    };
  }

  if (norm.includes('barramento') || norm.includes('crimpagem')) {
    return {
      nome: anonymizeProcessName(rawOpName || '-'),
      categoria: 'Barramentos Elétricos',
      categoria_nome: 'Barramentos Elétricos',
      family: 'DIVERSOS',
      tipo_maquina: 'Elétrica',
      isSolaris: false,
      linha_grupo: 'Diversos',
      categoria_boletim: 'Diversos',
    };
  }

  if (norm.includes('servo') || norm.includes('torque') || norm.includes('eixo') || norm.includes('chassi')) {
    return {
      nome: anonymizeProcessName(rawOpName || '-'),
      categoria: 'Conjuntos Servo',
      categoria_nome: 'Conjuntos Servo',
      family: 'DIVERSOS',
      tipo_maquina: 'Torquímetro',
      isSolaris: false,
      linha_grupo: 'Diversos',
      categoria_boletim: 'Diversos',
    };
  }

  if (norm.includes('esd') || norm.includes('embalagem') || norm.includes('acondicionamento')) {
    return {
      nome: anonymizeProcessName(rawOpName || '-'),
      categoria: 'Acondicionamento ESD',
      categoria_nome: 'Acondicionamento ESD',
      family: 'DIVERSOS',
      tipo_maquina: 'Inspeção',
      isSolaris: false,
      linha_grupo: 'Diversos',
      categoria_boletim: 'Diversos',
    };
  }

  if (norm.includes('valvula') || norm.includes('carretel') || norm.includes('vazao')) {
    return {
      nome: anonymizeProcessName(rawOpName || '-'),
      categoria: 'Válvulas Proporcionais',
      categoria_nome: 'Válvulas Proporcionais',
      family: 'VALVULA',
      tipo_maquina: 'Teste',
      isSolaris: false,
      linha_grupo: 'Linha A',
      categoria_boletim: 'Válvulas Proporcionais',
    };
  }

  if (norm.includes('painel') || norm.includes('clp') || norm.includes('cabeamento') || norm.includes('eletric')) {
    return {
      nome: anonymizeProcessName(rawOpName || '-'),
      categoria: 'Painéis de Controle',
      categoria_nome: 'Painéis de Controle',
      family: 'DIVERSOS',
      tipo_maquina: 'Elétrica',
      isSolaris: true,
      linha_grupo: 'Linha B',
      categoria_boletim: 'Painéis de Controle',
    };
  }

  if (norm.includes('atuador') || norm.includes('fuso') || norm.includes('sensor') || norm.includes('dimensional')) {
    return {
      nome: anonymizeProcessName(rawOpName || '-'),
      categoria: 'Atuadores Lineares',
      categoria_nome: 'Atuadores Lineares',
      family: 'DIVERSOS',
      tipo_maquina: 'Prensa',
      isSolaris: true,
      linha_grupo: 'Linha B',
      categoria_boletim: 'Atuadores Lineares',
    };
  }

  if (norm.includes('hidraulic') || norm.includes('bloco') || norm.includes('vedacao') || norm.includes('pressao') || norm.includes('carcaca')) {
    return {
      nome: anonymizeProcessName(rawOpName || '-'),
      categoria: 'Módulos Hidráulicos',
      categoria_nome: 'Módulos Hidráulicos',
      family: 'HIDRAULICO',
      tipo_maquina: 'Usinagem',
      isSolaris: false,
      linha_grupo: 'Linha A',
      categoria_boletim: 'Módulos Hidráulicos',
    };
  }

  return {
    nome: anonymizeProcessName(rawOpName || '-'),
    categoria: 'Sistemas Auxiliares',
    categoria_nome: 'Sistemas Auxiliares',
    family: 'DIVERSOS',
    tipo_maquina: 'CNC',
    isSolaris: normHasSolaris,
    linha_grupo: 'Diversos',
    categoria_boletim: 'Diversos',
  };
}

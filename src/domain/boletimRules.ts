import { getOperacaoInfo } from '../lib/operacoesCanonicas';
import type { RawRegistroProducao } from '../types/supervisao';
import type {
  ColaboradoraRelatorio,
  DisplayMode,
  FlatProcessoRow,
  LinhaGrupoFiltro,
  OperacaoChaveResumo,
  PeriodoFiltro,
  ProcessoItem,
  SubcategoriaFiltro,
} from '../types/relatorio';

export const APPROVED_DATES_MIN_ISO = '2026-10-26';

export interface OperacaoChaveConfig {
  id: string;
  label: string;
  badge: string;
  destaque: boolean;
  bgClass: string;
  accentBorder: string;
  badgeClass: string;
  numClass: string;
  match: (p: Pick<ProcessoItem, 'operacao_nome' | 'linha'>) => boolean;
}

const isLinhaBMatch = (p: Pick<ProcessoItem, 'operacao_nome' | 'linha'>) =>
  /linha b|atuador|painel|clp/i.test(p.operacao_nome || '') || /linha b|atuador|painel/i.test(p.linha || '');

export const OPERACOES_CHAVE_CONFIG: OperacaoChaveConfig[] = [
  {
    id: 'calibracao_valvula_proporcional',
    label: 'Calibração de Válvula',
    badge: 'PRINCIPAL',
    destaque: true,
    bgClass:
      'bg-gradient-to-br from-indigo-50 to-indigo-100/60 border-indigo-300/80 text-indigo-950 shadow-xs print:bg-white print:border-neutral-400 print:text-black',
    accentBorder: 'border-l-4 border-l-indigo-600 print:border-l-black',
    badgeClass: 'bg-indigo-600 text-white font-black print:bg-neutral-800',
    numClass: 'text-indigo-950 font-black print:text-black',
    match: (p) => {
      if (isLinhaBMatch(p)) return false;
      const op = String(p.operacao_nome || '').trim().toLowerCase();
      return /calibra.*v[áa]lvula|v[áa]lvula|carretel|vaz[ãa]o/i.test(op);
    },
  },
  {
    id: 'usinagem_bloco_hidraulico',
    label: 'Usinagem do Bloco',
    badge: 'PRINCIPAL',
    destaque: true,
    bgClass:
      'bg-gradient-to-br from-purple-50 to-purple-100/60 border-purple-300/80 text-purple-950 shadow-xs print:bg-white print:border-neutral-400 print:text-black',
    accentBorder: 'border-l-4 border-l-purple-600 print:border-l-black',
    badgeClass: 'bg-purple-600 text-white font-black print:bg-neutral-800',
    numClass: 'text-purple-950 font-black print:text-black',
    match: (p) => {
      if (isLinhaBMatch(p)) return false;
      const op = String(p.operacao_nome || '').trim().toLowerCase();
      return /usinagem.*bloco|montagem.*bloco|bloco/i.test(op);
    },
  },
  {
    id: 'montagem_atuador_linear',
    label: 'Montagem do Atuador',
    badge: 'LINHA B',
    destaque: false,
    bgClass:
      'bg-sky-50/90 border-sky-300/80 text-sky-950 print:bg-white print:border-neutral-300 print:text-black',
    accentBorder: 'border-l-4 border-l-sky-500 print:border-l-neutral-700',
    badgeClass: 'bg-sky-200/80 text-sky-900 font-bold print:bg-neutral-200 print:text-neutral-800',
    numClass: 'text-sky-950 font-black print:text-black',
    match: (p) => {
      const op = String(p.operacao_nome || '').trim().toLowerCase();
      return /atuador|fuso|dimensional/i.test(op);
    },
  },
  {
    id: 'cabeamento_painel_clp',
    label: 'Cabeamento do Painel',
    badge: 'LINHA B',
    destaque: false,
    bgClass:
      'bg-teal-50/90 border-teal-300/80 text-teal-950 print:bg-white print:border-neutral-300 print:text-black',
    accentBorder: 'border-l-4 border-l-teal-500 print:border-l-neutral-700',
    badgeClass: 'bg-teal-200/80 text-teal-900 font-bold print:bg-neutral-200 print:text-neutral-800',
    numClass: 'text-teal-950 font-black print:text-black',
    match: (p) => {
      const op = String(p.operacao_nome || '').trim().toLowerCase();
      return /cabeamento.*painel|montagem.*painel|painel.*clp|teste.*el[ée]trico|isolamento/i.test(op);
    },
  },
  {
    id: 'teste_estanqueidade',
    label: 'Teste de Vedação e Pressão',
    badge: 'ETAPA 5',
    destaque: false,
    bgClass:
      'bg-amber-50/90 border-amber-300/80 text-amber-950 print:bg-white print:border-neutral-300 print:text-black',
    accentBorder: 'border-l-4 border-l-amber-500 print:border-l-neutral-700',
    badgeClass: 'bg-amber-200/80 text-amber-900 font-bold print:bg-neutral-200 print:text-neutral-800',
    numClass: 'text-amber-950 font-black print:text-black',
    match: (p) => {
      const op = String(p.operacao_nome || '').trim().toLowerCase();
      return /veda[çc][ãa]o|estanqueidade|press[ãa]o/i.test(op);
    },
  },
  {
    id: 'torqueamento_servo',
    label: 'Torque do Conjunto',
    badge: 'ETAPA 6',
    destaque: false,
    bgClass:
      'bg-emerald-50/90 border-emerald-300/80 text-emerald-950 print:bg-white print:border-neutral-300 print:text-black',
    accentBorder: 'border-l-4 border-l-emerald-500 print:border-l-neutral-700',
    badgeClass: 'bg-emerald-200/80 text-emerald-900 font-bold print:bg-neutral-200 print:text-neutral-800',
    numClass: 'text-emerald-950 font-black print:text-black',
    match: (p) => {
      const op = String(p.operacao_nome || '').trim().toLowerCase();
      return /torque|conjunto.*servo|ajuste.*servo|servoacionamento/i.test(op);
    },
  },
  {
    id: 'solda_laser_carcaca',
    label: 'Solda e Gravação',
    badge: 'ETAPA 7',
    destaque: false,
    bgClass:
      'bg-rose-50/90 border-rose-300/80 text-rose-950 print:bg-white print:border-neutral-300 print:text-black',
    accentBorder: 'border-l-4 border-l-rose-500 print:border-l-neutral-700',
    badgeClass: 'bg-rose-200/80 text-rose-900 font-bold print:bg-neutral-200 print:text-neutral-800',
    numClass: 'text-rose-950 font-black print:text-black',
    match: (p) => {
      const op = String(p.operacao_nome || '').trim().toLowerCase();
      return /solda|grava[çc][ãa]o/i.test(op);
    },
  },
  {
    id: 'acondicionamento_esd',
    label: 'Embalagem ESD',
    badge: 'ETAPA 8',
    destaque: false,
    bgClass:
      'bg-violet-50/90 border-violet-300/80 text-violet-950 print:bg-white print:border-neutral-300 print:text-black',
    accentBorder: 'border-l-4 border-l-violet-500 print:border-l-neutral-700',
    badgeClass: 'bg-violet-200/80 text-violet-900 font-bold print:bg-neutral-200 print:text-neutral-800',
    numClass: 'text-violet-950 font-black print:text-black',
    match: (p) => {
      const op = String(p.operacao_nome || '').trim().toLowerCase();
      return /esd|embalagem|acondicionamento/i.test(op);
    },
  },
];

export function formatApprovedLabel(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length === 3) {
    const dd = parts[2].padStart(2, '0');
    const mm = parts[1].padStart(2, '0');
    const yy = parts[0].slice(2);
    return `aprovado ${dd}/${mm}/${yy}`;
  }
  return `aprovado ${isoDate}`;
}

export function extractApprovedDatesFromRows(
  rows: Array<{ data?: unknown; aprovado_analise?: unknown }>
): string[] {
  const approvedOnly = rows.filter((d) => {
    const isApp = d.aprovado_analise === true || String(d.aprovado_analise).toLowerCase() === 'true';
    let dt = String(d.data || '').trim();
    if (/^\d{1,2}\/\d{1,2}\/\d{4}/.test(dt)) {
      const parts = dt.split('/');
      dt = `${parts[2].slice(0, 4)}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    } else if (dt.length >= 10) {
      dt = dt.slice(0, 10);
    }
    return isApp && dt >= APPROVED_DATES_MIN_ISO;
  });

  const rawDates = approvedOnly
    .map((d) => {
      const dt = String(d.data || '').trim();
      if (/^\d{1,2}\/\d{1,2}\/\d{4}/.test(dt)) {
        const parts = dt.split('/');
        return `${parts[2].slice(0, 4)}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
      }
      return dt.slice(0, 10);
    })
    .filter(Boolean);

  return Array.from(new Set(rawDates)).sort((a, b) => b.localeCompare(a));
}

export function filterRowsByPeriod(
  rows: RawRegistroProducao[],
  filterPeriodoType: PeriodoFiltro,
  reportDate: string
): RawRegistroProducao[] {
  return rows.filter((row) => {
    if (filterPeriodoType === 'TODOS' || !reportDate) return true;

    let rowDate = '';
    const raw = String(
      row.data ||
        row.data_registro ||
        row.data_producao ||
        row.data_apontamento ||
        row.data_aprovacao ||
        row.created_at ||
        ''
    ).trim();
    if (/^\d{1,2}\/\d{1,2}\/\d{4}/.test(raw)) {
      const parts = raw.split('/');
      rowDate = `${parts[2].slice(0, 4)}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    } else if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
      rowDate = raw.slice(0, 10);
    } else if (raw) {
      try {
        const d = new Date(raw);
        if (!Number.isNaN(d.getTime())) {
          const y = d.getFullYear();
          const m = String(d.getMonth() + 1).padStart(2, '0');
          const day = String(d.getDate()).padStart(2, '0');
          rowDate = `${y}-${m}-${day}`;
        }
      } catch {
        return false;
      }
    }

    if (!rowDate) return false;

    if (filterPeriodoType === 'DATA') {
      return rowDate === reportDate;
    }
    if (filterPeriodoType === 'SEMANA') {
      const d1 = new Date(rowDate).getTime();
      const d2 = new Date(reportDate).getTime();
      const diffDays = Math.abs(d1 - d2) / (1000 * 3600 * 24);
      return diffDays <= 7;
    }
    if (filterPeriodoType === 'MES') {
      return rowDate.slice(0, 7) === reportDate.slice(0, 7);
    }
    return true;
  });
}

export function groupRowsIntoColaboradoras(
  targetRows: RawRegistroProducao[],
  supervisorName: string
): ColaboradoraRelatorio[] {
  if (targetRows.length === 0) return [];

  const map = new Map<string, ColaboradoraRelatorio>();

  targetRows.forEach((row) => {
    const colab = String(row.operadora_nome || row.colaboradora || 'NÃO INFORMADA').toUpperCase().trim();
    if (!map.has(colab)) {
      map.set(colab, {
        nome: colab,
        status: 'HOMOLOGADO',
        processos: [],
        totalConforme: 0,
        totalRetrabalhoProprio: 0,
        totalRetrabalhoTerceiro: 0,
        totalRefugo: 0,
      });
    }

    const current = map.get(colab)!;
    const conforme = Number(row.producao_conforme || row.quantidade || 0);
    const retProprio = Number(row.retrabalho_proprio || 0);
    const retTerc = Number(row.retrabalho_terceiro || 0);
    const ref = Number(row.refugo || 0);

    current.totalConforme += conforme;
    current.totalRetrabalhoProprio += retProprio;
    current.totalRetrabalhoTerceiro += retTerc;
    current.totalRefugo += ref;

    const opName = String(row.operacao_nome || row.operacao || 'Operação Geral').trim();
    const opInfo = getOperacaoInfo(opName);
    const linha = row.linha || opInfo.categoria || 'Produção';
    const isAprovado = row.aprovado_analise === true || String(row.aprovado_analise).toLowerCase() === 'true';

    current.processos.push({
      id: String(row.id || Math.random()),
      operacao_nome: opName,
      linha,
      linha_grupo: opInfo.linha_grupo,
      categoria_boletim: opInfo.categoria_boletim,
      lote: String(row.lote || '-'),
      lado: row.lado || 'Único',
      num_maquina: String(row.num_maquina || '-'),
      tipo_maquina: row.tipo_maquina || 'CNC',
      horario_inicio: (row.horario_inicio || '').slice(0, 5) || '07:00',
      horario_termino: (row.horario_termino || '').slice(0, 5) || '16:00',
      producao_conforme: conforme,
      retrabalho_proprio: retProprio,
      retrabalho_terceiro: retTerc,
      refugo: ref,
      aprovado_por: row.aprovado_por || supervisorName,
      data_registro: (row.data || row.created_at || '').slice(0, 10),
      is_aprovado: isAprovado,
      aprovado_analise: isAprovado,
    });
  });

  return Array.from(map.values());
}

export function applyApprovalMode(
  reportData: ColaboradoraRelatorio[],
  selectedModoAprovacao: string
): ColaboradoraRelatorio[] {
  if (selectedModoAprovacao === 'TEMPO_REAL') {
    return reportData;
  }

  return reportData
    .map((colab) => {
      const approvedProcs = colab.processos.filter(
        (p) => p.aprovado_analise === true || p.is_aprovado === true
      );
      return {
        ...colab,
        status: 'HOMOLOGADO' as const,
        processos: approvedProcs,
        totalConforme: approvedProcs.reduce((acc, p) => acc + (p.producao_conforme || 0), 0),
        totalRetrabalhoProprio: approvedProcs.reduce((acc, p) => acc + (p.retrabalho_proprio || 0), 0),
        totalRetrabalhoTerceiro: approvedProcs.reduce((acc, p) => acc + (p.retrabalho_terceiro || 0), 0),
        totalRefugo: approvedProcs.reduce((acc, p) => acc + (p.refugo || 0), 0),
      };
    })
    .filter((colab) => colab.processos.length > 0);
}

export function filterColaboradorasData(
  baseReportData: ColaboradoraRelatorio[],
  filters: {
    filterPessoa: string;
    filterLinhaGrupo: LinhaGrupoFiltro;
    filterSubcategoria: SubcategoriaFiltro;
    filterOperacao: string;
    filterTipoMaquina: string;
    filterLote: string;
    filterHora: string;
  }
): ColaboradoraRelatorio[] {
  const {
    filterPessoa,
    filterLinhaGrupo,
    filterSubcategoria,
    filterOperacao,
    filterTipoMaquina,
    filterLote,
    filterHora,
  } = filters;

  return baseReportData
    .filter((colab) => (filterPessoa !== 'TODAS' ? colab.nome === filterPessoa : true))
    .map((colab) => {
      const filteredProcs = colab.processos.filter((p) => {
        const pInfo = getOperacaoInfo(p.operacao_nome);
        const lGrupo = p.linha_grupo || pInfo.linha_grupo;
        const cBoletim = p.categoria_boletim || pInfo.categoria_boletim;

        if (filterLinhaGrupo !== 'TODAS' && lGrupo !== filterLinhaGrupo) {
          return false;
        }
        if (filterSubcategoria !== 'TODAS') {
          if (filterSubcategoria === 'Atuadores e Painéis') {
            if (cBoletim !== 'Painéis de Controle' && cBoletim !== 'Atuadores Lineares') return false;
          } else if (cBoletim !== filterSubcategoria) {
            return false;
          }
        }
        if (filterOperacao !== 'TODAS' && p.operacao_nome !== filterOperacao) {
          return false;
        }
        if (filterTipoMaquina !== 'TODOS' && p.tipo_maquina !== filterTipoMaquina) {
          return false;
        }
        if (filterLote !== 'TODOS' && p.lote !== filterLote) {
          return false;
        }
        if (filterHora !== 'TODAS') {
          const startH = (p.horario_inicio || '').slice(0, 2);
          const endH = (p.horario_termino || '').slice(0, 2);
          if (startH !== filterHora && endH !== filterHora) {
            return false;
          }
        }
        return true;
      });

      if (filteredProcs.length === 0) return null;

      return {
        ...colab,
        processos: filteredProcs,
        totalConforme: filteredProcs.reduce((acc, p) => acc + (p.producao_conforme || 0), 0),
        totalRetrabalhoProprio: filteredProcs.reduce((acc, p) => acc + (p.retrabalho_proprio || 0), 0),
        totalRetrabalhoTerceiro: filteredProcs.reduce((acc, p) => acc + (p.retrabalho_terceiro || 0), 0),
        totalRefugo: filteredProcs.reduce((acc, p) => acc + (p.refugo || 0), 0),
      };
    })
    .filter((c): c is ColaboradoraRelatorio => c !== null);
}

export function flattenReportProcessos(
  filteredReportData: ColaboradoraRelatorio[],
  displayMode: DisplayMode,
  supervisorName: string
): FlatProcessoRow[] {
  const list: FlatProcessoRow[] = [];

  if (displayMode === 'apontamento') {
    filteredReportData.forEach((colab, colabIndex) => {
      colab.processos.forEach((proc) => {
        list.push({
          colabNome: colab.nome,
          status: colab.status,
          proc,
          colabIndex,
        });
      });
    });
    return list;
  }

  filteredReportData.forEach((colab, colabIndex) => {
    const opGroups = new Map<string, ProcessoItem[]>();

    colab.processos.forEach((proc) => {
      const key = proc.operacao_nome || 'Operação Geral';
      if (!opGroups.has(key)) {
        opGroups.set(key, []);
      }
      opGroups.get(key)!.push(proc);
    });

    opGroups.forEach((procs, opName) => {
      const totalConforme = procs.reduce((acc, p) => acc + (p.producao_conforme || 0), 0);
      const totalRetProprio = procs.reduce((acc, p) => acc + (p.retrabalho_proprio || 0), 0);
      const totalRetTerc = procs.reduce((acc, p) => acc + (p.retrabalho_terceiro || 0), 0);
      const totalRefugo = procs.reduce((acc, p) => acc + (p.refugo || 0), 0);

      const lotesArr = Array.from(new Set(procs.map((p) => p.lote).filter(Boolean)));
      const lotesStr = lotesArr.length > 0 ? lotesArr.join(', ') : '-';

      const ladosArr = Array.from(new Set(procs.map((p) => p.lado).filter(Boolean)));
      const ladosStr = ladosArr.length > 0 ? ladosArr.join(', ') : 'Único';

      const maqsArr = Array.from(new Set(procs.map((p) => p.num_maquina).filter(Boolean)));
      const maqsStr = maqsArr.length > 0 ? maqsArr.join(', ') : '-';

      const startTimes = procs.map((p) => p.horario_inicio).filter(Boolean).sort();
      const endTimes = procs.map((p) => p.horario_termino).filter(Boolean).sort();
      const hInicio = startTimes[0] || '07:00';
      const hTermino = endTimes[endTimes.length - 1] || '16:00';

      const procSomado: ProcessoItem = {
        id: `somado-${colab.nome}-${opName}`,
        operacao_nome: opName,
        linha: procs[0]?.linha || 'Produção',
        lote: lotesStr,
        lado: ladosStr,
        num_maquina: maqsStr,
        tipo_maquina: procs[0]?.tipo_maquina || 'CNC',
        horario_inicio: hInicio,
        horario_termino: hTermino,
        producao_conforme: totalConforme,
        retrabalho_proprio: totalRetProprio,
        retrabalho_terceiro: totalRetTerc,
        refugo: totalRefugo,
        aprovado_por: procs[0]?.aprovado_por || supervisorName,
        data_registro: procs[0]?.data_registro || '',
      };

      list.push({
        colabNome: colab.nome,
        status: colab.status,
        proc: procSomado,
        colabIndex,
      });
    });
  });

  return list;
}

export function computeOperacoesChaveTotais(filteredReportData: ColaboradoraRelatorio[]): OperacaoChaveResumo[] {
  return OPERACOES_CHAVE_CONFIG.map((alvo) => {
    let totalConforme = 0;
    let totalRetrabalho = 0;
    let totalRefugo = 0;
    const operadorasSet = new Set<string>();

    filteredReportData.forEach((colab) => {
      colab.processos.forEach((p) => {
        if (alvo.match(p)) {
          totalConforme += p.producao_conforme || 0;
          totalRetrabalho += (p.retrabalho_proprio || 0) + (p.retrabalho_terceiro || 0);
          totalRefugo += p.refugo || 0;
          operadorasSet.add(colab.nome);
        }
      });
    });

    return {
      id: alvo.id,
      label: alvo.label,
      badge: alvo.badge,
      destaque: alvo.destaque,
      bgClass: alvo.bgClass,
      accentBorder: alvo.accentBorder,
      badgeClass: alvo.badgeClass,
      numClass: alvo.numClass,
      totalConforme,
      totalRetrabalho,
      totalRefugo,
      totalOperadoras: operadorasSet.size,
    };
  });
}

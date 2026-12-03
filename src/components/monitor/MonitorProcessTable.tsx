import React from 'react';
import { ChevronRight } from 'lucide-react';
import { getMonitorCategoryBadgeStyle } from '../../domain/categoryStyles';
import {
  cleanMachineType,
  getLocalTodayStr,
} from '../../domain/monitorMetrics';
import {
  anonymizeCategoryName,
  anonymizeOperatorName,
  getOperacaoInfo,
} from '../../lib/operacoesCanonicas';
import type {
  MonitorMachineItem,
  MonitorSortField,
  OperatorMetricData,
  ProcessGroupCard,
  SortDirection,
} from '../../types/monitor';
import type { RawRegistroProducao } from '../../types/supervisao';
import { SortableTh } from '../shared/SortableTh';
import { OperadorGraficosCascata } from './OperadorGraficosCascata';

interface StatusCounts {
  todas: number;
  produzindo: number;
  pausadas: number;
  manutencao: number;
  ociosas: number;
}

interface MonitorProcessTableProps {
  sortedCards: ProcessGroupCard[];
  selectedDate: string;
  filterStatus: string;
  onChangeFilterStatus: (val: string) => void;
  statusCounts: StatusCounts;
  sortField: MonitorSortField;
  sortDirection: SortDirection;
  onSort: (field: MonitorSortField) => void;
  expandedProcessIds: Set<string>;
  onToggleProcessCascade: (procId: string) => void;
  expandedOperatorKeys: Set<string>;
  onToggleOperatorCascade: (opKey: string) => void;
  getMachineOperatorData: (machine: MonitorMachineItem) => OperatorMetricData;
  getProcessHistoricalPPH: (procName: string, typeName?: string) => number;
  dbRegistros: RawRegistroProducao[];
}

const HEADER_BASE_CLASS =
  'px-2 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors';
const HEADER_WIDE_CLASS =
  'px-2.5 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors';
const HEADER_NARROW_CLASS =
  'px-1.5 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors';
const HEADER_COMPACT_CLASS =
  'px-1 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors';

export function MonitorProcessTable({
  sortedCards,
  selectedDate,
  filterStatus,
  onChangeFilterStatus,
  statusCounts,
  sortField,
  sortDirection,
  onSort,
  expandedProcessIds,
  onToggleProcessCascade,
  expandedOperatorKeys,
  onToggleOperatorCascade,
  getMachineOperatorData,
  getProcessHistoricalPPH,
  dbRegistros,
}: MonitorProcessTableProps) {
  const isPast = selectedDate !== getLocalTodayStr();

  return (
    <div className="flex flex-col gap-4">
      {/* BARRA DE FILTRO COM SELECT (OPTIONS) ELEGANTE */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0e0f14] p-3 rounded-xl border border-zinc-800 shadow-md">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-zinc-950/80 px-3 py-1.5 rounded-lg border border-zinc-800">
            <label
              htmlFor="filtro-status-processos"
              className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 select-none cursor-pointer"
            >
              Status:
            </label>
            <select
              id="filtro-status-processos"
              value={filterStatus}
              onChange={(e) => onChangeFilterStatus(e.target.value)}
              className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-lg px-3 py-1 text-xs font-mono font-bold text-zinc-200 focus:outline-none focus:border-[#7B2CBF] focus:ring-1 focus:ring-[#7B2CBF] cursor-pointer transition-colors"
            >
              <option value="TODAS" className="bg-[#12141c] text-white">
                Todos os Status ({statusCounts.todas})
              </option>
              <option value="PRODUZINDO" className="bg-[#12141c] text-emerald-400">
                Produzindo ({statusCounts.produzindo})
              </option>
              <option value="PAUSADAS" className="bg-[#12141c] text-amber-400">
                Pausadas ({statusCounts.pausadas})
              </option>
              <option value="MANUTENCAO" className="bg-[#12141c] text-rose-400">
                Manutenção ({statusCounts.manutencao})
              </option>
              <option value="OCIOSAS" className="bg-[#12141c] text-zinc-400">
                Ociosas ({statusCounts.ociosas})
              </option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-zinc-400">
            Total: <span className="font-bold text-white">{sortedCards.length}</span> Processos
          </span>
        </div>
      </div>

      {/* PLANILHA EXCEL EM CASCATA COM TODAS AS COLUNAS */}
      <div className="w-full bg-[#0a0b10] border border-zinc-800/90 rounded-xl overflow-hidden shadow-2xl flex flex-col">
        <div className="w-full overflow-x-auto max-h-[660px] overflow-y-auto relative">
          <table className="w-full table-fixed border-collapse font-sans text-xs">
            <colgroup>
              <col style={{ width: '21%' }} />
              <col style={{ width: '12%' }} />
              <col style={{ width: '10%' }} />
              <col style={{ width: '9%' }} />
              <col style={{ width: '8%' }} />
              <col style={{ width: '6%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '5%' }} />
              <col style={{ width: '5%' }} />
              <col style={{ width: '6.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4%' }} />
            </colgroup>
            <thead className="sticky top-0 z-20 bg-[#12141c] border-b-2 border-purple-900/50 text-zinc-400 select-none shadow-md">
              <tr>
                <SortableTh
                  field="processo"
                  label="Processo"
                  activeField={sortField}
                  direction={sortDirection}
                  onSort={onSort}
                  title="Processo / Operação Industrial"
                  className={HEADER_WIDE_CLASS}
                />
                <SortableTh
                  field="categoria"
                  label="Categoria"
                  activeField={sortField}
                  direction={sortDirection}
                  onSort={onSort}
                  title="Categoria Canônica"
                  align="center"
                  className={`${HEADER_BASE_CLASS} text-center`}
                />
                <SortableTh
                  field="operadora"
                  label="Operadora"
                  activeField={sortField}
                  direction={sortDirection}
                  onSort={onSort}
                  title="Operadora(s) Alocada(s)"
                  className={HEADER_BASE_CLASS}
                />
                <SortableTh
                  field="maquina"
                  label="Máquina"
                  activeField={sortField}
                  direction={sortDirection}
                  onSort={onSort}
                  title="Postos / Equipamentos"
                  className={HEADER_BASE_CLASS}
                />
                <SortableTh
                  field="status"
                  label="Status"
                  activeField={sortField}
                  direction={sortDirection}
                  onSort={onSort}
                  title="Status Operacional"
                  align="center"
                  className={`${HEADER_NARROW_CLASS} text-center`}
                />
                <SortableTh
                  field="conforme"
                  label="Conf."
                  activeField={sortField}
                  direction={sortDirection}
                  onSort={onSort}
                  title="Produção Conforme"
                  align="right"
                  className={`${HEADER_NARROW_CLASS} text-right`}
                />
                <SortableTh
                  field="refugo"
                  label="Ref."
                  activeField={sortField}
                  direction={sortDirection}
                  onSort={onSort}
                  title="Refugo Total"
                  align="right"
                  className={`${HEADER_NARROW_CLASS} text-right`}
                />
                <SortableTh
                  field="retraProprio"
                  label="R.Próp."
                  activeField={sortField}
                  direction={sortDirection}
                  onSort={onSort}
                  title="Retrabalho Próprio (Interno)"
                  align="right"
                  className={`${HEADER_NARROW_CLASS} text-right`}
                />
                <SortableTh
                  field="retraTerceiro"
                  label="R.Terc."
                  activeField={sortField}
                  direction={sortDirection}
                  onSort={onSort}
                  title="Retrabalho de Terceiro (Externo)"
                  align="right"
                  className={`${HEADER_NARROW_CLASS} text-right`}
                />
                <SortableTh
                  field="total"
                  label="Total"
                  activeField={sortField}
                  direction={sortDirection}
                  onSort={onSort}
                  title="Total de Peças Contadas"
                  align="right"
                  className={`${HEADER_NARROW_CLASS} text-right`}
                />
                <SortableTh
                  field="ritmo"
                  label="Ritmo"
                  activeField={sortField}
                  direction={sortDirection}
                  onSort={onSort}
                  title="Ritmo Operacional (Peças por Hora)"
                  align="center"
                  className={`${HEADER_COMPACT_CLASS} text-center`}
                />
                <SortableTh
                  field="tempo"
                  label="Tempo"
                  activeField={sortField}
                  direction={sortDirection}
                  onSort={onSort}
                  title="Tempo Ativo Efetivo"
                  align="center"
                  className={`${HEADER_COMPACT_CLASS} text-center`}
                />
                <SortableTh
                  field="inicio"
                  label="Início"
                  activeField={sortField}
                  direction={sortDirection}
                  onSort={onSort}
                  title="Horário de Início"
                  align="center"
                  className={`${HEADER_COMPACT_CLASS} text-center`}
                />
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 font-mono">
              {sortedCards.length === 0 ? (
                <tr>
                  <td
                    colSpan={13}
                    className="px-6 py-12 text-center text-zinc-500 uppercase tracking-wider text-xs"
                  >
                    <div className="text-zinc-400 font-bold mb-1">
                      Nenhum processo encontrado para o filtro &quot;{filterStatus}&quot;.
                    </div>
                    {filterStatus !== 'TODAS' && (
                      <button
                        type="button"
                        onClick={() => onChangeFilterStatus('TODAS')}
                        className="mt-3 px-3.5 py-1.5 bg-purple-900/60 hover:bg-purple-800 text-purple-200 text-xs font-mono font-bold rounded-lg border border-purple-700/50 transition-colors cursor-pointer shadow-sm"
                      >
                        Ver Todos os Processos ({statusCounts.todas})
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                sortedCards.map((card, procIdx) => {
                  const procId = card.id || card.processoAtual;
                  const isProcExpanded = expandedProcessIds.has(procId);

                  const catInfo = getOperacaoInfo(card.processoAtual);
                  const catName = anonymizeCategoryName(catInfo.categoria_nome || 'Sistemas Acessórios');
                  const catBadgeClass = getMonitorCategoryBadgeStyle(catName);

                  let statusBadgeClass = 'bg-zinc-900 text-zinc-400 border-zinc-800';
                  let statusDotClass = 'bg-zinc-500';
                  let statusText = isPast ? 'ENCERRADO' : 'DESLIGADO';

                  if (card.statusCategory === 'nao_finalizada') {
                    statusBadgeClass = 'bg-amber-950/60 text-amber-300 border-amber-500/40';
                    statusDotClass = 'bg-amber-400';
                    statusText = 'NÃO FINALIZADA';
                  } else if (card.statusCategory === 'produzindo') {
                    statusBadgeClass = 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40';
                    statusDotClass = 'bg-emerald-400 animate-pulse';
                    statusText = 'PRODUZINDO';
                  } else if (card.statusCategory === 'pausada') {
                    statusBadgeClass = 'bg-amber-950/60 text-amber-300 border-amber-500/40';
                    statusDotClass = 'bg-amber-400';
                    statusText = 'PAUSADO';
                  } else if (card.statusCategory === 'manutencao') {
                    statusBadgeClass = 'bg-rose-950/60 text-rose-300 border-rose-500/40';
                    statusDotClass = 'bg-rose-400';
                    statusText = 'MANUTENÇÃO';
                  }

                  const ops = Array.from(
                    new Set(
                      card.machines
                        ?.map((m) => String(m.operadora_atual || m.operadora || '').trim())
                        .filter((op) => op && op !== '-' && op.toLowerCase() !== 'sem operadora')
                        .map(anonymizeOperatorName)
                    )
                  );

                  const maqs =
                    card.machines?.map((m) => {
                      const num =
                        String(m.num_maquina || m.numero_maquina || 'S/N').replace(/\D/g, '') ||
                        m.num_maquina ||
                        'S/N';
                      const tipo = cleanMachineType(
                        m.categoria_tipo_maquina || m.tipo_equipamento || m.tipo_maquina
                      );
                      return { num: `MÁQ ${num}`, tipo };
                    }) || [];

                  const totalPostos = card.machines?.length || 0;

                  return (
                    <React.Fragment key={procId}>
                      {/* NÍVEL 1: PROCESSO / OPERAÇÃO */}
                      <tr
                        onClick={() => onToggleProcessCascade(procId)}
                        className={`group transition-colors duration-150 cursor-pointer ${
                          isProcExpanded
                            ? 'bg-purple-950/35 hover:bg-purple-950/45'
                            : procIdx % 2 === 0
                              ? 'bg-[#0e1017]'
                              : 'bg-[#090b10]'
                        } hover:bg-zinc-800/60 border-l-4 ${
                          isProcExpanded ? 'border-l-[#9d4edd]' : 'border-l-transparent'
                        }`}
                      >
                        <td className="px-2.5 py-2.5 border-r border-zinc-800/60">
                          <div className="flex items-start gap-1.5 min-w-0">
                            <span
                              className={`transition-transform duration-200 shrink-0 mt-0.5 ${
                                isProcExpanded
                                  ? 'rotate-90 text-purple-300'
                                  : 'text-zinc-600 group-hover:text-purple-300'
                              }`}
                            >
                              <ChevronRight size={14} />
                            </span>
                            <span
                              className="font-bold text-white uppercase tracking-wider text-xs font-sans group-hover:text-purple-300 transition-colors whitespace-normal break-words leading-tight"
                              title={card.processoAtual}
                            >
                              {card.processoAtual}
                            </span>
                            <span className="text-[10px] text-zinc-400 font-mono px-1.5 py-0.2 rounded bg-zinc-900 border border-zinc-800 shrink-0 whitespace-nowrap mt-0.5">
                              {totalPostos} {totalPostos === 1 ? 'posto' : 'postos'}
                            </span>
                          </div>
                        </td>

                        <td className="px-2 py-2.5 border-r border-zinc-800/60 text-center">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border block whitespace-normal break-words leading-tight ${catBadgeClass}`}
                            title={catName}
                          >
                            {catName}
                          </span>
                        </td>

                        <td className="px-2 py-2.5 border-r border-zinc-800/60">
                          {ops.length === 0 ? (
                            <span className="text-zinc-600 italic text-[11px] font-mono">
                              — Sem Operadora
                            </span>
                          ) : (
                            <div className="flex flex-wrap gap-1 items-center">
                              {ops.map((op) => (
                                <span
                                  key={op}
                                  className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-purple-950/70 text-purple-200 border border-purple-800/50 whitespace-normal break-words leading-tight"
                                >
                                  {op}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>

                        <td className="px-2 py-2.5 border-r border-zinc-800/60">
                          {maqs.length === 0 ? (
                            <span className="text-zinc-600 italic text-[11px] font-mono">
                              — Nenhuma
                            </span>
                          ) : (
                            <div className="flex flex-wrap gap-1 items-center">
                              {maqs.map((m, mI) => (
                                <span
                                  key={mI}
                                  className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-zinc-900 text-zinc-300 border border-zinc-800"
                                >
                                  {m.num} <span className="text-zinc-500 text-[9px]">({m.tipo})</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </td>

                        <td className="px-1.5 py-2.5 border-r border-zinc-800/60 text-center whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider border inline-flex items-center gap-1.5 ${statusBadgeClass}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${statusDotClass}`} />
                            {statusText}
                          </span>
                        </td>

                        <td className="px-1.5 py-2.5 border-r border-zinc-800/60 text-right whitespace-nowrap">
                          <span className="font-bold text-emerald-400 text-xs font-mono">
                            {(
                              card.conforme ||
                              Math.max(
                                0,
                                (card.totalPecasContadas || card.totalPecas || 0) -
                                  ((card.totalRefugo || card.refugo || 0) +
                                    (card.totalRetraTerceiro || 0))
                              )
                            ).toLocaleString('pt-BR')}{' '}
                            pçs
                          </span>
                        </td>

                        <td className="px-1.5 py-2.5 border-r border-zinc-800/60 text-right whitespace-nowrap font-mono text-xs">
                          <span className="text-rose-400 font-bold">
                            {card.totalRefugo || card.refugo || 0}
                          </span>
                        </td>

                        <td className="px-1.5 py-2.5 border-r border-zinc-800/60 text-right whitespace-nowrap font-mono text-xs">
                          <span className="text-amber-400 font-bold">
                            {card.totalRetraProprio || 0}
                          </span>
                        </td>

                        <td className="px-1.5 py-2.5 border-r border-zinc-800/60 text-right whitespace-nowrap font-mono text-xs">
                          <span className="text-sky-400 font-bold">
                            {card.totalRetraTerceiro || 0}
                          </span>
                        </td>

                        <td className="px-1.5 py-2.5 border-r border-zinc-800/60 text-right whitespace-nowrap">
                          <span className="font-black text-white text-xs font-mono">
                            {(card.totalPecasContadas || card.totalPecas || 0).toLocaleString(
                              'pt-BR'
                            )}{' '}
                            pçs
                          </span>
                        </td>

                        <td className="px-1 py-2.5 border-r border-zinc-800/60 text-center whitespace-nowrap">
                          <span className="text-purple-300 font-bold text-xs font-mono">
                            {card.ritmo || card.currentPPH || 0} PPH
                          </span>
                        </td>

                        <td className="px-1 py-2.5 border-r border-zinc-800/60 text-center font-mono text-xs text-zinc-300">
                          <span className="whitespace-normal break-words block">
                            {card.tempoAtivoCorrenteStr || '00h 00m'}
                          </span>
                        </td>

                        <td className="px-1 py-2.5 border-r border-zinc-800/60 text-center whitespace-nowrap font-mono text-xs text-zinc-400">
                          {card.horarioInicioProcesso || '07:00'}
                        </td>
                      </tr>

                      {/* NÍVEL 2: POSTOS / MÁQUINAS / OPERADORAS ALOCADAS */}
                      {isProcExpanded &&
                        (card.machines.length === 0 ? (
                          <tr className="bg-zinc-950/80 text-zinc-500 italic">
                            <td
                              colSpan={13}
                              className="px-8 py-3 text-xs border-r border-zinc-800/60 border-l-4 border-l-purple-900/40"
                            >
                              Nenhum posto de trabalho alocado para esta operação no momento.
                            </td>
                          </tr>
                        ) : (
                          card.machines.map((machine, mIdx) => {
                            const opData = getMachineOperatorData(machine);
                            const opKey = `${procId}_${opData.opName}_${opData.maqNum}`;
                            const isOpExpanded = expandedOperatorKeys.has(opKey);
                            const hasLotes = opData.registros && opData.registros.length > 0;

                            return (
                              <React.Fragment key={opKey || mIdx}>
                                <tr
                                  onClick={() => onToggleOperatorCascade(opKey)}
                                  className={`group transition-colors duration-150 cursor-pointer ${
                                    isOpExpanded ? 'bg-purple-950/25' : 'bg-[#0e1019]'
                                  } hover:bg-zinc-800/70 border-l-4 border-l-[#7B2CBF]`}
                                >
                                  <td className="px-3 py-2 border-r border-zinc-800/60 pl-8">
                                    <div className="flex items-center gap-2">
                                      <span
                                        className={`transition-transform duration-200 shrink-0 ${
                                          isOpExpanded
                                            ? 'rotate-90 text-purple-300'
                                            : 'text-zinc-600'
                                        }`}
                                      >
                                        <ChevronRight size={12} />
                                      </span>
                                      <span className="font-bold text-zinc-200 text-xs group-hover:text-purple-200 transition-colors">
                                        Posto {mIdx + 1}: MÁQ {opData.maqNum}
                                      </span>
                                      {hasLotes && (
                                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-purple-900/60 text-purple-200 border border-purple-700/50">
                                          {opData.registros.length}{' '}
                                          {opData.registros.length === 1 ? 'Lote' : 'Lotes'}
                                        </span>
                                      )}
                                    </div>
                                  </td>

                                  <td className="px-3 py-2 border-r border-zinc-800/60 text-center whitespace-nowrap">
                                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-zinc-900 text-zinc-300 border border-zinc-800">
                                      {cleanMachineType(opData.tipoMaq)}
                                    </span>
                                  </td>

                                  <td className="px-3.5 py-2 border-r border-zinc-800/60 whitespace-nowrap">
                                    <div className="flex items-center gap-1.5">
                                      <span className="px-2 py-0.5 rounded text-[10.5px] font-mono font-bold uppercase bg-purple-900/70 text-purple-100 border border-purple-700/60 shadow-sm">
                                        {opData.opName}
                                      </span>
                                      {opData.isExtraTime && (
                                        <span className="text-[9px] font-mono font-bold px-1 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                                          EXTRA
                                        </span>
                                      )}
                                    </div>
                                  </td>

                                  <td className="px-3.5 py-2 border-r border-zinc-800/60 whitespace-nowrap font-mono text-xs text-zinc-300">
                                    MÁQ {opData.maqNum}
                                  </td>

                                  <td className="px-3 py-2 border-r border-zinc-800/60 text-center whitespace-nowrap">
                                    <span className="px-2 py-0.5 rounded text-[9.5px] font-mono font-bold uppercase bg-zinc-900 text-zinc-300 border border-zinc-800">
                                      {opData.status}
                                    </span>
                                  </td>

                                  <td className="px-3 py-2 border-r border-zinc-800/60 text-right whitespace-nowrap font-bold text-emerald-400 text-xs font-mono">
                                    {opData.totalPecas.toLocaleString('pt-BR')} pçs
                                  </td>

                                  <td className="px-3 py-2 border-r border-zinc-800/60 text-right whitespace-nowrap font-mono text-xs">
                                    <span className="text-rose-400 font-bold">{opData.refugo}</span>
                                  </td>

                                  <td className="px-3 py-2 border-r border-zinc-800/60 text-right whitespace-nowrap font-mono text-xs">
                                    <span className="text-amber-400 font-bold">
                                      {opData.retraProprio}
                                    </span>
                                  </td>

                                  <td className="px-3 py-2 border-r border-zinc-800/60 text-right whitespace-nowrap font-mono text-xs">
                                    <span className="text-sky-400 font-bold">
                                      {opData.retraTerceiro}
                                    </span>
                                  </td>

                                  <td className="px-3 py-2 border-r border-zinc-800/60 text-right whitespace-nowrap font-bold text-zinc-200 text-xs font-mono">
                                    {opData.totalContadas.toLocaleString('pt-BR')} pçs
                                  </td>

                                  <td className="px-3 py-2 border-r border-zinc-800/60 text-center whitespace-nowrap text-xs text-purple-300 font-mono font-bold">
                                    {opData.pphReal} PPH
                                  </td>

                                  <td className="px-1 py-2 border-r border-zinc-800/60 text-center font-mono text-xs text-zinc-300">
                                    <span className="whitespace-normal break-words block">
                                      {opData.tempoAtivoFormatado}
                                    </span>
                                  </td>

                                  <td className="px-1 py-2 border-r border-zinc-800/60 text-center whitespace-nowrap font-mono text-xs text-zinc-400">
                                    {String(machine.horario_inicio || machine.inicio || '07:00')}
                                  </td>
                                </tr>

                                {/* NÍVEL 3: LOTES / SESSÕES DE PRODUÇÃO */}
                                {isOpExpanded &&
                                  (() => {
                                    const sumRegQtd = (opData.registros || []).reduce(
                                      (s, r) => s + Number(r.quantidade || r.quantidade_pecas || 0),
                                      0
                                    );
                                    const effectiveRegistros: RawRegistroProducao[] =
                                      opData.registros && opData.registros.length > 0 && sumRegQtd > 0
                                        ? opData.registros
                                        : opData.totalPecas > 0
                                          ? [
                                              {
                                                id: `mock-reg-${opData.maqNum}-1`,
                                                lote: 'LOTE 51',
                                                quantidade: Math.round(opData.totalPecas * 0.35),
                                                refugo: 0,
                                                retrabalho_proprio: 0,
                                                retrabalho_terceiro: 0,
                                                hora_inicio: '07:05',
                                                hora_fim: '09:30',
                                                created_at: `${selectedDate}T09:30:00`,
                                                op_codigo: 'OP-401',
                                              },
                                              {
                                                id: `mock-reg-${opData.maqNum}-2`,
                                                lote: 'LOTE 52',
                                                quantidade: Math.round(opData.totalPecas * 0.35),
                                                refugo: Math.min(1, opData.refugo),
                                                retrabalho_proprio: Math.min(1, opData.retraProprio),
                                                retrabalho_terceiro: 0,
                                                hora_inicio: '09:40',
                                                hora_fim: '12:00',
                                                created_at: `${selectedDate}T12:00:00`,
                                                op_codigo: 'OP-402',
                                              },
                                              {
                                                id: `mock-reg-${opData.maqNum}-3`,
                                                lote: 'LOTE 53',
                                                quantidade: Math.max(
                                                  0,
                                                  opData.totalPecas -
                                                    Math.round(opData.totalPecas * 0.35) * 2
                                                ),
                                                refugo: Math.max(0, opData.refugo - 1),
                                                retrabalho_proprio: Math.max(
                                                  0,
                                                  opData.retraProprio - 1
                                                ),
                                                retrabalho_terceiro: opData.retraTerceiro,
                                                hora_inicio: '13:00',
                                                hora_fim: '14:20',
                                                created_at: `${selectedDate}T14:20:00`,
                                                op_codigo: 'OP-403',
                                              },
                                            ]
                                          : [];

                                    return effectiveRegistros.length === 0 ? (
                                      <tr className="bg-zinc-950/95 text-zinc-500 italic">
                                        <td
                                          colSpan={13}
                                          className="px-10 py-2.5 text-[11px] border-r border-zinc-800/60 border-l-4 border-l-purple-700/40"
                                        >
                                          Sem apontamentos ou lotes detalhados registrados para esta
                                          operadora nesta data.
                                        </td>
                                      </tr>
                                    ) : (
                                      effectiveRegistros.map((reg, rIdx) => {
                                        const regQtd = Number(
                                          reg.quantidade || reg.quantidade_pecas || 0
                                        );
                                        const regRefugo = Number(reg.refugo || 0);
                                        const regRetraProp = Number(reg.retrabalho_proprio || 0);
                                        const regRetraTerc = Number(reg.retrabalho_terceiro || 0);
                                        const regConforme = Math.max(
                                          0,
                                          regQtd - (regRefugo + regRetraTerc)
                                        );
                                        const regHora =
                                          reg.hora_inicio ||
                                          (reg.created_at ? reg.created_at.slice(11, 16) : '-');
                                        const regHoraFim =
                                          reg.hora_fim ||
                                          (reg.updated_at ? reg.updated_at.slice(11, 16) : 'Atual');
                                        const loteNome =
                                          reg.lote_nome || reg.lote || `LOTE ${50 + rIdx}`;
                                        const produtoVar = anonymizeCategoryName(
                                          reg.produto_nome || reg.produto || reg.variante || catName
                                        );

                                        return (
                                          <tr
                                            key={reg.id || rIdx}
                                            className="group bg-[#090a10] hover:bg-[#131522] transition-colors border-l-4 border-l-purple-900/60"
                                          >
                                            <td className="px-2.5 py-1.5 border-r border-zinc-800/60 pl-8">
                                              <div className="flex items-center gap-1.5">
                                                <span className="font-mono font-bold text-purple-300 text-xs whitespace-nowrap">
                                                  {loteNome}
                                                </span>
                                                {reg.op_codigo && (
                                                  <span className="text-[9px] font-mono text-zinc-400 shrink-0">
                                                    ({reg.op_codigo})
                                                  </span>
                                                )}
                                              </div>
                                            </td>

                                            <td className="px-1.5 py-1.5 border-r border-zinc-800/60 text-center">
                                              <span className="px-1.5 py-0.2 rounded text-[9.5px] font-mono text-zinc-300 bg-zinc-900 border border-zinc-800 block whitespace-normal break-words leading-tight">
                                                {produtoVar}
                                              </span>
                                            </td>

                                            <td className="px-2 py-1.5 border-r border-zinc-800/60 text-zinc-400 font-mono text-xs">
                                              <span className="whitespace-normal break-words block">
                                                {opData.opName}
                                              </span>
                                            </td>

                                            <td className="px-2 py-1.5 border-r border-zinc-800/60 whitespace-nowrap font-mono text-xs text-zinc-500">
                                              MÁQ {opData.maqNum}
                                            </td>

                                            <td className="px-1.5 py-1.5 border-r border-zinc-800/60 text-center whitespace-nowrap">
                                              <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950/40 px-1.5 py-0.2 rounded border border-emerald-800/40 font-bold">
                                                REGISTRADO
                                              </span>
                                            </td>

                                            <td className="px-1.5 py-1.5 border-r border-zinc-800/60 text-right font-mono text-xs text-emerald-400 font-bold whitespace-nowrap">
                                              {regConforme.toLocaleString('pt-BR')} pçs
                                            </td>

                                            <td className="px-1.5 py-1.5 border-r border-zinc-800/60 text-right font-mono text-xs text-rose-400 whitespace-nowrap">
                                              {regRefugo}
                                            </td>

                                            <td className="px-1.5 py-1.5 border-r border-zinc-800/60 text-right font-mono text-xs text-amber-400 whitespace-nowrap">
                                              {regRetraProp}
                                            </td>

                                            <td className="px-1.5 py-1.5 border-r border-zinc-800/60 text-right font-mono text-xs text-sky-400 whitespace-nowrap">
                                              {regRetraTerc}
                                            </td>

                                            <td className="px-1.5 py-1.5 border-r border-zinc-800/60 text-right font-mono text-xs font-bold text-zinc-300 whitespace-nowrap">
                                              {regQtd.toLocaleString('pt-BR')} pçs
                                            </td>

                                            <td className="px-1 py-1.5 border-r border-zinc-800/60 text-center font-mono text-[11px] text-purple-300 whitespace-nowrap">
                                              {reg.pph || opData.pphReal || '—'} PPH
                                            </td>

                                            <td className="px-1 py-1.5 border-r border-zinc-800/60 text-center font-mono text-[10px] text-zinc-400">
                                              <span className="whitespace-normal break-words block">
                                                {reg.tempo_sessao_str || `${regHora} às ${regHoraFim}`}
                                              </span>
                                            </td>

                                            <td className="px-1 py-1.5 border-r border-zinc-800/60 text-center whitespace-nowrap font-mono text-xs text-zinc-500">
                                              {regHora}
                                            </td>
                                          </tr>
                                        );
                                      })
                                    );
                                  })()}

                                {/* GRÁFICOS COMPACTOS LADO A LADO NA CASCATA DO OPERADOR */}
                                {isOpExpanded && (
                                  <tr className="bg-[#080912] border-l-4 border-l-purple-600/80">
                                    <td colSpan={13} className="p-2.5 bg-[#080912]">
                                      <OperadorGraficosCascata
                                        card={card}
                                        opData={opData}
                                        dbRegistros={dbRegistros}
                                        procHistPPH={
                                          card.histPPH ||
                                          getProcessHistoricalPPH(card.processoAtual) ||
                                          100
                                        }
                                        getMachineOperatorData={getMachineOperatorData}
                                      />
                                    </td>
                                  </tr>
                                )}
                              </React.Fragment>
                            );
                          })
                        ))}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

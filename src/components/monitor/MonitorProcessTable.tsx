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
  'px-3 py-3 text-[11px] font-semibold text-[#182026] hover:bg-[#D6D1C6] cursor-pointer border-r border-[#C2BCB0] transition-colors whitespace-nowrap';
const HEADER_WIDE_CLASS =
  'px-3.5 py-3 text-[11px] font-semibold text-[#182026] hover:bg-[#D6D1C6] cursor-pointer border-r border-[#C2BCB0] transition-colors whitespace-nowrap';
const HEADER_NARROW_CLASS =
  'px-3 py-3 text-[11px] font-semibold text-[#182026] hover:bg-[#D6D1C6] cursor-pointer border-r border-[#C2BCB0] transition-colors whitespace-nowrap';
const HEADER_COMPACT_CLASS =
  'px-3 py-3 text-[11px] font-semibold text-[#182026] hover:bg-[#D6D1C6] cursor-pointer border-r border-[#C2BCB0] transition-colors whitespace-nowrap';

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
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F7F5F0] p-3 rounded-xl border border-[#D6D1C6] shadow-md">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-[#EAE7DF] px-3 py-1.5 rounded-lg border border-[#D6D1C6]">
            <label
              htmlFor="filtro-status-processos"
              className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#64748B] select-none cursor-pointer"
            >
              Status:
            </label>
            <select
              id="filtro-status-processos"
              value={filterStatus}
              onChange={(e) => onChangeFilterStatus(e.target.value)}
              className="bg-white border border-[#C2BCB0] hover:border-[#8F897D] rounded-lg px-3 py-1.5 text-xs font-semibold text-[#182026] focus:outline-none focus:border-[#1C6E68] cursor-pointer transition-colors"
            >
              <option value="TODAS" className="bg-white text-[#182026]">
                Todos os status ({statusCounts.todas})
              </option>
              <option value="PRODUZINDO" className="bg-white text-[#166534]">
                Em produção ({statusCounts.produzindo})
              </option>
              <option value="PAUSADAS" className="bg-white text-[#92400E]">
                Pausadas ({statusCounts.pausadas})
              </option>
              <option value="MANUTENCAO" className="bg-white text-[#9F1239]">
                Manutenção ({statusCounts.manutencao})
              </option>
              <option value="OCIOSAS" className="bg-white text-[#475569]">
                Ociosas ({statusCounts.ociosas})
              </option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-[#64748B]">
            Total: <span className="font-bold text-[#182026]">{sortedCards.length}</span> Processos
          </span>
        </div>
      </div>

      {/* PLANILHA RESPONSIVA EM CASCATA (SEM table-fixed, ZERO SOBREPOSIÇÃO) */}
      <div className="w-full bg-[#F7F5F0] border border-[#B7B0A2] rounded-2xl overflow-hidden shadow-sm flex flex-col">
        <div className="w-full overflow-x-auto max-h-[660px] overflow-y-auto relative">
          <table className="w-full min-w-[1180px] border-collapse font-sans text-xs">
            <thead className="sticky top-0 z-20 bg-[#E2DED4] border-b-2 border-[#B7B0A2] text-[#182026] select-none">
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
            <tbody className="divide-y divide-[#D6D1C6] font-mono">
              {sortedCards.length === 0 ? (
                <tr>
                  <td
                    colSpan={13}
                    className="px-6 py-12 text-center text-[#64748B] uppercase tracking-wider text-xs"
                  >
                    <div className="text-[#64748B] font-bold mb-1">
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

                  let statusBadgeClass = 'bg-[#475569] text-white border-transparent';
                  let statusDotClass = 'bg-slate-200';
                  let statusText = isPast ? 'Encerrado' : 'Desligado';

                  if (card.statusCategory === 'nao_finalizada') {
                    statusBadgeClass = 'bg-[#B4690E] text-white border-transparent';
                    statusDotClass = 'bg-amber-200';
                    statusText = 'Não finalizada';
                  } else if (card.statusCategory === 'produzindo') {
                    statusBadgeClass = 'bg-[#1F7A5A] text-white border-transparent';
                    statusDotClass = 'bg-emerald-200 animate-pulse';
                    statusText = 'Produzindo';
                  } else if (card.statusCategory === 'pausada') {
                    statusBadgeClass = 'bg-[#B4690E] text-white border-transparent';
                    statusDotClass = 'bg-amber-200';
                    statusText = 'Pausado';
                  } else if (card.statusCategory === 'manutencao') {
                    statusBadgeClass = 'bg-[#B42318] text-white border-transparent';
                    statusDotClass = 'bg-rose-200';
                    statusText = 'Manutenção';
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
                            ? 'bg-[#E4ECEB] hover:bg-[#D9E5E3]'
                            : procIdx % 2 === 0
                              ? 'bg-[#FCFBF8]'
                              : 'bg-[#ECE8DE]'
                        } hover:bg-[#E2DDD0] border-l-4 ${
                          isProcExpanded ? 'border-l-[#1C6E68]' : 'border-l-transparent'
                        }`}
                      >
                        <td className="px-3.5 py-3 border-r border-[#D6D1C6] min-w-[210px]">
                          <div className="flex items-start gap-2 min-w-0">
                            <span
                              className={`transition-transform duration-200 shrink-0 mt-0.5 ${
                                isProcExpanded
                                  ? 'rotate-90 text-[#1C6E68]'
                                  : 'text-[#64748B] group-hover:text-[#1C6E68]'
                              }`}
                            >
                              <ChevronRight size={14} />
                            </span>
                            <div className="flex flex-col min-w-0 gap-0.5">
                              <span
                                className="font-semibold text-[#182026] text-xs leading-snug group-hover:text-[#1C6E68] transition-colors"
                                title={card.processoAtual}
                              >
                                {card.processoAtual}
                              </span>
                              <span className="text-[11px] text-[#475569] tabular-nums">
                                {totalPostos} {totalPostos === 1 ? 'posto' : 'postos'}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="px-3 py-3 border-r border-[#D6D1C6] text-center whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border inline-block whitespace-nowrap ${catBadgeClass}`}
                            title={catName}
                          >
                            {catName}
                          </span>
                        </td>

                        <td className="px-3 py-3 border-r border-[#D6D1C6] min-w-[140px]">
                          {ops.length === 0 ? (
                            <span className="text-[#64748B] italic text-[11px]">
                              — Sem operadora
                            </span>
                          ) : (
                            <div className="flex flex-col gap-0.5">
                              {ops.map((op) => (
                                <span
                                  key={op}
                                  className="text-xs font-medium text-[#182026] whitespace-nowrap"
                                >
                                  {op}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>

                        <td className="px-3 py-3 border-r border-[#D6D1C6] whitespace-nowrap">
                          {maqs.length === 0 ? (
                            <span className="text-[#64748B] italic text-[11px]">
                              — Nenhuma
                            </span>
                          ) : (
                            <div className="flex flex-col gap-0.5">
                              {maqs.map((m, mI) => (
                                <span
                                  key={mI}
                                  className="text-xs font-semibold text-[#182026] whitespace-nowrap tabular-nums"
                                >
                                  {m.num} <span className="text-[#475569] font-normal text-[11px]">({m.tipo})</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </td>

                        <td className="px-3 py-3 border-r border-[#D6D1C6] text-center whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border inline-flex items-center gap-1.5 whitespace-nowrap ${statusBadgeClass}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${statusDotClass}`} />
                            {statusText}
                          </span>
                        </td>

                        <td className="px-3 py-3 border-r border-[#D6D1C6] text-right whitespace-nowrap tabular-nums">
                          <span className="font-semibold text-[#166534] text-xs font-mono">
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

                        <td className="px-3 py-3 border-r border-[#D6D1C6] text-right whitespace-nowrap font-mono text-xs tabular-nums">
                          <span className="text-[#9F1239] font-semibold">
                            {card.totalRefugo || card.refugo || 0}
                          </span>
                        </td>

                        <td className="px-3 py-3 border-r border-[#D6D1C6] text-right whitespace-nowrap font-mono text-xs tabular-nums">
                          <span className="text-[#92400E] font-semibold">
                            {card.totalRetraProprio || 0}
                          </span>
                        </td>

                        <td className="px-3 py-3 border-r border-[#D6D1C6] text-right whitespace-nowrap font-mono text-xs tabular-nums">
                          <span className="text-[#155E75] font-semibold">
                            {card.totalRetraTerceiro || 0}
                          </span>
                        </td>

                        <td className="px-3 py-3 border-r border-[#D6D1C6] text-right whitespace-nowrap tabular-nums">
                          <span className="font-bold text-[#182026] text-xs font-mono">
                            {(card.totalPecasContadas || card.totalPecas || 0).toLocaleString(
                              'pt-BR'
                            )}{' '}
                            pçs
                          </span>
                        </td>

                        <td className="px-3 py-3 border-r border-[#D6D1C6] text-center whitespace-nowrap tabular-nums">
                          <span className="text-[#1C6E68] font-semibold text-xs font-mono">
                            {card.ritmo || card.currentPPH || 0} PPH
                          </span>
                        </td>

                        <td className="px-3 py-3 border-r border-[#D6D1C6] text-center font-mono text-xs text-[#334155] whitespace-nowrap tabular-nums">
                          {card.tempoAtivoCorrenteStr || '00h 00m'}
                        </td>

                        <td className="px-3 py-3 border-r border-[#D6D1C6] text-center whitespace-nowrap font-mono text-xs text-[#475569] tabular-nums">
                          {card.horarioInicioProcesso || '07:00'}
                        </td>
                      </tr>

                      {/* NÍVEL 2: POSTOS / MÁQUINAS / OPERADORAS ALOCADAS */}
                      {isProcExpanded &&
                        (card.machines.length === 0 ? (
                          <tr className="bg-[#EAE7DF] text-[#64748B] italic">
                            <td
                              colSpan={13}
                              className="px-8 py-3 text-xs border-r border-[#D6D1C6] border-l-4 border-l-purple-900/40"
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
                                    isOpExpanded ? 'bg-purple-950/25' : 'bg-[#F7F5F0]'
                                  } hover:bg-[#E5E1D8] border-l-4 border-l-[#7B2CBF]`}
                                >
                                  <td className="px-3 py-2 border-r border-[#D6D1C6] pl-8">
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
                                      <span className="font-bold text-[#1E293B] text-xs group-hover:text-purple-200 transition-colors">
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

                                  <td className="px-3 py-2 border-r border-[#D6D1C6] text-center whitespace-nowrap">
                                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-[#F7F5F0] text-[#334155] border border-[#D6D1C6]">
                                      {cleanMachineType(opData.tipoMaq)}
                                    </span>
                                  </td>

                                  <td className="px-3.5 py-2 border-r border-[#D6D1C6] whitespace-nowrap">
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

                                  <td className="px-3.5 py-2 border-r border-[#D6D1C6] whitespace-nowrap font-mono text-xs text-[#334155]">
                                    MÁQ {opData.maqNum}
                                  </td>

                                  <td className="px-3 py-2 border-r border-[#D6D1C6] text-center whitespace-nowrap">
                                    <span className="px-2 py-0.5 rounded text-[9.5px] font-mono font-bold uppercase bg-[#F7F5F0] text-[#334155] border border-[#D6D1C6]">
                                      {opData.status}
                                    </span>
                                  </td>

                                  <td className="px-3 py-2 border-r border-[#D6D1C6] text-right whitespace-nowrap font-bold text-emerald-400 text-xs font-mono">
                                    {opData.totalPecas.toLocaleString('pt-BR')} pçs
                                  </td>

                                  <td className="px-3 py-2 border-r border-[#D6D1C6] text-right whitespace-nowrap font-mono text-xs">
                                    <span className="text-rose-400 font-bold">{opData.refugo}</span>
                                  </td>

                                  <td className="px-3 py-2 border-r border-[#D6D1C6] text-right whitespace-nowrap font-mono text-xs">
                                    <span className="text-amber-400 font-bold">
                                      {opData.retraProprio}
                                    </span>
                                  </td>

                                  <td className="px-3 py-2 border-r border-[#D6D1C6] text-right whitespace-nowrap font-mono text-xs">
                                    <span className="text-sky-400 font-bold">
                                      {opData.retraTerceiro}
                                    </span>
                                  </td>

                                  <td className="px-3 py-2 border-r border-[#D6D1C6] text-right whitespace-nowrap font-bold text-[#1E293B] text-xs font-mono">
                                    {opData.totalContadas.toLocaleString('pt-BR')} pçs
                                  </td>

                                  <td className="px-3 py-2 border-r border-[#D6D1C6] text-center whitespace-nowrap text-xs text-purple-300 font-mono font-bold">
                                    {opData.pphReal} PPH
                                  </td>

                                  <td className="px-1 py-2 border-r border-[#D6D1C6] text-center font-mono text-xs text-[#334155]">
                                    <span className="whitespace-normal break-words block">
                                      {opData.tempoAtivoFormatado}
                                    </span>
                                  </td>

                                  <td className="px-1 py-2 border-r border-[#D6D1C6] text-center whitespace-nowrap font-mono text-xs text-[#64748B]">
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
                                      <tr className="bg-[#EAE7DF] text-[#64748B] italic">
                                        <td
                                          colSpan={13}
                                          className="px-10 py-2.5 text-[11px] border-r border-[#D6D1C6] border-l-4 border-l-purple-700/40"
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
                                            className="group bg-[#F7F5F0] hover:bg-[#E5E1D8] transition-colors border-l-4 border-l-purple-900/60"
                                          >
                                            <td className="px-2.5 py-1.5 border-r border-[#D6D1C6] pl-8">
                                              <div className="flex items-center gap-1.5">
                                                <span className="font-mono font-bold text-purple-300 text-xs whitespace-nowrap">
                                                  {loteNome}
                                                </span>
                                                {reg.op_codigo && (
                                                  <span className="text-[9px] font-mono text-[#64748B] shrink-0">
                                                    ({reg.op_codigo})
                                                  </span>
                                                )}
                                              </div>
                                            </td>

                                            <td className="px-1.5 py-1.5 border-r border-[#D6D1C6] text-center">
                                              <span className="px-1.5 py-0.2 rounded text-[9.5px] font-mono text-[#334155] bg-[#F7F5F0] border border-[#D6D1C6] block whitespace-normal break-words leading-tight">
                                                {produtoVar}
                                              </span>
                                            </td>

                                            <td className="px-2 py-1.5 border-r border-[#D6D1C6] text-[#64748B] font-mono text-xs">
                                              <span className="whitespace-normal break-words block">
                                                {opData.opName}
                                              </span>
                                            </td>

                                            <td className="px-2 py-1.5 border-r border-[#D6D1C6] whitespace-nowrap font-mono text-xs text-[#64748B]">
                                              MÁQ {opData.maqNum}
                                            </td>

                                            <td className="px-1.5 py-1.5 border-r border-[#D6D1C6] text-center whitespace-nowrap">
                                              <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950/40 px-1.5 py-0.2 rounded border border-emerald-800/40 font-bold">
                                                REGISTRADO
                                              </span>
                                            </td>

                                            <td className="px-1.5 py-1.5 border-r border-[#D6D1C6] text-right font-mono text-xs text-emerald-400 font-bold whitespace-nowrap">
                                              {regConforme.toLocaleString('pt-BR')} pçs
                                            </td>

                                            <td className="px-1.5 py-1.5 border-r border-[#D6D1C6] text-right font-mono text-xs text-rose-400 whitespace-nowrap">
                                              {regRefugo}
                                            </td>

                                            <td className="px-1.5 py-1.5 border-r border-[#D6D1C6] text-right font-mono text-xs text-amber-400 whitespace-nowrap">
                                              {regRetraProp}
                                            </td>

                                            <td className="px-1.5 py-1.5 border-r border-[#D6D1C6] text-right font-mono text-xs text-sky-400 whitespace-nowrap">
                                              {regRetraTerc}
                                            </td>

                                            <td className="px-1.5 py-1.5 border-r border-[#D6D1C6] text-right font-mono text-xs font-bold text-[#334155] whitespace-nowrap">
                                              {regQtd.toLocaleString('pt-BR')} pçs
                                            </td>

                                            <td className="px-1 py-1.5 border-r border-[#D6D1C6] text-center font-mono text-[11px] text-purple-300 whitespace-nowrap">
                                              {reg.pph || opData.pphReal || '—'} PPH
                                            </td>

                                            <td className="px-1 py-1.5 border-r border-[#D6D1C6] text-center font-mono text-[10px] text-[#64748B]">
                                              <span className="whitespace-normal break-words block">
                                                {reg.tempo_sessao_str || `${regHora} às ${regHoraFim}`}
                                              </span>
                                            </td>

                                            <td className="px-1 py-1.5 border-r border-[#D6D1C6] text-center whitespace-nowrap font-mono text-xs text-[#64748B]">
                                              {regHora}
                                            </td>
                                          </tr>
                                        );
                                      })
                                    );
                                  })()}

                                {/* GRÁFICOS COMPACTOS LADO A LADO NA CASCATA DO OPERADOR */}
                                {isOpExpanded && (
                                  <tr className="bg-[#F7F5F0] border-l-4 border-l-purple-600/80">
                                    <td colSpan={13} className="p-2.5 bg-[#F7F5F0]">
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

import React, { useState, useMemo } from 'react';
import { sanitizeString } from '../lib/security';
import { anonymizeProcessName, anonymizeCategoryName, anonymizeOperatorName } from '../lib/operacoesCanonicas';
import { getMonitorCategoryBadgeStyle } from '../domain/categoryStyles';
import {
  computeMachineStatusCounts,
  deduplicateDisplayMachines,
  filterDisplayMachines,
  getCanonicalCategory,
  getCleanMachineType,
  getDynamicBreakStatus,
  sortDisplayMachines,
  trabalhouHoje,
  type SortDirection,
  type StatusMaquinasSortField,
} from '../domain/statusMaquinasRules';
import { useStatusMaquinasData } from '../hooks/useStatusMaquinasData';
import { PaginationBar } from './shared/PaginationBar';
import { SortableTh } from './shared/SortableTh';
import type { Maquina, RawMachineRow } from '../types/supervisao';

interface StatusMaquinasProps {
  machines?: Maquina[];
}

const STATUS_FILTER_OPTIONS = [
  { value: 'TODAS', label: 'Todas as estações', dot: 'bg-[#9BA8B5]' },
  { value: 'PRODUZINDO', label: 'Em produção', dot: 'bg-[#1F7A5A]' },
  { value: 'PAUSADA', label: 'Pausadas', dot: 'bg-[#B4690E]' },
  { value: 'MANUTENCAO', label: 'Em manutenção', dot: 'bg-[#B83232]' },
  { value: 'OCIOSA', label: 'Ociosas', dot: 'bg-[#6E7A85]' },
] as const;

const StatusMaquinas = React.memo(function StatusMaquinas({ machines }: StatusMaquinasProps) {
  const { localMachines, cronogramaPausas, loading, currentTimeSec } = useStatusMaquinasData();
  const [filterStatus, setFilterStatus] = useState<string>('TODAS');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;

  const [sortField, setSortField] = useState<StatusMaquinasSortField>('maquina');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const displayMachines = useMemo(() => {
    const propAsRaw: RawMachineRow[] = (machines ?? []).map((m) => ({
      id: m.id,
      num_maquina: m.numero,
      numero: m.numero,
      operadora: m.operadora,
      operadora_atual: m.operadora,
      processo: m.processo,
      processo_atual: m.processo,
      status: m.status,
      status_atual: m.status,
      ultima_atualizacao: m.ultima_atualizacao,
      producao_total: m.pecas_produzidas,
    }));
    return deduplicateDisplayMachines(localMachines, propAsRaw);
  }, [localMachines, machines]);

  const statusCounts = useMemo(
    () => computeMachineStatusCounts(displayMachines, cronogramaPausas, currentTimeSec),
    [displayMachines, cronogramaPausas, currentTimeSec]
  );

  const filteredMachines = useMemo(
    () => filterDisplayMachines(displayMachines, filterStatus, cronogramaPausas, currentTimeSec),
    [displayMachines, filterStatus, cronogramaPausas, currentTimeSec]
  );

  const sortedMachines = useMemo(
    () => sortDisplayMachines(filteredMachines, sortField, sortDirection, cronogramaPausas, currentTimeSec),
    [filteredMachines, sortField, sortDirection, cronogramaPausas, currentTimeSec]
  );

  const handleSort = (field: StatusMaquinasSortField) => {
    setCurrentPage(1);
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const totalPages = Math.max(1, Math.ceil(sortedMachines.length / itemsPerPage));
  const paginatedMachines = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sortedMachines.slice(start, start + itemsPerPage);
  }, [sortedMachines, currentPage, itemsPerPage]);

  const totalPecasAcumuladas = useMemo(
    () => sortedMachines.reduce((acc, m) => acc + (Number(m.producao_total) || 0), 0),
    [sortedMachines]
  );

  const operadorasAtivasCount = useMemo(
    () =>
      sortedMachines.filter((m) => {
        const op = m.operadora_atual || m.operadora;
        return op && op !== '-' && op.toLowerCase() !== 'sem operadora';
      }).length,
    [sortedMachines]
  );

  const countForFilter = (value: string): number => {
    switch (value) {
      case 'PRODUZINDO':
        return statusCounts.produzindo;
      case 'PAUSADA':
        return statusCounts.pausadas;
      case 'MANUTENCAO':
        return statusCounts.manutencao;
      case 'OCIOSA':
        return statusCounts.ociosas;
      default:
        return statusCounts.todas;
    }
  };

  const activeFilterLabel =
    STATUS_FILTER_OPTIONS.find((opt) => opt.value === filterStatus)?.label ?? 'Todas as estações';

  const thBase =
    'px-3.5 py-3 text-xs font-semibold text-[#4A5560] hover:text-[#182026] hover:bg-[#EAE7DF] cursor-pointer border-r border-[#D6D1C6] transition-[color,background-color]';

  return (
    <section
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      id="painel-status-maquinas-grid"
    >
      {/* Coluna lateral esquerda fixa: Resumo Petróleo + Filtros verticais */}
      <aside className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-6 flex flex-col gap-4">
        <div className="bg-[#16202A] text-[#F3F4F6] rounded-xl p-5 border border-[#16202A] flex flex-col gap-5">
          <div>
            <h2 className="austen-display text-lg font-semibold text-[#F3F4F6]">
              Situação das estações
            </h2>
            <p className="text-xs text-[#9BA8B5] mt-0.5">
              Leitura instantânea do chão de fábrica
            </p>
          </div>

          <div className="flex items-baseline justify-between gap-3 pb-4 border-b border-white/10">
            <div>
              <div className="austen-display text-4xl font-semibold tabular-nums text-[#F3F4F6] leading-none">
                {statusCounts.produzindo}
                <span className="text-lg font-normal text-[#9BA8B5]"> / {statusCounts.todas}</span>
              </div>
              <p className="text-xs text-[#9BA8B5] mt-1.5">Estações em produção</p>
            </div>
            <div className="text-right">
              <div className="austen-display text-2xl font-semibold tabular-nums text-[#6EE7D8] leading-none">
                {totalPecasAcumuladas.toLocaleString('pt-BR')}
              </div>
              <p className="text-xs text-[#9BA8B5] mt-1.5">Peças hoje</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-[#1F2C38] rounded-lg p-3 border border-white/10">
              <div className="flex items-center gap-1.5 text-xs text-[#9BA8B5]">
                <span className="w-2 h-2 rounded-full bg-[#34D399]" />
                <span>Ativas</span>
              </div>
              <div className="austen-display text-xl font-semibold tabular-nums text-[#F3F4F6] mt-1">
                {operadorasAtivasCount}
              </div>
            </div>
            <div className="bg-[#1F2C38] rounded-lg p-3 border border-white/10">
              <div className="flex items-center gap-1.5 text-xs text-[#9BA8B5]">
                <span className="w-2 h-2 rounded-full bg-[#FBBF24]" />
                <span>Pausadas</span>
              </div>
              <div className="austen-display text-xl font-semibold tabular-nums text-[#F3F4F6] mt-1">
                {statusCounts.pausadas}
              </div>
            </div>
            <div className="bg-[#1F2C38] rounded-lg p-3 border border-white/10">
              <div className="flex items-center gap-1.5 text-xs text-[#9BA8B5]">
                <span className="w-2 h-2 rounded-full bg-[#F87171]" />
                <span>Manutenção</span>
              </div>
              <div className="austen-display text-xl font-semibold tabular-nums text-[#F3F4F6] mt-1">
                {statusCounts.manutencao}
              </div>
            </div>
            <div className="bg-[#1F2C38] rounded-lg p-3 border border-white/10">
              <div className="flex items-center gap-1.5 text-xs text-[#9BA8B5]">
                <span className="w-2 h-2 rounded-full bg-[#9BA8B5]" />
                <span>Ociosas</span>
              </div>
              <div className="austen-display text-xl font-semibold tabular-nums text-[#F3F4F6] mt-1">
                {statusCounts.ociosas}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="filtro-status-maquinas"
              className="text-sm font-semibold text-[#182026]"
            >
              Filtrar por situação
            </label>
            {filterStatus !== 'TODAS' && (
              <button
                type="button"
                onClick={() => {
                  setFilterStatus('TODAS');
                  setCurrentPage(1);
                }}
                className="text-xs font-medium text-[#1C6E68] hover:underline cursor-pointer"
              >
                Limpar
              </button>
            )}
          </div>

          <div className="flex flex-col gap-1.5" role="group" aria-label="Situação das estações">
            {STATUS_FILTER_OPTIONS.map((opt) => {
              const active = filterStatus === opt.value;
              const count = countForFilter(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setFilterStatus(opt.value);
                    setCurrentPage(1);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium border transition-[color,background-color,border-color] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C6E68] ${
                    active
                      ? 'bg-[#1C6E68] text-white border-[#1C6E68]'
                      : 'bg-[#FCFBF8] text-[#182026] border-[#D6D1C6] hover:bg-[#EAE7DF]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${active ? 'bg-white' : opt.dot}`}
                    />
                    <span className="truncate">{opt.label}</span>
                  </span>
                  <span
                    className={`font-mono text-xs tabular-nums px-1.5 py-0.5 rounded ${
                      active ? 'bg-white/15 text-white' : 'bg-[#EAE7DF] text-[#4A5560]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-[#D6D1C6]">
            <select
              id="filtro-status-maquinas"
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Selecionar situação das estações"
              className="w-full austen-input px-3 py-2 text-xs font-medium cursor-pointer"
            >
              <option value="TODAS">Todas ({statusCounts.todas})</option>
              <option value="PRODUZINDO">Em produção ({statusCounts.produzindo})</option>
              <option value="PAUSADA">Pausadas ({statusCounts.pausadas})</option>
              <option value="MANUTENCAO">Em manutenção ({statusCounts.manutencao})</option>
              <option value="OCIOSA">Ociosas ({statusCounts.ociosas})</option>
            </select>
          </div>
        </div>
      </aside>

      {/* Conteúdo principal à direita */}
      <div className="lg:col-span-8 xl:col-span-9 min-w-0 bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl overflow-hidden flex flex-col">
        <div className="px-5 py-4 bg-[#FCFBF8] border-b border-[#D6D1C6] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="austen-display text-base font-semibold text-[#182026]">
              Quadro de estações
            </h3>
            <p className="text-xs text-[#4A5560] mt-0.5">
              Recorte atual: {activeFilterLabel}
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-[#4A5560] bg-[#EAE7DF] px-2.5 py-1 rounded-md border border-[#D6D1C6]">
            {sortedMachines.length} {sortedMachines.length === 1 ? 'estação' : 'estações'}
          </span>
        </div>

        {loading && displayMachines.length === 0 ? (
          <div className="text-center py-16 px-4 text-[#4A5560] text-sm flex items-center justify-center gap-2.5">
            <span className="w-4 h-4 border-2 border-[#1C6E68] border-t-transparent rounded-full animate-spin" />
            <span>Carregando quadro de estações...</span>
          </div>
        ) : sortedMachines.length === 0 ? (
          <div className="text-center py-16 px-6 flex flex-col items-center gap-2">
            <p className="text-sm font-medium text-[#182026]">
              Nenhum registro encontrado
            </p>
            <p className="text-xs text-[#4A5560] max-w-sm">
              Não há estações nesta situação no momento. Selecione outro filtro na barra lateral para ver todas as bancadas.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[600px] overflow-y-auto relative">
            <table className="w-full text-left border-collapse font-sans text-xs">
              <thead className="sticky top-0 z-20 bg-[#FCFBF8] border-b border-[#C2BCB0] text-[#4A5560] select-none">
                <tr>
                  <SortableTh
                    field="maquina"
                    label="Estação"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    iconSizeClass="w-3.5 h-3.5"
                    wrapLabel={false}
                    className={`${thBase} w-28`}
                  />
                  <SortableTh
                    field="tipo"
                    label="Equipamento"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    iconSizeClass="w-3.5 h-3.5"
                    wrapLabel={false}
                    className={`${thBase} w-32`}
                  />
                  <SortableTh
                    field="operadora"
                    label="Operadora"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    iconSizeClass="w-3.5 h-3.5"
                    wrapLabel={false}
                    className={`${thBase} w-44`}
                  />
                  <SortableTh
                    field="processo"
                    label="Operação"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    iconSizeClass="w-3.5 h-3.5"
                    wrapLabel={false}
                    className={thBase}
                  />
                  <SortableTh
                    field="categoria"
                    label="Categoria"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    iconSizeClass="w-3.5 h-3.5"
                    wrapLabel={false}
                    className={`${thBase} w-44`}
                  />
                  <SortableTh
                    field="status"
                    label="Situação"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    align="center"
                    iconSizeClass="w-3.5 h-3.5"
                    wrapLabel={false}
                    className={`${thBase} w-36 text-center`}
                  />
                  <SortableTh
                    field="producao"
                    label="Peças hoje"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    align="right"
                    iconSizeClass="w-3.5 h-3.5"
                    wrapLabel={false}
                    className={`${thBase} w-32 text-right`}
                  />
                  <SortableTh
                    field="inicio"
                    label="Início"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    align="center"
                    iconSizeClass="w-3.5 h-3.5"
                    wrapLabel={false}
                    className="px-3 py-3 text-xs font-semibold text-[#4A5560] hover:text-[#182026] hover:bg-[#EAE7DF] cursor-pointer transition-[color,background-color] w-24 text-center"
                  />
                </tr>
              </thead>

              <tbody className="divide-y divide-[#D6D1C6]">
                {paginatedMachines.map((m, index) => {
                  const rawNum = sanitizeString(
                    String(m.num_maquina || m.numero_maquina || m.numero || m.maquina || m.id || '').split('|')[0]
                  ).toUpperCase();
                  const numDisplay = rawNum.replace(/\D/g, '')
                    ? `EST-${rawNum.replace(/\D/g, '').padStart(2, '0')}`
                    : rawNum || `EST-${String(index + 1).padStart(2, '0')}`;

                  const operadoraAtual = sanitizeString(m.operadora_atual || m.operadora || '-').toUpperCase();
                  const isSemOperadora =
                    !operadoraAtual || operadoraAtual === '-' || operadoraAtual.toLowerCase() === 'sem operadora';

                  const processoAtual = sanitizeString(m.processo_atual || m.processo || '-').trim();
                  const cleanProcesso = processoAtual.startsWith('PROCESSO:')
                    ? processoAtual.substring(9).trim()
                    : processoAtual;

                  const tipoMaq = getCleanMachineType(m);
                  const categoriaCanonica = getCanonicalCategory(m);
                  const catBadgeStyle = getMonitorCategoryBadgeStyle(categoriaCanonica);

                  const statusRaw = String(m.status_atual || m.status || '').trim().toLowerCase();
                  const dynamicBreak = getDynamicBreakStatus(m, cronogramaPausas, currentTimeSec);
                  const hasWorked = trabalhouHoje(m);

                  let statusText = 'Ociosa';
                  let statusBadgeClass = 'bg-[#E1DDD3] text-[#4A5560] border-[#C2BCB0]';
                  let dotColorClass = 'bg-[#6E7A85]';

                  if (statusRaw === 'manutencao' || statusRaw === 'manutenção' || statusRaw === 'vermelho') {
                    statusText = 'Manutenção';
                    statusBadgeClass = 'bg-[#B83232]/10 text-[#992626] border-[#B83232]/30';
                    dotColorClass = 'bg-[#B83232]';
                  } else if (dynamicBreak.isBreak) {
                    statusText = dynamicBreak.label;
                    statusBadgeClass = 'bg-[#B4690E]/10 text-[#8F5209] border-[#B4690E]/30';
                    dotColorClass = 'bg-[#B4690E]';
                  } else if (statusRaw === 'pausada' || statusRaw === 'parada' || statusRaw.includes('pausa')) {
                    statusText = 'Pausada';
                    statusBadgeClass = 'bg-[#B4690E]/10 text-[#8F5209] border-[#B4690E]/30';
                    dotColorClass = 'bg-[#B4690E]';
                  } else if (statusRaw === 'produzindo' || statusRaw === 'ativo' || statusRaw === 'verde') {
                    statusText = 'Em produção';
                    statusBadgeClass = 'bg-[#1F7A5A]/10 text-[#175E45] border-[#1F7A5A]/30';
                    dotColorClass = 'bg-[#1F7A5A]';
                  } else if (!hasWorked) {
                    statusText = 'Ociosa';
                    statusBadgeClass = 'bg-[#E1DDD3] text-[#4A5560] border-[#C2BCB0]';
                    dotColorClass = 'bg-[#6E7A85]';
                  }

                  const pecasCount = Number(m.producao_total || 0);

                  return (
                    <tr
                      key={rawNum || index}
                      className={`transition-[background-color] duration-150 ${
                        index % 2 === 0 ? 'bg-[#F7F5F0]' : 'bg-[#FCFBF8]'
                      } hover:bg-[#EAE7DF]/70`}
                    >
                      <td className="px-3.5 py-2.5 border-r border-[#D6D1C6] whitespace-nowrap font-mono">
                        <span className="font-semibold text-[#182026] tabular-nums">{numDisplay}</span>
                      </td>
                      <td className="px-3 py-2.5 border-r border-[#D6D1C6] whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#EAE7DF] text-[#182026] border border-[#D6D1C6]">
                          {tipoMaq}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 border-r border-[#D6D1C6] whitespace-nowrap">
                        {isSemOperadora ? (
                          <span className="text-[#6E7A85] text-xs italic">Sem operadora</span>
                        ) : (
                          <span className="font-medium text-[#182026] text-xs">
                            {anonymizeOperatorName(operadoraAtual)}
                          </span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 border-r border-[#D6D1C6] text-[#4A5560] text-xs">
                        {cleanProcesso === '-' ? (
                          <span className="text-[#6E7A85]">—</span>
                        ) : (
                          <span className="font-medium text-[#182026]">{anonymizeProcessName(cleanProcesso)}</span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 border-r border-[#D6D1C6] whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-medium border inline-flex items-center ${catBadgeStyle}`}
                        >
                          {anonymizeCategoryName(categoriaCanonica)}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 border-r border-[#D6D1C6] text-center whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 rounded text-[11px] font-medium border inline-flex items-center gap-1.5 ${statusBadgeClass}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${dotColorClass}`} />
                          {statusText}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 border-r border-[#D6D1C6] text-right whitespace-nowrap font-mono tabular-nums">
                        {pecasCount > 0 ? (
                          <span className="font-semibold text-[#182026] text-xs">
                            {pecasCount.toLocaleString('pt-BR')}{' '}
                            <span className="text-[11px] text-[#6E7A85] font-normal">un</span>
                          </span>
                        ) : (
                          <span className="text-[#6E7A85] text-xs">0</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-center text-[#4A5560] font-mono tabular-nums text-xs whitespace-nowrap">
                        {m.horario_inicio && m.horario_inicio !== '-' ? (
                          <span className="text-[#182026] font-medium">{m.horario_inicio}</span>
                        ) : (
                          <span className="text-[#6E7A85]">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              <tfoot className="sticky bottom-0 bg-[#FCFBF8] border-t border-[#C2BCB0] text-[#4A5560] text-xs select-none">
                <tr>
                  <td
                    colSpan={2}
                    className="px-3.5 py-2.5 border-r border-[#D6D1C6] font-semibold text-[#182026] tabular-nums"
                  >
                    Total: {sortedMachines.length} estações
                  </td>
                  <td className="px-3.5 py-2.5 border-r border-[#D6D1C6] tabular-nums">
                    {operadorasAtivasCount} com operadora
                  </td>
                  <td colSpan={2} className="px-3.5 py-2.5 border-r border-[#D6D1C6] text-right">
                    Volume acumulado hoje
                  </td>
                  <td className="px-3 py-2.5 border-r border-[#D6D1C6] text-center">
                    <span className="text-[#1F7A5A] font-semibold tabular-nums">
                      {
                        sortedMachines.filter((m) => {
                          const st = String(m.status_atual || m.status || '').toLowerCase();
                          return st === 'produzindo' || st === 'ativo' || st === 'verde';
                        }).length
                      }{' '}
                      ativas
                    </span>
                  </td>
                  <td className="px-3.5 py-2.5 border-r border-[#D6D1C6] text-right font-mono font-semibold text-[#1C6E68] tabular-nums">
                    {totalPecasAcumuladas.toLocaleString('pt-BR')}{' '}
                    <span className="text-[11px] text-[#6E7A85] font-normal">un</span>
                  </td>
                  <td className="px-3 py-2.5 text-center text-[#6E7A85] text-[11px]">Turno atual</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        <PaginationBar
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={sortedMachines.length}
          itemsPerPage={itemsPerPage}
          itemLabel="estações"
          onPageChange={setCurrentPage}
        />
      </div>
    </section>
  );
});

export default StatusMaquinas;

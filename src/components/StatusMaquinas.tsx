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

  return (
    <div
      className="bg-[#0e0f14] border border-zinc-800 rounded-2xl p-5 shadow-2xl relative overflow-hidden flex flex-col gap-5"
      id="painel-status-maquinas-grid"
    >
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#7B2CBF] to-transparent opacity-80" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800/80 pb-4">
        <div>
          <h2 className="text-sm font-sans uppercase tracking-[0.15em] font-black text-white">
            Status de Máquinas
          </h2>
          <p className="text-[11px] font-sans text-zinc-400 mt-0.5">Monitoramento Operacional</p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 bg-zinc-950/60 p-2 rounded-xl border border-zinc-800">
        <label
          htmlFor="filtro-status-maquinas"
          className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 pl-2 cursor-pointer"
        >
          Status:
        </label>
        <select
          id="filtro-status-maquinas"
          value={filterStatus}
          onChange={(e) => {
            setFilterStatus(e.target.value);
            setCurrentPage(1);
          }}
          className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-zinc-200 focus:outline-none focus:border-[#7B2CBF] focus:ring-1 focus:ring-[#7B2CBF] cursor-pointer transition-colors"
        >
          <option value="TODAS" className="bg-[#12141c] text-white">
            Todas ({statusCounts.todas})
          </option>
          <option value="PRODUZINDO" className="bg-[#12141c] text-emerald-400">
            Produzindo ({statusCounts.produzindo})
          </option>
          <option value="PAUSADA" className="bg-[#12141c] text-amber-400">
            Pausadas ({statusCounts.pausadas})
          </option>
          <option value="MANUTENCAO" className="bg-[#12141c] text-rose-400">
            Manutenção ({statusCounts.manutencao})
          </option>
          <option value="OCIOSA" className="bg-[#12141c] text-zinc-400">
            Ociosas ({statusCounts.ociosas})
          </option>
        </select>
      </div>

      <div className="w-full bg-[#0a0b10] border border-zinc-800/90 rounded-xl overflow-hidden shadow-2xl flex flex-col">
        {loading && displayMachines.length === 0 ? (
          <div className="text-center py-16 text-zinc-500 text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2">
            <span className="w-3 h-3 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            Carregando tabela operacional de máquinas...
          </div>
        ) : sortedMachines.length === 0 ? (
          <div className="text-center py-16 text-zinc-500 text-xs font-mono uppercase tracking-wider">
            Nenhuma máquina encontrada para o filtro de status selecionado.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[580px] overflow-y-auto relative">
            <table className="w-full text-left border-collapse font-sans text-xs">
              <thead className="sticky top-0 z-20 bg-[#12141c] border-b-2 border-purple-900/50 text-zinc-400 select-none shadow-md">
                <tr>
                  <SortableTh
                    field="maquina"
                    label="Máquina"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    iconSizeClass="w-3.5 h-3.5"
                    wrapLabel={false}
                    className="px-3.5 py-3 text-[11px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors w-28"
                  />
                  <SortableTh
                    field="tipo"
                    label="Tipo"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    iconSizeClass="w-3.5 h-3.5"
                    wrapLabel={false}
                    className="px-3 py-3 text-[11px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors w-32"
                  />
                  <SortableTh
                    field="operadora"
                    label="Operadora"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    iconSizeClass="w-3.5 h-3.5"
                    wrapLabel={false}
                    className="px-3.5 py-3 text-[11px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors w-44"
                  />
                  <SortableTh
                    field="processo"
                    label="Operação"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    iconSizeClass="w-3.5 h-3.5"
                    wrapLabel={false}
                    className="px-3.5 py-3 text-[11px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors"
                  />
                  <SortableTh
                    field="categoria"
                    label="Categoria"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    iconSizeClass="w-3.5 h-3.5"
                    wrapLabel={false}
                    className="px-3.5 py-3 text-[11px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors w-44"
                  />
                  <SortableTh
                    field="status"
                    label="Status"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    align="center"
                    iconSizeClass="w-3.5 h-3.5"
                    wrapLabel={false}
                    className="px-3 py-3 text-[11px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors w-36 text-center"
                  />
                  <SortableTh
                    field="producao"
                    label="Peças (Hoje)"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    align="right"
                    iconSizeClass="w-3.5 h-3.5"
                    wrapLabel={false}
                    className="px-3.5 py-3 text-[11px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors w-32 text-right"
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
                    className="px-3 py-3 text-[11px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer transition-colors w-24 text-center"
                  />
                </tr>
              </thead>

              <tbody className="divide-y divide-zinc-800/60 font-mono">
                {paginatedMachines.map((m, index) => {
                  const rawNum = sanitizeString(
                    String(m.num_maquina || m.numero_maquina || m.numero || m.maquina || m.id || '').split('|')[0]
                  ).toUpperCase();
                  const numDisplay = rawNum.replace(/\D/g, '')
                    ? `MÁQ ${rawNum.replace(/\D/g, '')}`
                    : rawNum || `MÁQ ${index + 1}`;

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

                  let statusText = 'OCIOSA';
                  let statusBadgeClass = 'bg-zinc-900 text-zinc-500 border-zinc-800';
                  let dotColorClass = 'bg-zinc-600';
                  let isPulsing = false;

                  if (statusRaw === 'manutencao' || statusRaw === 'manutenção' || statusRaw === 'vermelho') {
                    statusText = 'MANUTENÇÃO';
                    statusBadgeClass = 'bg-rose-950/60 text-rose-300 border-rose-500/40';
                    dotColorClass = 'bg-rose-500';
                    isPulsing = true;
                  } else if (dynamicBreak.isBreak) {
                    statusText = dynamicBreak.label.toUpperCase();
                    statusBadgeClass = 'bg-amber-950/60 text-amber-300 border-amber-500/40';
                    dotColorClass = 'bg-amber-500';
                    isPulsing = true;
                  } else if (statusRaw === 'pausada' || statusRaw === 'parada' || statusRaw.includes('pausa')) {
                    statusText = 'PAUSADA';
                    statusBadgeClass = 'bg-amber-950/60 text-amber-300 border-amber-500/40';
                    dotColorClass = 'bg-amber-500';
                  } else if (statusRaw === 'produzindo' || statusRaw === 'ativo' || statusRaw === 'verde') {
                    statusText = 'PRODUZINDO';
                    statusBadgeClass = 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40';
                    dotColorClass = 'bg-emerald-400';
                    isPulsing = true;
                  } else if (!hasWorked) {
                    statusText = 'OCIOSA';
                    statusBadgeClass = 'bg-zinc-900 text-zinc-500 border-zinc-800';
                    dotColorClass = 'bg-zinc-600';
                  }

                  const pecasCount = Number(m.producao_total || 0);

                  return (
                    <tr
                      key={rawNum || index}
                      className={`transition-colors duration-150 ${
                        index % 2 === 0 ? 'bg-[#0e1017]' : 'bg-[#090b10]'
                      } hover:bg-purple-950/20`}
                    >
                      <td className="px-3.5 py-2.5 border-r border-zinc-800/60 whitespace-nowrap">
                        <span className="font-bold text-white tracking-wider">{numDisplay}</span>
                      </td>
                      <td className="px-3 py-2.5 border-r border-zinc-800/60 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-zinc-900 text-zinc-300 border border-zinc-700">
                          {tipoMaq}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 border-r border-zinc-800/60 whitespace-nowrap font-sans">
                        {isSemOperadora ? (
                          <span className="text-zinc-600 text-xs italic font-mono">— Sem Operadora</span>
                        ) : (
                          <span className="font-bold text-white text-xs uppercase tracking-wide">
                            {anonymizeOperatorName(operadoraAtual)}
                          </span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 border-r border-zinc-800/60 text-zinc-300 font-sans text-xs">
                        {cleanProcesso === '-' ? (
                          <span className="text-zinc-600 italic font-mono">—</span>
                        ) : (
                          <span className="font-medium text-zinc-200">{anonymizeProcessName(cleanProcesso)}</span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 border-r border-zinc-800/60 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[10.5px] font-sans font-bold uppercase tracking-wider border inline-flex items-center gap-1 ${catBadgeStyle}`}
                        >
                          {anonymizeCategoryName(categoriaCanonica)}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 border-r border-zinc-800/60 text-center whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider border inline-flex items-center gap-1.5 ${statusBadgeClass}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${dotColorClass} ${isPulsing ? 'animate-pulse' : ''}`} />
                          {statusText}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 border-r border-zinc-800/60 text-right whitespace-nowrap">
                        {pecasCount > 0 ? (
                          <span className="font-mono font-bold text-white text-xs bg-zinc-900/80 px-2 py-0.5 rounded border border-zinc-700">
                            {pecasCount.toLocaleString('pt-BR')}{' '}
                            <span className="text-[10px] text-zinc-400 font-normal">un</span>
                          </span>
                        ) : (
                          <span className="text-zinc-600 font-mono text-xs">0</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-center text-zinc-400 font-mono text-xs whitespace-nowrap">
                        {m.horario_inicio && m.horario_inicio !== '-' ? (
                          <span className="text-zinc-300 font-semibold">{m.horario_inicio}</span>
                        ) : (
                          <span className="text-zinc-600">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              <tfoot className="sticky bottom-0 bg-[#12141c] border-t-2 border-zinc-700 text-zinc-300 font-mono text-xs select-none shadow-lg">
                <tr>
                  <td
                    colSpan={2}
                    className="px-3.5 py-2.5 border-r border-zinc-800 font-bold uppercase tracking-wider text-purple-300"
                  >
                    Total: {sortedMachines.length} Máquinas
                  </td>
                  <td className="px-3.5 py-2.5 border-r border-zinc-800 text-zinc-400">
                    {
                      sortedMachines.filter((m) => {
                        const op = m.operadora_atual || m.operadora;
                        return op && op !== '-' && op.toLowerCase() !== 'sem operadora';
                      }).length
                    }{' '}
                    Ativas
                  </td>
                  <td colSpan={2} className="px-3.5 py-2.5 border-r border-zinc-800 text-zinc-400 text-right text-[11px]">
                    Volume Acumulado Hoje:
                  </td>
                  <td className="px-3 py-2.5 border-r border-zinc-800 text-center">
                    <span className="text-emerald-400 font-bold">
                      {
                        sortedMachines.filter((m) => {
                          const st = String(m.status_atual || m.status || '').toLowerCase();
                          return st === 'produzindo' || st === 'ativo' || st === 'verde';
                        }).length
                      }{' '}
                      ON
                    </span>
                  </td>
                  <td className="px-3.5 py-2.5 border-r border-zinc-800 text-right font-black text-purple-300">
                    {totalPecasAcumuladas.toLocaleString('pt-BR')}{' '}
                    <span className="text-[10px] text-zinc-400 font-normal">un</span>
                  </td>
                  <td className="px-3 py-2.5 text-center text-zinc-500 text-[10px]">Austen OS</td>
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
          itemLabel="máquinas"
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
});

export default StatusMaquinas;

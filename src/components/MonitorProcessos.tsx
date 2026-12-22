import { useCallback, useMemo, useState } from 'react';
import { Power } from 'lucide-react';
import { useRealtime } from '../lib/realtimeContext';
import { useMonitorData } from '../hooks/useMonitorData';
import {
  buildFilterSuggestions,
  buildMachineOperatorData,
  buildProcessedCards,
  filterProcessCards,
  getLocalTodayStr,
  getProcessHistoricalPPH,
  resolveSourceMachines,
  sortProcessCards,
} from '../domain/monitorMetrics';
import type { MonitorMachineItem, MonitorSortField, SortDirection } from '../types/monitor';
import { formatIsoDateBR } from '../lib/dateUtils';
import { MonitorHeaderFilters } from './monitor/MonitorHeaderFilters';
import { MonitorProcessTable } from './monitor/MonitorProcessTable';
import { HelpCalculationsDrawer } from './monitor/HelpCalculationsDrawer';

export default function MonitorProcessos() {
  const { machines: realtimeMachines } = useRealtime();

  const [selectedDate, setSelectedDate] = useState<string>(getLocalTodayStr);
  const [searchOperator, setSearchOperator] = useState('');
  const [searchProcess, setSearchProcess] = useState('');
  const [showOffline] = useState<boolean>(false);
  const [filterStatus, setFilterStatus] = useState<string>('TODAS');
  const [sortField, setSortField] = useState<MonitorSortField>('processo');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [expandedProcessIds, setExpandedProcessIds] = useState<Set<string>>(() => new Set());
  const [expandedOperatorKeys, setExpandedOperatorKeys] = useState<Set<string>>(() => new Set());
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);

  const {
    dbMachines,
    dbSessoes,
    dbRegistros,
    dbOperacoesCategorias,
    cronogramaPausas,
    historicoPPH,
    loading,
  } = useMonitorData(selectedDate);

  const sourceMachines = useMemo(
    () => resolveSourceMachines(dbMachines, realtimeMachines),
    [dbMachines, realtimeMachines]
  );

  const processedCards = useMemo(
    () =>
      buildProcessedCards({
        sourceMachines,
        dbRegistros,
        dbSessoes,
        historicoPPH,
        cronogramaPausas,
        selectedDate,
      }),
    [sourceMachines, dbRegistros, dbSessoes, historicoPPH, cronogramaPausas, selectedDate]
  );

  const filteredCards = useMemo(
    () =>
      filterProcessCards({
        processedCards,
        searchProcess,
        searchOperator,
        showOffline,
        dbRegistros,
        dbSessoes,
        selectedDate,
        filterStatus,
      }),
    [
      processedCards,
      searchProcess,
      searchOperator,
      showOffline,
      dbRegistros,
      dbSessoes,
      selectedDate,
      filterStatus,
    ]
  );

  const statusCounts = useMemo(() => {
    let produzindo = 0;
    let pausadas = 0;
    let manutencao = 0;
    let ociosas = 0;

    processedCards.forEach((c) => {
      if (c.statusCategory === 'produzindo') produzindo++;
      else if (c.statusCategory === 'pausada') pausadas++;
      else if (c.statusCategory === 'manutencao') manutencao++;
      else ociosas++;
    });

    return {
      todas: processedCards.length,
      produzindo,
      pausadas,
      manutencao,
      ociosas,
    };
  }, [processedCards]);

  const sortedCards = useMemo(
    () => sortProcessCards(filteredCards, sortField, sortDirection),
    [filteredCards, sortField, sortDirection]
  );

  const { operatorsList, processGroups } = useMemo(
    () =>
      buildFilterSuggestions({
        sourceMachines,
        dbSessoes,
        dbRegistros,
        dbOperacoesCategorias,
        processedCards,
        selectedDate,
      }),
    [
      sourceMachines,
      dbSessoes,
      dbRegistros,
      dbOperacoesCategorias,
      processedCards,
      selectedDate,
    ]
  );

  const handleSort = useCallback(
    (field: MonitorSortField) => {
      if (sortField === field) {
        setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortField(field);
        setSortDirection('asc');
      }
    },
    [sortField]
  );

  const toggleProcessCascade = useCallback((procId: string) => {
    setExpandedProcessIds((prev) => {
      const next = new Set(prev);
      if (next.has(procId)) {
        next.delete(procId);
      } else {
        next.add(procId);
      }
      return next;
    });
  }, []);

  const toggleOperatorCascade = useCallback((opKey: string) => {
    setExpandedOperatorKeys((prev) => {
      const next = new Set(prev);
      if (next.has(opKey)) {
        next.delete(opKey);
      } else {
        next.add(opKey);
      }
      return next;
    });
  }, []);

  const getMachineOperatorData = useCallback(
    (machine: MonitorMachineItem) => buildMachineOperatorData(machine, dbRegistros),
    [dbRegistros]
  );

  const resolveHistoricalPPH = useCallback(
    (procName: string, typeName?: string) => getProcessHistoricalPPH(procName, historicoPPH, typeName),
    [historicoPPH]
  );

  const todayStr = getLocalTodayStr();
  const isPast = selectedDate !== todayStr;

  return (
    <div className="flex-1 flex flex-col relative bg-[#EAE7DF]">
      <MonitorHeaderFilters
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        searchOperator={searchOperator}
        onChangeSearchOperator={setSearchOperator}
        operatorsList={operatorsList}
        searchProcess={searchProcess}
        onChangeSearchProcess={setSearchProcess}
        processGroups={processGroups}
      />

      <div className="flex-1 p-6">
        {loading && sourceMachines.length === 0 ? (
          <div className="text-center py-16 text-[#64748B] font-mono text-xs uppercase tracking-wider">
            Carregando processos da operação...
          </div>
        ) : processedCards.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-[#D6D1C6] rounded-2xl bg-[#F7F5F0] p-8 max-w-md mx-auto">
            <Power className="w-8 h-8 text-zinc-600 mx-auto mb-3" />
            <h3 className="text-sm font-mono font-bold text-[#334155] uppercase">
              {isPast
                ? `Nenhum registro em ${formatIsoDateBR(selectedDate)}`
                : 'Nenhum processo ativo encontrado'}
            </h3>
            <p className="text-xs text-[#64748B] mt-2">
              {isPast
                ? 'Não foram encontrados apontamentos ou produções homologadas para este dia. Escolha outra data no calendário ou volte para hoje.'
                : !showOffline
                  ? 'Todas as máquinas deste filtro estão desligadas. Clique em "EXIBIR DESLIGADAS" para visualizá-las.'
                  : 'Nenhuma máquina corresponde ao filtro de linha selecionado.'}
            </p>
            {isPast && (
              <button
                type="button"
                onClick={() => setSelectedDate(todayStr)}
                className="mt-4 px-3 py-1.5 bg-[#7B2CBF] hover:bg-[#9d4edd] text-[#182026] text-xs font-mono font-bold rounded-lg transition-colors cursor-pointer"
              >
                Voltar para Hoje ({formatIsoDateBR(todayStr)})
              </button>
            )}
          </div>
        ) : (
          <MonitorProcessTable
            sortedCards={sortedCards}
            selectedDate={selectedDate}
            filterStatus={filterStatus}
            onChangeFilterStatus={setFilterStatus}
            statusCounts={statusCounts}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
            expandedProcessIds={expandedProcessIds}
            onToggleProcessCascade={toggleProcessCascade}
            expandedOperatorKeys={expandedOperatorKeys}
            onToggleOperatorCascade={toggleOperatorCascade}
            getMachineOperatorData={getMachineOperatorData}
            getProcessHistoricalPPH={resolveHistoricalPPH}
            dbRegistros={dbRegistros}
          />
        )}
      </div>

      <HelpCalculationsDrawer
        isOpen={showHelpModal}
        onClose={() => setShowHelpModal(false)}
      />
    </div>
  );
}

import { useState } from 'react';
import { ChevronDown, GitBranch, User, X } from 'lucide-react';
import { getLocalTodayStr, isSameOperator } from '../../domain/monitorMetrics';
import { DatePickerDropdown } from '../shared/DatePickerDropdown';

interface MonitorHeaderFiltersProps {
  selectedDate: string;
  onSelectDate: (isoDate: string) => void;
  searchOperator: string;
  onChangeSearchOperator: (val: string) => void;
  operatorsList: string[];
  searchProcess: string;
  onChangeSearchProcess: (val: string) => void;
  processGroups: Record<string, string[]>;
}

export function MonitorHeaderFilters({
  selectedDate,
  onSelectDate,
  searchOperator,
  onChangeSearchOperator,
  operatorsList,
  searchProcess,
  onChangeSearchProcess,
  processGroups,
}: MonitorHeaderFiltersProps) {
  const [isOperatorDropdownOpen, setIsOperatorDropdownOpen] = useState(false);
  const [isProcessDropdownOpen, setIsProcessDropdownOpen] = useState(false);
  const todayStr = getLocalTodayStr();

  const filteredOperators = operatorsList.filter(
    (op) => !searchOperator || op.toLowerCase().includes(searchOperator.toLowerCase())
  );

  return (
    <div className="p-6 pb-4 shrink-0 border-b border-[#D6D1C6] bg-[#F7F5F0]">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-sans text-xl font-black uppercase tracking-widest text-[#7B2CBF]">
              Monitor de Processos
            </h2>
            <p className="text-[#64748B] text-xs font-sans uppercase tracking-widest mt-1">
              Monitoramento Operacional
            </p>
          </div>
        </div>

        {/* Filtros de Pesquisa */}
        <div className="flex flex-wrap items-center gap-3 mt-4 pt-4 border-t border-[#D6D1C6]">
          {/* Seletor de Data */}
          <DatePickerDropdown
            selectedDate={selectedDate}
            onSelectDate={onSelectDate}
            containerClassName="date-picker-container bg-[#F7F5F0] border border-[#D6D1C6] rounded-lg px-3 py-1.5 focus-within:border-[#7B2CBF] w-full sm:w-auto"
            showTodayButton={true}
            todayIso={todayStr}
          />

          {/* Campo de Texto Digitável e Seletor para OPERADORA */}
          <div className="relative w-full sm:w-64">
            <div className="flex items-center gap-2 bg-[#F7F5F0] border border-[#D6D1C6] focus-within:border-[#7B2CBF] rounded-lg px-3 py-1.5 transition-colors">
              <User className="w-4 h-4 text-purple-400 shrink-0" />
              <input
                type="text"
                placeholder="DIGITAR OPERADORA..."
                value={searchOperator}
                onChange={(e) => {
                  onChangeSearchOperator(e.target.value);
                  setIsOperatorDropdownOpen(true);
                }}
                onFocus={() => setIsOperatorDropdownOpen(true)}
                className="bg-transparent text-[#1E293B] text-xs font-mono focus:outline-none w-full uppercase placeholder:text-zinc-600"
              />
              {searchOperator && (
                <button
                  type="button"
                  onClick={() => {
                    onChangeSearchOperator('');
                    setIsOperatorDropdownOpen(false);
                  }}
                  className="text-[#64748B] hover:text-[#182026] shrink-0"
                >
                  <X size={14} />
                </button>
              )}
              <ChevronDown
                size={14}
                className="text-[#64748B] shrink-0 cursor-pointer"
                onClick={() => setIsOperatorDropdownOpen(!isOperatorDropdownOpen)}
              />
            </div>

            {isOperatorDropdownOpen && (
              <>
                <div className="fixed inset-0 z-90" onClick={() => setIsOperatorDropdownOpen(false)} />
                <div className="absolute top-full left-0 mt-1 w-full max-h-60 overflow-y-auto bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl shadow-sm z-[100] p-2 space-y-1 font-mono text-xs backdrop-blur-md">
                  <div
                    onClick={() => {
                      onChangeSearchOperator('');
                      setIsOperatorDropdownOpen(false);
                    }}
                    className="px-3 py-1.5 rounded-md hover:bg-[#7B2CBF]/30 hover:text-[#182026] text-[#64748B] cursor-pointer transition-colors text-xs font-mono font-bold border-b border-[#D6D1C6] mb-1"
                  >
                    TODAS AS OPERADORAS ATIVAS / ESCANEADAS ({operatorsList.length})
                  </div>

                  {filteredOperators.length === 0 ? (
                    <div className="px-3 py-2 text-[#64748B] text-[11px] font-mono italic text-center">
                      Nenhuma operadora ativa ou escaneada encontrada
                    </div>
                  ) : (
                    filteredOperators.map((op) => (
                      <div
                        key={op}
                        onClick={() => {
                          onChangeSearchOperator(op);
                          setIsOperatorDropdownOpen(false);
                        }}
                        className={`px-3 py-1.5 rounded-md hover:bg-[#7B2CBF]/30 hover:text-[#182026] text-[#334155] cursor-pointer transition-colors text-xs font-mono font-bold flex items-center justify-between ${
                          isSameOperator(searchOperator, op) ? 'bg-[#7B2CBF] text-[#182026] font-black' : ''
                        }`}
                      >
                        <span>{op}</span>
                        <span className="text-[9px] text-purple-400/80 font-mono">ATIVA / ESCANEADA</span>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </div>

          {/* Campo de Texto Digitável e Seletor para OPERAÇÃO */}
          <div className="relative w-full sm:w-72">
            <div className="flex items-center gap-2 bg-[#F7F5F0] border border-[#D6D1C6] focus-within:border-[#7B2CBF] rounded-lg px-3 py-1.5 transition-colors">
              <GitBranch className="w-4 h-4 text-purple-400 shrink-0" />
              <input
                type="text"
                placeholder="DIGITAR OPERAÇÃO..."
                value={searchProcess}
                onChange={(e) => {
                  onChangeSearchProcess(e.target.value);
                  setIsProcessDropdownOpen(true);
                }}
                onFocus={() => setIsProcessDropdownOpen(true)}
                className="bg-transparent text-[#1E293B] text-xs font-mono focus:outline-none w-full uppercase placeholder:text-zinc-600"
              />
              {searchProcess && (
                <button
                  type="button"
                  onClick={() => {
                    onChangeSearchProcess('');
                    setIsProcessDropdownOpen(false);
                  }}
                  className="text-[#64748B] hover:text-[#182026] shrink-0"
                >
                  <X size={14} />
                </button>
              )}
              <ChevronDown
                size={14}
                className="text-[#64748B] shrink-0 cursor-pointer"
                onClick={() => setIsProcessDropdownOpen(!isProcessDropdownOpen)}
              />
            </div>

            {isProcessDropdownOpen && (
              <>
                <div className="fixed inset-0 z-90" onClick={() => setIsProcessDropdownOpen(false)} />
                <div className="absolute top-full left-0 mt-1 w-full max-h-80 overflow-y-auto bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl shadow-sm z-[100] p-2 space-y-3 font-mono text-xs backdrop-blur-md">
                  <div
                    onClick={() => {
                      onChangeSearchProcess('');
                      setIsProcessDropdownOpen(false);
                    }}
                    className="px-3 py-1.5 rounded-md hover:bg-[#7B2CBF]/30 hover:text-[#182026] text-[#64748B] cursor-pointer transition-colors text-xs font-mono font-bold border-b border-[#D6D1C6] pb-2 mb-2"
                  >
                    TODAS AS OPERAÇÕES ATIVAS / ESCANEADAS
                  </div>

                  {Object.keys(processGroups).length === 0 ? (
                    <div className="px-3 py-2 text-[#64748B] text-[11px] font-mono italic text-center">
                      Nenhuma operação ativa ou escaneada na data
                    </div>
                  ) : (
                    Object.entries(processGroups).map(([group, procs]) => {
                      const filteredProcs = procs.filter(
                        (p) => !searchProcess || p.toLowerCase().includes(searchProcess.toLowerCase())
                      );
                      if (filteredProcs.length === 0) return null;

                      return (
                        <div key={group} className="flex flex-col">
                          <span className="text-[#a855f7] font-black uppercase text-[10px] px-2 py-1 tracking-wider block border-b border-[#D6D1C6] mb-1">
                            {group}
                          </span>
                          {filteredProcs.map((p) => (
                            <div
                              key={p}
                              onClick={() => {
                                onChangeSearchProcess(p);
                                setIsProcessDropdownOpen(false);
                              }}
                              className={`px-3 py-1.5 rounded-md hover:bg-[#7B2CBF]/30 hover:text-[#182026] text-[#334155] cursor-pointer transition-colors text-xs font-mono font-bold ${
                                searchProcess.toUpperCase() === p.toUpperCase()
                                  ? 'bg-[#7B2CBF] text-[#182026] font-black'
                                  : ''
                              }`}
                            >
                              {p}
                            </div>
                          ))}
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

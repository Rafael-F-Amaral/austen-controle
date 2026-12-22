import { X } from 'lucide-react';
import { formatAuditDateBR } from '../../domain/auditParser';
import type { LogsAuditFilters } from '../../types/audit';

interface LogsFiltersBarProps {
  filters: LogsAuditFilters;
  availableDates: string[];
  availableHoras: string[];
  availableLogins: string[];
  availableOperacoes: string[];
  availableOperadoras: string[];
  availableApontadoras: string[];
  totalLogsCount: number;
  filteredLogsCount: number;
  hasActiveFilters: boolean;
  onUpdateFilter: <K extends keyof LogsAuditFilters>(key: K, value: LogsAuditFilters[K]) => void;
  onResetFilters: () => void;
}

export function LogsFiltersBar({
  filters,
  availableDates,
  availableHoras,
  availableLogins,
  availableOperacoes,
  availableOperadoras,
  availableApontadoras,
  totalLogsCount,
  filteredLogsCount,
  hasActiveFilters,
  onUpdateFilter,
  onResetFilters,
}: LogsFiltersBarProps) {
  return (
    <section className="bg-[#EAE7DF] border border-[#D6D1C6] rounded-2xl p-5 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#64748B] font-bold">
          Filtros de Auditoria
        </div>
        {hasActiveFilters && (
          <button
            onClick={onResetFilters}
            className="flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 font-medium cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Limpar todos os filtros
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="block text-[11px] font-mono uppercase text-[#64748B] mb-1.5">Data</label>
          <select
            value={filters.filterDate}
            onChange={(e) => {
              onUpdateFilter('filterDate', e.target.value);
              onUpdateFilter('filterHora', 'TODAS');
            }}
            className="w-full bg-[#F7F5F0] border border-[#C2BCB0] focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-[#182026] font-mono outline-none cursor-pointer"
          >
            <option value="TODAS">Todas as Datas ({availableDates.length})</option>
            {availableDates.map((d) => (
              <option key={d} value={d}>
                {formatAuditDateBR(d)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase text-[#64748B] mb-1.5">Hora</label>
          <select
            value={filters.filterHora}
            onChange={(e) => onUpdateFilter('filterHora', e.target.value)}
            className="w-full bg-[#F7F5F0] border border-[#C2BCB0] focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-[#182026] font-mono outline-none cursor-pointer"
          >
            <option value="TODAS">Todas as Horas ({availableHoras.length})</option>
            {availableHoras.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase text-[#64748B] mb-1.5">Login</label>
          <select
            value={filters.filterLogin}
            onChange={(e) => onUpdateFilter('filterLogin', e.target.value)}
            className="w-full bg-[#F7F5F0] border border-[#C2BCB0] focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-[#182026] font-mono outline-none cursor-pointer"
          >
            <option value="TODOS">Todos os Logins ({availableLogins.length})</option>
            {availableLogins.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase text-[#64748B] mb-1.5">Operação</label>
          <select
            value={filters.filterOperacao}
            onChange={(e) => onUpdateFilter('filterOperacao', e.target.value)}
            className="w-full bg-[#F7F5F0] border border-[#C2BCB0] focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-[#182026] font-mono outline-none cursor-pointer"
          >
            <option value="TODAS">Todas as Operações ({availableOperacoes.length})</option>
            {availableOperacoes.map((op) => (
              <option key={op} value={op}>
                {op}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase text-[#64748B] mb-1.5">Operadora</label>
          <select
            value={filters.filterOperadora}
            onChange={(e) => onUpdateFilter('filterOperadora', e.target.value)}
            className="w-full bg-[#F7F5F0] border border-[#C2BCB0] focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-[#182026] font-mono outline-none cursor-pointer"
          >
            <option value="TODAS">Todas as Operadoras ({availableOperadoras.length})</option>
            {availableOperadoras.map((opd) => (
              <option key={opd} value={opd}>
                {opd}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase text-[#64748B] mb-1.5">Apontado por</label>
          <select
            value={filters.filterApontadora}
            onChange={(e) => onUpdateFilter('filterApontadora', e.target.value)}
            className="w-full bg-[#F7F5F0] border border-[#C2BCB0] focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-[#182026] font-mono outline-none cursor-pointer"
          >
            <option value="TODAS">Todas as Apontadoras ({availableApontadoras.length})</option>
            {availableApontadoras.map((apt) => (
              <option key={apt} value={apt}>
                {apt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-[#D6D1C6] flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748B]">
        <div className="flex items-center gap-4">
          <span>
            Registros exibidos:{' '}
            <strong className="text-[#182026] font-mono">{filteredLogsCount}</strong> de{' '}
            <strong className="text-[#334155] font-mono">{totalLogsCount}</strong>
          </span>
        </div>
      </div>
    </section>
  );
}

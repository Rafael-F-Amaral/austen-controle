import { useState, useEffect, useMemo, useCallback } from 'react';
import { ArrowLeft, LogOut, AlertCircle, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  filterAndSortAuditLogs,
  getRowApontadora,
  getRowOperacao,
  getRowOperadora,
} from '../domain/auditParser';
import { fetchAuthorizedAuditLogs } from '../services/logsAuditService';
import { LogsAuthGate } from './logs/LogsAuthGate';
import { LogsFiltersBar } from './logs/LogsFiltersBar';
import { LogsAuditTable } from './logs/LogsAuditTable';
import type { LogEditRow, LogsAuditFilters } from '../types/audit';

export type { LogEditRow };

const SESSION_STORAGE_KEY = 'austen_logs_audit_authorized_email';

const INITIAL_FILTERS: LogsAuditFilters = {
  filterDate: 'TODAS',
  filterHora: 'TODAS',
  filterLogin: 'TODOS',
  filterOperacao: 'TODAS',
  filterOperadora: 'TODAS',
  filterApontadora: 'TODAS',
};

export default function LogsAuditPage() {
  const [authorizedEmail, setAuthorizedEmail] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(SESSION_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const [logs, setLogs] = useState<LogEditRow[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [filters, setFilters] = useState<LogsAuditFilters>(INITIAL_FILTERS);
  const [revealedHashIds, setRevealedHashIds] = useState<Record<string, boolean>>({});
  const [revealAllHashes, setRevealAllHashes] = useState<boolean>(false);

  const fetchLogs = useCallback(async () => {
    setLoadingLogs(true);
    setFetchError(null);
    try {
      const validRows = await fetchAuthorizedAuditLogs();
      setLogs(validRows);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao carregar registros da tabela austen_trilha_edicoes.';
      console.error('[LogsAuditPage] Erro ao carregar austen_trilha_edicoes:', err);
      setFetchError(msg);
    } finally {
      setLoadingLogs(false);
    }
  }, []);

  useEffect(() => {
    if (!authorizedEmail) return;
    void fetchLogs();

    const channel = supabase
      .channel('realtime_log_edit_audit')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'austen_trilha_edicoes' }, () => {
        void fetchLogs();
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [authorizedEmail, fetchLogs]);

  const handleAuthorized = (email: string) => {
    setAuthorizedEmail(email);
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, email);
    } catch (err) {
      console.warn('[LogsAuditPage] Falha ao gravar sessão:', err);
    }
  };

  const handleLock = () => {
    setAuthorizedEmail(null);
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (err) {
      console.warn('[LogsAuditPage] Falha ao remover sessão:', err);
    }
  };

  const availableDates = useMemo(() => {
    const set = new Set<string>();
    logs.forEach((r) => {
      const d = String(r.data || '').slice(0, 10);
      if (d) set.add(d);
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [logs]);

  const availableHoras = useMemo(() => {
    const set = new Set<string>();
    logs.forEach((r) => {
      if (filters.filterDate !== 'TODAS' && String(r.data || '').slice(0, 10) !== filters.filterDate) return;
      const h = String(r.hora || '').trim();
      if (h) set.add(h);
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [logs, filters.filterDate]);

  const availableLogins = useMemo(() => {
    const set = new Set<string>();
    logs.forEach((r) => {
      const login = String(r.usuario_login || '').trim();
      if (login) set.add(login);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [logs]);

  const availableOperacoes = useMemo(() => {
    const set = new Set<string>();
    logs.forEach((r) => {
      const op = getRowOperacao(r);
      if (op) set.add(op);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [logs]);

  const availableOperadoras = useMemo(() => {
    const set = new Set<string>();
    logs.forEach((r) => {
      const opd = getRowOperadora(r);
      if (opd) set.add(opd);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [logs]);

  const availableApontadoras = useMemo(() => {
    const set = new Set<string>();
    logs.forEach((r) => {
      const apt = getRowApontadora(r);
      if (apt) set.add(apt);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [logs]);

  const hasActiveFilters =
    filters.filterDate !== 'TODAS' ||
    filters.filterHora !== 'TODAS' ||
    filters.filterLogin !== 'TODOS' ||
    filters.filterOperacao !== 'TODAS' ||
    filters.filterOperadora !== 'TODAS' ||
    filters.filterApontadora !== 'TODAS';

  const filteredLogs = useMemo(() => filterAndSortAuditLogs(logs, filters), [logs, filters]);

  if (!authorizedEmail) {
    return <LogsAuthGate onAuthorized={handleAuthorized} />;
  }

  return (
    <div className="min-h-screen bg-[#EFECE4] text-[#182026] font-sans flex flex-col">
      <header className="sticky top-0 z-30 bg-[#EAE7DF] border-b border-[#D6D1C6] backdrop-blur-md px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center">
            <h1 className="text-lg font-bold text-[#182026] tracking-tight">Auditoria de Edições</h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-300 font-mono">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>{authorizedEmail}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                window.history.pushState({}, '', '/');
                window.dispatchEvent(new PopStateEvent('popstate'));
              }}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#F7F5F0] hover:bg-[#E5E1D8] border border-[#C2BCB0] text-xs font-medium text-[#1E293B] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Painel
            </button>

            <button
              onClick={handleLock}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/30 text-xs font-medium text-rose-200 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Bloquear
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-6 space-y-6">
        <LogsFiltersBar
          filters={filters}
          availableDates={availableDates}
          availableHoras={availableHoras}
          availableLogins={availableLogins}
          availableOperacoes={availableOperacoes}
          availableOperadoras={availableOperadoras}
          availableApontadoras={availableApontadoras}
          totalLogsCount={logs.length}
          filteredLogsCount={filteredLogs.length}
          hasActiveFilters={hasActiveFilters}
          onUpdateFilter={(key, value) => setFilters((prev) => ({ ...prev, [key]: value }))}
          onResetFilters={() => setFilters(INITIAL_FILTERS)}
        />

        {fetchError && (
          <div className="bg-rose-950/40 border border-rose-500/40 rounded-xl p-4 text-xs text-rose-200 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <span>{fetchError}</span>
          </div>
        )}

        <LogsAuditTable
          loadingLogs={loadingLogs}
          logsCount={logs.length}
          filteredLogs={filteredLogs}
          revealedHashIds={revealedHashIds}
          revealAllHashes={revealAllHashes}
          onToggleRevealAll={() => setRevealAllHashes((v) => !v)}
          onToggleRevealHash={(id) => setRevealedHashIds((prev) => ({ ...prev, [id]: !prev[id] }))}
        />
      </main>
    </div>
  );
}

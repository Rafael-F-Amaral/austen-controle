import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { OperadoraPausa } from '../lib/pausasHelper';
import type {
  OperacaoCanonicaCategoria,
  RawMachineRow,
  RawRegistroProducao,
  RawSessaoTrabalho,
} from '../types/supervisao';
import {
  generateMockRegistros,
  generateMockSessoes,
  getLocalTodayStr,
} from '../domain/monitorMetrics';
import {
  fetchMonitorDataByDate,
  fetchMonitorHistoricoT30,
  fetchMonitorStaticMetadata,
} from '../services/monitorService';

export function useMonitorData(selectedDate: string) {
  const [dbMachines, setDbMachines] = useState<RawMachineRow[]>([]);
  const [dbSessoes, setDbSessoes] = useState<RawSessaoTrabalho[]>(() =>
    generateMockSessoes(getLocalTodayStr())
  );
  const [dbRegistros, setDbRegistros] = useState<RawRegistroProducao[]>(() =>
    generateMockRegistros(getLocalTodayStr())
  );
  const [dbOperacoesCategorias, setDbOperacoesCategorias] = useState<OperacaoCanonicaCategoria[]>([]);
  const [cronogramaPausas, setCronogramaPausas] = useState<OperadoraPausa[]>([]);
  const [historicoPPH, setHistoricoPPH] = useState<Record<string, number>>({});
  const [historicoOperadoraProcesso, setHistoricoOperadoraProcesso] = useState<
    Record<string, Record<string, number>>
  >({});
  const [loading, setLoading] = useState<boolean>(true);

  const selectedDateRef = useRef(selectedDate);
  useEffect(() => {
    selectedDateRef.current = selectedDate;
  }, [selectedDate]);

  const loadStaticMetadata = useCallback(async () => {
    try {
      const meta = await fetchMonitorStaticMetadata();
      setCronogramaPausas(meta.cronogramaPausas);
      setDbOperacoesCategorias(meta.operacoesCategorias);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[MonitorProcessos] Erro ao carregar metadados estáticos:', msg);
    }
  }, []);

  const loadSupabaseMachines = useCallback(async (targetDate = selectedDateRef.current) => {
    try {
      const data = await fetchMonitorDataByDate(targetDate);
      if (data.machines.length > 0) {
        setDbMachines(data.machines);
      }
      setDbSessoes(data.sessoes);
      setDbRegistros(data.registros);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[MonitorProcessos] Exception:', msg);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadHistorico = useCallback(async () => {
    try {
      const hist = await fetchMonitorHistoricoT30();
      setHistoricoPPH(hist.historicoPPH);
      setHistoricoOperadoraProcesso(hist.historicoOperadoraProcesso);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[MonitorProcessos] Erro fetch historico:', msg);
    }
  }, []);

  useEffect(() => {
    void loadSupabaseMachines(selectedDate);
  }, [selectedDate, loadSupabaseMachines]);

  useEffect(() => {
    void loadStaticMetadata();
    void loadHistorico();

    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    const handleLiveDatabaseUpdate = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        loadSupabaseMachines(selectedDateRef.current).catch((err) => {
          console.warn('[MonitorProcessos] Error during realtime update fetch:', err);
        });
      }, 350);
    };

    const globalChannel = supabase
      .channel('global_austen_realtime_monitor')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'austen_registros_producao' }, handleLiveDatabaseUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'austen_sessoes_estacao' }, handleLiveDatabaseUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'maquinas' }, handleLiveDatabaseUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'austen_auditoria_producao' }, handleLiveDatabaseUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'austen_catalogo_operacoes' }, () => {
        void loadStaticMetadata();
        handleLiveDatabaseUpdate();
      })
      .subscribe();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        handleLiveDatabaseUpdate();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      void supabase.removeChannel(globalChannel);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [loadHistorico, loadStaticMetadata, loadSupabaseMachines]);

  return {
    dbMachines,
    dbSessoes,
    dbRegistros,
    dbOperacoesCategorias,
    cronogramaPausas,
    historicoPPH,
    historicoOperadoraProcesso,
    loading,
  };
}

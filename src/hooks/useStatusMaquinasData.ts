import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { maskErrorMessage } from '../lib/security';
import type { CronogramaPausaRow } from '../domain/statusMaquinasRules';
import { fetchStatusMaquinasData } from '../services/statusMaquinasService';
import type { RawMachineRow } from '../types/supervisao';

export function useStatusMaquinasData() {
  const [localMachines, setLocalMachines] = useState<RawMachineRow[]>(() => {
    try {
      const cached = sessionStorage.getItem('austen_cached_machines');
      return cached ? (JSON.parse(cached) as RawMachineRow[]) : [];
    } catch {
      return [];
    }
  });

  const [cronogramaPausas, setCronogramaPausas] = useState<CronogramaPausaRow[]>(() => {
    try {
      const cached = sessionStorage.getItem('austen_cached_pausas');
      return cached ? (JSON.parse(cached) as CronogramaPausaRow[]) : [];
    } catch {
      return [];
    }
  });

  const [loading, setLoading] = useState<boolean>(() => {
    try {
      const cached = sessionStorage.getItem('austen_cached_machines');
      return !cached;
    } catch {
      return true;
    }
  });

  const [currentTimeSec, setCurrentTimeSec] = useState<number>(() => {
    const d = new Date();
    return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const d = new Date();
      setCurrentTimeSec(d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const carregarBaseDeDados = useCallback(async () => {
    try {
      const { mergedMachines, cronogramaPausas: pausasData } = await fetchStatusMaquinasData();
      if (pausasData) {
        setCronogramaPausas(pausasData);
        try {
          sessionStorage.setItem('austen_cached_pausas', JSON.stringify(pausasData));
        } catch {
          // Ignora erro de quota no sessionStorage
        }
      }
      setLocalMachines(mergedMachines);
      try {
        sessionStorage.setItem('austen_cached_machines', JSON.stringify(mergedMachines));
      } catch {
        // Ignora erro de quota no sessionStorage
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[StatusMaquinas] Aviso ao carregar base:', maskErrorMessage(msg));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void carregarBaseDeDados();

    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    const triggerDebouncedReload = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        void carregarBaseDeDados();
      }, 300);
    };

    const channel = supabase
      .channel('status_maquinas_realtime_definitive')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'austen_sessoes_estacao' }, triggerDebouncedReload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'maquinas' }, triggerDebouncedReload)
      .subscribe();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void carregarBaseDeDados();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      void supabase.removeChannel(channel);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [carregarBaseDeDados]);

  return {
    localMachines,
    cronogramaPausas,
    loading,
    currentTimeSec,
  };
}

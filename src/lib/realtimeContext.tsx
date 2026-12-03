import React, { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import type { Maquina, Apontamento, ShiftState, StatusOperacional, AddToastFn, RawMachineRow } from '../types/supervisao';
import {
  SHIFT_MAX_SECONDS,
  getAutoPauseReason,
  calculateRemainingShiftSeconds,
} from '../domain/turnoCalculator';
import { supabase } from './supabase';

interface RealtimeContextType {
  machines: Maquina[];
  apontamentos: Apontamento[];
  shiftState: ShiftState;
  simulatedTime: number; // Seconds since midnight
  clockSpeed: number; // Seconds per real second
  isDemoMode: boolean;
  setClockSpeed: (speed: number) => void;
  setSimulatedTime: (time: number) => void;
  setIsDemoMode: (val: boolean) => void;
  toggleManualPause: () => void;
  resetShift: () => void;
  simulateScan: (
    apontadora: string,
    machineNo: string,
    operadora: string,
    processo: string,
    qtd: number,
    status?: 'validado' | 'rejeitado' | 'analise'
  ) => void;
  updateMachineStatus: (machineId: string, status: StatusOperacional) => void;
  addToast: AddToastFn;
}

const RealtimeContext = createContext<RealtimeContextType | undefined>(undefined);

function safeParseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch (err) {
    console.warn('[RealtimeContext] Falha ao decodificar cache local:', err);
    return fallback;
  }
}

const SEED_MACHINES: Maquina[] = [
  { id: 'mq-01', numero: 'MQ-01', operadora: 'RICARDO NOGUEIRA', processo: 'CNC', status: 'produzindo', ultima_atualizacao: new Date().toISOString(), eficiencia: 96.2, pecas_produzidas: 145 },
  { id: 'mq-02', numero: 'MQ-02', operadora: 'PATRÍCIA VIANA', processo: 'Prensa', status: 'produzindo', ultima_atualizacao: new Date().toISOString(), eficiencia: 92.4, pecas_produzidas: 180 },
  { id: 'mq-03', numero: 'MQ-03', operadora: 'EDUARDO TAVARES', processo: 'Torquímetro', status: 'pausada', ultima_atualizacao: new Date().toISOString(), eficiencia: 88.1, pecas_produzidas: 98 },
  { id: 'mq-04', numero: 'MQ-04', operadora: 'VANESSA LEMOS', processo: 'CNC', status: 'produzindo', ultima_atualizacao: new Date().toISOString(), eficiencia: 95.0, pecas_produzidas: 132 },
  { id: 'mq-05', numero: 'MQ-05', operadora: 'FÁBIO MONTEIRO', processo: 'Teste', status: 'manutencao', ultima_atualizacao: new Date().toISOString(), eficiencia: 65.2, pecas_produzidas: 45 },
  { id: 'mq-06', numero: 'MQ-06', operadora: 'SIMONE BARRETO', processo: 'Solda', status: 'produzindo', ultima_atualizacao: new Date().toISOString(), eficiencia: 91.8, pecas_produzidas: 112 },
  { id: 'mq-07', numero: 'MQ-07', operadora: 'DIEGO VASQUES', processo: 'Usinagem', status: 'offline', ultima_atualizacao: new Date().toISOString(), eficiencia: 0.0, pecas_produzidas: 0 },
  { id: 'mq-08', numero: 'MQ-08', operadora: 'TATIANE MOURA', processo: 'CNC', status: 'produzindo', ultima_atualizacao: new Date().toISOString(), eficiencia: 98.1, pecas_produzidas: 154 },
];

const SEED_APONTAMENTOS: Apontamento[] = [
  { id: 'ap-1', timestamp: new Date(Date.now() - 5400000).toISOString(), apontadora: 'RENATO PAIVA (AP-01)', maquina: 'MQ-01', operadora: 'RICARDO NOGUEIRA', processo: 'CNC', quantidade: 24, status: 'validado' },
  { id: 'ap-2', timestamp: new Date(Date.now() - 4800000).toISOString(), apontadora: 'LUCIANA FARIAS (AP-02)', maquina: 'MQ-02', operadora: 'PATRÍCIA VIANA', processo: 'Prensa', quantidade: 30, status: 'validado' },
  { id: 'ap-3', timestamp: new Date(Date.now() - 4200000).toISOString(), apontadora: 'GUSTAVO PRADO (AP-03)', maquina: 'MQ-03', operadora: 'EDUARDO TAVARES', processo: 'Torquímetro', quantidade: 18, status: 'validado' },
  { id: 'ap-4', timestamp: new Date(Date.now() - 3600000).toISOString(), apontadora: 'RENATO PAIVA (AP-01)', maquina: 'MQ-04', operadora: 'VANESSA LEMOS', processo: 'CNC', quantidade: 22, status: 'validado' },
  { id: 'ap-5', timestamp: new Date(Date.now() - 3000000).toISOString(), apontadora: 'LUCIANA FARIAS (AP-02)', maquina: 'MQ-05', operadora: 'FÁBIO MONTEIRO', processo: 'Teste', quantidade: 28, status: 'rejeitado' },
  { id: 'ap-6', timestamp: new Date(Date.now() - 2400000).toISOString(), apontadora: 'GUSTAVO PRADO (AP-03)', maquina: 'MQ-08', operadora: 'TATIANE MOURA', processo: 'CNC', quantidade: 25, status: 'validado' },
  { id: 'ap-7', timestamp: new Date(Date.now() - 1800000).toISOString(), apontadora: 'RENATO PAIVA (AP-01)', maquina: 'MQ-06', operadora: 'SIMONE BARRETO', processo: 'Solda', quantidade: 32, status: 'validado' },
];

export const RealtimeProvider: React.FC<{ children: React.ReactNode; addToast: AddToastFn }> = ({
  children,
  addToast,
}) => {
  const [machines, setMachines] = useState<Maquina[]>(() =>
    safeParseJson<Maquina[]>(localStorage.getItem('austen_supervisao_machines'), SEED_MACHINES)
  );

  const [apontamentos, setApontamentos] = useState<Apontamento[]>(() =>
    safeParseJson<Apontamento[]>(localStorage.getItem('austen_supervisao_apontamentos'), SEED_APONTAMENTOS)
  );

  // Simulated Time: start shift at 07:00:00 (25200 seconds)
  const [simulatedTime, setSimulatedTime] = useState<number>(() => {
    const saved = localStorage.getItem('austen_simulated_time');
    const parsed = saved ? Number(saved) : 7 * 3600;
    return Number.isFinite(parsed) ? parsed : 7 * 3600;
  });

  const [clockSpeed, setClockSpeed] = useState<number>(1);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const [, setManualPause] = useState<boolean>(false);

  const [shiftState, setShiftState] = useState<ShiftState>(() =>
    safeParseJson<ShiftState>(localStorage.getItem('austen_shift_state'), {
      totalSeconds: SHIFT_MAX_SECONDS,
      remainingSeconds: SHIFT_MAX_SECONDS,
      isPaused: false,
      pauseReason: null,
    })
  );

  const machinesRef = useRef<Maquina[]>(machines);
  useEffect(() => {
    machinesRef.current = machines;
  }, [machines]);

  const clockSpeedRef = useRef<number>(clockSpeed);
  useEffect(() => {
    clockSpeedRef.current = clockSpeed;
  }, [clockSpeed]);

  // Save states to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('austen_supervisao_machines', JSON.stringify(machines));
    } catch (err) {
      console.warn('[RealtimeContext] Erro ao persistir máquinas:', err);
    }
  }, [machines]);

  useEffect(() => {
    try {
      localStorage.setItem('austen_supervisao_apontamentos', JSON.stringify(apontamentos));
    } catch (err) {
      console.warn('[RealtimeContext] Erro ao persistir apontamentos:', err);
    }
  }, [apontamentos]);

  useEffect(() => {
    try {
      localStorage.setItem('austen_simulated_time', String(simulatedTime));
    } catch (err) {
      console.warn('[RealtimeContext] Erro ao persistir horário simulado:', err);
    }
  }, [simulatedTime]);

  // Handle shift states and clock ticking sem recriar interval a cada segundo
  useEffect(() => {
    const timer = setInterval(() => {
      setSimulatedTime((prevSimTime) => {
        let nextSimTime = prevSimTime + clockSpeedRef.current;
        if (nextSimTime >= 24 * 3600) {
          nextSimTime = 0;
        }

        const isAutoPaused = getAutoPauseReason(nextSimTime) !== null;
        const nextRemaining = calculateRemainingShiftSeconds(nextSimTime);

        setShiftState(() => {
          const state: ShiftState = {
            totalSeconds: SHIFT_MAX_SECONDS,
            remainingSeconds: nextRemaining,
            isPaused: false,
            pauseReason: null,
          };
          try {
            localStorage.setItem('austen_shift_state', JSON.stringify(state));
          } catch {
            // Ignora falha de quota no storage
          }
          return state;
        });

        if (isAutoPaused) {
          setMachines((prev) =>
            prev.map((m) =>
              m.status === 'produzindo'
                ? { ...m, status: 'pausada', ultima_atualizacao: new Date().toISOString() }
                : m
            )
          );
        }

        return nextSimTime;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Hook to fetch machines in real time from vw_status_maquinas_tempo_real
  useEffect(() => {
    const fetchRealtimeMachines = async () => {
      try {
        const resDirect = await supabase.from('vw_status_maquinas_tempo_real').select('*');

        if (resDirect.error) {
          console.warn('[RealtimeContext] Aviso ao buscar status_tempo_real:', resDirect.error.message);
        }

        const data = (resDirect.data ?? null) as RawMachineRow[] | null;

        if (data && data.length > 0) {
          const mapped: Maquina[] = data.map((row) => {
            const numero = String(row.num_maquina || row.numero || row.maquina || '')
              .trim()
              .toUpperCase();
            const processo = String(row.tipo_maquina || row.tipo || row.processo || 'CADÊNCIA')
              .trim()
              .toUpperCase();
            const operadora = String(
              row.operadora_nome || row.operadora || row.operadora_ativa || row.nome_operadora || '-'
            )
              .trim()
              .toUpperCase();
            const pecas_produzidas = Number(
              row.pecas_acumuladas !== undefined
                ? row.pecas_acumuladas
                : row.pecas_produzidas !== undefined
                  ? row.pecas_produzidas
                  : 0
            );

            let status: StatusOperacional = 'offline';
            const rawStatus = String(row.status || '').trim().toLowerCase();
            if (rawStatus.includes('produzindo') || rawStatus === 'ativo' || rawStatus === 'verde') {
              status = 'produzindo';
            } else if (rawStatus.includes('pausada') || rawStatus.includes('parada') || rawStatus === 'amarelo') {
              status = 'pausada';
            } else if (rawStatus.includes('manutencao') || rawStatus === 'vermelho') {
              status = 'manutencao';
            }

            return {
              id: numero,
              numero,
              operadora,
              processo,
              status,
              ultima_atualizacao: row.ultima_atualizacao || row.created_at || new Date().toISOString(),
              eficiencia: 0,
              pecas_produzidas,
            };
          });

          const getStatusWeight = (st: StatusOperacional): number => {
            if (st === 'produzindo') return 0;
            if (st === 'pausada') return 1;
            if (st === 'manutencao') return 2;
            return 3;
          };

          mapped.sort((a, b) => {
            const wA = getStatusWeight(a.status);
            const wB = getStatusWeight(b.status);
            if (wA !== wB) return wA - wB;
            const numA = parseInt(a.numero.replace(/\D/g, ''), 10) || 0;
            const numB = parseInt(b.numero.replace(/\D/g, ''), 10) || 0;
            return numA - numB;
          });

          setMachines(mapped);
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        console.warn('[RealtimeContext] Aviso ao buscar status_tempo_real:', msg);
      }
    };

    fetchRealtimeMachines();

    const channel = supabase
      .channel('realtime_context_machines')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'status_tempo_real_maquinas' }, () => {
        fetchRealtimeMachines();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sessoes_ativas_terminal' }, () => {
        fetchRealtimeMachines();
      })
      .subscribe();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchRealtimeMachines();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      supabase.removeChannel(channel);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Standalone mock realtime channel integration
  useEffect(() => {
    const apontamentosChannel = supabase
      .channel('schema-db-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'apontamentos' }, (payload) => {
        const newAp = payload.new as Apontamento;
        setApontamentos((prev) => {
          if (prev.some((a) => a.id === newAp.id)) return prev;
          addToast(`Novo apontamento recebido via Supabase: Maq ${newAp.maquina}`, 'success');
          return [newAp, ...prev];
        });

        setMachines((prev) =>
          prev.map((m) => {
            if (m.numero.toLowerCase() === newAp.maquina.toLowerCase()) {
              const count = newAp.status === 'validado' ? newAp.quantidade : 0;
              return {
                ...m,
                pecas_produzidas: m.pecas_produzidas + count,
                status: 'produzindo',
                ultima_atualizacao: new Date().toISOString(),
              };
            }
            return m;
          })
        );
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'maquinas' }, (payload) => {
        const updatedM = payload.new as Maquina;
        setMachines((prev) => prev.map((m) => (m.id === updatedM.id ? { ...m, ...updatedM } : m)));
        addToast(`Status da Máquina ${updatedM.numero} atualizado via Supabase.`, 'info');
      })
      .subscribe();

    return () => {
      supabase.removeChannel(apontamentosChannel);
    };
  }, [addToast]);

  const simulateScan = useCallback(
    (
      apontadora: string,
      machineNo: string,
      operadora: string,
      processo: string,
      qtd: number,
      status: 'validado' | 'rejeitado' | 'analise' = 'validado'
    ) => {
      const newAp: Apontamento = {
        id: `ap-sim-${Math.random().toString().substring(2, 11)}`,
        timestamp: new Date().toISOString(),
        apontadora,
        maquina: machineNo,
        operadora,
        processo,
        quantidade: qtd,
        status,
      };

      setApontamentos((prev) => [newAp, ...prev]);

      setMachines((prev) =>
        prev.map((m) => {
          if (m.numero.toLowerCase().trim() === machineNo.toLowerCase().trim()) {
            const addedPieces = status === 'validado' ? qtd : 0;
            const computedEficiencia = Math.round((88 + Math.random() * 11) * 10) / 10;

            return {
              ...m,
              pecas_produzidas: m.pecas_produzidas + addedPieces,
              status: 'produzindo',
              eficiencia: computedEficiencia,
              ultima_atualizacao: new Date().toISOString(),
            };
          }
          return m;
        })
      );

      if (status === 'validado') {
        addToast(`Leitura Apontada: +${qtd} Peças na Máquina ${machineNo}!`, 'success');
      } else {
        addToast(`Alerta de Refugo: ${qtd} Peças REJEITADAS na Máquina ${machineNo}!`, 'error');
      }

      const saveToSupabase = async () => {
        try {
          const { error } = await supabase.from('apontamentos_producao').insert([
            {
              apontadora,
              maquina: machineNo,
              operadora,
              processo,
              quantidade: qtd,
              status,
            },
          ]);
          if (error) throw error;
        } catch (err) {
          console.warn('[RealtimeContext] Falha ao espelhar simulação no Supabase:', err);
        }
      };
      void saveToSupabase();
    },
    [addToast]
  );

  // Periodic simulated scans generator (only active in explicit demo mode)
  useEffect(() => {
    if (!isDemoMode || shiftState.isPaused) return;

    const interval = setInterval(() => {
      const activeMachines = machinesRef.current.filter((m) => m.status === 'produzindo');
      if (activeMachines.length === 0) return;

      const randMachine = activeMachines[Math.floor(Math.random() * activeMachines.length)];
      const randQtd = Math.floor(Math.random() * 12) + 12;

      const pointingOperators = ['MARA SOUZA (AP-01)', 'SILVIA COSTA (AP-02)', 'PATRÍCIA DIAS (AP-03)'];
      const randPointer = pointingOperators[Math.floor(Math.random() * pointingOperators.length)];
      const randStatus = Math.random() < 0.08 ? 'rejeitado' : 'validado';

      simulateScan(
        randPointer,
        randMachine.numero,
        randMachine.operadora,
        randMachine.processo,
        randQtd,
        randStatus
      );
    }, 20000);

    return () => clearInterval(interval);
  }, [isDemoMode, shiftState.isPaused, simulateScan]);

  const updateMachineStatus = useCallback(
    (machineId: string, status: StatusOperacional) => {
      setMachines((prev) =>
        prev.map((m) =>
          m.id === machineId ? { ...m, status, ultima_atualizacao: new Date().toISOString() } : m
        )
      );

      const targetMac = machinesRef.current.find((m) => m.id === machineId);
      if (targetMac) {
        addToast(`Máquina ${targetMac.numero} agora está em estado [${status.toUpperCase()}].`, 'info');
      }
    },
    [addToast]
  );

  const toggleManualPause = useCallback(() => {
    setManualPause((prev) => {
      const next = !prev;
      addToast(
        next ? 'Turno pausado manualmente pelo supervisor.' : 'Turno retomado pelo supervisor.',
        'info'
      );
      return next;
    });
  }, [addToast]);

  const resetShift = useCallback(() => {
    setShiftState({
      totalSeconds: SHIFT_MAX_SECONDS,
      remainingSeconds: SHIFT_MAX_SECONDS,
      isPaused: false,
      pauseReason: null,
    });
    setSimulatedTime(7 * 3600);
    setManualPause(false);

    setMachines((prev) =>
      prev.map((m) => ({
        ...m,
        pecas_produzidas: m.numero === 'MQ-07' ? 0 : Math.floor(Math.random() * 50) + 40,
        status: m.numero === 'MQ-07' ? 'offline' : m.numero === 'MQ-05' ? 'manutencao' : 'produzindo',
        eficiencia: m.numero === 'MQ-07' ? 0 : Math.round((85 + Math.random() * 14) * 10) / 10,
        ultima_atualizacao: new Date().toISOString(),
      }))
    );

    addToast('Turno de Trabalho Reiniciado! Contagem de peças e relógio limpos.', 'success');
  }, [addToast]);

  const contextValue = useMemo<RealtimeContextType>(
    () => ({
      machines,
      apontamentos,
      shiftState,
      simulatedTime,
      clockSpeed,
      isDemoMode,
      setClockSpeed,
      setSimulatedTime,
      setIsDemoMode,
      toggleManualPause,
      resetShift,
      simulateScan,
      updateMachineStatus,
      addToast,
    }),
    [
      machines,
      apontamentos,
      shiftState,
      simulatedTime,
      clockSpeed,
      isDemoMode,
      toggleManualPause,
      resetShift,
      simulateScan,
      updateMachineStatus,
      addToast,
    ]
  );

  return <RealtimeContext.Provider value={contextValue}>{children}</RealtimeContext.Provider>;
};

export const useRealtime = (): RealtimeContextType => {
  const context = useContext(RealtimeContext);
  if (!context) {
    throw new Error('useRealtime must be used within a RealtimeProvider');
  }
  return context;
};

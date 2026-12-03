import { useRealtime } from '../lib/realtimeContext';
import StatusMaquinas from './StatusMaquinas';

export default function PainelBordo() {
  const { machines } = useRealtime();

  return (
    <div className="flex-1 p-4 md:p-6 lg:p-8 space-y-6 md:space-y-8" id="painel-bordo-view">
      {/* HEADER DA PÁGINA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-900/50">
        <div>
          <h2 className="font-sans text-xl font-black uppercase tracking-widest text-[#7B2CBF]">
            Painel Geral
          </h2>
          <p className="text-zinc-500 text-xs font-sans uppercase tracking-widest mt-1">
            Controle em Tempo Real
          </p>
        </div>
      </div>

      {/* CENTRAL AREA: FULL WIDTH STATUS DE MÁQUINAS EXCEL LIST */}
      <StatusMaquinas machines={machines} />
    </div>
  );
}

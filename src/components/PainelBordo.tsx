import { useRealtime } from '../lib/realtimeContext';
import StatusMaquinas from './StatusMaquinas';

export default function PainelBordo() {
  const { machines } = useRealtime();

  return (
    <div
      className="flex-1 p-4 md:p-6 lg:p-8 flex flex-col gap-6 bg-[#EAE7DF] text-[#182026]"
      id="painel-bordo-view"
    >
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#D6D1C6]">
        <div className="min-w-0">
          <h1 className="austen-display text-2xl md:text-3xl font-semibold text-[#182026] leading-tight">
            Torre de Controle
          </h1>
          <p className="text-sm text-[#4A5560] mt-1">
            Acompanhamento ao vivo das estações de montagem e volume produzido no turno.
          </p>
        </div>
      </header>

      <StatusMaquinas machines={machines} />
    </div>
  );
}

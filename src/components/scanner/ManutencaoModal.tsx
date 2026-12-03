import { motion, AnimatePresence } from 'motion/react';
import { Check, Loader2, Wrench } from 'lucide-react';

interface ManutencaoModalProps {
  isOpen: boolean;
  numMaquina?: string;
  manutencaoDesc: string;
  isSaving: boolean;
  onChangeDesc: (val: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}

export function ManutencaoModal({
  isOpen,
  numMaquina,
  manutencaoDesc,
  isSaving,
  onChangeDesc,
  onClose,
  onConfirm,
}: ManutencaoModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md bg-[#18181b] border border-amber-500/50 rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center gap-2 text-amber-400 font-mono font-bold text-sm uppercase">
              <Wrench size={18} />
              <span>Registrar Chamado de Manutenção</span>
            </div>
            <p className="text-xs text-zinc-400">
              A máquina {numMaquina} será sinalizada como pendente de manutenção.
            </p>
            <textarea
              value={manutencaoDesc}
              onChange={(e) => onChangeDesc(e.target.value)}
              placeholder="Descreva o defeito da máquina..."
              rows={3}
              className="w-full bg-zinc-900 border border-zinc-700 focus:border-amber-500 rounded-xl p-3 text-xs font-mono text-white outline-none"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-zinc-700 text-zinc-300 hover:bg-zinc-800 text-xs font-mono uppercase cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={onConfirm}
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-mono font-black uppercase cursor-pointer flex items-center gap-1.5"
              >
                {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                <span>Confirmar Chamado</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

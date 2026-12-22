import { motion, AnimatePresence } from 'motion/react';
import { Check, CheckCircle2, Loader2, PowerOff, Sparkles, Wrench, X } from 'lucide-react';
import type { LadoProducao, SessaoTrabalhoScanner } from '../../types/scanner';

interface ScenarioBModalProps {
  activeSession: SessaoTrabalhoScanner | null;
  isSaving: boolean;
  prodConforme: number | '';
  refugo: number | '';
  retrabalhoProprio: number | '';
  retrabalhoTerceiro: number | '';
  cenarioBLote: string;
  cenarioBLado: LadoProducao;
  cenarioBHorarioTermino: string;
  cenarioBObservacao: string;
  onClose: () => void;
  onOpenManutencao: () => void;
  onSave: (mudarProcesso: boolean, finalizarProcesso: boolean) => void;
  onChangeProdConforme: (val: number | '') => void;
  onChangeRefugo: (val: number | '') => void;
  onChangeRetrabalhoProprio: (val: number | '') => void;
  onChangeRetrabalhoTerceiro: (val: number | '') => void;
  onChangeLote: (val: string) => void;
  onChangeLado: (val: LadoProducao) => void;
  onChangeHorarioTermino: (val: string) => void;
  onChangeObservacao: (val: string) => void;
}

export function ScenarioBModal({
  activeSession,
  isSaving,
  prodConforme,
  refugo,
  retrabalhoProprio,
  retrabalhoTerceiro,
  cenarioBLote,
  cenarioBLado,
  cenarioBHorarioTermino,
  cenarioBObservacao,
  onClose,
  onOpenManutencao,
  onSave,
  onChangeProdConforme,
  onChangeRefugo,
  onChangeRetrabalhoProprio,
  onChangeRetrabalhoTerceiro,
  onChangeLote,
  onChangeLado,
  onChangeHorarioTermino,
  onChangeObservacao,
}: ScenarioBModalProps) {
  return (
    <AnimatePresence>
      {activeSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#F7F5F0] backdrop-blur-sm overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="w-full max-w-xl bg-[#F7F5F0] border border-[#D6D1C6] rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col gap-4 my-8 relative"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#D6D1C6]">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-emerald-950/60 border border-emerald-800/50 rounded-xl text-emerald-400">
                  <CheckCircle2 size={20} />
                </span>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold block">
                    APONTAMENTO DE PRODUÇÃO • MÁQUINA ATIVA
                  </span>
                  <h3 className="text-lg font-black font-sans uppercase text-[#182026]">
                    Máquina {activeSession.num_maquina} • {activeSession.operadora_nome}
                  </h3>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 text-[#64748B] hover:text-[#182026] rounded-lg hover:bg-[#E5E1D8] transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl p-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
              <div>
                <span className="text-[#64748B] block text-[10px] uppercase">Operação</span>
                <span className="text-[#182026] font-bold truncate block">{activeSession.operacao_nome}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[10px] uppercase">Lote Atual</span>
                <span className="text-[#182026] font-bold">{activeSession.lote || '-'}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[10px] uppercase">Início</span>
                <span className="text-emerald-400 font-bold">
                  {activeSession.horario_inicio?.slice(0, 5) || '-'}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[10px] uppercase">Código</span>
                <span className="text-purple-400 font-bold">{activeSession.codigo_manual_curto || '-'}</span>
              </div>
            </div>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-xl p-3.5">
                <label className="text-xs font-mono font-black text-emerald-400 uppercase tracking-wider block mb-1.5">
                  Peças Conformes Produzidas *
                </label>
                <input
                  type="number"
                  min="0"
                  value={prodConforme}
                  onChange={(e) => onChangeProdConforme(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="Quantidade de peças boas"
                  className="w-full bg-[#F7F5F0] border border-emerald-500/50 focus:border-emerald-400 rounded-xl px-4 py-3 text-lg font-mono font-black text-[#182026] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[11px] font-mono font-bold text-rose-400 uppercase block mb-1">
                    Refugo (Peças)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={refugo}
                    onChange={(e) => onChangeRefugo(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="0"
                    className="w-full bg-[#F7F5F0] border border-rose-900/50 focus:border-rose-500 rounded-xl px-3 py-2 text-sm font-mono text-[#182026] outline-none font-bold"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-mono font-bold text-amber-400 uppercase block mb-1">
                    Retrabalho Próprio
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={retrabalhoProprio}
                    onChange={(e) => onChangeRetrabalhoProprio(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="0"
                    className="w-full bg-[#F7F5F0] border border-amber-900/50 focus:border-amber-500 rounded-xl px-3 py-2 text-sm font-mono text-[#182026] outline-none font-bold"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-mono font-bold text-amber-400 uppercase block mb-1">
                    Retrabalho Terceiro
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={retrabalhoTerceiro}
                    onChange={(e) => onChangeRetrabalhoTerceiro(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="0"
                    className="w-full bg-[#F7F5F0] border border-amber-900/50 focus:border-amber-500 rounded-xl px-3 py-2 text-sm font-mono text-[#182026] outline-none font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono font-bold text-[#64748B] uppercase tracking-wider block mb-1">
                    Lote da Contagem
                  </label>
                  <input
                    type="text"
                    value={cenarioBLote}
                    onChange={(e) => onChangeLote(e.target.value.toUpperCase())}
                    placeholder="Lote atual"
                    className="w-full bg-[#F7F5F0] border border-[#C2BCB0] focus:border-[#7B2CBF] rounded-xl px-3.5 py-2.5 text-xs font-mono text-[#182026] outline-none uppercase font-bold"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono font-bold text-[#64748B] uppercase tracking-wider block mb-1">
                    Horário de Término
                  </label>
                  <input
                    type="time"
                    value={cenarioBHorarioTermino}
                    onChange={(e) => onChangeHorarioTermino(e.target.value)}
                    className="w-full bg-[#F7F5F0] border border-[#C2BCB0] focus:border-[#7B2CBF] rounded-xl px-3.5 py-2 text-xs font-mono text-[#182026] outline-none font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-mono font-bold text-[#64748B] uppercase tracking-wider block mb-1">
                  Série
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Esquerdo', 'Único', 'Direito'] as const).map((ld) => (
                    <button
                      key={ld}
                      type="button"
                      onClick={() => onChangeLado(ld)}
                      className={`py-2 rounded-lg text-xs font-mono font-bold uppercase transition-all cursor-pointer border ${
                        cenarioBLado === ld
                          ? 'bg-[#7B2CBF] text-[#182026] border-[#9d4edd]'
                          : 'bg-[#F7F5F0] text-[#64748B] border-[#C2BCB0] hover:text-[#182026]'
                      }`}
                    >
                      {ld}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-mono font-bold text-[#64748B] uppercase tracking-wider block mb-1">
                  Observação do Lançamento
                </label>
                <input
                  type="text"
                  value={cenarioBObservacao}
                  onChange={(e) => onChangeObservacao(e.target.value)}
                  placeholder="Opcional..."
                  maxLength={150}
                  className="w-full bg-[#F7F5F0] border border-[#C2BCB0] focus:border-[#7B2CBF] rounded-xl px-3.5 py-2 text-xs font-mono text-[#182026] outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-3 border-t border-[#D6D1C6]">
              <div className="flex flex-col sm:flex-row items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onOpenManutencao}
                  className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl border border-amber-800/60 bg-amber-950/30 text-amber-300 hover:bg-amber-900/50 text-xs font-mono font-bold uppercase transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Wrench size={14} />
                  <span>Manutenção</span>
                </button>

                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => onSave(false, true)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-rose-800/60 bg-rose-950/30 text-rose-300 hover:bg-rose-900/50 text-xs font-mono font-bold uppercase transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <PowerOff size={14} />
                  <span>Encerrar Máquina</span>
                </button>

                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => onSave(true, false)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-purple-800/60 bg-purple-950/40 text-purple-300 hover:bg-purple-900/60 text-xs font-mono font-bold uppercase transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Sparkles size={14} />
                  <span>Trocar Processo</span>
                </button>

                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => onSave(false, false)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#7B2CBF] hover:bg-[#9d4edd] disabled:opacity-40 text-[#182026] text-xs font-mono font-black uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-purple-950/40"
                >
                  {isSaving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
                  <span>Salvar e Continuar</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

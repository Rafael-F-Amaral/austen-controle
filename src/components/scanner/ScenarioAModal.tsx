import { motion, AnimatePresence } from 'motion/react';
import { Check, Cpu, Loader2, X } from 'lucide-react';
import type { LadoProducao, OperacaoCatalogoItem } from '../../types/scanner';

interface ScenarioAModalProps {
  isOpen: boolean;
  isSaving: boolean;
  formMaquina: string;
  formOperadora: string;
  operadoraSearchQuery: string;
  showOperadoraDropdown: boolean;
  operadorasFiltradas: string[];
  formOperacao: string;
  operacaoSearchQuery: string;
  showOperacaoDropdown: boolean;
  operacoesFiltradas: OperacaoCatalogoItem[];
  formLote: string;
  formTipoMaquina: string;
  formLado: LadoProducao;
  formHoraInicio: string;
  formObservacao: string;
  onClose: () => void;
  onSave: () => void;
  onChangeOperadoraQuery: (val: string) => void;
  onSelectOperadora: (val: string) => void;
  onSetShowOperadoraDropdown: (val: boolean) => void;
  onChangeOperacaoQuery: (val: string) => void;
  onSelectOperacao: (item: OperacaoCatalogoItem) => void;
  onSetShowOperacaoDropdown: (val: boolean) => void;
  onChangeLote: (val: string) => void;
  onChangeTipoMaquina: (val: string) => void;
  onChangeLado: (val: LadoProducao) => void;
  onChangeHoraInicio: (val: string) => void;
  onChangeObservacao: (val: string) => void;
}

export function ScenarioAModal({
  isOpen,
  isSaving,
  formMaquina,
  formOperadora,
  operadoraSearchQuery,
  showOperadoraDropdown,
  operadorasFiltradas,
  formOperacao,
  operacaoSearchQuery,
  showOperacaoDropdown,
  operacoesFiltradas,
  formLote,
  formTipoMaquina,
  formLado,
  formHoraInicio,
  formObservacao,
  onClose,
  onSave,
  onChangeOperadoraQuery,
  onSelectOperadora,
  onSetShowOperadoraDropdown,
  onChangeOperacaoQuery,
  onSelectOperacao,
  onSetShowOperacaoDropdown,
  onChangeLote,
  onChangeTipoMaquina,
  onChangeLado,
  onChangeHoraInicio,
  onChangeObservacao,
}: ScenarioAModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#F7F5F0] backdrop-blur-sm overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="w-full max-w-xl bg-[#F7F5F0] border border-[#D6D1C6] rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col gap-4 my-8 relative"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#D6D1C6]">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-purple-950/60 border border-purple-800/50 rounded-xl text-purple-400">
                  <Cpu size={20} />
                </span>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#a855f7] font-bold block">
                    NOVO PROCESSO • TERMINAL
                  </span>
                  <h3 className="text-lg font-black font-sans uppercase text-[#182026]">
                    Máquina {formMaquina}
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

            <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
              <div className="relative">
                <label className="text-xs font-mono font-bold text-[#64748B] uppercase tracking-wider block mb-1">
                  Operadora *
                </label>
                <input
                  type="text"
                  value={operadoraSearchQuery}
                  onChange={(e) => onChangeOperadoraQuery(e.target.value.toUpperCase())}
                  onFocus={() => onSetShowOperadoraDropdown(true)}
                  placeholder="Digite ou selecione o operador(a)"
                  className="w-full bg-[#F7F5F0] border border-[#C2BCB0] focus:border-[#7B2CBF] rounded-xl px-3.5 py-2.5 text-xs font-mono text-[#182026] outline-none uppercase font-bold"
                />
                {showOperadoraDropdown && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => onSetShowOperadoraDropdown(false)} />
                    <div className="absolute top-full left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl shadow-sm z-20 p-1.5 space-y-1">
                      {operadorasFiltradas.length === 0 ? (
                        <div className="p-2 text-center text-xs font-mono text-[#64748B]">
                          Nenhuma operadora encontrada
                        </div>
                      ) : (
                        operadorasFiltradas.map((op) => (
                          <div
                            key={op}
                            onClick={() => onSelectOperadora(op)}
                            className={`p-2 rounded-lg text-xs font-mono font-bold cursor-pointer transition-colors ${
                              formOperadora === op ? 'bg-[#7B2CBF] text-[#182026]' : 'hover:bg-[#E5E1D8] text-[#334155]'
                            }`}
                          >
                            {op}
                          </div>
                        ))
                      )}
                    </div>
                  </>
                )}
              </div>

              <div className="relative">
                <label className="text-xs font-mono font-bold text-[#64748B] uppercase tracking-wider block mb-1">
                  Operação / Processo *
                </label>
                <input
                  type="text"
                  value={operacaoSearchQuery}
                  onChange={(e) => onChangeOperacaoQuery(e.target.value.toUpperCase())}
                  onFocus={() => onSetShowOperacaoDropdown(true)}
                  placeholder="Digite ou selecione a operação"
                  className="w-full bg-[#F7F5F0] border border-[#C2BCB0] focus:border-[#7B2CBF] rounded-xl px-3.5 py-2.5 text-xs font-mono text-[#182026] outline-none uppercase font-bold"
                />
                {showOperacaoDropdown && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => onSetShowOperacaoDropdown(false)} />
                    <div className="absolute top-full left-0 right-0 mt-1 max-h-52 overflow-y-auto bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl shadow-sm z-20 p-1.5 space-y-1">
                      {operacoesFiltradas.length === 0 ? (
                        <div className="p-2 text-center text-xs font-mono text-[#64748B]">
                          Nenhuma operação encontrada
                        </div>
                      ) : (
                        operacoesFiltradas.map((item) => (
                          <div
                            key={item.operacao_nome}
                            onClick={() => onSelectOperacao(item)}
                            className={`p-2 rounded-lg text-xs font-mono font-bold cursor-pointer transition-colors flex items-center justify-between ${
                              formOperacao === item.operacao_nome
                                ? 'bg-[#7B2CBF] text-[#182026]'
                                : 'hover:bg-[#E5E1D8] text-[#334155]'
                            }`}
                          >
                            <span>{item.operacao_nome}</span>
                            <span className="text-[10px] text-[#64748B] uppercase px-1.5 py-0.5 rounded bg-[#EAE7DF]">
                              {item.categoria_nome}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono font-bold text-[#64748B] uppercase tracking-wider block mb-1">
                    Lote *
                  </label>
                  <input
                    type="text"
                    value={formLote}
                    onChange={(e) => onChangeLote(e.target.value.toUpperCase())}
                    placeholder="Ex: 5040, 102"
                    className="w-full bg-[#F7F5F0] border border-[#C2BCB0] focus:border-[#7B2CBF] rounded-xl px-3.5 py-2.5 text-xs font-mono text-[#182026] outline-none uppercase font-bold"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono font-bold text-[#64748B] uppercase tracking-wider block mb-1">
                    Tipo de Máquina
                  </label>
                  <select
                    value={formTipoMaquina}
                    onChange={(e) => onChangeTipoMaquina(e.target.value)}
                    className="w-full bg-[#F7F5F0] border border-[#C2BCB0] focus:border-[#7B2CBF] rounded-xl px-3 py-2.5 text-xs font-mono text-[#182026] outline-none uppercase font-bold"
                  >
                    <option value="CNC">CNC</option>
                    <option value="Prensa">Prensa</option>
                    <option value="Torquímetro">Torquímetro</option>
                    <option value="Solda">Solda</option>
                    <option value="Teste">Teste</option>
                    <option value="Usinagem">Usinagem</option>
                    <option value="Elétrica">Elétrica</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono font-bold text-[#64748B] uppercase tracking-wider block mb-1">
                    Série de Produção
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['Esquerdo', 'Único', 'Direito'] as const).map((ld) => (
                      <button
                        key={ld}
                        type="button"
                        onClick={() => onChangeLado(ld)}
                        className={`py-2 rounded-lg text-xs font-mono font-bold uppercase transition-all cursor-pointer border ${
                          formLado === ld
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
                    Horário de Início
                  </label>
                  <input
                    type="time"
                    value={formHoraInicio}
                    onChange={(e) => onChangeHoraInicio(e.target.value)}
                    className="w-full bg-[#F7F5F0] border border-[#C2BCB0] focus:border-[#7B2CBF] rounded-xl px-3.5 py-2 text-xs font-mono text-[#182026] outline-none font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-mono font-bold text-[#64748B] uppercase tracking-wider block mb-1">
                  Observação (Opcional)
                </label>
                <input
                  type="text"
                  value={formObservacao}
                  onChange={(e) => onChangeObservacao(e.target.value)}
                  placeholder="Alguma observação relevante..."
                  maxLength={150}
                  className="w-full bg-[#F7F5F0] border border-[#C2BCB0] focus:border-[#7B2CBF] rounded-xl px-3.5 py-2 text-xs font-mono text-[#182026] outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#D6D1C6]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-[#C2BCB0] text-[#334155] hover:bg-[#E5E1D8] text-xs font-mono font-bold uppercase transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={onSave}
                className="px-5 py-2.5 rounded-xl bg-[#7B2CBF] hover:bg-[#9d4edd] disabled:opacity-40 text-[#182026] text-xs font-mono font-black uppercase transition-all cursor-pointer flex items-center gap-1.5 shadow-lg shadow-purple-950/40"
              >
                {isSaving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
                <span>Iniciar Processo</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

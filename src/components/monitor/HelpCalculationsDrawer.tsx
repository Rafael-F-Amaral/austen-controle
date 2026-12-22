import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, HelpCircle, X } from 'lucide-react';

interface HelpCalculationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HelpCalculationsDrawer({ isOpen, onClose }: HelpCalculationsDrawerProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#E5E1D8] backdrop-blur-sm"
          />
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="w-screen max-w-md bg-[#F7F5F0] border-l border-purple-900/50 shadow-sm flex flex-col justify-between"
            >
              {/* Header Drawer */}
              <div className="p-5 border-b border-[#D6D1C6] flex items-center justify-between bg-[#F7F5F0]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-purple-950/80 border border-purple-600/50 flex items-center justify-center text-purple-300">
                    <HelpCircle size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#182026] uppercase tracking-wider">
                      Cálculos do Gráfico
                    </h3>
                    <p className="text-[11px] text-[#64748B] font-mono">
                      Guia explicativo das métricas de produção
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 text-[#64748B] hover:text-[#182026] rounded-lg hover:bg-[#E5E1D8] transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Conteúdo Explicativo */}
              <div className="p-5 flex-1 overflow-y-auto flex flex-col gap-4 text-xs text-[#334155] leading-relaxed font-sans">
                {/* Bloco 1: Média T30 */}
                <div className="p-4 rounded-xl bg-[#F7F5F0] border border-amber-500/30 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-amber-400 font-bold uppercase tracking-wider text-xs">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    <span>MÉDIA T30 (Linha Laranja / Meta Padrão)</span>
                  </div>
                  <p className="text-[#334155]">
                    A linha laranja representa o <strong>acumulado teórico de peças esperadas</strong>{' '}
                    para o processo em cada hora do turno, com base na cadência meta cadastrada (ex:
                    85 PPH).
                  </p>
                  <div className="bg-[#EFECE4] p-2.5 rounded-lg border border-[#D6D1C6] font-mono text-[11px] text-amber-300/90">
                    Meta Acumulada = Horas Úteis Trabalhadas × Meta Cadastrada (PPH)
                  </div>
                  <p className="text-[#64748B] text-[11px]">
                    <em>Exemplo:</em> Das 07h às 14h (descontando 1h de almoço = 6h úteis), a meta
                    de 85 PPH projeta um acumulado de <strong>510 a 567 peças</strong>.
                  </p>
                </div>

                {/* Bloco 2: PPH Real da Operadora */}
                <div className="p-4 rounded-xl bg-[#F7F5F0] border border-purple-500/30 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-purple-400 font-bold uppercase tracking-wider text-xs">
                    <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                    <span>PPH REAL DA OPERADORA (Média do Dia)</span>
                  </div>
                  <p className="text-[#334155]">
                    Indica a taxa real média de <strong>Peças Por Hora</strong> que a operadora
                    produziu durante todo o tempo ativo de trabalho no dia.
                  </p>
                  <div className="bg-[#EFECE4] p-2.5 rounded-lg border border-[#D6D1C6] font-mono text-[11px] text-purple-300/90">
                    PPH Real = Total de Peças Conformes ÷ Horas Ativas de Produção
                  </div>
                </div>

                {/* Bloco 3: Evolução Acumulada por Hora */}
                <div className="p-4 rounded-xl bg-[#F7F5F0] border border-sky-500/30 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-sky-400 font-bold uppercase tracking-wider text-xs">
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                    <span>EVOLUÇÃO ACUMULADA POR HORA</span>
                  </div>
                  <p className="text-[#334155]">
                    Cada ponto no gráfico (07h, 08h, 09h... até 17h) mostra a{' '}
                    <strong>soma total de peças conformes</strong> que aquela operadora já havia
                    finalizado até aquele horário.
                  </p>
                  <ul className="list-disc list-inside text-[#64748B] text-[11px] space-y-1">
                    <li>
                      <strong>Linha acima da Meta Laranja:</strong> Operadora está produzindo acima
                      do esperado.
                    </li>
                    <li>
                      <strong>Linha colada na Meta Laranja:</strong> Operadora está no ritmo exato da
                      cadência.
                    </li>
                    <li>
                      <strong>Linha abaixo da Meta Laranja:</strong> Operadora está abaixo da meta
                      cadastrada.
                    </li>
                  </ul>
                </div>

                {/* Bloco 4: Desconto de Refugo e Retrabalho */}
                <div className="p-4 rounded-xl bg-[#F7F5F0] border border-emerald-500/30 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold uppercase tracking-wider text-xs">
                    <CheckCircle2 size={14} />
                    <span>PEÇAS CONFORMES (Produção Válida)</span>
                  </div>
                  <p className="text-[#334155]">
                    Para garantir precisão, todas as peças exibidas no gráfico desconsideram refugos
                    e retrabalhos próprios:
                  </p>
                  <div className="bg-[#EFECE4] p-2.5 rounded-lg border border-[#D6D1C6] font-mono text-[11px] text-emerald-300/90">
                    Conformes = Peças Totais - (Refugos + Retrabalhos Próprios)
                  </div>
                </div>
              </div>

              {/* Footer Drawer */}
              <div className="p-4 border-t border-[#D6D1C6] bg-[#F7F5F0] flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg"
                >
                  Entendi
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}

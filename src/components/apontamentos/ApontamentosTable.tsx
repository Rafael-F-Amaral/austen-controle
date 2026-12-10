import React from 'react';
import { Check, CheckCircle2, ChevronRight, Copy } from 'lucide-react';
import { getApontamentoCategoryBadgeStyle } from '../../domain/categoryStyles';
import type { ApontamentoItem } from '../../domain/apontamentosBuilder';
import { SortableTh } from '../shared/SortableTh';

export type ApontamentoSortField =
  | 'codigo'
  | 'data'
  | 'processo'
  | 'categoria'
  | 'operadora'
  | 'maquina'
  | 'conforme'
  | 'refugo'
  | 'retraProprio'
  | 'retraTerceiro'
  | 'total'
  | 'pph'
  | 'status';

interface ApontamentosTableProps {
  sortedApontamentos: ApontamentoItem[];
  sortField: ApontamentoSortField;
  sortDirection: 'asc' | 'desc';
  expandedItemIds: Set<string>;
  copiedCode: string | null;
  filterDate: string;
  metrics: {
    totalConf: number;
    totalRef: number;
    totalPcs: number;
  };
  onSort: (field: ApontamentoSortField) => void;
  onToggleExpand: (id: string) => void;
  onCopy: (code: string, e: React.MouseEvent) => void;
  onResetFilters: () => void;
}

export function ApontamentosTable({
  sortedApontamentos,
  sortField,
  sortDirection,
  expandedItemIds,
  copiedCode,
  filterDate,
  metrics,
  onSort,
  onToggleExpand,
  onCopy,
  onResetFilters,
}: ApontamentosTableProps) {
  return (
    <div className="w-full bg-[#0a0b10] border border-zinc-800/90 rounded-xl overflow-hidden shadow-2xl flex flex-col">
      <div className="w-full overflow-x-auto max-h-[660px] overflow-y-auto relative">
        <table className="w-full table-fixed border-collapse font-sans text-xs">
          <colgroup>
            <col style={{ width: '9.5%' }} />
            <col style={{ width: '10%' }} />
            <col style={{ width: '17%' }} />
            <col style={{ width: '11%' }} />
            <col style={{ width: '8.5%' }} />
            <col style={{ width: '7.5%' }} />
            <col style={{ width: '5.5%' }} />
            <col style={{ width: '4%' }} />
            <col style={{ width: '4%' }} />
            <col style={{ width: '4%' }} />
            <col style={{ width: '5.5%' }} />
            <col style={{ width: '5.5%' }} />
            <col style={{ width: '8.5%' }} />
          </colgroup>

          <thead className="sticky top-0 z-20 bg-[#12141c] border-b-2 border-purple-900/50 text-zinc-400 select-none shadow-md">
            <tr>
              <SortableTh field="codigo" label="Lote" activeField={sortField} direction={sortDirection} onSort={onSort} className="px-2.5 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors" />
              <SortableTh field="data" label="Horário" activeField={sortField} direction={sortDirection} onSort={onSort} align="center" className="px-2 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors text-center" />
              <SortableTh field="processo" label="Processo / Operação" activeField={sortField} direction={sortDirection} onSort={onSort} className="px-2.5 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors" />
              <SortableTh field="categoria" label="Categoria" activeField={sortField} direction={sortDirection} onSort={onSort} align="center" className="px-2 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors text-center" />
              <SortableTh field="operadora" label="Operadora" activeField={sortField} direction={sortDirection} onSort={onSort} className="px-2 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors" />
              <SortableTh field="maquina" label="Máquina" activeField={sortField} direction={sortDirection} onSort={onSort} className="px-2 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors" />
              <SortableTh field="conforme" label="Conf." activeField={sortField} direction={sortDirection} onSort={onSort} align="right" className="px-1.5 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors text-right" />
              <SortableTh field="refugo" label="Ref." activeField={sortField} direction={sortDirection} onSort={onSort} align="right" className="px-1 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors text-right" />
              <SortableTh field="retraProprio" label="R.P." activeField={sortField} direction={sortDirection} onSort={onSort} align="right" className="px-1 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors text-right" />
              <SortableTh field="retraTerceiro" label="R.T." activeField={sortField} direction={sortDirection} onSort={onSort} align="right" className="px-1 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors text-right" />
              <SortableTh field="total" label="Total" activeField={sortField} direction={sortDirection} onSort={onSort} align="right" className="px-1.5 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors text-right" />
              <SortableTh field="pph" label="Ritmo" activeField={sortField} direction={sortDirection} onSort={onSort} align="center" className="px-1 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors text-center" />
              <SortableTh field="status" label="Status" activeField={sortField} direction={sortDirection} onSort={onSort} align="center" className="px-2 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer transition-colors text-center" />
            </tr>
          </thead>

          <tbody className="divide-y divide-zinc-800/60 font-mono">
            {sortedApontamentos.length === 0 ? (
              <tr>
                <td colSpan={13} className="px-6 py-12 text-center text-zinc-500 uppercase tracking-wider text-xs">
                  <div className="text-zinc-400 font-bold mb-1">
                    Nenhum apontamento localizado para os filtros selecionados.
                  </div>
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="mt-2 text-purple-400 hover:underline cursor-pointer text-[11px]"
                  >
                    Limpar filtros e ver todos os registros
                  </button>
                </td>
              </tr>
            ) : (
              sortedApontamentos.map((item, idx) => {
                const isExpanded = expandedItemIds.has(item.id);
                const isCopied = copiedCode === item.codigo;
                const catBadgeStyle = getApontamentoCategoryBadgeStyle(item.categoria, { includeEmbalagem: true });

                return (
                  <React.Fragment key={item.id}>
                    <tr
                      onClick={() => onToggleExpand(item.id)}
                      className={`group transition-colors duration-150 cursor-pointer ${
                        isExpanded
                          ? 'bg-purple-950/30 hover:bg-purple-950/40'
                          : idx % 2 === 0
                            ? 'bg-[#0e1017]'
                            : 'bg-[#090b10]'
                      } hover:bg-zinc-800/60 border-l-4 ${isExpanded ? 'border-l-[#9d4edd]' : 'border-l-transparent'}`}
                    >
                      <td className="px-2.5 py-2.5 border-r border-zinc-800/60">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`transition-transform duration-200 shrink-0 ${
                              isExpanded ? 'rotate-90 text-purple-300' : 'text-zinc-600 group-hover:text-purple-300'
                            }`}
                          >
                            <ChevronRight size={14} />
                          </span>
                          <span
                            role="button"
                            onClick={(e) => onCopy(item.codigo, e)}
                            title="Clique para copiar código"
                            className="font-mono font-bold text-purple-300 text-xs hover:text-white inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 hover:border-purple-500/60 transition-colors whitespace-nowrap"
                          >
                            <span>{item.lote}</span>
                            {isCopied ? (
                              <Check size={11} className="text-emerald-400 shrink-0" />
                            ) : (
                              <Copy size={11} className="text-zinc-500 hover:text-purple-300 shrink-0" />
                            )}
                          </span>
                        </div>
                      </td>

                      <td className="px-2 py-2.5 border-r border-zinc-800/60 text-center font-mono text-xs text-zinc-400">
                        <div className="whitespace-normal break-words leading-tight">
                          <span className="text-zinc-200 font-bold block">
                            {item.horaInicio} - {item.horaFim}
                          </span>
                          <span className="text-[10px] text-zinc-500 block">({item.tempoAtivo})</span>
                        </div>
                      </td>

                      <td className="px-2.5 py-2.5 border-r border-zinc-800/60">
                        <span className="font-bold text-white uppercase tracking-wider text-xs font-sans group-hover:text-purple-300 transition-colors whitespace-normal break-words leading-tight block">
                          {item.processo}
                        </span>
                      </td>

                      <td className="px-2 py-2.5 border-r border-zinc-800/60 text-center">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border block whitespace-normal break-words leading-tight ${catBadgeStyle}`}
                        >
                          {item.categoria}
                        </span>
                      </td>

                      <td className="px-2 py-2.5 border-r border-zinc-800/60">
                        <span className="px-2 py-0.5 rounded text-[10.5px] font-mono font-bold uppercase bg-purple-900/60 text-purple-100 border border-purple-700/50 whitespace-normal break-words leading-tight inline-block shadow-sm">
                          {item.operadora}
                        </span>
                      </td>

                      <td className="px-2 py-2.5 border-r border-zinc-800/60 font-mono text-xs text-zinc-300">
                        <span className="font-bold">MÁQ {item.numMaquina}</span>
                        <span className="text-[10px] text-zinc-500 block">({item.tipoMaquina})</span>
                      </td>

                      <td className="px-1.5 py-2.5 border-r border-zinc-800/60 text-right font-mono text-xs font-bold text-emerald-400 whitespace-nowrap">
                        {item.conforme.toLocaleString('pt-BR')} pçs
                      </td>

                      <td className="px-1 py-2.5 border-r border-zinc-800/60 text-right font-mono text-xs text-rose-400 whitespace-nowrap">
                        {item.refugo}
                      </td>

                      <td className="px-1 py-2.5 border-r border-zinc-800/60 text-right font-mono text-xs text-amber-400 whitespace-nowrap">
                        {item.retraProprio}
                      </td>

                      <td className="px-1 py-2.5 border-r border-zinc-800/60 text-right font-mono text-xs text-sky-400 whitespace-nowrap">
                        {item.retraTerceiro}
                      </td>

                      <td className="px-1.5 py-2.5 border-r border-zinc-800/60 text-right font-mono text-xs font-black text-white whitespace-nowrap">
                        {item.totalPecas.toLocaleString('pt-BR')} pçs
                      </td>

                      <td className="px-1 py-2.5 border-r border-zinc-800/60 text-center font-mono text-xs font-bold text-purple-300 whitespace-nowrap">
                        {item.pph} PPH
                      </td>

                      <td className="px-1 py-2.5 text-center whitespace-nowrap">
                        {item.status === 'APROVADO' ? (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider bg-emerald-950/60 text-emerald-300 border border-emerald-600/50 inline-flex items-center gap-1 shadow-sm">
                            <CheckCircle2 size={9} /> Aprovado
                          </span>
                        ) : item.status === 'PRODUZINDO' ? (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider bg-blue-950/60 text-blue-300 border border-blue-600/50 inline-flex items-center gap-1 shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" /> Produzindo
                          </span>
                        ) : item.status === 'EM AUDITORIA' ? (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider bg-amber-950/60 text-amber-300 border border-amber-600/50 inline-flex items-center gap-1 shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> Pendente
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider bg-zinc-900 text-zinc-400 border border-zinc-800 inline-block">
                            Encerrado
                          </span>
                        )}
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-[#090b14] border-l-4 border-l-purple-600">
                        <td colSpan={13} className="p-4 bg-[#090b14]/95 border-b border-zinc-800/80">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                            <div className="space-y-1.5 p-3 rounded-lg bg-zinc-950 border border-zinc-800/80">
                              <span className="text-[10px] font-mono uppercase text-zinc-500 font-bold block">
                                Parâmetros Temporais
                              </span>
                              <div className="text-zinc-300 font-mono text-[11px] space-y-0.5">
                                <div>
                                  Início: <span className="text-white font-bold">{item.horaInicio}</span>
                                </div>
                                <div>
                                  Término: <span className="text-white font-bold">{item.horaFim}</span>
                                </div>
                                <div>
                                  Duração Líquida: <span className="text-purple-300 font-bold">{item.tempoAtivo}</span>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-1.5 p-3 rounded-lg bg-zinc-950 border border-zinc-800/80">
                              <span className="text-[10px] font-mono uppercase text-zinc-500 font-bold block">
                                Distribuição de Qualidade
                              </span>
                              <div className="text-zinc-300 font-mono text-[11px] space-y-0.5">
                                <div>
                                  Conforme: <span className="text-emerald-400 font-bold">{item.conforme} pçs</span>
                                </div>
                                <div>
                                  Refugo: <span className="text-rose-400 font-bold">{item.refugo} pçs</span>
                                </div>
                                <div>
                                  Retrabalho Próprio:{' '}
                                  <span className="text-amber-400 font-bold">{item.retraProprio} pçs</span>
                                </div>
                                <div>
                                  Retrabalho Terceiro:{' '}
                                  <span className="text-sky-400 font-bold">{item.retraTerceiro} pçs</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="bg-[#0e1017] border-t border-zinc-800/90 p-3 px-4 flex flex-wrap items-center justify-between text-xs font-mono text-zinc-400 select-none">
        <div className="flex items-center gap-4">
          <span>
            Mostrando <span className="text-white font-bold">{sortedApontamentos.length}</span> registros de auditoria
          </span>
          <span className="text-zinc-600">|</span>
          <span>
            Data ativa: <span className="text-purple-300 font-bold">{filterDate}</span>
          </span>
        </div>

        <div className="flex items-center gap-5">
          <span>
            Total Conforme:{' '}
            <span className="text-emerald-400 font-bold">{metrics.totalConf.toLocaleString('pt-BR')} pçs</span>
          </span>
          <span>
            Refugo: <span className="text-rose-400 font-bold">{metrics.totalRef}</span>
          </span>
          <span>
            Total: <span className="text-white font-bold">{metrics.totalPcs.toLocaleString('pt-BR')} pçs</span>
          </span>
        </div>
      </div>
    </div>
  );
}

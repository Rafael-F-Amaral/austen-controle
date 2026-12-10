import React from 'react';
import { Check, CheckCircle2, ChevronRight, Clock, XCircle } from 'lucide-react';
import { getApontamentoCategoryBadgeStyle } from '../../domain/categoryStyles';
import type { RegistroAprovacao } from '../../domain/apontamentosBuilder';
import { PaginationBar } from '../shared/PaginationBar';
import { SortableTh } from '../shared/SortableTh';

export type AprovacaoSortField =
  | 'lote'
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

interface AprovacaoTableProps {
  loading: boolean;
  totalRegistrosCount: number;
  sortedCount: number;
  paginatedRegistros: RegistroAprovacao[];
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
  sortField: AprovacaoSortField;
  sortDirection: 'asc' | 'desc';
  expandedRowIds: Set<string>;
  selectedIds: Set<string>;
  onPageChange: (page: number) => void;
  onSort: (field: AprovacaoSortField) => void;
  onSelectAll: () => void;
  onToggleSelect: (id: string, e: React.MouseEvent | React.ChangeEvent<HTMLInputElement>) => void;
  onToggleExpand: (id: string) => void;
  onAprovar: (id: string, e?: React.MouseEvent) => void;
  onRejeitar: (id: string, e?: React.MouseEvent) => void;
}

export function AprovacaoTable({
  loading,
  totalRegistrosCount,
  sortedCount,
  paginatedRegistros,
  currentPage,
  totalPages,
  itemsPerPage,
  sortField,
  sortDirection,
  expandedRowIds,
  selectedIds,
  onPageChange,
  onSort,
  onSelectAll,
  onToggleSelect,
  onToggleExpand,
  onAprovar,
  onRejeitar,
}: AprovacaoTableProps) {
  return (
    <div className="w-full bg-[#0a0b10] border border-zinc-800/90 rounded-xl overflow-hidden shadow-2xl flex flex-col">
      <div className="w-full overflow-x-auto max-h-[660px] overflow-y-auto relative">
        <table className="w-full table-fixed border-collapse font-sans text-xs">
          <colgroup>
            <col style={{ width: '3.5%' }} />
            <col style={{ width: '8%' }} />
            <col style={{ width: '9%' }} />
            <col style={{ width: '18%' }} />
            <col style={{ width: '11%' }} />
            <col style={{ width: '8.5%' }} />
            <col style={{ width: '7%' }} />
            <col style={{ width: '5.5%' }} />
            <col style={{ width: '4%' }} />
            <col style={{ width: '4%' }} />
            <col style={{ width: '4%' }} />
            <col style={{ width: '5.5%' }} />
            <col style={{ width: '7.5%' }} />
            <col style={{ width: '9%' }} />
          </colgroup>

          <thead className="sticky top-0 z-20 bg-[#12141c] border-b-2 border-purple-900/50 text-zinc-400 select-none shadow-md">
            <tr>
              <th className="px-2 py-2.5 text-center border-r border-zinc-800/80">
                <input
                  type="checkbox"
                  checked={paginatedRegistros.length > 0 && selectedIds.size === paginatedRegistros.length}
                  onChange={onSelectAll}
                  className="w-3.5 h-3.5 rounded border-zinc-700 bg-zinc-900 accent-[#7B2CBF] [color-scheme:dark] focus:ring-purple-500 cursor-pointer"
                />
              </th>
              <SortableTh field="lote" label="Lote" activeField={sortField} direction={sortDirection} onSort={onSort} className="px-2.5 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors" />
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
              <SortableTh field="status" label="Status" activeField={sortField} direction={sortDirection} onSort={onSort} align="center" className="px-1.5 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/50 cursor-pointer border-r border-zinc-800/80 transition-colors text-center" />
              <th className="px-2 py-2.5 text-[10.5px] uppercase tracking-wider font-bold text-zinc-300 text-center">
                Ação
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-zinc-800/60 font-sans">
            {loading && totalRegistrosCount === 0 ? (
              <tr>
                <td colSpan={14} className="py-16 text-center text-zinc-500 font-mono text-xs uppercase tracking-wider">
                  <span className="w-3 h-3 border-2 border-purple-500 border-t-transparent rounded-full animate-spin inline-block mr-2" />
                  Carregando registros de produção...
                </td>
              </tr>
            ) : paginatedRegistros.length === 0 ? (
              <tr>
                <td colSpan={14} className="py-16 text-center text-zinc-500 font-mono text-xs uppercase tracking-wider">
                  Nenhum registro encontrado para os filtros selecionados.
                </td>
              </tr>
            ) : (
              paginatedRegistros.map((item, idx) => {
                const isExpanded = expandedRowIds.has(item.id);
                const isSelected = selectedIds.has(item.id);
                const catBadgeStyle = getApontamentoCategoryBadgeStyle(item.categoria, { includeEmbalagem: false });

                return (
                  <React.Fragment key={item.id}>
                    <tr
                      onClick={() => onToggleExpand(item.id)}
                      className={`transition-colors cursor-pointer select-none ${
                        isSelected
                          ? 'bg-purple-950/30 hover:bg-purple-950/40'
                          : idx % 2 === 0
                            ? 'bg-[#0c0e15] hover:bg-purple-950/20'
                            : 'bg-[#090b10] hover:bg-purple-950/20'
                      }`}
                    >
                      <td className="px-2 py-2.5 text-center border-r border-zinc-800/60" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => onToggleSelect(item.id, e)}
                          className="w-3.5 h-3.5 rounded border-zinc-700 bg-zinc-900 accent-[#7B2CBF] [color-scheme:dark] focus:ring-purple-500 cursor-pointer"
                        />
                      </td>
                      <td className="px-2.5 py-2.5 border-r border-zinc-800/60 font-mono text-xs text-zinc-300">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 transition-transform ${
                              isExpanded ? 'rotate-90 text-purple-400' : 'text-zinc-500'
                            }`}
                          >
                            <ChevronRight size={13} />
                          </span>
                          <span className="font-bold text-white tracking-wider">{item.lote}</span>
                        </div>
                      </td>
                      <td className="px-2 py-2.5 border-r border-zinc-800/60 text-center font-mono text-xs text-zinc-300 whitespace-nowrap">
                        <div>
                          {item.horaInicio} - {item.horaFim}
                        </div>
                        <div className="text-[10px] text-zinc-500">({item.duracao})</div>
                      </td>
                      <td className="px-2.5 py-2.5 border-r border-zinc-800/60 font-sans text-xs">
                        <span className="font-bold text-zinc-100 uppercase tracking-wide whitespace-normal break-words leading-tight block">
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
                        <span className="font-bold text-white">MÁQ {item.numMaquina}</span>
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
                      <td className="px-1.5 py-2.5 border-r border-zinc-800/60 text-center whitespace-nowrap">
                        {item.status === 'APROVADO' ? (
                          <span className="px-2 py-0.5 rounded text-[9.5px] font-mono font-bold uppercase tracking-wider bg-emerald-950/60 text-emerald-300 border border-emerald-600/50 inline-flex items-center gap-1 shadow-sm">
                            <CheckCircle2 size={10} /> Aprovado
                          </span>
                        ) : item.status === 'REJEITADO' ? (
                          <span className="px-2 py-0.5 rounded text-[9.5px] font-mono font-bold uppercase tracking-wider bg-rose-950/60 text-rose-300 border border-rose-600/50 inline-flex items-center gap-1 shadow-sm">
                            <XCircle size={10} /> Rejeitado
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[9.5px] font-mono font-bold uppercase tracking-wider bg-amber-950/60 text-amber-300 border border-amber-600/50 inline-flex items-center gap-1 shadow-sm animate-pulse">
                            <Clock size={10} /> Pendente
                          </span>
                        )}
                      </td>
                      <td className="px-2 py-2.5 text-center whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        {item.status === 'PENDENTE' ? (
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={(e) => onAprovar(item.id, e)}
                              className="p-1.5 rounded bg-emerald-950/70 hover:bg-emerald-900 text-emerald-300 border border-emerald-600/50 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                              title="Aprovar e Liberar Apontamento"
                            >
                              <Check size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => onRejeitar(item.id, e)}
                              className="p-1.5 rounded bg-rose-950/70 hover:bg-rose-900 text-rose-300 border border-rose-600/50 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                              title="Rejeitar Apontamento"
                            >
                              <XCircle size={13} />
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] font-mono text-zinc-500 uppercase">
                            {item.aprovadoPor ? `Visto: ${item.aprovadoPor.split(' ')[0]}` : 'OK'}
                          </span>
                        )}
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-[#090b14] border-l-4 border-l-purple-600">
                        <td colSpan={14} className="p-4 bg-[#090b14]/95 border-b border-zinc-800/80">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                            <div className="space-y-1.5 p-3 rounded-lg bg-zinc-950 border border-zinc-800/80">
                              <span className="text-[10px] font-mono uppercase text-zinc-500 font-bold block">
                                Parâmetros Temporais & Auditoria
                              </span>
                              <div className="text-zinc-300 font-mono text-[11px] space-y-0.5">
                                <div>
                                  Hash ID: <span className="text-white font-bold">{item.codigo}</span>
                                </div>
                                <div>
                                  Início: <span className="text-white font-bold">{item.horaInicio}</span> • Término:{' '}
                                  <span className="text-white font-bold">{item.horaFim}</span>
                                </div>
                                <div>
                                  Duração Líquida: <span className="text-purple-300 font-bold">{item.duracao}</span>
                                </div>
                                <div>
                                  Auditor:{' '}
                                  <span className="text-zinc-200">{item.aprovadoPor || 'Pendente de validação'}</span>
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

      <PaginationBar
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={sortedCount}
        itemsPerPage={itemsPerPage}
        itemLabel="apontamentos"
        onPageChange={onPageChange}
      />
    </div>
  );
}

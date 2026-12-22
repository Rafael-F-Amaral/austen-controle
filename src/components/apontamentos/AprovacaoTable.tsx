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
  const thBase =
    'px-2.5 py-3 text-xs font-semibold text-[#4A5560] hover:text-[#182026] hover:bg-[#EAE7DF] cursor-pointer border-r border-[#D6D1C6] transition-[color,background-color]';

  return (
    <div className="w-full bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl overflow-hidden flex flex-col">
      <div className="w-full overflow-x-auto max-h-[660px] overflow-y-auto relative">
        <table className="w-full min-w-[960px] table-fixed border-collapse font-sans text-xs">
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

          <thead className="sticky top-0 z-20 bg-[#FCFBF8] border-b border-[#C2BCB0] text-[#4A5560] select-none">
            <tr>
              <th className="px-2 py-3 text-center border-r border-[#D6D1C6]">
                <input
                  type="checkbox"
                  aria-label="Selecionar todos os registros da página"
                  checked={paginatedRegistros.length > 0 && selectedIds.size === paginatedRegistros.length}
                  onChange={onSelectAll}
                  className="w-3.5 h-3.5 rounded border-[#C2BCB0] bg-[#FCFBF8] accent-[#1C6E68] cursor-pointer"
                />
              </th>
              <SortableTh field="lote" label="Lote" activeField={sortField} direction={sortDirection} onSort={onSort} className={thBase} />
              <SortableTh field="data" label="Horário" activeField={sortField} direction={sortDirection} onSort={onSort} align="center" className={`${thBase} text-center`} />
              <SortableTh field="processo" label="Operação" activeField={sortField} direction={sortDirection} onSort={onSort} className={thBase} />
              <SortableTh field="categoria" label="Categoria" activeField={sortField} direction={sortDirection} onSort={onSort} align="center" className={`${thBase} text-center`} />
              <SortableTh field="operadora" label="Operadora" activeField={sortField} direction={sortDirection} onSort={onSort} className={thBase} />
              <SortableTh field="maquina" label="Estação" activeField={sortField} direction={sortDirection} onSort={onSort} className={thBase} />
              <SortableTh field="conforme" label="Conf." activeField={sortField} direction={sortDirection} onSort={onSort} align="right" className={`${thBase} px-1.5 text-right`} />
              <SortableTh field="refugo" label="Ref." activeField={sortField} direction={sortDirection} onSort={onSort} align="right" className={`${thBase} px-1 text-right`} />
              <SortableTh field="retraProprio" label="R.P." activeField={sortField} direction={sortDirection} onSort={onSort} align="right" className={`${thBase} px-1 text-right`} />
              <SortableTh field="retraTerceiro" label="R.T." activeField={sortField} direction={sortDirection} onSort={onSort} align="right" className={`${thBase} px-1 text-right`} />
              <SortableTh field="total" label="Total" activeField={sortField} direction={sortDirection} onSort={onSort} align="right" className={`${thBase} px-1.5 text-right`} />
              <SortableTh field="status" label="Situação" activeField={sortField} direction={sortDirection} onSort={onSort} align="center" className={`${thBase} px-1.5 text-center`} />
              <th className="px-2 py-3 text-xs font-semibold text-[#4A5560] text-center">
                Ação
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#D6D1C6] font-sans">
            {loading && totalRegistrosCount === 0 ? (
              <tr>
                <td colSpan={14} className="py-16 text-center text-[#4A5560] text-sm">
                  <span className="w-4 h-4 border-2 border-[#1C6E68] border-t-transparent rounded-full animate-spin inline-block align-middle mr-2" />
                  Carregando fila de aprovações...
                </td>
              </tr>
            ) : paginatedRegistros.length === 0 ? (
              <tr>
                <td colSpan={14} className="py-16 px-6 text-center">
                  <div className="text-sm font-medium text-[#182026]">
                    Nenhum registro encontrado
                  </div>
                  <p className="text-xs text-[#4A5560] mt-1">
                    Ajuste os filtros na barra lateral para consultar outros apontamentos.
                  </p>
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
                      className={`transition-[background-color] cursor-pointer select-none border-l-[3px] ${
                        isSelected || isExpanded
                          ? 'bg-[#1C6E68]/8 border-l-[#1C6E68]'
                          : idx % 2 === 0
                            ? 'bg-[#F7F5F0] border-l-transparent hover:bg-[#EAE7DF]/70'
                            : 'bg-[#FCFBF8] border-l-transparent hover:bg-[#EAE7DF]/70'
                      }`}
                    >
                      <td className="px-2 py-2.5 text-center border-r border-[#D6D1C6]" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          aria-label={`Selecionar lote ${item.lote}`}
                          checked={isSelected}
                          onChange={(e) => onToggleSelect(item.id, e)}
                          className="w-3.5 h-3.5 rounded border-[#C2BCB0] bg-[#FCFBF8] accent-[#1C6E68] cursor-pointer"
                        />
                      </td>
                      <td className="px-2.5 py-2.5 border-r border-[#D6D1C6] font-mono tabular-nums text-xs text-[#4A5560]">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 transition-transform ${
                              isExpanded ? 'rotate-90 text-[#1C6E68]' : 'text-[#6E7A85]'
                            }`}
                          >
                            <ChevronRight size={13} />
                          </span>
                          <span className="font-semibold text-[#182026]">{item.lote}</span>
                        </div>
                      </td>
                      <td className="px-2 py-2.5 border-r border-[#D6D1C6] text-center font-mono tabular-nums text-xs text-[#4A5560] whitespace-nowrap">
                        <div className="text-[#182026] font-medium">
                          {item.horaInicio} - {item.horaFim}
                        </div>
                        <div className="text-[11px] text-[#6E7A85]">({item.duracao})</div>
                      </td>
                      <td className="px-2.5 py-2.5 border-r border-[#D6D1C6] text-xs">
                        <span className="font-medium text-[#182026] whitespace-normal break-words leading-snug block">
                          {item.processo}
                        </span>
                      </td>
                      <td className="px-2 py-2.5 border-r border-[#D6D1C6] text-center">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-medium border block whitespace-normal break-words leading-tight ${catBadgeStyle}`}
                        >
                          {item.categoria}
                        </span>
                      </td>
                      <td className="px-2 py-2.5 border-r border-[#D6D1C6]">
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#16202A]/8 text-[#182026] border border-[#C2BCB0] whitespace-normal break-words leading-tight inline-block">
                          {item.operadora}
                        </span>
                      </td>
                      <td className="px-2 py-2.5 border-r border-[#D6D1C6] font-mono tabular-nums text-xs text-[#4A5560]">
                        <span className="font-semibold text-[#182026]">EST-{item.numMaquina}</span>
                        <span className="text-[10px] text-[#6E7A85] font-sans block">{item.tipoMaquina}</span>
                      </td>
                      <td className="px-1.5 py-2.5 border-r border-[#D6D1C6] text-right font-mono tabular-nums text-xs font-semibold text-[#1F7A5A] whitespace-nowrap">
                        {item.conforme.toLocaleString('pt-BR')}
                      </td>
                      <td className="px-1 py-2.5 border-r border-[#D6D1C6] text-right font-mono tabular-nums text-xs text-[#B83232] whitespace-nowrap">
                        {item.refugo}
                      </td>
                      <td className="px-1 py-2.5 border-r border-[#D6D1C6] text-right font-mono tabular-nums text-xs text-[#B4690E] whitespace-nowrap">
                        {item.retraProprio}
                      </td>
                      <td className="px-1 py-2.5 border-r border-[#D6D1C6] text-right font-mono tabular-nums text-xs text-[#2563A8] whitespace-nowrap">
                        {item.retraTerceiro}
                      </td>
                      <td className="px-1.5 py-2.5 border-r border-[#D6D1C6] text-right font-mono tabular-nums text-xs font-semibold text-[#182026] whitespace-nowrap">
                        {item.totalPecas.toLocaleString('pt-BR')}
                      </td>
                      <td className="px-1.5 py-2.5 border-r border-[#D6D1C6] text-center whitespace-nowrap">
                        {item.status === 'APROVADO' ? (
                          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#1F7A5A]/10 text-[#175E45] border border-[#1F7A5A]/30 inline-flex items-center gap-1">
                            <CheckCircle2 size={11} /> Aprovado
                          </span>
                        ) : item.status === 'REJEITADO' ? (
                          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#B83232]/10 text-[#992626] border border-[#B83232]/30 inline-flex items-center gap-1">
                            <XCircle size={11} /> Rejeitado
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#B4690E]/10 text-[#8F5209] border border-[#B4690E]/30 inline-flex items-center gap-1">
                            <Clock size={11} /> Pendente
                          </span>
                        )}
                      </td>
                      <td className="px-2 py-2.5 text-center whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        {item.status === 'PENDENTE' ? (
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              aria-label={`Aprovar lote ${item.lote}`}
                              onClick={(e) => onAprovar(item.id, e)}
                              className="p-1.5 rounded-md bg-[#1F7A5A]/12 hover:bg-[#1F7A5A] text-[#175E45] hover:text-white border border-[#1F7A5A]/30 transition-[color,background-color] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F7A5A]"
                              title="Aprovar e liberar apontamento"
                            >
                              <Check size={14} />
                            </button>
                            <button
                              type="button"
                              aria-label={`Rejeitar lote ${item.lote}`}
                              onClick={(e) => onRejeitar(item.id, e)}
                              className="p-1.5 rounded-md bg-[#B83232]/12 hover:bg-[#B83232] text-[#992626] hover:text-white border border-[#B83232]/30 transition-[color,background-color] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B83232]"
                              title="Rejeitar apontamento"
                            >
                              <XCircle size={14} />
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#6E7A85]">
                            {item.aprovadoPor ? `Visto: ${item.aprovadoPor.split(' ')[0]}` : 'Conferido'}
                          </span>
                        )}
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-[#EAE7DF]/60 border-l-[3px] border-l-[#1C6E68]">
                        <td colSpan={14} className="p-4 border-b border-[#D6D1C6]">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                            <div className="flex flex-col gap-1.5 p-3.5 rounded-lg bg-[#FCFBF8] border border-[#D6D1C6]">
                              <span className="text-xs font-semibold text-[#182026]">
                                Parâmetros temporais e auditoria
                              </span>
                              <div className="text-[#4A5560] font-mono tabular-nums text-xs flex flex-col gap-1">
                                <div>
                                  Identificador: <span className="text-[#182026] font-semibold">{item.codigo}</span>
                                </div>
                                <div>
                                  Início: <span className="text-[#182026] font-semibold">{item.horaInicio}</span> • Término:{' '}
                                  <span className="text-[#182026] font-semibold">{item.horaFim}</span>
                                </div>
                                <div>
                                  Duração líquida:{' '}
                                  <span className="text-[#1C6E68] font-semibold">{item.duracao}</span>
                                </div>
                                <div className="font-sans">
                                  Conferente:{' '}
                                  <span className="text-[#182026] font-medium">
                                    {item.aprovadoPor || 'Pendente de validação'}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-col gap-1.5 p-3.5 rounded-lg bg-[#FCFBF8] border border-[#D6D1C6]">
                              <span className="text-xs font-semibold text-[#182026]">
                                Distribuição de qualidade
                              </span>
                              <div className="text-[#4A5560] font-mono tabular-nums text-xs flex flex-col gap-1">
                                <div>
                                  Conforme:{' '}
                                  <span className="text-[#1F7A5A] font-semibold">{item.conforme} un</span>
                                </div>
                                <div>
                                  Refugo:{' '}
                                  <span className="text-[#B83232] font-semibold">{item.refugo} un</span>
                                </div>
                                <div>
                                  Retrabalho próprio:{' '}
                                  <span className="text-[#B4690E] font-semibold">{item.retraProprio} un</span>
                                </div>
                                <div>
                                  Retrabalho terceiro:{' '}
                                  <span className="text-[#2563A8] font-semibold">{item.retraTerceiro} un</span>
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
        itemLabel="registros"
        onPageChange={onPageChange}
      />
    </div>
  );
}

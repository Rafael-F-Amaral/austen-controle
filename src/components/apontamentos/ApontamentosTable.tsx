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
  const thBase =
    'px-2.5 py-3 text-xs font-semibold text-[#4A5560] hover:text-[#182026] hover:bg-[#EAE7DF] cursor-pointer border-r border-[#D6D1C6] transition-[color,background-color]';

  return (
    <div className="w-full bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl overflow-hidden flex flex-col">
      <div className="w-full overflow-x-auto max-h-[660px] overflow-y-auto relative">
        <table className="w-full min-w-[920px] table-fixed border-collapse font-sans text-xs">
          <colgroup>
            <col style={{ width: '10%' }} />
            <col style={{ width: '10%' }} />
            <col style={{ width: '17%' }} />
            <col style={{ width: '11%' }} />
            <col style={{ width: '9%' }} />
            <col style={{ width: '7.5%' }} />
            <col style={{ width: '5.5%' }} />
            <col style={{ width: '4%' }} />
            <col style={{ width: '4%' }} />
            <col style={{ width: '4%' }} />
            <col style={{ width: '5.5%' }} />
            <col style={{ width: '5%' }} />
            <col style={{ width: '7.5%' }} />
          </colgroup>

          <thead className="sticky top-0 z-20 bg-[#FCFBF8] border-b border-[#C2BCB0] text-[#4A5560] select-none">
            <tr>
              <SortableTh field="codigo" label="Lote" activeField={sortField} direction={sortDirection} onSort={onSort} className={thBase} />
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
              <SortableTh field="pph" label="Ritmo" activeField={sortField} direction={sortDirection} onSort={onSort} align="center" className={`${thBase} px-1 text-center`} />
              <SortableTh field="status" label="Situação" activeField={sortField} direction={sortDirection} onSort={onSort} align="center" className="px-2 py-3 text-xs font-semibold text-[#4A5560] hover:text-[#182026] hover:bg-[#EAE7DF] cursor-pointer transition-[color,background-color] text-center" />
            </tr>
          </thead>

          <tbody className="divide-y divide-[#D6D1C6]">
            {sortedApontamentos.length === 0 ? (
              <tr>
                <td colSpan={13} className="px-6 py-16 text-center">
                  <div className="text-sm font-medium text-[#182026]">
                    Nenhum registro encontrado
                  </div>
                  <p className="text-xs text-[#4A5560] mt-1">
                    Não há apontamentos para os filtros selecionados nesta data.
                  </p>
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="mt-3 px-3 py-1.5 rounded-lg bg-[#FCFBF8] border border-[#C2BCB0] text-xs font-medium text-[#1C6E68] hover:bg-[#EAE7DF] cursor-pointer transition-[background-color]"
                  >
                    Restaurar filtros padrão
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
                      className={`group transition-[background-color] duration-150 cursor-pointer border-l-[3px] ${
                        isExpanded
                          ? 'bg-[#1C6E68]/8 border-l-[#1C6E68]'
                          : idx % 2 === 0
                            ? 'bg-[#F7F5F0] border-l-transparent hover:bg-[#EAE7DF]/70'
                            : 'bg-[#FCFBF8] border-l-transparent hover:bg-[#EAE7DF]/70'
                      }`}
                    >
                      <td className="px-2.5 py-2.5 border-r border-[#D6D1C6]">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`transition-transform duration-150 shrink-0 ${
                              isExpanded ? 'rotate-90 text-[#1C6E68]' : 'text-[#6E7A85] group-hover:text-[#1C6E68]'
                            }`}
                          >
                            <ChevronRight size={14} />
                          </span>
                          <button
                            type="button"
                            onClick={(e) => onCopy(item.codigo, e)}
                            title="Copiar código do lote"
                            className="font-mono font-semibold text-[#1C6E68] text-xs hover:text-[#182026] inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#FCFBF8] border border-[#D6D1C6] hover:border-[#1C6E68] transition-[color,border-color] whitespace-nowrap cursor-pointer tabular-nums"
                          >
                            <span>{item.lote}</span>
                            {isCopied ? (
                              <Check size={11} className="text-[#1F7A5A] shrink-0" />
                            ) : (
                              <Copy size={11} className="text-[#6E7A85] shrink-0" />
                            )}
                          </button>
                        </div>
                      </td>

                      <td className="px-2 py-2.5 border-r border-[#D6D1C6] text-center font-mono tabular-nums text-xs text-[#4A5560]">
                        <div className="whitespace-normal break-words leading-tight">
                          <span className="text-[#182026] font-medium block">
                            {item.horaInicio} - {item.horaFim}
                          </span>
                          <span className="text-[11px] text-[#6E7A85] block">({item.tempoAtivo})</span>
                        </div>
                      </td>

                      <td className="px-2.5 py-2.5 border-r border-[#D6D1C6]">
                        <span className="font-medium text-[#182026] text-xs group-hover:text-[#1C6E68] transition-[color] whitespace-normal break-words leading-snug block">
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

                      <td className="px-1 py-2.5 border-r border-[#D6D1C6] text-center font-mono tabular-nums text-xs font-medium text-[#1C6E68] whitespace-nowrap">
                        {item.pph}/h
                      </td>

                      <td className="px-1.5 py-2.5 text-center whitespace-nowrap">
                        {item.status === 'APROVADO' ? (
                          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#1F7A5A]/10 text-[#175E45] border border-[#1F7A5A]/30 inline-flex items-center gap-1">
                            <CheckCircle2 size={11} /> Aprovado
                          </span>
                        ) : item.status === 'PRODUZINDO' ? (
                          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#1C6E68]/10 text-[#14544F] border border-[#1C6E68]/30 inline-flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#1C6E68]" /> Ativo
                          </span>
                        ) : item.status === 'EM AUDITORIA' ? (
                          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#B4690E]/10 text-[#8F5209] border border-[#B4690E]/30 inline-flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#B4690E]" /> Auditoria
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#E1DDD3] text-[#4A5560] border border-[#C2BCB0] inline-block">
                            Encerrado
                          </span>
                        )}
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-[#EAE7DF]/60 border-l-[3px] border-l-[#1C6E68]">
                        <td colSpan={13} className="p-4 border-b border-[#D6D1C6]">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                            <div className="flex flex-col gap-1.5 p-3.5 rounded-lg bg-[#FCFBF8] border border-[#D6D1C6]">
                              <span className="text-xs font-semibold text-[#182026]">
                                Parâmetros temporais
                              </span>
                              <div className="text-[#4A5560] font-mono tabular-nums text-xs flex flex-col gap-1">
                                <div>
                                  Início: <span className="text-[#182026] font-semibold">{item.horaInicio}</span>
                                </div>
                                <div>
                                  Término: <span className="text-[#182026] font-semibold">{item.horaFim}</span>
                                </div>
                                <div>
                                  Duração líquida:{' '}
                                  <span className="text-[#1C6E68] font-semibold">{item.tempoAtivo}</span>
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

      <div className="bg-[#FCFBF8] border-t border-[#D6D1C6] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#4A5560] select-none">
        <div className="flex items-center gap-3 tabular-nums">
          <span>
            <span className="text-[#182026] font-semibold">{sortedApontamentos.length}</span> registros exibidos
          </span>
          <span className="text-[#C2BCB0]">•</span>
          <span>
            Data: <span className="font-mono text-[#1C6E68] font-semibold">{filterDate}</span>
          </span>
        </div>

        <div className="flex items-center gap-4 font-mono tabular-nums">
          <span>
            Conformes:{' '}
            <span className="text-[#1F7A5A] font-semibold">{metrics.totalConf.toLocaleString('pt-BR')}</span>
          </span>
          <span>
            Refugo: <span className="text-[#B83232] font-semibold">{metrics.totalRef}</span>
          </span>
          <span>
            Total: <span className="text-[#182026] font-semibold">{metrics.totalPcs.toLocaleString('pt-BR')}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

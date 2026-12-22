import React, { useState, useEffect, useMemo } from 'react';
import { CheckCircle2, Search, RotateCcw, FileText } from 'lucide-react';
import { getLocalSessionUser } from '../lib/auth';
import { getLocalTodayIso } from '../lib/dateUtils';
import { AUSTEN_OPERATOR_NAMES } from '../lib/operacoesCanonicas';
import { CANONICAL_CATEGORIES } from '../domain/categoryStyles';
import { buildAprovacaoRegistrosList, type RegistroAprovacao } from '../domain/apontamentosBuilder';
import { fetchAprovacaoRawData } from '../services/apontamentosService';
import { AprovacaoTable, type AprovacaoSortField } from './apontamentos/AprovacaoTable';
import RelatorioProducaoSandbox from './RelatorioProducaoSandbox';

export type { RegistroAprovacao };

type SortDirection = 'asc' | 'desc';

export default function HistoricoAprovados() {
  const [filterDate, setFilterDate] = useState<string>(getLocalTodayIso());
  const [filterStatus, setFilterStatus] = useState<string>('TODOS');
  const [filterCategoria, setFilterCategoria] = useState<string>('TODAS');
  const [filterOperadora, setFilterOperadora] = useState<string>('TODAS');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [sortField, setSortField] = useState<AprovacaoSortField>('data');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const [expandedRowIds, setExpandedRowIds] = useState<Set<string>>(new Set());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showRelatorioModal, setShowRelatorioModal] = useState<boolean>(false);

  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;

  const [loading, setLoading] = useState<boolean>(false);
  const [registros, setRegistros] = useState<RegistroAprovacao[]>([]);

  const sessionUser = getLocalSessionUser();
  const supervisorNome = sessionUser?.displayName || sessionUser?.nome || 'Controle';

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        setLoading(true);
        const { regs, term, aprov } = await fetchAprovacaoRawData();
        const combined = buildAprovacaoRegistrosList([...regs, ...term, ...aprov], filterDate, supervisorNome);
        if (isMounted) {
          setRegistros(combined);
        }
      } catch (err) {
        console.warn('[HistoricoAprovados] Erro ao carregar:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    void loadData();
    return () => {
      isMounted = false;
    };
  }, [filterDate, supervisorNome]);

  const handleAprovar = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setRegistros((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: 'APROVADO', aprovadoPor: supervisorNome, aprovadoEm: 'Agora' } : r
      )
    );
  };

  const handleRejeitar = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setRegistros((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: 'REJEITADO', aprovadoPor: supervisorNome, aprovadoEm: 'Agora' } : r
      )
    );
  };

  const handleAprovarSelecionados = () => {
    if (selectedIds.size === 0) return;
    setRegistros((prev) =>
      prev.map((r) =>
        selectedIds.has(r.id) ? { ...r, status: 'APROVADO', aprovadoPor: supervisorNome, aprovadoEm: 'Agora' } : r
      )
    );
    setSelectedIds(new Set());
  };

  const handleToggleSelect = (id: string, e: React.MouseEvent | React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredRegistros = useMemo(() => {
    return registros.filter((r) => {
      if (filterStatus !== 'TODOS' && r.status !== filterStatus) return false;
      if (filterCategoria !== 'TODAS') {
        const catNorm = r.categoria.toLowerCase();
        const fCatNorm = filterCategoria.toLowerCase();
        if (!catNorm.includes(fCatNorm) && !fCatNorm.includes(catNorm)) return false;
      }
      if (filterOperadora !== 'TODAS' && r.operadora !== filterOperadora) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const mCod = r.codigo.toLowerCase().includes(q);
        const mLote = r.lote.toLowerCase().includes(q);
        const mProc = r.processo.toLowerCase().includes(q);
        const mOp = r.operadora.toLowerCase().includes(q);
        const mMaq = r.numMaquina.toLowerCase().includes(q);
        if (!mCod && !mLote && !mProc && !mOp && !mMaq) return false;
      }
      return true;
    });
  }, [registros, filterStatus, filterCategoria, filterOperadora, searchQuery]);

  const sortedRegistros = useMemo(() => {
    return [...filteredRegistros].sort((a, b) => {
      let comp = 0;
      switch (sortField) {
        case 'lote':
          comp = a.lote.localeCompare(b.lote);
          break;
        case 'processo':
          comp = a.processo.localeCompare(b.processo);
          break;
        case 'categoria':
          comp = a.categoria.localeCompare(b.categoria);
          break;
        case 'operadora':
          comp = a.operadora.localeCompare(b.operadora);
          break;
        case 'maquina':
          comp = Number(a.numMaquina) - Number(b.numMaquina);
          break;
        case 'conforme':
          comp = a.conforme - b.conforme;
          break;
        case 'refugo':
          comp = a.refugo - b.refugo;
          break;
        case 'retraProprio':
          comp = a.retraProprio - b.retraProprio;
          break;
        case 'retraTerceiro':
          comp = a.retraTerceiro - b.retraTerceiro;
          break;
        case 'total':
          comp = a.totalPecas - b.totalPecas;
          break;
        case 'pph':
          comp = a.pph - b.pph;
          break;
        case 'status':
          comp = a.status.localeCompare(b.status);
          break;
        case 'data':
        default:
          comp = a.horaInicio.localeCompare(b.horaInicio);
          break;
      }
      return sortDirection === 'asc' ? comp : -comp;
    });
  }, [filteredRegistros, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedRegistros.length / itemsPerPage));
  const paginatedRegistros = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sortedRegistros.slice(start, start + itemsPerPage);
  }, [sortedRegistros, currentPage, itemsPerPage]);

  const handleSelectAll = () => {
    if (selectedIds.size === paginatedRegistros.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(paginatedRegistros.map((r) => r.id)));
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedRowIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSort = (field: AprovacaoSortField) => {
    setCurrentPage(1);
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const statusSummary = useMemo(() => {
    let pendentes = 0;
    let aprovados = 0;
    let rejeitados = 0;
    for (const r of registros) {
      if (r.status === 'PENDENTE') pendentes += 1;
      else if (r.status === 'APROVADO') aprovados += 1;
      else if (r.status === 'REJEITADO') rejeitados += 1;
    }
    return { pendentes, aprovados, rejeitados };
  }, [registros]);

  const hasActiveFilters =
    filterStatus !== 'TODOS' ||
    filterCategoria !== 'TODAS' ||
    filterOperadora !== 'TODAS' ||
    searchQuery !== '' ||
    filterDate !== getLocalTodayIso();

  return (
    <div
      className="flex-1 p-4 md:p-6 lg:p-8 flex flex-col gap-6 overflow-y-auto pb-24 bg-[#EAE7DF] text-[#182026] font-sans"
      id="aprovacao-producao-view"
    >
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#D6D1C6]">
        <div className="min-w-0">
          <h1 className="austen-display text-2xl md:text-3xl font-semibold text-[#182026] leading-tight">
            Aprovações pendentes
          </h1>
          <p className="text-sm text-[#4A5560] mt-1">
            Conferência técnica e liberação dos apontamentos concluídos no turno.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {selectedIds.size > 0 && (
            <button
              type="button"
              onClick={handleAprovarSelecionados}
              className="px-4 py-2.5 bg-[#1F7A5A] hover:bg-[#175E45] text-white font-medium text-sm rounded-lg border border-[#1F7A5A] flex items-center gap-2 cursor-pointer transition-[background-color,transform] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F7A5A]"
            >
              <CheckCircle2 size={16} />
              <span>Aprovar selecionados ({selectedIds.size})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowRelatorioModal(true)}
            className="px-4 py-2.5 bg-[#1C6E68] hover:bg-[#155752] text-white font-medium text-sm rounded-lg border border-[#1C6E68] flex items-center gap-2 cursor-pointer transition-[background-color,transform] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C6E68] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EAE7DF]"
            title="Abrir emissão de boletim e relatório de produção A4"
          >
            <FileText size={16} />
            <span>Emitir boletim A4</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Coluna lateral esquerda fixa: Bloco Petróleo + Filtros verticais empilhados */}
        <aside className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-6 flex flex-col gap-4">
          <div className="bg-[#16202A] text-[#F3F4F6] rounded-xl p-5 border border-[#16202A] flex flex-col gap-5">
            <div>
              <h2 className="austen-display text-lg font-semibold text-[#F3F4F6]">
                Fila de conferência
              </h2>
              <p className="text-xs text-[#9BA8B5] mt-0.5">
                Responsável: {supervisorNome}
              </p>
            </div>

            <div className="pb-4 border-b border-white/10">
              <div className="austen-display text-4xl font-semibold tabular-nums text-[#FBBF24] leading-none">
                {statusSummary.pendentes}
              </div>
              <p className="text-xs text-[#9BA8B5] mt-1.5">
                {statusSummary.pendentes === 1
                  ? 'Registro aguardando visto'
                  : 'Registros aguardando visto'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-[#1F2C38] rounded-lg p-3 border border-white/10">
                <span className="text-xs text-[#9BA8B5] block">Aprovados</span>
                <span className="austen-display text-xl font-semibold tabular-nums text-[#6EE7D8] mt-1 block">
                  {statusSummary.aprovados}
                </span>
              </div>
              <div className="bg-[#1F2C38] rounded-lg p-3 border border-white/10">
                <span className="text-xs text-[#9BA8B5] block">Rejeitados</span>
                <span className="austen-display text-xl font-semibold tabular-nums text-[#FCA5A5] mt-1 block">
                  {statusSummary.rejeitados}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl p-4 flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#D6D1C6]">
              <h3 className="text-sm font-semibold text-[#182026]">Refinar fila</h3>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setFilterStatus('TODOS');
                    setFilterCategoria('TODAS');
                    setFilterOperadora('TODAS');
                    setSearchQuery('');
                    setFilterDate(getLocalTodayIso());
                    setCurrentPage(1);
                  }}
                  className="text-xs font-medium text-[#1C6E68] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw size={12} />
                  <span>Limpar</span>
                </button>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="aprovacao-busca" className="text-xs font-medium text-[#4A5560]">
                Busca rápida
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#6E7A85] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="aprovacao-busca"
                  type="text"
                  placeholder="Código, lote ou estação..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full austen-input pl-8 pr-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="aprovacao-data" className="text-xs font-medium text-[#4A5560]">
                Data do turno
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="aprovacao-data"
                  type="date"
                  value={filterDate}
                  onChange={(e) => {
                    setFilterDate(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full austen-input px-2.5 py-2 text-xs font-mono tabular-nums cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => {
                    setFilterDate(getLocalTodayIso());
                    setCurrentPage(1);
                  }}
                  className={`px-2.5 py-2 rounded-lg text-xs font-medium shrink-0 transition-[color,background-color,border-color] cursor-pointer border ${
                    filterDate === getLocalTodayIso()
                      ? 'bg-[#1C6E68] text-white border-[#1C6E68]'
                      : 'bg-[#FCFBF8] border-[#C2BCB0] text-[#4A5560] hover:text-[#182026]'
                  }`}
                >
                  Hoje
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="aprovacao-status" className="text-xs font-medium text-[#4A5560]">
                Situação do visto
              </label>
              <select
                id="aprovacao-status"
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full austen-input px-2.5 py-2 text-xs cursor-pointer"
              >
                <option value="TODOS">Todos os registros</option>
                <option value="PENDENTE">Pendentes de visto</option>
                <option value="APROVADO">Aprovados</option>
                <option value="REJEITADO">Rejeitados</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="aprovacao-categoria" className="text-xs font-medium text-[#4A5560]">
                Categoria
              </label>
              <select
                id="aprovacao-categoria"
                value={filterCategoria}
                onChange={(e) => {
                  setFilterCategoria(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full austen-input px-2.5 py-2 text-xs cursor-pointer"
              >
                <option value="TODAS">Todas as categorias</option>
                {CANONICAL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="aprovacao-operadora" className="text-xs font-medium text-[#4A5560]">
                Operadora
              </label>
              <select
                id="aprovacao-operadora"
                value={filterOperadora}
                onChange={(e) => {
                  setFilterOperadora(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full austen-input px-2.5 py-2 text-xs cursor-pointer"
              >
                <option value="TODAS">Todas as operadoras</option>
                {AUSTEN_OPERATOR_NAMES.slice(0, 16).map((op) => (
                  <option key={op} value={op}>
                    {op}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </aside>

        {/* Conteúdo principal à direita */}
        <div className="lg:col-span-8 xl:col-span-9 min-w-0">
          <AprovacaoTable
            loading={loading}
            totalRegistrosCount={registros.length}
            sortedCount={sortedRegistros.length}
            paginatedRegistros={paginatedRegistros}
            currentPage={currentPage}
            totalPages={totalPages}
            itemsPerPage={itemsPerPage}
            sortField={sortField}
            sortDirection={sortDirection}
            expandedRowIds={expandedRowIds}
            selectedIds={selectedIds}
            onPageChange={setCurrentPage}
            onSort={handleSort}
            onSelectAll={handleSelectAll}
            onToggleSelect={handleToggleSelect}
            onToggleExpand={toggleExpand}
            onAprovar={handleAprovar}
            onRejeitar={handleRejeitar}
          />
        </div>
      </div>

      {showRelatorioModal && (
        <RelatorioProducaoSandbox
          isOpen={true}
          isModalMode={true}
          initialDate={filterDate}
          initialPeriodoType="DATA"
          onClose={() => setShowRelatorioModal(false)}
        />
      )}
    </div>
  );
}

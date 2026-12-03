import React, { useState, useEffect, useMemo } from 'react';
import { CheckCircle2, Search, Filter, RotateCcw, FileText } from 'lucide-react';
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
        case 'lote': comp = a.lote.localeCompare(b.lote); break;
        case 'processo': comp = a.processo.localeCompare(b.processo); break;
        case 'categoria': comp = a.categoria.localeCompare(b.categoria); break;
        case 'operadora': comp = a.operadora.localeCompare(b.operadora); break;
        case 'maquina': comp = Number(a.numMaquina) - Number(b.numMaquina); break;
        case 'conforme': comp = a.conforme - b.conforme; break;
        case 'refugo': comp = a.refugo - b.refugo; break;
        case 'retraProprio': comp = a.retraProprio - b.retraProprio; break;
        case 'retraTerceiro': comp = a.retraTerceiro - b.retraTerceiro; break;
        case 'total': comp = a.totalPecas - b.totalPecas; break;
        case 'pph': comp = a.pph - b.pph; break;
        case 'status': comp = a.status.localeCompare(b.status); break;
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

  const pendentesCount = useMemo(() => registros.filter((r) => r.status === 'PENDENTE').length, [registros]);

  return (
    <div className="flex-1 p-4 md:p-6 lg:p-8 space-y-6 overflow-y-auto pb-28 font-sans" id="aprovacao-producao-view">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl md:text-2xl font-black uppercase tracking-wider text-white">
              Aprovação de Produção
            </h1>
            {pendentesCount > 0 && (
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-950/70 text-amber-300 border border-amber-800/60 shadow-[0_0_12px_rgba(245,158,11,0.25)]">
                {pendentesCount} Pendentes de Visto
              </span>
            )}
          </div>
          <p className="text-zinc-500 text-xs font-mono uppercase tracking-wider mt-1">
            Validação e Liberação Técnica dos Apontamentos de Turno
          </p>
        </div>

        <div className="flex items-center gap-3">
          {selectedIds.size > 0 && (
            <button
              type="button"
              onClick={handleAprovarSelecionados}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-emerald-950/50 border border-emerald-400 flex items-center gap-2 cursor-pointer transition-all hover:scale-105 active:scale-95"
            >
              <CheckCircle2 size={16} />
              <span>Aprovar Selecionados ({selectedIds.size})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowRelatorioModal(true)}
            className="px-4 py-2.5 bg-[#7B2CBF] hover:bg-[#6b21a8] text-white font-mono font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-purple-950/50 border border-purple-400 flex items-center gap-2 cursor-pointer transition-all hover:scale-105 active:scale-95 shrink-0"
            title="Abrir Emissão de Boletim e Relatório de Produção A4"
          >
            <FileText size={16} />
            <span>Gerar Relatório (A4)</span>
          </button>
        </div>
      </div>

      <div className="bg-[#0c0e15] border border-zinc-800 rounded-xl p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-[#9d4edd]" />
            <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-zinc-300">
              Filtros de Pesquisa
            </span>
          </div>

          {(filterStatus !== 'TODOS' ||
            filterCategoria !== 'TODAS' ||
            filterOperadora !== 'TODAS' ||
            searchQuery !== '' ||
            filterDate !== getLocalTodayIso()) && (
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
              className="px-2.5 py-1 bg-purple-950/60 hover:bg-purple-900 text-purple-300 border border-purple-600/40 rounded text-[10px] font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <RotateCcw size={11} />
              <span>Limpar Filtros</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="space-y-1">
            <label className="text-[9.5px] font-mono uppercase tracking-wider text-zinc-400 font-bold block">
              Data do Turno
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={filterDate}
                onChange={(e) => {
                  setFilterDate(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-[#12141f] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-purple-500 cursor-pointer"
              />
              <button
                type="button"
                onClick={() => {
                  setFilterDate(getLocalTodayIso());
                  setCurrentPage(1);
                }}
                className={`px-2 py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase shrink-0 transition-colors cursor-pointer ${
                  filterDate === getLocalTodayIso()
                    ? 'bg-[#7B2CBF] text-white shadow-sm'
                    : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                HOJE
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[9.5px] font-mono uppercase tracking-wider text-zinc-400 font-bold block">
              Status
            </label>
            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-[#12141f] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-purple-500 cursor-pointer"
            >
              <option value="TODOS">Todos os Registros</option>
              <option value="PENDENTE">⏳ Pendentes de Visto</option>
              <option value="APROVADO">✓ Aprovados</option>
              <option value="REJEITADO">✕ Rejeitados</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[9.5px] font-mono uppercase tracking-wider text-zinc-400 font-bold block">
              Categoria
            </label>
            <select
              value={filterCategoria}
              onChange={(e) => {
                setFilterCategoria(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-[#12141f] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-purple-500 cursor-pointer"
            >
              <option value="TODAS">Todas as Categorias</option>
              {CANONICAL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[9.5px] font-mono uppercase tracking-wider text-zinc-400 font-bold block">
              Operadora
            </label>
            <select
              value={filterOperadora}
              onChange={(e) => {
                setFilterOperadora(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-[#12141f] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-purple-500 cursor-pointer"
            >
              <option value="TODAS">Todas as Operadoras</option>
              {AUSTEN_OPERATOR_NAMES.slice(0, 16).map((op) => (
                <option key={op} value={op}>
                  {op}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[9.5px] font-mono uppercase tracking-wider text-zinc-400 font-bold block">
              Pesquisa
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Código, lote ou máquina..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-[#12141f] border border-zinc-800 rounded-lg pl-8 pr-2.5 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-purple-500 placeholder:text-zinc-600"
              />
            </div>
          </div>
        </div>
      </div>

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

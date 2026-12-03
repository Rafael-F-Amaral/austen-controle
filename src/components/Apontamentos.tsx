import React, { useState, useEffect, useMemo, useRef } from 'react';
import { FileText, RotateCcw, Search, Filter } from 'lucide-react';
import { getLocalSessionUser } from '../lib/auth';
import { getLocalTodayIso } from '../lib/dateUtils';
import { CANONICAL_CATEGORIES } from '../domain/categoryStyles';
import {
  buildApontamentosList,
  CANONICAL_OPERATORS_LIST,
  type ApontamentoItem,
} from '../domain/apontamentosBuilder';
import { fetchApontamentosRawData, type ApontamentosRawBundle } from '../services/apontamentosService';
import { ApontamentosTable, type ApontamentoSortField } from './apontamentos/ApontamentosTable';
import RelatorioProducaoSandbox from './RelatorioProducaoSandbox';

type SortDirection = 'asc' | 'desc';

export default function Apontamentos() {
  const [showBoletimModal, setShowBoletimModal] = useState(false);
  const [filterPeriodoType, setFilterPeriodoType] = useState<'DATA' | 'TODOS' | 'SEMANA' | 'MES'>('DATA');
  const [filterDate, setFilterDate] = useState<string>(getLocalTodayIso());
  const [filterStatus, setFilterStatus] = useState<string>('TODAS');
  const [filterCategoria, setFilterCategoria] = useState<string>('TODAS');
  const [filterOperadora, setFilterOperadora] = useState<string>('TODAS');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [expandedItemIds, setExpandedItemIds] = useState<Set<string>>(new Set());
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [sortField, setSortField] = useState<ApontamentoSortField>('data');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const [rawDbData, setRawDbData] = useState<ApontamentosRawBundle>({ regs: [], sess: [], maqs: [] });

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const bundle = await fetchApontamentosRawData();
        if (isMounted) {
          setRawDbData(bundle);
        }
      } catch (err) {
        console.warn('[Apontamentos] Erro ao carregar dados:', err);
      }
    }
    void loadData();
    return () => {
      isMounted = false;
    };
  }, [filterDate]);

  const allApontamentos = useMemo<ApontamentoItem[]>(() => {
    const sessionUser = getLocalSessionUser();
    const supervisorNome =
      sessionUser?.displayName || sessionUser?.nome || sessionUser?.email?.split('@')[0] || 'Controle';
    return buildApontamentosList(rawDbData.regs, filterDate, supervisorNome);
  }, [filterDate, rawDbData]);

  const filteredApontamentos = useMemo(() => {
    return allApontamentos.filter((item) => {
      if (filterStatus !== 'TODAS' && item.status !== filterStatus) return false;
      if (filterCategoria !== 'TODAS') {
        const itemCatNorm = item.categoria.toLowerCase();
        const filterCatNorm = filterCategoria.toLowerCase();
        if (!itemCatNorm.includes(filterCatNorm) && !filterCatNorm.includes(itemCatNorm)) return false;
      }
      if (filterOperadora !== 'TODAS' && item.operadora !== filterOperadora) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchCode = item.codigo.toLowerCase().includes(q);
        const matchLote = item.lote.toLowerCase().includes(q);
        const matchProc = item.processo.toLowerCase().includes(q);
        const matchOp = item.operadora.toLowerCase().includes(q);
        const matchMaq = item.numMaquina.toLowerCase().includes(q);
        if (!matchCode && !matchLote && !matchProc && !matchOp && !matchMaq) return false;
      }
      return true;
    });
  }, [allApontamentos, filterCategoria, filterOperadora, filterStatus, searchQuery]);

  const sortedApontamentos = useMemo(() => {
    return [...filteredApontamentos].sort((a, b) => {
      let comp = 0;
      switch (sortField) {
        case 'codigo': comp = a.codigo.localeCompare(b.codigo); break;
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
  }, [filteredApontamentos, sortDirection, sortField]);

  const metrics = useMemo(() => {
    const totalConf = sortedApontamentos.reduce((acc, i) => acc + i.conforme, 0);
    const totalRef = sortedApontamentos.reduce((acc, i) => acc + i.refugo, 0);
    const totalPcs = sortedApontamentos.reduce((acc, i) => acc + i.totalPecas, 0);
    return { totalConf, totalRef, totalPcs };
  }, [sortedApontamentos]);

  const handleSort = (field: ApontamentoSortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedItemIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCopy = (code: string, e: React.MouseEvent) => {
    e.stopPropagation();
    void navigator.clipboard.writeText(code);
    setCopiedCode(code);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedCode(null), 2000);
  };

  const resetFilters = () => {
    setFilterStatus('TODAS');
    setFilterCategoria('TODAS');
    setFilterOperadora('TODAS');
    setSearchQuery('');
    setFilterDate(getLocalTodayIso());
    setFilterPeriodoType('DATA');
  };

  const hasActiveFilters =
    filterStatus !== 'TODAS' ||
    filterCategoria !== 'TODAS' ||
    filterOperadora !== 'TODAS' ||
    searchQuery !== '' ||
    filterDate !== getLocalTodayIso() ||
    filterPeriodoType !== 'DATA';

  return (
    <div className="flex-1 p-4 md:p-6 lg:p-8 space-y-6 overflow-y-auto pb-28 font-sans" id="apontamentos-view">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black uppercase tracking-wider text-white">
            Apontamentos do Turno
          </h1>
          <p className="text-zinc-500 text-xs font-mono uppercase tracking-wider mt-1">
            Registro Cronológico das Bancadas e Células Industriais
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowBoletimModal(true)}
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

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-2.5 py-1 bg-purple-950/60 hover:bg-purple-900 text-purple-300 border border-purple-600/40 rounded text-[10px] font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Restaurar todos os filtros para Hoje"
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
                onChange={(e) => setFilterDate(e.target.value)}
                className="w-full bg-[#12141f] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-purple-500 cursor-pointer"
              />
              <button
                type="button"
                onClick={() => setFilterDate(getLocalTodayIso())}
                className={`px-2 py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase shrink-0 transition-colors cursor-pointer ${
                  filterDate === getLocalTodayIso()
                    ? 'bg-[#7B2CBF] text-white shadow-sm'
                    : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white'
                }`}
                title="Hoje"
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
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full bg-[#12141f] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-purple-500 cursor-pointer"
            >
              <option value="TODAS">Todos os Status</option>
              <option value="PRODUZINDO">● Produzindo</option>
              <option value="APROVADO">✓ Aprovado</option>
              <option value="ENCERRADO">● Encerrado</option>
              <option value="EM AUDITORIA">● Em Auditoria</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[9.5px] font-mono uppercase tracking-wider text-zinc-400 font-bold block">
              Categoria
            </label>
            <select
              value={filterCategoria}
              onChange={(e) => setFilterCategoria(e.target.value)}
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
              onChange={(e) => setFilterOperadora(e.target.value)}
              className="w-full bg-[#12141f] border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-purple-500 cursor-pointer"
            >
              <option value="TODAS">Todas as Operadoras</option>
              {CANONICAL_OPERATORS_LIST.map((op) => (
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
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#12141f] border border-zinc-800 rounded-lg pl-8 pr-2.5 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-purple-500 placeholder:text-zinc-600"
              />
            </div>
          </div>
        </div>
      </div>

      <ApontamentosTable
        sortedApontamentos={sortedApontamentos}
        sortField={sortField}
        sortDirection={sortDirection}
        expandedItemIds={expandedItemIds}
        copiedCode={copiedCode}
        filterDate={filterDate}
        metrics={metrics}
        onSort={handleSort}
        onToggleExpand={toggleExpand}
        onCopy={handleCopy}
        onResetFilters={resetFilters}
      />

      {showBoletimModal && (
        <RelatorioProducaoSandbox
          isOpen={true}
          isModalMode={true}
          initialDate={filterDate}
          initialPeriodoType={filterPeriodoType}
          onClose={() => setShowBoletimModal(false)}
        />
      )}
    </div>
  );
}

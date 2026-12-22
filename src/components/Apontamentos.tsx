import React, { useState, useEffect, useMemo, useRef } from 'react';
import { FileText, RotateCcw, Search } from 'lucide-react';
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
        case 'codigo':
          comp = a.codigo.localeCompare(b.codigo);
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
    <div
      className="flex-1 p-4 md:p-6 lg:p-8 flex flex-col gap-6 overflow-y-auto pb-24 bg-[#EAE7DF] text-[#182026] font-sans"
      id="apontamentos-view"
    >
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#D6D1C6]">
        <div className="min-w-0">
          <h1 className="austen-display text-2xl md:text-3xl font-semibold text-[#182026] leading-tight">
            Registros do turno
          </h1>
          <p className="text-sm text-[#4A5560] mt-1">
            Histórico cronológico de lotes, ritmo produtivo e qualidade das bancadas.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setShowBoletimModal(true)}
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
                Resumo do turno
              </h2>
              <p className="text-xs text-[#9BA8B5] mt-0.5 font-mono tabular-nums">
                Data ativa: {filterDate}
              </p>
            </div>

            <div className="pb-4 border-b border-white/10">
              <div className="austen-display text-4xl font-semibold tabular-nums text-[#F3F4F6] leading-none">
                {metrics.totalPcs.toLocaleString('pt-BR')}
              </div>
              <p className="text-xs text-[#9BA8B5] mt-1.5">
                Peças apontadas em {sortedApontamentos.length}{' '}
                {sortedApontamentos.length === 1 ? 'registro' : 'registros'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-[#1F2C38] rounded-lg p-3 border border-white/10">
                <span className="text-xs text-[#9BA8B5] block">Conformes</span>
                <span className="austen-display text-xl font-semibold tabular-nums text-[#6EE7D8] mt-1 block">
                  {metrics.totalConf.toLocaleString('pt-BR')}
                </span>
              </div>
              <div className="bg-[#1F2C38] rounded-lg p-3 border border-white/10">
                <span className="text-xs text-[#9BA8B5] block">Refugo</span>
                <span className="austen-display text-xl font-semibold tabular-nums text-[#FCA5A5] mt-1 block">
                  {metrics.totalRef.toLocaleString('pt-BR')}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl p-4 flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#D6D1C6]">
              <h3 className="text-sm font-semibold text-[#182026]">Refinar registros</h3>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-medium text-[#1C6E68] hover:underline flex items-center gap-1 cursor-pointer"
                  title="Restaurar todos os filtros para hoje"
                >
                  <RotateCcw size={12} />
                  <span>Limpar</span>
                </button>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="apontamentos-busca" className="text-xs font-medium text-[#4A5560]">
                Busca rápida
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#6E7A85] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="apontamentos-busca"
                  type="text"
                  placeholder="Código, lote ou estação..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full austen-input pl-8 pr-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="apontamentos-data" className="text-xs font-medium text-[#4A5560]">
                Data do turno
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="apontamentos-data"
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="w-full austen-input px-2.5 py-2 text-xs font-mono tabular-nums cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => setFilterDate(getLocalTodayIso())}
                  className={`px-2.5 py-2 rounded-lg text-xs font-medium shrink-0 transition-[color,background-color,border-color] cursor-pointer border ${
                    filterDate === getLocalTodayIso()
                      ? 'bg-[#1C6E68] text-white border-[#1C6E68]'
                      : 'bg-[#FCFBF8] border-[#C2BCB0] text-[#4A5560] hover:text-[#182026]'
                  }`}
                  title="Selecionar data de hoje"
                >
                  Hoje
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="apontamentos-status" className="text-xs font-medium text-[#4A5560]">
                Situação
              </label>
              <select
                id="apontamentos-status"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full austen-input px-2.5 py-2 text-xs cursor-pointer"
              >
                <option value="TODAS">Todas as situações</option>
                <option value="PRODUZINDO">Em produção</option>
                <option value="APROVADO">Aprovado</option>
                <option value="ENCERRADO">Encerrado</option>
                <option value="EM AUDITORIA">Em auditoria</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="apontamentos-categoria" className="text-xs font-medium text-[#4A5560]">
                Categoria
              </label>
              <select
                id="apontamentos-categoria"
                value={filterCategoria}
                onChange={(e) => setFilterCategoria(e.target.value)}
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
              <label htmlFor="apontamentos-operadora" className="text-xs font-medium text-[#4A5560]">
                Operadora
              </label>
              <select
                id="apontamentos-operadora"
                value={filterOperadora}
                onChange={(e) => setFilterOperadora(e.target.value)}
                className="w-full austen-input px-2.5 py-2 text-xs cursor-pointer"
              >
                <option value="TODAS">Todas as operadoras</option>
                {CANONICAL_OPERATORS_LIST.map((op) => (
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
        </div>
      </div>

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

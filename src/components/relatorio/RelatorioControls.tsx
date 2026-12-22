import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Download,
  FileText,
  Filter,
  Loader2,
  RotateCcw,
  X,
} from 'lucide-react';
import { formatApprovedLabel } from '../../domain/boletimRules';
import type {
  DisplayMode,
  LinhaGrupoFiltro,
  PeriodoFiltro,
  SubcategoriaFiltro,
} from '../../types/relatorio';
import { DatePickerDropdown } from '../shared/DatePickerDropdown';

interface RelatorioControlsProps {
  selectedModoAprovacao: string;
  onSelectModoAprovacao: (modo: string) => void;
  isModoMenuOpen: boolean;
  onToggleModoMenu: () => void;
  onCloseModoMenu: () => void;
  approvedDatesList: string[];
  onRefreshApprovedDates: () => void;
  onDownloadPdf: () => void;
  isGeneratingPdf: boolean;
  isModalMode: boolean;
  onClose?: () => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  filterPeriodoType: PeriodoFiltro;
  onChangePeriodoType: (val: PeriodoFiltro) => void;
  reportDate: string;
  onSelectReportDate: (isoDate: string) => void;
  filterLinhaGrupo: LinhaGrupoFiltro;
  onChangeLinhaGrupo: (val: LinhaGrupoFiltro) => void;
  filterSubcategoria: SubcategoriaFiltro;
  onChangeSubcategoria: (val: SubcategoriaFiltro) => void;
  filterPessoa: string;
  onChangePessoa: (val: string) => void;
  availablePessoas: string[];
  filterOperacao: string;
  onChangeOperacao: (val: string) => void;
  availableOperacoes: string[];
  filterTipoMaquina: string;
  onChangeTipoMaquina: (val: string) => void;
  availableTiposMaquina: string[];
  filterLote: string;
  onChangeLote: (val: string) => void;
  availableLotes: string[];
  filterHora: string;
  onChangeHora: (val: string) => void;
  availableHorarios: string[];
  displayMode: DisplayMode;
  onChangeDisplayMode: (mode: DisplayMode) => void;
  pdfDownloadError: string | null;
  pdfDownloadUrl: { url: string; fileName: string } | null;
}

export function RelatorioControls({
  selectedModoAprovacao,
  onSelectModoAprovacao,
  isModoMenuOpen,
  onToggleModoMenu,
  onCloseModoMenu,
  approvedDatesList,
  onRefreshApprovedDates,
  onDownloadPdf,
  isGeneratingPdf,
  isModalMode,
  onClose,
  hasActiveFilters,
  onResetFilters,
  filterPeriodoType,
  onChangePeriodoType,
  reportDate,
  onSelectReportDate,
  filterLinhaGrupo,
  onChangeLinhaGrupo,
  filterSubcategoria,
  onChangeSubcategoria,
  filterPessoa,
  onChangePessoa,
  availablePessoas,
  filterOperacao,
  onChangeOperacao,
  availableOperacoes,
  filterTipoMaquina,
  onChangeTipoMaquina,
  availableTiposMaquina,
  filterLote,
  onChangeLote,
  availableLotes,
  filterHora,
  onChangeHora,
  availableHorarios,
  displayMode,
  onChangeDisplayMode,
  pdfDownloadError,
  pdfDownloadUrl,
}: RelatorioControlsProps) {
  return (
    <div className="no-print relative z-40 bg-[#F7F5F0] border border-purple-500/30 rounded-2xl p-5 shadow-sm space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#D6D1C6]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-950/80 border border-purple-500/50 flex items-center justify-center text-purple-300 shadow-md">
            <FileText size={22} />
          </div>
          <h1 className="text-lg font-black text-[#182026] tracking-wide">Boletim de impressão</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* SELETOR: TEMPO REAL / PROCESSOS APROVADOS */}
          <div className="relative modo-menu-container">
            <button
              type="button"
              onClick={() => {
                onToggleModoMenu();
                onRefreshApprovedDates();
              }}
              className={`px-4 py-2.5 font-extrabold text-xs rounded-xl border flex items-center gap-2 cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98] ${
                selectedModoAprovacao === 'TEMPO_REAL'
                  ? 'bg-[#F7F5F0] hover:bg-[#E5E1D8] text-purple-300 border-purple-500/40 shadow-sm'
                  : 'bg-emerald-950/90 hover:bg-emerald-900 text-emerald-300 border-emerald-400 shadow-lg shadow-emerald-950/60'
              }`}
              title="Alternar entre Tempo Real e Produção Homologada / Aprovada"
            >
              {selectedModoAprovacao === 'TEMPO_REAL' ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Tempo real</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={15} className="text-emerald-400 stroke-[2.5]" />
                  <span className="capitalize">{formatApprovedLabel(selectedModoAprovacao)}</span>
                </>
              )}
              <ChevronDown
                size={14}
                className={`text-[#64748B] transition-transform ${isModoMenuOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {isModoMenuOpen && (
              <div className="absolute top-full left-0 sm:right-0 sm:left-auto mt-2 w-64 bg-[#F7F5F0] border border-[#C2BCB0] rounded-xl shadow-sm z-[100] p-2 text-xs select-none">
                <button
                  type="button"
                  onClick={() => {
                    onSelectModoAprovacao('TEMPO_REAL');
                    onCloseModoMenu();
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-bold transition-all text-left cursor-pointer ${
                    selectedModoAprovacao === 'TEMPO_REAL'
                      ? 'bg-purple-900/60 text-purple-200 border border-purple-500/50 shadow-sm'
                      : 'text-[#334155] hover:bg-[#E5E1D8] hover:text-[#182026]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Tempo real</span>
                  </div>
                  {selectedModoAprovacao === 'TEMPO_REAL' && (
                    <CheckCircle2 size={14} className="text-purple-400" />
                  )}
                </button>

                <div className="my-1.5 border-t border-[#D6D1C6]" />

                <div className="px-2 py-1 text-[10px] font-bold text-[#64748B] uppercase tracking-wider">
                  Processos Aprovados
                </div>

                {/* Container com scrollbar lateral para 5 ou mais opções de aprovado */}
                <div
                  className="max-h-[175px] overflow-y-auto space-y-1 pr-1 custom-approved-scrollbar"
                  style={{
                    scrollbarWidth: 'thin',
                    scrollbarColor: '#7B2CBF #18181b',
                  }}
                >
                  {approvedDatesList.length === 0 ? (
                    <div className="p-2 text-[#64748B] text-[11px] italic text-center">
                      Nenhuma data homologada encontrada
                    </div>
                  ) : (
                    approvedDatesList.map((isoDate) => {
                      const isSelected = selectedModoAprovacao === isoDate;
                      const label = formatApprovedLabel(isoDate);

                      return (
                        <button
                          key={isoDate}
                          type="button"
                          onClick={() => {
                            onSelectModoAprovacao(isoDate);
                            onChangePeriodoType('DATA');
                            onSelectReportDate(isoDate);
                            onCloseModoMenu();
                          }}
                          className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg font-semibold text-xs transition-all text-left cursor-pointer ${
                            isSelected
                              ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/50 shadow-sm font-bold'
                              : 'text-[#334155] hover:bg-[#E5E1D8] hover:text-[#182026]'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <CheckCircle2
                              size={13}
                              className={isSelected ? 'text-emerald-400' : 'text-[#64748B]'}
                            />
                            <span className="capitalize">{label}</span>
                          </div>
                          {isSelected && (
                            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-mono">
                              Ativo
                            </span>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={isGeneratingPdf}
            className="px-5 py-2.5 bg-[#7B2CBF] hover:bg-[#6b21a8] disabled:opacity-50 text-[#182026] font-extrabold text-xs rounded-xl shadow-lg shadow-purple-950/60 border border-purple-400 flex items-center gap-2 cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            {isGeneratingPdf ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Gerando PDF A4...</span>
              </>
            ) : (
              <>
                <Download size={16} className="stroke-[2.5]" />
                <span>Baixar em PDF</span>
              </>
            )}
          </button>

          {isModalMode && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2.5 bg-[#F7F5F0] hover:bg-red-950/80 text-[#334155] hover:text-red-300 rounded-xl border border-[#C2BCB0] hover:border-red-500/50 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
            >
              <X size={18} />
              <span className="hidden sm:inline">Fechar (ESC)</span>
            </button>
          )}
        </div>
      </div>

      {/* SEÇÃO PRINCIPAL DE FILTROS DE PRODUÇÃO */}
      <div className="bg-[#F7F5F0] border border-purple-500/20 rounded-xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter size={15} className="text-purple-400" />
            <span className="text-xs font-black text-[#182026] uppercase tracking-wider">
              Filtros do Boletim (Recalcula Somas & Tabelas em Tempo Real)
            </span>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="px-2.5 py-1 bg-red-950/80 hover:bg-red-900 text-red-300 border border-red-500/40 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all"
            >
              <RotateCcw size={11} />
              <span>Limpar Filtros</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 text-xs">
          <div className="space-y-1">
            <label className="h-4 flex items-center text-[10px] font-bold text-[#64748B] uppercase tracking-wider truncate">
              Período
            </label>
            <select
              value={filterPeriodoType}
              onChange={(e) => onChangePeriodoType(e.target.value as PeriodoFiltro)}
              className="w-full h-8 bg-[#EAE7DF] border border-[#C2BCB0] text-[#182026] rounded-lg px-2 font-semibold text-xs focus:border-purple-500 focus:outline-none"
            >
              <option value="TODOS">Todos os Períodos</option>
              <option value="DATA">Por Data (Dia)</option>
              <option value="SEMANA">Por Semana</option>
              <option value="MES">Por Mês</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="h-4 flex items-center text-[10px] font-bold text-[#64748B] uppercase tracking-wider truncate">
              Data
            </label>
            <DatePickerDropdown
              selectedDate={reportDate}
              onSelectDate={(iso) => {
                onSelectReportDate(iso);
                if (filterPeriodoType === 'TODOS') {
                  onChangePeriodoType('DATA');
                }
              }}
              containerClassName="z-50 report-date-picker-container"
              dropdownClassName="absolute top-full left-0 mt-2 p-3 bg-[#F7F5F0] border border-[#D6D1C6] rounded-lg shadow-sm z-[100] w-64 select-none"
              renderTrigger={({ toggle, formattedDate }) => (
                <button
                  type="button"
                  onClick={toggle}
                  className="w-full h-8 flex items-center gap-2 bg-[#EAE7DF] border border-[#C2BCB0] text-[#182026] rounded-lg px-2 font-semibold text-xs focus:border-purple-500 focus:outline-none cursor-pointer hover:border-purple-400 transition-colors"
                >
                  <Calendar className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span className="truncate">{formattedDate || 'Selecionar Data'}</span>
                </button>
              )}
            />
          </div>

          {/* LINHA (LINHA A, LINHA B, DIVERSOS) */}
          <div className="space-y-1">
            <label className="h-4 flex items-center text-[10px] font-bold text-purple-300 uppercase tracking-wider truncate">
              Linha
            </label>
            <select
              value={filterLinhaGrupo}
              onChange={(e) => {
                const val = e.target.value as LinhaGrupoFiltro;
                onChangeLinhaGrupo(val);
                if (
                  val === 'Linha A' &&
                  (filterSubcategoria === 'Painéis de Controle' ||
                    filterSubcategoria === 'Atuadores Lineares' ||
                    filterSubcategoria === 'Atuadores e Painéis')
                ) {
                  onChangeSubcategoria('TODAS');
                } else if (
                  val === 'Linha B' &&
                  (filterSubcategoria === 'Válvulas Proporcionais' || filterSubcategoria === 'Módulos Hidráulicos')
                ) {
                  onChangeSubcategoria('TODAS');
                }
              }}
              className="w-full h-8 bg-[#EAE7DF] border border-[#C2BCB0] text-[#182026] rounded-lg px-2 font-semibold text-xs focus:border-purple-500 focus:outline-none"
            >
              <option value="TODAS">Todas (Linha A / B / Div.)</option>
              <option value="Linha A">Linha A</option>
              <option value="Linha B">Linha B</option>
              <option value="Diversos">Diversos</option>
            </select>
          </div>

          {/* MÓDULO / SUBSISTEMA */}
          <div className="space-y-1">
            <label className="h-4 flex items-center text-[10px] font-bold text-purple-300 uppercase tracking-wider truncate">
              Subsistema
            </label>
            <select
              value={filterSubcategoria}
              onChange={(e) => {
                const val = e.target.value as SubcategoriaFiltro;
                onChangeSubcategoria(val);
                if (val === 'Válvulas Proporcionais' || val === 'Módulos Hidráulicos') {
                  if (filterLinhaGrupo === 'Linha B') onChangeLinhaGrupo('TODAS');
                } else if (
                  val === 'Painéis de Controle' ||
                  val === 'Atuadores Lineares' ||
                  val === 'Atuadores e Painéis'
                ) {
                  if (filterLinhaGrupo === 'Linha A') onChangeLinhaGrupo('TODAS');
                }
              }}
              className="w-full h-8 bg-[#EAE7DF] border border-[#C2BCB0] text-[#182026] rounded-lg px-2 font-semibold text-xs focus:border-purple-500 focus:outline-none"
            >
              <option value="TODAS">Todos os Subsistemas</option>
              <option value="Módulos Hidráulicos">Módulos Hidráulicos</option>
              <option value="Válvulas Proporcionais">Válvulas Proporcionais</option>
              <option value="Atuadores Lineares">Atuadores Lineares</option>
              <option value="Painéis de Controle">Painéis de Controle</option>
              <option value="Atuadores e Painéis">Atuadores e Painéis</option>
              <option value="Diversos">Diversos</option>
            </select>
          </div>

          {/* OPERADORA */}
          <div className="space-y-1">
            <label className="h-4 flex items-center text-[10px] font-bold text-[#64748B] uppercase tracking-wider truncate">
              Operadora
            </label>
            <select
              value={filterPessoa}
              onChange={(e) => onChangePessoa(e.target.value)}
              className="w-full h-8 bg-[#EAE7DF] border border-[#C2BCB0] text-[#182026] rounded-lg px-2 font-semibold text-xs focus:border-purple-500 focus:outline-none"
            >
              <option value="TODAS">Todas ({availablePessoas.length} pessoas)</option>
              {availablePessoas.map((nome) => (
                <option key={nome} value={nome}>
                  {nome}
                </option>
              ))}
            </select>
          </div>

          {/* OPERAÇÃO */}
          <div className="space-y-1">
            <label className="h-4 flex items-center text-[10px] font-bold text-[#64748B] uppercase tracking-wider truncate">
              Operação
            </label>
            <select
              value={filterOperacao}
              onChange={(e) => onChangeOperacao(e.target.value)}
              className="w-full h-8 bg-[#EAE7DF] border border-[#C2BCB0] text-[#182026] rounded-lg px-2 font-semibold text-xs focus:border-purple-500 focus:outline-none"
            >
              <option value="TODAS">Todos ({availableOperacoes.length} processos)</option>
              {availableOperacoes.map((op) => (
                <option key={op} value={op}>
                  {op}
                </option>
              ))}
            </select>
          </div>

          {/* MÁQUINA */}
          <div className="space-y-1">
            <label className="h-4 flex items-center text-[10px] font-bold text-[#64748B] uppercase tracking-wider truncate">
              Máquina
            </label>
            <select
              value={filterTipoMaquina}
              onChange={(e) => onChangeTipoMaquina(e.target.value)}
              className="w-full h-8 bg-[#EAE7DF] border border-[#C2BCB0] text-[#182026] rounded-lg px-2 font-semibold text-xs focus:border-purple-500 focus:outline-none"
            >
              <option value="TODOS">Todos os Tipos ({availableTiposMaquina.length})</option>
              {availableTiposMaquina.map((tm) => (
                <option key={tm} value={tm}>
                  {tm}
                </option>
              ))}
            </select>
          </div>

          {/* LOTE */}
          <div className="space-y-1">
            <label className="h-4 flex items-center text-[10px] font-bold text-[#64748B] uppercase tracking-wider truncate">
              Lote
            </label>
            <select
              value={filterLote}
              onChange={(e) => onChangeLote(e.target.value)}
              className="w-full h-8 bg-[#EAE7DF] border border-[#C2BCB0] text-[#182026] rounded-lg px-2 font-semibold text-xs focus:border-purple-500 focus:outline-none"
            >
              <option value="TODOS">Todos os Lotes ({availableLotes.length})</option>
              {availableLotes.map((l) => (
                <option key={l} value={l}>
                  Lote {l}
                </option>
              ))}
            </select>
          </div>

          {/* HORA */}
          <div className="space-y-1">
            <label className="h-4 flex items-center text-[10px] font-bold text-[#64748B] uppercase tracking-wider truncate">
              Hora
            </label>
            <select
              value={filterHora}
              onChange={(e) => onChangeHora(e.target.value)}
              className="w-full h-8 bg-[#EAE7DF] border border-[#C2BCB0] text-[#182026] rounded-lg px-2 font-semibold text-xs focus:border-purple-500 focus:outline-none"
            >
              <option value="TODAS">Todas as Horas</option>
              {availableHorarios.map((h) => (
                <option key={h} value={h}>
                  {h}:00h
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1">
        <div className="bg-[#EAE7DF] border border-[#D6D1C6] rounded-xl p-3 space-y-1.5 min-w-[280px]">
          <label className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">
            Forma de Exibição
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onChangeDisplayMode('somado')}
              className={`py-1.5 px-3 rounded-lg font-extrabold text-[10px] uppercase tracking-wider border transition-all text-center ${
                displayMode === 'somado'
                  ? 'bg-purple-900/90 border-purple-400 text-[#182026] shadow-md shadow-purple-950/50'
                  : 'bg-[#F7F5F0] border-[#D6D1C6] text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              Somado (Pessoa)
            </button>
            <button
              type="button"
              onClick={() => onChangeDisplayMode('apontamento')}
              className={`py-1.5 px-3 rounded-lg font-extrabold text-[10px] uppercase tracking-wider border transition-all text-center ${
                displayMode === 'apontamento'
                  ? 'bg-purple-900/90 border-purple-400 text-[#182026] shadow-md shadow-purple-950/50'
                  : 'bg-[#F7F5F0] border-[#D6D1C6] text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              Apontamento a Apontamento
            </button>
          </div>
        </div>
      </div>

      {pdfDownloadError && (
        <div className="flex items-center gap-2 p-3 bg-red-950/80 border border-red-500/50 rounded-xl text-xs text-red-300">
          <AlertTriangle size={16} className="text-red-400 shrink-0" />
          <span>{pdfDownloadError}</span>
        </div>
      )}

      {pdfDownloadUrl && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-emerald-950/80 border border-emerald-500/50 rounded-xl text-xs text-emerald-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
            <span>
              <strong>PDF Pronto!</strong> Caso o download não tenha iniciado automaticamente:
            </span>
          </div>
          <a
            href={pdfDownloadUrl.url}
            download={pdfDownloadUrl.fileName}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white font-bold rounded-lg shadow inline-flex items-center gap-1.5 transition-all"
          >
            <Download size={14} />
            <span>Clique aqui para Salvar o Arquivo</span>
          </a>
        </div>
      )}
    </div>
  );
}

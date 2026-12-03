import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import jsPDF from 'jspdf';
import { toPng } from 'html-to-image';
import { getOperacaoInfo } from '../lib/operacoesCanonicas';
import {
  applyApprovalMode,
  computeOperacoesChaveTotais,
  filterColaboradorasData,
  flattenReportProcessos,
} from '../domain/boletimRules';
import { fetchBoletimApprovedDates, fetchBoletimReportData } from '../services/relatorioService';
import type {
  ColaboradoraRelatorio,
  DisplayMode,
  LinhaGrupoFiltro,
  PeriodoFiltro,
  SubcategoriaFiltro,
} from '../types/relatorio';
import { RelatorioControls } from './relatorio/RelatorioControls';
import { RelatorioA4Sheet } from './relatorio/RelatorioA4Sheet';

interface RelatorioProducaoSandboxProps {
  isOpen?: boolean;
  isModalMode?: boolean;
  initialDate?: string;
  initialPeriodoType?: string;
  onClose?: () => void;
}

function getLocalTodayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function RelatorioProducaoSandbox({
  isOpen = true,
  isModalMode = false,
  onClose,
}: RelatorioProducaoSandboxProps) {
  const [displayMode, setDisplayMode] = useState<DisplayMode>('somado');
  const pageOrientation = 'portrait' as const;
  const density = 'compact' as const;
  const showSignatures = true;
  const supervisorName = '';

  const [reportData, setReportData] = useState<ColaboradoraRelatorio[]>([]);
  const [filterPeriodoType, setFilterPeriodoType] = useState<PeriodoFiltro>('DATA');
  const [reportDate, setReportDate] = useState<string>(getLocalTodayStr);
  const [emissionTime] = useState<string>(() => {
    const d = new Date();
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  });

  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfDownloadError, setPdfDownloadError] = useState<string | null>(null);
  const [pdfDownloadUrl, setPdfDownloadUrl] = useState<{ url: string; fileName: string } | null>(null);

  const [filterLinhaGrupo, setFilterLinhaGrupo] = useState<LinhaGrupoFiltro>('TODAS');
  const [filterSubcategoria, setFilterSubcategoria] = useState<SubcategoriaFiltro>('TODAS');
  const [filterOperacao, setFilterOperacao] = useState<string>('TODAS');
  const [filterTipoMaquina, setFilterTipoMaquina] = useState<string>('TODOS');
  const [filterLote, setFilterLote] = useState<string>('TODOS');
  const [filterPessoa, setFilterPessoa] = useState<string>('TODAS');
  const [filterHora, setFilterHora] = useState<string>('TODAS');

  const [selectedModoAprovacao, setSelectedModoAprovacao] = useState<string>('TEMPO_REAL');
  const [isModoMenuOpen, setIsModoMenuOpen] = useState<boolean>(false);
  const [approvedDatesList, setApprovedDatesList] = useState<string[]>([]);

  const downloadCleanupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Revoga ObjectURL anterior ao substituir ou desmontar para evitar vazamento de Blob em memória
  useEffect(() => {
    const currentUrl = pdfDownloadUrl?.url;
    return () => {
      if (currentUrl) {
        URL.revokeObjectURL(currentUrl);
      }
    };
  }, [pdfDownloadUrl]);

  useEffect(() => {
    return () => {
      if (downloadCleanupTimerRef.current) {
        clearTimeout(downloadCleanupTimerRef.current);
      }
    };
  }, []);

  // Fecha o menu de homologados ao clicar fora
  useEffect(() => {
    if (!isModoMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.modo-menu-container')) {
        setIsModoMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isModoMenuOpen]);

  const fetchApprovedDates = useCallback(async () => {
    try {
      const dates = await fetchBoletimApprovedDates();
      setApprovedDatesList(dates);
    } catch (err) {
      console.warn('Erro ao buscar datas aprovadas:', err);
    }
  }, []);

  useEffect(() => {
    void fetchApprovedDates();
  }, [fetchApprovedDates]);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const grouped = await fetchBoletimReportData({
          reportDate,
          filterPeriodoType,
          selectedModoAprovacao,
          supervisorName,
        });
        if (active) setReportData(grouped);
      } catch (err) {
        console.warn('Erro ao buscar dados reais para o relatório:', err);
        if (active) setReportData([]);
      }
    };
    void loadData();
    return () => {
      active = false;
    };
  }, [reportDate, filterPeriodoType, selectedModoAprovacao, supervisorName]);

  const baseReportData = useMemo(
    () => applyApprovalMode(reportData, selectedModoAprovacao),
    [reportData, selectedModoAprovacao]
  );

  const availableOperacoes = useMemo(() => {
    const set = new Set<string>();
    baseReportData.forEach((c) =>
      c.processos.forEach((p) => {
        const pInfo = getOperacaoInfo(p.operacao_nome);
        const lGrupo = p.linha_grupo || pInfo.linha_grupo;
        const cBoletim = p.categoria_boletim || pInfo.categoria_boletim;
        if (filterLinhaGrupo !== 'TODAS' && lGrupo !== filterLinhaGrupo) return;
        if (filterSubcategoria !== 'TODAS') {
          if (filterSubcategoria === 'Atuadores e Painéis') {
            if (cBoletim !== 'Painéis de Controle' && cBoletim !== 'Atuadores Lineares') return;
          } else if (cBoletim !== filterSubcategoria) {
            return;
          }
        }
        if (p.operacao_nome) set.add(p.operacao_nome);
      })
    );
    return Array.from(set).sort();
  }, [baseReportData, filterLinhaGrupo, filterSubcategoria]);

  const availableTiposMaquina = useMemo(() => {
    const set = new Set<string>();
    baseReportData.forEach((c) =>
      c.processos.forEach((p) => {
        if (p.tipo_maquina) set.add(p.tipo_maquina);
      })
    );
    return Array.from(set).sort();
  }, [baseReportData]);

  const availableLotes = useMemo(() => {
    const set = new Set<string>();
    baseReportData.forEach((c) =>
      c.processos.forEach((p) => {
        if (p.lote && p.lote !== '-') set.add(p.lote);
      })
    );
    return Array.from(set).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }, [baseReportData]);

  const availablePessoas = useMemo(() => {
    return baseReportData.map((c) => c.nome).sort();
  }, [baseReportData]);

  const availableHorarios = useMemo(() => {
    const set = new Set<string>();
    baseReportData.forEach((c) =>
      c.processos.forEach((p) => {
        if (p.horario_inicio) {
          set.add(p.horario_inicio.slice(0, 2));
        }
      })
    );
    return Array.from(set).sort();
  }, [baseReportData]);

  const hasActiveFilters =
    filterLinhaGrupo !== 'TODAS' ||
    filterSubcategoria !== 'TODAS' ||
    filterOperacao !== 'TODAS' ||
    filterTipoMaquina !== 'TODOS' ||
    filterLote !== 'TODOS' ||
    filterPessoa !== 'TODAS' ||
    filterHora !== 'TODAS';

  const handleResetFilters = () => {
    setFilterLinhaGrupo('TODAS');
    setFilterSubcategoria('TODAS');
    setFilterOperacao('TODAS');
    setFilterTipoMaquina('TODOS');
    setFilterLote('TODOS');
    setFilterPessoa('TODAS');
    setFilterHora('TODAS');
  };

  const filteredReportData = useMemo(
    () =>
      filterColaboradorasData(baseReportData, {
        filterPessoa,
        filterLinhaGrupo,
        filterSubcategoria,
        filterOperacao,
        filterTipoMaquina,
        filterLote,
        filterHora,
      }),
    [
      baseReportData,
      filterPessoa,
      filterLinhaGrupo,
      filterSubcategoria,
      filterOperacao,
      filterTipoMaquina,
      filterLote,
      filterHora,
    ]
  );

  const flatProcessos = useMemo(
    () => flattenReportProcessos(filteredReportData, displayMode, supervisorName),
    [filteredReportData, displayMode, supervisorName]
  );

  const operacoesChaveTotais = useMemo(
    () => computeOperacoesChaveTotais(filteredReportData),
    [filteredReportData]
  );

  const handleDownloadPdf = async () => {
    const element = document.getElementById('relatorio-a4-imprimivel');
    if (!element) {
      alert('Elemento do relatório não encontrado.');
      return;
    }

    setIsGeneratingPdf(true);
    setPdfDownloadError(null);

    try {
      const imgData = await toPng(element, {
        quality: 0.98,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        cacheBust: true,
      });

      const img = new Image();
      img.src = imgData;
      await new Promise((resolve) => {
        img.onload = resolve;
      });

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pdfWidth;
      const imgHeight = (img.naturalHeight * imgWidth) / img.naturalWidth;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pdfHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pdfHeight;
      }

      const cleanDate = reportDate || new Date().toISOString().split('T')[0];
      const cleanTime = (emissionTime || '16-00').replace(':', '-');
      const fileName = `AUSTEN_Boletim_Producao_${cleanDate}_${cleanTime}h.pdf`;

      const pdfBlob = pdf.output('blob');
      const blobUrl = URL.createObjectURL(pdfBlob);
      setPdfDownloadUrl({ url: blobUrl, fileName });

      try {
        pdf.save(fileName);
      } catch (saveErr) {
        console.warn('pdf.save fallback:', saveErr);
      }

      const downloadLink = document.createElement('a');
      downloadLink.href = blobUrl;
      downloadLink.download = fileName;
      downloadLink.target = '_blank';
      document.body.appendChild(downloadLink);
      downloadLink.click();

      if (downloadCleanupTimerRef.current) {
        clearTimeout(downloadCleanupTimerRef.current);
      }
      downloadCleanupTimerRef.current = setTimeout(() => {
        if (document.body.contains(downloadLink)) {
          document.body.removeChild(downloadLink);
        }
      }, 3000);
    } catch (error: unknown) {
      console.error('Erro ao gerar PDF:', error);
      const message =
        error instanceof Error ? error.message : 'Erro ao processar imagem para PDF.';
      setPdfDownloadError(message);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  if (isModalMode && !isOpen) return null;

  const mainContent = (
    <div
      className={`w-full text-zinc-100 space-y-6 ${
        isModalMode
          ? 'bg-zinc-950 p-4 sm:p-6 rounded-2xl border border-purple-500/30 max-w-7xl mx-auto shadow-2xl my-4'
          : 'min-h-screen bg-zinc-950 p-3 sm:p-6'
      }`}
    >
      <RelatorioControls
        selectedModoAprovacao={selectedModoAprovacao}
        onSelectModoAprovacao={setSelectedModoAprovacao}
        isModoMenuOpen={isModoMenuOpen}
        onToggleModoMenu={() => setIsModoMenuOpen((prev) => !prev)}
        onCloseModoMenu={() => setIsModoMenuOpen(false)}
        approvedDatesList={approvedDatesList}
        onRefreshApprovedDates={() => void fetchApprovedDates()}
        onDownloadPdf={() => void handleDownloadPdf()}
        isGeneratingPdf={isGeneratingPdf}
        isModalMode={isModalMode}
        onClose={onClose}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        filterPeriodoType={filterPeriodoType}
        onChangePeriodoType={setFilterPeriodoType}
        reportDate={reportDate}
        onSelectReportDate={setReportDate}
        filterLinhaGrupo={filterLinhaGrupo}
        onChangeLinhaGrupo={setFilterLinhaGrupo}
        filterSubcategoria={filterSubcategoria}
        onChangeSubcategoria={setFilterSubcategoria}
        filterPessoa={filterPessoa}
        onChangePessoa={setFilterPessoa}
        availablePessoas={availablePessoas}
        filterOperacao={filterOperacao}
        onChangeOperacao={setFilterOperacao}
        availableOperacoes={availableOperacoes}
        filterTipoMaquina={filterTipoMaquina}
        onChangeTipoMaquina={setFilterTipoMaquina}
        availableTiposMaquina={availableTiposMaquina}
        filterLote={filterLote}
        onChangeLote={setFilterLote}
        availableLotes={availableLotes}
        filterHora={filterHora}
        onChangeHora={setFilterHora}
        availableHorarios={availableHorarios}
        displayMode={displayMode}
        onChangeDisplayMode={setDisplayMode}
        pdfDownloadError={pdfDownloadError}
        pdfDownloadUrl={pdfDownloadUrl}
      />

      <RelatorioA4Sheet
        pageOrientation={pageOrientation}
        density={density}
        filterPessoa={filterPessoa}
        selectedModoAprovacao={selectedModoAprovacao}
        emissionTime={emissionTime}
        totalColaboradoras={filteredReportData.length}
        totalRegistrosProcessos={flatProcessos.length}
        operacoesChaveTotais={operacoesChaveTotais}
        flatProcessos={flatProcessos}
        showSignatures={showSignatures}
      />

      <style>{`
        @media print {
          body {
            background-color: #ffffff !important;
            color: #000000 !important;
          }
          .no-print {
            display: none !important;
          }
          #relatorio-a4-imprimivel {
            box-shadow: none !important;
            border: none !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
          }
          @page {
            size: A4 ${pageOrientation};
            margin: 6mm 6mm 6mm 6mm;
          }
        }
      `}</style>
    </div>
  );

  if (isModalMode) {
    return (
      <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md overflow-y-auto p-2 sm:p-4 flex justify-center items-start">
        {mainContent}
      </div>
    );
  }

  return mainContent;
}

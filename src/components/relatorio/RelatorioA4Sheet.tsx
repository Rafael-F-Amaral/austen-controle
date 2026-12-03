import { formatApprovedLabel } from '../../domain/boletimRules';
import type { FlatProcessoRow, OperacaoChaveResumo } from '../../types/relatorio';

interface RelatorioA4SheetProps {
  pageOrientation: 'portrait' | 'landscape';
  density: 'compact' | 'normal' | 'ultra_compact';
  filterPessoa: string;
  selectedModoAprovacao: string;
  emissionTime: string;
  totalColaboradoras: number;
  totalRegistrosProcessos: number;
  operacoesChaveTotais: OperacaoChaveResumo[];
  flatProcessos: FlatProcessoRow[];
  showSignatures: boolean;
}

export function RelatorioA4Sheet({
  pageOrientation,
  density,
  filterPessoa,
  selectedModoAprovacao,
  emissionTime,
  totalColaboradoras,
  totalRegistrosProcessos,
  operacoesChaveTotais,
  flatProcessos,
  showSignatures,
}: RelatorioA4SheetProps) {
  return (
    <div className="flex flex-col lg:flex-row items-start justify-center gap-6 overflow-x-auto">
      <div
        id="relatorio-a4-imprimivel"
        className={`bg-white text-black shadow-2xl rounded-sm p-4 sm:p-6 font-sans transition-all shrink-0 print:p-0 print:shadow-none print:max-w-none print:w-full ${
          pageOrientation === 'landscape' ? 'w-full max-w-[297mm]' : 'w-full max-w-[210mm]'
        } ${
          density === 'ultra_compact' ? 'text-[10px]' : density === 'compact' ? 'text-xs' : 'text-sm'
        }`}
        style={{ minHeight: pageOrientation === 'landscape' ? '210mm' : '297mm' }}
      >
        <div className="border-b-2 border-black pb-2 mb-3 space-y-1.5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-base sm:text-lg font-black tracking-tight uppercase leading-none text-black">
                AUSTEN Indústria e Comércio
              </h1>
              <span className="text-[11px] font-bold text-neutral-800 tracking-wider block mt-0.5">
                BOLETIM DIÁRIO DE PRODUÇÃO
              </span>
            </div>

            <div className="text-right font-mono text-xs">
              <div className="text-[11px] font-bold text-neutral-800">
                {filterPessoa !== 'TODAS'
                  ? `Boletim Individual: ${filterPessoa}`
                  : selectedModoAprovacao !== 'TEMPO_REAL'
                  ? `Fechamento Homologado (${formatApprovedLabel(selectedModoAprovacao)})`
                  : pageOrientation === 'landscape'
                  ? 'Planilha Expandida'
                  : 'Fechamento Diário'}
              </div>
              <div className="text-[10px] text-neutral-600">Emissão: {emissionTime}h</div>
            </div>
          </div>
        </div>

        <div className="border border-neutral-300 rounded mb-3 bg-white overflow-hidden shadow-xs">
          <div className="grid grid-cols-2 gap-1 p-1.5 bg-neutral-100 border-b border-neutral-300 font-mono text-center">
            <div className="border-r border-neutral-300 pr-1">
              <span className="text-[8px] text-neutral-600 uppercase font-bold block">Colaboradoras</span>
              <span className="text-xs font-black text-black">{totalColaboradoras}</span>
            </div>
            <div>
              <span className="text-[8px] text-neutral-600 uppercase font-bold block">Apontamentos</span>
              <span className="text-xs font-black text-neutral-900">{totalRegistrosProcessos}</span>
            </div>
          </div>

          <div className="p-2.5 bg-neutral-50/80">
            <div className="flex items-center justify-between mb-2 pb-1 border-b border-neutral-300">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-purple-600 print:bg-black"></span>
                <span className="text-[10px] font-black uppercase tracking-wider text-neutral-900 print:text-black">
                  Consolidado Diário por Operação Principal &amp; Linhas
                </span>
              </div>
              <span className="text-[8.5px] font-mono text-neutral-600 font-bold">
                8 Processos Monitorados
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-sans">
              {operacoesChaveTotais.map((item) => (
                <div
                  key={item.id}
                  className={`p-2 rounded-lg border transition-all ${item.bgClass} ${item.accentBorder} ${
                    item.destaque ? 'ring-1 ring-purple-400/50 print:ring-0' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-1 mb-1">
                    <span
                      className="text-[9px] font-extrabold uppercase leading-tight tracking-tight text-neutral-900 line-clamp-2 print:text-black"
                      title={item.label}
                    >
                      {item.label}
                    </span>
                  </div>

                  <div className="flex items-end justify-between mt-1 pt-1 border-t border-black/10 print:border-neutral-200">
                    <div>
                      <span className={`text-sm sm:text-base ${item.numClass} tracking-tight leading-none`}>
                        {item.totalConforme.toLocaleString()}
                      </span>
                      <span className="text-[9px] font-bold text-neutral-600 ml-1 print:text-black">
                        pçs
                      </span>
                    </div>
                    {item.totalRetrabalho > 0 && (
                      <span
                        className="text-[8px] font-bold px-1 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 print:bg-transparent print:border-black print:text-black"
                        title="Retrabalhos"
                      >
                        +{item.totalRetrabalho} ret
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between pb-1 border-b border-black mb-1.5">
            <h2 className="text-[11px] font-black uppercase tracking-wider">
              Detalhamento Tabular de Produção (Formato Grade Contínua)
            </h2>
            <span className="text-[9px] font-mono text-neutral-600">
              {flatProcessos.length} apontamentos registrados
            </span>
          </div>

          <div className="overflow-x-auto border border-neutral-400 rounded">
            <table className="w-full text-left border-collapse text-[10px]">
              <thead>
                <tr className="bg-slate-200 text-slate-800 border-b-2 border-slate-400 font-mono text-[8.5px] uppercase font-bold">
                  <th className="py-1.5 px-1.5 text-center w-6 border-r border-slate-300">#</th>
                  <th className="py-1.5 px-2 border-r border-slate-300">Colaboradora</th>
                  <th className="py-1.5 px-2 border-r border-slate-300">Operação Realizada</th>
                  <th className="py-1.5 px-1 text-center border-r border-slate-300">Lote</th>
                  <th className="py-1.5 px-1 text-center border-r border-slate-300">Série</th>
                  <th className="py-1.5 px-1.5 text-center border-r border-slate-300">Máq.</th>
                  <th className="py-1.5 px-1.5 text-center border-r border-slate-300">Horário</th>
                  <th className="py-1.5 px-1.5 text-right border-r border-slate-300 bg-emerald-100/80 text-emerald-950 font-black">
                    Conf.
                  </th>
                  <th className="py-1.5 px-1 text-center border-r border-slate-300">Retr.(P/T)</th>
                  <th className="py-1.5 px-1 text-center border-r border-slate-300">Ref.</th>
                  <th className="py-1.5 px-1.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300 font-sans">
                {flatProcessos.length === 0 ? (
                  <tr>
                    <td
                      colSpan={11}
                      className="py-8 text-center text-slate-500 font-bold text-xs uppercase tracking-wider"
                    >
                      Nenhum apontamento localizado no banco de dados para os filtros selecionados
                    </td>
                  </tr>
                ) : (
                  flatProcessos.map((item, idx) => (
                    <tr
                      key={item.proc.id || idx}
                      className={`hover:bg-purple-50/70 transition-colors ${
                        idx % 2 === 0 ? 'bg-white' : 'bg-slate-100'
                      } ${density === 'ultra_compact' ? 'h-5' : 'h-6'}`}
                    >
                      <td className="py-0.5 px-1.5 text-center font-mono text-[8.5px] font-bold text-slate-700 border-r border-slate-200">
                        {idx + 1}
                      </td>
                      <td className="py-0.5 px-2 font-bold text-black border-r border-slate-200 truncate max-w-[150px]">
                        {item.colabNome}
                      </td>
                      <td className="py-0.5 px-2 font-medium text-slate-900 border-r border-slate-200 truncate max-w-[170px]">
                        {item.proc.operacao_nome}
                      </td>
                      <td className="py-0.5 px-1 text-center font-mono text-[9px] border-r border-slate-200">
                        {item.proc.lote
                          ? item.proc.lote.startsWith('#')
                            ? item.proc.lote
                            : `#${item.proc.lote}`
                          : '-'}
                      </td>
                      <td className="py-0.5 px-1 text-center font-mono text-[8.5px] text-slate-700 border-r border-slate-200">
                        {item.proc.lado}
                      </td>
                      <td className="py-0.5 px-1.5 text-center font-mono text-[8.5px] text-slate-700 border-r border-slate-200">
                        {item.proc.num_maquina}
                      </td>
                      <td className="py-0.5 px-1.5 text-center font-mono text-[8.5px] text-slate-600 border-r border-slate-200 whitespace-nowrap">
                        {item.proc.horario_inicio}-{item.proc.horario_termino}
                      </td>
                      <td className="py-0.5 px-1.5 text-right font-mono font-black text-emerald-900 border-r border-slate-200 bg-emerald-50/80">
                        {item.proc.producao_conforme}
                      </td>
                      <td className="py-0.5 px-1 text-center font-mono text-[8.5px] text-slate-700 border-r border-slate-200">
                        {item.proc.retrabalho_proprio}/{item.proc.retrabalho_terceiro}
                      </td>
                      <td className="py-0.5 px-1 text-center font-mono font-bold text-red-800 border-r border-slate-200">
                        {item.proc.refugo > 0 ? item.proc.refugo : '-'}
                      </td>
                      <td className="py-0.5 px-1 text-center font-mono text-[8px] font-bold text-slate-600">
                        OK
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {showSignatures && (
          <div
            className="mt-3 pt-2 border-t border-black break-inside-avoid"
            style={{ pageBreakInside: 'avoid' }}
          >
            <div className="grid grid-cols-2 gap-6 text-center font-sans text-xs">
              <div>
                <div className="border-b border-black pb-0.5 mb-0.5 font-bold text-neutral-400 text-[10px]">
                  __________________________________________
                </div>
                <span className="text-[9px] uppercase font-bold text-neutral-600 block">
                  Supervisor de Produção Responsável
                </span>
              </div>

              <div>
                <div className="border-b border-black pb-0.5 mb-0.5 font-bold text-neutral-400 text-[10px]">
                  __________________________________________
                </div>
                <span className="text-[9px] uppercase font-bold text-neutral-600 block">
                  Visto Controle de Qualidade / Auditoria
                </span>
                <span className="text-[8px] font-mono text-neutral-500 block">
                  Data: ____/____/________
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

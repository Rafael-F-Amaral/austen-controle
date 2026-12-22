import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  XCircle,
  Loader2,
  AlertCircle,
  AlertTriangle,
  X,
  ScanLine,
} from 'lucide-react';
import { getLocalSessionUser, getSafeUserId, getApontadoraPrimeiroNome } from '../lib/auth';
import { getLocalTodayIso } from '../lib/dateUtils';
import { matchSemAcento } from '../lib/stringUtils';
import { AUSTEN_OPERATOR_NAMES } from '../lib/operacoesCanonicas';
import {
  calcularHoraExtraAutomatica,
  calcularParadaRefeicao,
  gerarCodigoManualCurto,
  sanitizeInput,
} from '../domain/scannerRules';
import {
  fetchOperacoesCatalogoScanner,
  fetchTipoMaquinaDefault,
  findSessaoHojeByCodigo,
  openChamadoManutencao,
  registerProducaoScanner,
  startNovaSessaoScanner,
} from '../services/scannerService';
import { useQrScanner } from '../hooks/useQrScanner';
import { ScenarioAModal } from './scanner/ScenarioAModal';
import { ScenarioBModal } from './scanner/ScenarioBModal';
import { ManutencaoModal } from './scanner/ManutencaoModal';
import type {
  LadoProducao,
  OperacaoCatalogoItem,
  ScannerAlert,
  SessaoTrabalhoScanner,
} from '../types/scanner';

export default function ColetorQrEstacao() {
  const [customAlert, setCustomAlert] = useState<ScannerAlert | null>(null);
  const showAlert = useCallback(
    (type: ScannerAlert['type'], message: string, title?: string) => {
      setCustomAlert({ show: true, type, message, title });
    },
    []
  );

  const [manualCodeInput, setManualCodeInput] = useState('');
  const [isSearchingSessao, setIsSearchingSessao] = useState(false);
  const isProcessingScan = useRef(false);

  const [activeSession, setActiveSession] = useState<SessaoTrabalhoScanner | null>(null);
  const [showScenarioA, setShowScenarioA] = useState(false);

  const [listaOperacoes, setListaOperacoes] = useState<OperacaoCatalogoItem[]>([]);
  const [listaOperadoras, setListaOperadoras] = useState<string[]>([]);
  const [operadoraSearchQuery, setOperadoraSearchQuery] = useState('');
  const [operacaoSearchQuery, setOperacaoSearchQuery] = useState('');
  const [showOperadoraDropdown, setShowOperadoraDropdown] = useState(false);
  const [showOperacaoDropdown, setShowOperacaoDropdown] = useState(false);

  // Campos Cenário A
  const [formMaquina, setFormMaquina] = useState('');
  const [formCodigoCurto, setFormCodigoCurto] = useState('');
  const [formOperadora, setFormOperadora] = useState('');
  const [formOperacao, setFormOperacao] = useState('');
  const [formLote, setFormLote] = useState('');
  const [formLado, setFormLado] = useState<LadoProducao>('Único');
  const [formTipoMaquina, setFormTipoMaquina] = useState('CNC');
  const [formHoraInicio, setFormHoraInicio] = useState('07:00');
  const [formObservacao, setFormObservacao] = useState('');

  // Campos Cenário B
  const [prodConforme, setProdConforme] = useState<number | ''>('');
  const [refugo, setRefugo] = useState<number | ''>('');
  const [retrabalhoProprio, setRetrabalhoProprio] = useState<number | ''>('');
  const [retrabalhoTerceiro, setRetrabalhoTerceiro] = useState<number | ''>('');
  const [cenarioBLote, setCenarioBLote] = useState('');
  const [cenarioBLado, setCenarioBLado] = useState<LadoProducao>('Único');
  const [cenarioBHorarioTermino, setCenarioBHorarioTermino] = useState('');
  const [cenarioBObservacao, setCenarioBObservacao] = useState('');

  // Manutenção
  const [showManutencaoModal, setShowManutencaoModal] = useState(false);
  const [manutencaoDesc, setManutencaoDesc] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const processarTextoQRRef = useRef<(texto: string) => void>(() => {});
  const { readerId, permissaoNegada, playBeep, pauseCamera, resumeCamera } = useQrScanner({
    onScan: (decodedText) => processarTextoQRRef.current(decodedText),
  });

  useEffect(() => {
    const carregarDadosApoio = async () => {
      try {
        const ops = await fetchOperacoesCatalogoScanner();
        if (ops.length > 0) setListaOperacoes(ops);
        setListaOperadoras(AUSTEN_OPERATOR_NAMES);
      } catch (err) {
        console.warn('Erro ao carregar dados auxiliares do scanner:', err);
      }
    };
    void carregarDadosApoio();
  }, []);

  const retomarScanner = useCallback(() => {
    setActiveSession(null);
    setShowScenarioA(false);
    setShowManutencaoModal(false);
    setManutencaoDesc('');
    setProdConforme('');
    setRefugo('');
    setRetrabalhoProprio('');
    setRetrabalhoTerceiro('');
    setCenarioBObservacao('');
    setManualCodeInput('');
    isProcessingScan.current = false;
    setIsSearchingSessao(false);
    resumeCamera();
  }, [resumeCamera]);

  const processarTextoQR = useCallback(
    async (textoLido: string) => {
      if (isProcessingScan.current) return;
      isProcessingScan.current = true;
      setIsSearchingSessao(true);

      const codigoCru = textoLido.trim().toUpperCase();
      let codigo = codigoCru;
      let tipoMaquinaPadrao = '';
      if (codigoCru.includes('|')) {
        const partes = codigoCru.split('|');
        codigo = partes[0].trim();
        tipoMaquinaPadrao = partes[1] ? partes[1].trim() : '';
      }

      playBeep();
      pauseCamera();

      try {
        const sessaoEncontrada = await findSessaoHojeByCodigo(codigo);

        if (sessaoEncontrada) {
          setActiveSession(sessaoEncontrada);
          setCenarioBLado(sessaoEncontrada.lado || 'Único');
          setCenarioBLote(sessaoEncontrada.lote || '');
          setProdConforme('');
          setRefugo('');
          setRetrabalhoProprio('');
          setRetrabalhoTerceiro('');
          const agora = new Date();
          setCenarioBHorarioTermino(agora.toTimeString().split(' ')[0].substring(0, 5));
          setCenarioBObservacao('');
        } else {
          const tipoEncontrado = await fetchTipoMaquinaDefault(codigo, tipoMaquinaPadrao || 'CNC');

          setFormMaquina(codigo);
          setFormCodigoCurto(gerarCodigoManualCurto());
          setFormOperadora('');
          setOperadoraSearchQuery('');
          setFormOperacao('');
          setOperacaoSearchQuery('');
          setFormLote('');
          setFormLado('Único');
          setFormTipoMaquina(tipoEncontrado);
          const agora = new Date();
          setFormHoraInicio(agora.toTimeString().split(' ')[0].substring(0, 5));
          setFormObservacao('');
          setShowScenarioA(true);
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error('Erro ao consultar sessão:', err);
        showAlert('error', `Falha ao consultar máquina: ${msg}`);
        retomarScanner();
      } finally {
        setIsSearchingSessao(false);
        setManualCodeInput('');
      }
    },
    [pauseCamera, playBeep, retomarScanner, showAlert]
  );

  useEffect(() => {
    processarTextoQRRef.current = (texto: string) => {
      void processarTextoQR(texto);
    };
  }, [processarTextoQR]);

  const handleSalvarCenarioA = async () => {
    if (!formMaquina.trim()) return showAlert('warning', 'Informe o número da máquina.');
    if (!formOperadora.trim()) return showAlert('warning', 'Selecione a operadora.');
    if (!formOperacao.trim()) return showAlert('warning', 'Selecione a operação/processo.');
    if (!formLote.trim()) return showAlert('warning', 'Informe o lote.');

    setIsSaving(true);
    try {
      const userObj = getLocalSessionUser();
      const userId = getSafeUserId(userObj);
      const dataHoje = getLocalTodayIso();

      let horaIni = '07:00:00';
      if (formHoraInicio) {
        const parts = formHoraInicio.split(':');
        horaIni = `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}:00`;
      }

      const maquinaFinal = sanitizeInput(formMaquina, 30).toUpperCase();
      const novaSessao = {
        num_maquina: maquinaFinal,
        codigo_manual_curto: formCodigoCurto,
        operadora_nome: sanitizeInput(formOperadora, 100).toUpperCase(),
        operacao_nome: sanitizeInput(formOperacao, 100).toUpperCase(),
        lote: sanitizeInput(formLote, 50).toUpperCase(),
        lado: formLado,
        tipo_maquina: sanitizeInput(formTipoMaquina, 50).toUpperCase(),
        hora_extra: calcularHoraExtraAutomatica(dataHoje, horaIni),
        horario_inicio: horaIni,
        data: dataHoje,
        user_id: userId,
        apontadora_nome: getApontadoraPrimeiroNome(userObj),
        materia_prima_inicial: 0,
        observacao: sanitizeInput(formObservacao, 150),
      };

      await startNovaSessaoScanner(novaSessao);

      showAlert(
        'success',
        `Processo iniciado com sucesso na Máquina ${maquinaFinal}! Operadora: ${novaSessao.operadora_nome}`
      );
      retomarScanner();
      window.dispatchEvent(new CustomEvent('refresh-apontamentos'));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('Erro ao iniciar sessão:', err);
      showAlert('error', `Falha ao iniciar processo: ${msg}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSalvarCenarioB = async (mudarProcesso = false, finalizarProcesso = false) => {
    if (!activeSession) return;

    const cConforme = Number(prodConforme) || 0;
    const cRefugo = Number(refugo) || 0;
    const cRetProprio = Number(retrabalhoProprio) || 0;
    const cRetTerceiro = Number(retrabalhoTerceiro) || 0;

    if (cConforme === 0 && cRefugo === 0 && cRetProprio === 0 && cRetTerceiro === 0) {
      showAlert('warning', 'Informe ao menos as peças conformes ou retrabalho/refugo.');
      return;
    }

    if (cRefugo > 0 && cConforme === 0 && cRetProprio === 0 && cRetTerceiro === 0) {
      showAlert('warning', 'Não é permitido apontar somente refugo sem nenhuma peça conforme ou retrabalho.');
      return;
    }

    setIsSaving(true);
    try {
      const userObj = getLocalSessionUser();
      const userId = getSafeUserId(userObj);
      const dataHoje = getLocalTodayIso();

      const timeToUse = cenarioBHorarioTermino || new Date().toTimeString().split(' ')[0].substring(0, 5);
      const horarioTermino = `${timeToUse}:00`;
      const horarioInicio = activeSession.horario_inicio || '07:00:00';

      const novoApontamento = {
        data: dataHoje,
        operadora_nome: activeSession.operadora_nome,
        hora_extra: activeSession.hora_extra || calcularHoraExtraAutomatica(dataHoje, horarioTermino),
        operacao_nome: activeSession.operacao_nome,
        tipo_maquina: activeSession.tipo_maquina || 'CNC',
        lote: sanitizeInput(cenarioBLote || activeSession.lote || '', 50).toUpperCase(),
        num_maquina: activeSession.num_maquina,
        lado: cenarioBLado || activeSession.lado || 'Único',
        codigo_manual_curto: activeSession.codigo_manual_curto,
        horario_inicio: horarioInicio,
        horario_termino: horarioTermino,
        parada_refeicao: calcularParadaRefeicao(horarioInicio, horarioTermino),
        producao_conforme: cConforme,
        retrabalho_proprio: cRetProprio,
        retrabalho_terceiro: cRetTerceiro,
        refugo: cRefugo,
        motivo_ocorrencia: 'Produção Normal',
        user_id: userId,
        apontadora_nome: getApontadoraPrimeiroNome(userObj),
        materia_prima_inicial: Number(activeSession.materia_prima_inicial) || 0,
        observacao: sanitizeInput(
          [activeSession.observacao, cenarioBObservacao ? `[${timeToUse}] ${cenarioBObservacao}` : '']
            .filter(Boolean)
            .join(' | '),
          150
        ),
        status: 'pendente',
      };

      const continuarSessao =
        !finalizarProcesso && !mudarProcesso
          ? {
              num_maquina: activeSession.num_maquina,
              codigo_manual_curto: activeSession.codigo_manual_curto || gerarCodigoManualCurto(),
              operadora_nome: activeSession.operadora_nome,
              operacao_nome: activeSession.operacao_nome,
              lote: sanitizeInput(cenarioBLote || activeSession.lote || '', 50).toUpperCase(),
              lado: cenarioBLado || activeSession.lado || 'Único',
              tipo_maquina: activeSession.tipo_maquina || 'CNC',
              hora_extra: calcularHoraExtraAutomatica(dataHoje, horarioTermino),
              horario_inicio: horarioTermino,
              data: dataHoje,
              user_id: userId,
              apontadora_nome: getApontadoraPrimeiroNome(userObj),
              materia_prima_inicial: 0,
              observacao: activeSession.observacao || '',
            }
          : null;

      await registerProducaoScanner({
        apontamento: novoApontamento,
        sessionId: activeSession.id,
        numMaquina: activeSession.num_maquina,
        continuarSessao,
      });

      if (finalizarProcesso) {
        showAlert('success', `Produção registrada e Máquina ${activeSession.num_maquina} encerrada com sucesso!`);
        retomarScanner();
      } else if (mudarProcesso) {
        showAlert('success', `Produção salva! Configure agora o novo processo da Máquina ${activeSession.num_maquina}.`);
        setFormMaquina(activeSession.num_maquina);
        setFormCodigoCurto(gerarCodigoManualCurto());
        setFormOperadora(activeSession.operadora_nome);
        setOperadoraSearchQuery(activeSession.operadora_nome);
        setFormOperacao('');
        setOperacaoSearchQuery('');
        setFormLote('');
        setFormLado('Único');
        setFormTipoMaquina(activeSession.tipo_maquina || 'CNC');
        setFormHoraInicio(timeToUse);
        setFormObservacao('');
        setActiveSession(null);
        setShowScenarioA(true);
      } else {
        showAlert(
          'success',
          `Produção lançada! Novo ciclo iniciado na Máquina ${activeSession.num_maquina} a partir de ${timeToUse}.`
        );
        retomarScanner();
      }

      window.dispatchEvent(new CustomEvent('refresh-apontamentos'));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('Erro ao salvar produção:', err);
      showAlert('error', `Falha ao registrar produção: ${msg}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRegistrarManutencao = async () => {
    if (!activeSession) return;
    setIsSaving(true);
    try {
      const userObj = getLocalSessionUser();
      const userId = getSafeUserId(userObj);
      const horario = new Date().toTimeString().split(' ')[0];

      await openChamadoManutencao({
        num_maquina: activeSession.num_maquina,
        operadora_nome: activeSession.operadora_nome,
        operacao_nome: activeSession.operacao_nome,
        tipo_ocorrencia: 'manutencao',
        descricao: manutencaoDesc.trim() || 'Chamado de manutenção solicitado',
        horario_inicio: horario,
        status: 'pendente',
        user_id: userId,
      });

      showAlert('success', `Chamado de manutenção aberto para a Máquina ${activeSession.num_maquina}!`);
      setShowManutencaoModal(false);
      setManutencaoDesc('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      showAlert('error', `Falha ao abrir chamado de manutenção: ${msg}`);
    } finally {
      setIsSaving(false);
    }
  };

  const operacoesFiltradas = useMemo(() => {
    if (!operacaoSearchQuery.trim()) return listaOperacoes;
    return listaOperacoes.filter(
      (op) =>
        matchSemAcento(op.operacao_nome, operacaoSearchQuery) ||
        matchSemAcento(op.categoria_nome, operacaoSearchQuery)
    );
  }, [listaOperacoes, operacaoSearchQuery]);

  const operadorasFiltradas = useMemo(() => {
    if (!operadoraSearchQuery.trim()) return listaOperadoras;
    return listaOperadoras.filter((op) => matchSemAcento(op, operadoraSearchQuery));
  }, [listaOperadoras, operadoraSearchQuery]);

  return (
    <div className="w-full min-h-screen bg-[#EFECE4] text-[#182026] flex flex-col relative select-none">
      <AnimatePresence>
        {customAlert && customAlert.show && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-6 right-6 z-[100] max-w-md p-4 rounded-xl shadow-sm flex items-start gap-3 border backdrop-blur-md ${
              customAlert.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500 text-emerald-200'
                : customAlert.type === 'warning'
                  ? 'bg-amber-950/90 border-amber-500 text-amber-200'
                  : customAlert.type === 'error'
                    ? 'bg-rose-950/90 border-rose-500 text-rose-200'
                    : 'bg-purple-950/90 border-[#7B2CBF] text-purple-200'
            }`}
          >
            {customAlert.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />}
            {customAlert.type === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />}
            {customAlert.type === 'error' && <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />}
            {customAlert.type === 'info' && <AlertCircle className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />}
            <div className="flex-1 text-xs leading-relaxed font-sans font-medium">{customAlert.message}</div>
            <button
              onClick={() => setCustomAlert(null)}
              className="text-[#64748B] hover:text-[#182026] transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="p-4 sm:p-6 border-b border-[#D6D1C6] bg-[#F7F5F0] backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#182026] uppercase tracking-wider font-sans">
            Scanner de Produção
          </h1>
          <p className="text-xs text-[#64748B] font-mono mt-1 uppercase tracking-wider">Leitura de QR Code</p>
        </div>
      </div>

      <div className="flex-1 p-4 sm:p-6 max-w-3xl mx-auto w-full flex flex-col gap-5">
        <div className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-2xl p-4 sm:p-5 flex flex-col relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-[#D6D1C6] mb-3">
            <div className="flex items-center gap-2">
              <ScanLine size={16} className="text-[#9d4edd]" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#334155]">QR Code</span>
            </div>
          </div>

          <div className="relative w-full aspect-video max-h-[340px] bg-[#EAE7DF] rounded-xl overflow-hidden border border-[#D6D1C6] flex items-center justify-center shadow-inner">
            <div id={readerId} className="w-full h-full object-cover" />

            <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-6">
              <div className="w-48 h-48 border-2 border-dashed border-[#7B2CBF]/60 rounded-2xl relative flex items-center justify-center shadow-[0_0_35px_rgba(123,44,191,0.3)]">
                <div className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-[#c77dff]" />
                <div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-[#c77dff]" />
                <div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-[#c77dff]" />
                <div className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-[#c77dff]" />
                <div className="w-full h-[2px] bg-gradient-to-r from-transparent via-[#c77dff] to-transparent animate-pulse shadow-[0_0_8px_#c77dff]" />
              </div>
            </div>

            {permissaoNegada && (
              <div className="absolute inset-0 bg-[#EAE7DF]/92 p-6 flex flex-col items-center justify-center text-center">
                <AlertCircle className="w-10 h-10 text-rose-500 mb-2" />
                <h4 className="text-sm font-bold text-rose-400 font-mono uppercase tracking-wider">
                  Acesso à câmera indisponível
                </h4>
                <p className="text-xs text-[#64748B] mt-1 max-w-xs font-mono">
                  Utilize o campo abaixo para buscar a máquina ou lote diretamente.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-2xl p-4 sm:p-5 shadow-xl space-y-3">
          <div>
            <span className="text-xs font-mono font-bold text-[#334155] uppercase tracking-wider block">
              Digitar Código da Máquina
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (manualCodeInput.trim()) {
                void processarTextoQR(manualCodeInput.trim());
              }
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              value={manualCodeInput}
              onChange={(e) => setManualCodeInput(e.target.value.toUpperCase())}
              placeholder="Digite o número da máquina (ex: MQ-01)"
              className="flex-1 bg-[#F7F5F0] border border-[#D6D1C6] focus:border-[#7B2CBF] rounded-xl px-4 py-2.5 text-sm font-mono text-[#182026] placeholder-zinc-500 outline-none uppercase font-bold tracking-wider transition-colors shadow-inner"
            />
            <button
              type="submit"
              disabled={!manualCodeInput.trim() || isSearchingSessao}
              className="px-6 py-2.5 bg-[#7B2CBF] hover:bg-[#9d4edd] disabled:opacity-40 disabled:cursor-not-allowed text-[#182026] text-xs font-mono font-bold uppercase rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-purple-950/40"
            >
              {isSearchingSessao ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Buscando...</span>
                </>
              ) : (
                <span>Enviar</span>
              )}
            </button>
          </form>
        </div>
      </div>

      <ScenarioAModal
        isOpen={showScenarioA}
        isSaving={isSaving}
        formMaquina={formMaquina}
        formOperadora={formOperadora}
        operadoraSearchQuery={operadoraSearchQuery}
        showOperadoraDropdown={showOperadoraDropdown}
        operadorasFiltradas={operadorasFiltradas}
        formOperacao={formOperacao}
        operacaoSearchQuery={operacaoSearchQuery}
        showOperacaoDropdown={showOperacaoDropdown}
        operacoesFiltradas={operacoesFiltradas}
        formLote={formLote}
        formTipoMaquina={formTipoMaquina}
        formLado={formLado}
        formHoraInicio={formHoraInicio}
        formObservacao={formObservacao}
        onClose={retomarScanner}
        onSave={() => void handleSalvarCenarioA()}
        onChangeOperadoraQuery={(val) => {
          setOperadoraSearchQuery(val);
          setFormOperadora(val);
          setShowOperadoraDropdown(true);
        }}
        onSelectOperadora={(op) => {
          setFormOperadora(op);
          setOperadoraSearchQuery(op);
          setShowOperadoraDropdown(false);
        }}
        onSetShowOperadoraDropdown={setShowOperadoraDropdown}
        onChangeOperacaoQuery={(val) => {
          setOperacaoSearchQuery(val);
          setFormOperacao(val);
          setShowOperacaoDropdown(true);
        }}
        onSelectOperacao={(item) => {
          setFormOperacao(item.operacao_nome);
          setOperacaoSearchQuery(item.operacao_nome);
          if (item.tipo_maquina) setFormTipoMaquina(item.tipo_maquina);
          setShowOperacaoDropdown(false);
        }}
        onSetShowOperacaoDropdown={setShowOperacaoDropdown}
        onChangeLote={setFormLote}
        onChangeTipoMaquina={setFormTipoMaquina}
        onChangeLado={setFormLado}
        onChangeHoraInicio={setFormHoraInicio}
        onChangeObservacao={setFormObservacao}
      />

      <ScenarioBModal
        activeSession={activeSession}
        isSaving={isSaving}
        prodConforme={prodConforme}
        refugo={refugo}
        retrabalhoProprio={retrabalhoProprio}
        retrabalhoTerceiro={retrabalhoTerceiro}
        cenarioBLote={cenarioBLote}
        cenarioBLado={cenarioBLado}
        cenarioBHorarioTermino={cenarioBHorarioTermino}
        cenarioBObservacao={cenarioBObservacao}
        onClose={retomarScanner}
        onOpenManutencao={() => setShowManutencaoModal(true)}
        onSave={(mudar, finalizar) => void handleSalvarCenarioB(mudar, finalizar)}
        onChangeProdConforme={setProdConforme}
        onChangeRefugo={setRefugo}
        onChangeRetrabalhoProprio={setRetrabalhoProprio}
        onChangeRetrabalhoTerceiro={setRetrabalhoTerceiro}
        onChangeLote={setCenarioBLote}
        onChangeLado={setCenarioBLado}
        onChangeHorarioTermino={setCenarioBHorarioTermino}
        onChangeObservacao={setCenarioBObservacao}
      />

      <ManutencaoModal
        isOpen={showManutencaoModal}
        numMaquina={activeSession?.num_maquina}
        manutencaoDesc={manutencaoDesc}
        isSaving={isSaving}
        onChangeDesc={setManutencaoDesc}
        onClose={() => setShowManutencaoModal(false)}
        onConfirm={() => void handleRegistrarManutencao()}
      />
    </div>
  );
}

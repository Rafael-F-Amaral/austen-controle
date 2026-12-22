import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send, Users, User, MessageSquare, CheckCircle2, ArrowLeft, RefreshCw } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface PresencaDbRow {
  user_key?: string | null;
  apontadora_nome?: string | null;
  email?: string | null;
  ultimo_sinal?: string | null;
  status?: string | null;
}

interface PresencaRow {
  user_key: string;
  apontadora_nome: string;
  email: string;
  ultimo_sinal?: string | null;
  status: string;
  onlineAgora?: boolean;
  tempoTexto?: string;
}

const APONTADORAS_PADRAO: Array<{ nome: string; email: string }> = [
  { nome: 'Patrícia Viana', email: 'apontamento.turno1@austen.demo' },
  { nome: 'Simone Barreto', email: 'apontamento.montagem@austen.demo' },
  { nome: 'Tatiane Moura', email: 'apontamento.qualidade@austen.demo' },
  { nome: 'Luciana Farias', email: 'apontamento.montagem.b@austen.demo' },
];

interface Props {
  onBack?: () => void;
  defaultSenderName?: string;
}

export default function CanalMensagens({ onBack, defaultSenderName = '' }: Props) {
  const [remetente, setRemetente] = useState(defaultSenderName);
  const [destinatario, setDestinatario] = useState<string>('TODAS');
  const [mensagem, setMensagem] = useState('');
  const [logadas, setLogadas] = useState<PresencaRow[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [atualizando, setAtualizando] = useState(false);
  const [feedback, setFeedback] = useState<{ tipo: 'ok' | 'erro'; texto: string } | null>(null);

  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const isMountedRef = useRef(true);

  const registerTimeout = useCallback((fn: () => void, ms: number): ReturnType<typeof setTimeout> => {
    const id = setTimeout(() => {
      timersRef.current.delete(id);
      if (isMountedRef.current) {
        fn();
      }
    }, ms);
    timersRef.current.add(id);
    return id;
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    const timers = timersRef.current;
    return () => {
      isMountedRef.current = false;
      timers.forEach((id) => clearTimeout(id));
      timers.clear();
    };
  }, []);

  const carregarLogadas = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('austen_presenca_turno')
        .select('*')
        .order('ultimo_sinal', { ascending: false });

      if (!isMountedRef.current) return;

      const agora = Date.now();
      const map = new Map<string, PresencaRow>();

      // 1. Garante a inclusão de todos os líderes de apontamento oficiais da planta
      APONTADORAS_PADRAO.forEach((p) => {
        const key = p.nome.toUpperCase();
        map.set(key, {
          user_key: p.email,
          apontadora_nome: p.nome,
          email: p.email,
          ultimo_sinal: null,
          status: 'offline',
          onlineAgora: false,
          tempoTexto: 'Disponível para mensagem',
        });
      });

      // 2. Mescla com os dados reais de presença registrados no banco (apenas quem tiver "apontamento" no login)
      if (!error && Array.isArray(data)) {
        (data as PresencaDbRow[]).forEach((row) => {
          const emailLower = (row.email || row.user_key || '').toLowerCase();
          if (!emailLower.includes('apontamento')) return;

          const nomeBruto = (row.apontadora_nome || row.email?.split('@')[0]?.split('.')[0] || '').trim();
          if (!nomeBruto) return;
          const key = nomeBruto.toUpperCase();

          const ultimoSinalDate = row.ultimo_sinal ? new Date(row.ultimo_sinal).getTime() : 0;
          const diffMs = agora - ultimoSinalDate;
          const diffMin = Math.round(diffMs / 60000);

          let onlineAgora = false;
          let tempoTexto = 'Disponível';

          if (ultimoSinalDate > 0 && row.ultimo_sinal) {
            if (row.status === 'online' && diffMin <= 15) {
              onlineAgora = true;
              tempoTexto = 'Online agora';
            } else if (diffMin < 60) {
              tempoTexto = `Ativa há ${diffMin} min`;
            } else if (diffMin < 14 * 60) {
              const hora = new Date(row.ultimo_sinal).toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
              });
              tempoTexto = `Ativa hoje às ${hora}`;
            } else {
              tempoTexto = 'Offline recente';
            }
          }

          const nomeFormatado = nomeBruto
            .split(/\s+/)
            .filter(Boolean)
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
            .join(' ');

          map.set(key, {
            user_key: row.user_key || row.email || key,
            apontadora_nome: nomeFormatado,
            email: row.email || '',
            ultimo_sinal: row.ultimo_sinal,
            status: row.status || 'offline',
            onlineAgora,
            tempoTexto,
          });
        });
      }

      // 3. Ordenação: quem está online agora primeiro, depois por sinal recente
      const ordenadas = Array.from(map.values()).sort((a, b) => {
        if (a.onlineAgora && !b.onlineAgora) return -1;
        if (!a.onlineAgora && b.onlineAgora) return 1;
        const timeA = a.ultimo_sinal ? new Date(a.ultimo_sinal).getTime() : 0;
        const timeB = b.ultimo_sinal ? new Date(b.ultimo_sinal).getTime() : 0;
        return timeB - timeA;
      });

      setLogadas(ordenadas);
    } catch (e) {
      console.warn('Erro ao carregar apontadoras logadas:', e);
    }
  }, []);

  useEffect(() => {
    void carregarLogadas();
    const interval = setInterval(() => {
      void carregarLogadas();
    }, 10000);

    const channel = supabase
      .channel('presenca_apontamento_watch_sup')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'austen_presenca_turno' }, () => {
        void carregarLogadas();
      })
      .subscribe();

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [carregarLogadas]);

  const handleAtualizarApps = () => {
    if (atualizando) return;
    if (
      !window.confirm(
        'Atualizar o app de TODAS as apontadoras logadas agora?\n\nAs telas serão recarregadas automaticamente.'
      )
    ) {
      return;
    }

    setAtualizando(true);
    setFeedback(null);

    let concluido = false;
    let limite: ReturnType<typeof setTimeout> | null = null;

    const finalizar = (tipo: 'ok' | 'erro', texto: string) => {
      if (concluido) return;
      concluido = true;
      if (limite) {
        clearTimeout(limite);
        timersRef.current.delete(limite);
      }
      if (!isMountedRef.current) return;
      setAtualizando(false);
      setFeedback({ tipo, texto });
      registerTimeout(() => setFeedback(null), 4000);
    };

    limite = registerTimeout(() => finalizar('erro', 'Sem conexão em tempo real. Tente novamente.'), 8000);

    try {
      const bc = supabase.channel('austen_mensagens_live');
      bc.subscribe(async (status: string) => {
        if (status === 'SUBSCRIBED') {
          try {
            await bc.send({
              type: 'broadcast',
              event: 'atualizar_app',
              payload: {
                id: String(Date.now()) + Math.random().toString(36).slice(2),
                enviado_em: new Date().toISOString(),
              },
            });
            finalizar('ok', 'Comando de atualização enviado para os terminais!');
          } catch {
            finalizar('erro', 'Erro ao enviar comando de atualização.');
          }
          registerTimeout(() => {
            void supabase.removeChannel(bc);
          }, 1500);
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          finalizar('erro', 'Falha na conexão em tempo real. Tente novamente.');
          void supabase.removeChannel(bc);
        }
      });
    } catch {
      finalizar('erro', 'Erro ao enviar comando de atualização.');
    }
  };

  const handleEnviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remetente.trim()) {
      setFeedback({ tipo: 'erro', texto: 'Informe o nome de quem está enviando.' });
      return;
    }
    if (!mensagem.trim()) {
      setFeedback({ tipo: 'erro', texto: 'Digite a mensagem antes de enviar.' });
      return;
    }

    setEnviando(true);
    setFeedback(null);

    try {
      const novaMsg = {
        remetente: remetente.trim(),
        destinatario: destinatario || 'TODAS',
        mensagem: mensagem.trim(),
      };

      const { data, error } = await supabase.from('austen_mensagens_chao').insert([novaMsg]).select().single();

      if (error) throw error;

      // Também envia via Broadcast para entrega instantânea adicional
      try {
        const bc = supabase.channel('austen_mensagens_live');
        bc.subscribe((status: string) => {
          if (status === 'SUBSCRIBED') {
            void bc.send({
              type: 'broadcast',
              event: 'nova_mensagem',
              payload: data || {
                ...novaMsg,
                id: crypto.randomUUID(),
                created_at: new Date().toISOString(),
              },
            });
            registerTimeout(() => {
              void supabase.removeChannel(bc);
            }, 1500);
          }
        });
      } catch (bcErr) {
        console.warn('[CanalMensagens] Aviso no broadcast instantâneo:', bcErr);
      }

      if (!isMountedRef.current) return;
      setMensagem('');
      setFeedback({
        tipo: 'ok',
        texto:
          destinatario === 'TODAS'
            ? 'Mensagem enviada para todas as apontadoras logadas!'
            : `Mensagem enviada para ${destinatario}!`,
      });
      registerTimeout(() => setFeedback(null), 4000);
    } catch (err: unknown) {
      if (!isMountedRef.current) return;
      const msg = err instanceof Error ? err.message : 'Erro ao enviar mensagem.';
      setFeedback({
        tipo: 'erro',
        texto: msg,
      });
    } finally {
      if (isMountedRef.current) {
        setEnviando(false);
      }
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#EFECE4] text-[#182026] flex items-center justify-center p-4 font-mono">
      <div className="w-full max-w-lg bg-[#EAE7DF] border border-[#D6D1C6] rounded-2xl p-6 shadow-sm space-y-6">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between border-b border-[#D6D1C6] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <MessageSquare size={20} />
            </div>
            <div>
              <h1 className="text-base font-black uppercase tracking-wider text-[#182026]">
                Mensagens • Apontamento
              </h1>
              <p className="text-[11px] text-[#64748B]">Envio direto na tela das apontadoras logadas</p>
            </div>
          </div>

          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="px-3 py-1.5 rounded-lg bg-[#F7F5F0] hover:bg-[#E5E1D8] border border-[#D6D1C6] text-xs text-[#334155] flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft size={14} />
              Voltar
            </button>
          )}
        </div>

        <form onSubmit={handleEnviar} className="space-y-5">
          {/* 1. Nome de quem vai enviar */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-[#334155] block">
              Seu Nome (Remetente)
            </label>
            <input
              type="text"
              placeholder="Ex: Supervisor / Diretoria..."
              value={remetente}
              onChange={(e) => setRemetente(e.target.value)}
              className="w-full h-11 bg-[#F7F5F0] border border-[#C2BCB0] rounded-xl px-3.5 text-sm text-[#182026] placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* 2. Sessão para escolher para quem vai enviar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-[#334155]">
                Para quem enviar ({logadas.filter((l) => l.onlineAgora).length} online agora • {logadas.length}{' '}
                cadastradas)
              </label>
              <button
                type="button"
                onClick={() => void carregarLogadas()}
                className="text-[11px] text-[#64748B] hover:text-[#182026] flex items-center gap-1 cursor-pointer"
                title="Atualizar lista de apontadoras"
              >
                <RefreshCw size={12} />
                Atualizar
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {/* Opção Todas */}
              <button
                type="button"
                onClick={() => setDestinatario('TODAS')}
                className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                  destinatario === 'TODAS'
                    ? 'bg-emerald-950/70 border-emerald-500 text-[#182026] shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                    : 'bg-[#F7F5F0] border-[#D6D1C6] text-[#334155] hover:border-[#C2BCB0]'
                }`}
              >
                <Users size={16} className={destinatario === 'TODAS' ? 'text-emerald-400' : 'text-[#64748B]'} />
                <div className="min-w-0">
                  <div className="text-xs font-black uppercase truncate">Todas as Logadas</div>
                  <div className="text-[10px] text-[#64748B]">Envia para todos os terminais</div>
                </div>
              </button>

              {/* Lista de Apontadoras */}
              {logadas.map((ap) => {
                const isSelected =
                  destinatario.toUpperCase() === ap.apontadora_nome.toUpperCase() ||
                  (ap.email && destinatario.toLowerCase() === ap.email.toLowerCase());
                return (
                  <button
                    key={ap.user_key}
                    type="button"
                    onClick={() => setDestinatario(ap.apontadora_nome)}
                    className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-950/70 border-emerald-500 text-[#182026] shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                        : 'bg-[#F7F5F0] border-[#D6D1C6] text-[#334155] hover:border-[#C2BCB0]'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <User size={16} className={isSelected ? 'text-emerald-400' : 'text-[#64748B]'} />
                      <span
                        className={`w-2 h-2 rounded-full absolute -top-0.5 -right-0.5 ring-2 ring-zinc-950 ${
                          ap.onlineAgora
                            ? 'bg-emerald-400 animate-pulse'
                            : ap.ultimo_sinal
                              ? 'bg-amber-400'
                              : 'bg-zinc-600'
                        }`}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-black uppercase truncate">{ap.apontadora_nome}</div>
                      <div
                        className={`text-[10px] truncate ${ap.onlineAgora ? 'text-emerald-400 font-bold' : 'text-[#64748B]'}`}
                      >
                        {ap.tempoTexto || 'Disponível'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {logadas.length === 0 && (
              <p className="text-[11px] text-[#64748B] bg-[#F7F5F0] border border-[#D6D1C6] rounded-lg px-3 py-2">
                Nenhuma apontadora com sinal ativo nos últimos minutos. Você ainda pode enviar para{' '}
                <strong>Todas as Logadas</strong>.
              </p>
            )}
          </div>

          {/* 3. Campo de mensagem */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-[#334155] block">Mensagem</label>
            <textarea
              rows={4}
              placeholder="Digite a mensagem que aparecerá no meio da tela..."
              value={mensagem}
              onChange={(e) => setMensagem(e.target.value)}
              className="w-full bg-[#F7F5F0] border border-[#C2BCB0] rounded-xl p-3.5 text-sm text-[#182026] placeholder-zinc-500 focus:outline-none focus:border-emerald-500 font-sans resize-none"
            />
          </div>

          {/* Feedback */}
          {feedback && (
            <div
              className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                feedback.tipo === 'ok'
                  ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                  : 'bg-rose-950/60 border-rose-500/50 text-rose-300'
              }`}
            >
              <CheckCircle2 size={16} className="shrink-0" />
              <span>{feedback.texto}</span>
            </div>
          )}

          {/* 4. Botão Enviar */}
          <button
            type="submit"
            disabled={enviando}
            className="w-full h-12 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] disabled:opacity-50 text-white font-black uppercase tracking-widest text-sm rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send size={16} />
            {enviando ? 'Enviando...' : 'Enviar Mensagem'}
          </button>
        </form>

        {/* Atualizar aplicativos em produção */}
        <div className="border-t border-[#D6D1C6] pt-4 space-y-2">
          <p className="text-[11px] text-[#64748B]">
            Força o recarregamento do app nas apontadoras logadas para pegar a versão mais recente.
          </p>
          <button
            type="button"
            onClick={handleAtualizarApps}
            disabled={atualizando}
            className="w-full h-11 bg-[#F7F5F0] hover:bg-[#E5E1D8] border border-amber-500/50 text-amber-300 disabled:opacity-50 font-black uppercase tracking-widest text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw size={14} className={atualizando ? 'animate-spin' : ''} />
            {atualizando ? 'Enviando...' : 'Atualizar apps em produção'}
          </button>
        </div>
      </div>
    </div>
  );
}

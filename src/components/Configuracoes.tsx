import React, { useState, useEffect, useCallback } from 'react';
import {
  Settings,
  KeyRound,
  CheckCircle2,
  ShieldCheck,
  Lock,
  AlertCircle,
  Loader2,
  Save,
  User,
  Users,
  Shield,
} from 'lucide-react';
import { generateUUID, getLocalSessionUser, IS_DEMO_MODE } from '../lib/auth';
import {
  fetchSupervisoresConfig,
  upsertSupervisorConfig,
  type SupervisorConfig,
} from '../services/configuracoesService';
import type { AddToastFn } from '../types/supervisao';

interface ConfiguracoesProps {
  addToast?: AddToastFn;
}

export default function Configuracoes({ addToast }: ConfiguracoesProps) {
  const [supervisores, setSupervisores] = useState<SupervisorConfig[]>([]);
  const [nomeResponsavel, setNomeResponsavel] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const carregarSupervisores = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await fetchSupervisoresConfig();
      setSupervisores(data);
    } catch (err) {
      console.warn('Erro ao carregar lista de supervisores:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void carregarSupervisores();
  }, [carregarSupervisores]);

  const handleLimparFormulario = () => {
    setNomeResponsavel('');
    setNovaSenha('');
    setConfirmarSenha('');
    setErrorMessage('');
  };

  const handleSalvarSenha = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!nomeResponsavel.trim()) {
      setErrorMessage('Por favor, informe o nome do responsável.');
      return;
    }

    if (!novaSenha.trim()) {
      setErrorMessage('Por favor, digite a nova senha de autorização.');
      return;
    }

    if (novaSenha.trim().length < 8) {
      setErrorMessage('A senha de autorização deve conter no mínimo 8 caracteres.');
      return;
    }

    if (novaSenha.trim() && novaSenha !== confirmarSenha) {
      setErrorMessage('A confirmação da senha não coincide com a nova senha digitada.');
      return;
    }

    setIsSaving(true);

    try {
      const session = getLocalSessionUser();
      if (!session?.token) {
        throw new Error('Sessão autenticada obrigatória para criar credenciais.');
      }

      let derivedHash = '';
      if (IS_DEMO_MODE) {
        const encoded = new TextEncoder().encode(novaSenha.trim());
        const digest = await crypto.subtle.digest('SHA-256', encoded);
        derivedHash = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
      } else {
        const hashRes = await fetch('/api/auth/hash-supervisor-password', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.token}`,
          },
          body: JSON.stringify({ password: novaSenha.trim() }),
        });

        const hashBody = (await hashRes.json().catch(() => ({}))) as { hash?: string; error?: string };
        if (!hashRes.ok || !hashBody.hash) {
          throw new Error(hashBody.error || 'Falha ao derivar hash seguro da senha no servidor.');
        }
        derivedHash = hashBody.hash;
      }

      const chaveFinal = `senha_${generateUUID()}`;

      await upsertSupervisorConfig({
        chave: chaveFinal,
        nome_responsavel: nomeResponsavel.trim(),
        updated_at: new Date().toISOString(),
        valor_hash: derivedHash,
      });

      const msg = `Nova senha criada para "${nomeResponsavel.trim()}" com sucesso!`;
      setErrorMessage('');
      setSuccessMessage(msg);
      if (addToast) addToast(msg, 'success');

      handleLimparFormulario();
      await carregarSupervisores();
    } catch (err: unknown) {
      console.error('Erro ao salvar senha:', err);
      const msg = err instanceof Error ? err.message : 'Erro ao gravar as configurações no banco de dados.';
      setSuccessMessage('');
      setErrorMessage(msg);
      if (addToast) addToast('Erro ao atualizar as configurações no banco.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 p-4 md:p-6 lg:p-8 space-y-6 md:space-y-8 overflow-y-auto" id="configuracoes-view">
      {/* HEADER DA PÁGINA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#D6D1C6]">
        <div>
          <h2 className="font-sans text-xl font-black uppercase tracking-widest text-[#7B2CBF]">
            Configurações do Sistema
          </h2>
          <p className="text-[#64748B] text-xs font-sans uppercase tracking-widest mt-1">
            Gestão de Credenciais e Senhas de Autorização do Controle
          </p>
        </div>
      </div>

      {/* PAINEL CENTRAL DE CRIAÇÃO E LISTAGEM */}
      <div className="max-w-3xl mx-auto space-y-6">
        {/* TABELA DE SUPERVISORES E CREDENCIAIS CADASTRADAS */}
        <div className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-2xl p-6 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#7B2CBF] via-purple-500 to-[#7B2CBF]" />

          <div className="flex items-center justify-between pb-4 border-b border-[#D6D1C6]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#7B2CBF]/15 border border-[#7B2CBF]/30 flex items-center justify-center text-[#7B2CBF] shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-sans font-black text-[#182026] uppercase tracking-wider flex items-center gap-2">
                  Senhas de Autorização Ativas
                  <span className="text-[10px] bg-[#7B2CBF]/30 text-purple-300 px-2 py-0.5 rounded-full border border-[#7B2CBF]/40 font-mono">
                    {supervisores.length}
                  </span>
                </h3>
                <p className="text-xs text-[#64748B] font-sans mt-0.5">
                  Lista de credenciais que possuem permissão para aprovar apontamentos e divergências na produção.
                </p>
              </div>
            </div>
          </div>

          {/* LISTA DE SENHAS */}
          <div className="mt-4">
            {isLoading ? (
              <div className="py-8 text-center text-[#64748B] font-mono text-xs flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#7B2CBF]" />
                Carregando credenciais salvas...
              </div>
            ) : supervisores.length === 0 ? (
              <div className="py-6 text-center bg-[#EAE7DF] border border-[#D6D1C6] rounded-xl text-[#64748B] text-xs font-mono">
                Nenhuma senha cadastrada. Utilize o formulário abaixo para criar a primeira senha de autorização.
              </div>
            ) : (
              <div className="divide-y divide-[#D6D1C6]">
                {supervisores.map((sup) => (
                  <div
                    key={sup.chave}
                    className="py-3.5 px-3 rounded-xl flex items-center justify-between gap-4 transition-colors hover:bg-[#EAE7DF]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#E5E1D8] border border-[#C2BCB0] flex items-center justify-center text-purple-400 font-black text-xs shrink-0 uppercase">
                        {(sup.nome_responsavel || 'S').charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-sans font-bold text-[#182026] truncate flex items-center gap-2">
                          <span>{sup.nome_responsavel || 'Supervisor Sem Nome'}</span>
                          <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-800/50 flex items-center gap-1">
                            <ShieldCheck className="w-2.5 h-2.5" />
                            SCRYPT ATIVO
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-[#64748B] truncate mt-0.5">
                          ID: {sup.chave} • Atualizado em:{' '}
                          {sup.updated_at ? new Date(sup.updated_at).toLocaleString('pt-BR') : 'N/D'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-mono text-[#64748B] bg-[#EAE7DF] px-2.5 py-1 rounded-md border border-[#D6D1C6]">
                        Protegido (Somente leitura)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* CARD DE FORMULÁRIO PARA CADASTRAR NOVA SENHA */}
        <div className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-2xl p-6 shadow-sm relative overflow-hidden">
          <div className="flex items-start justify-between pb-4 border-b border-[#D6D1C6]">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#7B2CBF]/15 border border-[#7B2CBF]/30 flex items-center justify-center text-[#7B2CBF] shrink-0">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-sans font-black text-[#182026] uppercase tracking-wider">
                  Cadastrar Nova Senha de Autorização
                </h3>
                <p className="text-xs text-[#64748B] font-sans mt-0.5 leading-relaxed">
                  Crie uma nova senha e associe ao nome do supervisor para autorizar ações no sistema.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSalvarSenha} className="mt-5 space-y-4">
            {errorMessage && (
              <div className="bg-rose-950/40 border border-rose-800/80 rounded-xl p-3.5 flex items-start gap-3 text-rose-300 text-xs font-sans">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="bg-emerald-950/40 border border-emerald-800/80 rounded-xl p-3.5 flex items-start gap-3 text-emerald-300 text-xs font-sans">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                <span>{successMessage}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#64748B] flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#7B2CBF]" />
                Nome do Responsável / Supervisor
              </label>
              <input
                type="text"
                value={nomeResponsavel}
                onChange={(e) => setNomeResponsavel(e.target.value)}
                placeholder="Ex: Supervisor Responsável"
                className="w-full bg-[#EAE7DF] border border-[#D6D1C6] rounded-xl px-4 py-2.5 text-sm font-mono text-[#182026] placeholder-zinc-600 focus:outline-none focus:border-[#7B2CBF] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#64748B] flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-[#7B2CBF]" />
                Senha de Autorização (Mínimo 8 caracteres)
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  placeholder="Digite a senha desejada..."
                  className="w-full bg-[#EAE7DF] border border-[#D6D1C6] rounded-xl px-4 py-2.5 text-sm font-mono text-[#182026] placeholder-zinc-600 focus:outline-none focus:border-[#7B2CBF] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-[#64748B] hover:text-[#334155] uppercase tracking-wider cursor-pointer"
                >
                  {showPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#64748B] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#7B2CBF]" />
                Confirmar Senha
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
                placeholder="Digite novamente para confirmar..."
                className="w-full bg-[#EAE7DF] border border-[#D6D1C6] rounded-xl px-4 py-2.5 text-sm font-mono text-[#182026] placeholder-zinc-600 focus:outline-none focus:border-[#7B2CBF] transition-colors"
              />
            </div>

            <div className="pt-3 flex items-center justify-end">
              <button
                type="submit"
                disabled={isSaving || !nomeResponsavel.trim() || !novaSenha.trim()}
                className="px-6 py-2.5 bg-[#7B2CBF] hover:bg-[#5c1d94] disabled:opacity-50 text-[#182026] rounded-xl font-mono text-xs font-bold uppercase tracking-widest transition-all shadow-lg shadow-[#7B2CBF]/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Criptografando & Salvando...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Criar Nova Credencial</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* INSTRUÇÃO DE CRIAÇÃO DA TABELA E POLÍTICAS RLS NO SUPABASE */}
        <div className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-2xl p-5 text-xs font-mono text-[#64748B] space-y-2">
          <div className="text-purple-400 font-bold uppercase tracking-wider text-[11px] flex items-center gap-1.5">
            <Settings className="w-3.5 h-3.5" />
            Comando SQL para criação da tabela de Múltiplas Senhas no Supabase:
          </div>
          <pre className="bg-[#EAE7DF] p-3.5 rounded-lg border border-[#D6D1C6] text-[10px] text-[#334155] overflow-x-auto leading-relaxed select-all font-mono">
            {`-- 1. Cria a tabela de configurações/senhas no schema supervisor_prod
CREATE TABLE IF NOT EXISTS "supervisor_prod"."configuracoes_supervisao" (
  "chave" TEXT PRIMARY KEY,
  "valor_hash" TEXT NOT NULL,
  "nome_responsavel" TEXT NOT NULL,
  "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Revoga privilégios anônimos e habilita Row Level Security (RLS Fail-Closed)
REVOKE ALL ON TABLE "supervisor_prod"."configuracoes_supervisao" FROM anon, PUBLIC;
GRANT SELECT, INSERT, UPDATE ON TABLE "supervisor_prod"."configuracoes_supervisao" TO authenticated;
GRANT ALL ON TABLE "supervisor_prod"."configuracoes_supervisao" TO service_role;

ALTER TABLE "supervisor_prod"."configuracoes_supervisao" ENABLE ROW LEVEL SECURITY;

-- 3. Política estrita: somente administradores autenticados podem ler ou gravar
DROP POLICY IF EXISTS "Permitir tudo em configuracoes" ON "supervisor_prod"."configuracoes_supervisao";
DROP POLICY IF EXISTS "configuracoes_supervisao_admin_only" ON "supervisor_prod"."configuracoes_supervisao";

CREATE POLICY "configuracoes_supervisao_admin_only"
ON "supervisor_prod"."configuracoes_supervisao"
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.austen_usuarios_permissoes p
    WHERE lower(p.email) = lower(auth.jwt() ->> 'email')
      AND p.ativo = true
      AND p.acesso_total = true
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.austen_usuarios_permissoes p
    WHERE lower(p.email) = lower(auth.jwt() ->> 'email')
      AND p.ativo = true
      AND p.acesso_total = true
  )
);`}
          </pre>
        </div>
      </div>
    </div>
  );
}

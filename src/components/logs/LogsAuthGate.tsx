import React, { useState } from 'react';
import { AlertCircle, ArrowLeft, Eye, EyeOff, KeyRound, Lock, RefreshCw } from 'lucide-react';
import { IS_DEMO_MODE, validarSenhaLogsRestrito } from '../../lib/auth';

interface LogsAuthGateProps {
  onAuthorized: (email: string) => void;
}

export function LogsAuthGate({ onAuthorized }: LogsAuthGateProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setAuthError('Digite a senha de acesso.');
      return;
    }

    setAuthLoading(true);
    setAuthError(null);

    try {
      const res = await validarSenhaLogsRestrito(password);
      if (res.valid && res.email) {
        setPassword('');
        onAuthorized(res.email);
      } else {
        setAuthError(res.error || 'Senha inválida ou não autorizada.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao validar senha.';
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EFECE4] text-[#182026] flex items-center justify-center p-4 font-sans select-none">
      <div className="w-full max-w-md bg-[#EAE7DF] border border-[#D6D1C6] rounded-2xl p-8 shadow-sm backdrop-blur-xl">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-4 shadow-inner">
            <Lock className="w-7 h-7 text-amber-400" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#182026]">
            Acesso Restrito — Logs de Auditoria
          </h1>
          <p className="text-xs text-[#64748B] mt-1.5">
            Insira sua credencial de segurança para visualizar a tabela{' '}
            <code className="text-amber-300 font-mono">austen_trilha_edicoes</code>
          </p>
          {IS_DEMO_MODE && (
            <div className="mt-3 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] font-mono text-amber-200">
              Modo Portfólio — senha de demonstração: <strong className="text-amber-400">123456</strong>
            </div>
          )}
        </div>

        <form onSubmit={handlePasswordLogin} className="space-y-4">
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[#64748B] mb-2">
              Senha de Autorização
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (authError) setAuthError(null);
                }}
                placeholder="Digite apenas a sua senha..."
                autoFocus
                autoComplete="current-password"
                className="w-full bg-[#F7F5F0] border border-[#C2BCB0] focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 rounded-xl px-4 py-3 pr-11 text-sm text-[#182026] placeholder-zinc-500 outline-none transition-all font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#1E293B] transition-colors cursor-pointer"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {authError && (
            <div className="flex items-start gap-2.5 bg-rose-950/50 border border-rose-500/40 rounded-xl p-3 text-xs text-rose-200">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={authLoading}
            className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-bold text-sm py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/10 cursor-pointer"
          >
            {authLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Verificando credencial...
              </>
            ) : (
              <>
                <KeyRound className="w-4 h-4" />
                Desbloquear Logs
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              window.history.pushState({}, '', '/');
              window.dispatchEvent(new PopStateEvent('popstate'));
            }}
            className="w-full py-2.5 rounded-xl bg-[#F7F5F0] hover:bg-[#E5E1D8] border border-[#D6D1C6] text-[#334155] hover:text-[#182026] text-xs font-mono font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar ao Austen Controle
          </button>
        </form>
      </div>
    </div>
  );
}

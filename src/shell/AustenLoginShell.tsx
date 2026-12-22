import { type FormEvent, type ReactNode, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { AustenLogo } from './AustenLogo';

export interface AustenLoginShellProps {
  moduleId:
    | 'hub'
    | 'apontamento'
    | 'analise'
    | 'senhas'
    | 'rh'
    | 'supervisao'
    | 'logs'
    | 'bottle'
    | 'externo';
  moduleLabel: string;
  subtitle?: string;
  email: string;
  onEmailChange: (value: string) => void;
  password?: string;
  onPasswordChange?: (value: string) => void;
  showPassword?: boolean;
  rememberMe?: boolean;
  onRememberMeChange?: (value: boolean) => void;
  loading?: boolean;
  error?: string | null;
  successMessage?: string | null;
  submitLabel?: string;
  emailPlaceholder?: string;
  onSubmit: (e: FormEvent) => void;
  extraContent?: ReactNode;
}

/**
 * Login Editorial em 2 Colunas — 100% original (Claro Arquitetônico).
 * Esquerda: painel arquitetônico de marca com logo e contexto do módulo.
 * Direita: formulário branco nítido de alto contraste.
 */
export function AustenLoginShell({
  moduleId,
  moduleLabel,
  subtitle,
  email,
  onEmailChange,
  password = '',
  onPasswordChange,
  showPassword = true,
  rememberMe = true,
  onRememberMeChange,
  loading = false,
  error,
  successMessage,
  submitLabel = 'Entrar',
  emailPlaceholder = 'usuario@empresa.com',
  onSubmit,
  extraContent,
}: AustenLoginShellProps) {
  useEffect(() => {
    document.documentElement.setAttribute('data-austen-module', moduleId);
    document.documentElement.setAttribute('data-theme', 'light');
    document.documentElement.classList.remove('dark');
  }, [moduleId]);

  return (
    <div className="min-h-dvh w-full grid grid-cols-1 lg:grid-cols-12 bg-[#F7F5F0] text-[#182026]">
      {/* Coluna Esquerda — Painel Arquitetônico de Marca */}
      <aside className="austen-login-brand-panel hidden lg:flex lg:col-span-5 xl:col-span-5 flex-col justify-between p-12 text-white">
        <div className="relative z-10">
          <AustenLogo moduleLabel={moduleLabel} tone="light" />
        </div>

        <div className="relative z-10 max-w-md flex flex-col gap-4">
          <div
            aria-hidden="true"
            className="h-1 w-10 rounded-full"
            style={{ backgroundColor: 'var(--austen-accent)' }}
          />
          <h1 className="austen-display text-3xl xl:text-4xl font-bold tracking-tight text-white leading-tight">
            Austen {moduleLabel}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            {subtitle || 'Ambiente operacional integrado do ecossistema Austen.'}
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 border-t border-white/10 pt-5">
          <span>Ecossistema Austen</span>
          <span className="font-mono">Acesso corporativo</span>
        </div>
      </aside>

      {/* Coluna Direita — Formulário em Superfície Pedra Quente + Card Alabastro */}
      <div className="lg:col-span-7 xl:col-span-7 flex flex-col justify-between min-h-dvh bg-[#EAE7DF]">
        <div className="flex-1 flex items-center justify-center px-6 py-12">
          <div id="login-card" className="austen-card w-full max-w-[420px] p-8 flex flex-col">
            {/* Logo visível no mobile */}
            <div className="mb-8 lg:hidden">
              <AustenLogo moduleLabel={moduleLabel} tone="dark" />
            </div>

            <div className="mb-7">
              <h2 className="austen-display text-2xl font-bold tracking-tight text-[#182026]">
                Acessar conta
              </h2>
              <p className="text-sm text-[#64748B] mt-1">
                {subtitle || `Entre com suas credenciais para continuar em ${moduleLabel}.`}
              </p>
            </div>

            {error ? (
              <div
                id="error-banner"
                role="alert"
                className="mb-5 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
              >
                {error}
              </div>
            ) : null}

            {successMessage ? (
              <div
                id="success-banner"
                role="status"
                className="mb-5 rounded-[10px] border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-medium text-[#047857] inline-flex items-center gap-2 w-full"
              >
                <Loader2 className="size-3.5 animate-spin shrink-0" aria-hidden="true" />
                <span>{successMessage}</span>
              </div>
            ) : null}

            <form id="login-form" onSubmit={onSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="email" className="text-xs font-semibold text-[#334155]">
                  Usuário ou e-mail
                </label>
                <input
                  id="email"
                  name="email"
                  type="text"
                  autoComplete="username"
                  spellCheck={false}
                  value={email}
                  onChange={(e) => onEmailChange(e.target.value)}
                  placeholder={emailPlaceholder}
                  disabled={loading}
                  className="austen-input h-11 px-3.5 text-sm w-full"
                />
              </div>

              {showPassword && onPasswordChange ? (
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="password" className="text-xs font-semibold text-[#334155]">
                    Senha
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => onPasswordChange(e.target.value)}
                    placeholder="Sua senha"
                    disabled={loading}
                    className="austen-input h-11 px-3.5 text-sm w-full"
                  />
                </div>
              ) : null}

              {extraContent}

              {onRememberMeChange ? (
                <label
                  htmlFor="remember-me"
                  className="inline-flex items-center gap-2 text-xs text-[#475569] cursor-pointer select-none w-fit"
                >
                  <input
                    id="remember-me"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => onRememberMeChange(e.target.checked)}
                    disabled={loading}
                    className="size-3.5 rounded cursor-pointer"
                    style={{ accentColor: 'var(--austen-accent)' }}
                  />
                  <span>Manter usuário salvo</span>
                </label>
              ) : null}

              <button
                id="login-submit-btn"
                type="submit"
                disabled={loading}
                className="austen-btn-primary h-11 px-4 rounded-[10px] text-sm font-semibold w-full inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-1"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    <span>Entrando…</span>
                  </>
                ) : (
                  <span>{submitLabel}</span>
                )}
              </button>
            </form>
          </div>
        </div>

        <footer className="h-10 shrink-0 border-t border-[#D6D1C6] bg-[#E2DED4] px-6 flex items-center justify-between text-xs text-[#5B6670]">
          <span>Austen · {moduleLabel}</span>
          <span className="font-mono text-[11px]">Acesso seguro</span>
        </footer>
      </div>
    </div>
  );
}

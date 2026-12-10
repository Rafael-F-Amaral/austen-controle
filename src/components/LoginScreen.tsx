/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, ShieldAlert, Loader2 } from 'lucide-react';
import {
  UserSession,
  loginHibrido,
  setLocalSessionUser,
  getAllowedHubOrigins,
  generateUUID,
  IS_DEMO_MODE,
} from '../lib/auth';
import type { AddToastFn } from '../types/supervisao';

interface LoginScreenProps {
  onLoginSuccess: (user: UserSession) => void;
  addToast?: AddToastFn;
  mode?: string;
  theme?: 'dark' | 'light';
}

interface SsoMessagePayload {
  type?: string;
  email?: string;
  user?: string;
  token?: string;
  role?: string;
  session?: { access_token?: string };
}

export default function LoginScreen({ onLoginSuccess, addToast, theme = 'dark' }: LoginScreenProps) {
  const [email, setEmail] = useState(() => (IS_DEMO_MODE ? 'supervisor@austen.local' : ''));
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const loginDelayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isDark = theme === 'dark';

  useEffect(() => {
    return () => {
      if (loginDelayTimerRef.current) {
        clearTimeout(loginDelayTimerRef.current);
      }
    };
  }, []);

  // Receptor SSO com validação estrita de event.origin (sem wildcard '*' e sem bypass via URL query/hash)
  useEffect(() => {
    let isMounted = true;
    const allowedOrigins = getAllowedHubOrigins();

    try {
      if (window.parent && window.parent !== window && document.referrer) {
        const parentOrigin = new URL(document.referrer).origin;
        if (allowedOrigins.has(parentOrigin)) {
          window.parent.postMessage({ type: 'REQUEST_AUTH' }, parentOrigin);
        }
      }
    } catch (err) {
      console.warn('[Austen SSO] Aviso ao notificar janela pai:', err);
    }

    const handleMessage = (event: MessageEvent<SsoMessagePayload | unknown>) => {
      if (!event.origin || !allowedOrigins.has(event.origin)) return;
      if (!event.data || typeof event.data !== 'object') return;
      const data = event.data as SsoMessagePayload;

      if (data.type === 'AUSTEN_HUB_SSO') {
        const mail = (data.email || data.user || '').trim().toLowerCase();
        const token = (data.token || data.session?.access_token || '').trim();
        if (!mail || !token) return;

        // Valida o token SSO contra rota autenticada do backend antes de aceitar a sessão
        fetch('/api/etiquetas?table=database_etiquetas', {
          headers: { Authorization: `Bearer ${token}` },
        })
          .then((res) => {
            if (!isMounted || !res.ok) return;
            const incomingRole = String(data.role || '').toLowerCase();
            const session: UserSession = {
              uid: generateUUID(),
              email: mail,
              displayName: mail.split('@')[0].toUpperCase(),
              role: incomingRole === 'admin' || incomingRole === 'supervisor' ? 'admin' : 'colaboradora',
              createdAt: new Date().toISOString(),
              token,
            };
            setLocalSessionUser(session);
            onLoginSuccess(session);
          })
          .catch(() => {});
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      isMounted = false;
      window.removeEventListener('message', handleMessage);
    };
  }, [onLoginSuccess]);

  useEffect(() => {
    const savedEmail = localStorage.getItem('saved_email') || localStorage.getItem('austen_saved_email');
    if (savedEmail) {
      setEmail(savedEmail);
    }
  }, []);

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Informe seu e-mail corporativo.');
      return;
    }
    if (!IS_DEMO_MODE && !password) {
      setError('Informe sua senha.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const loggedUser = await loginHibrido(cleanEmail, password);

      setSuccess(true);
      if (rememberMe) {
        localStorage.setItem('saved_email', cleanEmail);
        localStorage.setItem('austen_saved_email', cleanEmail);
        localStorage.setItem('austen_remember_email', 'true');
      } else {
        localStorage.removeItem('saved_email');
        localStorage.removeItem('austen_saved_email');
        localStorage.removeItem('austen_remember_email');
      }

      setLocalSessionUser(loggedUser);

      if (addToast) {
        addToast('Acesso autorizado! Entrando no sistema...', 'success');
      }

      if (loginDelayTimerRef.current) {
        clearTimeout(loginDelayTimerRef.current);
      }
      loginDelayTimerRef.current = setTimeout(() => {
        onLoginSuccess(loggedUser);
        setLoading(false);
      }, 250);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao autenticar no sistema.';
      setError(msg);
      if (addToast) {
        addToast(msg, 'error');
      }
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center w-full max-w-md px-4 font-sans">
      <motion.div
        id="login-card"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className={`w-full rounded-2xl border p-5 md:p-6 transition-all duration-300 relative overflow-hidden
          ${
            isDark
              ? 'bg-[#0a0a0a] border-neutral-800 text-white shadow-2xl shadow-neutral-950/80 hover:border-[#9d4edd]/50'
              : 'bg-white border-neutral-300/90 text-black shadow-2xl shadow-neutral-300/40 ring-1 ring-[#000000]/5 hover:border-[#9d4edd]/50'
          }`}
      >
        <div id="card-top-accent" className="absolute top-0 left-0 right-0 h-[3px] bg-[#9d4edd]" />

        <div
          className="flex flex-col items-center justify-center text-center relative overflow-hidden mb-6 mt-1 rounded-xl bg-neutral-950/50 py-6 border border-neutral-800/60"
          id="logo-header"
        >
          <div className="flex flex-col items-center justify-center text-center relative z-10 select-none">
            <img
              src="/austen_logo_white.png"
              alt="Austen"
              className="h-10 w-auto object-contain mb-1.5"
            />
            <span
              className="text-xs font-bold tracking-[0.3em] text-[#c77dff] uppercase font-mono"
              id="login-supervisao-subtitle"
            >
              Controle
            </span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              id="error-banner"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 text-red-500" />
              <span className="font-medium text-xs md:text-sm">{error}</span>
            </motion.div>
          )}

          {success && (
            <motion.div
              id="success-banner"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-6 p-3 rounded-lg bg-purple-500/15 border border-purple-500/30 text-[#c77dff] text-sm flex items-center justify-center gap-2"
            >
              <Loader2 className="w-4 h-4 animate-spin shrink-0 text-[#9d4edd]" />
              <span className="font-medium text-xs md:text-sm">Acesso autorizado. Entrando no sistema...</span>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleLogin} className="space-y-4" id="login-form">
          <div className="space-y-1" id="email-field-container">
            <label
              htmlFor="email"
              className={`text-xs font-semibold uppercase tracking-wider transition-colors duration-300 font-sans
                ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}
            >
              Usuário
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                <Mail className="h-4 w-4" />
              </div>
              <input
                id="email"
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="usuario@empresa.com"
                disabled={loading || success}
                className={`block w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm transition-all duration-300 focus:outline-none focus:ring-1
                  ${
                    isDark
                      ? 'bg-neutral-900 border-neutral-800 text-white placeholder-neutral-600 focus:border-[#9d4edd] focus:ring-[#9d4edd]'
                      : 'bg-white border-neutral-300 hover:border-neutral-400 text-black placeholder-neutral-400 focus:border-[#9d4edd] focus:ring-[#9d4edd] shadow-[inset_0_1px_2px_rgba(0,0,0,0.05)] focus:shadow-none'
                  }`}
              />
            </div>
          </div>

          {!IS_DEMO_MODE && (
            <div className="space-y-1" id="password-field-container">
              <label
                htmlFor="password"
                className={`text-xs font-semibold uppercase tracking-wider transition-colors duration-300 font-sans
                  ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}
              >
                Senha
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={loading || success}
                  className={`block w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm transition-all duration-300 focus:outline-none focus:ring-1
                    ${
                      isDark
                        ? 'bg-neutral-900 border-neutral-800 text-white placeholder-neutral-600 focus:border-[#9d4edd] focus:ring-[#9d4edd]'
                        : 'bg-white border-neutral-300 hover:border-neutral-400 text-black placeholder-neutral-400 focus:border-[#9d4edd] focus:ring-[#9d4edd] shadow-[inset_0_1px_2px_rgba(0,0,0,0.05)] focus:shadow-none'
                    }`}
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 mt-1">
            <input
              type="checkbox"
              id="remember-me"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              disabled={loading || success}
              className="accent-[#9d4edd] rounded cursor-pointer w-3.5 h-3.5"
            />
            <label
              htmlFor="remember-me"
              className="text-[10px] sm:text-xs text-zinc-400 font-mono cursor-pointer select-none"
            >
              Lembrar meu usuário
            </label>
          </div>

          <button
            id="login-submit-btn"
            type="submit"
            disabled={loading || success}
            className="group w-full relative flex items-center justify-center gap-3 py-3 px-5 rounded-xl font-mono text-xs sm:text-sm font-bold tracking-[0.15em] uppercase text-zinc-100 bg-[#0E121B] border border-zinc-700/80 hover:border-[#9d4edd] hover:text-white hover:bg-gradient-to-r hover:from-[#1b0d24] hover:to-[#120a1c] hover:shadow-[0_0_25px_rgba(157,78,221,0.35)] active:scale-[0.99] transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:pointer-events-none mt-2 select-none overflow-hidden"
          >
            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 bg-[#9d4edd] rounded-r group-hover:h-full transition-all duration-300" />

            <span className="text-center">Entrar no Sistema</span>

            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#9d4edd] shrink-0" />
            ) : (
              <span className="text-white group-hover:text-[#c77dff] group-hover:translate-x-1 transition-all duration-300 font-mono text-lg font-bold shrink-0">
                →
              </span>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import LoginScreen from './components/LoginScreen';
import DashboardSupervisor from './DashboardSupervisor';
import MensagensSecretas from './components/MensagensSecretas';
import LogsAuditPage from './components/LogsAuditPage';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import { useIdleTimeout } from './hooks/useIdleTimeout';
import { getLocalSessionUser, setLocalSessionUser, type UserSession } from './lib/auth';
import { supabase } from './lib/supabase';
import type { ToastType } from './types/supervisao';

interface Toast {
  id: string;
  text: string;
  type: ToastType;
}

export default function App() {
  const [user, setUser] = useState<UserSession | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  const [isMensagensRoute, setIsMensagensRoute] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/mensagens';
  });
  const [isLogsRoute, setIsLogsRoute] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/logs';
  });

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timerId) => clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  useEffect(() => {
    const checkRoute = () => {
      const cleanPath = window.location.pathname.replace(/\/+$/, '').toLowerCase();
      setIsMensagensRoute(cleanPath === '/mensagens');
      setIsLogsRoute(cleanPath === '/logs');
    };
    window.addEventListener('popstate', checkRoute);
    return () => window.removeEventListener('popstate', checkRoute);
  }, []);

  // Sincronização automática em segundo plano para restaurar a sessão ativa sem flickeio
  useEffect(() => {
    const checkActiveSession = async () => {
      const savedUser = getLocalSessionUser();
      if (!savedUser) return;
      try {
        const email = savedUser.email?.toLowerCase() || '';
        const isAdmin =
          email.includes('admin') ||
          email.includes('supervisor') ||
          email.includes('gerente') ||
          email.includes('diretoria') ||
          email.includes('auditor');
        if (isAdmin) {
          setUser(savedUser);
          return;
        }

        const { data: perm } = await supabase
          .from('austen_usuarios_permissoes')
          .select('perfil, modulos_permitidos, acesso_total, ativo')
          .eq('email', email)
          .maybeSingle();

        if (perm && (!perm.ativo || (!perm.acesso_total && !perm.modulos_permitidos?.includes('supervisao')))) {
          console.warn('[Austen Controle] Sessão local encerrada: usuário sem permissão para Controle.');
          setLocalSessionUser(null);
          setUser(null);
        } else {
          setUser(savedUser);
        }
      } catch {
        setUser(savedUser);
      }
    };
    void checkActiveSession();
  }, []);

  const addToast = useCallback((text: string, type: ToastType) => {
    // Expurgar todas as mensagens de sucesso que aparecem no canto inferior direito
    if (type === 'success') return;

    const id = Math.random().toString();
    setToasts((prev) => [...prev, { id, text, type }]);

    const timerId = setTimeout(() => {
      toastTimersRef.current.delete(timerId);
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
    toastTimersRef.current.add(timerId);
  }, []);

  const handleLoginSuccess = useCallback((userObj: UserSession) => {
    setUser(userObj);
    setLocalSessionUser(userObj);
  }, []);

  const handleLogout = useCallback(
    (message = 'Sessão encerrada com sucesso.') => {
      setUser(null);
      setLocalSessionUser(null);
      addToast(message, 'info');
    },
    [addToast]
  );

  const handleRemoteLogout = useCallback(() => {
    setUser(null);
  }, []);

  useIdleTimeout({
    enabled: Boolean(user),
    onTimeout: handleLogout,
    onRemoteLogout: handleRemoteLogout,
  });

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  if (isLogsRoute) {
    return (
      <ErrorBoundary fallbackTitle="Falha na Auditoria de Logs">
        <LogsAuditPage />
      </ErrorBoundary>
    );
  }

  if (isMensagensRoute) {
    return (
      <ErrorBoundary fallbackTitle="Falha no Módulo de Mensagens">
        <MensagensSecretas
          onBack={() => {
            window.history.pushState({}, '', '/');
            setIsMensagensRoute(false);
          }}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary fallbackTitle="Falha no Austen Controle">
      <div className="min-h-screen bg-[#000000] text-zinc-100 flex flex-col font-sans relative overflow-x-hidden selection:bg-[#9d4edd]/30">
        <AnimatePresence mode="wait">
          {!user ? (
            <motion.div
              key="logged-out-layout"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="min-h-screen flex flex-col w-full relative overflow-y-auto"
            >
              {/* Core Main Area - Centered Layout */}
              <main
                id="app-main-content"
                className="flex-1 w-full flex items-center justify-center py-6 md:py-8 relative z-10"
              >
                <div className="w-full flex justify-center">
                  <LoginScreen
                    onLoginSuccess={handleLoginSuccess}
                    addToast={addToast}
                    mode="supabase"
                    theme="dark"
                  />
                </div>
              </main>
            </motion.div>
          ) : (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="w-full min-h-screen md:h-screen"
            >
              <DashboardSupervisor
                userEmail={user.email}
                onLogout={handleLogout}
                addToast={addToast}
                mode="supabase"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stacked Floating Toasts Banner Container */}
        <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
          <AnimatePresence>
            {toasts.map((toast) => {
              const isSuccess = toast.type === 'success';
              const isError = toast.type === 'error';
              return (
                <motion.div
                  key={toast.id}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
                  className="w-full pointer-events-auto bg-zinc-950/95 border border-zinc-800 rounded-lg p-4 shadow-2xl flex items-start gap-3 backdrop-blur-md"
                >
                  {isSuccess ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  ) : isError ? (
                    <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  ) : (
                    <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                  )}

                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-400 block font-bold">
                      {isSuccess ? 'Sucesso' : isError ? 'Erro' : 'Notificação'}
                    </span>
                    <p className="text-xs text-zinc-200 mt-1 font-sans leading-relaxed">{toast.text}</p>
                  </div>

                  <button
                    onClick={() => removeToast(toast.id)}
                    className="text-zinc-500 hover:text-white transition-colors cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </ErrorBoundary>
  );
}

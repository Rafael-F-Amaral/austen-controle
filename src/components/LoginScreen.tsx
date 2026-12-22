import React, { useState, useEffect, useRef } from 'react';
import { AustenLoginShell } from '../shell/AustenLoginShell';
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

export default function LoginScreen({ onLoginSuccess, addToast }: LoginScreenProps) {
  const [email, setEmail] = useState(() => (IS_DEMO_MODE ? 'supervisor@austen.local' : ''));
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const loginDelayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
              role: incomingRole === 'admin' || incomingRole === 'supervisor' ? 'admin' : 'operador',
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
    <AustenLoginShell
      moduleId="supervisao"
      moduleLabel="Controle"
      subtitle="Torre de controle operacional e aprovações"
      email={email}
      onEmailChange={setEmail}
      password={password}
      onPasswordChange={setPassword}
      showPassword={!IS_DEMO_MODE}
      rememberMe={rememberMe}
      onRememberMeChange={setRememberMe}
      loading={loading || success}
      error={error}
      successMessage={success ? 'Acesso autorizado. Entrando no sistema...' : null}
      submitLabel="Entrar no sistema"
      emailPlaceholder="usuario@empresa.com"
      onSubmit={handleLogin}
    />
  );
}

import { supabase, IS_DEMO_MODE } from './supabase';

export { IS_DEMO_MODE };

export interface UserSession {
  uid: string;
  email: string;
  displayName?: string;
  nome?: string;
  role: 'admin' | 'colaboradora';
  createdAt: string;
  token?: string;
}

interface OperatorNameInput {
  email?: unknown;
  displayName?: unknown;
  name?: unknown;
  apontadora_nome?: unknown;
  apontadora?: unknown;
}

interface RpcLogsCheckResult {
  autorizado?: boolean;
  email?: string;
  erro?: string;
}

export const IDLE_TIMEOUT_MS = 60 * 60 * 1000; // 1 hora de inatividade
export const LAST_ACTIVITY_KEY = 'austen_last_activity';
export const SESSION_STORAGE_KEY = 'austen_supervisor_session';

export function getAllowedHubOrigins(): Set<string> {
  const origins = new Set<string>();
  if (typeof window !== 'undefined' && window.location?.origin) {
    origins.add(window.location.origin);
  }
  const raw = (import.meta.env.VITE_ALLOWED_HUB_ORIGINS || '').trim();
  for (const item of raw
    .split(',')
    .map((s: string) => s.trim())
    .filter(Boolean)) {
    try {
      origins.add(new URL(item).origin);
    } catch {
      // ignore malformed origin
    }
  }
  return origins;
}

export function updateLastActivity(): void {
  try {
    localStorage.setItem(LAST_ACTIVITY_KEY, Date.now().toString());
  } catch (e) {
    console.warn('[Austen Auth] Erro ao registrar timestamp de atividade:', e);
  }
}

export function getLastActivity(): number {
  try {
    const val = localStorage.getItem(LAST_ACTIVITY_KEY);
    return val ? Number(val) : Date.now();
  } catch {
    return Date.now();
  }
}

export function getLocalSessionUser(): UserSession | null {
  // Scrub legacy password proof key if present
  try {
    localStorage.removeItem('austen_pwd_proof');
  } catch {
    // ignore storage errors
  }

  const saved = localStorage.getItem(SESSION_STORAGE_KEY);
  if (!saved) return null;

  try {
    const lastActive = getLastActivity();
    const elapsed = Date.now() - lastActive;

    if (elapsed > IDLE_TIMEOUT_MS) {
      setLocalSessionUser(null);
      return null;
    }

    const parsed = JSON.parse(saved) as UserSession;
    if (!parsed?.email) return null;
    if (!IS_DEMO_MODE && (!parsed.token || parsed.token === 'direct-token')) {
      setLocalSessionUser(null);
      return null;
    }
    return parsed;
  } catch (e) {
    console.error('[Austen Auth] Erro ao decodificar sessão local:', e);
    return null;
  }
}

export function setLocalSessionUser(user: UserSession | null): void {
  if (user) {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    updateLastActivity();
  } else {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    localStorage.removeItem(LAST_ACTIVITY_KEY);
    localStorage.removeItem('austen_pwd_proof');
  }
}

/**
 * Autenticação Fail-Closed (Supabase Auth + RBAC verificado; opt-in explícito VITE_DEMO_MODE para sandbox).
 */
export async function loginHibrido(emailRaw: string, passwordRaw?: string): Promise<UserSession> {
  const email = (emailRaw || '').toLowerCase().trim();
  const password = passwordRaw?.trim() || '';

  if (!email) {
    throw new Error('Por favor, informe o e-mail do usuário.');
  }

  // Explicit opt-in sandbox mode (never grants admin from email substring, no hardcoded passwords)
  if (IS_DEMO_MODE) {
    const demoSession: UserSession = {
      uid: generateUUID(),
      email,
      displayName: email.split('@')[0].toUpperCase(),
      role: 'admin',
      token: 'demo-token',
      createdAt: new Date().toISOString(),
    };
    setLocalSessionUser(demoSession);
    return demoSession;
  }

  if (!password) {
    throw new Error('Por favor, informe sua senha para autenticar.');
  }

  // 1. Autenticação real via Supabase Auth (Fail-Closed)
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data?.user || !data?.session?.access_token) {
    throw new Error('Credenciais inválidas ou serviço de autenticação indisponível.');
  }

  const authenticatedEmail = (data.user.email || email).toLowerCase();

  // 2. Verificação de permissões RBAC fail-closed
  const { data: perm, error: permError } = await supabase
    .from('austen_usuarios_permissoes')
    .select('perfil, modulos_permitidos, acesso_total, ativo')
    .eq('email', authenticatedEmail)
    .maybeSingle();

  if (permError || !perm || !perm.ativo) {
    await supabase.auth.signOut().catch(() => {});
    throw new Error('Acesso não autorizado: usuário inativo ou sem permissões configuradas.');
  }

  const hasSupervisaoAccess =
    Boolean(perm.acesso_total) ||
    (Array.isArray(perm.modulos_permitidos) &&
      (perm.modulos_permitidos.includes('supervisao') || perm.modulos_permitidos.includes('controle')));

  if (!hasSupervisaoAccess) {
    await supabase.auth.signOut().catch(() => {});
    throw new Error('Acesso não autorizado: seu perfil não tem permissão para o Austen Controle.');
  }

  const perfilLower = String(perm.perfil || data.user.app_metadata?.role || '').toLowerCase();
  const role: 'admin' | 'colaboradora' =
    perm.acesso_total || perfilLower === 'admin' || perfilLower === 'administrador' || perfilLower === 'supervisor'
      ? 'admin'
      : 'colaboradora';

  const fullName =
    typeof data.user.user_metadata?.full_name === 'string'
      ? data.user.user_metadata.full_name
      : undefined;

  const userSession: UserSession = {
    uid: data.user.id,
    email: authenticatedEmail,
    displayName: fullName || authenticatedEmail.split('@')[0].toUpperCase(),
    role,
    createdAt: data.user.created_at || new Date().toISOString(),
    token: data.session.access_token,
  };
  setLocalSessionUser(userSession);
  return userSession;
}

export function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function isValidUUID(id: unknown): boolean {
  if (!id || typeof id !== 'string') return false;
  return (
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id) ||
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  );
}

export function getSafeUserId(userObj?: unknown): string | null {
  if (!userObj) return null;
  let rawId: unknown = null;
  if (typeof userObj === 'string') {
    rawId = userObj;
  } else if (typeof userObj === 'object') {
    const u = userObj as { id?: unknown; uid?: unknown };
    rawId = u.id || u.uid;
  }
  if (!rawId || typeof rawId !== 'string') return null;
  if (isValidUUID(rawId)) return rawId;
  return null;
}

export function extrairNomeApontadora(input?: unknown): string {
  if (!input) return '';

  const ignored = new Set([
    'apontamento',
    'apontamentos',
    'apontador',
    'apontadora',
    'apontadoras',
    'admin',
    'administrator',
    'administrador',
    'supervisor',
    'supervisao',
    'supervisora',
    'supervisores',
    'austen',
    'terminal',
    'producao',
    'suporte',
    'teste',
    'colaborador',
    'colaboradora',
    'user',
    'usuario',
    'sistema',
    'null',
    'undefined',
    'manual',
    'desconhecida',
    'desconhecido',
    's/m',
    'geral',
  ]);

  const cleanPart = (str: string) => {
    if (!str || typeof str !== 'string') return '';
    const clean = str.trim();
    if (!clean) return '';
    return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
  };

  const candidates: string[] = [];

  if (typeof input === 'string') {
    candidates.push(input);
  } else if (typeof input === 'object') {
    const obj = input as OperatorNameInput;
    if (obj.email) candidates.push(String(obj.email));
    if (obj.displayName) candidates.push(String(obj.displayName));
    if (obj.name) candidates.push(String(obj.name));
    if (obj.apontadora_nome) candidates.push(String(obj.apontadora_nome));
    if (obj.apontadora) candidates.push(String(obj.apontadora));
  }

  for (const candidate of candidates) {
    if (!candidate) continue;

    let text = candidate;
    if (text.includes('@')) {
      text = text.split('@')[0];
    }

    const tokens = text.split(/[^a-zA-ZáàâãéèêíïóôõöúçñÁÀÂÃÉÈÊÍÏÓÔÕÖÚÇÑ]+/).filter(Boolean);

    for (const token of tokens) {
      const lower = token.toLowerCase();
      if (!ignored.has(lower) && lower.length >= 2) {
        return cleanPart(token);
      }
    }
  }

  return '';
}

export function getApontadoraPrimeiroNome(userObj?: unknown): string {
  const nome = extrairNomeApontadora(userObj);
  if (nome) return nome;
  return 'Supervisor';
}

/**
 * Retorna marcador seguro de auditoria sem armazenar hashes de senha ou fragmentos de JWT no localStorage.
 */
export function getProvaEntradaSenha(): string {
  try {
    const userObj = getLocalSessionUser();
    const actor = userObj?.email || 'sessao-autenticada';
    const uidPrefix = userObj?.uid ? userObj.uid.slice(0, 8) : 'n/d';
    return `AUTORIZACAO_VALIDADA_SERVIDOR (${actor} | UID: ${uidPrefix})`;
  } catch {
    return 'AUTORIZACAO_VALIDADA_SERVIDOR';
  }
}

/**
 * Valida a senha da supervisora exclusivamente no servidor (fail-closed).
 */
export async function validarSenhaSupervisora(password: string): Promise<boolean> {
  const cleanPass = String(password || '').trim();
  if (!cleanPass) return false;

  const session = getLocalSessionUser();
  if (!session?.token) return false;

  try {
    const res = await fetch('/api/auth/verify-supervisor-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.token}`,
      },
      body: JSON.stringify({ password: cleanPass }),
    });
    if (res.ok) {
      const data = (await res.json()) as { valid?: boolean };
      return Boolean(data.valid);
    }
  } catch (e) {
    console.warn('Erro ao verificar senha de supervisão no backend:', e);
  }

  return false;
}

/**
 * Valida acesso exclusivo à página /logs no servidor ou via RPC fail-closed.
 */
export async function validarSenhaLogsRestrito(
  password: string
): Promise<{ valid: boolean; email?: string; error?: string }> {
  const cleanPass = String(password || '').trim();
  if (!cleanPass) {
    return { valid: false, error: 'Digite a senha de acesso.' };
  }

  const session = getLocalSessionUser();

  if (IS_DEMO_MODE) {
    if (cleanPass === '123456' || cleanPass === 'austen2026') {
      return { valid: true, email: session?.email || 'supervisor@austen.demo' };
    }
    return { valid: false, error: 'Senha incorreta. Para demonstração use: 123456.' };
  }

  // 1. Validação via RPC SECURITY DEFINER no PostgreSQL (quando Supabase real configurado)
  try {
    if (!IS_DEMO_MODE && typeof supabase.rpc === 'function') {
      const { data, error } = await supabase.rpc('verificar_senha_logs', { p_senha: cleanPass });
      const rpcRes = data as RpcLogsCheckResult | null;
      if (!error && rpcRes?.autorizado === true) {
        return { valid: true, email: rpcRes.email };
      }
    }
  } catch {
    // Segue para validação no backend Express
  }

  // 2. Validação autenticada no backend Express
  if (!session?.token) {
    return { valid: false, error: 'Sessão autenticada obrigatória para acessar logs.' };
  }

  try {
    const res = await fetch('/api/auth/verify-logs-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.token}`,
      },
      body: JSON.stringify({ password: cleanPass }),
    });
    const result = (await res.json().catch(() => ({}))) as { valid?: boolean; email?: string; error?: string };
    if (res.ok && result.valid) {
      return { valid: true, email: result.email || session.email };
    }
    return { valid: false, error: result.error || 'Senha incorreta ou sem permissão.' };
  } catch (err) {
    console.warn('[Austen Auth] Falha ao validar senha de logs via Express:', err);
    return { valid: false, error: 'Erro ao comunicar com o servidor de autenticação.' };
  }
}

import type { LogEditRow, LogsAuditFilters, ParsedProvaSenha } from '../types/audit';

export const AUDIT_FIELD_LABELS: Record<string, string> = {
  operacao_nome: 'Processo / Operação',
  operadora_nome: 'Operadora',
  producao_conforme: 'Produção Conforme (Peças)',
  refugo: 'Refugo',
  retrabalho_proprio: 'Retrabalho Próprio',
  retrabalho_terceiro: 'Retrabalho Terceiro',
  num_maquina: 'Nº Máquina',
  tipo_maquina: 'Tipo de Máquina',
  lote: 'Lote',
  lado: 'Série',
  observacao: 'Observação',
  horario_inicio: 'Horário Início',
  horario_termino: 'Horário Término',
  data_producao: 'Data de Produção',
  status: 'Status',
  aprovado: 'Aprovado',
};

export function formatAuditDateBR(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const clean = String(dateStr).slice(0, 10);
  const parts = clean.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

export function formatAuditFieldValue(field: string, val: unknown): string {
  if (val === null || val === undefined || val === '') return '—';
  if (typeof val === 'boolean') return val ? 'Sim' : 'Não';
  if ((field === 'horario_inicio' || field === 'horario_termino') && typeof val === 'string') {
    if (val.includes('T')) {
      try {
        const d = new Date(val);
        if (!Number.isNaN(d.getTime())) {
          return d.toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          });
        }
      } catch {
        return val;
      }
    }
  }
  if (typeof val === 'object') {
    try {
      return JSON.stringify(val);
    } catch {
      return String(val);
    }
  }
  return String(val);
}

export function parseProvaSenha(raw?: string | null): ParsedProvaSenha {
  if (!raw) {
    return { hashOnly: 'SENHA_VALIDADA', loginTime: null };
  }
  const str = String(raw).trim();

  let loginTime: string | null = null;
  const parenMatch = str.match(/\((\d{2}\/\d{2}\/\d{4})[,\s]+(\d{2}:\d{2}:\d{2})\)/);
  if (parenMatch) {
    loginTime = `${parenMatch[1]} às ${parenMatch[2]}`;
  } else {
    const emMatch = str.match(/em\s+(\d{2}\/\d{2}\/\d{4})[,\s]+(\d{2}:\d{2}:\d{2})/);
    if (emMatch) {
      loginTime = `${emMatch[1]} às ${emMatch[2]}`;
    }
  }

  const hashParts: string[] = [];
  const bcryptMatch = str.match(/(\$2[abxy]\$\d+\$[A-Za-z0-9./…]+)/);
  if (bcryptMatch) {
    hashParts.push(bcryptMatch[1]);
  }
  const shaMatch = str.match(/SHA256:\s*([A-Za-z0-9._-]+)/i);
  if (shaMatch) {
    hashParts.push(`SHA256:${shaMatch[1]}`);
  }
  const jwtMatch = str.match(/Token JWT:\s*([A-Za-z0-9._-]+)/i);
  if (jwtMatch) {
    hashParts.push(`JWT:${jwtMatch[1]}`);
  }

  if (hashParts.length > 0) {
    return {
      hashOnly: hashParts.join('  •  '),
      loginTime,
    };
  }

  return { hashOnly: str, loginTime };
}

export function isAuthorizedAuditRow(row: LogEditRow): boolean {
  const login = String(row.usuario_login || '').toLowerCase().trim();
  const p = String(row.prova_senha || '');
  const isAuthorizedSupervisor = login === 'supervisor@austen.local' || login.includes('supervisor') || login.includes('admin') || login.includes('auditor');
  const hasPwdProof =
    p.includes('Senha Validada') ||
    p.includes('Sessão Autenticada por Senha') ||
    p.includes('Senha Digitada Confirmada') ||
    p.includes('Token JWT');
  return isAuthorizedSupervisor && hasPwdProof;
}

export function getRowOperadora(row: LogEditRow): string {
  return String(
    row.operadora_nome || row.como_ficou?.operadora_nome || row.como_era?.operadora_nome || ''
  ).trim();
}

export function getRowOperacao(row: LogEditRow): string {
  return String(
    row.operacao_nome || row.como_ficou?.operacao_nome || row.como_era?.operacao_nome || ''
  ).trim();
}

export function getRowApontadora(row: LogEditRow): string {
  return String(
    row.apontadora_nome || row.como_ficou?.apontadora_nome || row.como_era?.apontadora_nome || ''
  ).trim();
}

export function filterAndSortAuditLogs(logs: LogEditRow[], filters: LogsAuditFilters): LogEditRow[] {
  const {
    filterDate,
    filterHora,
    filterLogin,
    filterOperacao,
    filterOperadora,
    filterApontadora,
  } = filters;

  const list = logs.filter((row) => {
    if (filterDate !== 'TODAS') {
      const rowData = String(row.data || '').slice(0, 10);
      if (rowData !== filterDate) return false;
    }

    if (filterHora !== 'TODAS') {
      const rowHora = String(row.hora || '').trim();
      if (rowHora !== filterHora) return false;
    }

    if (filterLogin !== 'TODOS') {
      const rowLogin = String(row.usuario_login || '').trim();
      if (rowLogin !== filterLogin) return false;
    }

    if (filterOperacao !== 'TODAS') {
      const rowOp = getRowOperacao(row);
      const oldOp = String(row.como_era?.operacao_nome || '').trim();
      const newOp = String(row.como_ficou?.operacao_nome || '').trim();
      if (rowOp !== filterOperacao && oldOp !== filterOperacao && newOp !== filterOperacao) {
        return false;
      }
    }

    if (filterOperadora !== 'TODAS') {
      const rowOpd = getRowOperadora(row);
      if (rowOpd !== filterOperadora) return false;
    }

    if (filterApontadora !== 'TODAS') {
      const rowApt = getRowApontadora(row);
      if (rowApt !== filterApontadora) return false;
    }

    return true;
  });

  list.sort((a, b) => {
    const dA = String(a.data || '').slice(0, 10);
    const dB = String(b.data || '').slice(0, 10);
    if (dA !== dB) {
      return dB.localeCompare(dA);
    }
    const hA = String(a.hora || '');
    const hB = String(b.hora || '');
    if (hA !== hB) {
      return hB.localeCompare(hA);
    }
    const cA = String(a.created_at || '');
    const cB = String(b.created_at || '');
    return cB.localeCompare(cA);
  });

  return list;
}

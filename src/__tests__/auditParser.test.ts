import { describe, expect, it } from 'vitest';
import {
  filterAndSortAuditLogs,
  isAuthorizedAuditRow,
  parseProvaSenha,
} from '../domain/auditParser';
import type { LogEditRow } from '../types/audit';

const baseRow = (overrides: Partial<LogEditRow>): LogEditRow => ({
  id: '1',
  data: '2026-10-15',
  hora: '09:00:00',
  usuario_login: 'supervisor@austen.local',
  prova_senha: 'Senha Validada ($2b$10$abc…)',
  como_era: {},
  como_ficou: {},
  ...overrides,
});

describe('auditParser', () => {
  it('authorizes strictly supervisor@austen.local with valid password proof', () => {
    const validRow = baseRow({
      id: '1',
      prova_senha: 'Senha Validada ($2b$10$abc...) em 15/10/2026, 14:20:00',
    });
    const wrongUser = baseRow({
      id: '2',
      usuario_login: 'outro@austen.local',
    });
    const missingProof = baseRow({
      id: '3',
      prova_senha: 'Sem autenticacao',
    });

    expect(isAuthorizedAuditRow(validRow)).toBe(true);
    expect(isAuthorizedAuditRow(wrongUser)).toBe(false);
    expect(isAuthorizedAuditRow(missingProof)).toBe(false);
  });

  it('extracts bcrypt, SHA256, JWT tokens and login timestamps in parseProvaSenha', () => {
    const parsedA = parseProvaSenha(
      'Senha Validada ($2b$12$xyz987…) • SHA256: abcd1234 • Token JWT: eyJabc.def (15/10/2026, 09:10:11)'
    );
    expect(parsedA.loginTime).toBe('15/10/2026 às 09:10:11');
    expect(parsedA.hashOnly).toContain('$2b$12$xyz987…');
    expect(parsedA.hashOnly).toContain('SHA256:abcd1234');
    expect(parsedA.hashOnly).toContain('JWT:eyJabc.def');

    const parsedB = parseProvaSenha('Sessão Autenticada por Senha em 16/10/2026, 08:00:05');
    expect(parsedB.loginTime).toBe('16/10/2026 às 08:00:05');
    expect(parseProvaSenha(null)).toEqual({ hashOnly: 'SENHA_VALIDADA', loginTime: null });
  });

  it('filters audit rows by date, hour, operator and sorts newest first', () => {
    const rows: LogEditRow[] = [
      baseRow({
        id: '1',
        data: '2026-10-15',
        hora: '09:00:00',
        created_at: '2026-10-15T09:00:00',
        operadora_nome: 'PATRÍCIA VIANA',
        operacao_nome: 'CNC',
        apontadora_nome: 'SIMONE BARRETO',
      }),
      baseRow({
        id: '2',
        data: '2026-10-15',
        hora: '14:30:00',
        created_at: '2026-10-15T14:30:00',
        operadora_nome: 'RICARDO NOGUEIRA',
        operacao_nome: 'Prensa',
        apontadora_nome: 'SIMONE BARRETO',
      }),
    ];

    const filtered = filterAndSortAuditLogs(rows, {
      filterDate: '2026-10-15',
      filterHora: '14:30:00',
      filterLogin: 'TODOS',
      filterOperacao: 'TODAS',
      filterOperadora: 'TODAS',
      filterApontadora: 'TODAS',
    });
    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe('2');

    const allSorted = filterAndSortAuditLogs(rows, {
      filterDate: 'TODAS',
      filterHora: 'TODAS',
      filterLogin: 'TODOS',
      filterOperacao: 'TODAS',
      filterOperadora: 'TODAS',
      filterApontadora: 'TODAS',
    });
    expect(allSorted.map((r) => r.id)).toEqual(['2', '1']);
  });
});

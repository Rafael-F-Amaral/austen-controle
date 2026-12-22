import { Database, Eye, EyeOff, KeyRound, RefreshCw } from 'lucide-react';
import {
  AUDIT_FIELD_LABELS,
  formatAuditDateBR,
  formatAuditFieldValue,
  getRowApontadora,
  getRowOperadora,
  parseProvaSenha,
} from '../../domain/auditParser';
import type { LogEditRow } from '../../types/audit';

interface LogsAuditTableProps {
  loadingLogs: boolean;
  logsCount: number;
  filteredLogs: LogEditRow[];
  revealedHashIds: Record<string, boolean>;
  revealAllHashes: boolean;
  onToggleRevealAll: () => void;
  onToggleRevealHash: (id: string) => void;
}

export function LogsAuditTable({
  loadingLogs,
  logsCount,
  filteredLogs,
  revealedHashIds,
  revealAllHashes,
  onToggleRevealAll,
  onToggleRevealHash,
}: LogsAuditTableProps) {
  if (loadingLogs && logsCount === 0) {
    return (
      <div className="bg-[#EAE7DF] border border-[#D6D1C6] rounded-2xl p-12 text-center">
        <RefreshCw className="w-7 h-7 text-amber-400 animate-spin mx-auto mb-3" />
        <p className="text-sm text-[#334155] font-medium">Carregando registros...</p>
      </div>
    );
  }

  if (filteredLogs.length === 0) {
    return (
      <div className="bg-[#EAE7DF] border border-[#D6D1C6] rounded-2xl p-12 text-center">
        <Database className="w-8 h-8 text-zinc-600 mx-auto mb-3" />
        <p className="text-sm text-[#334155] font-semibold">
          Nenhum registro de alteração encontrado para os filtros selecionados.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#EAE7DF] border border-[#C2BCB0] rounded-xl overflow-hidden shadow-sm font-mono text-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-center border-collapse table-fixed">
          <thead>
            <tr className="bg-[#F7F5F0] border-b-2 border-zinc-600 text-[11px] uppercase tracking-wider text-[#1E293B] select-none">
              <th className="py-3 px-3 border-r border-[#C2BCB0] w-[175px] whitespace-nowrap text-center">
                Data / Hora
              </th>
              <th className="py-3 px-3 border-r border-[#C2BCB0] w-[145px] whitespace-nowrap text-center">
                Operadora
              </th>
              <th className="py-3 px-3 border-r border-[#C2BCB0] w-[135px] whitespace-nowrap text-center">
                Apontado por
              </th>
              <th className="py-3 px-3 border-r border-[#C2BCB0] text-center">
                Como Era ↓ O Que Foi Mudado
              </th>
              <th className="py-3 px-3 border-r border-[#C2BCB0] w-[265px] whitespace-nowrap text-center">
                Supervisor (Login)
              </th>
              <th className="py-3 px-3 w-[290px] whitespace-nowrap text-center">
                <div className="flex items-center justify-center gap-2">
                  <span>Prova de Senha</span>
                  <button
                    type="button"
                    onClick={onToggleRevealAll}
                    className="p-1 rounded hover:bg-[#E5E1D8] text-[#64748B] hover:text-emerald-300 transition-colors cursor-pointer"
                    title={revealAllHashes ? 'Ocultar todos os hashes' : 'Revelar todos os hashes'}
                  >
                    {revealAllHashes ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.map((row, rowIndex) => {
              const alteracoes = Array.isArray(row.campos_alterados) ? row.campos_alterados : [];
              const isRevealed = revealAllHashes || Boolean(revealedHashIds[row.id]);
              const parsedProva = parseProvaSenha(row.prova_senha);
              const rowOperadora = getRowOperadora(row);
              const rowApontadora = getRowApontadora(row);

              return (
                <tr
                  key={row.id}
                  className={`${
                    rowIndex % 2 === 0 ? 'bg-[#EAE7DF]' : 'bg-[#F7F5F0]'
                  } border-b-2 border-[#C2BCB0] hover:bg-amber-500/5 transition-colors`}
                >
                  <td className="py-3 px-3 border-r border-[#C2BCB0] whitespace-nowrap align-middle text-center">
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-amber-300 font-bold">{formatAuditDateBR(row.data)}</span>
                      <span className="text-sky-300 font-semibold">{row.hora || '—'}</span>
                    </div>
                  </td>

                  <td className="py-3 px-3 border-r border-[#C2BCB0] whitespace-nowrap align-middle text-center text-[#182026] font-bold truncate">
                    {rowOperadora || '—'}
                  </td>

                  <td
                    className="py-3 px-3 border-r border-[#C2BCB0] whitespace-nowrap align-middle text-center text-emerald-300 font-semibold truncate"
                    title={rowApontadora}
                  >
                    {rowApontadora || '—'}
                  </td>

                  <td className="py-3 px-3 border-r border-[#C2BCB0] align-middle text-center">
                    {alteracoes.length > 0 ? (
                      <div className="flex flex-col items-center justify-center space-y-2.5">
                        {alteracoes.map((item, idx) => {
                          const label = item.label || AUDIT_FIELD_LABELS[item.campo] || item.campo;
                          const valAntigo = formatAuditFieldValue(item.campo, item.como_era);
                          const valNovo = formatAuditFieldValue(item.campo, item.como_ficou);
                          return (
                            <div key={idx} className="flex flex-col items-center justify-center gap-1 text-xs">
                              <span className="text-[#64748B] font-semibold text-center">{label}:</span>
                              <div className="inline-flex flex-col items-center justify-center gap-0.5">
                                <span className="text-rose-300 bg-rose-950/60 border border-rose-500/30 px-2.5 py-0.5 rounded text-center">
                                  {valAntigo}
                                </span>
                                <span className="text-amber-400 font-black leading-none text-sm select-none">↓</span>
                                <span className="text-emerald-300 font-bold bg-emerald-950/60 border border-emerald-500/40 px-2.5 py-0.5 rounded text-center">
                                  {valNovo}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="inline-flex flex-col items-center justify-center gap-0.5 text-xs">
                        <span className="text-rose-300 bg-rose-950/60 border border-rose-500/30 px-2.5 py-0.5 rounded text-center">
                          {row.como_era?.resumo || '—'}
                        </span>
                        <span className="text-amber-400 font-black leading-none text-sm select-none">↓</span>
                        <span className="text-emerald-300 font-bold bg-emerald-950/60 border border-emerald-500/40 px-2.5 py-0.5 rounded text-center">
                          {row.como_ficou?.resumo || '—'}
                        </span>
                      </div>
                    )}
                  </td>

                  <td
                    className="py-3 px-3 border-r border-[#C2BCB0] whitespace-nowrap align-middle text-center text-[#1E293B] truncate"
                    title={row.usuario_login}
                  >
                    {row.usuario_login || '—'}
                  </td>

                  <td className="py-3 px-3 align-middle text-center w-[290px] max-w-[290px]">
                    <div className="flex flex-col items-center gap-1 w-full overflow-hidden">
                      <div className="flex items-center justify-between gap-1.5 text-[11px] text-emerald-300 bg-emerald-950/40 border border-emerald-500/30 px-2.5 py-1 rounded font-semibold w-full overflow-hidden">
                        <KeyRound size={12} className="shrink-0 text-emerald-400" />
                        {isRevealed ? (
                          <div
                            className="flex-1 min-w-0 overflow-x-auto whitespace-nowrap py-0.5 text-emerald-200 font-mono select-all text-left"
                            style={{ scrollbarWidth: 'thin' }}
                          >
                            {parsedProva.hashOnly}
                          </div>
                        ) : (
                          <span className="flex-1 min-w-0 truncate text-center">
                            Senha Validada ••••••••
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => onToggleRevealHash(row.id)}
                          className="shrink-0 p-0.5 rounded hover:bg-emerald-900/60 text-emerald-300 hover:text-[#182026] transition-colors cursor-pointer"
                          title={isRevealed ? 'Ocultar Hash de Senha' : 'Revelar Hash de Senha'}
                        >
                          {isRevealed ? <EyeOff size={13} /> : <Eye size={13} />}
                        </button>
                      </div>
                      {isRevealed && parsedProva.loginTime && (
                        <div className="flex items-center justify-center gap-2 px-2 py-0.5 rounded bg-[#F7F5F0] border border-[#C2BCB0] text-[10px] whitespace-nowrap w-full">
                          <span className="text-[#64748B] font-semibold uppercase tracking-wider">Login:</span>
                          <span className="text-amber-300 font-bold">{parsedProva.loginTime}</span>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

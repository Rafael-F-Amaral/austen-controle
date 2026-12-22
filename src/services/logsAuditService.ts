import { supabase } from '../lib/supabase';
import { isAuthorizedAuditRow } from '../domain/auditParser';
import type { LogEditRow } from '../types/audit';

export async function fetchAuthorizedAuditLogs(): Promise<LogEditRow[]> {
  const { data, error } = await supabase
    .from('austen_trilha_edicoes')
    .select('*')
    .order('data', { ascending: false })
    .order('hora', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(1000);

  if (error) {
    throw error;
  }

  const rawRows = Array.isArray(data) ? (data as LogEditRow[]) : [];
  return rawRows.filter(isAuthorizedAuditRow);
}

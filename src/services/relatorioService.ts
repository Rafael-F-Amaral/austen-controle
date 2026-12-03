import { supabase } from '../lib/supabase';
import {
  APPROVED_DATES_MIN_ISO,
  extractApprovedDatesFromRows,
  filterRowsByPeriod,
  groupRowsIntoColaboradoras,
} from '../domain/boletimRules';
import type { RawRegistroProducao } from '../types/supervisao';
import type { ColaboradoraRelatorio, PeriodoFiltro } from '../types/relatorio';

export async function fetchBoletimApprovedDates(): Promise<string[]> {
  const { data } = await supabase
    .from('apontamentos_producao')
    .select('data, aprovado_analise')
    .eq('aprovado_analise', true)
    .gte('data', APPROVED_DATES_MIN_ISO)
    .order('data', { ascending: false })
    .limit(3000);

  if (!data || data.length === 0) return [];
  return extractApprovedDatesFromRows(data as Array<{ data?: unknown; aprovado_analise?: unknown }>);
}

export async function fetchBoletimReportData(params: {
  reportDate: string;
  filterPeriodoType: PeriodoFiltro;
  selectedModoAprovacao: string;
  supervisorName: string;
}): Promise<ColaboradoraRelatorio[]> {
  const { reportDate, filterPeriodoType, selectedModoAprovacao, supervisorName } = params;

  let prodQuery = supabase.from('apontamentos_producao').select('*');

  if (selectedModoAprovacao !== 'TEMPO_REAL') {
    prodQuery = prodQuery.eq('aprovado_analise', true);
  }

  if (filterPeriodoType === 'DATA' && reportDate) {
    prodQuery = prodQuery.eq('data', reportDate);
  } else if (filterPeriodoType === 'SEMANA' && reportDate) {
    const baseDate = new Date(reportDate + 'T12:00:00');
    const minD = new Date(baseDate.getTime() - 7 * 24 * 3600 * 1000).toISOString().slice(0, 10);
    const maxD = new Date(baseDate.getTime() + 7 * 24 * 3600 * 1000).toISOString().slice(0, 10);
    prodQuery = prodQuery.gte('data', minD).lte('data', maxD);
  } else if (filterPeriodoType === 'MES' && reportDate) {
    const ym = reportDate.slice(0, 7);
    prodQuery = prodQuery.gte('data', `${ym}-01`).lte('data', `${ym}-31`);
  } else {
    prodQuery = prodQuery.limit(1000);
  }

  const prodRes = await prodQuery.order('created_at', { ascending: false });
  const rows = (prodRes.data || []) as RawRegistroProducao[];
  const filteredRows = filterRowsByPeriod(rows, filterPeriodoType, reportDate);
  return groupRowsIntoColaboradoras(filteredRows, supervisorName);
}

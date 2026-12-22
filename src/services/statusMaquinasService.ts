import { supabase } from '../lib/supabase';
import { getOperacaoInfo } from '../lib/operacoesCanonicas';
import type { CronogramaPausaRow } from '../domain/statusMaquinasRules';
import type { RawMachineRow, RawSessaoTrabalho } from '../types/supervisao';

export async function fetchStatusMaquinasData(): Promise<{
  mergedMachines: RawMachineRow[];
  cronogramaPausas: CronogramaPausaRow[] | null;
}> {
  const todayIso = new Date().toISOString().split('T')[0];
  const [resMaqResult, resCfgResult, resSessResult, resPausasResult] = await Promise.allSettled([
    supabase.from('austen_vw_status_estacoes').select('*'),
    supabase.from('maquinas').select('*'),
    supabase.from('austen_sessoes_estacao').select('*').eq('data', todayIso),
    supabase.from('austen_grade_pausas').select('*'),
  ]);

  const maqData: RawMachineRow[] =
    resMaqResult.status === 'fulfilled' && resMaqResult.value?.data
      ? ([...resMaqResult.value.data] as RawMachineRow[])
      : [];

  const configMaqs: RawMachineRow[] =
    resCfgResult.status === 'fulfilled' && resCfgResult.value?.data && resCfgResult.value.data.length > 0
      ? (resCfgResult.value.data as RawMachineRow[])
      : [];

  const sessoesData: RawSessaoTrabalho[] =
    resSessResult.status === 'fulfilled' && resSessResult.value?.data
      ? (resSessResult.value.data as RawSessaoTrabalho[])
      : [];

  const cronogramaPausas =
    resPausasResult.status === 'fulfilled' && resPausasResult.value?.data
      ? (resPausasResult.value.data as CronogramaPausaRow[])
      : null;

  if (configMaqs.length > 0) {
    configMaqs.forEach((cfg) => {
      const cfgNum = String(
        cfg.num_maquina || cfg.numero_maquina || cfg.numero || cfg.maquina || cfg.nome_maquina || cfg.nome || cfg.id || ''
      ).trim();
      if (!cfgNum) return;
      const cfgNumClean = cfgNum.split('|')[0].trim().toLowerCase();

      const existing = maqData.find((m) => {
        const mNumClean = String(m.num_maquina || m.numero_maquina || m.numero || m.maquina || m.id || '')
          .split('|')[0]
          .trim()
          .toLowerCase();
        return mNumClean === cfgNumClean;
      });

      if (existing) {
        const cfgType = cfg.tipo_maquina || cfg.categoria_tipo_maquina || cfg.tipo || cfg.categoria;
        if (cfgType && cfgType.trim()) {
          existing.tipo_maquina = cfgType;
          existing.categoria_tipo_maquina = cfgType;
        }
      } else {
        let detectedType = cfg.categoria_tipo_maquina || cfg.tipo_maquina || cfg.tipo || cfg.categoria || '';
        if (!detectedType) {
          if (cfgNumClean.includes('cnc')) detectedType = 'CNC';
          else if (cfgNumClean.includes('prensa')) detectedType = 'Prensa';
          else if (cfgNumClean.includes('torqu')) detectedType = 'Torquímetro';
          else if (cfgNumClean.includes('solda') || cfgNumClean.includes('laser')) detectedType = 'Solda';
          else if (cfgNumClean.includes('hidr') || cfgNumClean.includes('teste')) detectedType = 'Teste';
          else detectedType = 'CNC';
        }

        maqData.push({
          num_maquina: cfg.num_maquina || cfg.numero_maquina || cfgNum,
          tipo_maquina: detectedType,
          categoria_tipo_maquina: detectedType,
          status_atual: 'OFFLINE',
          status: 'OFFLINE',
          operadora_atual: 'Sem Operadora',
          processo_atual: '-',
        });
      }
    });
  }

  const todayParts = todayIso.split('-');
  const todayBr = `${todayParts[2]}/${todayParts[1]}/${todayParts[0]}`;

  const mergedMachines = maqData.map((m) => {
    const rawSt = String(m.status_atual || m.status || '').toUpperCase();
    const num = String(
      String(m.num_maquina || m.numero_maquina || m.numero || m.maquina || m.id || '').split('|')[0]
    )
      .trim()
      .toLowerCase();
    const numDigits = num.replace(/\D/g, '');

    let sessao: RawSessaoTrabalho | undefined;
    if (sessoesData.length > 0) {
      sessao = sessoesData.find((s) => {
        const sNum = String(s.num_maquina || s.numero_maquina || s.id_maquina || s.maquina || '')
          .trim()
          .toLowerCase();
        if (!sNum) return false;

        const sDateRaw = String(s.data || s.data_registro || s.created_at || s.timestamp || '').trim();
        if (sDateRaw && !sDateRaw.includes(todayIso) && !sDateRaw.includes(todayBr)) {
          return false;
        }

        if (sNum === num) return true;
        const cleanS = sNum.replace(/^0+/, '');
        const cleanN = num.replace(/^0+/, '');
        if (cleanS === cleanN && cleanS !== '') return true;

        const sDigits = sNum.replace(/\D/g, '');
        if (numDigits && sDigits) {
          const intN = parseInt(numDigits, 10);
          const intS = parseInt(sDigits, 10);
          if (intN === intS) {
            const letN = num.replace(/[^a-z]/gi, '').replace(/^(mq|m|maq|maquina)/i, '');
            const letS = sNum.replace(/[^a-z]/gi, '').replace(/^(mq|m|maq|maquina)/i, '');
            if (letN === letS) return true;
          }
        }
        return false;
      });
    }

    const sessaoOp =
      sessao?.operadora_nome || sessao?.operadora_atual || sessao?.operadora || sessao?.nome_operadora;
    const sessaoProc =
      sessao?.processo_atual || sessao?.processo_nome || sessao?.processo || sessao?.operacao_nome || sessao?.operacao;
    const sessaoProd =
      sessao?.producao_total ||
      sessao?.producao_conforme ||
      sessao?.producao ||
      sessao?.quantidade ||
      sessao?.pecas_acumuladas;

    const rawOp = m.operadora_atual || m.operadora_nome || m.operadora;
    const finalOp =
      sessaoOp && sessaoOp !== '-' && sessaoOp.toLowerCase() !== 'sem operadora'
        ? sessaoOp
        : rawOp && rawOp !== '-' && rawOp.toLowerCase() !== 'sem operadora'
          ? rawOp
          : 'Sem Operadora';

    const rawProc = m.processo_atual || m.processo_nome || m.processo || m.operacao_atual || m.operacao_nome || m.operacao;
    const finalProc = sessaoProc && sessaoProc !== '-' ? sessaoProc : rawProc && rawProc !== '-' ? rawProc : '-';

    const catInfo = getOperacaoInfo(finalProc !== '-' ? finalProc : m.categoria_nome || m.categoria);
    const finalCatNome =
      catInfo && catInfo.categoria_nome !== 'DIVERSOS' ? catInfo.categoria_nome : m.categoria_nome || m.categoria || 'Diversos';

    const finalStatus = sessao ? sessao.status_atual || 'PRODUZINDO' : rawSt || 'OFFLINE';

    return {
      ...m,
      status_atual: finalStatus,
      status: finalStatus,
      operadora_atual: finalOp,
      operadora: finalOp,
      operadora_nome: finalOp,
      processo_atual: finalProc,
      processo: finalProc,
      operacao_atual: finalProc,
      operacao_nome: finalProc,
      categoria_nome: finalCatNome,
      categoria: finalCatNome,
      producao_total: sessaoProd !== undefined ? Number(sessaoProd) : Number(m.producao_total || 0),
      horario_inicio: sessao?.horario_inicio || sessao?.inicio_sessao || sessao?.data_inicio || m.horario_inicio || '-',
    };
  });

  return { mergedMachines, cronogramaPausas };
}

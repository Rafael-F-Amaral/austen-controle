import { describe, expect, it } from 'vitest';
import {
  applyApprovalMode,
  APPROVED_DATES_MIN_ISO,
  computeOperacoesChaveTotais,
  extractApprovedDatesFromRows,
  flattenReportProcessos,
} from '../domain/boletimRules';
import type { ColaboradoraRelatorio, ProcessoItem } from '../types/relatorio';

const makeProc = (overrides: Partial<ProcessoItem>): ProcessoItem => ({
  id: '1',
  operacao_nome: 'Calibração de Válvula',
  linha: 'Linha A',
  lote: '10',
  lado: 'Único',
  num_maquina: 'MQ-01',
  tipo_maquina: 'Teste',
  horario_inicio: '07:00',
  horario_termino: '16:00',
  producao_conforme: 100,
  retrabalho_proprio: 1,
  retrabalho_terceiro: 2,
  refugo: 0,
  aprovado_analise: true,
  is_aprovado: true,
  ...overrides,
});

describe('boletimRules', () => {
  it('enforces APPROVED_DATES_MIN_ISO (>= 2026-10-26) and aprovado_analise === true', () => {
    expect(APPROVED_DATES_MIN_ISO).toBe('2026-10-26');
    const dates = extractApprovedDatesFromRows([
      { data: '2026-10-25', aprovado_analise: true },
      { data: '2026-10-26', aprovado_analise: true },
      { data: '28/10/2026', aprovado_analise: 'true' },
      { data: '2026-10-29', aprovado_analise: false },
    ]);
    expect(dates).toEqual(['2026-10-28', '2026-10-26']);
  });

  it('filters strictly to approved processes when approval mode is not TEMPO_REAL', () => {
    const data: ColaboradoraRelatorio[] = [
      {
        nome: 'PATRÍCIA VIANA',
        status: 'PARCIAL',
        processos: [
          makeProc({ id: 'p1', producao_conforme: 80, aprovado_analise: true, is_aprovado: true }),
          makeProc({ id: 'p2', producao_conforme: 40, aprovado_analise: false, is_aprovado: false }),
        ],
        totalConforme: 120,
        totalRetrabalhoProprio: 2,
        totalRetrabalhoTerceiro: 4,
        totalRefugo: 0,
      },
    ];

    expect(applyApprovalMode(data, 'TEMPO_REAL')[0].totalConforme).toBe(120);
    const approved = applyApprovalMode(data, '2026-10-28');
    expect(approved).toHaveLength(1);
    expect(approved[0].totalConforme).toBe(80);
    expect(approved[0].status).toBe('HOMOLOGADO');
  });

  it('aggregates rows by operation in somado mode and preserves rows in apontamento mode', () => {
    const data: ColaboradoraRelatorio[] = [
      {
        nome: 'RICARDO NOGUEIRA',
        status: 'HOMOLOGADO',
        processos: [
          makeProc({ id: 'a1', operacao_nome: 'Calibração de Válvula', lote: 'L1', producao_conforme: 50 }),
          makeProc({ id: 'a2', operacao_nome: 'Calibração de Válvula', lote: 'L2', producao_conforme: 70 }),
        ],
        totalConforme: 120,
        totalRetrabalhoProprio: 2,
        totalRetrabalhoTerceiro: 4,
        totalRefugo: 0,
      },
    ];

    const apontamentos = flattenReportProcessos(data, 'apontamento', 'SUPERVISOR');
    expect(apontamentos).toHaveLength(2);

    const somado = flattenReportProcessos(data, 'somado', 'SUPERVISOR');
    expect(somado).toHaveLength(1);
    expect(somado[0].proc.producao_conforme).toBe(120);
    expect(somado[0].proc.lote).toBe('L1, L2');
  });

  it('matches all 8 monitored key operations accurately without cross-line leakage', () => {
    const colab: ColaboradoraRelatorio = {
      nome: 'SIMONE BARRETO',
      status: 'HOMOLOGADO',
      totalConforme: 800,
      totalRetrabalhoProprio: 0,
      totalRetrabalhoTerceiro: 0,
      totalRefugo: 0,
      processos: [
        makeProc({ operacao_nome: 'Calibração de Válvula', linha: 'Linha A', producao_conforme: 10 }),
        makeProc({ operacao_nome: 'Usinagem do Bloco', linha: 'Linha A', producao_conforme: 20 }),
        makeProc({ operacao_nome: 'Montagem do Atuador', linha: 'Linha B', producao_conforme: 30 }),
        makeProc({ operacao_nome: 'Cabeamento do Painel', linha: 'Linha B', producao_conforme: 40 }),
        makeProc({ operacao_nome: 'Teste de Vedação', linha: 'Linha A', producao_conforme: 50 }),
        makeProc({ operacao_nome: 'Torque do Conjunto', linha: 'Diversos', producao_conforme: 60 }),
        makeProc({ operacao_nome: 'Solda da Carcaça', linha: 'Linha A', producao_conforme: 70 }),
        makeProc({ operacao_nome: 'Embalagem ESD', linha: 'Diversos', producao_conforme: 80 }),
        // Negative check: should not match any key operation
        makeProc({ operacao_nome: 'Revisão Preventiva', linha: 'Diversos', producao_conforme: 999 }),
      ],
    };

    const resumos = computeOperacoesChaveTotais([colab]);
    expect(resumos.map((r) => [r.id, r.totalConforme])).toEqual([
      ['calibracao_valvula_proporcional', 10],
      ['usinagem_bloco_hidraulico', 20],
      ['montagem_atuador_linear', 30],
      ['cabeamento_painel_clp', 40],
      ['teste_estanqueidade', 50],
      ['torqueamento_servo', 60],
      ['solda_laser_carcaca', 70],
      ['acondicionamento_esd', 80],
    ]);
  });
});

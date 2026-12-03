import { describe, expect, it } from 'vitest';
import {
  buildProcessedCards,
  calcMachineConforme,
  calcProcessConforme,
  filterProcessCards,
  getLocalTodayStr,
} from '../domain/monitorMetrics';
import type { RawMachineRow, RawRegistroProducao, RawSessaoTrabalho } from '../types/supervisao';

describe('monitorMetrics', () => {
  it('keeps the two distinct Conforme formulas separated (machine vs consolidated process)', () => {
    // Machine formula deducts refugo + retraTerceiro
    expect(calcMachineConforme(100, 3, 2)).toBe(95);
    // Process formula deducts refugo + retraProprio
    expect(calcProcessConforme(100, 3, 7)).toBe(90);
    expect(calcProcessConforme(5, 4, 4)).toBe(0);
  });

  it('avoids TDZ crash when searchOperator filters cards containing offline machines', () => {
    const today = getLocalTodayStr();
    const sourceMachines: RawMachineRow[] = [
      {
        id: 'm1',
        num_maquina: 'MQ-01',
        status_atual: 'DESLIGADA',
        processo_atual: 'USINAGEM DE BLOCO HIDRÁULICO',
        operadora_atual: '-',
      },
    ];
    const dbSessoes: RawSessaoTrabalho[] = [
      {
        num_maquina: 'MQ-01',
        operacao_nome: 'USINAGEM DE BLOCO HIDRÁULICO',
        operadora_nome: 'MARIA SILVA',
        data: today,
        horario_inicio: '07:00',
      },
    ];
    const dbRegistros: RawRegistroProducao[] = [];

    const cards = buildProcessedCards({
      sourceMachines,
      dbRegistros,
      dbSessoes,
      historicoPPH: {},
      cronogramaPausas: [],
      selectedDate: today,
    });

    // Ensure offline machine inside card exercises the isOffline branch with searchOperator
    cards[0].machines[0].status_atual = 'DESLIGADA';

    expect(() =>
      filterProcessCards({
        processedCards: cards,
        searchProcess: '',
        searchOperator: 'MARIA',
        showOffline: true,
        dbRegistros,
        dbSessoes,
        selectedDate: today,
        filterStatus: 'TODAS',
      })
    ).not.toThrow();

    const matched = filterProcessCards({
      processedCards: cards,
      searchProcess: '',
      searchOperator: 'MARIA',
      showOffline: true,
      dbRegistros,
      dbSessoes,
      selectedDate: today,
      filterStatus: 'TODAS',
    });
    expect(matched).toHaveLength(1);
  });

  it('does not mutate input sourceMachines objects in place', () => {
    const today = getLocalTodayStr();
    const originalMachine: RawMachineRow = {
      id: 'm-immut',
      num_maquina: 'MQ-07',
      status_atual: 'PRODUZINDO',
      processo_atual: 'USINAGEM DE BLOCO HIDRÁULICO',
      operadora_atual: 'RICARDO NOGUEIRA',
      producao_total: 10,
    };
    const snapshot = JSON.stringify(originalMachine);

    buildProcessedCards({
      sourceMachines: [originalMachine],
      dbRegistros: [
        {
          num_maquina: 'MQ-07',
          operacao_nome: 'USINAGEM DE BLOCO HIDRÁULICO',
          operadora_nome: 'RICARDO NOGUEIRA',
          quantidade: 50,
          refugo: 2,
          retrabalho_proprio: 1,
          retrabalho_terceiro: 0,
          data: today,
        },
      ],
      dbSessoes: [],
      historicoPPH: {},
      cronogramaPausas: [],
      selectedDate: today,
    });

    expect(JSON.stringify(originalMachine)).toBe(snapshot);
  });
});

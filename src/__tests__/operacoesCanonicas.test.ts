import { describe, expect, it } from 'vitest';
import {
  anonymizeCategoryName,
  anonymizeOperatorName,
  anonymizeProcessName,
  getOperacaoInfo,
} from '../lib/operacoesCanonicas';

describe('operacoesCanonicas', () => {
  it('isolates Linha A vs Linha B categories and boletim groups strictly', () => {
    const linhaAValvula = getOperacaoInfo('Calibração de Válvula');
    expect(linhaAValvula.isSolaris).toBe(false);
    expect(linhaAValvula.linha_grupo).toBe('Linha A');
    expect(linhaAValvula.categoria_boletim).toBe('Válvulas Proporcionais');

    const linhaBPainel = getOperacaoInfo('Cabeamento do Painel');
    expect(linhaBPainel.isSolaris).toBe(true);
    expect(linhaBPainel.linha_grupo).toBe('Linha B');
    expect(linhaBPainel.categoria_boletim).toBe('Painéis de Controle');
  });

  it('preserves heuristic fallbacks across electromechanical categories', () => {
    const transdutor = getOperacaoInfo('Calibração óptica de sensor');
    expect(transdutor.nome).toBe('Calibração óptica de sensor');
    expect(transdutor.categoria_nome).toBe('Calibração Metrológica');
    expect(transdutor.linha_grupo).toBe('Diversos');

    const barramento = getOperacaoInfo('Crimpagem de barramento');
    expect(barramento.nome).toBe('Crimpagem de barramento');
    expect(barramento.categoria_nome).toBe('Barramentos Elétricos');

    const servo = getOperacaoInfo('Torque de conjunto servo');
    expect(servo.nome).toBe('Torque de conjunto servo');
    expect(servo.categoria_nome).toBe('Conjuntos Servo');

    const atuador = getOperacaoInfo('Alinhamento de atuador linear');
    expect(atuador.nome).toBe('Alinhamento de atuador linear');
    expect(atuador.categoria_nome).toBe('Atuadores Lineares');
    expect(atuador.isSolaris).toBe(true);

    const esd = getOperacaoInfo('Embalagem ESD');
    expect(esd.categoria_nome).toBe('Acondicionamento ESD');
    expect(esd.nome).toBe(anonymizeProcessName('Embalagem ESD'));
  });

  it('falls back safely when operation name is empty', () => {
    const empty = getOperacaoInfo('');
    expect(empty.nome).toBe('-');
    expect(empty.linha_grupo).toBe('Diversos');
  });

  it('keeps privacy anonymization deterministic across calls', () => {
    expect(anonymizeCategoryName('Válvulas Proporcionais')).toBe('Válvulas Proporcionais');
    expect(anonymizeOperatorName('Ricardo Nogueira')).toBe('RICARDO NOGUEIRA');
    expect(anonymizeOperatorName('Operador Teste')).toBe(anonymizeOperatorName('Operador Teste'));
    expect(anonymizeOperatorName('-')).toBe('Não atribuído');
  });
});

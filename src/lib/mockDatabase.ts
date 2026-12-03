import { getLocalTodayStr, MOCK_OPERATIONS_SCHEDULE } from '../domain/monitorMetrics';

export type MockRow = Record<string, unknown>;

const STORAGE_KEY = 'austen_supervisao_mock_db_v2';

function offsetDateIso(daysOffset: number): string {
  const base = new Date();
  base.setDate(base.getDate() + daysOffset);
  const y = base.getFullYear();
  const m = String(base.getMonth() + 1).padStart(2, '0');
  const d = String(base.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildInitialDatabase(): Record<string, MockRow[]> {
  const today = getLocalTodayStr();
  const yesterday = offsetDateIso(-1);
  const twoDaysAgo = offsetDateIso(-2);
  const threeDaysAgo = offsetDateIso(-3);
  const nowIso = new Date().toISOString();

  const maquinas: MockRow[] = MOCK_OPERATIONS_SCHEDULE.map((item) => {
    const num = `MQ-${String(item.maq).padStart(2, '0')}`;
    return {
      id: `maq-${item.maq}`,
      num_maquina: num,
      numero_maquina: num,
      numero: num,
      tipo_maquina: item.tipo,
      categoria_tipo_maquina: item.tipo,
      status_atual: item.st,
      status: item.st,
      operadora_atual: item.op,
      operadora_nome: item.op,
      processo_atual: item.proc,
      operacao_atual: item.proc,
      categoria_nome: item.cat,
      categoria: item.cat,
      producao_total: item.prod,
      pecas_acumuladas: item.prod,
      horario_inicio: item.ini,
      ultima_atualizacao: nowIso,
    };
  });

  const sessoes_trabalho: MockRow[] = MOCK_OPERATIONS_SCHEDULE.filter((item) => item.st !== 'MANUTENCAO').map(
    (item) => {
      const num = `MQ-${String(item.maq).padStart(2, '0')}`;
      const shortCode = String(100000 + item.maq * 137).slice(0, 6);
      return {
        id: `sess-${today}-${item.maq}`,
        num_maquina: num,
        codigo_manual_curto: shortCode,
        operadora_nome: item.op,
        operadora_atual: item.op,
        operacao_nome: item.proc,
        processo_atual: item.proc,
        categoria_nome: item.cat,
        tipo_maquina: item.tipo,
        lote: `LT-${2040 + item.maq}`,
        lado: item.maq % 2 === 0 ? 'Único' : 'Direito',
        horario_inicio: item.ini,
        data: today,
        status_atual: item.st,
        producao_total: item.prod,
        created_at: `${today}T${item.ini}`,
      };
    }
  );

  const apontamentos_producao: MockRow[] = [];

  // Hoje: registros variados (aprovados e pendentes) para Monitor, Apontamentos, Aprovação e Boletim
  MOCK_OPERATIONS_SCHEDULE.forEach((item, idx) => {
    const num = `MQ-${String(item.maq).padStart(2, '0')}`;
    const isApproved = idx % 3 !== 0;
    const status = isApproved ? 'aprovado' : 'pendente';
    apontamentos_producao.push({
      id: `ap-${today}-${item.maq}`,
      data: today,
      data_registro: today,
      num_maquina: num,
      maquina: num,
      operadora_nome: item.op,
      operadora: item.op,
      operacao_nome: item.proc,
      processo: item.proc,
      categoria_nome: item.cat,
      tipo_maquina: item.tipo,
      lote: `LT-${2040 + item.maq}`,
      lado: item.maq % 2 === 0 ? 'Único' : 'Esquerdo',
      horario_inicio: item.ini,
      horario_termino: '11:45:00',
      producao_conforme: item.prod,
      quantidade: item.prod,
      refugo: item.refugo,
      retrabalho_proprio: item.retraP,
      retrabalho_terceiro: item.retraT,
      apontadora: idx % 2 === 0 ? 'Patrícia Viana' : 'Simone Barreto',
      aprovado_analise: isApproved,
      status,
      status_aprovacao: status,
      observacao: item.st === 'MANUTENCAO' ? 'Parada preventiva registrada pelo controle.' : '',
      created_at: `${today}T11:45:00.000Z`,
    });
  });

  // Dias anteriores: histórico aprovado para Boletim A4 (Semana / Mês) e gráficos
  [yesterday, twoDaysAgo, threeDaysAgo].forEach((dateIso, dIdx) => {
    MOCK_OPERATIONS_SCHEDULE.slice(0, 12).forEach((item, idx) => {
      const num = `MQ-${String(item.maq).padStart(2, '0')}`;
      const qty = Math.max(40, item.prod + ((idx + dIdx) % 5) * 8 - 12);
      apontamentos_producao.push({
        id: `ap-${dateIso}-${item.maq}`,
        data: dateIso,
        data_registro: dateIso,
        num_maquina: num,
        maquina: num,
        operadora_nome: item.op,
        operadora: item.op,
        operacao_nome: item.proc,
        processo: item.proc,
        categoria_nome: item.cat,
        tipo_maquina: item.tipo,
        lote: `LT-${2010 + dIdx * 10 + item.maq}`,
        lado: 'Único',
        horario_inicio: '07:00:00',
        horario_termino: '16:30:00',
        producao_conforme: qty,
        quantidade: qty,
        refugo: idx % 4 === 0 ? 1 : 0,
        retrabalho_proprio: idx % 5 === 0 ? 1 : 0,
        retrabalho_terceiro: 0,
        apontadora: idx % 2 === 0 ? 'Patrícia Viana' : 'Simone Barreto',
        aprovado_analise: true,
        status: 'aprovado',
        status_aprovacao: 'aprovado',
        observacao: '',
        created_at: `${dateIso}T16:35:00.000Z`,
      });
    });
  });

  const operacoes_canonicas: MockRow[] = Array.from(
    new Map(
      MOCK_OPERATIONS_SCHEDULE.map((item) => [
        item.proc,
        {
          id: `op-${item.maq}`,
          nome: item.proc,
          operacao_nome: item.proc,
          categoria: item.cat,
          categoria_nome: item.cat,
          tipo_maquina: item.tipo,
          linha: item.cat.includes('Atuadores') || item.cat.includes('Painéis') ? 'Linha B' : item.cat.includes('Servo') ? 'Diversos' : 'Linha A',
          ativo: true,
        },
      ])
    ).values()
  );

  const cronograma_pausas: MockRow[] = MOCK_OPERATIONS_SCHEDULE.map((item) => ({
    id: `pausa-${item.maq}`,
    operadora_nome: item.op,
    nome_operadora: item.op,
    pausa_manha_inicio: '09:00',
    pausa_manha_fim: '09:15',
    almoco_inicio: '12:00',
    almoco_fim: '13:00',
    pausa_tarde_inicio: '15:15',
    pausa_tarde_fim: '15:30',
  }));

  const analise_media_t30_processo: MockRow[] = MOCK_OPERATIONS_SCHEDULE.map((item) => ({
    operacao_nome: item.proc,
    total_producao: item.pph * 120,
    total_tempo: 120,
    media_pecas_hora: item.pph,
  }));

  const analise_media_t30_operadora_processo: MockRow[] = MOCK_OPERATIONS_SCHEDULE.map((item) => ({
    operadora_nome: item.op,
    operacao_nome: item.proc,
    total_producao: (item.pph + 1) * 40,
    total_tempo: 40,
    media_pecas_hora: item.pph + 1,
  }));

  const ocorrencias_producao: MockRow[] = [
    {
      id: 'oc-1',
      num_maquina: 'MQ-16',
      tipo_ocorrencia: 'manutencao',
      descricao: 'Calibração de transdutor de torque e lubrificação de guias lineares.',
      operadora_nome: 'PRISCILA ROCHA',
      operacao_nome: 'REVISÃO ELETROMECÂNICA PREVENTIVA',
      horario_inicio: '07:00:00',
      status: 'pendente',
      created_at: nowIso,
    },
    {
      id: 'oc-2',
      num_maquina: 'MQ-02',
      tipo_ocorrencia: 'abastecimento',
      descricao: 'Aguardando reposição de lote de solenoides proporcionais 24VDC.',
      operadora_nome: 'PATRÍCIA VIANA',
      operacao_nome: 'USINAGEM DE BLOCO HIDRÁULICO',
      horario_inicio: '09:10:00',
      status: 'em_atendimento',
      created_at: nowIso,
    },
  ];

  const sistema_configuracoes: MockRow[] = [
    {
      chave: 'senha_supervisor_padrao',
      nome_responsavel: 'Supervisor Turno A (Demo)',
      valor_hash: 'ef797c8118f02dfb649607dd5d3f8c7623048c9c063d532cc95c5ed7a898a64f',
      updated_at: nowIso,
    },
    {
      chave: 'senha_auditoria_qualidade',
      nome_responsavel: 'Coordenação Industrial',
      valor_hash: '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92',
      updated_at: yesterday + 'T18:00:00.000Z',
    },
  ];

  const log_edit: MockRow[] = [
    {
      id: 'log-01',
      data: today,
      hora: '08:15:22',
      usuario: 'admin@austen.local',
      acao: 'APROVACAO_LOTE',
      tabela: 'apontamentos_producao',
      registro_id: `ap-${today}-1`,
      detalhes: 'Lote LT-2041 aprovado na conferência de turno (142 peças conformes).',
      created_at: `${today}T08:15:22.000Z`,
    },
    {
      id: 'log-02',
      data: today,
      hora: '09:42:10',
      usuario: 'auditor@austen.local',
      acao: 'AJUSTE_REFUGO',
      tabela: 'apontamentos_producao',
      registro_id: `ap-${today}-4`,
      detalhes: 'Revisão de apontamento MQ-04: refugo ajustado para 2 unidades.',
      created_at: `${today}T09:42:10.000Z`,
    },
    {
      id: 'log-03',
      data: yesterday,
      hora: '17:05:44',
      usuario: 'admin@austen.local',
      acao: 'FECHAMENTO_BOLETIM',
      tabela: 'apontamentos_producao',
      registro_id: `bol-${yesterday}`,
      detalhes: 'Boletim diário consolidado e exportado para arquivo técnico.',
      created_at: `${yesterday}T17:05:44.000Z`,
    },
  ];

  const presenca_apontamento: MockRow[] = [
    {
      user_key: 'turno1@austen.demo',
      apontadora_nome: 'Patrícia Viana',
      email: 'turno1@austen.demo',
      ultimo_sinal: nowIso,
      status: 'online',
    },
    {
      user_key: 'montagem.a@austen.demo',
      apontadora_nome: 'Simone Barreto',
      email: 'montagem.a@austen.demo',
      ultimo_sinal: new Date(Date.now() - 45_000).toISOString(),
      status: 'online',
    },
    {
      user_key: 'qualidade@austen.demo',
      apontadora_nome: 'Tatiane Moura',
      email: 'qualidade@austen.demo',
      ultimo_sinal: new Date(Date.now() - 900_000).toISOString(),
      status: 'ausente',
    },
  ];

  const mensagens_apontamento: MockRow[] = [
    {
      id: 'msg-1',
      remetente: 'Controle Industrial',
      destinatario: 'TODAS',
      mensagem: 'Priorizar lotes da Linha B no turno da manhã.',
      created_at: new Date(Date.now() - 3_600_000).toISOString(),
    },
    {
      id: 'msg-2',
      remetente: 'Controle Industrial',
      destinatario: 'Patrícia Viana',
      mensagem: 'Conferir etiqueta de calibração da MQ-04 antes do fechamento das 12h.',
      created_at: new Date(Date.now() - 1_800_000).toISOString(),
    },
  ];

  const austen_usuarios_permissoes: MockRow[] = [
    {
      email: 'admin@austen.local',
      perfil: 'admin',
      modulos_permitidos: ['supervisao', 'apontamento', 'analise'],
      acesso_total: true,
      ativo: true,
    },
    {
      email: 'supervisor@austen.local',
      perfil: 'supervisor',
      modulos_permitidos: ['supervisao', 'apontamento'],
      acesso_total: true,
      ativo: true,
    },
    {
      email: 'auditor@austen.local',
      perfil: 'auditor',
      modulos_permitidos: ['supervisao', 'analise'],
      acesso_total: true,
      ativo: true,
    },
  ];

  return {
    maquinas,
    vw_status_maquinas_tempo_real: maquinas,
    sessoes_trabalho,
    sessoes_producao: sessoes_trabalho,
    apontamentos_producao,
    registro_apontamentos: apontamentos_producao,
    vw_registros_terminal: apontamentos_producao,
    vw_registros_aprovados: apontamentos_producao.filter((r) => r.aprovado_analise === true),
    cronograma_pausas,
    operacoes_canonicas,
    analise_media_t30_processo,
    analise_media_t30_operadora_processo,
    ocorrencias_producao,
    ocorrencias_terminal: ocorrencias_producao,
    sistema_configuracoes,
    log_edit,
    presenca_apontamento,
    mensagens_apontamento,
    austen_usuarios_permissoes,
  };
}

let memoryDb: Record<string, MockRow[]> | null = null;

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function getMockDb(): Record<string, MockRow[]> {
  if (memoryDb) return memoryDb;

  if (canUseStorage()) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, MockRow[]>;
        if (parsed && typeof parsed === 'object' && Array.isArray(parsed.maquinas)) {
          memoryDb = parsed;
          return memoryDb;
        }
      }
    } catch {
      // Ignora storage corrompido e recria base limpa
    }
  }

  memoryDb = buildInitialDatabase();
  persistMockDb();
  return memoryDb;
}

export function persistMockDb(): void {
  if (!memoryDb || !canUseStorage()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryDb));
  } catch {
    // Ignora quota exceeded em ambientes restritos
  }
}

export function resetMockDb(): void {
  memoryDb = buildInitialDatabase();
  persistMockDb();
}

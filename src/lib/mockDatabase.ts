import { getLocalTodayStr, MOCK_OPERATIONS_SCHEDULE } from '../domain/monitorMetrics';

export type MockRow = Record<string, unknown>;

const STORAGE_KEY = 'austen_supervisao_mock_db_v4';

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

  const austen_sessoes_estacao: MockRow[] = MOCK_OPERATIONS_SCHEDULE.filter((item) => item.st !== 'MANUTENCAO').map(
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

  const austen_registros_producao: MockRow[] = [];

  // Hoje: registros variados (aprovados e pendentes) para Monitor, Apontamentos, Aprovação e Boletim
  MOCK_OPERATIONS_SCHEDULE.forEach((item, idx) => {
    const num = `MQ-${String(item.maq).padStart(2, '0')}`;
    const isApproved = idx % 3 !== 0;
    const status = isApproved ? 'aprovado' : 'pendente';
    austen_registros_producao.push({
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
      austen_registros_producao.push({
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

  const austen_catalogo_operacoes: MockRow[] = Array.from(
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

  const austen_grade_pausas: MockRow[] = MOCK_OPERATIONS_SCHEDULE.map((item) => ({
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

  const austen_bi_t30_processo: MockRow[] = MOCK_OPERATIONS_SCHEDULE.map((item) => ({
    operacao_nome: item.proc,
    total_producao: item.pph * 120,
    total_tempo: 120,
    media_pecas_hora: item.pph,
  }));

  const austen_bi_t30_operador_processo: MockRow[] = MOCK_OPERATIONS_SCHEDULE.map((item) => ({
    operadora_nome: item.op,
    operacao_nome: item.proc,
    total_producao: (item.pph + 1) * 40,
    total_tempo: 40,
    media_pecas_hora: item.pph + 1,
  }));

  const austen_ocorrencias_linha: MockRow[] = [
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

  const austen_parametros_sistema: MockRow[] = [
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

  const todayBR = today.split('-').reverse().join('/');
  const yesterdayBR = yesterday.split('-').reverse().join('/');
  const twoDaysAgoBR = twoDaysAgo.split('-').reverse().join('/');

  const austen_trilha_edicoes: MockRow[] = [
    {
      id: 'log-01',
      data: today,
      hora: '08:15:22',
      usuario_login: 'supervisor@austen.local',
      usuario_nome: 'Supervisor Turno A',
      prova_senha: `Senha Validada • SHA256:8d969eef6ecad3c29a3a629280e686cf (${todayBR}, 07:02:11)`,
      operadora_nome: 'RICARDO NOGUEIRA',
      apontadora_nome: 'Patrícia Viana',
      operacao_nome: 'Usinagem do Bloco',
      num_maquina: 'MQ-01',
      lote: 'LT-2041',
      data_producao: today,
      acao: 'AJUSTE_CONTAGEM',
      registro_id: `ap-${today}-1`,
      como_era: {
        operacao_nome: 'Usinagem do Bloco',
        operadora_nome: 'RICARDO NOGUEIRA',
        apontadora_nome: 'Patrícia Viana',
        producao_conforme: 138,
        refugo: 2,
      },
      como_ficou: {
        operacao_nome: 'Usinagem do Bloco',
        operadora_nome: 'RICARDO NOGUEIRA',
        apontadora_nome: 'Patrícia Viana',
        producao_conforme: 141,
        refugo: 1,
      },
      campos_alterados: [
        { campo: 'producao_conforme', label: 'Produção Conforme (Peças)', como_era: 138, como_ficou: 141 },
        { campo: 'refugo', label: 'Refugo', como_era: 2, como_ficou: 1 },
      ],
      created_at: `${today}T08:15:22.000Z`,
    },
    {
      id: 'log-02',
      data: today,
      hora: '09:42:10',
      usuario_login: 'auditor@austen.local',
      usuario_nome: 'Auditoria Qualidade',
      prova_senha: `Senha Validada • SHA256:ef797c8118f02dfb649607dd5d3f8c76 (${todayBR}, 09:38:04)`,
      operadora_nome: 'VANESSA LEMOS',
      apontadora_nome: 'Simone Barreto',
      operacao_nome: 'Calibração de Válvula',
      num_maquina: 'MQ-04',
      lote: 'LT-2044',
      data_producao: today,
      acao: 'AJUSTE_REFUGO',
      registro_id: `ap-${today}-4`,
      como_era: {
        operacao_nome: 'Calibração de Válvula',
        operadora_nome: 'VANESSA LEMOS',
        apontadora_nome: 'Simone Barreto',
        refugo: 0,
        retrabalho_terceiro: 0,
      },
      como_ficou: {
        operacao_nome: 'Calibração de Válvula',
        operadora_nome: 'VANESSA LEMOS',
        apontadora_nome: 'Simone Barreto',
        refugo: 2,
        retrabalho_terceiro: 1,
      },
      campos_alterados: [
        { campo: 'refugo', label: 'Refugo', como_era: 0, como_ficou: 2 },
        { campo: 'retrabalho_terceiro', label: 'Retrabalho Terceiro', como_era: 0, como_ficou: 1 },
      ],
      created_at: `${today}T09:42:10.000Z`,
    },
    {
      id: 'log-03',
      data: today,
      hora: '10:28:47',
      usuario_login: 'admin@austen.local',
      usuario_nome: 'Coordenação Industrial',
      prova_senha: `Sessão Autenticada por Senha • Token JWT:eyJhbGciOiJIUzI1NiJ9.austen_ctrl (${todayBR}, 07:15:00)`,
      operadora_nome: 'PATRÍCIA VIANA',
      apontadora_nome: 'Patrícia Viana',
      operacao_nome: 'Montagem do Bloco',
      num_maquina: 'MQ-02',
      lote: 'LT-2042',
      data_producao: today,
      acao: 'CORRECAO_HORARIO',
      registro_id: `ap-${today}-2`,
      como_era: {
        operacao_nome: 'Montagem do Bloco',
        operadora_nome: 'PATRÍCIA VIANA',
        apontadora_nome: 'Patrícia Viana',
        horario_inicio: '07:25:00',
        retrabalho_proprio: 0,
      },
      como_ficou: {
        operacao_nome: 'Montagem do Bloco',
        operadora_nome: 'PATRÍCIA VIANA',
        apontadora_nome: 'Patrícia Viana',
        horario_inicio: '07:10:00',
        retrabalho_proprio: 2,
      },
      campos_alterados: [
        { campo: 'horario_inicio', label: 'Horário Início', como_era: '07:25:00', como_ficou: '07:10:00' },
        { campo: 'retrabalho_proprio', label: 'Retrabalho Próprio', como_era: 0, como_ficou: 2 },
      ],
      created_at: `${today}T10:28:47.000Z`,
    },
    {
      id: 'log-04',
      data: yesterday,
      hora: '16:50:19',
      usuario_login: 'supervisor@austen.local',
      usuario_nome: 'Supervisor Turno A',
      prova_senha: `Senha Validada • SHA256:4b227777d4dd1fc61c6f884f48641d02 (${yesterdayBR}, 16:45:12)`,
      operadora_nome: 'SIMONE BARRETO',
      apontadora_nome: 'Simone Barreto',
      operacao_nome: 'Solda da Carcaça',
      num_maquina: 'MQ-06',
      lote: 'LT-2016',
      data_producao: yesterday,
      acao: 'APROVACAO_LOTE',
      registro_id: `ap-${yesterday}-6`,
      como_era: {
        operacao_nome: 'Solda da Carcaça',
        operadora_nome: 'SIMONE BARRETO',
        apontadora_nome: 'Simone Barreto',
        status: 'PENDENTE',
        aprovado: false,
      },
      como_ficou: {
        operacao_nome: 'Solda da Carcaça',
        operadora_nome: 'SIMONE BARRETO',
        apontadora_nome: 'Simone Barreto',
        status: 'APROVADO',
        aprovado: true,
      },
      campos_alterados: [
        { campo: 'status', label: 'Status', como_era: 'PENDENTE', como_ficou: 'APROVADO' },
        { campo: 'aprovado', label: 'Aprovado', como_era: false, como_ficou: true },
      ],
      created_at: `${yesterday}T16:50:19.000Z`,
    },
    {
      id: 'log-05',
      data: twoDaysAgo,
      hora: '15:12:05',
      usuario_login: 'admin@austen.local',
      usuario_nome: 'Coordenação Industrial',
      prova_senha: `Senha Digitada Confirmada • SHA256:e7f6c011776e8db7cd330b54174fd76f (${twoDaysAgoBR}, 15:10:02)`,
      operadora_nome: 'DIEGO VASQUES',
      apontadora_nome: 'Patrícia Viana',
      operacao_nome: 'Torque do Conjunto',
      num_maquina: 'MQ-07',
      lote: 'LT-2027',
      data_producao: twoDaysAgo,
      acao: 'TROCA_LOTE',
      registro_id: `ap-${twoDaysAgo}-7`,
      como_era: {
        operacao_nome: 'Torque do Conjunto',
        operadora_nome: 'DIEGO VASQUES',
        apontadora_nome: 'Patrícia Viana',
        lote: 'LT-2020',
      },
      como_ficou: {
        operacao_nome: 'Torque do Conjunto',
        operadora_nome: 'DIEGO VASQUES',
        apontadora_nome: 'Patrícia Viana',
        lote: 'LT-2027',
      },
      campos_alterados: [
        { campo: 'lote', label: 'Lote', como_era: 'LT-2020', como_ficou: 'LT-2027' },
      ],
      created_at: `${twoDaysAgo}T15:12:05.000Z`,
    },
  ];

  const austen_presenca_turno: MockRow[] = [
    {
      user_key: 'apontamento.turno1@austen.demo',
      apontadora_nome: 'Patrícia Viana',
      email: 'apontamento.turno1@austen.demo',
      ultimo_sinal: nowIso,
      status: 'online',
    },
    {
      user_key: 'apontamento.montagem@austen.demo',
      apontadora_nome: 'Simone Barreto',
      email: 'apontamento.montagem@austen.demo',
      ultimo_sinal: new Date(Date.now() - 45_000).toISOString(),
      status: 'online',
    },
    {
      user_key: 'apontamento.qualidade@austen.demo',
      apontadora_nome: 'Tatiane Moura',
      email: 'apontamento.qualidade@austen.demo',
      ultimo_sinal: new Date(Date.now() - 900_000).toISOString(),
      status: 'ausente',
    },
  ];

  const austen_mensagens_chao: MockRow[] = [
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
    austen_vw_status_estacoes: maquinas,
    austen_sessoes_estacao,
    sessoes_producao: austen_sessoes_estacao,
    austen_registros_producao,
    registro_apontamentos: austen_registros_producao,
    austen_vw_lotes_terminal: austen_registros_producao,
    austen_vw_lotes_aprovados: austen_registros_producao.filter((r) => r.aprovado_analise === true),
    austen_grade_pausas,
    austen_catalogo_operacoes,
    austen_bi_t30_processo,
    austen_bi_t30_operador_processo,
    austen_ocorrencias_linha,
    ocorrencias_terminal: austen_ocorrencias_linha,
    austen_parametros_sistema,
    austen_trilha_edicoes,
    austen_presenca_turno,
    austen_mensagens_chao,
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

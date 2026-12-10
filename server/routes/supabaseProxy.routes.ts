import crypto from 'crypto';
import { Router, type Response } from 'express';
import { MOCK_STATUS_MAQUINAS, mockStore, type MockRecord } from '../mockStore';
import {
  normalizeIdentifier,
  requireAuth,
  type AuthenticatedRequest,
} from '../middleware/security';

export const supabaseProxyRouter = Router();

// All proxy and operational routes require verified Bearer JWT authentication
supabaseProxyRouter.use(requireAuth);

const ALLOWED_TABLES = new Set([
  'database_etiquetas',
  'ocorrencias_terminal',
  'status_tempo_real_maquinas',
  'vw_status_atual_maquinas',
  'apontamentos',
  'registros_producao_terminal',
  'vw_registro_caixas_detalhado',
  'historico_caixas',
]);

const ALLOWED_FIELDS_BY_TABLE: Record<string, Set<string>> = {
  database_etiquetas: new Set(['lote', 'quantidade_padrao', 'modelo', 'tamanho', 'unidade', 'ativo']),
  ocorrencias_terminal: new Set([
    'num_maquina',
    'tipo_ocorrencia',
    'descricao',
    'operacao_nome',
    'operadora_nome',
    'horario_inicio',
    'status',
    'resolvido_por',
    'resolvido_em',
  ]),
  apontamentos: new Set([
    'maquina',
    'num_maquina',
    'operacao',
    'operacao_nome',
    'operadora',
    'operadora_nome',
    'apontadora',
    'quantidade',
    'lote',
    'ordem_producao',
    'status',
    'observacao',
  ]),
  registros_producao_terminal: new Set([
    'maquina',
    'num_maquina',
    'operacao',
    'operacao_nome',
    'operadora',
    'operadora_nome',
    'apontadora',
    'quantidade',
    'lote',
    'ordem_producao',
    'status',
    'observacao',
  ]),
};

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function pickAllowedFields(source: unknown, allowedFields: Set<string>): MockRecord {
  const result: MockRecord = {};
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    return result;
  }
  for (const [key, value] of Object.entries(source as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    if (allowedFields.has(key)) {
      result[key] = value;
    }
  }
  return result;
}

supabaseProxyRouter.get('/etiquetas', (req: AuthenticatedRequest, res: Response) => {
  const rawSchema = req.query.schema;
  const rawTable = req.query.table || 'database_etiquetas';

  const table = normalizeIdentifier(rawTable);
  const schema = rawSchema !== undefined ? normalizeIdentifier(rawSchema) : null;

  if (!table || !ALLOWED_TABLES.has(table) || (rawSchema !== undefined && !schema)) {
    res.status(400).json({ error: 'Identificador de schema ou tabela não permitido.' });
    return;
  }

  const effectiveSchema = schema || 'rhAusten';
  if (effectiveSchema === 'AustenApontamento' && table === 'ocorrencias_terminal') {
    res.json(mockStore.ocorrencias);
    return;
  }
  if (
    effectiveSchema === 'SupervisorProd' &&
    (table === 'status_tempo_real_maquinas' || table === 'vw_status_atual_maquinas')
  ) {
    res.json(MOCK_STATUS_MAQUINAS);
    return;
  }
  res.json(mockStore.etiquetas);
});

supabaseProxyRouter.post('/supabase/update', (req: AuthenticatedRequest, res: Response) => {
  const body = (req.body ?? {}) as {
    schema?: unknown;
    table?: unknown;
    updateObj?: MockRecord;
    eqField?: unknown;
    eqVal?: unknown;
  };
  const table = normalizeIdentifier(body.table);
  const eqField = normalizeIdentifier(body.eqField);
  const schema = body.schema ? normalizeIdentifier(body.schema) : null;

  if (!table || !ALLOWED_TABLES.has(table) || !eqField || FORBIDDEN_KEYS.has(eqField) || (body.schema && !schema)) {
    res.status(400).json({ error: 'Identificador de schema, tabela ou campo inválido.' });
    return;
  }

  const allowedFields = ALLOWED_FIELDS_BY_TABLE[table];
  if (!allowedFields) {
    res.status(403).json({ error: 'Atualização não permitida para esta tabela.' });
    return;
  }

  const safePatch = pickAllowedFields(body.updateObj, allowedFields);
  if (Object.keys(safePatch).length === 0) {
    res.status(400).json({ error: 'Nenhum campo permitido informado para atualização.' });
    return;
  }

  const eqVal = body.eqVal;

  if (table === 'database_etiquetas') {
    mockStore.etiquetas = mockStore.etiquetas.map((e) =>
      String(e[eqField]) === String(eqVal) ? { ...e, ...safePatch } : e
    );
  }
  if (table === 'ocorrencias_terminal') {
    mockStore.ocorrencias = mockStore.ocorrencias.map((o) =>
      String(o[eqField]) === String(eqVal) ? { ...o, ...safePatch } : o
    );
  }
  const updated =
    table === 'ocorrencias_terminal'
      ? mockStore.ocorrencias.filter((o) => String(o[eqField]) === String(eqVal))
      : mockStore.etiquetas.filter((e) => String(e[eqField]) === String(eqVal));
  res.json({ success: true, data: updated });
});

supabaseProxyRouter.post('/supabase/insert', (req: AuthenticatedRequest, res: Response) => {
  const body = (req.body ?? {}) as {
    schema?: unknown;
    table?: unknown;
    insertArr?: MockRecord | MockRecord[];
  };
  const table = normalizeIdentifier(body.table);
  const schema = body.schema ? normalizeIdentifier(body.schema) : null;

  if (!table || !ALLOWED_TABLES.has(table) || (body.schema && !schema)) {
    res.status(400).json({ error: 'Identificador de schema ou tabela inválido.' });
    return;
  }

  const allowedFields = ALLOWED_FIELDS_BY_TABLE[table];
  if (!allowedFields) {
    res.status(403).json({ error: 'Inserção não permitida para esta tabela.' });
    return;
  }

  const insertArr = body.insertArr ?? [];
  const items = Array.isArray(insertArr) ? insertArr.slice(0, 100) : [insertArr];

  if (table === 'apontamentos' || table === 'registros_producao_terminal') {
    const inserted = items.map((item) => {
      const safeItem = pickAllowedFields(item, allowedFields);
      const newItem: MockRecord = {
        id: `ap-${crypto.randomUUID()}`,
        ...safeItem,
        timestamp: new Date().toISOString(),
      };
      mockStore.apontamentos.unshift(newItem);
      return newItem;
    });
    res.json({ success: true, data: inserted });
    return;
  }

  if (table === 'ocorrencias_terminal') {
    const inserted = items.map((item) => {
      const safeItem = pickAllowedFields(item, allowedFields);
      const newItem = {
        id: `oc-${crypto.randomUUID()}`,
        num_maquina: String(safeItem.num_maquina || ''),
        tipo_ocorrencia: String(safeItem.tipo_ocorrencia || ''),
        descricao: String(safeItem.descricao || ''),
        operacao_nome: String(safeItem.operacao_nome || ''),
        operadora_nome: String(safeItem.operadora_nome || ''),
        horario_inicio: String(safeItem.horario_inicio || ''),
        status: String(safeItem.status || 'pendente'),
        created_at: new Date().toISOString(),
      };
      mockStore.ocorrencias.unshift(newItem);
      return newItem;
    });
    res.json({ success: true, data: inserted });
    return;
  }

  res.status(403).json({ error: 'Inserção não permitida para esta tabela.' });
});

supabaseProxyRouter.post('/supabase/delete', (req: AuthenticatedRequest, res: Response) => {
  const body = (req.body ?? {}) as {
    schema?: unknown;
    table?: unknown;
    eqField?: unknown;
    eqVal?: unknown;
  };
  const table = normalizeIdentifier(body.table);
  const eqField = normalizeIdentifier(body.eqField);
  const schema = body.schema ? normalizeIdentifier(body.schema) : null;

  if (!table || !ALLOWED_TABLES.has(table) || !eqField || FORBIDDEN_KEYS.has(eqField) || (body.schema && !schema)) {
    res.status(400).json({ error: 'Identificador de schema, tabela ou campo inválido.' });
    return;
  }

  if (table !== 'ocorrencias_terminal') {
    res.status(403).json({ error: 'Exclusão não permitida para esta tabela.' });
    return;
  }

  mockStore.ocorrencias = mockStore.ocorrencias.filter((o) => String(o[eqField]) !== String(body.eqVal));
  res.json({ success: true });
});

supabaseProxyRouter.get('/historico', (req: AuthenticatedRequest, res: Response) => {
  const rawTable = req.query.table || 'vw_registro_caixas_detalhado';
  const rawSchema = req.query.schema;

  const table = normalizeIdentifier(rawTable);
  const schema = rawSchema !== undefined ? normalizeIdentifier(rawSchema) : null;

  if (!table || !ALLOWED_TABLES.has(table) || (rawSchema !== undefined && !schema)) {
    res.status(400).json({ error: 'Identificador de schema ou tabela inválido.' });
    return;
  }

  if (table === 'vw_registro_caixas_detalhado') {
    const mapped = mockStore.historico.map((h) => {
      const label = mockStore.etiquetas.find((e) => e.id === h.etiqueta_id);
      return {
        ...h,
        modelo: label?.modelo || 'MODELO DEMO',
        tamanho: label?.tamanho || '-',
        unidade: label?.unidade || 'UNID',
        lote: h.lote || label?.lote || 'LOTE',
      };
    });
    res.json(mapped);
    return;
  }

  const mapped = mockStore.historico.map((h) => {
    const label = mockStore.etiquetas.find((e) => e.id === h.etiqueta_id) || {};
    return {
      ...h,
      database_etiquetas: label,
    };
  });
  res.json(mapped);
});

supabaseProxyRouter.post('/etiquetas/update', (req: AuthenticatedRequest, res: Response) => {
  const { id, lote, quantidade_padrao } = (req.body ?? {}) as {
    id?: string;
    lote?: string;
    quantidade_padrao?: number;
  };

  if (!id || typeof id !== 'string') {
    res.status(400).json({ error: 'ID da etiqueta obrigatório.' });
    return;
  }

  mockStore.etiquetas = mockStore.etiquetas.map((e) =>
    e.id === id
      ? {
          ...e,
          lote: String(lote ?? e.lote),
          quantidade_padrao: Number(quantidade_padrao ?? e.quantidade_padrao),
        }
      : e
  );
  res.json({ success: true, data: mockStore.etiquetas.find((e) => e.id === id) });
});

supabaseProxyRouter.post('/historico/insert', (req: AuthenticatedRequest, res: Response) => {
  const { etiqueta_id, supervisor_email, quantidade_caixas, total_unidades, lote, codigo_scaneado } =
    (req.body ?? {}) as {
      etiqueta_id?: string;
      supervisor_email?: string;
      quantidade_caixas?: number;
      total_unidades?: number;
      lote?: string;
      codigo_scaneado?: string;
    };

  const newItem = {
    id: `reg-${crypto.randomUUID()}`,
    etiqueta_id: String(etiqueta_id || ''),
    supervisor_email: String(req.authUser?.email || supervisor_email || ''),
    quantidade_caixas: Number(quantidade_caixas || 0),
    total_unidades: Number(total_unidades || 0),
    lote: String(lote || ''),
    codigo_scaneado: String(codigo_scaneado || ''),
    data_registro: new Date().toISOString(),
  };
  mockStore.historico.unshift(newItem);
  res.json({ success: true, data: [newItem] });
});

supabaseProxyRouter.post('/apontamentos/insert', (req: AuthenticatedRequest, res: Response) => {
  const safeBody = pickAllowedFields(req.body, ALLOWED_FIELDS_BY_TABLE.apontamentos);
  const newItem: MockRecord = {
    id: `ap-${crypto.randomUUID()}`,
    ...safeBody,
    timestamp: new Date().toISOString(),
  };
  mockStore.apontamentos.unshift(newItem);
  res.json({ success: true, data: [newItem] });
});

import { Router, type Request, type Response } from 'express';
import { MOCK_STATUS_MAQUINAS, mockStore, type MockRecord } from '../mockStore';
import { normalizeIdentifier } from '../middleware/security';

export const supabaseProxyRouter = Router();

supabaseProxyRouter.get('/etiquetas', (req: Request, res: Response) => {
  const rawSchema = req.query.schema;
  const rawTable = req.query.table || 'database_etiquetas';

  const table = normalizeIdentifier(rawTable);
  const schema = rawSchema !== undefined ? normalizeIdentifier(rawSchema) : null;

  if (!table || (rawSchema !== undefined && !schema)) {
    res.status(400).json({ error: 'Identificador de schema ou tabela inválido.' });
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

supabaseProxyRouter.post('/supabase/update', (req: Request, res: Response) => {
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

  if (!table || !eqField || (body.schema && !schema)) {
    res.status(400).json({ error: 'Identificador de schema, tabela ou campo inválido.' });
    return;
  }

  const updateObj = body.updateObj ?? {};
  const eqVal = body.eqVal;

  if (table === 'database_etiquetas') {
    mockStore.etiquetas = mockStore.etiquetas.map((e) =>
      String(e[eqField]) === String(eqVal) ? { ...e, ...updateObj } : e
    );
  }
  if (table === 'ocorrencias_terminal') {
    mockStore.ocorrencias = mockStore.ocorrencias.map((o) =>
      String(o[eqField]) === String(eqVal) ? { ...o, ...updateObj } : o
    );
  }
  const updated =
    table === 'ocorrencias_terminal'
      ? mockStore.ocorrencias.filter((o) => String(o[eqField]) === String(eqVal))
      : mockStore.etiquetas.filter((e) => String(e[eqField]) === String(eqVal));
  res.json({ success: true, data: updated });
});

supabaseProxyRouter.post('/supabase/insert', (req: Request, res: Response) => {
  const body = (req.body ?? {}) as {
    schema?: unknown;
    table?: unknown;
    insertArr?: MockRecord | MockRecord[];
  };
  const table = normalizeIdentifier(body.table);
  const schema = body.schema ? normalizeIdentifier(body.schema) : null;

  if (!table || (body.schema && !schema)) {
    res.status(400).json({ error: 'Identificador de schema ou tabela inválido.' });
    return;
  }

  const insertArr = body.insertArr ?? [];
  const items = Array.isArray(insertArr) ? insertArr : [insertArr];

  if (table === 'apontamentos' || table === 'registros_producao_terminal') {
    const inserted = items.map((item) => {
      const newItem = {
        id: 'ap-' + Math.random().toString(36).substring(2, 11),
        ...item,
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
      const newItem = {
        id: 'oc-' + Math.random().toString(36).substring(2, 11),
        num_maquina: String(item.num_maquina || ''),
        tipo_ocorrencia: String(item.tipo_ocorrencia || ''),
        descricao: String(item.descricao || ''),
        operacao_nome: String(item.operacao_nome || ''),
        operadora_nome: String(item.operadora_nome || ''),
        horario_inicio: String(item.horario_inicio || ''),
        status: String(item.status || 'pendente'),
        created_at: new Date().toISOString(),
      };
      mockStore.ocorrencias.unshift(newItem);
      return newItem;
    });
    res.json({ success: true, data: inserted });
    return;
  }

  res.json({ success: true, data: items });
});

supabaseProxyRouter.post('/supabase/delete', (req: Request, res: Response) => {
  const body = (req.body ?? {}) as {
    schema?: unknown;
    table?: unknown;
    eqField?: unknown;
    eqVal?: unknown;
  };
  const table = normalizeIdentifier(body.table);
  const eqField = normalizeIdentifier(body.eqField);
  const schema = body.schema ? normalizeIdentifier(body.schema) : null;

  if (!table || !eqField || (body.schema && !schema)) {
    res.status(400).json({ error: 'Identificador de schema, tabela ou campo inválido.' });
    return;
  }

  if (table === 'ocorrencias_terminal') {
    mockStore.ocorrencias = mockStore.ocorrencias.filter((o) => String(o[eqField]) !== String(body.eqVal));
  }
  res.json({ success: true });
});

supabaseProxyRouter.get('/historico', (req: Request, res: Response) => {
  const rawTable = req.query.table || 'vw_registro_caixas_detalhado';
  const rawSchema = req.query.schema;

  const table = normalizeIdentifier(rawTable);
  const schema = rawSchema !== undefined ? normalizeIdentifier(rawSchema) : null;

  if (!table || (rawSchema !== undefined && !schema)) {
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

supabaseProxyRouter.post('/etiquetas/update', (req: Request, res: Response) => {
  const { id, lote, quantidade_padrao } = (req.body ?? {}) as {
    id?: string;
    lote?: string;
    quantidade_padrao?: number;
  };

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

supabaseProxyRouter.post('/historico/insert', (req: Request, res: Response) => {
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
    id: 'reg-' + Math.random().toString(36).substring(2, 11),
    etiqueta_id: String(etiqueta_id || ''),
    supervisor_email: String(supervisor_email || ''),
    quantidade_caixas: Number(quantidade_caixas || 0),
    total_unidades: Number(total_unidades || 0),
    lote: String(lote || ''),
    codigo_scaneado: String(codigo_scaneado || ''),
    data_registro: new Date().toISOString(),
  };
  mockStore.historico.unshift(newItem);
  res.json({ success: true, data: [newItem] });
});

supabaseProxyRouter.post('/apontamentos/insert', (req: Request, res: Response) => {
  const body = (req.body ?? {}) as MockRecord;
  const newItem = {
    id: 'ap-' + Math.random().toString(36).substring(2, 11),
    ...body,
    timestamp: new Date().toISOString(),
  };
  mockStore.apontamentos.unshift(newItem);
  res.json({ success: true, data: [newItem] });
});

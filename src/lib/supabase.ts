import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getMockDb, persistMockDb, type MockRow } from './mockDatabase';

export const IS_DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

const realSupabaseClient: SupabaseClient | null =
  !IS_DEMO_MODE && SUPABASE_URL && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

export interface MockQueryError {
  message: string;
  code?: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRecord = Record<string, any>;

export interface MockQueryResponse<T = AnyRecord[]> {
  data: T | null;
  error: MockQueryError | null;
}

type FilterFn = (row: MockRow) => boolean;
type OrderSpec = { column: string; ascending: boolean };

const TABLE_ALIASES: Record<string, string> = {
  registro_apontamentos: 'austen_registros_producao',
  austen_vw_lotes_terminal: 'austen_registros_producao',
  sessoes_producao: 'austen_sessoes_estacao',
  ocorrencias_terminal: 'austen_ocorrencias_linha',
};

function resolveTableName(table: string): string {
  return TABLE_ALIASES[table] || table;
}

function syncDerivedViews(db: Record<string, MockRow[]>, tableName: string): void {
  if (tableName === 'austen_registros_producao') {
    const base = db.austen_registros_producao || [];
    db.registro_apontamentos = base;
    db.austen_vw_lotes_terminal = base;
    db.austen_vw_lotes_aprovados = base.filter(
      (r) => r.aprovado_analise === true || r.status === 'aprovado' || r.status_aprovacao === 'aprovado'
    );
  } else if (tableName === 'austen_sessoes_estacao') {
    db.sessoes_producao = db.austen_sessoes_estacao || [];
  } else if (tableName === 'maquinas') {
    db.austen_vw_status_estacoes = db.maquinas || [];
  }
}

type RealtimeListener = (payload: {
  eventType?: string;
  table?: string;
  new?: AnyRecord;
  old?: AnyRecord;
  payload?: unknown;
  event?: string;
}) => void;

const realtimeBus = new EventTarget();

function emitTableChange(table: string, eventType: 'INSERT' | 'UPDATE' | 'DELETE', newRow?: MockRow, oldRow?: MockRow) {
  realtimeBus.dispatchEvent(
    new CustomEvent(`db:${table}`, {
      detail: { eventType, table, new: newRow, old: oldRow },
    })
  );
  realtimeBus.dispatchEvent(
    new CustomEvent('db:*', {
      detail: { eventType, table, new: newRow, old: oldRow },
    })
  );
}

class MockQueryBuilder implements PromiseLike<MockQueryResponse<AnyRecord[]>> {
  private table: string;
  private operation: 'select' | 'insert' | 'update' | 'upsert' | 'delete' = 'select';
  private filters: FilterFn[] = [];
  private orders: OrderSpec[] = [];
  private limitCount: number | null = null;
  private returnSingle: 'single' | 'maybeSingle' | null = null;
  private payloadData: AnyRecord | AnyRecord[] | null = null;
  private conflictColumn = 'id';
  private selectAfterWrite = false;

  constructor(table: string) {
    this.table = resolveTableName(table);
  }

  select(_columns?: string): this {
    if (this.operation !== 'select') {
      this.selectAfterWrite = true;
    }
    return this;
  }

  insert(rows: object | object[]): this {
    this.operation = 'insert';
    this.payloadData = rows as AnyRecord | AnyRecord[];
    return this;
  }

  update(patch: object): this {
    this.operation = 'update';
    this.payloadData = patch as AnyRecord;
    return this;
  }

  upsert(rows: object | object[], options?: { onConflict?: string }): this {
    this.operation = 'upsert';
    this.payloadData = rows as AnyRecord | AnyRecord[];
    if (options?.onConflict) {
      this.conflictColumn = options.onConflict;
    }
    return this;
  }

  delete(): this {
    this.operation = 'delete';
    return this;
  }

  eq(column: string, value: unknown): this {
    this.filters.push((row) => String(row[column] ?? '') === String(value ?? ''));
    return this;
  }

  neq(column: string, value: unknown): this {
    this.filters.push((row) => String(row[column] ?? '') !== String(value ?? ''));
    return this;
  }

  gte(column: string, value: unknown): this {
    this.filters.push((row) => String(row[column] ?? '') >= String(value ?? ''));
    return this;
  }

  lte(column: string, value: unknown): this {
    this.filters.push((row) => String(row[column] ?? '') <= String(value ?? ''));
    return this;
  }

  gt(column: string, value: unknown): this {
    this.filters.push((row) => String(row[column] ?? '') > String(value ?? ''));
    return this;
  }

  lt(column: string, value: unknown): this {
    this.filters.push((row) => String(row[column] ?? '') < String(value ?? ''));
    return this;
  }

  in(column: string, values: unknown[]): this {
    const allowed = new Set(values.map((v) => String(v)));
    this.filters.push((row) => allowed.has(String(row[column] ?? '')));
    return this;
  }

  order(column: string, options?: { ascending?: boolean }): this {
    this.orders.push({ column, ascending: options?.ascending ?? true });
    return this;
  }

  limit(count: number): this {
    this.limitCount = count;
    return this;
  }

  single(): Promise<MockQueryResponse<AnyRecord>> {
    this.returnSingle = 'single';
    return this.execute() as Promise<MockQueryResponse<AnyRecord>>;
  }

  maybeSingle(): Promise<MockQueryResponse<AnyRecord>> {
    this.returnSingle = 'maybeSingle';
    return this.execute() as Promise<MockQueryResponse<AnyRecord>>;
  }

  then<TResult1 = MockQueryResponse<AnyRecord[]>, TResult2 = never>(
    onfulfilled?: ((value: MockQueryResponse<AnyRecord[]>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return (this.execute() as Promise<MockQueryResponse<AnyRecord[]>>).then(onfulfilled, onrejected);
  }

  private async execute(): Promise<MockQueryResponse<AnyRecord | AnyRecord[]>> {
    const db = getMockDb();
    if (!db[this.table]) {
      db[this.table] = [];
    }
    const rows = db[this.table];
    const matchesFilters = (row: MockRow) => this.filters.every((fn) => fn(row));

    if (this.operation === 'select') {
      let result = rows.filter(matchesFilters).map((r) => ({ ...r }));

      if (this.orders.length > 0) {
        result.sort((a, b) => {
          for (const ord of this.orders) {
            const va = String(a[ord.column] ?? '');
            const vb = String(b[ord.column] ?? '');
            if (va === vb) continue;
            const cmp = va < vb ? -1 : 1;
            return ord.ascending ? cmp : -cmp;
          }
          return 0;
        });
      }

      if (this.limitCount !== null && this.limitCount >= 0) {
        result = result.slice(0, this.limitCount);
      }

      if (this.returnSingle === 'single') {
        if (result.length === 0) {
          return { data: null, error: { message: 'Registro não encontrado.', code: 'PGRST116' } };
        }
        return { data: result[0], error: null };
      }

      if (this.returnSingle === 'maybeSingle') {
        return { data: result[0] ?? null, error: null };
      }

      return { data: result, error: null };
    }

    if (this.operation === 'insert') {
      const items = Array.isArray(this.payloadData) ? this.payloadData : this.payloadData ? [this.payloadData] : [];
      const inserted = items.map((item) => {
        const created: MockRow = {
          id: item.id || `${this.table.slice(0, 3)}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          created_at: item.created_at || new Date().toISOString(),
          ...item,
        };
        rows.unshift(created);
        emitTableChange(this.table, 'INSERT', created);
        return { ...created };
      });
      syncDerivedViews(db, this.table);
      persistMockDb();

      if (this.returnSingle === 'single' || this.returnSingle === 'maybeSingle') {
        return { data: inserted[0] ?? null, error: null };
      }
      return { data: this.selectAfterWrite ? inserted : inserted, error: null };
    }

    if (this.operation === 'update') {
      const patch = (this.payloadData as MockRow) || {};
      const updated: MockRow[] = [];
      db[this.table] = rows.map((row) => {
        if (!matchesFilters(row)) return row;
        const nextRow = { ...row, ...patch };
        updated.push({ ...nextRow });
        emitTableChange(this.table, 'UPDATE', nextRow, row);
        return nextRow;
      });
      syncDerivedViews(db, this.table);
      persistMockDb();

      if (this.returnSingle === 'single' || this.returnSingle === 'maybeSingle') {
        return { data: updated[0] ?? null, error: null };
      }
      return { data: updated, error: null };
    }

    if (this.operation === 'upsert') {
      const items = Array.isArray(this.payloadData) ? this.payloadData : this.payloadData ? [this.payloadData] : [];
      const key = this.conflictColumn;
      const upserted: MockRow[] = [];

      items.forEach((item) => {
        const keyVal = item[key];
        const idx = keyVal !== undefined ? rows.findIndex((r) => String(r[key]) === String(keyVal)) : -1;
        if (idx >= 0) {
          const nextRow = { ...rows[idx], ...item };
          rows[idx] = nextRow;
          upserted.push({ ...nextRow });
          emitTableChange(this.table, 'UPDATE', nextRow, rows[idx]);
        } else {
          const created: MockRow = {
            id: item.id || `${this.table.slice(0, 3)}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            created_at: item.created_at || new Date().toISOString(),
            ...item,
          };
          rows.unshift(created);
          upserted.push({ ...created });
          emitTableChange(this.table, 'INSERT', created);
        }
      });

      syncDerivedViews(db, this.table);
      persistMockDb();
      return { data: upserted, error: null };
    }

    if (this.operation === 'delete') {
      const removed: MockRow[] = [];
      db[this.table] = rows.filter((row) => {
        if (matchesFilters(row)) {
          removed.push({ ...row });
          emitTableChange(this.table, 'DELETE', undefined, row);
          return false;
        }
        return true;
      });
      syncDerivedViews(db, this.table);
      persistMockDb();
      return { data: removed, error: null };
    }

    return { data: [], error: null };
  }
}

class MockRealtimeChannel {
  private channelName: string;
  private cleanups: Array<() => void> = [];

  constructor(name: string) {
    this.channelName = name;
  }

  on(
    type: string,
    filter: { event?: string; schema?: string; table?: string },
    callback: RealtimeListener
  ): this {
    if (type === 'broadcast') {
      const evtName = `bc:${this.channelName}:${filter.event || '*'}`;
      const handler = (ev: Event) => {
        const detail = (ev as CustomEvent).detail;
        callback(detail);
      };
      realtimeBus.addEventListener(evtName, handler);
      this.cleanups.push(() => realtimeBus.removeEventListener(evtName, handler));
      return this;
    }

    const tableName = filter.table ? resolveTableName(filter.table) : '*';
    const evtName = `db:${tableName}`;
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent).detail as { eventType?: string; new?: MockRow; old?: MockRow };
      if (!filter.event || filter.event === '*' || filter.event === detail.eventType) {
        callback(detail);
      }
    };
    realtimeBus.addEventListener(evtName, handler);
    this.cleanups.push(() => realtimeBus.removeEventListener(evtName, handler));
    return this;
  }

  subscribe(callback?: (status: string) => void): this {
    if (callback) {
      queueMicrotask(() => callback('SUBSCRIBED'));
    }
    return this;
  }

  async send(msg: { type: string; event: string; payload: unknown }): Promise<{ error: null }> {
    const evtName = `bc:${this.channelName}:${msg.event}`;
    realtimeBus.dispatchEvent(new CustomEvent(evtName, { detail: { event: msg.event, payload: msg.payload } }));
    return { error: null };
  }

  unsubscribe(): void {
    this.cleanups.forEach((fn) => fn());
    this.cleanups = [];
  }
}

const mockSupabase = {
  from(table: string): MockQueryBuilder {
    return new MockQueryBuilder(table);
  },

  schema(_schema: string) {
    return {
      from(table: string): MockQueryBuilder {
        return new MockQueryBuilder(table);
      },
    };
  },

  async rpc(_fnName: string, _args?: Record<string, unknown>): Promise<MockQueryResponse<Record<string, unknown>>> {
    // Fail-closed: RPC password checks must be executed by Supabase or backend API
    return {
      data: {
        autorizado: false,
        erro: 'Serviço de validação remoto não configurado.',
      },
      error: null,
    };
  },

  auth: {
    async signInWithPassword(_credentials: { email: string; password: string }): Promise<{
      data: {
        user: {
          id: string;
          email?: string;
          created_at?: string;
          app_metadata?: Record<string, unknown>;
          user_metadata?: Record<string, unknown>;
        } | null;
        session: { access_token: string } | null;
      };
      error: { message: string } | null;
    }> {
      return {
        data: { user: null, session: null },
        error: { message: 'Autenticação indisponível: configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.' },
      };
    },

    async getSession() {
      return { data: { session: null }, error: null };
    },

    async signOut() {
      return { error: null };
    },
  },

  channel(name: string): MockRealtimeChannel {
    return new MockRealtimeChannel(name);
  },

  async removeChannel(channel: MockRealtimeChannel): Promise<'ok'> {
    channel?.unsubscribe?.();
    return 'ok';
  },
};

export const supabase: typeof mockSupabase =
  (realSupabaseClient as unknown as typeof mockSupabase) ?? mockSupabase;

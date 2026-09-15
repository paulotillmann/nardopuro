import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

const HYPERDRIVE_URL = 'postgresql://user:pass@hyperdrive.local:5432/postgres';

/**
 * Contexto Cloudflare corrente. O OpenNext guarda `{ env, ctx, cf }` num
 * AsyncLocalStorage e cria um objeto novo por request — aqui trocamos o objeto
 * manualmente para simular requests distintas.
 */
let currentContext: { env: unknown; ctx: object } | null = null;

vi.mock('@opennextjs/cloudflare', () => ({
  getCloudflareContext: () => {
    if (!currentContext) throw new Error('fora do contexto Cloudflare');
    return currentContext;
  },
}));

const postgresSpy = vi.fn(() => ({ __postgresClient: true }));
vi.mock('postgres', () => ({
  default: (...args: unknown[]) => postgresSpy(...(args as [])),
}));

/** Instância falsa do drizzle que registra em qual `this` seus métodos rodaram. */
const drizzleSpy = vi.fn((client: unknown) => ({
  __client: client,
  thisSeenBySelect: null as unknown,
  select(this: Record<string, unknown>) {
    this.thisSeenBySelect = this;
    return this;
  },
}));
vi.mock('drizzle-orm/postgres-js', () => ({
  drizzle: (...args: unknown[]) => drizzleSpy(...(args as [client: unknown])),
}));

function novaRequest() {
  currentContext = {
    env: { HYPERDRIVE: { connectionString: HYPERDRIVE_URL } },
    ctx: { waitUntil: () => {} },
  };
}

describe('db client no Cloudflare Workers', () => {
  beforeEach(() => {
    vi.resetModules();
    postgresSpy.mockClear();
    drizzleSpy.mockClear();
    delete process.env.DATABASE_URL;
    vi.stubGlobal('navigator', { userAgent: 'Cloudflare-Workers' });
    novaRequest();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    currentContext = null;
  });

  it('cria um único client postgres por request, mesmo com vários acessos ao db', async () => {
    const { db } = await import('@/lib/db/client');

    // Um handler real toca várias propriedades: o drizzle acessa `this.dialect`,
    // `this.session` etc. a cada query construída.
    void db.select;
    void db.transaction;
    void db.select;
    void db.insert;

    expect(postgresSpy).toHaveBeenCalledTimes(1);
  });

  it('não reaproveita o client entre requests distintas (I/O não cruza contextos no Workers)', async () => {
    const { db } = await import('@/lib/db/client');

    void db.select;
    const clientsAposPrimeira = postgresSpy.mock.calls.length;

    novaRequest();
    void db.select;

    expect(clientsAposPrimeira).toBe(1);
    expect(postgresSpy).toHaveBeenCalledTimes(2);
  });

  it('executa os métodos com `this` da instância real do drizzle, não do Proxy', async () => {
    const { db } = await import('@/lib/db/client');

    // `select` devolve `this`; se o `this` for o Proxy em vez da instância real,
    // cada `this.algo` interno do drizzle dispara uma nova conexão.
    const retorno = db.select() as unknown;

    expect(drizzleSpy).toHaveBeenCalledTimes(1);
    expect(retorno).toBe(drizzleSpy.mock.results[0]!.value);
  });
});

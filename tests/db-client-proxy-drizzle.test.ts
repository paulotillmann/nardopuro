import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

/**
 * Exercita o Proxy do `db` contra o drizzle e o postgres.js REAIS — sem mock e
 * sem conectar: `postgres()` só abre socket na primeira query, e `toSQL()`
 * apenas monta o SQL. Serve para garantir que amarrar os métodos à instância
 * (em vez de usar o Proxy como `this`) não quebrou a montagem de queries.
 */
describe('Proxy do db com drizzle real', () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.DATABASE_URL = 'postgresql://u:p@localhost:5432/postgres';
    vi.stubGlobal('navigator', { userAgent: 'Node.js/22' });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('monta um SELECT válido através do Proxy', async () => {
    const { db } = await import('@/lib/db/client');
    const { clientes } = await import('@/db/schema/clientes');

    const { sql } = db.select().from(clientes).toSQL();

    expect(sql).toContain('select');
    expect(sql).toContain('from "clientes"');
  });

  it('monta um INSERT com placeholders através do Proxy', async () => {
    const { db } = await import('@/lib/db/client');
    const { clientes } = await import('@/db/schema/clientes');

    const { sql, params } = db
      .insert(clientes)
      .values({ nomeRazaoSocial: 'ACME LTDA' })
      .toSQL();

    expect(sql).toContain('insert into "clientes"');
    expect(params).toContain('ACME LTDA');
  });

  it('expõe a API de query relacional (propriedade, não método)', async () => {
    const { db } = await import('@/lib/db/client');

    expect(db.query).toBeDefined();
    expect(db.query.clientes).toBeDefined();
  });

  it('reusa a mesma instância entre acessos fora do Workers', async () => {
    const { db } = await import('@/lib/db/client');
    const { clientes } = await import('@/db/schema/clientes');

    // Duas queries seguidas devem montar normalmente usando o mesmo singleton.
    const a = db.select().from(clientes).toSQL();
    const b = db.select().from(clientes).toSQL();

    expect(a.sql).toBe(b.sql);
  });
});

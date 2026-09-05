import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '@/db/schema';

type DrizzleDB = PostgresJsDatabase<typeof schema>;

/**
 * Detecta se estamos rodando no Cloudflare Workers (via OpenNext).
 * O OpenNext define o contexto via Symbol.for("__cloudflare-context__").
 */
function getHyperdriveConnectionString(): string | null {
  try {
    const cfCtx = (globalThis as any)[Symbol.for('__cloudflare-context__')];
    if (cfCtx?.env?.HYPERDRIVE?.connectionString) {
      return cfCtx.env.HYPERDRIVE.connectionString;
    }
  } catch {
    // Não estamos no Cloudflare Workers
  }
  return null;
}

/**
 * Cria uma instância do Drizzle DB.
 *
 * - Cloudflare Workers: usa Hyperdrive connectionString (nova conexão por request,
 *   pois o Hyperdrive gerencia o pool internamente)
 * - Local/Node.js: usa process.env.DATABASE_URL com singleton para performance
 */
// Singleton apenas para desenvolvimento local (Node.js)
let _localDb: DrizzleDB | null = null;

function getDb(): DrizzleDB {
  // Tenta Hyperdrive primeiro (Cloudflare Workers)
  const hyperdriveUrl = getHyperdriveConnectionString();
  if (hyperdriveUrl) {
    // No Workers, NÃO cachear — Hyperdrive gerencia o pool
    // e a connectionString muda a cada request
    const client = postgres(hyperdriveUrl, {
      prepare: false,
      max: 5,
    });
    return drizzle(client, { schema });
  }

  // Fallback: Node.js local — cachear para performance do dev server
  if (!_localDb) {
    const envUrl = process.env.DATABASE_URL;
    if (!envUrl) {
      throw new Error('DATABASE_URL não definido — configure Supabase em .env');
    }
    const client = postgres(envUrl, { prepare: false });
    _localDb = drizzle(client, { schema });
  }
  return _localDb;
}

// Proxy para manter compatibilidade com { db } em todos os imports existentes.
// A cada acesso de propriedade, getDb() é chamado, garantindo que no Workers
// cada request obtenha uma nova conexão via Hyperdrive.
export const db: DrizzleDB = new Proxy({} as DrizzleDB, {
  get(_target, prop, receiver) {
    return Reflect.get(getDb(), prop, receiver);
  },
});

export type DB = typeof db;

import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '@/db/schema';

import { getCloudflareContext } from '@opennextjs/cloudflare';

type DrizzleDB = PostgresJsDatabase<typeof schema>;

/**
 * Obtém a connection string do banco de dados dependendo do ambiente de execução:
 * 1. Cloudflare Workers via Hyperdrive (`env.HYPERDRIVE.connectionString`)
 * 2. Cloudflare Workers via variável/secret (`env.DATABASE_URL`)
 * 3. Node.js local via `process.env.DATABASE_URL`
 */
function getConnectionString(): { url: string; isWorker: boolean } {
  // 1. Tenta via getCloudflareContext (@opennextjs/cloudflare)
  try {
    const { env } = getCloudflareContext();
    if (env?.HYPERDRIVE?.connectionString) {
      return { url: env.HYPERDRIVE.connectionString, isWorker: true };
    }
    if ((env as any)?.DATABASE_URL) {
      return { url: (env as any).DATABASE_URL, isWorker: true };
    }
  } catch {
    // Fora do contexto Cloudflare (ex: Node.js / SSR estático / scripts)
  }

  // 2. Tenta via globalThis do OpenNext
  try {
    const cfCtx = (globalThis as any)[Symbol.for('__cloudflare-context__')];
    if (cfCtx?.env?.HYPERDRIVE?.connectionString) {
      return { url: cfCtx.env.HYPERDRIVE.connectionString, isWorker: true };
    }
    if (cfCtx?.env?.DATABASE_URL) {
      return { url: cfCtx.env.DATABASE_URL, isWorker: true };
    }
  } catch {
    // Ignora
  }

  // 3. Fallback: Node.js local
  const localUrl = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/postgres';
  return { url: localUrl, isWorker: false };
}

// Singleton apenas para desenvolvimento local (Node.js)
let _localDb: DrizzleDB | null = null;

function getDb(): DrizzleDB {
  const { url, isWorker } = getConnectionString();

  if (isWorker) {
    // No Cloudflare Workers, cria o client por request (Hyperdrive gerencia o pooling)
    const client = postgres(url, {
      prepare: false,
      max: 5,
    });
    return drizzle(client, { schema });
  }

  // No Node.js local, reutiliza a instância para máxima performance
  if (!_localDb) {
    const client = postgres(url, { prepare: false });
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

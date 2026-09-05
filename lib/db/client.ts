import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '@/db/schema';

type DrizzleDB = PostgresJsDatabase<typeof schema>;

/**
 * Obtém a connection string:
 * - Cloudflare Workers: via Hyperdrive binding → env.HYPERDRIVE.connectionString
 * - Local/Node.js: via process.env.DATABASE_URL
 */
function getConnectionString(): string {
  // Em Cloudflare Workers, o OpenNext armazena o contexto no global scope
  // usando Symbol.for("__cloudflare-context__") — inclui env.HYPERDRIVE
  try {
    const cfCtx = (globalThis as any)[Symbol.for('__cloudflare-context__')];
    if (cfCtx?.env?.HYPERDRIVE?.connectionString) {
      return cfCtx.env.HYPERDRIVE.connectionString;
    }
  } catch {
    // Não estamos no Cloudflare Workers
  }

  // Fallback: process.env.DATABASE_URL (local / Node.js)
  const envUrl = process.env.DATABASE_URL;
  if (!envUrl) {
    throw new Error('DATABASE_URL não definido — configure Supabase em .env');
  }
  return envUrl;
}

let _db: DrizzleDB | null = null;

function getDb(): DrizzleDB {
  if (!_db) {
    const client = postgres(getConnectionString(), {
      prepare: false,
      max: 5,
    });
    _db = drizzle(client, { schema });
  }
  return _db;
}

// Proxy para manter compatibilidade com { db } em todos os imports existentes
export const db: DrizzleDB = new Proxy({} as DrizzleDB, {
  get(_target, prop, receiver) {
    return Reflect.get(getDb(), prop, receiver);
  },
});

export type DB = typeof db;

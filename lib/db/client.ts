import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '@/db/schema';

/**
 * Obtém a connection string de forma portável:
 * - Cloudflare Workers: via Hyperdrive binding (getCloudflareContext)
 * - Local / Node.js: via process.env.DATABASE_URL
 */
function getConnectionString(): string {
  // Tenta obter do Hyperdrive (Cloudflare Workers)
  try {
    // Dynamic import para evitar erro no Node.js local
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getCloudflareContext } = require('@opennextjs/cloudflare');
    const ctx = getCloudflareContext();
    if (ctx?.env?.HYPERDRIVE?.connectionString) {
      return ctx.env.HYPERDRIVE.connectionString;
    }
  } catch {
    // Não estamos no Cloudflare Workers — usa DATABASE_URL
  }

  const envUrl = process.env.DATABASE_URL;
  if (!envUrl) {
    throw new Error('DATABASE_URL não definido — configure Supabase em .env');
  }
  return envUrl;
}

type DrizzleDB = PostgresJsDatabase<typeof schema>;

/**
 * Instância lazy do Drizzle — inicializada no primeiro acesso.
 * Isso é necessário porque no Cloudflare Workers, getCloudflareContext()
 * só está disponível durante o handling de uma request, não no top-level.
 */
let _db: DrizzleDB | null = null;

function getDb(): DrizzleDB {
  if (!_db) {
    const connectionString = getConnectionString();
    // prepare: false é necessário para o pooler transacional do Supabase (porta 6543)
    const client = postgres(connectionString, { prepare: false });
    _db = drizzle(client, { schema });
  }
  return _db;
}

// Proxy para manter compatibilidade com todos os imports existentes: { db }
// Redireciona qualquer acesso de propriedade para a instância lazy real
export const db: DrizzleDB = new Proxy({} as DrizzleDB, {
  get(_target, prop, receiver) {
    return Reflect.get(getDb(), prop, receiver);
  },
});

export type DB = typeof db;

import { drizzle } from 'drizzle-orm/postgres-js';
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
    // Dynamic require para evitar erro no Node.js local
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getCloudflareContext } = require('@opennextjs/cloudflare');
    const { env } = getCloudflareContext();
    if (env?.HYPERDRIVE?.connectionString) {
      return env.HYPERDRIVE.connectionString;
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

// prepare: false é necessário para o pooler transacional do Supabase (porta 6543)
const client = postgres(getConnectionString(), { prepare: false });

export const db = drizzle(client, { schema });
export type DB = typeof db;

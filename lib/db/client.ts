import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '@/db/schema';

import { getCloudflareContext } from '@opennextjs/cloudflare';

type DrizzleDB = PostgresJsDatabase<typeof schema>;

/**
 * Indica se o código está de fato executando dentro do runtime do Cloudflare
 * Workers. É diferente de "ter acesso aos bindings": no `next dev` o
 * initOpenNextCloudflareForDev() faz o getCloudflareContext() funcionar, mas a
 * aplicação continua rodando em Node.js — e ali o Hyperdrive devolve o
 * `localConnectionString` do wrangler.jsonc, que aponta para um Postgres local
 * inexistente. Usamos o marcador oficial do runtime (`navigator.userAgent`).
 */
function isCloudflareWorkersRuntime(): boolean {
  return typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers';
}

/**
 * Obtém a connection string do banco de dados dependendo do ambiente de execução:
 * 1. Cloudflare Workers via Hyperdrive (`env.HYPERDRIVE.connectionString`)
 * 2. Cloudflare Workers via variável/secret (`env.DATABASE_URL`)
 * 3. Node.js local via `process.env.DATABASE_URL`
 */
export function getConnectionString(): { url: string; isWorker: boolean } {
  // Fora do Workers (next dev, scripts, build) o .env.local manda — os bindings
  // emulados do Hyperdrive não devem sequestrar a conexão.
  if (!isCloudflareWorkersRuntime() && process.env.DATABASE_URL) {
    return { url: process.env.DATABASE_URL, isWorker: false };
  }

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

/**
 * Objeto que identifica a request em curso no Workers, usado como chave de
 * escopo. O OpenNext executa cada request dentro de um AsyncLocalStorage com um
 * `{ env, ctx, cf }` recém-criado (ver `runWithCloudflareRequestContext` em
 * @opennextjs/cloudflare), então esse objeto é único por request.
 */
function getRequestScope(): object | null {
  try {
    const cfCtx = getCloudflareContext();
    const scope = (cfCtx?.ctx ?? cfCtx) as object | undefined;
    if (scope) return scope;
  } catch {
    // Fora do contexto Cloudflare (next dev, scripts, build)
  }

  try {
    const cfCtx = (globalThis as any)[Symbol.for('__cloudflare-context__')];
    const scope = (cfCtx?.ctx ?? cfCtx) as object | undefined;
    if (scope) return scope;
  } catch {
    // Ignora
  }

  return null;
}

// Singleton apenas para desenvolvimento local (Node.js)
let _localDb: DrizzleDB | null = null;

// No Workers, uma instância por request. WeakMap para que o client seja
// coletado junto com o contexto da request, sem mantê-lo vivo entre requests.
const _workerDbs = new WeakMap<object, DrizzleDB>();

function createDb(url: string, isWorker: boolean): DrizzleDB {
  // `max: 5` respeita o limite de conexões externas simultâneas do Worker.
  const client = isWorker
    ? postgres(url, { prepare: false, max: 5 })
    : postgres(url, { prepare: false });
  return drizzle(client, { schema });
}

function getDb(): DrizzleDB {
  const { url, isWorker } = getConnectionString();

  // No Node.js local, reutiliza a instância para máxima performance
  if (!isWorker) {
    if (!_localDb) _localDb = createDb(url, false);
    return _localDb;
  }

  // No Cloudflare Workers é um client por request — o Hyperdrive faz o pooling
  // até o Postgres. Reaproveitar entre requests é proibido (I/O não atravessa
  // contextos de request); criar um por acesso de propriedade, como era antes,
  // abria dezenas de conexões por request e estourava o limite do Worker.
  const scope = getRequestScope();
  if (!scope) return createDb(url, true);

  let instance = _workerDbs.get(scope);
  if (!instance) {
    instance = createDb(url, true);
    _workerDbs.set(scope, instance);
  }
  return instance;
}

// Proxy para manter compatibilidade com { db } em todos os imports existentes.
// Os métodos são amarrados à instância real: passar o Proxy como `this` faria
// cada `this.session` / `this.dialect` interno do drizzle reentrar neste
// handler durante a montagem de uma única query.
export const db: DrizzleDB = new Proxy({} as DrizzleDB, {
  get(_target, prop) {
    const instance = getDb();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === 'function' ? value.bind(instance) : value;
  },
});

export type DB = typeof db;

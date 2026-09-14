import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

const HYPERDRIVE_LOCAL = 'postgresql://postgres:postgres@127.0.0.1:5432/postgres';
const SUPABASE_URL = 'postgresql://postgres.abc:senha@aws-0-sa-east-1.pooler.supabase.com:6543/postgres';

// Simula o @opennextjs/cloudflare respondendo com os bindings — é o que acontece
// no `next dev` depois do initOpenNextCloudflareForDev(): getCloudflareContext()
// funciona e devolve o HYPERDRIVE com o localConnectionString do wrangler.jsonc.
vi.mock('@opennextjs/cloudflare', () => ({
  getCloudflareContext: () => ({
    env: { HYPERDRIVE: { connectionString: HYPERDRIVE_LOCAL } },
  }),
}));

const originalDatabaseUrl = process.env.DATABASE_URL;

describe('getConnectionString', () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.DATABASE_URL = SUPABASE_URL;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    if (originalDatabaseUrl === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = originalDatabaseUrl;
    }
  });

  it('usa o DATABASE_URL do .env.local quando roda em Node (next dev), ignorando o Hyperdrive emulado', async () => {
    vi.stubGlobal('navigator', { userAgent: 'Node.js/22' });

    const { getConnectionString } = await import('@/lib/db/client');
    const { url, isWorker } = getConnectionString();

    expect(url).toBe(SUPABASE_URL);
    expect(isWorker).toBe(false);
  });

  it('usa o Hyperdrive quando roda de fato no runtime do Cloudflare Workers', async () => {
    vi.stubGlobal('navigator', { userAgent: 'Cloudflare-Workers' });

    const { getConnectionString } = await import('@/lib/db/client');
    const { url, isWorker } = getConnectionString();

    expect(url).toBe(HYPERDRIVE_LOCAL);
    expect(isWorker).toBe(true);
  });
});

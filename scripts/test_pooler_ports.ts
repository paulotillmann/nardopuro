import { readFileSync } from 'fs';
import { resolve } from 'path';
import postgres from 'postgres';

const envContent = readFileSync(resolve('.env.local'), 'utf-8');
const envVars: Record<string, string> = {};

for (const line of envContent.split('\n')) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  const eqIdx = trimmed.indexOf('=');
  if (eqIdx === -1) continue;
  const key = trimmed.slice(0, eqIdx).trim();
  let val = trimmed.slice(eqIdx + 1).trim();
  if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
    val = val.slice(1, -1);
  }
  envVars[key] = val;
}

const dbUrl = envVars['DATABASE_URL'];
const u = new URL(dbUrl);

async function testPort(port: number, host: string) {
  console.log(`\nTesting connection to ${host}:${port}...`);
  const testUrl = `postgresql://${u.username}:${u.password}@${host}:${port}/postgres`;
  const sql = postgres(testUrl, { prepare: false, connect_timeout: 5 });
  try {
    const start = Date.now();
    const [res] = await sql`SELECT 1 as connected;`;
    console.log(`✅ Success in ${Date.now() - start}ms: connected =`, res.connected);
    await sql.end();
    return true;
  } catch (err: any) {
    console.log(`❌ Failed:`, err.message);
    await sql.end();
    return false;
  }
}

async function main() {
  await testPort(5432, 'aws-0-sa-east-1.pooler.supabase.com');
  await testPort(6543, 'aws-0-sa-east-1.pooler.supabase.com');
  await testPort(5432, 'db.ylisckglhigwbswmomvl.supabase.co');
}

main();

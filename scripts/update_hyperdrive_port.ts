import { readFileSync } from 'fs';
import { resolve } from 'path';
import { execSync } from 'child_process';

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
const sessionPoolerUrl = `postgresql://${u.username}:${u.password}@aws-0-sa-east-1.pooler.supabase.com:5432/postgres`;

console.log('🔄 Atualizando Hyperdrive 784c2821e5ad45928fe73c249a4419c1 para porta 5432 (Session Mode)...');

try {
  const output = execSync(
    `npx wrangler hyperdrive update 784c2821e5ad45928fe73c249a4419c1 --name="nardo-puro-db" --connection-string="${sessionPoolerUrl}"`,
    { stdio: 'pipe', encoding: 'utf-8' }
  );
  console.log('✅ Hyperdrive atualizado com sucesso:');
  console.log(output);
} catch (err: any) {
  console.error('❌ Erro ao atualizar Hyperdrive:', err.stderr || err.message);
  process.exit(1);
}

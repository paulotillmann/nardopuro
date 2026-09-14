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
const sql = postgres(dbUrl, { prepare: false });

async function main() {
  console.log('🔍 Verificando usuários em ylisckglhigwbswmomvl...');
  
  const users = await sql`
    SELECT id, name, email, email_verified, is_admin, created_at 
    FROM users;
  `;
  console.log('Users:', users);

  const accounts = await sql`
    SELECT id, user_id, account_id, provider_id, created_at
    FROM accounts;
  `;
  console.log('Accounts:', accounts);

  const userPerfis = await sql`
    SELECT * FROM usuario_perfis;
  `;
  console.log('UsuarioPerfis:', userPerfis);

  await sql.end();
}

main().catch(async (err) => {
  console.error('❌ Erro:', err);
  await sql.end();
  process.exit(1);
});

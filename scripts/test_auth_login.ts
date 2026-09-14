import { readFileSync } from 'fs';
import { resolve } from 'path';

// Carrega .env.local
const envContent = readFileSync(resolve('.env.local'), 'utf-8');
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
  if (!process.env[key]) process.env[key] = val;
}

async function main() {
  console.log('🔄 Testando login via Better-Auth...');
  const { auth } = await import('../lib/auth/server');
  
  try {
    const res = await auth.api.signInEmail({
      body: {
        email: 'paulogtillmann@gmail.com',
        password: 'admin@2026',
      },
    });
    console.log('✅ Login realizado com sucesso:', res);
  } catch (err: any) {
    console.error('❌ Erro no login:', err.message || err);
  }
}

main();

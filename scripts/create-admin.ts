/**
 * Script para criar usuário admin via Better Auth API.
 * Uso: npx tsx scripts/create-admin.ts
 */
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Carrega .env.local ou .env manualmente ANTES de qualquer import do projeto
import { existsSync } from 'fs';
const envPath = existsSync(resolve(import.meta.dirname ?? '.', '..', '.env.local'))
  ? resolve(import.meta.dirname ?? '.', '..', '.env.local')
  : resolve(import.meta.dirname ?? '.', '..', '.env');
const envContent = readFileSync(envPath, 'utf-8');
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

const ADMIN_EMAIL = 'paulogtillmann@gmail.com';
const ADMIN_PASSWORD = 'admin@2026';
const ADMIN_NAME = 'Paulo G Tillmann';
const PERFIL_ADMIN_ID = 'c1000000-0000-0000-0000-000000000001';

async function main() {
  console.log('🔄 Criando usuário admin...');

  // Dynamic imports para garantir que o env já está carregado
  const { auth } = await import('../lib/auth/server');
  const { db } = await import('../lib/db/client');
  const { users } = await import('../db/schema/auth');
  const { usuarioPerfis } = await import('../db/schema/perfil-acesso');
  const { eq } = await import('drizzle-orm');

  // 1. Criar usuário via Better Auth API (sign-up interno)
  const ctx = await auth.api.signUpEmail({
    body: {
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
    },
  });

  const userId = ctx.user.id;
  console.log('✅ Usuário criado:', { id: userId, email: ctx.user.email });

  // 2. Setar is_admin = true
  await db
    .update(users)
    .set({ isAdmin: true })
    .where(eq(users.id, userId));
  console.log('✅ Flag is_admin setada como true');

  // 3. Vincular ao perfil ADMINISTRADOR
  await db
    .insert(usuarioPerfis)
    .values({ userId, perfilId: PERFIL_ADMIN_ID })
    .onConflictDoNothing();
  console.log('✅ Perfil ADMINISTRADOR vinculado');

  console.log('\n🎉 Usuário admin criado com sucesso!');
  console.log(`   Email: ${ADMIN_EMAIL}`);
  console.log(`   Senha: ${ADMIN_PASSWORD}`);

  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Erro ao criar admin:', err);
  process.exit(1);
});

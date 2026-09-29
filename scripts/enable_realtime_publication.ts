import postgres from 'postgres';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error('DATABASE_URL not found in .env.local');
  process.exit(1);
}

const sql = postgres(dbUrl, { ssl: 'require', max: 1 });

async function main() {
  await sql.unsafe(`ALTER TABLE "categorias_produto" REPLICA IDENTITY FULL;`);
  await sql.unsafe(`ALTER PUBLICATION supabase_realtime ADD TABLE "categorias_produto";`);
  console.log('✅ categorias_produto adicionada em supabase_realtime');
  await sql.end();
}

main().catch(console.error);

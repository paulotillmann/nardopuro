/**
 * Build script inteligente:
 * - Ambiente Windows (desenvolvimento local): executa `next build`.
 *   (OpenNext utiliza symlinks que requerem modo desenvolvedor/admin no Windows).
 * - Ambiente Linux/CI (Cloudflare Pages/Workers): executa `opennextjs-cloudflare build`.
 *   Gera o bundle do worker em `.open-next/worker.js` e assets em `.open-next/assets`,
 *   necessários para o comando de deploy do Wrangler (`wrangler versions upload`).
 *
 * O `open-next.config.ts` possui `buildCommand: 'npx next build'`, garantindo que
 * o OpenNext compile o Next.js diretamente sem recursão.
 */
import { execSync } from 'node:child_process';
import { platform } from 'node:os';

const isWindows = platform() === 'win32';

if (isWindows) {
  console.log('\n💻 Ambiente Windows detectado — executando next build...\n');
  execSync('npx next build', { stdio: 'inherit' });
} else {
  console.log('\n☁️ Ambiente CI/Linux detectado — executando opennextjs-cloudflare build...\n');
  execSync('npx opennextjs-cloudflare build', { stdio: 'inherit' });
}


/**
 * Build script inteligente:
 * - Linux (Cloudflare CI): roda opennextjs-cloudflare build (gera .open-next/worker.js)
 * - Windows (dev local): roda next build (gera .next/)
 *
 * Usa __OPENNEXT_RUNNING para evitar recursão infinita, pois o
 * opennextjs-cloudflare build chama "pnpm run build" internamente.
 */
import { execSync } from 'node:child_process';
import { platform } from 'node:os';

const isWindows = platform() === 'win32';
const isOpenNextSubcall = process.env.__OPENNEXT_RUNNING === '1';

if (!isWindows && !isOpenNextSubcall) {
  console.log('\n🔧 CI/Linux detectado — executando opennextjs-cloudflare build...\n');
  execSync('npx opennextjs-cloudflare build', {
    stdio: 'inherit',
    env: { ...process.env, __OPENNEXT_RUNNING: '1' },
  });
} else {
  execSync('npx next build', { stdio: 'inherit' });
}

/**
 * Build script inteligente:
 * - Em ambiente Cloudflare Pages (CF_PAGES=1): roda opennextjs-cloudflare build
 * - Localmente ou em chamadas internas do OpenNext: roda next build
 *
 * Usa __OPENNEXT_RUNNING para evitar recursão infinita, pois o
 * opennextjs-cloudflare build chama "pnpm run build" internamente.
 */
import { execSync } from 'node:child_process';

const isCloudflare = process.env.CF_PAGES === '1';
const isOpenNextSubcall = process.env.__OPENNEXT_RUNNING === '1';

if (isCloudflare && !isOpenNextSubcall) {
  console.log('\n🔧 Cloudflare Pages detectado — executando opennextjs-cloudflare build...\n');
  execSync('npx opennextjs-cloudflare build', {
    stdio: 'inherit',
    env: { ...process.env, __OPENNEXT_RUNNING: '1' },
  });
} else {
  execSync('npx next build', { stdio: 'inherit' });
}

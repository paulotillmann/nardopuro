/**
 * Build script:
 * Sempre executa `next build`.
 *
 * No Cloudflare CI, este script é chamado internamente pelo
 * `opennextjs-cloudflare build` (via `pnpm run build`).
 * Localmente, também executa `next build` normalmente.
 */
import { execSync } from 'node:child_process';

execSync('npx next build', { stdio: 'inherit' });

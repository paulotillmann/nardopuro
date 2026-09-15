import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

/**
 * Flat config do Next.js 16.
 *
 * O formato anterior usava FlatCompat, de `@eslint/eslintrc`, que não está
 * instalado — a config nem carregava. O eslint-config-next 16 já exporta flat
 * configs direto, então o compat não é mais necessário.
 *
 * ATENÇÃO: hoje `pnpm lint` ainda não roda, por incompatibilidade upstream —
 * o typescript-eslint (parser incluso) lança erro fatal com TypeScript >= 7 e
 * este projeto está no TS 7.0.2. Acompanhado em typescript-eslint#10940.
 * Enquanto isso, a checagem de tipos fica por conta de `pnpm typecheck`.
 */
export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores([
    // Defaults do eslint-config-next, repetidos porque globalIgnores os substitui
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Específicos deste projeto
    '.open-next/**',
    'node_modules/**',
    'telas/**',
    'db/migrations/**',
    'scratch/**',
  ]),
]);

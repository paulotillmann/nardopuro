# TIinformatica

ERP web da TIinformatica — modernização do sistema legado (Delphi/VB) para uma aplicação web
com deploy em Cloudflare Workers.

## Stack

| Camada          | Tecnologia                                            |
|-----------------|-------------------------------------------------------|
| Framework       | Next.js 16 (App Router) + React 19 + TypeScript       |
| Estilo          | Tailwind CSS v4 + design tokens Telegraph/Salvy       |
| UI primitivas   | Radix UI + `lucide-react`                             |
| Formulários     | React Hook Form + Zod                                 |
| Data fetching   | TanStack Query + TanStack Table                       |
| Auth            | Better-Auth (self-host, adapter Drizzle)              |
| DB / ORM        | Supabase (Postgres) + Drizzle ORM (`postgres-js`)     |
| Deploy          | Cloudflare Workers via `@opennextjs/cloudflare`       |
| Testes          | Vitest + Testing Library                              |
| Utils BR        | `@brazilian-utils/brazilian-utils`, `date-fns` pt-BR  |

## Setup local

```bash
pnpm install
cp .env.example .env
# preencha DATABASE_URL, SUPABASE_*, BETTER_AUTH_SECRET
pnpm db:generate      # gera migrations a partir do schema Drizzle
pnpm db:migrate       # aplica no Supabase
pnpm dev              # http://localhost:3000
```

## Deploy Cloudflare

```bash
pnpm cf:typegen       # gera cloudflare-env.d.ts a partir do wrangler.jsonc
pnpm cf:preview       # roda o build OpenNext em preview local
pnpm cf:deploy        # deploy real (requer `wrangler login`)
```

Segredos vão em `wrangler secret put NOME` (nunca no `wrangler.jsonc`).

## Estrutura

```
app/
  (auth)/                 login, registro
  (app)/                  layout com sidebar; módulos do ERP
    dashboard/
    clientes/ produtos/ estoque/ fornecedores/
    pre-venda/ nfe/ contas-receber/ contas-pagar/
    frota/ representantes/
  api/auth/[...all]/      handler Better-Auth
components/
  ui/                     Button, Card, Input, Label (base tokens)
  layout/                 Sidebar, PageHeader
  providers/              Query, Theme
  forms/ tables/          (a preencher por módulo)
lib/
  auth/                   server + client Better-Auth
  db/                     drizzle client (postgres-js → Supabase)
  utils/                  cn, format (brl/dateBR/cpf/cnpj/cep)
  hooks/ validators/
db/
  schema/                 tabelas Drizzle (auth já pronto)
  migrations/             geradas por drizzle-kit
tests/                    Vitest + Testing Library
telas/                    screenshots do sistema legado (referência)
```

## Design

Este projeto usa a skill de design `tiinformatica-design`. Consulte-a **antes** de criar
qualquer UI — ela define fontes, tokens de cor (light + dark), spacing, radius, shadows,
layout do sidebar (18rem expandido / 6.5rem colapsado), padrões de componentes.

**Nunca hardcode:** cor hex, tamanho em px, radius, ou spacing arbitrário. Use os tokens
definidos em `app/globals.css`.

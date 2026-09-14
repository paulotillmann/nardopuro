import {
  pgTable,
  text,
  timestamp,
  boolean,
  uuid,
  varchar,
  numeric,
  integer,
} from 'drizzle-orm/pg-core';
import { users } from './auth';

// ── Vendedores ───────────────────────────────────────────────────────────────
export const vendedores = pgTable('vendedores', {
  id: uuid('id').primaryKey().defaultRandom(),
  codigo: integer('codigo').generatedByDefaultAsIdentity().unique(),

  // Identificação
  nome: text('nome').notNull(),
  apelido: text('apelido'),

  // Vínculo com o usuário do sistema (quando o vendedor tem login próprio)
  usuarioId: text('usuario_id').references(() => users.id, { onDelete: 'set null' }),

  // Documentos e contato
  cpf: varchar('cpf', { length: 14 }),
  telefone: varchar('telefone', { length: 20 }),
  email: text('email'),

  // Comercial
  comissaoPercentual: numeric('comissao_percentual', { precision: 8, scale: 4 }).default('0'),

  // Observações
  observacoes: text('observacoes'),

  // Status e controle
  ativo: boolean('ativo').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ── Tipos inferidos ──────────────────────────────────────────────────────────
export type Vendedor = typeof vendedores.$inferSelect;
export type NewVendedor = typeof vendedores.$inferInsert;

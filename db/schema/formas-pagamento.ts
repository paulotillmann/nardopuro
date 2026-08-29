import {
  pgTable,
  text,
  timestamp,
  boolean,
  uuid,
  integer,
} from 'drizzle-orm/pg-core';

// ── Formas de Pagamento ──────────────────────────────────────────────────────
export const formasPagamento = pgTable('formas_pagamento', {
  id: uuid('id').primaryKey().defaultRandom(),
  codigo: integer('codigo').generatedByDefaultAsIdentity().unique(),

  // Identificação
  nome: text('nome').notNull(),
  descricao: text('descricao'),
  tipo: text('tipo'), // Dinheiro, Cartão Crédito, Cartão Débito, PIX, Boleto, Transferência, Cheque, Crediário, Outros

  // Configuração
  prazo: integer('prazo').default(0), // prazo em dias para vencimento (0 = à vista)
  parcelas: integer('parcelas').default(1), // número de parcelas
  acrescimoPercentual: text('acrescimo_percentual').default('0'), // % de acréscimo (juros)
  descontoPercentual: text('desconto_percentual').default('0'), // % de desconto para essa forma

  // Status e controle
  ativo: boolean('ativo').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ── Tipos inferidos ──────────────────────────────────────────────────────────
export type FormaPagamento = typeof formasPagamento.$inferSelect;
export type NewFormaPagamento = typeof formasPagamento.$inferInsert;

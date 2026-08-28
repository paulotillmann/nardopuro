import {
  pgTable,
  pgEnum,
  text,
  timestamp,
  uuid,
  varchar,
  numeric,
  integer,
  date,
} from 'drizzle-orm/pg-core';
import { produtos } from './produtos';
import { fornecedores } from './fornecedores';

// ── Enum: Tipo de Movimento ──────────────────────────────────────────────────
export const tipoMovimentoEnum = pgEnum('tipo_movimento', [
  'ENTRADA',
  'SAIDA',
  'AJUSTE_POSITIVO',
  'AJUSTE_NEGATIVO',
]);

// ── Movimentações de Estoque ─────────────────────────────────────────────────
export const movimentacoesEstoque = pgTable('movimentacoes_estoque', {
  id: uuid('id').primaryKey().defaultRandom(),
  codigo: integer('codigo').generatedByDefaultAsIdentity().unique(),

  // Referências
  produtoId: uuid('produto_id')
    .notNull()
    .references(() => produtos.id, { onDelete: 'restrict' }),
  fornecedorId: uuid('fornecedor_id')
    .references(() => fornecedores.id, { onDelete: 'set null' }),

  // Movimento
  tipoMovimento: tipoMovimentoEnum('tipo_movimento').notNull().default('ENTRADA'),
  tipoEntrada: text('tipo_entrada'), // Compra, Devolução, Ajuste, Transferência, Bonificação
  quantidade: numeric('quantidade', { precision: 15, scale: 3 }).notNull(),
  custoUnitario: numeric('custo_unitario', { precision: 15, scale: 2 }).default('0'),
  custoTotal: numeric('custo_total', { precision: 15, scale: 2 }).default('0'),

  // Saldo progressivo (tipo extrato)
  saldoAnterior: numeric('saldo_anterior', { precision: 15, scale: 3 }).default('0'),
  saldoPosterior: numeric('saldo_posterior', { precision: 15, scale: 3 }).default('0'),

  // Nota Fiscal
  numeroNf: varchar('numero_nf', { length: 20 }),
  serieNf: varchar('serie_nf', { length: 5 }),
  dataNf: date('data_nf'),

  // Data e Operador
  dataMovimento: timestamp('data_movimento', { withTimezone: true }).notNull().defaultNow(),
  motivo: text('motivo'),
  userId: text('user_id'),
  userName: text('user_name'),

  // Controle
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// ── Tipos inferidos ──────────────────────────────────────────────────────────
export type MovimentacaoEstoque = typeof movimentacoesEstoque.$inferSelect;
export type NewMovimentacaoEstoque = typeof movimentacoesEstoque.$inferInsert;

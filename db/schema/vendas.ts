import {
  pgTable,
  pgEnum,
  text,
  timestamp,
  boolean,
  uuid,
  numeric,
  integer,
  date,
} from 'drizzle-orm/pg-core';
import { clientes } from './clientes';
import { produtos } from './produtos';
import { formasPagamento } from './formas-pagamento';
import { vendedores } from './vendedores';

// ── Enums ────────────────────────────────────────────────────────────────────
export const tipoVendaEnum = pgEnum('tipo_venda', [
  'ORCAMENTO',
  'PRE_VENDA',
  'VENDA',
]);

export const statusVendaEnum = pgEnum('status_venda', [
  'RASCUNHO',
  'AGUARDANDO_APROVACAO',
  'APROVADA',
  'FATURADA',
  'CANCELADA',
]);

// ── Vendas (Cabeçalho) ──────────────────────────────────────────────────────
export const vendas = pgTable('vendas', {
  id: uuid('id').primaryKey().defaultRandom(),
  numero: integer('numero').generatedByDefaultAsIdentity().unique(),

  // Tipo e Status
  tipo: tipoVendaEnum('tipo').notNull().default('ORCAMENTO'),
  status: statusVendaEnum('status').notNull().default('RASCUNHO'),

  // Referências
  clienteId: uuid('cliente_id')
    .references(() => clientes.id, { onDelete: 'restrict' }),
  clienteNome: text('cliente_nome'), // Snapshot do nome para performance em listagens

  // Vendedor (cadastro próprio — vendedores.usuario_id liga ao login do sistema)
  vendedorId: uuid('vendedor_id')
    .references(() => vendedores.id, { onDelete: 'set null' }),
  vendedorNome: text('vendedor_nome'), // Snapshot do nome para histórico

  // Datas
  dataEmissao: timestamp('data_emissao', { withTimezone: true }).notNull().defaultNow(),
  dataValidade: date('data_validade'), // Validade do orçamento
  dataAprovacao: timestamp('data_aprovacao', { withTimezone: true }),
  dataFaturamento: timestamp('data_faturamento', { withTimezone: true }),
  dataCancelamento: timestamp('data_cancelamento', { withTimezone: true }),

  // Pagamento
  formaPagamentoId: uuid('forma_pagamento_id')
    .references(() => formasPagamento.id, { onDelete: 'set null' }),
  condicaoPagamento: text('condicao_pagamento'), // Ex: "30/60/90 dias", "À vista"

  // Valores
  subtotal: numeric('subtotal', { precision: 15, scale: 2 }).notNull().default('0'),
  descontoPercentual: numeric('desconto_percentual', { precision: 8, scale: 4 }).default('0'),
  descontoValor: numeric('desconto_valor', { precision: 15, scale: 2 }).default('0'),
  acrescimo: numeric('acrescimo', { precision: 15, scale: 2 }).default('0'),
  valorFrete: numeric('valor_frete', { precision: 15, scale: 2 }).default('0'),
  valorTotal: numeric('valor_total', { precision: 15, scale: 2 }).notNull().default('0'),

  // Observações
  observacoes: text('observacoes'),
  motivoCancelamento: text('motivo_cancelamento'),

  // Status e controle
  ativo: boolean('ativo').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ── Itens da Venda ──────────────────────────────────────────────────────────
export const vendaItens = pgTable('venda_itens', {
  id: uuid('id').primaryKey().defaultRandom(),

  // Referências
  vendaId: uuid('venda_id')
    .notNull()
    .references(() => vendas.id, { onDelete: 'cascade' }),
  produtoId: uuid('produto_id')
    .notNull()
    .references(() => produtos.id, { onDelete: 'restrict' }),

  // Snapshot do produto (para histórico)
  produtoDescricao: text('produto_descricao').notNull(),
  produtoUnidade: text('produto_unidade').notNull().default('UND'),

  // Quantidades e valores
  quantidade: numeric('quantidade', { precision: 15, scale: 3 }).notNull(),
  precoUnitario: numeric('preco_unitario', { precision: 15, scale: 2 }).notNull(),
  descontoItemPercentual: numeric('desconto_item_percentual', { precision: 8, scale: 4 }).default('0'),
  descontoItemValor: numeric('desconto_item_valor', { precision: 15, scale: 2 }).default('0'),
  valorTotalItem: numeric('valor_total_item', { precision: 15, scale: 2 }).notNull().default('0'),

  // Extras
  observacoes: text('observacoes'),
  ordem: integer('ordem').notNull().default(0),

  // Controle
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// ── Tipos inferidos ──────────────────────────────────────────────────────────
export type Venda = typeof vendas.$inferSelect;
export type NewVenda = typeof vendas.$inferInsert;
export type VendaItem = typeof vendaItens.$inferSelect;
export type NewVendaItem = typeof vendaItens.$inferInsert;

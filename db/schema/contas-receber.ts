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
import { vendas } from './vendas';
import { formasPagamento } from './formas-pagamento';

// ── Enums ────────────────────────────────────────────────────────────────────
export const statusContaReceberEnum = pgEnum('status_conta_receber', [
  'ABERTO',
  'LIQUIDADO',
  'LIQUIDADO_PARCIAL',
  'CANCELADO',
]);

// ── Contas a Receber ─────────────────────────────────────────────────────────
export const contasReceber = pgTable('contas_receber', {
  id: uuid('id').primaryKey().defaultRandom(),
  numero: integer('numero').generatedByDefaultAsIdentity().unique(),

  // Documento / Parcela
  documento: text('documento').notNull(), // Ex: "DUP-0142/01"
  parcela: integer('parcela').notNull().default(1),
  totalParcelas: integer('total_parcelas').notNull().default(1),

  // Origem (venda que gerou o título — pode ser null para lançamentos manuais)
  vendaId: uuid('venda_id')
    .references(() => vendas.id, { onDelete: 'set null' }),
  vendaNumero: integer('venda_numero'), // Snapshot do número da venda

  // Cliente / Devedor
  clienteId: uuid('cliente_id')
    .references(() => clientes.id, { onDelete: 'restrict' }),
  clienteNome: text('cliente_nome'), // Snapshot para performance

  // Forma de Pagamento
  formaPagamentoId: uuid('forma_pagamento_id')
    .references(() => formasPagamento.id, { onDelete: 'set null' }),
  formaPagamentoNome: text('forma_pagamento_nome'), // Snapshot

  // Datas
  dataEmissao: timestamp('data_emissao', { withTimezone: true }).notNull().defaultNow(),
  dataVencimento: date('data_vencimento').notNull(),
  dataLiquidacao: timestamp('data_liquidacao', { withTimezone: true }),
  dataCancelamento: timestamp('data_cancelamento', { withTimezone: true }),

  // Valores
  valorOriginal: numeric('valor_original', { precision: 15, scale: 2 }).notNull().default('0'),
  valorJuros: numeric('valor_juros', { precision: 15, scale: 2 }).default('0'),
  valorMulta: numeric('valor_multa', { precision: 15, scale: 2 }).default('0'),
  valorDesconto: numeric('valor_desconto', { precision: 15, scale: 2 }).default('0'),
  valorPago: numeric('valor_pago', { precision: 15, scale: 2 }).default('0'),
  saldoDevedor: numeric('saldo_devedor', { precision: 15, scale: 2 }).notNull().default('0'),

  // Status
  status: statusContaReceberEnum('status').notNull().default('ABERTO'),

  // Classificação
  categoria: text('categoria').default('Venda'), // Venda, Serviço, Outros

  // Observações
  observacoes: text('observacoes'),
  motivoCancelamento: text('motivo_cancelamento'),

  // Status e controle
  ativo: boolean('ativo').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ── Tipos inferidos ──────────────────────────────────────────────────────────
export type ContaReceber = typeof contasReceber.$inferSelect;
export type NewContaReceber = typeof contasReceber.$inferInsert;

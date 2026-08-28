import {
  pgTable,
  text,
  timestamp,
  boolean,
  uuid,
  varchar,
  pgEnum,
  numeric,
  integer,
} from 'drizzle-orm/pg-core';

// ── Enums ────────────────────────────────────────────────────────────────────
export const tipoPessoaEnum = pgEnum('tipo_pessoa', ['PF', 'PJ']);

// ── Clientes ─────────────────────────────────────────────────────────────────
export const clientes = pgTable('clientes', {
  id: uuid('id').primaryKey().defaultRandom(),
  codigo: integer('codigo').generatedByDefaultAsIdentity().unique(),

  // Identificação
  tipoPessoa: tipoPessoaEnum('tipo_pessoa').notNull().default('PF'),
  nomeRazaoSocial: text('nome_razao_social').notNull(),
  nomeFantasia: text('nome_fantasia'),
  cpfCnpj: varchar('cpf_cnpj', { length: 18 }).unique(),
  rgIe: varchar('rg_ie', { length: 20 }),

  // Endereço
  cep: varchar('cep', { length: 9 }),
  endereco: text('endereco'),
  numero: varchar('numero', { length: 20 }),
  complemento: text('complemento'),
  bairro: text('bairro'),
  cidade: text('cidade'),
  estado: varchar('estado', { length: 2 }),
  ibge: varchar('ibge', { length: 7 }),

  // Contato
  telefone: varchar('telefone', { length: 20 }),
  celular: varchar('celular', { length: 20 }),
  email: text('email'),

  // Comercial
  representanteId: uuid('representante_id'),
  suframa: varchar('suframa', { length: 20 }),
  contribuinte: boolean('contribuinte').default(false),
  classificacao: text('classificacao'),

  // Financeiro
  limiteCredito: numeric('limite_credito', { precision: 15, scale: 2 }).default('0'),
  tabelaPreco: integer('tabela_preco').default(0),

  // Observações
  observacoes: text('observacoes'),

  // Status e controle
  ativo: boolean('ativo').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ── Tipos inferidos ──────────────────────────────────────────────────────────
export type Cliente = typeof clientes.$inferSelect;
export type NewCliente = typeof clientes.$inferInsert;

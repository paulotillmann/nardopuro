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
import { tipoPessoaEnum } from './clientes';

// ── Fornecedores ─────────────────────────────────────────────────────────────
export const fornecedores = pgTable('fornecedores', {
  id: uuid('id').primaryKey().defaultRandom(),
  codigo: integer('codigo').generatedByDefaultAsIdentity().unique(),

  // Identificação
  tipoPessoa: tipoPessoaEnum('tipo_pessoa').notNull().default('PJ'),
  nomeRazaoSocial: text('nome_razao_social').notNull(),
  nomeFantasia: text('nome_fantasia'),
  cpfCnpj: varchar('cpf_cnpj', { length: 18 }).unique(),
  rgIe: varchar('rg_ie', { length: 20 }),
  inscricaoMunicipal: varchar('inscricao_municipal', { length: 20 }),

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
  site: text('site'),
  contatoNome: text('contato_nome'),
  contatoCargo: text('contato_cargo'),

  // Comercial
  categoria: text('categoria'),
  condicaoPagamento: text('condicao_pagamento'),
  prazoEntregaDias: integer('prazo_entrega_dias'),
  freteTipo: text('frete_tipo'),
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
export type Fornecedor = typeof fornecedores.$inferSelect;
export type NewFornecedor = typeof fornecedores.$inferInsert;

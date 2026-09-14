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

// ── Categorias de Produto ────────────────────────────────────────────────────
export const categoriasProduto = pgTable('categorias_produto', {
  id: uuid('id').primaryKey().defaultRandom(),
  codigo: integer('codigo').generatedByDefaultAsIdentity().unique(),
  nome: text('nome').notNull(),
  descricao: text('descricao'),
  ativo: boolean('ativo').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ── Produtos ─────────────────────────────────────────────────────────────────
export const produtos = pgTable('produtos', {
  id: uuid('id').primaryKey().defaultRandom(),
  codigo: integer('codigo').generatedByDefaultAsIdentity().unique(),

  // Identificação
  codigoEan: varchar('codigo_ean', { length: 14 }),
  descricao: text('descricao').notNull(),
  categoriaId: uuid('categoria_id').references(() => categoriasProduto.id, {
    onDelete: 'set null',
  }),
  unidadeMedida: varchar('unidade_medida', { length: 10 }).notNull().default('UND'),
  qtdEmbalagem: integer('qtd_embalagem').default(1),

  // Fiscal
  ncm: varchar('ncm', { length: 10 }),
  cest: varchar('cest', { length: 10 }),
  csosn: varchar('csosn', { length: 5 }),
  cfop: varchar('cfop', { length: 5 }),
  cstPisCofins: varchar('cst_pis_cofins', { length: 5 }),
  classificacaoFiscal: text('classificacao_fiscal'),
  origem: varchar('origem', { length: 1 }).default('0'),

  // Preços
  precoCusto: numeric('preco_custo', { precision: 15, scale: 2 }).default('0'),
  substituicaoTributaria: numeric('substituicao_tributaria', { precision: 15, scale: 4 }).default('0'),
  receitaAliquota: numeric('receita_aliquota', { precision: 15, scale: 4 }).default('0'),
  precoVenda: numeric('preco_venda', { precision: 15, scale: 2 }).default('0'),
  margemLucro: numeric('margem_lucro', { precision: 8, scale: 4 }).default('0'),

  // ICMS
  icmsEstadual: numeric('icms_estadual', { precision: 8, scale: 4 }).default('0'),
  icmsOutrosUf: numeric('icms_outros_uf', { precision: 8, scale: 4 }).default('0'),
  valorIpi: numeric('valor_ipi', { precision: 8, scale: 4 }).default('0'),
  valorCofins: numeric('valor_cofins', { precision: 8, scale: 4 }).default('0'),

  // Estoque
  estoqueAtual: numeric('estoque_atual', { precision: 15, scale: 3 }).default('0'),
  estoqueMinimo: numeric('estoque_minimo', { precision: 15, scale: 3 }).default('0'),
  estoqueCompra: numeric('estoque_compra', { precision: 15, scale: 3 }).default('0'),
  estoqueFarmacia: numeric('estoque_farmacia', { precision: 15, scale: 3 }).default('0'),
  estoqueTester: numeric('estoque_tester', { precision: 15, scale: 3 }).default('0'),
  localizacao: text('localizacao'),

  // Comercial
  precoPromocional: numeric('preco_promocional', { precision: 15, scale: 2 }),
  comissao: numeric('comissao', { precision: 8, scale: 4 }).default('0'),
  marca: text('marca'),
  unidadeModelo: text('unidade_modelo'),

  // Fornecedor
  fornecedorId: uuid('fornecedor_id'),

  // Status e controle
  ativo: boolean('ativo').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ── Tipos inferidos ──────────────────────────────────────────────────────────
export type CategoriaProduto = typeof categoriasProduto.$inferSelect;
export type NewCategoriaProduto = typeof categoriasProduto.$inferInsert;
export type Produto = typeof produtos.$inferSelect;
export type NewProduto = typeof produtos.$inferInsert;

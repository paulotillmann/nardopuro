import {
  pgTable,
  text,
  timestamp,
  boolean,
  uuid,
  integer,
  unique,
} from 'drizzle-orm/pg-core';
import { users } from './auth';

// ── Módulos do Sistema ───────────────────────────────────────────────────────
export const modulosSistema = pgTable('modulos_sistema', {
  id: uuid('id').primaryKey().defaultRandom(),
  nome: text('nome').notNull(),
  slug: text('slug').notNull().unique(),
  icone: text('icone'),
  ordem: integer('ordem').notNull().default(0),
  ativo: boolean('ativo').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ── Telas do Sistema ─────────────────────────────────────────────────────────
export const telasSistema = pgTable('telas_sistema', {
  id: uuid('id').primaryKey().defaultRandom(),
  moduloId: uuid('modulo_id')
    .notNull()
    .references(() => modulosSistema.id, { onDelete: 'cascade' }),
  nome: text('nome').notNull(),
  slug: text('slug').notNull().unique(),
  rota: text('rota').notNull().unique(),
  ordem: integer('ordem').notNull().default(0),
  ativo: boolean('ativo').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ── Perfis de Acesso ─────────────────────────────────────────────────────────
export const perfisAcesso = pgTable('perfis_acesso', {
  id: uuid('id').primaryKey().defaultRandom(),
  codigo: integer('codigo').generatedByDefaultAsIdentity().unique(),
  nome: text('nome').notNull().unique(),
  descricao: text('descricao'),
  ativo: boolean('ativo').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ── Permissões: Perfil → Tela ────────────────────────────────────────────────
export const perfilPermissoes = pgTable(
  'perfil_permissoes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    perfilId: uuid('perfil_id')
      .notNull()
      .references(() => perfisAcesso.id, { onDelete: 'cascade' }),
    telaId: uuid('tela_id')
      .notNull()
      .references(() => telasSistema.id, { onDelete: 'cascade' }),
    podeAcessar: boolean('pode_acessar').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique().on(table.perfilId, table.telaId)],
);

// ── Vínculo Usuário → Perfil (múltiplos perfis por usuário) ──────────────────
export const usuarioPerfis = pgTable(
  'usuario_perfis',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    perfilId: uuid('perfil_id')
      .notNull()
      .references(() => perfisAcesso.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique().on(table.userId, table.perfilId)],
);

// ── Tipos inferidos ──────────────────────────────────────────────────────────
export type ModuloSistema = typeof modulosSistema.$inferSelect;
export type TelaSistema = typeof telasSistema.$inferSelect;
export type PerfilAcesso = typeof perfisAcesso.$inferSelect;
export type PerfilPermissao = typeof perfilPermissoes.$inferSelect;
export type UsuarioPerfil = typeof usuarioPerfis.$inferSelect;

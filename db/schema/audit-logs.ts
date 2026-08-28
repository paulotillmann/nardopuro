import {
  pgTable,
  text,
  timestamp,
  uuid,
  jsonb,
} from 'drizzle-orm/pg-core';

// ── Audit Logs ───────────────────────────────────────────────────────────────
export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').primaryKey().defaultRandom(),

  // O que aconteceu
  tabela: text('tabela').notNull(),
  registroId: text('registro_id'),
  acao: text('acao').notNull(), // INSERT, UPDATE, DELETE, LOGIN, LOGOFF

  // Dados (snapshots)
  dadosAntigos: jsonb('dados_antigos'),
  dadosNovos: jsonb('dados_novos'),
  camposAlterados: text('campos_alterados').array(),

  // Quem fez
  userId: text('user_id'),
  userName: text('user_name'),
  userEmail: text('user_email'),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),

  // Quando
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// ── Tipos inferidos ──────────────────────────────────────────────────────────
export type AuditLog = typeof auditLogs.$inferSelect;
export type NewAuditLog = typeof auditLogs.$inferInsert;

import {
  pgTable,
  pgEnum,
  text,
  timestamp,
  boolean,
  uuid,
  integer,
} from 'drizzle-orm/pg-core';
import { clientes } from './clientes';
import { users } from './auth';

// ── Enums ────────────────────────────────────────────────────────────────────
// Os sete primeiros valores são das OS técnicas; os seis seguintes vieram com o
// atendimento de Vendas e Financeiro no agente de WhatsApp. Como não existe uma
// coluna `setor`, é este enum que diz de qual área é a OS — a deduplicação de
// chamados só roda sobre os tipos técnicos.
export const tipoServicoEnum = pgEnum('tipo_servico', [
  'SUPORTE_TECNICO',
  'MANUTENCAO_PREVENTIVA',
  'INSTALACAO_REDE',
  'MONTAGEM_UPGRADE',
  'DESENVOLVIMENTO',
  'CABEAMENTO',
  'CONSULTORIA',
  'ORCAMENTO',
  'VENDA_EQUIPAMENTO',
  'LOCACAO',
  'FINANCEIRO_BOLETO',
  'FINANCEIRO_NOTA_FISCAL',
  'FINANCEIRO_PAGAMENTO',
]);

export const statusOSEnum = pgEnum('status_os', [
  'ABERTO',
  'EM_ANDAMENTO',
  'AGUARDANDO_CLIENTE',
  'CONCLUIDO',
  'FECHADO',
  'CANCELADO',
]);

export const prioridadeOSEnum = pgEnum('prioridade_os', [
  'BAIXA',
  'MEDIA',
  'ALTA',
  'URGENTE',
]);

// ── Ordens de Serviço ────────────────────────────────────────────────────────
export const ordensServico = pgTable('ordens_servico', {
  id: uuid('id').primaryKey().defaultRandom(),
  numero: integer('numero').generatedByDefaultAsIdentity().unique(),

  // Identificação
  titulo: text('titulo').notNull(),
  descricao: text('descricao'),

  // Classificação
  tipoServico: tipoServicoEnum('tipo_servico').notNull().default('SUPORTE_TECNICO'),
  status: statusOSEnum('status').notNull().default('ABERTO'),
  prioridade: prioridadeOSEnum('prioridade').notNull().default('MEDIA'),

  // Cliente vinculado
  clienteId: uuid('cliente_id')
    .references(() => clientes.id, { onDelete: 'restrict' }),
  clienteNome: text('cliente_nome'),

  // Técnico responsável (1 por OS)
  tecnicoId: text('tecnico_id')
    .references(() => users.id, { onDelete: 'set null' }),
  tecnicoNome: text('tecnico_nome'),

  // Contato no cliente
  contatoNome: text('contato_nome'),
  contatoTelefone: text('contato_telefone'),

  // Datas do fluxo
  dataAbertura: timestamp('data_abertura', { withTimezone: true }).notNull().defaultNow(),
  dataInicioAtendimento: timestamp('data_inicio_atendimento', { withTimezone: true }),
  dataConclusao: timestamp('data_conclusao', { withTimezone: true }),
  dataFechamento: timestamp('data_fechamento', { withTimezone: true }),
  dataCancelamento: timestamp('data_cancelamento', { withTimezone: true }),

  // Resolução
  solucaoAplicada: text('solucao_aplicada'),
  observacoesInternas: text('observacoes_internas'),
  motivoCancelamento: text('motivo_cancelamento'),

  // Kanban
  ordemKanban: integer('ordem_kanban').notNull().default(0),

  // Status e controle
  ativo: boolean('ativo').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ── Histórico de Status da OS ────────────────────────────────────────────────
export const osHistorico = pgTable('os_historico', {
  id: uuid('id').primaryKey().defaultRandom(),

  // Referência à OS
  osId: uuid('os_id')
    .notNull()
    .references(() => ordensServico.id, { onDelete: 'cascade' }),

  // Mudança de status
  statusAnterior: statusOSEnum('status_anterior'),
  statusNovo: statusOSEnum('status_novo').notNull(),
  observacao: text('observacao'),

  // Quem fez a mudança
  userId: text('user_id')
    .references(() => users.id, { onDelete: 'set null' }),
  userName: text('user_name'),

  // Controle
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// ── Notificações de nova OS enviadas no WhatsApp ─────────────────────────────
// Preenchida pela Edge Function `notifica-nova-os`, disparada pelo trigger
// `trg_nova_os_notifica` em ordens_servico. Uma linha por destinatário.
export const osNotificacoes = pgTable('os_notificacoes', {
  id: uuid('id').primaryKey().defaultRandom(),

  osId: uuid('os_id')
    .notNull()
    .references(() => ordensServico.id, { onDelete: 'cascade' }),
  osNumero: integer('os_numero'),

  // Destinatário
  userId: text('user_id').references(() => users.id, { onDelete: 'set null' }),
  userNome: text('user_nome'),
  telefone: text('telefone'),

  // Resultado do envio: ENVIADO | ERRO | SEM_TELEFONE
  status: text('status').notNull(),
  erro: text('erro'),
  providerId: text('provider_id'),

  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// ── Tipos inferidos ──────────────────────────────────────────────────────────
export type OrdemServico = typeof ordensServico.$inferSelect;
export type NewOrdemServico = typeof ordensServico.$inferInsert;
export type OSHistorico = typeof osHistorico.$inferSelect;
export type NewOSHistorico = typeof osHistorico.$inferInsert;
export type OSNotificacao = typeof osNotificacoes.$inferSelect;
export type NewOSNotificacao = typeof osNotificacoes.$inferInsert;

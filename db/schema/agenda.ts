import {
  pgTable,
  pgEnum,
  text,
  timestamp,
  boolean,
  uuid,
  integer,
  index,
} from 'drizzle-orm/pg-core';
import { users } from './auth';

// ── Enums ────────────────────────────────────────────────────────────────────
// O tipo é apenas uma etiqueta (cor + ícone): os quatro se comportam igual em
// relação a data/hora. Quem separa tarefa de anotação na tela é o ícone, não
// uma regra de negócio diferente.
export const tipoEventoAgendaEnum = pgEnum('tipo_evento_agenda', [
  'COMPROMISSO',
  'REUNIAO',
  'ANOTACAO',
  'TAREFA',
]);

// ── Eventos da Agenda ────────────────────────────────────────────────────────
// Agenda estritamente pessoal: toda leitura e escrita é filtrada por
// `usuario_id`, que vem sempre da sessão — nunca do formulário.
export const agendaEventos = pgTable(
  'agenda_eventos',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    numero: integer('numero').generatedByDefaultAsIdentity().unique(),

    // Identificação
    titulo: text('titulo').notNull(),
    detalhes: text('detalhes'),
    tipo: tipoEventoAgendaEnum('tipo').notNull().default('COMPROMISSO'),

    // Onde / com quem
    local: text('local'),
    pessoa: text('pessoa'),

    // Período
    dataInicio: timestamp('data_inicio', { withTimezone: true }).notNull(),
    dataFim: timestamp('data_fim', { withTimezone: true }).notNull(),

    // Lembrete (gravado e exibido; o disparo é responsabilidade de outro job)
    lembrarEm: timestamp('lembrar_em', { withTimezone: true }),

    // Conclusão
    concluido: boolean('concluido').notNull().default(false),
    dataConclusao: timestamp('data_conclusao', { withTimezone: true }),

    // Carimbo do lembrete de 30 minutos. É isto que torna o envio idempotente:
    // o cron roda de minuto em minuto e só considera evento com a coluna nula.
    lembreteEnviadoEm: timestamp('lembrete_enviado_em', { withTimezone: true }),

    // Dono do evento
    usuarioId: text('usuario_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),

    // Controle
    ativo: boolean('ativo').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    // A tela carrega sempre "meus eventos deste mês" — este é o índice que serve
    // tanto o calendário quanto a grade.
    index('agenda_eventos_usuario_data_idx').on(table.usuarioId, table.dataInicio),
  ],
);

// ── Log dos lembretes enviados ───────────────────────────────────────────────
// Espelha `os_notificacoes`: uma linha por tentativa de envio, com o motivo da
// falha quando houver. É por aqui que se descobre por que alguém não recebeu.
export const agendaNotificacoes = pgTable('agenda_notificacoes', {
  id: uuid('id').primaryKey().defaultRandom(),

  eventoId: uuid('evento_id')
    .notNull()
    .references(() => agendaEventos.id, { onDelete: 'cascade' }),
  eventoTitulo: text('evento_titulo'),
  eventoInicio: timestamp('evento_inicio', { withTimezone: true }),

  // Destinatário
  usuarioId: text('usuario_id').references(() => users.id, { onDelete: 'set null' }),
  usuarioNome: text('usuario_nome'),
  telefone: text('telefone'),

  // Resultado do envio: ENVIADO | ERRO | SEM_TELEFONE
  status: text('status').notNull(),
  erro: text('erro'),
  providerId: text('provider_id'),

  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export type AgendaEvento = typeof agendaEventos.$inferSelect;
export type NovoAgendaEvento = typeof agendaEventos.$inferInsert;
export type AgendaNotificacao = typeof agendaNotificacoes.$inferSelect;

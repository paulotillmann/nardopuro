'use server';

import { db } from '@/lib/db/client';
import { agendaEventos, type AgendaEvento } from '@/db/schema/agenda';
import { auditLogs } from '@/db/schema/audit-logs';
import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';
import { eq, and, asc } from 'drizzle-orm';
import type {
  AgendaEventoFormData,
  AgendaEventoRow,
  AgendaKPIs,
  AgendaResponse,
} from '@/components/agenda/types';

// ── Helpers ──────────────────────────────────────────────────────────────────

/**
 * A agenda é pessoal: sem sessão não há o que listar nem onde gravar. Toda
 * action começa por aqui e usa o `userId` retornado como dono do registro —
 * o formulário nunca envia esse campo.
 */
async function getActor() {
  const reqHeaders = await headers();
  const session = await auth.api.getSession({ headers: reqHeaders });

  if (!session?.user) return null;

  return {
    userId: session.user.id,
    userName: session.user.name || session.user.email,
    userEmail: session.user.email,
    ipAddress:
      reqHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      reqHeaders.get('x-real-ip') ||
      '::1',
    userAgent: reqHeaders.get('user-agent') || 'Browser',
  };
}

const EMPTY_KPIS: AgendaKPIs = {
  total: 0,
  compromissos: 0,
  reunioes: 0,
  anotacoes: 0,
  tarefas: 0,
  tarefasPendentes: 0,
};

const SESSAO_EXPIRADA = 'Sessão expirada. Faça login novamente.';
const NAO_ENCONTRADO = 'Compromisso não encontrado na sua agenda.';

function calcularKPIs(rows: AgendaEventoRow[]): AgendaKPIs {
  const kpis: AgendaKPIs = { ...EMPTY_KPIS, total: rows.length };

  for (const ev of rows) {
    if (ev.tipo === 'COMPROMISSO') kpis.compromissos++;
    else if (ev.tipo === 'REUNIAO') kpis.reunioes++;
    else if (ev.tipo === 'ANOTACAO') kpis.anotacoes++;
    else if (ev.tipo === 'TAREFA') {
      kpis.tarefas++;
      if (!ev.concluido) kpis.tarefasPendentes++;
    }
  }

  return kpis;
}

/**
 * Converte o valor de `<input type="datetime-local">` (`YYYY-MM-DDTHH:mm`, sem
 * fuso) para Date no fuso local do servidor. Strings já com offset passam
 * direto pelo construtor.
 */
function parseDateTimeLocal(value: string | null | undefined): Date | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const date = new Date(trimmed);
  return isNaN(date.getTime()) ? null : date;
}

function validarFormulario(formData: AgendaEventoFormData): string | null {
  if (!formData.titulo?.trim()) return 'O título é obrigatório.';

  const inicio = parseDateTimeLocal(formData.dataInicio);
  if (!inicio) return 'A data e hora de início são obrigatórias.';

  const fim = parseDateTimeLocal(formData.dataFim);
  if (!fim) return 'A data e hora de término são obrigatórias.';

  if (fim < inicio) return 'O término não pode ser anterior ao início.';

  return null;
}

function montarValores(formData: AgendaEventoFormData) {
  return {
    titulo: formData.titulo.trim(),
    detalhes: formData.detalhes?.trim() || null,
    tipo: formData.tipo,
    local: formData.local?.trim() || null,
    pessoa: formData.pessoa?.trim() || null,
    dataInicio: parseDateTimeLocal(formData.dataInicio)!,
    dataFim: parseDateTimeLocal(formData.dataFim)!,
  };
}

// ── Queries ──────────────────────────────────────────────────────────────────

/**
 * Lista os eventos do usuário logado (agenda inteira) com os KPIs do topo.
 * O recorte por mês/dia acontece no cliente, que já precisa da lista completa
 * para pintar o calendário ao trocar de mês sem novo round-trip.
 */
export async function getEventosAgendaAction(): Promise<AgendaResponse> {
  try {
    const actor = await getActor();
    if (!actor) {
      return { success: false, data: [], kpis: EMPTY_KPIS, error: SESSAO_EXPIRADA };
    }

    const rows = await db
      .select()
      .from(agendaEventos)
      .where(and(eq(agendaEventos.usuarioId, actor.userId), eq(agendaEventos.ativo, true)))
      .orderBy(asc(agendaEventos.dataInicio));

    return { success: true, data: rows, kpis: calcularKPIs(rows) };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Erro ao carregar a agenda.';
    return { success: false, data: [], kpis: EMPTY_KPIS, error: msg };
  }
}

// ── Mutations ────────────────────────────────────────────────────────────────

export async function createEventoAgendaAction(
  formData: AgendaEventoFormData,
): Promise<{ success: boolean; data?: AgendaEvento; error?: string }> {
  try {
    const actor = await getActor();
    if (!actor) return { success: false, error: SESSAO_EXPIRADA };

    const erro = validarFormulario(formData);
    if (erro) return { success: false, error: erro };

    const concluido = formData.concluido ?? false;

    const [inserted] = await db
      .insert(agendaEventos)
      .values({
        ...montarValores(formData),
        concluido,
        dataConclusao: concluido ? new Date() : null,
        usuarioId: actor.userId,
      })
      .returning();

    await db.insert(auditLogs).values({
      tabela: 'agenda_eventos',
      registroId: inserted.id,
      acao: 'INSERT',
      dadosNovos: inserted,
      userId: actor.userId,
      userName: actor.userName,
      userEmail: actor.userEmail,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    return { success: true, data: inserted };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Erro ao criar o compromisso.';
    return { success: false, error: msg };
  }
}

export async function updateEventoAgendaAction(
  id: string,
  formData: AgendaEventoFormData,
): Promise<{ success: boolean; data?: AgendaEvento; error?: string }> {
  try {
    const actor = await getActor();
    if (!actor) return { success: false, error: SESSAO_EXPIRADA };

    const erro = validarFormulario(formData);
    if (erro) return { success: false, error: erro };

    // O `usuarioId` no WHERE é o que impede editar evento de outra pessoa.
    const [anterior] = await db
      .select()
      .from(agendaEventos)
      .where(and(eq(agendaEventos.id, id), eq(agendaEventos.usuarioId, actor.userId)))
      .limit(1);

    if (!anterior) return { success: false, error: NAO_ENCONTRADO };

    const concluido = formData.concluido ?? anterior.concluido;

    const [updated] = await db
      .update(agendaEventos)
      .set({
        ...montarValores(formData),
        concluido,
        dataConclusao: concluido ? (anterior.dataConclusao ?? new Date()) : null,
        updatedAt: new Date(),
      })
      .where(and(eq(agendaEventos.id, id), eq(agendaEventos.usuarioId, actor.userId)))
      .returning();

    await db.insert(auditLogs).values({
      tabela: 'agenda_eventos',
      registroId: id,
      acao: 'UPDATE',
      dadosAntigos: anterior,
      dadosNovos: updated,
      userId: actor.userId,
      userName: actor.userName,
      userEmail: actor.userEmail,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    return { success: true, data: updated };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Erro ao atualizar o compromisso.';
    return { success: false, error: msg };
  }
}

/** Marca/desmarca a conclusão sem abrir o formulário (checkbox da grade). */
export async function toggleConcluidoAgendaAction(
  id: string,
  concluido: boolean,
): Promise<{ success: boolean; error?: string }> {
  try {
    const actor = await getActor();
    if (!actor) return { success: false, error: SESSAO_EXPIRADA };

    const [updated] = await db
      .update(agendaEventos)
      .set({
        concluido,
        dataConclusao: concluido ? new Date() : null,
        updatedAt: new Date(),
      })
      .where(and(eq(agendaEventos.id, id), eq(agendaEventos.usuarioId, actor.userId)))
      .returning();

    if (!updated) return { success: false, error: NAO_ENCONTRADO };

    return { success: true };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Erro ao atualizar o compromisso.';
    return { success: false, error: msg };
  }
}

/** Exclusão lógica — mantém o registro para o log de auditoria. */
export async function deleteEventoAgendaAction(
  id: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const actor = await getActor();
    if (!actor) return { success: false, error: SESSAO_EXPIRADA };

    const [anterior] = await db
      .select()
      .from(agendaEventos)
      .where(and(eq(agendaEventos.id, id), eq(agendaEventos.usuarioId, actor.userId)))
      .limit(1);

    if (!anterior) return { success: false, error: NAO_ENCONTRADO };

    await db
      .update(agendaEventos)
      .set({ ativo: false, updatedAt: new Date() })
      .where(and(eq(agendaEventos.id, id), eq(agendaEventos.usuarioId, actor.userId)));

    await db.insert(auditLogs).values({
      tabela: 'agenda_eventos',
      registroId: id,
      acao: 'DELETE',
      dadosAntigos: anterior,
      userId: actor.userId,
      userName: actor.userName,
      userEmail: actor.userEmail,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    return { success: true };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Erro ao excluir o compromisso.';
    return { success: false, error: msg };
  }
}

/** Exclusão em lote a partir da seleção por checkbox da grade. */
export async function deleteEventosAgendaAction(
  ids: string[],
): Promise<{ success: boolean; count: number; error?: string }> {
  try {
    let count = 0;
    for (const id of ids) {
      const res = await deleteEventoAgendaAction(id);
      if (res.success) count++;
    }

    return { success: true, count };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Erro ao excluir os compromissos.';
    return { success: false, count: 0, error: msg };
  }
}

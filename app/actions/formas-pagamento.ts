'use server';

import { db } from '@/lib/db/client';
import { formasPagamento, type FormaPagamento } from '@/db/schema/formas-pagamento';
import { auditLogs } from '@/db/schema/audit-logs';
import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';
import { eq, desc } from 'drizzle-orm';
import type { FormaPagamentoFormData, FormasPagamentoResponse } from '@/components/formas-pagamento/types';

/**
 * Obtém o usuário da sessão atual e cabeçalhos para trilha de auditoria
 */
async function getAuditActor() {
  const reqHeaders = await headers();
  let currentUserId: string | null = null;
  let currentUserName: string = 'Sistema / Usuário';
  let currentUserEmail: string = 'usuario@tiinformatica.com.br';

  try {
    const session = await auth.api.getSession({ headers: reqHeaders });
    if (session?.user) {
      currentUserId = session.user.id;
      currentUserName = session.user.name || session.user.email;
      currentUserEmail = session.user.email;
    }
  } catch {
    // continua com fallback se não autenticado
  }

  const ipAddress =
    reqHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    reqHeaders.get('x-real-ip') ||
    '::1';
  const userAgent = reqHeaders.get('user-agent') || 'Browser';

  return { currentUserId, currentUserName, currentUserEmail, ipAddress, userAgent };
}

/**
 * Consulta todas as formas de pagamento com KPIs
 */
export async function getFormasPagamentoAction(): Promise<FormasPagamentoResponse> {
  try {
    const data = await db
      .select()
      .from(formasPagamento)
      .orderBy(desc(formasPagamento.createdAt));

    let total = data.length;
    let ativos = 0;
    let inativos = 0;

    for (const fp of data) {
      if (fp.ativo) ativos++;
      else inativos++;
    }

    return {
      success: true,
      data,
      kpis: { total, ativos, inativos },
    };
  } catch (err: unknown) {
    console.error('[getFormasPagamentoAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar formas de pagamento.';
    return {
      success: false,
      data: [],
      kpis: { total: 0, ativos: 0, inativos: 0 },
      error: errorMsg,
    };
  }
}

/**
 * Cria uma nova forma de pagamento com registro em auditoria
 */
export async function createFormaPagamentoAction(
  formData: FormaPagamentoFormData,
): Promise<{ success: boolean; data?: FormaPagamento; error?: string }> {
  try {
    const nome = formData.nome?.trim();
    if (!nome) {
      return { success: false, error: 'Nome da forma de pagamento é obrigatório.' };
    }

    const actor = await getAuditActor();

    const [inserted] = await db
      .insert(formasPagamento)
      .values({
        nome,
        descricao: formData.descricao?.trim() || null,
        tipo: formData.tipo?.trim() || null,
        prazo: formData.prazo ?? 0,
        parcelas: formData.parcelas ?? 1,
        acrescimoPercentual: formData.acrescimoPercentual || '0',
        descontoPercentual: formData.descontoPercentual || '0',
        ativo: formData.ativo ?? true,
      })
      .returning();

    // Audit log
    await db.insert(auditLogs).values({
      tabela: 'formas_pagamento',
      registroId: inserted.id,
      acao: 'INSERT',
      dadosNovos: inserted,
      userId: actor.currentUserId,
      userName: actor.currentUserName,
      userEmail: actor.currentUserEmail,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    return { success: true, data: inserted };
  } catch (err: unknown) {
    console.error('[createFormaPagamentoAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao cadastrar forma de pagamento.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Atualiza uma forma de pagamento existente
 */
export async function updateFormaPagamentoAction(
  id: string,
  formData: FormaPagamentoFormData,
): Promise<{ success: boolean; error?: string }> {
  try {
    const nome = formData.nome?.trim();
    if (!nome) {
      return { success: false, error: 'Nome da forma de pagamento é obrigatório.' };
    }

    const actor = await getAuditActor();

    // Buscar dados antigos para auditoria
    const [old] = await db
      .select()
      .from(formasPagamento)
      .where(eq(formasPagamento.id, id))
      .limit(1);

    if (!old) {
      return { success: false, error: 'Forma de pagamento não encontrada.' };
    }

    const [updated] = await db
      .update(formasPagamento)
      .set({
        nome,
        descricao: formData.descricao?.trim() || null,
        tipo: formData.tipo?.trim() || null,
        prazo: formData.prazo ?? 0,
        parcelas: formData.parcelas ?? 1,
        acrescimoPercentual: formData.acrescimoPercentual || '0',
        descontoPercentual: formData.descontoPercentual || '0',
        ativo: formData.ativo ?? true,
        updatedAt: new Date(),
      })
      .where(eq(formasPagamento.id, id))
      .returning();

    // Audit log
    await db.insert(auditLogs).values({
      tabela: 'formas_pagamento',
      registroId: id,
      acao: 'UPDATE',
      dadosAntigos: old,
      dadosNovos: updated,
      userId: actor.currentUserId,
      userName: actor.currentUserName,
      userEmail: actor.currentUserEmail,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    return { success: true };
  } catch (err: unknown) {
    console.error('[updateFormaPagamentoAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao atualizar forma de pagamento.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Ativar/Inativar forma de pagamento
 */
export async function toggleStatusFormaPagamentoAction(
  id: string,
  novoStatus: boolean,
): Promise<{ success: boolean; error?: string }> {
  try {
    const actor = await getAuditActor();

    await db
      .update(formasPagamento)
      .set({ ativo: novoStatus, updatedAt: new Date() })
      .where(eq(formasPagamento.id, id));

    await db.insert(auditLogs).values({
      tabela: 'formas_pagamento',
      registroId: id,
      acao: 'UPDATE',
      dadosNovos: { ativo: novoStatus },
      camposAlterados: ['ativo'],
      userId: actor.currentUserId,
      userName: actor.currentUserName,
      userEmail: actor.currentUserEmail,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    return { success: true };
  } catch (err: unknown) {
    console.error('[toggleStatusFormaPagamentoAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao alterar status.';
    return { success: false, error: errorMsg };
  }
}

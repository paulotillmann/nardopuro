'use server';

import { db } from '@/lib/db/client';
import { ordensServico, osHistorico } from '@/db/schema/ordens-servico';
import { clientes } from '@/db/schema/clientes';
import { users } from '@/db/schema/auth';
import { auditLogs } from '@/db/schema/audit-logs';
import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';
import { eq, desc, sql, and } from 'drizzle-orm';
import type {
  OSFormData,
  OrdensServicoResponse,
  OSRow,
  OSComHistorico,
  OSKPIs,
  StatusOS,
  ClienteOption,
  TecnicoOption,
} from '@/components/ordens-servico/types';

// ── Helpers ──────────────────────────────────────────────────────────────────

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
    // continua com fallback
  }

  const ipAddress =
    reqHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    reqHeaders.get('x-real-ip') ||
    '::1';
  const userAgent = reqHeaders.get('user-agent') || 'Browser';

  return { currentUserId, currentUserName, currentUserEmail, ipAddress, userAgent };
}

// Status permitidos para transição
const TRANSICOES_VALIDAS: Record<StatusOS, StatusOS[]> = {
  ABERTO: ['EM_ANDAMENTO', 'CANCELADO'],
  EM_ANDAMENTO: ['AGUARDANDO_CLIENTE', 'CONCLUIDO', 'CANCELADO'],
  AGUARDANDO_CLIENTE: ['EM_ANDAMENTO', 'CONCLUIDO', 'CANCELADO'],
  CONCLUIDO: ['EM_ANDAMENTO', 'CANCELADO'],
  FECHADO: ['CONCLUIDO'],
  CANCELADO: [],
};

// ── Queries ──────────────────────────────────────────────────────────────────

/**
 * Lista todas as OS ativas com KPIs
 */
export async function getOrdensServicoAction(): Promise<OrdensServicoResponse> {
  try {
    const rows = await db
      .select({
        id: ordensServico.id,
        numero: ordensServico.numero,
        titulo: ordensServico.titulo,
        descricao: ordensServico.descricao,
        tipoServico: ordensServico.tipoServico,
        status: ordensServico.status,
        prioridade: ordensServico.prioridade,
        clienteId: ordensServico.clienteId,
        clienteNome: ordensServico.clienteNome,
        tecnicoId: ordensServico.tecnicoId,
        tecnicoNome: ordensServico.tecnicoNome,
        contatoNome: ordensServico.contatoNome,
        contatoTelefone: ordensServico.contatoTelefone,
        dataAbertura: ordensServico.dataAbertura,
        dataInicioAtendimento: ordensServico.dataInicioAtendimento,
        dataConclusao: ordensServico.dataConclusao,
        dataFechamento: ordensServico.dataFechamento,
        dataCancelamento: ordensServico.dataCancelamento,
        solucaoAplicada: ordensServico.solucaoAplicada,
        observacoesInternas: ordensServico.observacoesInternas,
        motivoCancelamento: ordensServico.motivoCancelamento,
        ordemKanban: ordensServico.ordemKanban,
        ativo: ordensServico.ativo,
        createdAt: ordensServico.createdAt,
        updatedAt: ordensServico.updatedAt,
      })
      .from(ordensServico)
      .where(eq(ordensServico.ativo, true))
      .orderBy(ordensServico.ordemKanban, desc(ordensServico.createdAt));

    const data: OSRow[] = rows;

    // KPIs
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    let total = 0, abertas = 0, emAndamento = 0, aguardandoCliente = 0;
    let concluidasHoje = 0, canceladas = 0, fechadas = 0;

    for (const r of data) {
      total++;
      if (r.status === 'ABERTO') abertas++;
      else if (r.status === 'EM_ANDAMENTO') emAndamento++;
      else if (r.status === 'AGUARDANDO_CLIENTE') aguardandoCliente++;
      else if (r.status === 'CONCLUIDO') {
        if (r.dataConclusao && new Date(r.dataConclusao) >= todayStart) {
          concluidasHoje++;
        }
      }
      else if (r.status === 'FECHADO') fechadas++;
      else if (r.status === 'CANCELADO') canceladas++;
    }

    return {
      success: true,
      data,
      kpis: {
        total,
        abertas,
        emAndamento,
        aguardandoCliente,
        concluidasHoje,
        canceladas,
        fechadas,
      },
    };
  } catch (err: unknown) {
    console.error('[getOrdensServicoAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar ordens de serviço.';
    return {
      success: false,
      data: [],
      kpis: { total: 0, abertas: 0, emAndamento: 0, aguardandoCliente: 0, concluidasHoje: 0, canceladas: 0, fechadas: 0 },
      error: errorMsg,
    };
  }
}

/**
 * Busca OS por ID com histórico de status
 */
export async function getOrdemServicoByIdAction(
  id: string,
): Promise<{ success: boolean; data?: OSComHistorico; error?: string }> {
  try {
    const [os] = await db
      .select()
      .from(ordensServico)
      .where(eq(ordensServico.id, id))
      .limit(1);

    if (!os) {
      return { success: false, error: 'Ordem de serviço não encontrada.' };
    }

    const historico = await db
      .select()
      .from(osHistorico)
      .where(eq(osHistorico.osId, id))
      .orderBy(desc(osHistorico.createdAt));

    return {
      success: true,
      data: { ...os, historico },
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar ordem de serviço.';
    return { success: false, error: errorMsg };
  }
}

// ── Mutations ────────────────────────────────────────────────────────────────

/**
 * Cria uma nova OS
 */
export async function createOrdemServicoAction(
  formData: OSFormData,
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!formData.titulo || formData.titulo.trim().length === 0) {
      return { success: false, error: 'O título da OS é obrigatório.' };
    }

    const actor = await getAuditActor();

    // Calcular próxima posição no Kanban para ABERTO
    const [maxOrdem] = await db
      .select({ max: sql<number>`coalesce(max(${ordensServico.ordemKanban}), 0)` })
      .from(ordensServico)
      .where(and(eq(ordensServico.status, 'ABERTO'), eq(ordensServico.ativo, true)));

    const ordemKanban = (maxOrdem?.max ?? 0) + 1;

    await db.transaction(async (tx) => {
      const [inserted] = await tx
        .insert(ordensServico)
        .values({
          titulo: formData.titulo.trim(),
          descricao: formData.descricao?.trim() || null,
          tipoServico: formData.tipoServico || 'SUPORTE_TECNICO',
          status: 'ABERTO',
          prioridade: formData.prioridade || 'MEDIA',
          clienteId: formData.clienteId || null,
          clienteNome: formData.clienteNome?.trim() || null,
          tecnicoId: formData.tecnicoId || null,
          tecnicoNome: formData.tecnicoNome?.trim() || null,
          contatoNome: formData.contatoNome?.trim() || null,
          contatoTelefone: formData.contatoTelefone?.trim() || null,
          observacoesInternas: formData.observacoesInternas?.trim() || null,
          ordemKanban,
        })
        .returning();

      // Histórico de criação
      await tx.insert(osHistorico).values({
        osId: inserted.id,
        statusNovo: 'ABERTO',
        observacao: 'Ordem de serviço criada',
        userId: actor.currentUserId,
        userName: actor.currentUserName,
      });

      // Audit log
      await tx.insert(auditLogs).values({
        tabela: 'ordens_servico',
        registroId: inserted.id,
        acao: 'INSERT',
        dadosNovos: inserted,
        userId: actor.currentUserId,
        userName: actor.currentUserName,
        userEmail: actor.currentUserEmail,
        ipAddress: actor.ipAddress,
        userAgent: actor.userAgent,
      });
    });

    return { success: true };
  } catch (err: unknown) {
    console.error('[createOrdemServicoAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao criar ordem de serviço.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Atualiza OS existente
 */
export async function updateOrdemServicoAction(
  id: string,
  formData: OSFormData,
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!formData.titulo || formData.titulo.trim().length === 0) {
      return { success: false, error: 'O título da OS é obrigatório.' };
    }

    const actor = await getAuditActor();

    const [existing] = await db
      .select()
      .from(ordensServico)
      .where(eq(ordensServico.id, id))
      .limit(1);

    if (!existing) {
      return { success: false, error: 'Ordem de serviço não encontrada.' };
    }

    if (existing.status === 'FECHADO') {
      return { success: false, error: 'OS fechada não pode ser editada.' };
    }

    if (existing.status === 'CANCELADO') {
      return { success: false, error: 'OS cancelada não pode ser editada.' };
    }

    await db.transaction(async (tx) => {
      await tx
        .update(ordensServico)
        .set({
          titulo: formData.titulo.trim(),
          descricao: formData.descricao?.trim() || null,
          tipoServico: formData.tipoServico || existing.tipoServico,
          prioridade: formData.prioridade || existing.prioridade,
          clienteId: formData.clienteId || null,
          clienteNome: formData.clienteNome?.trim() || null,
          tecnicoId: formData.tecnicoId || null,
          tecnicoNome: formData.tecnicoNome?.trim() || null,
          contatoNome: formData.contatoNome?.trim() || null,
          contatoTelefone: formData.contatoTelefone?.trim() || null,
          observacoesInternas: formData.observacoesInternas?.trim() || null,
          updatedAt: new Date(),
        })
        .where(eq(ordensServico.id, id));

      await tx.insert(auditLogs).values({
        tabela: 'ordens_servico',
        registroId: id,
        acao: 'UPDATE',
        dadosAntigos: existing,
        dadosNovos: { titulo: formData.titulo, tipoServico: formData.tipoServico },
        userId: actor.currentUserId,
        userName: actor.currentUserName,
        userEmail: actor.currentUserEmail,
        ipAddress: actor.ipAddress,
        userAgent: actor.userAgent,
      });
    });

    return { success: true };
  } catch (err: unknown) {
    console.error('[updateOrdemServicoAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao atualizar ordem de serviço.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Altera o status de uma OS (com validação de transição e histórico)
 */
export async function updateStatusOSAction(
  id: string,
  novoStatus: StatusOS,
  observacao?: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const actor = await getAuditActor();

    const [os] = await db
      .select()
      .from(ordensServico)
      .where(eq(ordensServico.id, id))
      .limit(1);

    if (!os) {
      return { success: false, error: 'Ordem de serviço não encontrada.' };
    }

    const statusAtual = os.status as StatusOS;
    const transicoesPermitidas = TRANSICOES_VALIDAS[statusAtual];

    if (!transicoesPermitidas.includes(novoStatus)) {
      return {
        success: false,
        error: `Transição de "${statusAtual}" para "${novoStatus}" não é permitida.`,
      };
    }

    const updateData: Record<string, unknown> = {
      status: novoStatus,
      updatedAt: new Date(),
    };

    // Preencher datas conforme o status
    if (novoStatus === 'EM_ANDAMENTO' && !os.dataInicioAtendimento) {
      updateData.dataInicioAtendimento = new Date();
    } else if (novoStatus === 'CONCLUIDO') {
      updateData.dataConclusao = new Date();
      updateData.solucaoAplicada = observacao || os.solucaoAplicada;
    } else if (novoStatus === 'FECHADO') {
      updateData.dataFechamento = new Date();
    } else if (novoStatus === 'CANCELADO') {
      updateData.dataCancelamento = new Date();
      updateData.motivoCancelamento = observacao || null;
    }

    // Recalcular ordem do Kanban na nova coluna
    const [maxOrdem] = await db
      .select({ max: sql<number>`coalesce(max(${ordensServico.ordemKanban}), 0)` })
      .from(ordensServico)
      .where(and(eq(ordensServico.status, novoStatus), eq(ordensServico.ativo, true)));

    updateData.ordemKanban = (maxOrdem?.max ?? 0) + 1;

    await db.transaction(async (tx) => {
      await tx
        .update(ordensServico)
        .set(updateData)
        .where(eq(ordensServico.id, id));

      // Histórico de mudança de status
      await tx.insert(osHistorico).values({
        osId: id,
        statusAnterior: statusAtual,
        statusNovo: novoStatus,
        observacao: observacao?.trim() || null,
        userId: actor.currentUserId,
        userName: actor.currentUserName,
      });

      // Audit log
      await tx.insert(auditLogs).values({
        tabela: 'ordens_servico',
        registroId: id,
        acao: 'UPDATE',
        dadosAntigos: { status: statusAtual },
        dadosNovos: { status: novoStatus, observacao },
        camposAlterados: ['status'],
        userId: actor.currentUserId,
        userName: actor.currentUserName,
        userEmail: actor.currentUserEmail,
        ipAddress: actor.ipAddress,
        userAgent: actor.userAgent,
      });
    });

    return { success: true };
  } catch (err: unknown) {
    console.error('[updateStatusOSAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao alterar status da OS.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Atualiza posição no Kanban (drag-and-drop)
 */
export async function updateOrdemKanbanAction(
  id: string,
  novoStatus: StatusOS,
  ordemKanban: number,
): Promise<{ success: boolean; error?: string }> {
  try {
    const [os] = await db
      .select()
      .from(ordensServico)
      .where(eq(ordensServico.id, id))
      .limit(1);

    if (!os) {
      return { success: false, error: 'OS não encontrada.' };
    }

    const statusAtual = os.status as StatusOS;

    // Se mudou de coluna, validar transição
    if (statusAtual !== novoStatus) {
      const transicoesPermitidas = TRANSICOES_VALIDAS[statusAtual];
      if (!transicoesPermitidas.includes(novoStatus)) {
        return {
          success: false,
          error: `Não é permitido mover de "${statusAtual}" para "${novoStatus}".`,
        };
      }

      const actor = await getAuditActor();

      const updateData: Record<string, unknown> = {
        status: novoStatus,
        ordemKanban,
        updatedAt: new Date(),
      };

      if (novoStatus === 'EM_ANDAMENTO' && !os.dataInicioAtendimento) {
        updateData.dataInicioAtendimento = new Date();
      } else if (novoStatus === 'CONCLUIDO') {
        updateData.dataConclusao = new Date();
      } else if (novoStatus === 'FECHADO') {
        updateData.dataFechamento = new Date();
      }

      await db.transaction(async (tx) => {
        await tx
          .update(ordensServico)
          .set(updateData)
          .where(eq(ordensServico.id, id));

        await tx.insert(osHistorico).values({
          osId: id,
          statusAnterior: statusAtual,
          statusNovo: novoStatus,
          observacao: 'Movido via Kanban',
          userId: actor.currentUserId,
          userName: actor.currentUserName,
        });
      });
    } else {
      // Apenas reordenar dentro da mesma coluna
      await db
        .update(ordensServico)
        .set({ ordemKanban, updatedAt: new Date() })
        .where(eq(ordensServico.id, id));
    }

    return { success: true };
  } catch (err: unknown) {
    console.error('[updateOrdemKanbanAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao atualizar posição no Kanban.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Soft delete de uma OS
 */
export async function deleteOrdemServicoAction(
  id: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const actor = await getAuditActor();

    const [os] = await db
      .select()
      .from(ordensServico)
      .where(eq(ordensServico.id, id))
      .limit(1);

    if (!os) {
      return { success: false, error: 'Ordem de serviço não encontrada.' };
    }

    await db
      .update(ordensServico)
      .set({ ativo: false, updatedAt: new Date() })
      .where(eq(ordensServico.id, id));

    await db.insert(auditLogs).values({
      tabela: 'ordens_servico',
      registroId: id,
      acao: 'DELETE',
      dadosAntigos: os,
      userId: actor.currentUserId,
      userName: actor.currentUserName,
      userEmail: actor.currentUserEmail,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    return { success: true };
  } catch (err: unknown) {
    console.error('[deleteOrdemServicoAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao excluir OS.';
    return { success: false, error: errorMsg };
  }
}

// ── Selects auxiliares ───────────────────────────────────────────────────────

/**
 * Lista técnicos (usuários do sistema) para select
 */
export async function getTecnicosForSelectAction(): Promise<{
  success: boolean;
  data: TecnicoOption[];
  error?: string;
}> {
  try {
    const data = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
      })
      .from(users)
      .orderBy(users.name);

    return { success: true, data };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar técnicos.';
    return { success: false, data: [], error: errorMsg };
  }
}

/**
 * Lista clientes ativos para select
 */
export async function getClientesForOSSelectAction(): Promise<{
  success: boolean;
  data: ClienteOption[];
  error?: string;
}> {
  try {
    const data = await db
      .select({
        id: clientes.id,
        codigo: clientes.codigo,
        nomeRazaoSocial: clientes.nomeRazaoSocial,
        cpfCnpj: clientes.cpfCnpj,
      })
      .from(clientes)
      .where(eq(clientes.ativo, true))
      .orderBy(clientes.nomeRazaoSocial);

    return { success: true, data };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar clientes.';
    return { success: false, data: [], error: errorMsg };
  }
}

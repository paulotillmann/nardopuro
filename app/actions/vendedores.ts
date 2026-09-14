'use server';

import { db } from '@/lib/db/client';
import { vendedores, type Vendedor } from '@/db/schema/vendedores';
import { users } from '@/db/schema/auth';
import { auditLogs } from '@/db/schema/audit-logs';
import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';
import { eq, and, ne, asc, desc } from 'drizzle-orm';
import type {
  VendedorFormData,
  VendedoresResponse,
  UsuarioOption,
} from '@/components/vendedores/types';

// ── Helpers ──────────────────────────────────────────────────────────────────

async function getAuditActor() {
  const reqHeaders = await headers();
  let currentUserId: string | null = null;
  let currentUserName: string = 'Sistema / Usuário';
  let currentUserEmail: string = 'usuario@nardopuro.com.br';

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
 * A FK vendedores.usuario_id não é unique, mas resolverVendedorDoUsuario()
 * em app/actions/vendas.ts faz .limit(1) — dois vendedores no mesmo login
 * fariam a venda pegar um deles arbitrariamente. Bloqueia aqui.
 */
async function usuarioJaVinculado(
  usuarioId: string,
  ignorarVendedorId?: string,
): Promise<string | null> {
  const condicoes = ignorarVendedorId
    ? and(eq(vendedores.usuarioId, usuarioId), ne(vendedores.id, ignorarVendedorId))
    : eq(vendedores.usuarioId, usuarioId);

  const [existente] = await db
    .select({ nome: vendedores.nome })
    .from(vendedores)
    .where(condicoes)
    .limit(1);

  return existente?.nome ?? null;
}

// ── Queries ──────────────────────────────────────────────────────────────────

/**
 * Consulta todos os vendedores com KPIs
 */
export async function getVendedoresAction(): Promise<VendedoresResponse> {
  try {
    const data = await db.select().from(vendedores).orderBy(desc(vendedores.createdAt));

    const total = data.length;
    let ativos = 0;
    let inativos = 0;

    for (const v of data) {
      if (v.ativo) ativos++;
      else inativos++;
    }

    return {
      success: true,
      data,
      kpis: { total, ativos, inativos },
    };
  } catch (err: unknown) {
    console.error('[getVendedoresAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar vendedores.';
    return {
      success: false,
      data: [],
      kpis: { total: 0, ativos: 0, inativos: 0 },
      error: errorMsg,
    };
  }
}

/**
 * Lista enxuta de usuários para o select de vínculo de login.
 * Não usa getUsersAction() de propósito — aquela faz join com perfis e
 * varre a tabela de auditoria atrás do último login.
 */
export async function getUsuariosForSelectAction(): Promise<{
  success: boolean;
  data: UsuarioOption[];
  error?: string;
}> {
  try {
    const rows = await db
      .select({ id: users.id, nome: users.name, email: users.email })
      .from(users)
      .orderBy(asc(users.name));

    return { success: true, data: rows };
  } catch (err: unknown) {
    console.error('[getUsuariosForSelectAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar usuários.';
    return { success: false, data: [], error: errorMsg };
  }
}

// ── Mutations ────────────────────────────────────────────────────────────────

/**
 * Cria um novo vendedor com registro em auditoria
 */
export async function createVendedorAction(
  formData: VendedorFormData,
): Promise<{ success: boolean; data?: Vendedor; error?: string }> {
  try {
    const nome = formData.nome?.trim();
    if (!nome) {
      return { success: false, error: 'Nome do vendedor é obrigatório.' };
    }

    const usuarioId = formData.usuarioId?.trim() || null;
    if (usuarioId) {
      const emUso = await usuarioJaVinculado(usuarioId);
      if (emUso) {
        return {
          success: false,
          error: `Este usuário já está vinculado ao vendedor ${emUso}.`,
        };
      }
    }

    const actor = await getAuditActor();

    const [inserted] = await db
      .insert(vendedores)
      .values({
        nome,
        apelido: formData.apelido?.trim() || null,
        usuarioId,
        cpf: formData.cpf?.trim() || null,
        telefone: formData.telefone?.trim() || null,
        email: formData.email?.trim() || null,
        comissaoPercentual: formData.comissaoPercentual || '0',
        observacoes: formData.observacoes?.trim() || null,
        ativo: formData.ativo ?? true,
      })
      .returning();

    await db.insert(auditLogs).values({
      tabela: 'vendedores',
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
    console.error('[createVendedorAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao cadastrar vendedor.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Atualiza um vendedor existente
 */
export async function updateVendedorAction(
  id: string,
  formData: VendedorFormData,
): Promise<{ success: boolean; error?: string }> {
  try {
    const nome = formData.nome?.trim();
    if (!nome) {
      return { success: false, error: 'Nome do vendedor é obrigatório.' };
    }

    const usuarioId = formData.usuarioId?.trim() || null;
    if (usuarioId) {
      const emUso = await usuarioJaVinculado(usuarioId, id);
      if (emUso) {
        return {
          success: false,
          error: `Este usuário já está vinculado ao vendedor ${emUso}.`,
        };
      }
    }

    const actor = await getAuditActor();

    // Buscar dados antigos para auditoria
    const [old] = await db.select().from(vendedores).where(eq(vendedores.id, id)).limit(1);

    if (!old) {
      return { success: false, error: 'Vendedor não encontrado.' };
    }

    const [updated] = await db
      .update(vendedores)
      .set({
        nome,
        apelido: formData.apelido?.trim() || null,
        usuarioId,
        cpf: formData.cpf?.trim() || null,
        telefone: formData.telefone?.trim() || null,
        email: formData.email?.trim() || null,
        comissaoPercentual: formData.comissaoPercentual || '0',
        observacoes: formData.observacoes?.trim() || null,
        ativo: formData.ativo ?? true,
        updatedAt: new Date(),
      })
      .where(eq(vendedores.id, id))
      .returning();

    await db.insert(auditLogs).values({
      tabela: 'vendedores',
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
    console.error('[updateVendedorAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao atualizar vendedor.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Ativar/Inativar vendedor
 */
export async function toggleStatusVendedorAction(
  id: string,
  novoStatus: boolean,
): Promise<{ success: boolean; error?: string }> {
  try {
    const actor = await getAuditActor();

    await db
      .update(vendedores)
      .set({ ativo: novoStatus, updatedAt: new Date() })
      .where(eq(vendedores.id, id));

    await db.insert(auditLogs).values({
      tabela: 'vendedores',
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
    console.error('[toggleStatusVendedorAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao alterar status.';
    return { success: false, error: errorMsg };
  }
}

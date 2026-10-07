'use server';

import { db } from '@/lib/db/client';
import { vendedores, type Vendedor } from '@/db/schema/vendedores';
import { users } from '@/db/schema/auth';
import { auditLogs } from '@/db/schema/audit-logs';
import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';
import { eq, and, ne, asc, desc, sql } from 'drizzle-orm';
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
    // Adiciona timestamp no query builder para evitar cache estático de SELECT no Hyperdrive
    const data = await db
      .select()
      .from(vendedores)
      .where(sql`${vendedores.id} IS NOT NULL AND ${Date.now()} = ${Date.now()}`)
      .orderBy(asc(vendedores.codigo));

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

function sanitizeComissao(valor?: string | number | null): string {
  if (valor === undefined || valor === null || valor === '') return '0';
  if (typeof valor === 'number') {
    return isNaN(valor) ? '0' : valor.toString();
  }
  let str = String(valor).trim().replace('%', '').trim();
  if (str.includes(',') && str.includes('.')) {
    str = str.replace(/\./g, '').replace(',', '.');
  } else if (str.includes(',')) {
    str = str.replace(',', '.');
  }
  str = str.replace(/[^0-9.-]/g, '').trim();
  const num = parseFloat(str);
  return isNaN(num) ? '0' : num.toString();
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
    const comissaoPercentual = sanitizeComissao(formData.comissaoPercentual);
    const cpf = formData.cpf?.trim() ? formData.cpf.trim().slice(0, 14) : null;
    const telefone = formData.telefone?.trim() ? formData.telefone.trim().slice(0, 20) : null;

    const [inserted] = await db
      .insert(vendedores)
      .values({
        nome,
        apelido: formData.apelido?.trim() || null,
        usuarioId,
        cpf,
        telefone,
        email: formData.email?.trim() || null,
        comissaoPercentual,
        observacoes: formData.observacoes?.trim() || null,
        ativo: formData.ativo !== undefined ? Boolean(formData.ativo) : true,
      })
      .returning();

    try {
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
    } catch (auditErr) {
      console.warn('[createVendedorAction] Falha ao gravar log de auditoria:', auditErr);
    }

    try {
      const { revalidatePath } = await import('next/cache');
      revalidatePath('/vendedores');
      revalidatePath('/comissoes');
      revalidatePath('/dashboard');
    } catch {
      // Revalidação segura
    }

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
): Promise<{ success: boolean; data?: Vendedor; error?: string }> {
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

    const comissaoPercentual = sanitizeComissao(formData.comissaoPercentual);
    const cpf = formData.cpf?.trim() ? formData.cpf.trim().slice(0, 14) : null;
    const telefone = formData.telefone?.trim() ? formData.telefone.trim().slice(0, 20) : null;

    const [updated] = await db
      .update(vendedores)
      .set({
        nome,
        apelido: formData.apelido?.trim() || null,
        usuarioId,
        cpf,
        telefone,
        email: formData.email?.trim() || null,
        comissaoPercentual,
        observacoes: formData.observacoes?.trim() || null,
        ativo: formData.ativo !== undefined ? Boolean(formData.ativo) : true,
        updatedAt: new Date(),
      })
      .where(eq(vendedores.id, id))
      .returning();

    try {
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
    } catch (auditErr) {
      console.warn('[updateVendedorAction] Falha ao gravar log de auditoria:', auditErr);
    }

    try {
      const { revalidatePath } = await import('next/cache');
      revalidatePath('/vendedores');
      revalidatePath('/comissoes');
      revalidatePath('/dashboard');
    } catch {
      // Revalidação segura
    }

    return { success: true, data: updated };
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
): Promise<{ success: boolean; data?: Vendedor; error?: string }> {
  try {
    const actor = await getAuditActor();

    const [updated] = await db
      .update(vendedores)
      .set({ ativo: novoStatus, updatedAt: new Date() })
      .where(eq(vendedores.id, id))
      .returning();

    try {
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
    } catch (auditErr) {
      console.warn('[toggleStatusVendedorAction] Falha ao gravar log de auditoria:', auditErr);
    }

    try {
      const { revalidatePath } = await import('next/cache');
      revalidatePath('/vendedores');
      revalidatePath('/comissoes');
      revalidatePath('/dashboard');
    } catch {
      // Revalidação segura
    }

    return { success: true, data: updated };
  } catch (err: unknown) {
    console.error('[toggleStatusVendedorAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao alterar status.';
    return { success: false, error: errorMsg };
  }
}

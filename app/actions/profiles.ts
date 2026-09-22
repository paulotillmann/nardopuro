'use server';

import { db } from '@/lib/db/client';
import {
  perfisAcesso,
  modulosSistema,
  telasSistema,
  perfilPermissoes,
  usuarioPerfis,
} from '@/db/schema/perfil-acesso';
import { auditLogs } from '@/db/schema/audit-logs';
import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';
import { eq, and, asc, sql, count } from 'drizzle-orm';

export interface TelaItem {
  id: string;
  moduloId: string;
  nome: string;
  slug: string;
  rota: string;
  ordem: number;
  ativo: boolean;
}

export interface ModuloWithTelas {
  id: string;
  nome: string;
  slug: string;
  icone: string | null;
  ordem: number;
  ativo: boolean;
  telas: TelaItem[];
}

export interface ProfileWithStats {
  id: string;
  codigo: number;
  nome: string;
  descricao: string | null;
  ativo: boolean;
  isSystemAdmin: boolean;
  assignedUsersCount: number;
  grantedTelaIds: string[];
}

export interface ProfilesDataResponse {
  success: boolean;
  profiles: ProfileWithStats[];
  modules: ModuloWithTelas[];
  error?: string;
}

/**
 * Garante que os módulos e telas padrão do sistema (incluindo Posição de Estoque)
 * estejam cadastrados no banco de dados para gestão de perfis de acesso.
 */
async function syncDefaultScreens() {
  try {
    // 1. Garantir módulo Estoque
    let estoqueModulo = await db
      .select()
      .from(modulosSistema)
      .where(eq(modulosSistema.slug, 'estoque'))
      .limit(1)
      .then((r) => r[0]);

    if (!estoqueModulo) {
      const [inserted] = await db
        .insert(modulosSistema)
        .values({
          nome: 'Estoque',
          slug: 'estoque',
          icone: 'boxes',
          ordem: 4,
          ativo: true,
        })
        .returning();
      estoqueModulo = inserted;
    }

    if (estoqueModulo) {
      // 2. Garantir tela Posição de Estoque
      const existingPosicao = await db
        .select()
        .from(telasSistema)
        .where(eq(telasSistema.slug, 'posicao-estoque'))
        .limit(1)
        .then((r) => r[0]);

      if (!existingPosicao) {
        await db
          .insert(telasSistema)
          .values({
            moduloId: estoqueModulo.id,
            nome: 'Posição de Estoque',
            slug: 'posicao-estoque',
            rota: '/estoque/posicao',
            ordem: 1,
            ativo: true,
          })
          .onConflictDoNothing();
      }

      // 3. Garantir tela Movimentações de Entrada
      const existingMov = await db
        .select()
        .from(telasSistema)
        .where(eq(telasSistema.slug, 'movimentacoes-estoque'))
        .limit(1)
        .then((r) => r[0]);

      if (!existingMov) {
        await db
          .insert(telasSistema)
          .values({
            moduloId: estoqueModulo.id,
            nome: 'Movimentações de Entrada',
            slug: 'movimentacoes-estoque',
            rota: '/estoque',
            ordem: 2,
            ativo: true,
          })
          .onConflictDoNothing();
      }
    }
  } catch (syncErr) {
    console.warn('[syncDefaultScreens] Aviso ao sincronizar telas padrão:', syncErr);
  }
}

/**
 * Obtém todos os perfis, módulos e telas cadastrados no banco Supabase
 */
export async function getProfilesAndModulesAction(): Promise<ProfilesDataResponse> {
  try {
    // Sincroniza telas e módulos padrão
    await syncDefaultScreens();

    // 1. Buscar todos os perfis ordenados por código
    const allProfiles = await db
      .select()
      .from(perfisAcesso)
      .orderBy(asc(perfisAcesso.codigo));

    // 2. Buscar contagem de usuários vinculados a cada perfil
    const userCounts = await db
      .select({
        perfilId: usuarioPerfis.perfilId,
        total: count(usuarioPerfis.id),
      })
      .from(usuarioPerfis)
      .groupBy(usuarioPerfis.perfilId);

    const countMap = new Map<string, number>();
    for (const uc of userCounts) {
      countMap.set(uc.perfilId, Number(uc.total));
    }

    // 3. Buscar todas as permissões concedidas por perfil
    const allPerms = await db
      .select({
        perfilId: perfilPermissoes.perfilId,
        telaId: perfilPermissoes.telaId,
        podeAcessar: perfilPermissoes.podeAcessar,
      })
      .from(perfilPermissoes)
      .where(eq(perfilPermissoes.podeAcessar, true));

    const permsMap = new Map<string, string[]>();
    for (const p of allPerms) {
      if (!permsMap.has(p.perfilId)) {
        permsMap.set(p.perfilId, []);
      }
      permsMap.get(p.perfilId)!.push(p.telaId);
    }

    // 4. Buscar módulos e telas
    const allModules = await db
      .select()
      .from(modulosSistema)
      .orderBy(asc(modulosSistema.ordem));

    const allTelas = await db
      .select()
      .from(telasSistema)
      .orderBy(asc(telasSistema.ordem));

    // Agrupar telas por módulo
    const modulesWithTelas: ModuloWithTelas[] = allModules.map((mod) => ({
      id: mod.id,
      nome: mod.nome,
      slug: mod.slug,
      icone: mod.icone,
      ordem: mod.ordem,
      ativo: mod.ativo,
      telas: allTelas
        .filter((t) => t.moduloId === mod.id)
        .map((t) => ({
          id: t.id,
          moduloId: t.moduloId,
          nome: t.nome,
          slug: t.slug,
          rota: t.rota,
          ordem: t.ordem,
          ativo: t.ativo,
        })),
    }));

    const allTelaIds = allTelas.map((t) => t.id);

    // Mapear perfis com estatísticas
    const profilesWithStats: ProfileWithStats[] = allProfiles.map((p) => {
      const isSystemAdmin = p.codigo === 1 || p.nome.toUpperCase().includes('ADMIN');
      return {
        id: p.id,
        codigo: p.codigo,
        nome: p.nome,
        descricao: p.descricao,
        ativo: p.ativo,
        isSystemAdmin,
        assignedUsersCount: countMap.get(p.id) || 0,
        grantedTelaIds: isSystemAdmin ? allTelaIds : permsMap.get(p.id) || [],
      };
    });

    return {
      success: true,
      profiles: profilesWithStats,
      modules: modulesWithTelas,
    };
  } catch (err: any) {
    console.error('[getProfilesAndModulesAction] Erro:', err);
    return {
      success: false,
      profiles: [],
      modules: [],
      error: err.message || 'Erro ao carregar dados de perfis e módulos do Supabase.',
    };
  }
}

/**
 * Salva a matriz de permissões de um perfil
 */
export async function saveProfilePermissionsAction(
  perfilId: string,
  telaIds: string[],
): Promise<{ success: boolean; error?: string }> {
  try {
    const reqHeaders = await headers();
    let currentUserId: string | null = null;
    let currentUserName: string | null = null;
    let currentUserEmail: string | null = null;

    try {
      const session = await auth.api.getSession({ headers: reqHeaders });
      if (session?.user) {
        currentUserId = session.user.id;
        currentUserName = session.user.name;
        currentUserEmail = session.user.email;
      }
    } catch {
      // continua mesmo sem sessão
    }

    const [perfil] = await db
      .select()
      .from(perfisAcesso)
      .where(eq(perfisAcesso.id, perfilId))
      .limit(1);

    if (!perfil) {
      return { success: false, error: 'Perfil não encontrado.' };
    }

    // Executa em transação a atualização das permissões
    await db.transaction(async (tx) => {
      // 1. Remover permissões existentes deste perfil
      await tx
        .delete(perfilPermissoes)
        .where(eq(perfilPermissoes.perfilId, perfilId));

      // 2. Inserir as novas permissões
      if (telaIds.length > 0) {
        await tx.insert(perfilPermissoes).values(
          telaIds.map((telaId) => ({
            perfilId,
            telaId,
            podeAcessar: true,
          })),
        );
      }

      // 3. Registrar na trilha de auditoria (audit_logs)
      await tx.insert(auditLogs).values({
        tabela: 'perfil_permissoes',
        registroId: perfilId,
        acao: 'UPDATE',
        dadosNovos: {
          perfil_id: perfilId,
          perfil_nome: perfil.nome,
          telas_concedidas_count: telaIds.length,
          telas_ids: telaIds,
        },
        camposAlterados: ['permissoes_telas'],
        userId: currentUserId,
        userName: currentUserName,
        userEmail: currentUserEmail,
        ipAddress: reqHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() || reqHeaders.get('x-real-ip') || '::1',
        userAgent: reqHeaders.get('user-agent') || 'Browser',
      });
    });

    return { success: true };
  } catch (err: any) {
    console.error('[saveProfilePermissionsAction] Erro:', err);
    return { success: false, error: err.message || 'Erro ao salvar permissões do perfil.' };
  }
}

/**
 * Cria um novo perfil de acesso
 */
export async function createProfileAction(data: {
  nome: string;
  descricao?: string;
  telaIds?: string[];
}): Promise<{ success: boolean; profile?: ProfileWithStats; error?: string }> {
  try {
    const nomeLimpo = data.nome.trim().toUpperCase();
    if (!nomeLimpo) {
      return { success: false, error: 'O nome do perfil é obrigatório.' };
    }

    const reqHeaders = await headers();
    let currentUserId: string | null = null;
    let currentUserName: string | null = null;
    let currentUserEmail: string | null = null;

    try {
      const session = await auth.api.getSession({ headers: reqHeaders });
      if (session?.user) {
        currentUserId = session.user.id;
        currentUserName = session.user.name;
        currentUserEmail = session.user.email;
      }
    } catch {
      // continua
    }

    const result = await db.transaction(async (tx) => {
      // 1. Inserir perfil
      const [newProfile] = await tx
        .insert(perfisAcesso)
        .values({
          nome: nomeLimpo,
          descricao: data.descricao?.trim() || null,
          ativo: true,
        })
        .returning();

      // 2. Inserir permissões selecionadas se houver
      if (data.telaIds && data.telaIds.length > 0) {
        await tx.insert(perfilPermissoes).values(
          data.telaIds.map((telaId) => ({
            perfilId: newProfile.id,
            telaId,
            podeAcessar: true,
          })),
        );
      }

      // 3. Auditoria
      await tx.insert(auditLogs).values({
        tabela: 'perfis_acesso',
        registroId: newProfile.id,
        acao: 'INSERT',
        dadosNovos: {
          id: newProfile.id,
          codigo: newProfile.codigo,
          nome: newProfile.nome,
          descricao: newProfile.descricao,
        },
        userId: currentUserId,
        userName: currentUserName,
        userEmail: currentUserEmail,
        ipAddress: reqHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() || reqHeaders.get('x-real-ip') || '::1',
        userAgent: reqHeaders.get('user-agent') || 'Browser',
      });

      return newProfile;
    });

    return {
      success: true,
      profile: {
        id: result.id,
        codigo: result.codigo,
        nome: result.nome,
        descricao: result.descricao,
        ativo: result.ativo,
        isSystemAdmin: false,
        assignedUsersCount: 0,
        grantedTelaIds: data.telaIds || [],
      },
    };
  } catch (err: any) {
    console.error('[createProfileAction] Erro:', err);
    return { success: false, error: err.message || 'Erro ao criar perfil de acesso.' };
  }
}

/**
 * Atualiza dados cadastrais de um perfil (nome, descrição, status ativo)
 */
export async function updateProfileMetadataAction(
  id: string,
  data: { nome: string; descricao?: string; ativo?: boolean },
): Promise<{ success: boolean; error?: string }> {
  try {
    const nomeLimpo = data.nome.trim().toUpperCase();
    if (!nomeLimpo) {
      return { success: false, error: 'O nome do perfil é obrigatório.' };
    }

    const reqHeaders = await headers();
    let currentUserId: string | null = null;
    let currentUserName: string | null = null;
    let currentUserEmail: string | null = null;

    try {
      const session = await auth.api.getSession({ headers: reqHeaders });
      if (session?.user) {
        currentUserId = session.user.id;
        currentUserName = session.user.name;
        currentUserEmail = session.user.email;
      }
    } catch {
      // continua
    }

    const [oldProfile] = await db
      .select()
      .from(perfisAcesso)
      .where(eq(perfisAcesso.id, id))
      .limit(1);

    if (!oldProfile) {
      return { success: false, error: 'Perfil não encontrado.' };
    }

    await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(perfisAcesso)
        .set({
          nome: nomeLimpo,
          descricao: data.descricao !== undefined ? data.descricao.trim() : oldProfile.descricao,
          ativo: data.ativo !== undefined ? data.ativo : oldProfile.ativo,
          updatedAt: new Date(),
        })
        .where(eq(perfisAcesso.id, id))
        .returning();

      // Auditoria
      await tx.insert(auditLogs).values({
        tabela: 'perfis_acesso',
        registroId: id,
        acao: 'UPDATE',
        dadosAntigos: {
          nome: oldProfile.nome,
          descricao: oldProfile.descricao,
          ativo: oldProfile.ativo,
        },
        dadosNovos: {
          nome: updated.nome,
          descricao: updated.descricao,
          ativo: updated.ativo,
        },
        camposAlterados: ['nome', 'descricao', 'ativo'],
        userId: currentUserId,
        userName: currentUserName,
        userEmail: currentUserEmail,
        ipAddress: reqHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() || reqHeaders.get('x-real-ip') || '::1',
        userAgent: reqHeaders.get('user-agent') || 'Browser',
      });
    });

    return { success: true };
  } catch (err: any) {
    console.error('[updateProfileMetadataAction] Erro:', err);
    return { success: false, error: err.message || 'Erro ao atualizar dados do perfil.' };
  }
}

/**
 * Exclui um perfil customizado (desde que não seja admin e não tenha usuários vinculados)
 */
export async function deleteProfileAction(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const [perfil] = await db
      .select()
      .from(perfisAcesso)
      .where(eq(perfisAcesso.id, id))
      .limit(1);

    if (!perfil) {
      return { success: false, error: 'Perfil não encontrado.' };
    }

    if (perfil.codigo === 1) {
      return { success: false, error: 'O perfil padrão ADMINISTRADOR não pode ser excluído.' };
    }

    const [userCount] = await db
      .select({ total: count(usuarioPerfis.id) })
      .from(usuarioPerfis)
      .where(eq(usuarioPerfis.perfilId, id));

    if (userCount && Number(userCount.total) > 0) {
      return {
        success: false,
        error: `Não é possível excluir: existem ${userCount.total} usuário(s) vinculado(s) a este perfil. Remova os vínculos primeiro.`,
      };
    }

    const reqHeaders = await headers();
    let currentUserId: string | null = null;
    let currentUserName: string | null = null;
    let currentUserEmail: string | null = null;

    try {
      const session = await auth.api.getSession({ headers: reqHeaders });
      if (session?.user) {
        currentUserId = session.user.id;
        currentUserName = session.user.name;
        currentUserEmail = session.user.email;
      }
    } catch {
      // continua
    }

    await db.transaction(async (tx) => {
      // Exclui perfil (cascade deleta as permissões de tela)
      await tx.delete(perfisAcesso).where(eq(perfisAcesso.id, id));

      // Auditoria
      await tx.insert(auditLogs).values({
        tabela: 'perfis_acesso',
        registroId: id,
        acao: 'DELETE',
        dadosAntigos: {
          id: perfil.id,
          codigo: perfil.codigo,
          nome: perfil.nome,
          descricao: perfil.descricao,
        },
        userId: currentUserId,
        userName: currentUserName,
        userEmail: currentUserEmail,
        ipAddress: reqHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() || reqHeaders.get('x-real-ip') || '::1',
        userAgent: reqHeaders.get('user-agent') || 'Browser',
      });
    });

    return { success: true };
  } catch (err: any) {
    console.error('[deleteProfileAction] Erro:', err);
    return { success: false, error: err.message || 'Erro ao excluir perfil de acesso.' };
  }
}

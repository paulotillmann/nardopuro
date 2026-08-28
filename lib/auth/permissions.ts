import { db } from '@/lib/db/client';
import { eq, and, sql } from 'drizzle-orm';
import {
  usuarioPerfis,
  perfilPermissoes,
  telasSistema,
  perfisAcesso,
} from '@/db/schema/perfil-acesso';
import { users } from '@/db/schema/auth';

export interface UserPermissionsResult {
  isAdmin: boolean;
  perfilId: string | null;
  perfilNome: string;
  allowedRoutes: string[]; // Rotas normalizadas em minúsculas (ex: ['/dashboard', '/contas-receber', '/contas-pagar'])
}

/**
 * Retorna as permissões completas do usuário: se é admin, nome do perfil e rotas autorizadas.
 */
export async function getUserPermissions(userId: string): Promise<UserPermissionsResult> {
  // 1. Verificar se o usuário existe e se é admin
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      isAdmin: users.isAdmin,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) {
    return {
      isAdmin: false,
      perfilId: null,
      perfilNome: 'Sem Perfil',
      allowedRoutes: [],
    };
  }

  // Admin possui bypass total para todas as telas ativas
  if (user.isAdmin) {
    const allTelas = await db
      .select({ rota: telasSistema.rota })
      .from(telasSistema)
      .where(eq(telasSistema.ativo, true));

    const routes = allTelas.map((t) => t.rota.toLowerCase().trim());
    routes.push('/configuracoes');
    routes.push('/admin/usuarios');
    routes.push('/admin/perfis');
    routes.push('/admin/logs');

    return {
      isAdmin: true,
      perfilId: null,
      perfilNome: 'ADMINISTRADOR',
      allowedRoutes: Array.from(new Set(routes)),
    };
  }

  // 2. Buscar perfil e permissões do usuário
  const userPerfilList = await db
    .select({
      perfilId: perfisAcesso.id,
      perfilNome: perfisAcesso.nome,
      rota: telasSistema.rota,
      podeAcessar: perfilPermissoes.podeAcessar,
    })
    .from(usuarioPerfis)
    .innerJoin(
      perfisAcesso,
      and(eq(perfisAcesso.id, usuarioPerfis.perfilId), eq(perfisAcesso.ativo, true))
    )
    .innerJoin(
      perfilPermissoes,
      and(
        eq(perfilPermissoes.perfilId, usuarioPerfis.perfilId),
        eq(perfilPermissoes.podeAcessar, true)
      )
    )
    .innerJoin(
      telasSistema,
      and(eq(telasSistema.id, perfilPermissoes.telaId), eq(telasSistema.ativo, true))
    )
    .where(eq(usuarioPerfis.userId, userId));

  const allowedRoutes = userPerfilList.map((r) => r.rota.toLowerCase().trim());

  // Se tiver permissão para qualquer tela de admin, adiciona /configuracoes
  const hasAdminScreen = allowedRoutes.some(
    (r) => r.includes('/admin/usuarios') || r.includes('/admin/perfis') || r.includes('/admin/logs')
  );
  if (hasAdminScreen) {
    allowedRoutes.push('/configuracoes');
  }

  const perfilNome = userPerfilList[0]?.perfilNome || 'Sem Perfil';

  return {
    isAdmin: false,
    perfilId: userPerfilList[0]?.perfilId || null,
    perfilNome,
    allowedRoutes: Array.from(new Set(allowedRoutes)),
  };
}

/**
 * Verifica se um usuário tem acesso a uma determinada rota.
 */
export async function userCanAccessRoute(
  userId: string,
  rota: string,
): Promise<boolean> {
  const permissions = await getUserPermissions(userId);
  if (permissions.isAdmin) return true;

  const target = rota.toLowerCase().trim();
  return permissions.allowedRoutes.some(
    (r) => target === r || target.startsWith(`${r}/`) || (target === '/configuracoes' && r.startsWith('/admin/'))
  );
}

/**
 * Retorna todas as rotas que um usuário pode acessar.
 */
export async function getUserAllowedRoutes(userId: string): Promise<string[]> {
  const permissions = await getUserPermissions(userId);
  return permissions.allowedRoutes;
}

/**
 * Retorna os perfis atribuídos a um usuário.
 */
export async function getUserProfiles(userId: string) {
  return db
    .select({
      perfilId: perfisAcesso.id,
      perfilNome: perfisAcesso.nome,
      perfilDescricao: perfisAcesso.descricao,
    })
    .from(usuarioPerfis)
    .innerJoin(
      perfisAcesso,
      and(eq(perfisAcesso.id, usuarioPerfis.perfilId), eq(perfisAcesso.ativo, true))
    )
    .where(eq(usuarioPerfis.userId, userId));
}

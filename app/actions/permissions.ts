'use server';

import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';
import { getUserPermissions, type UserPermissionsResult } from '@/lib/auth/permissions';

export async function getCurrentUserPermissionsAction(): Promise<{
  success: boolean;
  permissions?: UserPermissionsResult;
  error?: string;
}> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return {
        success: false,
        error: 'Sessão de usuário não encontrada.',
      };
    }

    const permissions = await getUserPermissions(session.user.id);
    return {
      success: true,
      permissions,
    };
  } catch (error) {
    console.error('[PermissionsAction] Erro ao carregar permissões do usuário:', error);
    return {
      success: false,
      error: 'Falha ao consultar as permissões de acesso do perfil.',
    };
  }
}

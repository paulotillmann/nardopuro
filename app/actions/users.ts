'use server';

import { db } from '@/lib/db/client';
import { users, accounts, sessions } from '@/db/schema/auth';
import { perfisAcesso, usuarioPerfis } from '@/db/schema/perfil-acesso';
import { auditLogs } from '@/db/schema/audit-logs';
import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';
import { eq, desc, asc, and } from 'drizzle-orm';
import { hashPassword } from 'better-auth/crypto';
import { userCanAccessRoute } from '@/lib/auth/permissions';

export interface UserProfileItem {
  id: string;
  codigo: number;
  nome: string;
  descricao: string | null;
  ativo: boolean;
}

export interface UserRow {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
  recebeWhatsappOs: boolean;
  whatsapp: string;
  perfilId: string | null;
  perfilNome: string;
  perfilCodigo: number | null;
  createdAt: string;
  lastAccess: string;
  avatarColor: string;
}

export interface UsersResponse {
  success: boolean;
  users: UserRow[];
  availableProfiles: UserProfileItem[];
  error?: string;
}

const AVATAR_COLORS = [
  'from-purple-600 to-indigo-600',
  'from-[#00e5ff] via-[#38bdf8] to-[#0284c7]',
  'from-blue-600 to-cyan-500',
  'from-emerald-600 to-teal-500',
  'from-pink-600 to-rose-500',
  'from-amber-600 to-orange-500',
  'from-indigo-600 to-violet-600',
];

function getAvatarColor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
}

function formatRelativeTime(date: Date | null): string {
  if (!date) return 'Nunca acessou';
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMinutes < 5) return 'Agora mesmo';
  if (diffMinutes < 60) return `Há ${diffMinutes} min`;
  if (diffHours < 24) return `Hoje às ${date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
  if (diffDays === 1) return `Ontem às ${date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/**
 * Obtém todos os usuários cadastrados e perfis disponíveis no Supabase
 */
export async function getUsersAction(): Promise<UsersResponse> {
  try {
    // 1. Buscar perfis disponíveis
    const profiles = await db
      .select({
        id: perfisAcesso.id,
        codigo: perfisAcesso.codigo,
        nome: perfisAcesso.nome,
        descricao: perfisAcesso.descricao,
        ativo: perfisAcesso.ativo,
      })
      .from(perfisAcesso)
      .orderBy(asc(perfisAcesso.codigo));

    // 2. Buscar usuários com vínculo de perfil
    const rawUsers = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        isAdmin: users.isAdmin,
        recebeWhatsappOs: users.recebeWhatsappOs,
        whatsapp: users.whatsapp,
        createdAt: users.createdAt,
        perfilId: usuarioPerfis.perfilId,
        perfilNome: perfisAcesso.nome,
        perfilCodigo: perfisAcesso.codigo,
      })
      .from(users)
      .leftJoin(usuarioPerfis, eq(users.id, usuarioPerfis.userId))
      .leftJoin(perfisAcesso, eq(usuarioPerfis.perfilId, perfisAcesso.id))
      .orderBy(desc(users.createdAt));

    // 3. Buscar últimos logins/sessões
    const recentLogs = await db
      .select({
        userId: auditLogs.userId,
        createdAt: auditLogs.createdAt,
      })
      .from(auditLogs)
      .where(eq(auditLogs.acao, 'LOGIN'))
      .orderBy(desc(auditLogs.createdAt));

    const lastLoginMap = new Map<string, Date>();
    for (const log of recentLogs) {
      if (log.userId && !lastLoginMap.has(log.userId) && log.createdAt) {
        lastLoginMap.set(log.userId, new Date(log.createdAt));
      }
    }

    // Processar usuários evitando duplicidade se houver múltiplos vínculos
    const seenUserIds = new Set<string>();
    const formattedUsers: UserRow[] = [];

    for (const u of rawUsers) {
      if (seenUserIds.has(u.id)) continue;
      seenUserIds.add(u.id);

      const lastLoginDate = lastLoginMap.get(u.id);
      const perfilNome = u.perfilNome || (u.isAdmin ? 'ADMINISTRADOR' : 'SEM PERFIL');

      formattedUsers.push({
        id: u.id,
        name: u.name,
        email: u.email,
        isAdmin: u.isAdmin,
        recebeWhatsappOs: u.recebeWhatsappOs,
        whatsapp: u.whatsapp || '',
        perfilId: u.perfilId,
        perfilNome,
        perfilCodigo: u.perfilCodigo,
        createdAt: u.createdAt
          ? new Date(u.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
          : '—',
        lastAccess: formatRelativeTime(lastLoginDate || null),
        avatarColor: getAvatarColor(u.id),
      });
    }

    return {
      success: true,
      users: formattedUsers,
      availableProfiles: profiles,
    };
  } catch (err: any) {
    console.error('[getUsersAction] Erro ao listar usuários:', err);
    return {
      success: false,
      users: [],
      availableProfiles: [],
      error: err.message || 'Erro ao carregar usuários da base de dados.',
    };
  }
}

/**
 * Cria um novo usuário com senha e atribui o perfil selecionado
 */
export async function createUserAction(data: {
  name: string;
  email: string;
  password: string;
  perfilId: string;
  isAdmin?: boolean;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const name = data.name.trim();
    const email = data.email.trim().toLowerCase();
    const password = data.password.trim();

    if (!name || !email || !password) {
      return { success: false, error: 'Nome, e-mail e senha são obrigatórios.' };
    }

    if (password.length < 6) {
      return { success: false, error: 'A senha deve conter no mínimo 6 caracteres.' };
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

    // 1. Criar usuário e credencial via BetterAuth
    const authResult = await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
      },
    });

    if (!authResult?.user) {
      return { success: false, error: 'Falha ao registrar credenciais do usuário.' };
    }

    const newUserId = authResult.user.id;

    // 2. Verificar se o perfil escolhido é de Administrador
    let isAdminFinal = data.isAdmin || false;
    if (data.perfilId) {
      const [p] = await db
        .select()
        .from(perfisAcesso)
        .where(eq(perfisAcesso.id, data.perfilId))
        .limit(1);

      if (p && (p.codigo === 1 || p.nome.toUpperCase().includes('ADMIN'))) {
        isAdminFinal = true;
      }
    }

    // 3. Atualizar flag isAdmin e vincular perfil
    await db.transaction(async (tx) => {
      if (isAdminFinal) {
        await tx
          .update(users)
          .set({ isAdmin: true, updatedAt: new Date() })
          .where(eq(users.id, newUserId));
      }

      if (data.perfilId) {
        await tx
          .insert(usuarioPerfis)
          .values({
            userId: newUserId,
            perfilId: data.perfilId,
          })
          .onConflictDoNothing();
      }

      // 4. Registrar em audit_logs
      await tx.insert(auditLogs).values({
        tabela: 'users',
        registroId: newUserId,
        acao: 'INSERT',
        dadosNovos: {
          id: newUserId,
          name,
          email,
          is_admin: isAdminFinal,
          perfil_id: data.perfilId,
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
    console.error('[createUserAction] Erro:', err);
    if (err.message?.includes('duplicate key') || err.message?.includes('already exists')) {
      return { success: false, error: 'Já existe um usuário cadastrado com este e-mail.' };
    }
    return { success: false, error: err.message || 'Erro ao cadastrar usuário.' };
  }
}

/**
 * Atualiza os dados de perfil, nome, e-mail e flag de administrador de um usuário
 */
export async function updateUserProfileAction(
  userId: string,
  data: {
    name: string;
    email: string;
    perfilId: string;
    isAdmin?: boolean;
    recebeWhatsappOs?: boolean;
    whatsapp?: string;
    newPassword?: string;
  },
): Promise<{ success: boolean; error?: string }> {
  try {
    const name = data.name.trim();
    const email = data.email.trim().toLowerCase();

    if (!name || !email) {
      return { success: false, error: 'Nome e e-mail são obrigatórios.' };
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

    const [oldUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!oldUser) {
      return { success: false, error: 'Usuário não encontrado.' };
    }

    // Verifica se o perfil escolhido é de Administrador
    let isAdminFinal = data.isAdmin || false;
    if (data.perfilId) {
      const [p] = await db
        .select()
        .from(perfisAcesso)
        .where(eq(perfisAcesso.id, data.perfilId))
        .limit(1);

      if (p && (p.codigo === 1 || p.nome.toUpperCase().includes('ADMIN'))) {
        isAdminFinal = true;
      }
    }

    // Mantém o valor atual quando o campo não é enviado pelo chamador
    const recebeWhatsappOsFinal = data.recebeWhatsappOs ?? oldUser.recebeWhatsappOs;
    const whatsappFinal =
      data.whatsapp === undefined ? oldUser.whatsapp : data.whatsapp.trim() || null;

    await db.transaction(async (tx) => {
      // 1. Atualizar dados do usuário
      await tx
        .update(users)
        .set({
          name,
          email,
          isAdmin: isAdminFinal,
          recebeWhatsappOs: recebeWhatsappOsFinal,
          whatsapp: whatsappFinal,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      // 2. Atualizar perfil de acesso (remove anterior e insere novo)
      await tx
        .delete(usuarioPerfis)
        .where(eq(usuarioPerfis.userId, userId));

      if (data.perfilId) {
        await tx
          .insert(usuarioPerfis)
          .values({
            userId,
            perfilId: data.perfilId,
          });
      }

      // 3. Registrar auditoria
      await tx.insert(auditLogs).values({
        tabela: 'users',
        registroId: userId,
        acao: 'UPDATE',
        dadosAntigos: {
          name: oldUser.name,
          email: oldUser.email,
          is_admin: oldUser.isAdmin,
          recebe_whatsapp_os: oldUser.recebeWhatsappOs,
          whatsapp: oldUser.whatsapp,
        },
        dadosNovos: {
          name,
          email,
          is_admin: isAdminFinal,
          recebe_whatsapp_os: recebeWhatsappOsFinal,
          whatsapp: whatsappFinal,
          perfil_id: data.perfilId,
        },
        camposAlterados: ['name', 'email', 'is_admin', 'recebe_whatsapp_os', 'whatsapp', 'perfil_id'],
        userId: currentUserId,
        userName: currentUserName,
        userEmail: currentUserEmail,
        ipAddress: reqHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() || reqHeaders.get('x-real-ip') || '::1',
        userAgent: reqHeaders.get('user-agent') || 'Browser',
      });
    });

    return { success: true };
  } catch (err: any) {
    console.error('[updateUserProfileAction] Erro:', err);
    return { success: false, error: err.message || 'Erro ao atualizar dados do usuário.' };
  }
}

/**
 * Exclui um usuário do sistema
 */
export async function deleteUserAction(userId: string): Promise<{ success: boolean; error?: string }> {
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
      // continua
    }

    if (currentUserId && currentUserId === userId) {
      return { success: false, error: 'Você não pode excluir sua própria conta de usuário.' };
    }

    const [userToDelete] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!userToDelete) {
      return { success: false, error: 'Usuário não encontrado.' };
    }

    await db.transaction(async (tx) => {
      // Deletar sessões, contas e vínculos
      await tx.delete(sessions).where(eq(sessions.userId, userId));
      await tx.delete(accounts).where(eq(accounts.userId, userId));
      await tx.delete(usuarioPerfis).where(eq(usuarioPerfis.userId, userId));
      await tx.delete(users).where(eq(users.id, userId));

      // Auditoria
      await tx.insert(auditLogs).values({
        tabela: 'users',
        registroId: userId,
        acao: 'DELETE',
        dadosAntigos: {
          id: userToDelete.id,
          name: userToDelete.name,
          email: userToDelete.email,
          is_admin: userToDelete.isAdmin,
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
    console.error('[deleteUserAction] Erro:', err);
    return { success: false, error: err.message || 'Erro ao excluir usuário.' };
  }
}

/**
 * Redefine a senha de um usuário diretamente pelo painel administrativo (sem exigir senha antiga)
 */
export async function updateUserPasswordAction(
  userId: string,
  data: {
    newPassword: string;
    confirmPassword: string;
  },
): Promise<{ success: boolean; error?: string }> {
  try {
    const newPassword = data.newPassword;
    const confirmPassword = data.confirmPassword;

    if (!newPassword || !confirmPassword) {
      return { success: false, error: 'Informe a nova senha e a confirmação.' };
    }

    if (newPassword.trim().length < 6) {
      return { success: false, error: 'A nova senha deve conter no mínimo 6 caracteres.' };
    }

    if (newPassword !== confirmPassword) {
      return { success: false, error: 'A nova senha e a confirmação não coincidem.' };
    }

    const reqHeaders = await headers();
    const session = await auth.api.getSession({ headers: reqHeaders });

    if (!session?.user?.id) {
      return { success: false, error: 'Sessão inválida ou expirada. Faça login novamente.' };
    }

    const hasPermission = await userCanAccessRoute(session.user.id, '/admin/usuarios');
    if (!hasPermission) {
      return { success: false, error: 'Você não tem permissão para alterar senhas de usuários.' };
    }

    const [targetUser] = await db
      .select({ id: users.id, name: users.name, email: users.email })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!targetUser) {
      return { success: false, error: 'Usuário não encontrado.' };
    }

    const hashedPassword = await hashPassword(newPassword);
    const now = new Date();

    await db.transaction(async (tx) => {
      const [existingCredentialAccount] = await tx
        .select({ id: accounts.id })
        .from(accounts)
        .where(and(eq(accounts.userId, userId), eq(accounts.providerId, 'credential')))
        .limit(1);

      if (existingCredentialAccount) {
        await tx
          .update(accounts)
          .set({
            password: hashedPassword,
            updatedAt: now,
          })
          .where(eq(accounts.id, existingCredentialAccount.id));
      } else {
        await tx.insert(accounts).values({
          id: crypto.randomUUID(),
          userId,
          accountId: userId,
          providerId: 'credential',
          password: hashedPassword,
          createdAt: now,
          updatedAt: now,
        });
      }

      await tx
        .update(users)
        .set({ updatedAt: now })
        .where(eq(users.id, userId));

      await tx.insert(auditLogs).values({
        tabela: 'users',
        registroId: userId,
        acao: 'UPDATE',
        dadosNovos: {
          name: targetUser.name,
          email: targetUser.email,
          password_changed_by_admin: true,
        },
        camposAlterados: ['password'],
        userId: session.user.id,
        userName: session.user.name,
        userEmail: session.user.email,
        ipAddress: reqHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() || reqHeaders.get('x-real-ip') || '::1',
        userAgent: reqHeaders.get('user-agent') || 'Browser',
      });
    });

    return { success: true };
  } catch (err: any) {
    console.error('[updateUserPasswordAction] Erro:', err);
    return { success: false, error: err.message || 'Erro ao alterar a senha do usuário.' };
  }
}

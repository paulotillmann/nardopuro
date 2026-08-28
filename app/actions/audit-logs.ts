'use server';

import { db } from '@/lib/db/client';
import { auditLogs } from '@/db/schema/audit-logs';
import { users } from '@/db/schema/auth';
import { usuarioPerfis, perfisAcesso } from '@/db/schema/perfil-acesso';
import { desc, eq } from 'drizzle-orm';

export interface AuditLogRow {
  id: string;
  tabela: string;
  registroId: string | null;
  acao: string;
  dadosAntigos: Record<string, unknown> | null;
  dadosNovos: Record<string, unknown> | null;
  camposAlterados: string[] | null;
  userId: string | null;
  userName: string;
  userEmail: string;
  userRole: string;
  ipAddress: string;
  userAgent: string | null;
  createdAt: string;
  status: 'Sucesso' | 'Aviso' | 'Falha';
  descricao: string;
}

function generateDescription(
  tabela: string,
  acao: string,
  registroId: string | null,
  camposAlterados: string[] | null,
  dadosNovos: Record<string, unknown> | null,
  dadosAntigos: Record<string, unknown> | null,
): string {
  const acaoUpper = (acao || '').toUpperCase();
  const tab = (tabela || '').toLowerCase();

  if (tab === 'auth') {
    if (acaoUpper === 'LOGIN') {
      const method = (dadosNovos?.method as string) || 'email';
      return `Login efetuado no sistema via ${method}`;
    }
    if (acaoUpper === 'LOGOFF') {
      return 'Sessão encerrada pelo usuário (logoff)';
    }
    if (acaoUpper === 'TENTATIVA_ACESSO') {
      return 'Tentativa de autenticação com credenciais inválidas';
    }
  }

  if (tab === 'users') {
    const nome = (dadosNovos?.name as string) || (dadosAntigos?.name as string);
    const email = (dadosNovos?.email as string) || (dadosAntigos?.email as string);
    const userRef = nome ? `"${nome}"` : email ? `<${email}>` : '';

    if (acaoUpper === 'INSERT') {
      return `Novo usuário ${userRef} cadastrado no sistema`;
    }
    if (acaoUpper === 'UPDATE') {
      const alterados = camposAlterados && camposAlterados.length > 0 ? camposAlterados.join(', ') : 'dados cadastrais';
      return `Atualização de usuário ${userRef} (${alterados})`;
    }
    if (acaoUpper === 'DELETE') {
      return `Exclusão do usuário ${userRef} do sistema`;
    }
  }

  if (tab === 'usuario_perfis') {
    if (acaoUpper === 'INSERT') {
      return 'Atribuição de perfil de acesso ao usuário';
    }
    if (acaoUpper === 'DELETE') {
      return 'Revogação de vínculo de perfil do usuário';
    }
  }

  if (tab === 'perfil_permissoes') {
    if (acaoUpper === 'INSERT' || acaoUpper === 'UPDATE') {
      return 'Atualização da matriz de permissões de tela do perfil';
    }
    if (acaoUpper === 'DELETE') {
      return 'Remoção de permissão de tela do perfil';
    }
  }

  if (tab === 'perfis_acesso') {
    const nome = (dadosNovos?.nome as string) || (dadosAntigos?.nome as string);
    if (acaoUpper === 'INSERT') return `Criação do perfil de acesso "${nome || 'Novo'}"`;
    if (acaoUpper === 'UPDATE') return `Alteração no perfil de acesso "${nome || ''}"`;
    if (acaoUpper === 'DELETE') return `Exclusão do perfil de acesso "${nome || ''}"`;
  }

  if (tab === 'telas_sistema') {
    const nome = (dadosNovos?.nome as string) || (dadosAntigos?.nome as string);
    if (acaoUpper === 'INSERT') return `Cadastro da tela "${nome || ''}"`;
    if (acaoUpper === 'UPDATE') return `Atualização da rota/tela "${nome || ''}"`;
  }

  if (tab === 'modulos_sistema') {
    const nome = (dadosNovos?.nome as string) || (dadosAntigos?.nome as string);
    if (acaoUpper === 'INSERT') return `Cadastro do módulo do sistema "${nome || ''}"`;
  }

  if (tab === 'produtos') {
    const nome = (dadosNovos?.nome as string) || (dadosAntigos?.nome as string);
    if (acaoUpper === 'INSERT') return `Cadastro de novo produto "${nome || ''}"`;
    if (acaoUpper === 'UPDATE') return `Atualização cadastral do produto "${nome || ''}"`;
    if (acaoUpper === 'DELETE') return `Exclusão de produto "${nome || ''}"`;
  }

  if (tab === 'clientes') {
    const nome = (dadosNovos?.razaoSocial as string) || (dadosNovos?.nomeFantasia as string) || (dadosAntigos?.razaoSocial as string);
    if (acaoUpper === 'INSERT') return `Cadastro do cliente "${nome || ''}"`;
    if (acaoUpper === 'UPDATE') return `Atualização dos dados do cliente "${nome || ''}"`;
    if (acaoUpper === 'DELETE') return `Exclusão do cliente "${nome || ''}"`;
  }

  // Fallback genérico
  const idSnippet = registroId ? ` #${registroId.slice(0, 8)}` : '';
  return `Operação ${acaoUpper} na tabela "${tabela}"${idSnippet}`;
}

export async function getAuditLogsAction(limit = 200): Promise<{ success: boolean; data: AuditLogRow[]; error?: string }> {
  try {
    const rows = await db
      .select({
        id: auditLogs.id,
        tabela: auditLogs.tabela,
        registroId: auditLogs.registroId,
        acao: auditLogs.acao,
        dadosAntigos: auditLogs.dadosAntigos,
        dadosNovos: auditLogs.dadosNovos,
        camposAlterados: auditLogs.camposAlterados,
        userId: auditLogs.userId,
        rawUserName: auditLogs.userName,
        rawUserEmail: auditLogs.userEmail,
        userNameFromUser: users.name,
        userEmailFromUser: users.email,
        isAdmin: users.isAdmin,
        perfilNome: perfisAcesso.nome,
        ipAddress: auditLogs.ipAddress,
        userAgent: auditLogs.userAgent,
        createdAt: auditLogs.createdAt,
      })
      .from(auditLogs)
      .leftJoin(users, eq(auditLogs.userId, users.id))
      .leftJoin(usuarioPerfis, eq(users.id, usuarioPerfis.userId))
      .leftJoin(perfisAcesso, eq(usuarioPerfis.perfilId, perfisAcesso.id))
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit);

    // Evita duplicidade se o usuário tiver mais de 1 perfil
    const seenIds = new Set<string>();
    const formatted: AuditLogRow[] = [];

    for (const r of rows) {
      if (seenIds.has(r.id)) continue;
      seenIds.add(r.id);

      const userName = r.rawUserName || r.userNameFromUser || (r.userId ? `Usuário #${r.userId.slice(0, 6)}` : 'Sistema Automático');
      const userEmail = r.rawUserEmail || r.userEmailFromUser || '';
      const userRole = r.perfilNome || (r.isAdmin ? 'Administrador' : r.rawUserName || r.userNameFromUser ? 'Usuário' : 'Sistema');
      const ipAddress = r.ipAddress && r.ipAddress.trim() !== '' ? r.ipAddress : '127.0.0.1 (Local)';
      
      const acaoUpper = (r.acao || '').toUpperCase();
      let status: AuditLogRow['status'] = 'Sucesso';
      if (acaoUpper.includes('FALHA') || acaoUpper.includes('ERRO') || acaoUpper.includes('BLOCK')) {
        status = 'Falha';
      } else if (acaoUpper.includes('AVISO') || acaoUpper.includes('TENTATIVA')) {
        status = 'Aviso';
      }

      const descricao = generateDescription(
        r.tabela,
        r.acao,
        r.registroId,
        r.camposAlterados,
        r.dadosNovos as Record<string, unknown> | null,
        r.dadosAntigos as Record<string, unknown> | null,
      );

      formatted.push({
        id: r.id,
        tabela: r.tabela,
        registroId: r.registroId,
        acao: r.acao,
        dadosAntigos: r.dadosAntigos as Record<string, unknown> | null,
        dadosNovos: r.dadosNovos as Record<string, unknown> | null,
        camposAlterados: r.camposAlterados,
        userId: r.userId,
        userName,
        userEmail,
        userRole,
        ipAddress,
        userAgent: r.userAgent,
        createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
        status,
        descricao,
      });
    }

    return { success: true, data: formatted };
  } catch (err: any) {
    console.error('[getAuditLogsAction] Erro ao buscar audit logs:', err);
    return { success: false, data: [], error: err.message || 'Erro ao carregar logs de auditoria' };
  }
}

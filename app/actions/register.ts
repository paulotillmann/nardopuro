'use server';

import { db } from '@/lib/db/client';
import { users } from '@/db/schema/auth';
import { perfisAcesso, usuarioPerfis } from '@/db/schema/perfil-acesso';
import { auditLogs } from '@/db/schema/audit-logs';
import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';
import { eq, asc } from 'drizzle-orm';
import { z } from 'zod';

const RegisterSchema = z.object({
  name: z.string().min(3, 'Nome completo deve ter no mínimo 3 caracteres'),
  email: z.string().email('E-mail corporativo inválido'),
  password: z.string().min(8, 'A senha deve ter no mínimo 8 caracteres'),
  whatsapp: z.string().optional(),
  recebeWhatsappOs: z.boolean().optional().default(false),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;

export interface RegisterResult {
  success: boolean;
  error?: string;
  userId?: string;
}

/**
 * Server Action para auto-registro público de novos usuários.
 * Cria o usuário via Better Auth, sincroniza campos adicionais, vincula perfil padrão e grava log de auditoria.
 */
export async function registerPublicUserAction(data: RegisterInput): Promise<RegisterResult> {
  try {
    const validated = RegisterSchema.safeParse(data);
    if (!validated.success) {
      return {
        success: false,
        error: validated.error.issues[0]?.message || 'Dados de cadastro inválidos.',
      };
    }

    const { name, email, password, whatsapp, recebeWhatsappOs } = validated.data;
    let ip = '::1';
    let userAgent = 'Browser';
    try {
      const reqHeaders = await headers();
      ip = reqHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() || reqHeaders.get('x-real-ip') || '::1';
      userAgent = reqHeaders.get('user-agent') || 'Browser';
    } catch {
      // Execução fora do contexto de request HTTP
    }

    // 1. Criar usuário e credencial via Better Auth
    let authResult;
    try {
      authResult = await auth.api.signUpEmail({
        body: {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        },
      });
    } catch (authErr: any) {
      const msg = String(authErr?.message || authErr?.body?.message || '');
      if (msg.includes('already exists') || msg.includes('USER_ALREADY_EXISTS')) {
        return {
          success: false,
          error: 'Este endereço de e-mail já está cadastrado no sistema. Tente fazer login.',
        };
      }
      return {
        success: false,
        error: msg || 'Falha ao registrar usuário. Tente novamente.',
      };
    }

    if (!authResult?.user) {
      return {
        success: false,
        error: 'Não foi possível concluir o registro. Tente novamente.',
      };
    }

    const newUserId = authResult.user.id;

    // 2. Atualizar campos customizados (whatsapp, recebeWhatsappOs)
    await db
      .update(users)
      .set({
        whatsapp: whatsapp ? whatsapp.trim() : null,
        recebeWhatsappOs: recebeWhatsappOs || false,
        updatedAt: new Date(),
      })
      .where(eq(users.id, newUserId));

    // 3. Novo usuário NÃO recebe perfil inicial (permanece sem permissões até aprovação do Administrador)
    // O usuário é registrado com isAdmin = false e usuario_perfis vazio.

    // 4. Registrar em audit_logs
    try {

      await db.insert(auditLogs).values({
        tabela: 'users',
        registroId: newUserId,
        acao: 'INSERT',
        dadosNovos: {
          id: newUserId,
          name,
          email,
          whatsapp,
          origem: 'AUTO_REGISTRO_WEB',
        },
        userId: newUserId,
        userName: name,
        userEmail: email,
        ipAddress: ip,
        userAgent: userAgent,
      });
    } catch (logErr) {
      console.error('[Register] Erro ao gravar audit log:', logErr);
    }

    return {
      success: true,
      userId: newUserId,
    };
  } catch (error: any) {
    console.error('[Register] Erro inesperado:', error);
    return {
      success: false,
      error: error?.message || 'Ocorreu um erro inesperado ao registrar o usuário.',
    };
  }
}

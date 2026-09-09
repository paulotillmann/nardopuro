import { betterAuth } from 'better-auth';
import { createAuthMiddleware } from 'better-auth/api';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from '@/lib/db/client';
import * as authSchema from '@/db/schema/auth';
import { auditLogs } from '@/db/schema/audit-logs';

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      user: authSchema.users,
      session: authSchema.sessions,
      account: authSchema.accounts,
      verification: authSchema.verifications,
    },
  }),
  trustedOrigins: [
    'https://tiinformatica.net',
    'https://www.tiinformatica.net',
  ],
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 dias
    updateAge: 60 * 60 * 24, // renova a cada 1 dia
  },
  databaseHooks: {
    session: {
      create: {
        after: async (session, ctx) => {
          // Log de LOGIN — disparado quando uma nova sessão é criada
          try {
            const headers = ctx?.request?.headers;
            const ip =
              headers?.get('x-forwarded-for')?.split(',')[0]?.trim() ??
              headers?.get('x-real-ip') ??
              '';
            const userAgent = headers?.get('user-agent') ?? '';

            await db.insert(auditLogs).values({
              tabela: 'auth',
              registroId: session.userId,
              acao: 'LOGIN',
              dadosNovos: {
                session_id: session.id,
                method: 'email',
              },
              userId: session.userId,
              ipAddress: ip,
              userAgent: userAgent,
            });
          } catch (error) {
            console.error('[AuditLog] Erro ao registrar LOGIN:', error);
          }
        },
      },
      delete: {
        before: async (session, ctx) => {
          // Log de LOGOFF — disparado antes de deletar a sessão
          try {
            const headers = ctx?.request?.headers;
            const ip =
              headers?.get('x-forwarded-for')?.split(',')[0]?.trim() ??
              headers?.get('x-real-ip') ??
              '';
            const userAgent = headers?.get('user-agent') ?? '';

            await db.insert(auditLogs).values({
              tabela: 'auth',
              registroId: session.userId,
              acao: 'LOGOFF',
              dadosNovos: {
                session_id: session.id,
              },
              userId: session.userId,
              ipAddress: ip,
              userAgent: userAgent,
            });
          } catch (error) {
            console.error('[AuditLog] Erro ao registrar LOGOFF:', error);
          }
          return true; // Permite a exclusão da sessão
        },
      },
    },
  },
});

export type Session = typeof auth.$Infer.Session;

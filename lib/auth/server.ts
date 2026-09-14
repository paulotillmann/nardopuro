import { betterAuth } from 'better-auth';
import { createAuthMiddleware, APIError } from 'better-auth/api';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from '@/lib/db/client';
import * as authSchema from '@/db/schema/auth';
import { usuarioPerfis } from '@/db/schema/perfil-acesso';
import { auditLogs } from '@/db/schema/audit-logs';
import { eq } from 'drizzle-orm';

export const auth = betterAuth({
  baseURL:
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL || {
      allowedHosts: [
        'nardopuro.com.br',
        'www.nardopuro.com.br',
        '*.nardopuro.com.br',
        '*.pages.dev',
        '*.workers.dev',
        'localhost:3000',
        'localhost:3001',
        'localhost:3002',
        '127.0.0.1:3000',
        '127.0.0.1:3001',
        '127.0.0.1:3002',
      ],
      fallback: 'https://nardopuro.com.br',
      protocol: 'auto',
    },
  secret: process.env.BETTER_AUTH_SECRET || 'nardopuro-default-secret-production-build-fallback-32chars',
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      user: authSchema.users,
      session: authSchema.sessions,
      account: authSchema.accounts,
      verification: authSchema.verifications,
    },
  }),
  trustedOrigins: async (request?: Request) => {
    const defaultOrigins = [
      'https://nardopuro.com.br',
      'https://www.nardopuro.com.br',
      'https://*.nardopuro.com.br',
      'https://*.pages.dev',
      'https://*.workers.dev',
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:3002',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:3001',
      'http://127.0.0.1:3002',
      ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : []),
      ...(process.env.NEXT_PUBLIC_APP_URL ? [process.env.NEXT_PUBLIC_APP_URL] : []),
    ];

    if (!request) return defaultOrigins;

    const origin = request.headers.get('origin');
    const referer = request.headers.get('referer');
    const origins = [...defaultOrigins];

    if (origin && !origins.includes(origin)) {
      origins.push(origin);
    }
    if (referer) {
      try {
        const refOrigin = new URL(referer).origin;
        if (refOrigin && !origins.includes(refOrigin)) {
          origins.push(refOrigin);
        }
      } catch {}
    }

    return origins;
  },
  advanced: {
    trustedProxyHeaders: true,
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 dias
    updateAge: 60 * 60 * 24, // renova a cada 1 dia
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session, ctx) => {
          // Validação de liberação de acesso pelo Administrador:
          // Se não for Admin e não possuir nenhum perfil ativo vinculado, bloqueia o login
          const [userRecord] = await db
            .select({ isAdmin: authSchema.users.isAdmin })
            .from(authSchema.users)
            .where(eq(authSchema.users.id, session.userId))
            .limit(1);

          if (userRecord?.isAdmin) {
            return true;
          }

          const [userProfile] = await db
            .select({ id: usuarioPerfis.id })
            .from(usuarioPerfis)
            .where(eq(usuarioPerfis.userId, session.userId))
            .limit(1);

          if (!userProfile) {
            throw new APIError('FORBIDDEN', {
              message: 'Usuário cadastrado com sucesso, mas pendente de liberação de acesso pelo Administrador.',
            });
          }

          return true;
        },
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

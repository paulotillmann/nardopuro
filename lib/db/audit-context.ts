import { db } from '@/lib/db/client';
import { sql } from 'drizzle-orm';

/**
 * Contexto de auditoria para identificar o usuário nas operações de banco.
 * Define variáveis de sessão PostgreSQL que são lidas pelos triggers de auditoria.
 */
export interface AuditContext {
  userId: string;
  userName: string;
  userEmail: string;
  ip?: string;
  userAgent?: string;
}

/**
 * Executa uma operação de banco dentro de uma transação com contexto de auditoria.
 * Os triggers de auditoria leem as variáveis definidas aqui para registrar
 * quem realizou cada operação.
 *
 * @example
 * ```ts
 * await withAuditContext(
 *   { userId: session.user.id, userName: session.user.name, userEmail: session.user.email },
 *   async (tx) => {
 *     await tx.insert(clientes).values({ ... });
 *   }
 * );
 * ```
 */
export async function withAuditContext<T>(
  context: AuditContext,
  operation: (tx: typeof db) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    // Define variáveis de sessão que os triggers de auditoria vão ler
    await tx.execute(
      sql`SELECT
        set_config('app.current_user_id', ${context.userId}, true),
        set_config('app.current_user_name', ${context.userName}, true),
        set_config('app.current_user_email', ${context.userEmail}, true),
        set_config('app.current_ip', ${context.ip ?? ''}, true),
        set_config('app.current_user_agent', ${context.userAgent ?? ''}, true)`,
    );

    // Executa a operação dentro da mesma transação
    return operation(tx as unknown as typeof db);
  });
}

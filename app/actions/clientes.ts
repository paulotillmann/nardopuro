'use server';

import { db } from '@/lib/db/client';
import { clientes, type Cliente, type NewCliente } from '@/db/schema/clientes';
import { auditLogs } from '@/db/schema/audit-logs';
import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';
import { eq, desc, asc } from 'drizzle-orm';
import type { ClienteFormData, ClientesResponse } from '@/components/clients/types';

/**
 * Obtém o usuário da sessão atual e cabeçalhos para trilha de auditoria
 */
async function getAuditActor() {
  const reqHeaders = await headers();
  let currentUserId: string | null = null;
  let currentUserName: string = 'Sistema / Usuário';
  let currentUserEmail: string = 'usuario@tiinformatica.com.br';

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
 * Consulta todos os clientes cadastrados e calcula métricas para os KPI cards
 */
export async function getClientesAction(): Promise<ClientesResponse> {
  try {
    const data = await db
      .select()
      .from(clientes)
      .orderBy(desc(clientes.createdAt));

    let total = data.length;
    let ativos = 0;
    let inativos = 0;
    let limiteTotal = 0;

    for (const c of data) {
      if (c.ativo) ativos++;
      else inativos++;

      if (c.limiteCredito) {
        const lim = parseFloat(String(c.limiteCredito));
        if (!isNaN(lim)) limiteTotal += lim;
      }
    }

    return {
      success: true,
      data,
      kpis: {
        total,
        ativos,
        inativos,
        limiteTotal,
      },
    };
  } catch (err: unknown) {
    console.error('[getClientesAction] Erro ao buscar clientes:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar clientes no banco de dados.';
    return {
      success: false,
      data: [],
      kpis: { total: 0, ativos: 0, inativos: 0, limiteTotal: 0 },
      error: errorMsg,
    };
  }
}

/**
 * Consulta um cliente específico por ID
 */
export async function getClienteByIdAction(id: string): Promise<{ success: boolean; data?: Cliente; error?: string }> {
  try {
    const [cliente] = await db
      .select()
      .from(clientes)
      .where(eq(clientes.id, id))
      .limit(1);

    if (!cliente) {
      return { success: false, error: 'Cliente não encontrado.' };
    }

    return { success: true, data: cliente };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar cliente.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Cria um novo cliente com registro em auditoria
 */
export async function createClienteAction(
  formData: ClienteFormData,
): Promise<{ success: boolean; data?: Cliente; error?: string }> {
  try {
    const nomeRazao = formData.nomeRazaoSocial?.trim();
    if (!nomeRazao) {
      return { success: false, error: 'Razão Social / Nome Completo é obrigatório.' };
    }

    const actor = await getAuditActor();

    // Normaliza limite de crédito para formato numérico
    let limiteCreditoNum = '0';
    if (formData.limiteCredito !== undefined && formData.limiteCredito !== null && formData.limiteCredito !== '') {
      const parsed = typeof formData.limiteCredito === 'number'
        ? formData.limiteCredito
        : parseFloat(String(formData.limiteCredito).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.'));
      limiteCreditoNum = isNaN(parsed) ? '0' : parsed.toFixed(2);
    }

    const valuesToInsert: NewCliente = {
      tipoPessoa: formData.tipoPessoa || 'PJ',
      nomeRazaoSocial: nomeRazao.toUpperCase(),
      nomeFantasia: formData.nomeFantasia?.trim() ? formData.nomeFantasia.trim().toUpperCase() : null,
      cpfCnpj: formData.cpfCnpj?.trim() || null,
      rgIe: formData.rgIe?.trim() || null,
      cep: formData.cep?.trim() || null,
      endereco: formData.endereco?.trim() ? formData.endereco.trim().toUpperCase() : null,
      numero: formData.numero?.trim() || null,
      complemento: formData.complemento?.trim() ? formData.complemento.trim().toUpperCase() : null,
      bairro: formData.bairro?.trim() ? formData.bairro.trim().toUpperCase() : null,
      cidade: formData.cidade?.trim() ? formData.cidade.trim().toUpperCase() : null,
      estado: formData.estado?.trim() ? formData.estado.trim().toUpperCase() : null,
      ibge: formData.ibge?.trim() || null,
      telefone: formData.telefone?.trim() || null,
      celular: formData.celular?.trim() || null,
      email: formData.email?.trim() ? formData.email.trim().toLowerCase() : null,
      representanteId: formData.representanteId || null,
      suframa: formData.suframa?.trim() || null,
      contribuinte: formData.contribuinte ?? false,
      classificacao: formData.classificacao?.trim() || 'Comercial',
      limiteCredito: limiteCreditoNum,
      tabelaPreco: formData.tabelaPreco ?? 0,
      observacoes: formData.observacoes?.trim() || null,
      ativo: formData.ativo ?? true,
    };

    let createdClient: Cliente | undefined;

    await db.transaction(async (tx) => {
      // 1. Inserir cliente
      const [inserted] = await tx
        .insert(clientes)
        .values(valuesToInsert)
        .returning();

      createdClient = inserted;

      // 2. Gravar registro em audit_logs
      await tx.insert(auditLogs).values({
        tabela: 'clientes',
        registroId: inserted.id,
        acao: 'INSERT',
        dadosNovos: inserted,
        userId: actor.currentUserId,
        userName: actor.currentUserName,
        userEmail: actor.currentUserEmail,
        ipAddress: actor.ipAddress,
        userAgent: actor.userAgent,
      });
    });

    return { success: true, data: createdClient };
  } catch (err: unknown) {
    console.error('[createClienteAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao cadastrar cliente.';
    if (errorMsg.includes('cpf_cnpj') || errorMsg.includes('unique constraint')) {
      return { success: false, error: 'Já existe um cliente cadastrado com este CPF/CNPJ.' };
    }
    return { success: false, error: errorMsg };
  }
}

/**
 * Atualiza um cliente existente com registro em auditoria
 */
export async function updateClienteAction(
  id: string,
  formData: ClienteFormData,
): Promise<{ success: boolean; data?: Cliente; error?: string }> {
  try {
    const nomeRazao = formData.nomeRazaoSocial?.trim();
    if (!nomeRazao) {
      return { success: false, error: 'Razão Social / Nome Completo é obrigatório.' };
    }

    const actor = await getAuditActor();

    // 1. Buscar estado atual para auditoria
    const [oldCliente] = await db
      .select()
      .from(clientes)
      .where(eq(clientes.id, id))
      .limit(1);

    if (!oldCliente) {
      return { success: false, error: 'Cliente não encontrado para edição.' };
    }

    let limiteCreditoNum = '0';
    if (formData.limiteCredito !== undefined && formData.limiteCredito !== null && formData.limiteCredito !== '') {
      const parsed = typeof formData.limiteCredito === 'number'
        ? formData.limiteCredito
        : parseFloat(String(formData.limiteCredito).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.'));
      limiteCreditoNum = isNaN(parsed) ? '0' : parsed.toFixed(2);
    }

    const updateValues = {
      tipoPessoa: formData.tipoPessoa || oldCliente.tipoPessoa,
      nomeRazaoSocial: nomeRazao.toUpperCase(),
      nomeFantasia: formData.nomeFantasia?.trim() ? formData.nomeFantasia.trim().toUpperCase() : null,
      cpfCnpj: formData.cpfCnpj?.trim() || null,
      rgIe: formData.rgIe?.trim() || null,
      cep: formData.cep?.trim() || null,
      endereco: formData.endereco?.trim() ? formData.endereco.trim().toUpperCase() : null,
      numero: formData.numero?.trim() || null,
      complemento: formData.complemento?.trim() ? formData.complemento.trim().toUpperCase() : null,
      bairro: formData.bairro?.trim() ? formData.bairro.trim().toUpperCase() : null,
      cidade: formData.cidade?.trim() ? formData.cidade.trim().toUpperCase() : null,
      estado: formData.estado?.trim() ? formData.estado.trim().toUpperCase() : null,
      ibge: formData.ibge?.trim() || null,
      telefone: formData.telefone?.trim() || null,
      celular: formData.celular?.trim() || null,
      email: formData.email?.trim() ? formData.email.trim().toLowerCase() : null,
      representanteId: formData.representanteId || null,
      suframa: formData.suframa?.trim() || null,
      contribuinte: formData.contribuinte ?? false,
      classificacao: formData.classificacao?.trim() || 'Comercial',
      limiteCredito: limiteCreditoNum,
      tabelaPreco: formData.tabelaPreco ?? 0,
      observacoes: formData.observacoes?.trim() || null,
      ativo: formData.ativo ?? oldCliente.ativo,
      updatedAt: new Date(),
    };

    let updatedClient: Cliente | undefined;

    await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(clientes)
        .set(updateValues)
        .where(eq(clientes.id, id))
        .returning();

      updatedClient = updated;

      // Gravar auditoria
      await tx.insert(auditLogs).values({
        tabela: 'clientes',
        registroId: id,
        acao: 'UPDATE',
        dadosAntigos: oldCliente,
        dadosNovos: updated,
        userId: actor.currentUserId,
        userName: actor.currentUserName,
        userEmail: actor.currentUserEmail,
        ipAddress: actor.ipAddress,
        userAgent: actor.userAgent,
      });
    });

    return { success: true, data: updatedClient };
  } catch (err: unknown) {
    console.error('[updateClienteAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao atualizar dados do cliente.';
    if (errorMsg.includes('cpf_cnpj') || errorMsg.includes('unique constraint')) {
      return { success: false, error: 'Já existe outro cliente cadastrado com este CPF/CNPJ.' };
    }
    return { success: false, error: errorMsg };
  }
}

/**
 * Inativa ou reativa um cliente no sistema
 */
export async function toggleStatusClienteAction(
  id: string,
  ativo: boolean,
  motivo?: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const actor = await getAuditActor();

    const [oldCliente] = await db
      .select()
      .from(clientes)
      .where(eq(clientes.id, id))
      .limit(1);

    if (!oldCliente) {
      return { success: false, error: 'Cliente não encontrado.' };
    }

    await db.transaction(async (tx) => {
      await tx
        .update(clientes)
        .set({
          ativo,
          updatedAt: new Date(),
        })
        .where(eq(clientes.id, id));

      await tx.insert(auditLogs).values({
        tabela: 'clientes',
        registroId: id,
        acao: ativo ? 'UPDATE' : 'DELETE',
        dadosAntigos: { ativo: oldCliente.ativo },
        dadosNovos: { ativo, motivo: motivo || null },
        camposAlterados: ['ativo'],
        userId: actor.currentUserId,
        userName: actor.currentUserName,
        userEmail: actor.currentUserEmail,
        ipAddress: actor.ipAddress,
        userAgent: actor.userAgent,
      });
    });

    return { success: true };
  } catch (err: unknown) {
    console.error('[toggleStatusClienteAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao alterar status do cliente.';
    return { success: false, error: errorMsg };
  }
}

'use server';

import { db } from '@/lib/db/client';
import { fornecedores, type Fornecedor, type NewFornecedor } from '@/db/schema/fornecedores';
import { auditLogs } from '@/db/schema/audit-logs';
import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';
import { eq, desc } from 'drizzle-orm';
import type { FornecedorFormData, FornecedoresResponse } from '@/components/suppliers/types';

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
 * Consulta todos os fornecedores cadastrados e calcula métricas para os KPI cards
 */
export async function getFornecedoresAction(): Promise<FornecedoresResponse> {
  try {
    const data = await db
      .select()
      .from(fornecedores)
      .orderBy(desc(fornecedores.createdAt));

    let total = data.length;
    let ativos = 0;
    let inativos = 0;
    let limiteTotal = 0;

    for (const f of data) {
      if (f.ativo) ativos++;
      else inativos++;

      if (f.limiteCredito) {
        const lim = parseFloat(String(f.limiteCredito));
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
    console.error('[getFornecedoresAction] Erro ao buscar fornecedores:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar fornecedores no banco de dados.';
    return {
      success: false,
      data: [],
      kpis: { total: 0, ativos: 0, inativos: 0, limiteTotal: 0 },
      error: errorMsg,
    };
  }
}

/**
 * Consulta um fornecedor específico por ID
 */
export async function getFornecedorByIdAction(id: string): Promise<{ success: boolean; data?: Fornecedor; error?: string }> {
  try {
    const [fornecedor] = await db
      .select()
      .from(fornecedores)
      .where(eq(fornecedores.id, id))
      .limit(1);

    if (!fornecedor) {
      return { success: false, error: 'Fornecedor não encontrado.' };
    }

    return { success: true, data: fornecedor };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar fornecedor.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Cria um novo fornecedor com registro em auditoria
 */
export async function createFornecedorAction(
  formData: FornecedorFormData,
): Promise<{ success: boolean; data?: Fornecedor; error?: string }> {
  try {
    const nomeRazao = formData.nomeRazaoSocial?.trim();
    if (!nomeRazao) {
      return { success: false, error: 'Razão Social / Nome Completo é obrigatório.' };
    }

    const actor = await getAuditActor();

    // Normaliza limite de crédito para formato numérico
    let limiteCreditoNum = '0';
    if (formData.limiteCredito !== undefined && formData.limiteCredito !== null && formData.limiteCredito !== '') {
      let parsed: number;
      if (typeof formData.limiteCredito === 'number') {
        parsed = formData.limiteCredito;
      } else {
        const str = String(formData.limiteCredito).trim();
        parsed = str.includes(',')
          ? parseFloat(str.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.'))
          : parseFloat(str.replace(/[^\d.-]/g, ''));
      }
      limiteCreditoNum = isNaN(parsed) ? '0' : parsed.toFixed(2);
    }

    const valuesToInsert: NewFornecedor = {
      tipoPessoa: formData.tipoPessoa || 'PJ',
      nomeRazaoSocial: nomeRazao.toUpperCase(),
      nomeFantasia: formData.nomeFantasia?.trim() ? formData.nomeFantasia.trim().toUpperCase() : null,
      cpfCnpj: formData.cpfCnpj?.trim() || null,
      rgIe: formData.rgIe?.trim() || null,
      inscricaoMunicipal: formData.inscricaoMunicipal?.trim() || null,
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
      site: formData.site?.trim() ? formData.site.trim().toLowerCase() : null,
      contatoNome: formData.contatoNome?.trim() ? formData.contatoNome.trim().toUpperCase() : null,
      contatoCargo: formData.contatoCargo?.trim() ? formData.contatoCargo.trim().toUpperCase() : null,
      categoria: formData.categoria?.trim() || null,
      condicaoPagamento: formData.condicaoPagamento?.trim() || null,
      prazoEntregaDias: formData.prazoEntregaDias ?? null,
      freteTipo: formData.freteTipo?.trim() || null,
      limiteCredito: limiteCreditoNum,
      tabelaPreco: formData.tabelaPreco ?? 0,
      observacoes: formData.observacoes?.trim() || null,
      ativo: formData.ativo ?? true,
    };

    let createdFornecedor: Fornecedor | undefined;

    await db.transaction(async (tx) => {
      // 1. Inserir fornecedor
      const [inserted] = await tx
        .insert(fornecedores)
        .values(valuesToInsert)
        .returning();

      createdFornecedor = inserted;

      // 2. Gravar registro em audit_logs
      await tx.insert(auditLogs).values({
        tabela: 'fornecedores',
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

    return { success: true, data: createdFornecedor };
  } catch (err: unknown) {
    console.error('[createFornecedorAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao cadastrar fornecedor.';
    if (errorMsg.includes('cpf_cnpj') || errorMsg.includes('unique constraint')) {
      return { success: false, error: 'Já existe um fornecedor cadastrado com este CPF/CNPJ.' };
    }
    return { success: false, error: errorMsg };
  }
}

/**
 * Atualiza um fornecedor existente com registro em auditoria
 */
export async function updateFornecedorAction(
  id: string,
  formData: FornecedorFormData,
): Promise<{ success: boolean; data?: Fornecedor; error?: string }> {
  try {
    const nomeRazao = formData.nomeRazaoSocial?.trim();
    if (!nomeRazao) {
      return { success: false, error: 'Razão Social / Nome Completo é obrigatório.' };
    }

    const actor = await getAuditActor();

    // 1. Buscar estado atual para auditoria
    const [oldFornecedor] = await db
      .select()
      .from(fornecedores)
      .where(eq(fornecedores.id, id))
      .limit(1);

    if (!oldFornecedor) {
      return { success: false, error: 'Fornecedor não encontrado para edição.' };
    }

    let limiteCreditoNum = '0';
    if (formData.limiteCredito !== undefined && formData.limiteCredito !== null && formData.limiteCredito !== '') {
      let parsed: number;
      if (typeof formData.limiteCredito === 'number') {
        parsed = formData.limiteCredito;
      } else {
        const str = String(formData.limiteCredito).trim();
        parsed = str.includes(',')
          ? parseFloat(str.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.'))
          : parseFloat(str.replace(/[^\d.-]/g, ''));
      }
      limiteCreditoNum = isNaN(parsed) ? '0' : parsed.toFixed(2);
    }

    const updateValues = {
      tipoPessoa: formData.tipoPessoa || oldFornecedor.tipoPessoa,
      nomeRazaoSocial: nomeRazao.toUpperCase(),
      nomeFantasia: formData.nomeFantasia?.trim() ? formData.nomeFantasia.trim().toUpperCase() : null,
      cpfCnpj: formData.cpfCnpj?.trim() || null,
      rgIe: formData.rgIe?.trim() || null,
      inscricaoMunicipal: formData.inscricaoMunicipal?.trim() || null,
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
      site: formData.site?.trim() ? formData.site.trim().toLowerCase() : null,
      contatoNome: formData.contatoNome?.trim() ? formData.contatoNome.trim().toUpperCase() : null,
      contatoCargo: formData.contatoCargo?.trim() ? formData.contatoCargo.trim().toUpperCase() : null,
      categoria: formData.categoria?.trim() || null,
      condicaoPagamento: formData.condicaoPagamento?.trim() || null,
      prazoEntregaDias: formData.prazoEntregaDias ?? null,
      freteTipo: formData.freteTipo?.trim() || null,
      limiteCredito: limiteCreditoNum,
      tabelaPreco: formData.tabelaPreco ?? 0,
      observacoes: formData.observacoes?.trim() || null,
      ativo: formData.ativo ?? oldFornecedor.ativo,
      updatedAt: new Date(),
    };

    let updatedFornecedor: Fornecedor | undefined;

    await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(fornecedores)
        .set(updateValues)
        .where(eq(fornecedores.id, id))
        .returning();

      updatedFornecedor = updated;

      // Gravar auditoria
      await tx.insert(auditLogs).values({
        tabela: 'fornecedores',
        registroId: id,
        acao: 'UPDATE',
        dadosAntigos: oldFornecedor,
        dadosNovos: updated,
        userId: actor.currentUserId,
        userName: actor.currentUserName,
        userEmail: actor.currentUserEmail,
        ipAddress: actor.ipAddress,
        userAgent: actor.userAgent,
      });
    });

    return { success: true, data: updatedFornecedor };
  } catch (err: unknown) {
    console.error('[updateFornecedorAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao atualizar dados do fornecedor.';
    if (errorMsg.includes('cpf_cnpj') || errorMsg.includes('unique constraint')) {
      return { success: false, error: 'Já existe outro fornecedor cadastrado com este CPF/CNPJ.' };
    }
    return { success: false, error: errorMsg };
  }
}

/**
 * Inativa ou reativa um fornecedor no sistema
 */
export async function toggleStatusFornecedorAction(
  id: string,
  ativo: boolean,
  motivo?: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const actor = await getAuditActor();

    const [oldFornecedor] = await db
      .select()
      .from(fornecedores)
      .where(eq(fornecedores.id, id))
      .limit(1);

    if (!oldFornecedor) {
      return { success: false, error: 'Fornecedor não encontrado.' };
    }

    await db.transaction(async (tx) => {
      await tx
        .update(fornecedores)
        .set({
          ativo,
          updatedAt: new Date(),
        })
        .where(eq(fornecedores.id, id));

      await tx.insert(auditLogs).values({
        tabela: 'fornecedores',
        registroId: id,
        acao: ativo ? 'UPDATE' : 'DELETE',
        dadosAntigos: { ativo: oldFornecedor.ativo },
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
    console.error('[toggleStatusFornecedorAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao alterar status do fornecedor.';
    return { success: false, error: errorMsg };
  }
}

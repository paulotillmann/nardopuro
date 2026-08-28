'use server';

import { db } from '@/lib/db/client';
import { produtos, categoriasProduto, type Produto, type NewProduto, type CategoriaProduto } from '@/db/schema/produtos';
import { auditLogs } from '@/db/schema/audit-logs';
import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';
import { eq, desc } from 'drizzle-orm';
import type { ProdutoFormData, ProdutosResponse } from '@/components/products/types';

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

/** Normaliza valor numérico para string decimal.
 *  Detecta formato brasileiro (1.234,56 → vírgula como decimal)
 *  vs formato padrão (1234.56 → ponto como decimal).
 */
function normalizeNumeric(val: string | number | null | undefined, scale: number = 2): string {
  if (val === undefined || val === null || val === '') return '0';
  if (typeof val === 'number') return isNaN(val) ? '0' : val.toFixed(scale);

  const str = String(val).trim();

  let parsed: number;
  if (str.includes(',')) {
    // Formato brasileiro: 1.234,56 → remove pontos (milhar), troca vírgula por ponto
    parsed = parseFloat(str.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.'));
  } else {
    // Formato padrão: 1234.56 → parse direto
    parsed = parseFloat(str.replace(/[^\d.-]/g, ''));
  }

  return isNaN(parsed) ? '0' : parsed.toFixed(scale);
}

/**
 * Consulta todas as categorias de produto ativas
 */
export async function getCategoriasAction(): Promise<{ success: boolean; data: CategoriaProduto[]; error?: string }> {
  try {
    const data = await db
      .select()
      .from(categoriasProduto)
      .orderBy(categoriasProduto.nome);

    return { success: true, data };
  } catch (err: unknown) {
    console.error('[getCategoriasAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar categorias.';
    return { success: false, data: [], error: errorMsg };
  }
}

/**
 * Consulta todos os produtos cadastrados e calcula métricas para os KPI cards
 */
export async function getProdutosAction(): Promise<ProdutosResponse> {
  try {
    const data = await db
      .select()
      .from(produtos)
      .orderBy(desc(produtos.createdAt));

    let total = data.length;
    let ativos = 0;
    let inativos = 0;
    let valorEstoque = 0;
    let abaixoMinimo = 0;

    for (const p of data) {
      if (p.ativo) ativos++;
      else inativos++;

      const custo = parseFloat(String(p.precoCusto || '0'));
      const qtd = parseFloat(String(p.estoqueAtual || '0'));
      if (!isNaN(custo) && !isNaN(qtd)) valorEstoque += custo * qtd;

      const estoqueAtual = parseFloat(String(p.estoqueAtual || '0'));
      const estoqueMin = parseFloat(String(p.estoqueMinimo || '0'));
      if (estoqueMin > 0 && estoqueAtual < estoqueMin && p.ativo) abaixoMinimo++;
    }

    return {
      success: true,
      data,
      kpis: { total, ativos, inativos, valorEstoque, abaixoMinimo },
    };
  } catch (err: unknown) {
    console.error('[getProdutosAction] Erro ao buscar produtos:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar produtos no banco de dados.';
    return {
      success: false,
      data: [],
      kpis: { total: 0, ativos: 0, inativos: 0, valorEstoque: 0, abaixoMinimo: 0 },
      error: errorMsg,
    };
  }
}

/**
 * Cria um novo produto com registro em auditoria
 */
export async function createProdutoAction(
  formData: ProdutoFormData,
): Promise<{ success: boolean; data?: Produto; error?: string }> {
  try {
    const descricao = formData.descricao?.trim();
    if (!descricao) {
      return { success: false, error: 'Descrição do produto é obrigatória.' };
    }

    const actor = await getAuditActor();

    const valuesToInsert: NewProduto = {
      codigoEan: formData.codigoEan?.trim() || null,
      descricao: descricao.toUpperCase(),
      categoriaId: formData.categoriaId || null,
      unidadeMedida: formData.unidadeMedida?.trim() || 'UND',
      qtdEmbalagem: formData.qtdEmbalagem ?? 1,
      ncm: formData.ncm?.trim() || null,
      cest: formData.cest?.trim() || null,
      csosn: formData.csosn?.trim() || null,
      cfop: formData.cfop?.trim() || null,
      cstPisCofins: formData.cstPisCofins?.trim() || null,
      classificacaoFiscal: formData.classificacaoFiscal?.trim() || null,
      origem: formData.origem?.trim() || '0',
      precoCusto: normalizeNumeric(formData.precoCusto),
      substituicaoTributaria: normalizeNumeric(formData.substituicaoTributaria, 4),
      receitaAliquota: normalizeNumeric(formData.receitaAliquota, 4),
      precoVenda: normalizeNumeric(formData.precoVenda),
      margemLucro: normalizeNumeric(formData.margemLucro, 4),
      icmsEstadual: normalizeNumeric(formData.icmsEstadual, 4),
      icmsOutrosUf: normalizeNumeric(formData.icmsOutrosUf, 4),
      valorIpi: normalizeNumeric(formData.valorIpi, 4),
      valorCofins: normalizeNumeric(formData.valorCofins, 4),
      estoqueAtual: normalizeNumeric(formData.estoqueAtual, 3),
      estoqueMinimo: normalizeNumeric(formData.estoqueMinimo, 3),
      localizacao: formData.localizacao?.trim()?.toUpperCase() || null,
      precoPromocional: formData.precoPromocional ? normalizeNumeric(formData.precoPromocional) : null,
      comissao: normalizeNumeric(formData.comissao, 4),
      marca: formData.marca?.trim()?.toUpperCase() || null,
      unidadeModelo: formData.unidadeModelo?.trim()?.toUpperCase() || null,
      fornecedorId: formData.fornecedorId || null,
      ativo: formData.ativo ?? true,
    };

    let createdProduto: Produto | undefined;

    await db.transaction(async (tx) => {
      const [inserted] = await tx
        .insert(produtos)
        .values(valuesToInsert)
        .returning();

      createdProduto = inserted;

      await tx.insert(auditLogs).values({
        tabela: 'produtos',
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

    return { success: true, data: createdProduto };
  } catch (err: unknown) {
    console.error('[createProdutoAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao cadastrar produto.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Atualiza um produto existente com registro em auditoria
 */
export async function updateProdutoAction(
  id: string,
  formData: ProdutoFormData,
): Promise<{ success: boolean; data?: Produto; error?: string }> {
  try {
    const descricao = formData.descricao?.trim();
    if (!descricao) {
      return { success: false, error: 'Descrição do produto é obrigatória.' };
    }

    const actor = await getAuditActor();

    const [oldProduto] = await db
      .select()
      .from(produtos)
      .where(eq(produtos.id, id))
      .limit(1);

    if (!oldProduto) {
      return { success: false, error: 'Produto não encontrado para edição.' };
    }

    const updateValues = {
      codigoEan: formData.codigoEan?.trim() || null,
      descricao: descricao.toUpperCase(),
      categoriaId: formData.categoriaId || null,
      unidadeMedida: formData.unidadeMedida?.trim() || 'UND',
      qtdEmbalagem: formData.qtdEmbalagem ?? 1,
      ncm: formData.ncm?.trim() || null,
      cest: formData.cest?.trim() || null,
      csosn: formData.csosn?.trim() || null,
      cfop: formData.cfop?.trim() || null,
      cstPisCofins: formData.cstPisCofins?.trim() || null,
      classificacaoFiscal: formData.classificacaoFiscal?.trim() || null,
      origem: formData.origem?.trim() || '0',
      precoCusto: normalizeNumeric(formData.precoCusto),
      substituicaoTributaria: normalizeNumeric(formData.substituicaoTributaria, 4),
      receitaAliquota: normalizeNumeric(formData.receitaAliquota, 4),
      precoVenda: normalizeNumeric(formData.precoVenda),
      margemLucro: normalizeNumeric(formData.margemLucro, 4),
      icmsEstadual: normalizeNumeric(formData.icmsEstadual, 4),
      icmsOutrosUf: normalizeNumeric(formData.icmsOutrosUf, 4),
      valorIpi: normalizeNumeric(formData.valorIpi, 4),
      valorCofins: normalizeNumeric(formData.valorCofins, 4),
      estoqueAtual: normalizeNumeric(formData.estoqueAtual, 3),
      estoqueMinimo: normalizeNumeric(formData.estoqueMinimo, 3),
      localizacao: formData.localizacao?.trim()?.toUpperCase() || null,
      precoPromocional: formData.precoPromocional ? normalizeNumeric(formData.precoPromocional) : null,
      comissao: normalizeNumeric(formData.comissao, 4),
      marca: formData.marca?.trim()?.toUpperCase() || null,
      unidadeModelo: formData.unidadeModelo?.trim()?.toUpperCase() || null,
      fornecedorId: formData.fornecedorId || null,
      ativo: formData.ativo ?? oldProduto.ativo,
      updatedAt: new Date(),
    };

    let updatedProduto: Produto | undefined;

    await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(produtos)
        .set(updateValues)
        .where(eq(produtos.id, id))
        .returning();

      updatedProduto = updated;

      await tx.insert(auditLogs).values({
        tabela: 'produtos',
        registroId: id,
        acao: 'UPDATE',
        dadosAntigos: oldProduto,
        dadosNovos: updated,
        userId: actor.currentUserId,
        userName: actor.currentUserName,
        userEmail: actor.currentUserEmail,
        ipAddress: actor.ipAddress,
        userAgent: actor.userAgent,
      });
    });

    return { success: true, data: updatedProduto };
  } catch (err: unknown) {
    console.error('[updateProdutoAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao atualizar dados do produto.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Inativa ou reativa um produto no sistema
 */
export async function toggleStatusProdutoAction(
  id: string,
  ativo: boolean,
  motivo?: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const actor = await getAuditActor();

    const [oldProduto] = await db
      .select()
      .from(produtos)
      .where(eq(produtos.id, id))
      .limit(1);

    if (!oldProduto) {
      return { success: false, error: 'Produto não encontrado.' };
    }

    await db.transaction(async (tx) => {
      await tx
        .update(produtos)
        .set({ ativo, updatedAt: new Date() })
        .where(eq(produtos.id, id));

      await tx.insert(auditLogs).values({
        tabela: 'produtos',
        registroId: id,
        acao: ativo ? 'UPDATE' : 'DELETE',
        dadosAntigos: { ativo: oldProduto.ativo },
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
    console.error('[toggleStatusProdutoAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao alterar status do produto.';
    return { success: false, error: errorMsg };
  }
}

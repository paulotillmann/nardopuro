'use server';

import { db } from '@/lib/db/client';
import { movimentacoesEstoque, type NewMovimentacaoEstoque } from '@/db/schema/movimentacoes-estoque';
import { produtos } from '@/db/schema/produtos';
import { fornecedores } from '@/db/schema/fornecedores';
import { auditLogs } from '@/db/schema/audit-logs';
import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';
import { eq, desc, sql, and, gte } from 'drizzle-orm';
import type { MovimentacoesResponse, MovimentacaoRow, EntradaEstoqueFormData } from '@/components/stock-movements/types';

/**
 * Obtém o usuário da sessão atual
 */
async function getAuditActor() {
  const reqHeaders = await headers();
  let currentUserId: string | null = null;
  let currentUserName: string = 'Sistema / Usuário';
  let currentUserEmail: string = 'usuario@nardopuro.com.br';

  try {
    const session = await auth.api.getSession({ headers: reqHeaders });
    if (session?.user) {
      currentUserId = session.user.id;
      currentUserName = session.user.name || session.user.email;
      currentUserEmail = session.user.email;
    }
  } catch {
    // continua com fallback
  }

  const ipAddress =
    reqHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    reqHeaders.get('x-real-ip') ||
    '::1';
  const userAgent = reqHeaders.get('user-agent') || 'Browser';

  return { currentUserId, currentUserName, currentUserEmail, ipAddress, userAgent };
}

/** Normaliza valor numérico */
function normalizeNumeric(val: string | number | null | undefined, scale: number = 2): string {
  if (val === undefined || val === null || val === '') return '0';
  if (typeof val === 'number') return isNaN(val) ? '0' : val.toFixed(scale);

  const str = String(val).trim();
  let parsed: number;
  if (str.includes(',')) {
    parsed = parseFloat(str.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.'));
  } else {
    parsed = parseFloat(str.replace(/[^\d.-]/g, ''));
  }
  return isNaN(parsed) ? '0' : parsed.toFixed(scale);
}

/**
 * Lista todas as movimentações com dados do produto e fornecedor + KPIs
 */
export async function getMovimentacoesAction(): Promise<MovimentacoesResponse> {
  try {
    const rows = await db
      .select({
        id: movimentacoesEstoque.id,
        codigo: movimentacoesEstoque.codigo,
        produtoId: movimentacoesEstoque.produtoId,
        fornecedorId: movimentacoesEstoque.fornecedorId,
        tipoMovimento: movimentacoesEstoque.tipoMovimento,
        tipoEntrada: movimentacoesEstoque.tipoEntrada,
        quantidade: movimentacoesEstoque.quantidade,
        custoUnitario: movimentacoesEstoque.custoUnitario,
        custoTotal: movimentacoesEstoque.custoTotal,
        saldoAnterior: movimentacoesEstoque.saldoAnterior,
        saldoPosterior: movimentacoesEstoque.saldoPosterior,
        numeroNf: movimentacoesEstoque.numeroNf,
        serieNf: movimentacoesEstoque.serieNf,
        dataNf: movimentacoesEstoque.dataNf,
        dataMovimento: movimentacoesEstoque.dataMovimento,
        motivo: movimentacoesEstoque.motivo,
        userId: movimentacoesEstoque.userId,
        userName: movimentacoesEstoque.userName,
        createdAt: movimentacoesEstoque.createdAt,
        // JOINs
        produtoDescricao: produtos.descricao,
        produtoCodigo: produtos.codigo,
        produtoUnidade: produtos.unidadeMedida,
        fornecedorNome: fornecedores.nomeRazaoSocial,
      })
      .from(movimentacoesEstoque)
      .leftJoin(produtos, eq(movimentacoesEstoque.produtoId, produtos.id))
      .leftJoin(fornecedores, eq(movimentacoesEstoque.fornecedorId, fornecedores.id))
      .orderBy(desc(movimentacoesEstoque.dataMovimento));

    // KPIs
    let totalEntradas = 0;
    let valorTotalEntradas = 0;
    let entradasMes = 0;
    let ultimaEntrada: string | null = null;

    const now = new Date();
    const inicioMes = new Date(now.getFullYear(), now.getMonth(), 1);

    for (const r of rows) {
      if (r.tipoMovimento === 'ENTRADA' || r.tipoMovimento === 'AJUSTE_POSITIVO') {
        totalEntradas++;
        const ct = parseFloat(String(r.custoTotal || '0'));
        if (!isNaN(ct)) valorTotalEntradas += ct;

        if (r.dataMovimento && new Date(r.dataMovimento) >= inicioMes) {
          entradasMes++;
        }

        if (!ultimaEntrada && r.dataMovimento) {
          ultimaEntrada = new Date(r.dataMovimento).toLocaleDateString('pt-BR');
        }
      }
    }

    return {
      success: true,
      data: rows as MovimentacaoRow[],
      kpis: { totalEntradas, valorTotalEntradas, entradasMes, ultimaEntrada },
    };
  } catch (err: unknown) {
    console.error('[getMovimentacoesAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar movimentações.';
    return {
      success: false,
      data: [],
      kpis: { totalEntradas: 0, valorTotalEntradas: 0, entradasMes: 0, ultimaEntrada: null },
      error: errorMsg,
    };
  }
}

/**
 * Registra uma entrada de estoque:
 * 1. Busca saldo atual do produto
 * 2. Calcula novo saldo
 * 3. Insere movimentação
 * 4. Atualiza estoque_atual do produto
 * 5. Grava audit log
 */
export async function createEntradaEstoqueAction(
  formData: EntradaEstoqueFormData,
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!formData.produtoId) {
      return { success: false, error: 'Selecione um produto para registrar a entrada.' };
    }

    const qtd = parseFloat(normalizeNumeric(formData.quantidade, 3));
    if (qtd <= 0) {
      return { success: false, error: 'A quantidade deve ser maior que zero.' };
    }

    const custoUn = parseFloat(normalizeNumeric(formData.custoUnitario));
    const custoTotal = qtd * custoUn;

    const actor = await getAuditActor();

    await db.transaction(async (tx) => {
      // 1. Buscar saldo atual do produto e dados de preço/margem
      const [produto] = await tx
        .select({
          id: produtos.id,
          estoqueAtual: produtos.estoqueAtual,
          estoqueCompra: produtos.estoqueCompra,
          descricao: produtos.descricao,
          precoCusto: produtos.precoCusto,
          precoVenda: produtos.precoVenda,
          margemLucro: produtos.margemLucro,
        })
        .from(produtos)
        .where(eq(produtos.id, formData.produtoId))
        .limit(1);

      if (!produto) {
        throw new Error('Produto não encontrado no banco de dados.');
      }

      const saldoAnterior = parseFloat(String(produto.estoqueAtual || '0'));
      const saldoPosterior = saldoAnterior + qtd;
      const estoqueCompraAnterior = parseFloat(String(produto.estoqueCompra || '0'));
      const estoqueCompraPosterior = (isNaN(estoqueCompraAnterior) ? 0 : estoqueCompraAnterior) + qtd;

      // 2. Inserir movimentação
      const [inserted] = await tx
        .insert(movimentacoesEstoque)
        .values({
          produtoId: formData.produtoId,
          fornecedorId: formData.fornecedorId || null,
          tipoMovimento: 'ENTRADA',
          tipoEntrada: formData.tipoEntrada || 'Compra',
          quantidade: qtd.toFixed(3),
          custoUnitario: custoUn.toFixed(2),
          custoTotal: custoTotal.toFixed(2),
          saldoAnterior: saldoAnterior.toFixed(3),
          saldoPosterior: saldoPosterior.toFixed(3),
          numeroNf: formData.numeroNf?.trim() || null,
          serieNf: formData.serieNf?.trim() || null,
          dataNf: formData.dataNf || null,
          motivo: formData.motivo?.trim() || null,
          userId: actor.currentUserId,
          userName: actor.currentUserName,
        })
        .returning();

      // 3. Atualizar estoque_atual, estoque_compra, e preço de custo/margem se custoUn > 0
      const updateData: {
        estoqueAtual: string;
        estoqueCompra: string;
        updatedAt: Date;
        precoCusto?: string;
        margemLucro?: string;
      } = {
        estoqueAtual: saldoPosterior.toFixed(3),
        estoqueCompra: estoqueCompraPosterior.toFixed(3),
        updatedAt: new Date(),
      };

      if (custoUn > 0) {
        updateData.precoCusto = custoUn.toFixed(2);
        const precoVendaNum = parseFloat(String(produto.precoVenda || '0'));
        if (precoVendaNum > 0) {
          const novaMargem = ((precoVendaNum - custoUn) / custoUn) * 100;
          updateData.margemLucro = novaMargem.toFixed(4);
        }
      }

      await tx
        .update(produtos)
        .set(updateData)
        .where(eq(produtos.id, formData.produtoId));

      // 4. Audit log
      await tx.insert(auditLogs).values({
        tabela: 'movimentacoes_estoque',
        registroId: inserted.id,
        acao: 'INSERT',
        dadosNovos: {
          ...inserted,
          produtoDescricao: produto.descricao,
          saldoAnterior: saldoAnterior.toFixed(3),
          saldoPosterior: saldoPosterior.toFixed(3),
          custoAtualizado: custoUn > 0 ? custoUn.toFixed(2) : undefined,
        },
        userId: actor.currentUserId,
        userName: actor.currentUserName,
        userEmail: actor.currentUserEmail,
        ipAddress: actor.ipAddress,
        userAgent: actor.userAgent,
      });
    });

    try {
      const { revalidatePath } = await import('next/cache');
      revalidatePath('/estoque');
      revalidatePath('/produtos');
      revalidatePath('/posicao-estoque');
      revalidatePath('/dashboard');
    } catch {
      // Revalidação segura
    }

    return { success: true };
  } catch (err: unknown) {
    console.error('[createEntradaEstoqueAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao registrar entrada de estoque.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Exclui uma movimentação de estoque e reverte (estorna) o impacto no saldo do produto:
 * - Se foi ENTRADA/AJUSTE_POSITIVO: subtrai a quantidade do produto.estoque_atual
 * - Se foi SAIDA/AJUSTE_NEGATIVO: soma a quantidade ao produto.estoque_atual
 * - Exclui o registro de movimentacoes_estoque
 * - Grava audit log com motivo e dados da reversão
 */
export async function deleteMovimentacaoAction(
  id: string,
  motivo?: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const actor = await getAuditActor();

    const [movimentacao] = await db
      .select()
      .from(movimentacoesEstoque)
      .where(eq(movimentacoesEstoque.id, id))
      .limit(1);

    if (!movimentacao) {
      return { success: false, error: 'Movimentação não encontrada para exclusão.' };
    }

    await db.transaction(async (tx) => {
      // 1. Buscar produto atual
      const [produto] = await tx
        .select({
          id: produtos.id,
          estoqueAtual: produtos.estoqueAtual,
          estoqueCompra: produtos.estoqueCompra,
          descricao: produtos.descricao,
        })
        .from(produtos)
        .where(eq(produtos.id, movimentacao.produtoId))
        .limit(1);

      if (produto) {
        const saldoAtual = parseFloat(String(produto.estoqueAtual || '0'));
        const qtdMovimento = parseFloat(String(movimentacao.quantidade || '0'));
        const estoqueCompraAtual = parseFloat(String(produto.estoqueCompra || '0'));

        let saldoRevertido = saldoAtual;
        let estoqueCompraRevertido = isNaN(estoqueCompraAtual) ? 0 : estoqueCompraAtual;

        if (
          movimentacao.tipoMovimento === 'ENTRADA' ||
          movimentacao.tipoMovimento === 'AJUSTE_POSITIVO'
        ) {
          // Reverter entrada = subtrair do estoque atual e estoque compra
          saldoRevertido = saldoAtual - qtdMovimento;
          estoqueCompraRevertido = Math.max(0, estoqueCompraRevertido - qtdMovimento);
        } else if (
          movimentacao.tipoMovimento === 'SAIDA' ||
          movimentacao.tipoMovimento === 'AJUSTE_NEGATIVO'
        ) {
          // Reverter saída = somar ao estoque atual
          saldoRevertido = saldoAtual + qtdMovimento;
        }

        // Atualizar saldo do produto estornado
        await tx
          .update(produtos)
          .set({
            estoqueAtual: saldoRevertido.toFixed(3),
            estoqueCompra: estoqueCompraRevertido.toFixed(3),
            updatedAt: new Date(),
          })
          .where(eq(produtos.id, movimentacao.produtoId));
      }

      // 2. Excluir a movimentação
      await tx
        .delete(movimentacoesEstoque)
        .where(eq(movimentacoesEstoque.id, id));

      // 3. Registrar auditoria do estorno
      await tx.insert(auditLogs).values({
        tabela: 'movimentacoes_estoque',
        registroId: id,
        acao: 'DELETE',
        dadosAntigos: movimentacao,
        dadosNovos: {
          motivoExclusao: motivo || 'Exclusão manual e estorno de movimentação de estoque',
          produtoId: movimentacao.produtoId,
          quantidadeEstornada: movimentacao.quantidade,
        },
        camposAlterados: ['id', 'quantidade', 'saldo_posterior'],
        userId: actor.currentUserId,
        userName: actor.currentUserName,
        userEmail: actor.currentUserEmail,
        ipAddress: actor.ipAddress,
        userAgent: actor.userAgent,
      });
    });

    return { success: true };
  } catch (err: unknown) {
    console.error('[deleteMovimentacaoAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao excluir e estornar movimentação.';
    return { success: false, error: errorMsg };
  }
}


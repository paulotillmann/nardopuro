'use server';

import { db } from '@/lib/db/client';
import { produtos } from '@/db/schema/produtos';
import { movimentacoesEstoque } from '@/db/schema/movimentacoes-estoque';
import { vendaItens, vendas } from '@/db/schema/vendas';
import { sql, asc, or, eq, ne } from 'drizzle-orm';

export interface PosicaoEstoqueItem {
  id: string;
  codigo: number | null;
  codigoEan: string | null;
  descricao: string;
  unidadeMedida: string;
  estoqueAtual: number;
  estoqueCompra: number;
  estoqueFarmacia: number;
  estoqueTester: number;
  precoVenda: number;
  dataUltimaCompra: string | null;
  dataUltimaVenda: string | null;
  ativo: boolean;
}

export interface GetPosicaoEstoqueParams {
  search?: string;
}

export interface PosicaoEstoqueResponse {
  success: boolean;
  data: PosicaoEstoqueItem[];
  totalRecords: number;
  error?: string;
}

/**
 * Consulta a Posição de Estoque consolidada de todos os produtos,
 * calculando datas de última compra (movimentações de entrada) e última venda (vendas aprovadas/faturadas).
 */
export async function getPosicaoEstoqueAction(
  params?: GetPosicaoEstoqueParams
): Promise<PosicaoEstoqueResponse> {
  try {
    const search = params?.search?.trim();

    // Executa em paralelo as consultas de produtos, datas de compras e datas de vendas
    const [rows, comprasAgrupadas, vendasAgrupadas] = await Promise.all([
      db
        .select({
          id: produtos.id,
          codigo: produtos.codigo,
          codigoEan: produtos.codigoEan,
          descricao: produtos.descricao,
          unidadeMedida: produtos.unidadeMedida,
          estoqueAtual: produtos.estoqueAtual,
          estoqueCompra: produtos.estoqueCompra,
          estoqueFarmacia: produtos.estoqueFarmacia,
          estoqueTester: produtos.estoqueTester,
          precoVenda: produtos.precoVenda,
          ativo: produtos.ativo,
        })
        .from(produtos)
        .orderBy(asc(produtos.descricao)),

      db
        .select({
          produtoId: movimentacoesEstoque.produtoId,
          maxData: sql<string>`MAX(${movimentacoesEstoque.dataMovimento})::text`,
        })
        .from(movimentacoesEstoque)
        .where(
          or(
            eq(movimentacoesEstoque.tipoMovimento, 'ENTRADA'),
            eq(movimentacoesEstoque.tipoMovimento, 'AJUSTE_POSITIVO')
          )
        )
        .groupBy(movimentacoesEstoque.produtoId),

      db
        .select({
          produtoId: vendaItens.produtoId,
          maxData: sql<string>`MAX(${vendas.dataEmissao})::text`,
        })
        .from(vendaItens)
        .innerJoin(vendas, eq(vendas.id, vendaItens.vendaId))
        .where(ne(vendas.status, 'CANCELADA'))
        .groupBy(vendaItens.produtoId),
    ]);

    // Mapeamento rápido por ID do produto
    const comprasMap = new Map<string, string>();
    for (const c of comprasAgrupadas) {
      if (c.produtoId && c.maxData) {
        comprasMap.set(c.produtoId, c.maxData);
      }
    }

    const vendasMap = new Map<string, string>();
    for (const v of vendasAgrupadas) {
      if (v.produtoId && v.maxData) {
        vendasMap.set(v.produtoId, v.maxData);
      }
    }

    const formattedData: PosicaoEstoqueItem[] = rows
      .filter((row) => {
        if (!search) return true;
        const term = search.toLowerCase();
        const desc = (row.descricao || '').toLowerCase();
        const cod = String(row.codigo || '');
        const ean = (row.codigoEan || '').toLowerCase();
        return desc.includes(term) || cod.includes(term) || ean.includes(term);
      })
      .map((row) => ({
        id: row.id,
        codigo: row.codigo,
        codigoEan: row.codigoEan,
        descricao: row.descricao,
        unidadeMedida: row.unidadeMedida || 'UND',
        estoqueAtual: parseFloat(String(row.estoqueAtual || '0')),
        estoqueCompra: parseFloat(String(row.estoqueCompra || '0')),
        estoqueFarmacia: parseFloat(String(row.estoqueFarmacia || '0')),
        estoqueTester: parseFloat(String(row.estoqueTester || '0')),
        precoVenda: parseFloat(String(row.precoVenda || '0')),
        dataUltimaCompra: comprasMap.get(row.id) || null,
        dataUltimaVenda: vendasMap.get(row.id) || null,
        ativo: row.ativo,
      }));

    return {
      success: true,
      data: formattedData,
      totalRecords: formattedData.length,
    };
  } catch (err: unknown) {
    console.error('[getPosicaoEstoqueAction] Erro ao consultar posição de estoque:', err);
    return {
      success: false,
      data: [],
      totalRecords: 0,
      error: err instanceof Error ? err.message : 'Erro ao buscar posição de estoque.',
    };
  }
}

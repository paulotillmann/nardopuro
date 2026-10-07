'use server';

import { db } from '@/lib/db/client';
import { contasReceber } from '@/db/schema/contas-receber';
import { vendas, vendaItens } from '@/db/schema/vendas';
import { produtos } from '@/db/schema/produtos';
import { vendedores } from '@/db/schema/vendedores';
import { eq, and, sql, desc } from 'drizzle-orm';
import type {
  ComissaoItemRow,
  ComissaoResumoVendedor,
  ComissaoKPIs,
  ComissoesResponse,
  VendedorOption,
  ComissaoVendaItem,
} from '@/components/comissoes/types';

/**
 * Consulta e consolida todas as comissões de vendas pagas baseadas no Contas a Receber
 */
export async function getComissoesAction(): Promise<ComissoesResponse> {
  try {
    // 1. Busca todos os vendedores ativos e usuários vinculados para opções de filtro e resolução inteligente
    const [vendedoresList, usersList] = await Promise.all([
      db
        .select({
          id: vendedores.id,
          nome: vendedores.nome,
          apelido: vendedores.apelido,
          usuarioId: vendedores.usuarioId,
          comissaoPercentual: vendedores.comissaoPercentual,
        })
        .from(vendedores)
        .where(eq(vendedores.ativo, true))
        .orderBy(vendedores.nome),
      db
        .select({
          id: sql`id::text`,
          name: sql`name::text`,
        })
        .from(sql`users`),
    ]);

    const normalize = (str?: string | null) =>
      str ? str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim() : '';

    const vendedorById = new Map<string, typeof vendedoresList[0]>();
    const vendedorByNome = new Map<string, typeof vendedoresList[0]>();
    const vendedorByApelido = new Map<string, typeof vendedoresList[0]>();
    const vendedorByUsuarioId = new Map<string, typeof vendedoresList[0]>();

    for (const v of vendedoresList) {
      vendedorById.set(v.id, v);
      if (v.nome) vendedorByNome.set(normalize(v.nome), v);
      if (v.apelido) vendedorByApelido.set(normalize(v.apelido), v);
      if (v.usuarioId) vendedorByUsuarioId.set(v.usuarioId, v);
    }

    // Mapeia também os nomes dos usuários do sistema aos respectivos vendedores
    const vendedorByUserName = new Map<string, typeof vendedoresList[0]>();
    for (const u of usersList) {
      if (u.id && u.name) {
        const linkedVend = vendedorByUsuarioId.get(String(u.id));
        if (linkedVend) {
          vendedorByUserName.set(normalize(String(u.name)), linkedVend);
        }
      }
    }

    const vendedoresOptions: VendedorOption[] = vendedoresList.map((v) => ({
      id: v.id,
      nome: v.nome,
      comissaoPercentual: Number(v.comissaoPercentual || 0),
    }));

    // 2. Busca todos os títulos de Contas a Receber com pagamentos realizados e vinculados a vendas
    const rawTitulos = await db
      .select({
        crId: contasReceber.id,
        crNumero: contasReceber.numero,
        documento: contasReceber.documento,
        parcela: contasReceber.parcela,
        totalParcelas: contasReceber.totalParcelas,
        statusConta: contasReceber.status,
        dataLiquidacao: contasReceber.dataLiquidacao,
        dataEmissaoConta: contasReceber.dataEmissao,
        dataVencimento: contasReceber.dataVencimento,
        valorOriginalTitulo: contasReceber.valorOriginal,
        valorPagoTitulo: contasReceber.valorPago,
        formaPagamentoNome: contasReceber.formaPagamentoNome,

        vendaId: vendas.id,
        vendaNumero: vendas.numero,
        tipoVenda: vendas.tipo,
        statusVenda: vendas.status,
        dataEmissaoVenda: vendas.dataEmissao,
        condicaoPagamento: vendas.condicaoPagamento,
        valorVendaTotal: vendas.valorTotal,

        vendedorId: vendas.vendedorId,
        vendedorNomeSnapshot: vendas.vendedorNome,
        vendedorNomeCadastrado: vendedores.nome,
        vendedorComissaoPercentual: vendedores.comissaoPercentual,

        clienteId: contasReceber.clienteId,
        clienteNome: contasReceber.clienteNome,
      })
      .from(contasReceber)
      .innerJoin(vendas, eq(contasReceber.vendaId, vendas.id))
      .leftJoin(vendedores, eq(vendas.vendedorId, vendedores.id))
      .where(
        and(
          eq(contasReceber.ativo, true),
          sql`(${contasReceber.valorPago} > 0 OR ${contasReceber.status} IN ('LIQUIDADO', 'LIQUIDADO_PARCIAL') OR ${contasReceber.dataLiquidacao} IS NOT NULL)`
        )
      )
      .orderBy(desc(contasReceber.dataLiquidacao), desc(contasReceber.dataEmissao));

    if (rawTitulos.length === 0) {
      return {
        success: true,
        items: [],
        resumoVendedores: [],
        kpis: {
          totalFaturadoPago: 0,
          custoTotalMercadoria: 0,
          lucroBrutoTotal: 0,
          totalComissoes: 0,
          margemMediaGeral: 0,
          qtdTitulosPagos: 0,
          qtdVendedoresAtivos: 0,
        },
        vendedoresOptions,
      };
    }

    // 3. Busca o custo total de cada venda agregando os itens e seus preços de custo
    const distinctVendaIds = Array.from(new Set(rawTitulos.map((t) => t.vendaId)));
    
    // Consulta itens das vendas em lote
    const itensVendas = await db
      .select({
        vendaId: vendaItens.vendaId,
        itemId: vendaItens.id,
        produtoId: vendaItens.produtoId,
        produtoDescricao: vendaItens.produtoDescricao,
        produtoUnidade: vendaItens.produtoUnidade,
        quantidade: vendaItens.quantidade,
        precoUnitario: vendaItens.precoUnitario,
        descontoItemValor: vendaItens.descontoItemValor,
        valorTotalItem: vendaItens.valorTotalItem,
        precoCusto: produtos.precoCusto,
      })
      .from(vendaItens)
      .leftJoin(produtos, eq(vendaItens.produtoId, produtos.id))
      .where(sql`${vendaItens.vendaId} IN (${sql.join(distinctVendaIds.map(id => sql`${id}`), sql`, `)})`);

    // Mapeia custos totais e itens por vendaId
    const vendaCustosMap = new Map<string, { custoTotal: number; totalItens: number; itens: ComissaoVendaItem[] }>();

    for (const item of itensVendas) {
      const vId = item.vendaId;
      const qtd = Number(item.quantidade || 0);
      const precoUnit = Number(item.precoUnitario || 0);
      const descVal = Number(item.descontoItemValor || 0);
      const totalItem = Number(item.valorTotalItem || (qtd * precoUnit - descVal));
      const custoUnit = Number(item.precoCusto || 0);
      const custoTotalItem = qtd * custoUnit;
      const lucroItem = totalItem - custoTotalItem;
      const margemPct = totalItem > 0 ? (lucroItem / totalItem) * 100 : 0;

      const itemFormatted: ComissaoVendaItem = {
        id: item.itemId,
        produtoId: item.produtoId,
        produtoDescricao: item.produtoDescricao,
        produtoUnidade: item.produtoUnidade || 'UND',
        quantidade: qtd,
        precoUnitario: precoUnit,
        descontoItemValor: descVal,
        valorTotalItem: totalItem,
        precoCusto: custoUnit,
        custoTotalItem: custoTotalItem,
        lucroItem: lucroItem,
        margemPercentual: margemPct,
      };

      const current = vendaCustosMap.get(vId) || { custoTotal: 0, totalItens: 0, itens: [] };
      current.custoTotal += custoTotalItem;
      current.totalItens += 1;
      current.itens.push(itemFormatted);
      vendaCustosMap.set(vId, current);
    }

    // 4. Monta a lista detalhada de comissões por título pago
    const items: ComissaoItemRow[] = rawTitulos.map((t) => {
      const valorVendaTotal = Number(t.valorVendaTotal || 0);
      const valorOriginalTitulo = Number(t.valorOriginalTitulo || 0);
      let valorPagoTitulo = Number(t.valorPagoTitulo || 0);

      // Se valorPago for 0 mas estiver marcado como LIQUIDADO, assume o valor original
      if (valorPagoTitulo === 0 && t.statusConta === 'LIQUIDADO') {
        valorPagoTitulo = valorOriginalTitulo;
      }

      const vendaCostInfo = vendaCustosMap.get(t.vendaId) || { custoTotal: 0, totalItens: 0, itens: [] };
      const custoTotalVenda = vendaCostInfo.custoTotal;

      // Proporção paga em relação ao valor total da venda
      // Se a venda for parcelada, cada título tem sua cota proporcional de custo
      const proporcaoPaga = valorVendaTotal > 0 ? Math.min(valorPagoTitulo / valorVendaTotal, 1) : 1;
      const custoProporcionalTitulo = custoTotalVenda * proporcaoPaga;
      
      // Lucro Bruto = Valor Pago - Custo Proporcional
      const lucroBrutoTitulo = Math.max(valorPagoTitulo - custoProporcionalTitulo, 0);
      const margemLucroPercentual = valorPagoTitulo > 0 ? (lucroBrutoTitulo / valorPagoTitulo) * 100 : 0;

      // Resolução inteligente do vendedor e da comissão
      let resolvedVend = t.vendedorId ? vendedorById.get(t.vendedorId) : undefined;
      if (!resolvedVend && t.vendedorNomeSnapshot) {
        const normSnapshot = normalize(t.vendedorNomeSnapshot);
        resolvedVend =
          vendedorByNome.get(normSnapshot) ||
          vendedorByApelido.get(normSnapshot) ||
          vendedorByUserName.get(normSnapshot);

        // Fallback por correspondência parcial (ex: "Anderson José Alves Coelho" -> "Anderson")
        if (!resolvedVend) {
          for (const [normKey, v] of vendedorByNome.entries()) {
            if (normSnapshot.includes(normKey) || normKey.includes(normSnapshot)) {
              resolvedVend = v;
              break;
            }
          }
        }
      }

      const resolvedVendedorId = resolvedVend?.id || t.vendedorId || null;
      const resolvedVendedorNome =
        resolvedVend?.nome ||
        t.vendedorNomeCadastrado ||
        t.vendedorNomeSnapshot ||
        'Sem Vendedor Vinculado';
      const comissaoPercentual = Number(
        resolvedVend?.comissaoPercentual ?? t.vendedorComissaoPercentual ?? 0
      );

      // Comissão = Lucro Bruto * (% Comissão / 100)
      const valorComissao = (lucroBrutoTitulo * comissaoPercentual) / 100;

      return {
        contaReceberId: t.crId,
        contaReceberNumero: t.crNumero,
        documento: t.documento,
        parcela: t.parcela,
        totalParcelas: t.totalParcelas,
        statusConta: t.statusConta,
        dataLiquidacao: t.dataLiquidacao ? new Date(t.dataLiquidacao).toISOString() : null,
        dataEmissaoConta: t.dataEmissaoConta ? new Date(t.dataEmissaoConta).toISOString() : '',
        dataVencimento: t.dataVencimento ? String(t.dataVencimento) : '',

        vendaId: t.vendaId,
        vendaNumero: t.vendaNumero,
        tipoVenda: t.tipoVenda,
        statusVenda: t.statusVenda,
        dataEmissaoVenda: t.dataEmissaoVenda ? new Date(t.dataEmissaoVenda).toISOString() : '',
        condicaoPagamento: t.condicaoPagamento,
        formaPagamentoNome: t.formaPagamentoNome || 'Não informado',

        clienteId: t.clienteId,
        clienteNome: t.clienteNome || 'Cliente não identificado',

        vendedorId: resolvedVendedorId,
        vendedorNome: resolvedVendedorNome,
        comissaoPercentual: comissaoPercentual,

        valorVendaTotal: valorVendaTotal,
        valorOriginalTitulo: valorOriginalTitulo,
        valorPagoTitulo: valorPagoTitulo,

        custoTotalVenda: custoTotalVenda,
        custoProporcionalTitulo: custoProporcionalTitulo,
        lucroBrutoTitulo: lucroBrutoTitulo,
        margemLucroPercentual: margemLucroPercentual,

        valorComissao: valorComissao,
        totalItens: vendaCostInfo.totalItens,
        itens: vendaCostInfo.itens,
      };
    });

    // 5. Agrupa o Resumo por Vendedor
    const resumoMap = new Map<string, ComissaoResumoVendedor>();

    for (const item of items) {
      const key = item.vendedorId || 'sem_vendedor';
      const existing = resumoMap.get(key);

      if (existing) {
        existing.qtdVendasPagas += 1;
        existing.totalVendidoPago += item.valorPagoTitulo;
        existing.custoTotal += item.custoProporcionalTitulo;
        existing.lucroBruto += item.lucroBrutoTitulo;
        existing.totalComissao += item.valorComissao;
      } else {
        resumoMap.set(key, {
          vendedorId: item.vendedorId,
          vendedorNome: item.vendedorNome,
          comissaoPercentual: item.comissaoPercentual,
          qtdVendasPagas: 1,
          totalVendidoPago: item.valorPagoTitulo,
          custoTotal: item.custoProporcionalTitulo,
          lucroBruto: item.lucroBrutoTitulo,
          margemMediaPercentual: 0,
          totalComissao: item.valorComissao,
          ticketMedio: 0,
        });
      }
    }

    const resumoVendedores: ComissaoResumoVendedor[] = Array.from(resumoMap.values()).map((r) => {
      const margemMedia = r.totalVendidoPago > 0 ? (r.lucroBruto / r.totalVendidoPago) * 100 : 0;
      const ticket = r.qtdVendasPagas > 0 ? r.totalVendidoPago / r.qtdVendasPagas : 0;
      return {
        ...r,
        margemMediaPercentual: margemMedia,
        ticketMedio: ticket,
      };
    }).sort((a, b) => b.totalComissao - a.totalComissao);

    // 6. Calcula os KPIs gerais
    const totalFaturadoPago = items.reduce((acc, curr) => acc + curr.valorPagoTitulo, 0);
    const custoTotalMercadoria = items.reduce((acc, curr) => acc + curr.custoProporcionalTitulo, 0);
    const lucroBrutoTotal = items.reduce((acc, curr) => acc + curr.lucroBrutoTitulo, 0);
    const totalComissoes = items.reduce((acc, curr) => acc + curr.valorComissao, 0);
    const margemMediaGeral = totalFaturadoPago > 0 ? (lucroBrutoTotal / totalFaturadoPago) * 100 : 0;
    const vendedoresSet = new Set(items.map((i) => i.vendedorId).filter(Boolean));

    const kpis: ComissaoKPIs = {
      totalFaturadoPago,
      custoTotalMercadoria,
      lucroBrutoTotal,
      totalComissoes,
      margemMediaGeral,
      qtdTitulosPagos: items.length,
      qtdVendedoresAtivos: vendedoresSet.size,
    };

    return {
      success: true,
      items,
      resumoVendedores,
      kpis,
      vendedoresOptions,
    };
  } catch (error) {
    console.error('[ComissoesAction] Erro ao buscar comissões:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro ao carregar dados de comissões',
      items: [],
      resumoVendedores: [],
      kpis: {
        totalFaturadoPago: 0,
        custoTotalMercadoria: 0,
        lucroBrutoTotal: 0,
        totalComissoes: 0,
        margemMediaGeral: 0,
        qtdTitulosPagos: 0,
        qtdVendedoresAtivos: 0,
      },
      vendedoresOptions: [],
    };
  }
}

/**
 * Busca os itens detalhados de uma venda específica para visualização no modal
 */
export async function getVendaItensComissaoAction(vendaId: string): Promise<{ success: boolean; itens: ComissaoVendaItem[]; error?: string }> {
  try {
    const rawItens = await db
      .select({
        itemId: vendaItens.id,
        produtoId: vendaItens.produtoId,
        produtoDescricao: vendaItens.produtoDescricao,
        produtoUnidade: vendaItens.produtoUnidade,
        quantidade: vendaItens.quantidade,
        precoUnitario: vendaItens.precoUnitario,
        descontoItemValor: vendaItens.descontoItemValor,
        valorTotalItem: vendaItens.valorTotalItem,
        precoCusto: produtos.precoCusto,
      })
      .from(vendaItens)
      .leftJoin(produtos, eq(vendaItens.produtoId, produtos.id))
      .where(eq(vendaItens.vendaId, vendaId))
      .orderBy(vendaItens.ordem);

    const itens: ComissaoVendaItem[] = rawItens.map((i) => {
      const qtd = Number(i.quantidade || 0);
      const precoUnit = Number(i.precoUnitario || 0);
      const descVal = Number(i.descontoItemValor || 0);
      const totalItem = Number(i.valorTotalItem || (qtd * precoUnit - descVal));
      const custoUnit = Number(i.precoCusto || 0);
      const custoTotalItem = qtd * custoUnit;
      const lucroItem = totalItem - custoTotalItem;
      const margemPct = totalItem > 0 ? (lucroItem / totalItem) * 100 : 0;

      return {
        id: i.itemId,
        produtoId: i.produtoId,
        produtoDescricao: i.produtoDescricao,
        produtoUnidade: i.produtoUnidade || 'UND',
        quantidade: qtd,
        precoUnitario: precoUnit,
        descontoItemValor: descVal,
        valorTotalItem: totalItem,
        precoCusto: custoUnit,
        custoTotalItem: custoTotalItem,
        lucroItem: lucroItem,
        margemPercentual: margemPct,
      };
    });

    return { success: true, itens };
  } catch (err) {
    console.error('[ComissoesAction] Erro ao buscar itens da venda:', err);
    return { success: false, itens: [], error: err instanceof Error ? err.message : 'Erro ao buscar itens' };
  }
}

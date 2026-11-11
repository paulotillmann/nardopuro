'use server';

import { db } from '@/lib/db/client';
import { vendas, vendaItens, type Venda } from '@/db/schema/vendas';
import { clientes } from '@/db/schema/clientes';
import { produtos } from '@/db/schema/produtos';
import { formasPagamento } from '@/db/schema/formas-pagamento';
import { vendedores } from '@/db/schema/vendedores';
import { movimentacoesEstoque } from '@/db/schema/movimentacoes-estoque';
import { contasReceber } from '@/db/schema/contas-receber';
import { auditLogs } from '@/db/schema/audit-logs';
import { gerarContasReceberVendaAction, cancelarContasReceberVendaAction } from '@/app/actions/contas-receber';
import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';
import { eq, desc, asc, sql, and, lt, ne, inArray } from 'drizzle-orm';
import { getUserPermissions } from '@/lib/auth/permissions';
import type {
  VendaFormData,
  VendasResponse,
  VendaRow,
  VendaComItens,
  VendaKPIs,
  ClienteOption,
  ProdutoOption,
  VendedorOption,
  StatusVenda,
  StatusPagamento,
} from '@/components/vendas/types';

// ── Helpers ──────────────────────────────────────────────────────────────────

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

/**
 * Resolve o vendedor cadastrado a partir do usuário logado.
 * Retorna null quando o usuário não tem cadastro de vendedor vinculado —
 * nesse caso a venda guarda só o snapshot do nome em vendedor_nome.
 */
async function resolverVendedorDoUsuario(
  userId: string | null,
  userName?: string | null,
): Promise<{ id: string; nome: string } | null> {
  if (!userId && !userName) return null;
  if (userId) {
    const [vendedor] = await db
      .select({ id: vendedores.id, nome: vendedores.nome })
      .from(vendedores)
      .where(and(eq(vendedores.usuarioId, userId), eq(vendedores.ativo, true)))
      .limit(1);
    if (vendedor) return vendedor;
  }
  if (userName) {
    const [vendedor] = await db
      .select({ id: vendedores.id, nome: vendedores.nome })
      .from(vendedores)
      .where(
        and(
          sql`LOWER(${vendedores.nome}) = LOWER(${userName}) OR LOWER(${vendedores.apelido}) = LOWER(${userName})`,
          eq(vendedores.ativo, true)
        )
      )
      .limit(1);
    if (vendedor) return vendedor;
  }
  return null;
}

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

// ── Queries ──────────────────────────────────────────────────────────────────

/**
 * Lista todas as vendas com KPIs
 */
export async function getVendasAction(): Promise<VendasResponse> {
  try {
    const rows = await db
      .select({
        id: vendas.id,
        numero: vendas.numero,
        tipo: vendas.tipo,
        status: vendas.status,
        clienteId: vendas.clienteId,
        clienteNome: vendas.clienteNome,
        vendedorId: vendas.vendedorId,
        vendedorNome: vendas.vendedorNome,
        dataEmissao: vendas.dataEmissao,
        dataValidade: vendas.dataValidade,
        dataAprovacao: vendas.dataAprovacao,
        dataFaturamento: vendas.dataFaturamento,
        dataCancelamento: vendas.dataCancelamento,
        formaPagamentoId: vendas.formaPagamentoId,
        condicaoPagamento: vendas.condicaoPagamento,
        subtotal: vendas.subtotal,
        descontoPercentual: vendas.descontoPercentual,
        descontoValor: vendas.descontoValor,
        acrescimo: vendas.acrescimo,
        valorFrete: vendas.valorFrete,
        valorTotal: vendas.valorTotal,
        observacoes: vendas.observacoes,
        motivoCancelamento: vendas.motivoCancelamento,
        ativo: vendas.ativo,
        createdAt: vendas.createdAt,
        updatedAt: vendas.updatedAt,
        // JOINs
        formaPagamentoNome: formasPagamento.nome,
      })
      .from(vendas)
      .leftJoin(formasPagamento, eq(vendas.formaPagamentoId, formasPagamento.id))
      .where(eq(vendas.ativo, true))
      .orderBy(desc(vendas.createdAt));

    // 1. Buscar itens com dados de produtos para descrição, contagem e custos
    const itensPorVenda = new Map<string, {
      count: number;
      descricoes: string[];
      custoTotal: number;
    }>();

    // 2. Buscar títulos de contas a receber para apurar pagamentos
    const titulosPorVenda = new Map<string, {
      temTitulos: boolean;
      totalPago: number;
      saldoDevedor: number;
      todosLiquidados: boolean;
    }>();

    if (rows.length > 0) {
      const vendaIds = rows.map((r) => r.id);

      const [itens, titulos] = await Promise.all([
        db
          .select({
            vendaId: vendaItens.vendaId,
            produtoDescricao: vendaItens.produtoDescricao,
            quantidade: vendaItens.quantidade,
            precoUnitario: vendaItens.precoUnitario,
            valorTotalItem: vendaItens.valorTotalItem,
            precoCusto: produtos.precoCusto,
          })
          .from(vendaItens)
          .leftJoin(produtos, eq(vendaItens.produtoId, produtos.id))
          .where(inArray(vendaItens.vendaId, vendaIds)),

        db
          .select({
            vendaId: contasReceber.vendaId,
            valorOriginal: contasReceber.valorOriginal,
            valorPago: contasReceber.valorPago,
            saldoDevedor: contasReceber.saldoDevedor,
            status: contasReceber.status,
          })
          .from(contasReceber)
          .where(and(inArray(contasReceber.vendaId, vendaIds), eq(contasReceber.ativo, true))),
      ]);

      for (const item of itens) {
        const current = itensPorVenda.get(item.vendaId) || { count: 0, descricoes: [], custoTotal: 0 };
        current.count += 1;
        if (item.produtoDescricao && !current.descricoes.includes(item.produtoDescricao)) {
          current.descricoes.push(item.produtoDescricao);
        }
        const qtd = parseFloat(String(item.quantidade || '0'));
        const custoUnit = parseFloat(String(item.precoCusto || '0'));
        current.custoTotal += qtd * custoUnit;
        itensPorVenda.set(item.vendaId, current);
      }

      for (const t of titulos) {
        if (!t.vendaId) continue;
        const current = titulosPorVenda.get(t.vendaId) || {
          temTitulos: true,
          totalPago: 0,
          saldoDevedor: 0,
          todosLiquidados: true,
        };
        current.totalPago += parseFloat(String(t.valorPago || '0'));
        current.saldoDevedor += parseFloat(String(t.saldoDevedor || '0'));
        if (t.status !== 'LIQUIDADO') {
          current.todosLiquidados = false;
        }
        titulosPorVenda.set(t.vendaId, current);
      }
    }

    const data: VendaRow[] = rows.map((r) => {
      const itemInfo = itensPorVenda.get(r.id);
      const titInfo = titulosPorVenda.get(r.id);
      const valorTotal = parseFloat(String(r.valorTotal || '0'));
      const custoTotal = itemInfo?.custoTotal || 0;
      const lucroTotal = valorTotal - custoTotal;

      let valorPago = 0;
      let valorAPagar = valorTotal;
      let statusPagamento: StatusPagamento = 'A_RECEBER';

      if (r.status === 'CANCELADA') {
        statusPagamento = 'CANCELADA';
        valorPago = 0;
        valorAPagar = 0;
      } else if (titInfo && titInfo.temTitulos) {
        valorPago = titInfo.totalPago;
        valorAPagar = titInfo.saldoDevedor;

        if (titInfo.todosLiquidados || (valorPago >= valorTotal && valorTotal > 0)) {
          statusPagamento = 'PAGO';
        } else if (valorPago > 0) {
          statusPagamento = 'PARCIAL';
        } else {
          statusPagamento = 'A_RECEBER';
        }
      } else {
        valorPago = 0;
        valorAPagar = valorTotal;
        statusPagamento = 'A_RECEBER';
      }

      return {
        ...r,
        itensCount: itemInfo?.count ?? 0,
        produtosDescricao: itemInfo?.descricoes.join(', ') || '',
        custoTotal,
        lucroTotal,
        valorPago,
        valorAPagar,
        statusPagamento,
      };
    });

    // KPIs
    const today = new Date().toISOString().split('T')[0];
    let total = 0, orcamentos = 0, preVendas = 0, vendasCount = 0;
    let valorVendido = 0, valorLucro = 0, valorFaturado = 0, valorEmAberto = 0;
    let vendasPagasQtd = 0, vendasEmAbertoQtd = 0, vencidos = 0;

    for (const r of data) {
      total++;
      if (r.tipo === 'ORCAMENTO') orcamentos++;
      else if (r.tipo === 'PRE_VENDA') preVendas++;
      else if (r.tipo === 'VENDA') vendasCount++;

      const vt = parseFloat(String(r.valorTotal || '0'));

      // "Vendidos": valor total do que foi efetivamente vendido.
      // Orçamento e pré-venda ficam de fora — ainda não são venda.
      // "Lucro" acompanha o mesmo escopo: valor_total menos o custo dos itens.
      if (r.tipo === 'VENDA' && r.status !== 'CANCELADA') {
        valorVendido += vt;
        valorLucro += r.lucroTotal ?? 0;
      }

      if (r.statusPagamento === 'PAGO') {
        valorFaturado += (r.valorPago && r.valorPago > 0 ? r.valorPago : vt);
        vendasPagasQtd++;
      } else if (r.status !== 'CANCELADA') {
        valorEmAberto += (r.valorAPagar !== undefined ? r.valorAPagar : vt);
        vendasEmAbertoQtd++;
        if (r.valorPago && r.valorPago > 0) {
          valorFaturado += r.valorPago;
        }
      }

      if (
        r.dataValidade &&
        r.dataValidade < today &&
        r.status !== 'FATURADA' &&
        r.status !== 'CANCELADA'
      ) {
        vencidos++;
      }
    }

    const taxaConversao = total > 0 ? (vendasPagasQtd / total) * 100 : 0;

    return {
      success: true,
      data,
      kpis: {
        total,
        orcamentos,
        preVendas,
        vendas: vendasCount,
        valorVendido,
        valorLucro,
        valorFaturado,
        vendasPagasQtd,
        valorEmAberto,
        vendasEmAbertoQtd,
        taxaConversao,
        vencidos,
      },
    };
  } catch (err: unknown) {
    console.error('[getVendasAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar vendas.';
    return {
      success: false,
      data: [],
      kpis: {
        total: 0,
        orcamentos: 0,
        preVendas: 0,
        vendas: 0,
        valorVendido: 0,
        valorLucro: 0,
        valorFaturado: 0,
        vendasPagasQtd: 0,
        valorEmAberto: 0,
        vendasEmAbertoQtd: 0,
        taxaConversao: 0,
        vencidos: 0,
      },
      error: errorMsg,
    };
  }
}

/**
 * Busca venda por ID com todos os itens
 */
export async function getVendaByIdAction(id: string): Promise<{ success: boolean; data?: VendaComItens; error?: string }> {
  try {
    const [venda] = await db
      .select({
        id: vendas.id,
        numero: vendas.numero,
        tipo: vendas.tipo,
        status: vendas.status,
        clienteId: vendas.clienteId,
        clienteNome: vendas.clienteNome,
        vendedorId: vendas.vendedorId,
        vendedorNome: vendas.vendedorNome,
        dataEmissao: vendas.dataEmissao,
        dataValidade: vendas.dataValidade,
        dataAprovacao: vendas.dataAprovacao,
        dataFaturamento: vendas.dataFaturamento,
        dataCancelamento: vendas.dataCancelamento,
        formaPagamentoId: vendas.formaPagamentoId,
        condicaoPagamento: vendas.condicaoPagamento,
        subtotal: vendas.subtotal,
        descontoPercentual: vendas.descontoPercentual,
        descontoValor: vendas.descontoValor,
        acrescimo: vendas.acrescimo,
        valorFrete: vendas.valorFrete,
        valorTotal: vendas.valorTotal,
        observacoes: vendas.observacoes,
        motivoCancelamento: vendas.motivoCancelamento,
        ativo: vendas.ativo,
        createdAt: vendas.createdAt,
        updatedAt: vendas.updatedAt,
        formaPagamentoNome: formasPagamento.nome,
        // Dados completos do cliente
        clienteCodigo: clientes.codigo,
        clienteRazaoSocial: clientes.nomeRazaoSocial,
        clienteNomeFantasia: clientes.nomeFantasia,
        clienteCpfCnpj: clientes.cpfCnpj,
        clienteRgIe: clientes.rgIe,
        clienteCep: clientes.cep,
        clienteEndereco: clientes.endereco,
        clienteNumero: clientes.numero,
        clienteComplemento: clientes.complemento,
        clienteBairro: clientes.bairro,
        clienteCidade: clientes.cidade,
        clienteEstado: clientes.estado,
        clienteTelefone: clientes.telefone,
        clienteCelular: clientes.celular,
        clienteEmail: clientes.email,
      })
      .from(vendas)
      .leftJoin(formasPagamento, eq(vendas.formaPagamentoId, formasPagamento.id))
      .leftJoin(clientes, eq(vendas.clienteId, clientes.id))
      .where(eq(vendas.id, id))
      .limit(1);

    if (!venda) {
      return { success: false, error: 'Venda não encontrada.' };
    }

    const itens = await db
      .select({
        id: vendaItens.id,
        vendaId: vendaItens.vendaId,
        produtoId: vendaItens.produtoId,
        produtoDescricao: vendaItens.produtoDescricao,
        produtoUnidade: vendaItens.produtoUnidade,
        quantidade: vendaItens.quantidade,
        precoUnitario: vendaItens.precoUnitario,
        descontoItemPercentual: vendaItens.descontoItemPercentual,
        descontoItemValor: vendaItens.descontoItemValor,
        valorTotalItem: vendaItens.valorTotalItem,
        observacoes: vendaItens.observacoes,
        ordem: vendaItens.ordem,
        createdAt: vendaItens.createdAt,
        produtoCodigo: produtos.codigo,
      })
      .from(vendaItens)
      .leftJoin(produtos, eq(vendaItens.produtoId, produtos.id))
      .where(eq(vendaItens.vendaId, id))
      .orderBy(vendaItens.ordem);

    return {
      success: true,
      data: { ...venda, itens },
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar venda.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Lista clientes ativos para select do formulário
 */
export async function getClientesForSelectAction(): Promise<{ success: boolean; data: ClienteOption[]; error?: string }> {
  try {
    const data = await db
      .select({
        id: clientes.id,
        codigo: clientes.codigo,
        nomeRazaoSocial: clientes.nomeRazaoSocial,
        cpfCnpj: clientes.cpfCnpj,
      })
      .from(clientes)
      .where(eq(clientes.ativo, true))
      .orderBy(clientes.nomeRazaoSocial);

    return { success: true, data };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar clientes.';
    return { success: false, data: [], error: errorMsg };
  }
}

/**
 * Lista produtos ativos para select do formulário
 */
export async function getProdutosForSelectAction(): Promise<{ success: boolean; data: ProdutoOption[]; error?: string }> {
  try {
    const data = await db
      .select({
        id: produtos.id,
        codigo: produtos.codigo,
        descricao: produtos.descricao,
        precoVenda: produtos.precoVenda,
        estoqueAtual: produtos.estoqueAtual,
        unidadeMedida: produtos.unidadeMedida,
      })
      .from(produtos)
      .where(eq(produtos.ativo, true))
      .orderBy(produtos.descricao);

    return { success: true, data };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar produtos.';
    return { success: false, data: [], error: errorMsg };
  }
}

// ── Mutations ────────────────────────────────────────────────────────────────

/**
 * Cria uma nova venda com itens (transação)
 */
export async function createVendaAction(
  formData: VendaFormData,
): Promise<{ success: boolean; data?: Venda; error?: string }> {
  try {
    if (!formData.itens || formData.itens.length === 0) {
      return { success: false, error: 'Adicione pelo menos um item à venda.' };
    }

    const actor = await getAuditActor();

    // Calcular totais server-side
    let subtotal = 0;
    const itensCalculados = formData.itens.map((item, idx) => {
      const qty = parseFloat(normalizeNumeric(item.quantidade, 3));
      const price = parseFloat(normalizeNumeric(item.precoUnitario));
      const descPct = parseFloat(normalizeNumeric(item.descontoItemPercentual, 4));
      let descVal = parseFloat(normalizeNumeric(item.descontoItemValor));

      const bruto = qty * price;
      if (descPct > 0) {
        descVal = bruto * (descPct / 100);
      }
      const totalItem = bruto - descVal;
      subtotal += totalItem;

      return {
        produtoId: item.produtoId,
        produtoDescricao: item.produtoDescricao,
        produtoUnidade: item.produtoUnidade || 'UND',
        quantidade: normalizeNumeric(item.quantidade, 3),
        precoUnitario: normalizeNumeric(item.precoUnitario),
        descontoItemPercentual: normalizeNumeric(item.descontoItemPercentual, 4),
        descontoItemValor: descVal.toFixed(2),
        valorTotalItem: totalItem.toFixed(2),
        observacoes: item.observacoes?.trim() || null,
        ordem: idx,
      };
    });

    // Calcular totais gerais
    let descPctGeral = parseFloat(normalizeNumeric(formData.descontoPercentual, 4));
    let descValorGeral = parseFloat(normalizeNumeric(formData.descontoValor));
    if (descPctGeral > 0 && (descValorGeral === 0 || isNaN(descValorGeral)) && subtotal > 0) {
      descValorGeral = subtotal * (descPctGeral / 100);
    } else if (descValorGeral > 0 && (descPctGeral === 0 || isNaN(descPctGeral)) && subtotal > 0) {
      descPctGeral = (descValorGeral / subtotal) * 100;
    }
    const acrescimo = parseFloat(normalizeNumeric(formData.acrescimo));
    const frete = parseFloat(normalizeNumeric(formData.valorFrete));
    const valorTotal = Math.max(0, subtotal - descValorGeral + acrescimo + frete);

    const resolvedVendedor = await resolverVendedorDoUsuario(actor.currentUserId, actor.currentUserName);
    const vendedorIdResolvido = resolvedVendedor?.id ?? null;
    const vendedorNomeResolvido = resolvedVendedor?.nome ?? actor.currentUserName;

    let vendaResult: Venda;

    await db.transaction(async (tx) => {
      // 1. Inserir cabeçalho
      const [inserted] = await tx
        .insert(vendas)
        .values({
          tipo: formData.tipo || 'ORCAMENTO',
          status: formData.status || 'RASCUNHO',
          clienteId: formData.clienteId || null,
          clienteNome: formData.clienteNome?.trim() || null,
          vendedorId: vendedorIdResolvido,
          vendedorNome: vendedorNomeResolvido,
          dataEmissao: formData.dataEmissao ? new Date(formData.dataEmissao) : new Date(),
          dataValidade: formData.dataValidade || null,
          formaPagamentoId: formData.formaPagamentoId || null,
          condicaoPagamento: formData.condicaoPagamento?.trim() || null,
          subtotal: subtotal.toFixed(2),
          descontoPercentual: normalizeNumeric(formData.descontoPercentual, 4),
          descontoValor: descValorGeral.toFixed(2),
          acrescimo: acrescimo.toFixed(2),
          valorFrete: frete.toFixed(2),
          valorTotal: valorTotal.toFixed(2),
          observacoes: formData.observacoes?.trim() || null,
        })
        .returning();

      vendaResult = inserted;

      // 2. Inserir itens
      for (const item of itensCalculados) {
        await tx.insert(vendaItens).values({
          vendaId: inserted.id,
          ...item,
        });
      }

      // 3. Audit log
      await tx.insert(auditLogs).values({
        tabela: 'vendas',
        registroId: inserted.id,
        acao: 'INSERT',
        dadosNovos: { ...inserted, itensCount: itensCalculados.length },
        userId: actor.currentUserId,
        userName: actor.currentUserName,
        userEmail: actor.currentUserEmail,
        ipAddress: actor.ipAddress,
        userAgent: actor.userAgent,
      });
    });

    return { success: true, data: vendaResult! };
  } catch (err: unknown) {
    console.error('[createVendaAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao criar venda.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Atualiza uma venda existente com itens (delete + re-insert)
 */
export async function updateVendaAction(
  id: string,
  formData: VendaFormData,
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!formData.itens || formData.itens.length === 0) {
      return { success: false, error: 'Adicione pelo menos um item à venda.' };
    }

    const actor = await getAuditActor();

    // Verificar se venda existe e pode ser editada
    const [existing] = await db
      .select()
      .from(vendas)
      .where(eq(vendas.id, id))
      .limit(1);

    if (!existing) {
      return { success: false, error: 'Venda não encontrada.' };
    }

    if (existing.status === 'FATURADA') {
      return { success: false, error: 'Venda já faturada não pode ser editada.' };
    }

    if (existing.status === 'CANCELADA') {
      return { success: false, error: 'Venda cancelada não pode ser editada.' };
    }

    // Recalcular totais
    let subtotal = 0;
    const itensCalculados = formData.itens.map((item, idx) => {
      const qty = parseFloat(normalizeNumeric(item.quantidade, 3));
      const price = parseFloat(normalizeNumeric(item.precoUnitario));
      const descPct = parseFloat(normalizeNumeric(item.descontoItemPercentual, 4));
      let descVal = parseFloat(normalizeNumeric(item.descontoItemValor));

      const bruto = qty * price;
      if (descPct > 0) {
        descVal = bruto * (descPct / 100);
      }
      const totalItem = bruto - descVal;
      subtotal += totalItem;

      return {
        produtoId: item.produtoId,
        produtoDescricao: item.produtoDescricao,
        produtoUnidade: item.produtoUnidade || 'UND',
        quantidade: normalizeNumeric(item.quantidade, 3),
        precoUnitario: normalizeNumeric(item.precoUnitario),
        descontoItemPercentual: normalizeNumeric(item.descontoItemPercentual, 4),
        descontoItemValor: descVal.toFixed(2),
        valorTotalItem: totalItem.toFixed(2),
        observacoes: item.observacoes?.trim() || null,
        ordem: idx,
      };
    });

    let descPctGeral = parseFloat(normalizeNumeric(formData.descontoPercentual, 4));
    let descValorGeral = parseFloat(normalizeNumeric(formData.descontoValor));
    if (descPctGeral > 0 && (descValorGeral === 0 || isNaN(descValorGeral)) && subtotal > 0) {
      descValorGeral = subtotal * (descPctGeral / 100);
    } else if (descValorGeral > 0 && (descPctGeral === 0 || isNaN(descPctGeral)) && subtotal > 0) {
      descPctGeral = (descValorGeral / subtotal) * 100;
    }
    const acrescimo = parseFloat(normalizeNumeric(formData.acrescimo));
    const frete = parseFloat(normalizeNumeric(formData.valorFrete));
    const valorTotal = Math.max(0, subtotal - descValorGeral + acrescimo + frete);

    await db.transaction(async (tx) => {
      // 1. Atualizar cabeçalho
      await tx
        .update(vendas)
        .set({
          tipo: formData.tipo || existing.tipo,
          clienteId: formData.clienteId || null,
          clienteNome: formData.clienteNome?.trim() || null,
          dataValidade: formData.dataValidade || null,
          formaPagamentoId: formData.formaPagamentoId || null,
          condicaoPagamento: formData.condicaoPagamento?.trim() || null,
          subtotal: subtotal.toFixed(2),
          descontoPercentual: normalizeNumeric(formData.descontoPercentual, 4),
          descontoValor: descValorGeral.toFixed(2),
          acrescimo: acrescimo.toFixed(2),
          valorFrete: frete.toFixed(2),
          valorTotal: valorTotal.toFixed(2),
          observacoes: formData.observacoes?.trim() || null,
          updatedAt: new Date(),
        })
        .where(eq(vendas.id, id));

      // 2. Remover itens antigos e inserir novos
      await tx.delete(vendaItens).where(eq(vendaItens.vendaId, id));

      for (const item of itensCalculados) {
        await tx.insert(vendaItens).values({
          vendaId: id,
          ...item,
        });
      }

      // 3. Audit log
      await tx.insert(auditLogs).values({
        tabela: 'vendas',
        registroId: id,
        acao: 'UPDATE',
        dadosAntigos: existing,
        dadosNovos: { tipo: formData.tipo, valorTotal: valorTotal.toFixed(2), itensCount: itensCalculados.length },
        userId: actor.currentUserId,
        userName: actor.currentUserName,
        userEmail: actor.currentUserEmail,
        ipAddress: actor.ipAddress,
        userAgent: actor.userAgent,
      });
    });

    return { success: true };
  } catch (err: unknown) {
    console.error('[updateVendaAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao atualizar venda.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Altera o status de uma venda. Ao faturar, gera movimentação de saída no estoque.
 */
export async function updateStatusVendaAction(
  id: string,
  novoStatus: StatusVenda,
  motivo?: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const actor = await getAuditActor();

    const [venda] = await db
      .select()
      .from(vendas)
      .where(eq(vendas.id, id))
      .limit(1);

    if (!venda) {
      return { success: false, error: 'Venda não encontrada.' };
    }

    // Validações de transição de status
    if (venda.status === 'CANCELADA') {
      return { success: false, error: 'Venda cancelada não pode ser alterada.' };
    }
    if (venda.status === 'FATURADA' && novoStatus !== 'CANCELADA') {
      return { success: false, error: 'Venda faturada só pode ser cancelada.' };
    }

    // Validação obrigatória de Forma de Pagamento ao faturar
    if (novoStatus === 'FATURADA' && !venda.formaPagamentoId) {
      return {
        success: false,
        error: 'A venda precisa ter uma Forma de Pagamento definida para ser faturada. Edite a venda para informar a forma de pagamento.',
      };
    }

    const updateData: Record<string, unknown> = {
      status: novoStatus,
      updatedAt: new Date(),
    };

    if (novoStatus === 'APROVADA') {
      updateData.dataAprovacao = new Date();
    } else if (novoStatus === 'FATURADA') {
      updateData.dataFaturamento = new Date();
    } else if (novoStatus === 'CANCELADA') {
      updateData.dataCancelamento = new Date();
      updateData.motivoCancelamento = motivo || null;
    }

    await db.transaction(async (tx) => {
      const tipoLabel = venda.tipo === 'PRE_VENDA' ? 'pré-venda' : 'venda';

      // 1. Se aprovada e ainda não havia baixado estoque (não era APROVADA nem FATURADA)
      if (novoStatus === 'APROVADA' && venda.status !== 'APROVADA' && venda.status !== 'FATURADA') {
        const itens = await tx
          .select()
          .from(vendaItens)
          .where(eq(vendaItens.vendaId, id));

        for (const item of itens) {
          const [produto] = await tx
            .select({
              id: produtos.id,
              estoqueAtual: produtos.estoqueAtual,
              descricao: produtos.descricao,
            })
            .from(produtos)
            .where(eq(produtos.id, item.produtoId))
            .limit(1);

          if (produto) {
            const saldoAnterior = parseFloat(String(produto.estoqueAtual || '0'));
            const qtdSaida = parseFloat(String(item.quantidade || '0'));
            const saldoPosterior = saldoAnterior - qtdSaida;

            // Inserir movimentação de saída
            await tx.insert(movimentacoesEstoque).values({
              produtoId: item.produtoId,
              tipoMovimento: 'SAIDA',
              tipoEntrada: `${venda.tipo === 'PRE_VENDA' ? 'Pré-venda' : 'Venda'} #${venda.numero}`,
              quantidade: item.quantidade,
              custoUnitario: item.precoUnitario,
              custoTotal: item.valorTotalItem,
              saldoAnterior: saldoAnterior.toFixed(3),
              saldoPosterior: saldoPosterior.toFixed(3),
              motivo: `Aprovação da ${tipoLabel} #${venda.numero} - ${venda.clienteNome || 'Cliente não informado'}`,
              userId: actor.currentUserId,
              userName: actor.currentUserName,
            });

            // Atualizar estoque do produto
            await tx
              .update(produtos)
              .set({
                estoqueAtual: saldoPosterior.toFixed(3),
                updatedAt: new Date(),
              })
              .where(eq(produtos.id, item.produtoId));
          }
        }
      }

      // 2. Se faturar
      if (novoStatus === 'FATURADA') {
        // Se a venda não passou por APROVADA, baixar o estoque agora
        if (venda.status !== 'APROVADA') {
          const itens = await tx
            .select()
            .from(vendaItens)
            .where(eq(vendaItens.vendaId, id));

          for (const item of itens) {
            const [produto] = await tx
              .select({
                id: produtos.id,
                estoqueAtual: produtos.estoqueAtual,
                descricao: produtos.descricao,
              })
              .from(produtos)
              .where(eq(produtos.id, item.produtoId))
              .limit(1);

            if (produto) {
              const saldoAnterior = parseFloat(String(produto.estoqueAtual || '0'));
              const qtdSaida = parseFloat(String(item.quantidade || '0'));
              const saldoPosterior = saldoAnterior - qtdSaida;

              // Inserir movimentação de saída
              await tx.insert(movimentacoesEstoque).values({
                produtoId: item.produtoId,
                tipoMovimento: 'SAIDA',
                tipoEntrada: `${venda.tipo === 'PRE_VENDA' ? 'Pré-venda' : 'Venda'} #${venda.numero}`,
                quantidade: item.quantidade,
                custoUnitario: item.precoUnitario,
                custoTotal: item.valorTotalItem,
                saldoAnterior: saldoAnterior.toFixed(3),
                saldoPosterior: saldoPosterior.toFixed(3),
                motivo: `Faturamento da ${tipoLabel} #${venda.numero} - ${venda.clienteNome || 'Cliente não informado'}`,
                userId: actor.currentUserId,
                userName: actor.currentUserName,
              });

              // Atualizar estoque do produto
              await tx
                .update(produtos)
                .set({
                  estoqueAtual: saldoPosterior.toFixed(3),
                  updatedAt: new Date(),
                })
                .where(eq(produtos.id, item.produtoId));
            }
          }
        }

        // ── Gerar Contas a Receber (parcelas) no faturamento ──
        const crRes = await gerarContasReceberVendaAction(id, tx);
        if (!crRes.success) {
          throw new Error(crRes.error || 'Erro ao gerar títulos no Contas a Receber.');
        }
      }

      // 3. Se cancelar
      if (novoStatus === 'CANCELADA') {
        // Validar se há parcelas já liquidadas no Contas a Receber
        const titulosLiquidados = await tx
          .select({ id: contasReceber.id, documento: contasReceber.documento })
          .from(contasReceber)
          .where(and(
            eq(contasReceber.vendaId, id),
            eq(contasReceber.ativo, true),
            eq(contasReceber.status, 'LIQUIDADO'),
          ));

        if (titulosLiquidados.length > 0) {
          throw new Error(
            'Não é possível cancelar uma venda que possui parcela(s) já liquidada(s) no Contas a Receber. Estorne o recebimento financeiro antes de cancelar a venda.'
          );
        }

        // Se o estoque já tinha sido baixado (estava APROVADA ou FATURADA) → estornar estoque
        if (venda.status === 'APROVADA' || venda.status === 'FATURADA') {
          const itens = await tx
            .select()
            .from(vendaItens)
            .where(eq(vendaItens.vendaId, id));

          for (const item of itens) {
            const [produto] = await tx
              .select({
                id: produtos.id,
                estoqueAtual: produtos.estoqueAtual,
                descricao: produtos.descricao,
              })
              .from(produtos)
              .where(eq(produtos.id, item.produtoId))
              .limit(1);

            if (produto) {
              const saldoAnterior = parseFloat(String(produto.estoqueAtual || '0'));
              const qtdEstorno = parseFloat(String(item.quantidade || '0'));
              const saldoPosterior = saldoAnterior + qtdEstorno;

              // Inserir movimentação de entrada (estorno)
              await tx.insert(movimentacoesEstoque).values({
                produtoId: item.produtoId,
                tipoMovimento: 'ENTRADA',
                tipoEntrada: `Estorno #${venda.numero}`,
                quantidade: item.quantidade,
                custoUnitario: item.precoUnitario,
                custoTotal: item.valorTotalItem,
                saldoAnterior: saldoAnterior.toFixed(3),
                saldoPosterior: saldoPosterior.toFixed(3),
                motivo: `Estorno por cancelamento da ${tipoLabel} #${venda.numero} - ${venda.clienteNome || 'Cliente não informado'}`,
                userId: actor.currentUserId,
                userName: actor.currentUserName,
              });

              // Atualizar estoque do produto
              await tx
                .update(produtos)
                .set({
                  estoqueAtual: saldoPosterior.toFixed(3),
                  updatedAt: new Date(),
                })
                .where(eq(produtos.id, item.produtoId));
            }
          }

          // ── Cancelar títulos em aberto no Contas a Receber ──
          await cancelarContasReceberVendaAction(
            id,
            `Cancelamento da ${tipoLabel} #${venda.numero} - ${motivo || 'Sem motivo informado'}`,
            tx,
          );
        }
      }

      // Atualizar status da venda
      await tx
        .update(vendas)
        .set(updateData)
        .where(eq(vendas.id, id));

      // Audit log
      await tx.insert(auditLogs).values({
        tabela: 'vendas',
        registroId: id,
        acao: 'UPDATE',
        dadosAntigos: { status: venda.status },
        dadosNovos: { status: novoStatus, motivo },
        camposAlterados: ['status'],
        userId: actor.currentUserId,
        userName: actor.currentUserName,
        userEmail: actor.currentUserEmail,
        ipAddress: actor.ipAddress,
        userAgent: actor.userAgent,
      });
    });

    return { success: true };
  } catch (err: unknown) {
    console.error('[updateStatusVendaAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao alterar status da venda.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Exclui (soft delete) uma venda
 */
export async function deleteVendaAction(
  id: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const actor = await getAuditActor();

    const [venda] = await db
      .select()
      .from(vendas)
      .where(eq(vendas.id, id))
      .limit(1);

    if (!venda) {
      return { success: false, error: 'Venda não encontrada.' };
    }

    if (venda.status === 'FATURADA' || venda.status === 'APROVADA') {
      return { success: false, error: 'Venda aprovada ou faturada não pode ser excluída. Cancele-a primeiro.' };
    }

    await db
      .update(vendas)
      .set({ ativo: false, updatedAt: new Date() })
      .where(eq(vendas.id, id));

    await db.insert(auditLogs).values({
      tabela: 'vendas',
      registroId: id,
      acao: 'DELETE',
      dadosAntigos: venda,
      userId: actor.currentUserId,
      userName: actor.currentUserName,
      userEmail: actor.currentUserEmail,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    return { success: true };
  } catch (err: unknown) {
    console.error('[deleteVendaAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao excluir venda.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Lista formas de pagamento ativas para select
 */
export async function getFormasPagamentoForSelectAction(): Promise<{ success: boolean; data: { id: string; nome: string }[]; error?: string }> {
  try {
    const data = await db
      .select({ id: formasPagamento.id, nome: formasPagamento.nome })
      .from(formasPagamento)
      .where(eq(formasPagamento.ativo, true))
      .orderBy(formasPagamento.nome);

    return { success: true, data };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar formas de pagamento.';
    return { success: false, data: [], error: errorMsg };
  }
}

/**
 * Altera exclusivamente o vendedor vinculado a uma venda.
 * Restrito a administradores e gestores.
 * Permitido em vendas de qualquer status ativo (Rascunho, Aguardando Aprovação, Aprovada, Faturada),
 * bloqueado apenas em vendas canceladas.
 * Não afeta estoque e não afeta parcelas do Contas a Receber.
 * Transfere o cálculo dinâmico de comissões e métricas para o novo vendedor.
 */
export async function updateVendedorVendaAction(
  vendaId: string,
  novoVendedorId: string,
  motivo?: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const actor = await getAuditActor();

    if (!actor.currentUserId) {
      return { success: false, error: 'Sessão não encontrada. Faça login novamente.' };
    }

    // Validação de perfil (Administrador ou Gestão)
    const perms = await getUserPermissions(actor.currentUserId);
    const upperPerfil = (perms.perfilNome || '').toUpperCase();
    const isGestorOrAdmin =
      perms.isAdmin ||
      upperPerfil.includes('ADMIN') ||
      upperPerfil.includes('GEREN') ||
      upperPerfil.includes('GESTAO') ||
      upperPerfil.includes('DIRETOR');

    if (!isGestorOrAdmin) {
      return {
        success: false,
        error: 'Apenas administradores e gestores possuem permissão para alterar o vendedor da venda.',
      };
    }

    if (!novoVendedorId) {
      return { success: false, error: 'Selecione um vendedor válido.' };
    }

    // 1. Buscar a venda atual
    const [venda] = await db
      .select({
        id: vendas.id,
        numero: vendas.numero,
        status: vendas.status,
        vendedorId: vendas.vendedorId,
        vendedorNome: vendas.vendedorNome,
        clienteNome: vendas.clienteNome,
      })
      .from(vendas)
      .where(eq(vendas.id, vendaId))
      .limit(1);

    if (!venda) {
      return { success: false, error: 'Venda não encontrada.' };
    }

    if (venda.status === 'CANCELADA') {
      return { success: false, error: 'Não é possível alterar o vendedor de uma venda cancelada.' };
    }

    // 2. Buscar o novo vendedor cadastrado
    const [novoVendedor] = await db
      .select({
        id: vendedores.id,
        nome: vendedores.nome,
        ativo: vendedores.ativo,
      })
      .from(vendedores)
      .where(eq(vendedores.id, novoVendedorId))
      .limit(1);

    if (!novoVendedor) {
      return { success: false, error: 'Vendedor selecionado não foi encontrado no sistema.' };
    }

    if (!novoVendedor.ativo) {
      return { success: false, error: 'O vendedor selecionado está inativo no cadastro.' };
    }

    if (venda.vendedorId === novoVendedor.id) {
      return { success: false, error: 'A venda já está vinculada a este vendedor.' };
    }

    // 3. Atualizar venda e gravar log de auditoria em transação
    await db.transaction(async (tx) => {
      await tx
        .update(vendas)
        .set({
          vendedorId: novoVendedor.id,
          vendedorNome: novoVendedor.nome,
          updatedAt: new Date(),
        })
        .where(eq(vendas.id, vendaId));

      await tx.insert(auditLogs).values({
        tabela: 'vendas',
        registroId: vendaId,
        acao: 'UPDATE',
        dadosAntigos: {
          vendedorId: venda.vendedorId,
          vendedorNome: venda.vendedorNome,
        },
        dadosNovos: {
          vendedorId: novoVendedor.id,
          vendedorNome: novoVendedor.nome,
          motivo: motivo?.trim() || null,
        },
        camposAlterados: ['vendedor_id', 'vendedor_nome'],
        userId: actor.currentUserId,
        userName: actor.currentUserName,
        userEmail: actor.currentUserEmail,
        ipAddress: actor.ipAddress,
        userAgent: actor.userAgent,
      });
    });

    return { success: true };
  } catch (err: unknown) {
    console.error('[updateVendedorVendaAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao alterar o vendedor da venda.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Lista vendedores ativos para select
 */
export async function getVendedoresForSelectAction(): Promise<{
  success: boolean;
  data: VendedorOption[];
  error?: string;
}> {
  try {
    const data = await db
      .select({
        id: vendedores.id,
        codigo: vendedores.codigo,
        nome: vendedores.nome,
        apelido: vendedores.apelido,
      })
      .from(vendedores)
      .where(eq(vendedores.ativo, true))
      .orderBy(asc(vendedores.nome));

    return { success: true, data };
  } catch (err: unknown) {
    console.error('[getVendedoresForSelectAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar vendedores.';
    return { success: false, data: [], error: errorMsg };
  }
}

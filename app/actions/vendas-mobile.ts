'use server';

import { db } from '@/lib/db/client';
import { vendas, vendaItens, type Venda } from '@/db/schema/vendas';
import { clientes } from '@/db/schema/clientes';
import { produtos } from '@/db/schema/produtos';
import { formasPagamento } from '@/db/schema/formas-pagamento';
import { vendedores } from '@/db/schema/vendedores';
import { users } from '@/db/schema/auth';
import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';
import { eq, desc, and, ne, gte, lte, inArray, ilike, or, sql } from 'drizzle-orm';
import type { StatusVenda, StatusPagamento } from '@/components/vendas/types';

export interface VendaMobileItem {
  id: string;
  produtoId: string;
  produtoDescricao: string;
  produtoUnidade: string;
  quantidade: string | number;
  precoUnitario: string | number;
  descontoItemValor: string | number | null | undefined;
  valorTotalItem: string | number;
}

export interface VendaMobileRow {
  id: string;
  numero: number;
  tipo: string;
  status: StatusVenda;
  clienteId: string | null;
  clienteNome: string | null;
  vendedorId: string | null;
  vendedorNome: string | null;
  dataEmissao: Date | string;
  formaPagamentoNome?: string | null;
  condicaoPagamento?: string | null;
  valorTotal: string | number;
  descontoValor?: string | number | null;
  valorFrete?: string | number | null;
  observacoes?: string | null;
  itensCount: number;
  produtosResumo: string;
  statusPagamento?: StatusPagamento;
}

export interface MobileDashboardKPIs {
  faturamentoMes: number;
  qtdVendasMes: number;
  ticketMedio: number;
  vendasHoje: number;
  faturamentoHoje: number;
}

export interface MobileDashboardData {
  userRole: 'ADMINISTRADOR' | 'VENDEDOR';
  userName: string;
  userEmail: string;
  vendedorId?: string | null;
  vendedorNome?: string | null;
  kpis: MobileDashboardKPIs;
  vendas: VendaMobileRow[];
  totalMonthSales: number;
  loadedCount: number;
  hasMore: boolean;
  nextOffset: number;
  monthName: string;
  year: number;
}

/**
 * Identifica o usuário e verifica se é admin ou vendedor vinculado
 */
async function getMobileSessionUser() {
  const reqHeaders = await headers();
  const session = await auth.api.getSession({ headers: reqHeaders });

  if (!session?.user) {
    return null;
  }

  const userId = session.user.id;
  const [userRecord] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      isAdmin: users.isAdmin,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  const isAdmin = Boolean(userRecord?.isAdmin);

  // Buscar vínculo de vendedor
  const [vendedorRecord] = await db
    .select({
      id: vendedores.id,
      nome: vendedores.nome,
    })
    .from(vendedores)
    .where(and(eq(vendedores.usuarioId, userId), eq(vendedores.ativo, true)))
    .limit(1);

  return {
    userId,
    userName: userRecord?.name || session.user.name || 'Usuário',
    userEmail: userRecord?.email || session.user.email || '',
    isAdmin,
    vendedorId: vendedorRecord?.id ?? null,
    vendedorNome: vendedorRecord?.nome ?? (userRecord?.name || session.user.name || null),
  };
}

/**
 * Retorna os dados do Dashboard Mobile para o mês atual:
 * - Se Administrador: exibe vendas do mês paginadas de 7 em 7 com botão de ver mais.
 * - Se Vendedor: exibe todas as vendas do vendedor logado realizadas no mês.
 */
export async function getMobileDashboardDataAction(
  offset: number = 0,
  limit: number = 7
): Promise<{ success: boolean; data?: MobileDashboardData; error?: string }> {
  try {
    const user = await getMobileSessionUser();
    if (!user) {
      return { success: false, error: 'Sessão expirada. Faça login novamente.' };
    }

    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const startOfMonth = new Date(year, month, 1, 0, 0, 0, 0);
    const endOfMonth = new Date(year, month + 1, 0, 23, 59, 59, 999);

    const startOfToday = new Date(year, month, now.getDate(), 0, 0, 0, 0);
    const endOfToday = new Date(year, month, now.getDate(), 23, 59, 59, 999);

    const monthNames = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    const monthName = monthNames[month];

    // Condições base para o mês atual
    const baseMonthConditions = [
      eq(vendas.ativo, true),
      ne(vendas.status, 'CANCELADA'),
      gte(vendas.dataEmissao, startOfMonth),
      lte(vendas.dataEmissao, endOfMonth),
    ];

    // Se não for admin, filtra pelas vendas do próprio vendedor
    if (!user.isAdmin) {
      if (user.vendedorId) {
        baseMonthConditions.push(eq(vendas.vendedorId, user.vendedorId));
      } else if (user.userName) {
        baseMonthConditions.push(
          or(
            eq(vendas.vendedorNome, user.userName),
            ilike(vendas.vendedorNome, `%${user.userName}%`)
          )!
        );
      }
    }

    // 1. Obter todas as vendas do mês (para calcular KPIs agregados com exatidão)
    const allMonthVendas = await db
      .select({
        id: vendas.id,
        valorTotal: vendas.valorTotal,
        dataEmissao: vendas.dataEmissao,
        status: vendas.status,
      })
      .from(vendas)
      .where(and(...baseMonthConditions))
      .orderBy(desc(vendas.dataEmissao));

    const totalMonthSales = allMonthVendas.length;
    let faturamentoMes = 0;
    let vendasHoje = 0;
    let faturamentoHoje = 0;

    for (const v of allMonthVendas) {
      const val = parseFloat(String(v.valorTotal || '0'));
      faturamentoMes += val;

      const d = new Date(v.dataEmissao);
      if (d >= startOfToday && d <= endOfToday) {
        vendasHoje++;
        faturamentoHoje += val;
      }
    }

    const ticketMedio = totalMonthSales > 0 ? faturamentoMes / totalMonthSales : 0;

    // 2. Buscar lote de vendas para exibição
    const effectiveLimit = user.isAdmin ? limit : 50;
    const effectiveOffset = user.isAdmin ? offset : 0;

    const vendasRows = await db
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
        formaPagamentoId: vendas.formaPagamentoId,
        condicaoPagamento: vendas.condicaoPagamento,
        valorTotal: vendas.valorTotal,
        descontoValor: vendas.descontoValor,
        valorFrete: vendas.valorFrete,
        observacoes: vendas.observacoes,
        formaPagamentoNome: formasPagamento.nome,
      })
      .from(vendas)
      .leftJoin(formasPagamento, eq(vendas.formaPagamentoId, formasPagamento.id))
      .where(and(...baseMonthConditions))
      .orderBy(desc(vendas.dataEmissao))
      .limit(effectiveLimit)
      .offset(effectiveOffset);

    // 3. Buscar itens resumidos das vendas retornadas
    const vendaIds = vendasRows.map((v) => v.id);
    const itensMap = new Map<string, { count: number; descricoes: string[] }>();

    if (vendaIds.length > 0) {
      const itens = await db
        .select({
          vendaId: vendaItens.vendaId,
          produtoDescricao: vendaItens.produtoDescricao,
        })
        .from(vendaItens)
        .where(inArray(vendaItens.vendaId, vendaIds));

      for (const it of itens) {
        const curr = itensMap.get(it.vendaId) || { count: 0, descricoes: [] };
        curr.count += 1;
        if (it.produtoDescricao && !curr.descricoes.includes(it.produtoDescricao)) {
          curr.descricoes.push(it.produtoDescricao);
        }
        itensMap.set(it.vendaId, curr);
      }
    }

    const formattedVendas: VendaMobileRow[] = vendasRows.map((r) => {
      const info = itensMap.get(r.id);
      return {
        id: r.id,
        numero: r.numero ?? 0,
        tipo: r.tipo,
        status: r.status as StatusVenda,
        clienteId: r.clienteId,
        clienteNome: r.clienteNome || 'Cliente não informado',
        vendedorId: r.vendedorId,
        vendedorNome: r.vendedorNome || 'Balcão / Geral',
        dataEmissao: r.dataEmissao,
        formaPagamentoNome: r.formaPagamentoNome,
        condicaoPagamento: r.condicaoPagamento,
        valorTotal: r.valorTotal,
        descontoValor: r.descontoValor,
        valorFrete: r.valorFrete,
        observacoes: r.observacoes,
        itensCount: info?.count ?? 0,
        produtosResumo: info?.descricoes.slice(0, 3).join(', ') || 'Nenhum item',
      };
    });

    const loadedCount = effectiveOffset + formattedVendas.length;
    const hasMore = user.isAdmin ? loadedCount < totalMonthSales : false;
    const nextOffset = effectiveOffset + formattedVendas.length;

    return {
      success: true,
      data: {
        userRole: user.isAdmin ? 'ADMINISTRADOR' : 'VENDEDOR',
        userName: user.userName,
        userEmail: user.userEmail,
        vendedorId: user.vendedorId,
        vendedorNome: user.vendedorNome,
        kpis: {
          faturamentoMes,
          qtdVendasMes: totalMonthSales,
          ticketMedio,
          vendasHoje,
          faturamentoHoje,
        },
        vendas: formattedVendas,
        totalMonthSales,
        loadedCount,
        hasMore,
        nextOffset,
        monthName,
        year,
      },
    };
  } catch (err: unknown) {
    console.error('[getMobileDashboardDataAction] Erro:', err);
    const msg = err instanceof Error ? err.message : 'Erro ao carregar dados do dashboard mobile.';
    return { success: false, error: msg };
  }
}

/**
 * Retorna listagem geral de vendas para a tela `/mobile/vendas` com busca e filtros
 */
export async function getMobileVendasListAction(params?: {
  search?: string;
  status?: string;
  limit?: number;
}): Promise<{ success: boolean; data?: VendaMobileRow[]; error?: string }> {
  try {
    const user = await getMobileSessionUser();
    if (!user) {
      return { success: false, error: 'Sessão expirada. Faça login novamente.' };
    }

    const conditions = [eq(vendas.ativo, true)];

    // Se for Vendedor, só pode ver as suas próprias vendas
    if (!user.isAdmin) {
      if (user.vendedorId) {
        conditions.push(eq(vendas.vendedorId, user.vendedorId));
      } else if (user.userName) {
        conditions.push(
          or(
            eq(vendas.vendedorNome, user.userName),
            ilike(vendas.vendedorNome, `%${user.userName}%`)
          )!
        );
      }
    }

    // Filtro por status
    if (params?.status && params.status !== 'TODOS') {
      conditions.push(eq(vendas.status, params.status as any));
    }

    // Filtro de busca (nome do cliente ou número da venda)
    if (params?.search && params.search.trim()) {
      const q = params.search.trim();
      const numQ = parseInt(q, 10);
      if (!isNaN(numQ)) {
        conditions.push(
          or(
            eq(vendas.numero, numQ),
            ilike(vendas.clienteNome, `%${q}%`),
            ilike(vendas.vendedorNome, `%${q}%`)
          )!
        );
      } else {
        conditions.push(
          or(
            ilike(vendas.clienteNome, `%${q}%`),
            ilike(vendas.vendedorNome, `%${q}%`)
          )!
        );
      }
    }

    const limit = params?.limit || 100;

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
        formaPagamentoId: vendas.formaPagamentoId,
        condicaoPagamento: vendas.condicaoPagamento,
        valorTotal: vendas.valorTotal,
        descontoValor: vendas.descontoValor,
        valorFrete: vendas.valorFrete,
        observacoes: vendas.observacoes,
        formaPagamentoNome: formasPagamento.nome,
      })
      .from(vendas)
      .leftJoin(formasPagamento, eq(vendas.formaPagamentoId, formasPagamento.id))
      .where(and(...conditions))
      .orderBy(desc(vendas.dataEmissao))
      .limit(limit);

    const vendaIds = rows.map((v) => v.id);
    const itensMap = new Map<string, { count: number; descricoes: string[] }>();

    if (vendaIds.length > 0) {
      const itens = await db
        .select({
          vendaId: vendaItens.vendaId,
          produtoDescricao: vendaItens.produtoDescricao,
        })
        .from(vendaItens)
        .where(inArray(vendaItens.vendaId, vendaIds));

      for (const it of itens) {
        const curr = itensMap.get(it.vendaId) || { count: 0, descricoes: [] };
        curr.count += 1;
        if (it.produtoDescricao && !curr.descricoes.includes(it.produtoDescricao)) {
          curr.descricoes.push(it.produtoDescricao);
        }
        itensMap.set(it.vendaId, curr);
      }
    }

    const data: VendaMobileRow[] = rows.map((r) => {
      const info = itensMap.get(r.id);
      return {
        id: r.id,
        numero: r.numero ?? 0,
        tipo: r.tipo,
        status: r.status as StatusVenda,
        clienteId: r.clienteId,
        clienteNome: r.clienteNome || 'Cliente não informado',
        vendedorId: r.vendedorId,
        vendedorNome: r.vendedorNome || 'Balcão / Geral',
        dataEmissao: r.dataEmissao,
        formaPagamentoNome: r.formaPagamentoNome,
        condicaoPagamento: r.condicaoPagamento,
        valorTotal: r.valorTotal,
        descontoValor: r.descontoValor,
        valorFrete: r.valorFrete,
        observacoes: r.observacoes,
        itensCount: info?.count ?? 0,
        produtosResumo: info?.descricoes.join(', ') || 'Nenhum item',
      };
    });

    return { success: true, data };
  } catch (err: unknown) {
    console.error('[getMobileVendasListAction] Erro:', err);
    const msg = err instanceof Error ? err.message : 'Erro ao consultar vendas.';
    return { success: false, data: [], error: msg };
  }
}

/**
 * Consulta os dados completos de uma venda com seus itens para o Drawer de Detalhes
 */
export async function getMobileVendaDetailAction(id: string): Promise<{
  success: boolean;
  data?: {
    venda: VendaMobileRow & {
      subtotal?: string | number;
      descontoPercentual?: string | number | null;
      acrescimo?: string | number | null;
      clienteCpfCnpj?: string | null;
      clienteTelefone?: string | null;
      clienteCidade?: string | null;
    };
    itens: VendaMobileItem[];
  };
  error?: string;
}> {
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
        formaPagamentoId: vendas.formaPagamentoId,
        condicaoPagamento: vendas.condicaoPagamento,
        subtotal: vendas.subtotal,
        descontoPercentual: vendas.descontoPercentual,
        descontoValor: vendas.descontoValor,
        acrescimo: vendas.acrescimo,
        valorFrete: vendas.valorFrete,
        valorTotal: vendas.valorTotal,
        observacoes: vendas.observacoes,
        formaPagamentoNome: formasPagamento.nome,
        clienteCpfCnpj: clientes.cpfCnpj,
        clienteTelefone: clientes.telefone,
        clienteCidade: clientes.cidade,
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
        produtoId: vendaItens.produtoId,
        produtoDescricao: vendaItens.produtoDescricao,
        produtoUnidade: vendaItens.produtoUnidade,
        quantidade: vendaItens.quantidade,
        precoUnitario: vendaItens.precoUnitario,
        descontoItemValor: vendaItens.descontoItemValor,
        valorTotalItem: vendaItens.valorTotalItem,
      })
      .from(vendaItens)
      .where(eq(vendaItens.vendaId, id))
      .orderBy(vendaItens.ordem);

    return {
      success: true,
      data: {
        venda: {
          ...venda,
          numero: venda.numero ?? 0,
          status: venda.status as StatusVenda,
          itensCount: itens.length,
          produtosResumo: itens.map((i) => i.produtoDescricao).join(', '),
        },
        itens,
      },
    };
  } catch (err: unknown) {
    console.error('[getMobileVendaDetailAction] Erro:', err);
    return { success: false, error: 'Erro ao consultar detalhes da venda.' };
  }
}

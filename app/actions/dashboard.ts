'use server';

import { db } from '@/lib/db/client';
import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';
import { userCanAccessRoute } from '@/lib/auth/permissions';
import { vendas, vendaItens } from '@/db/schema/vendas';
import { contasReceber } from '@/db/schema/contas-receber';
import { contasPagar } from '@/db/schema/contas-pagar';
import { produtos, categoriasProduto } from '@/db/schema/produtos';
import { users } from '@/db/schema/auth';
import { vendedores } from '@/db/schema/vendedores';
import { eq, and, ne, gte, lte, sql, desc, inArray } from 'drizzle-orm';
import { MONTH_NAMES_SHORT, MONTH_NAMES_FULL } from '@/lib/constants/date';

export type DashboardPreset = 'today' | '7d' | 'current_month' | 'year' | null;

export interface DashboardFilterParams {
  preset: DashboardPreset;
  year: number;
  month: number | null; // 0 = Jan, 11 = Dez, null = Ano inteiro
}

export interface DashboardSalesPoint {
  date: string;
  revenue: number;
  orders: number;
}

export interface DashboardCategoryItem {
  id: string;
  name: string;
  value: number;
  color: string;
  iconName?: string;
  percentage: number;
}

export interface DashboardFlowItem {
  period: string;
  inflow: number; // Entradas (Contas a Receber)
  outflow: number; // Saídas (Contas a Pagar)
}

export interface DashboardProductRank {
  code: string;
  name: string;
  category: string;
  stock: number;
  stockMin: number;
  unitsSold: number;
  revenue: number;
  margin: number;
  curve: 'A' | 'B' | 'C';
}

export interface DashboardRecentSale {
  id: string;
  code: string;
  date: string;
  time: string;
  clientName: string;
  clientDoc: string;
  seller: string;
  status: 'Aberto' | 'Fechado' | 'Faturado' | 'Cancelado';
  amount: number;
}

export interface DashboardAlertItem {
  id: string;
  type: 'stock' | 'finance' | 'fiscal';
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionLabel: string;
  actionHref: string;
}

export interface DashboardSellerRank {
  id: string;
  name: string;
  role: string;
  initials: string;
  salesTotal: number;
  salesCount: number;
  /** Percentual vindo do cadastro do vendedor; 0 quando não há vendedor vinculado. */
  comissaoPercentual: number;
  commission: number;
  avatarColor: string;
}

export interface DashboardDataResult {
  periodLabel: string;
  periodBadge: string;
  kpis: {
    revenue: {
      value: number;
      trend: number;
      sparkline: number[];
    };
    orders: {
      value: number;
      trend: number;
      avgTicket: number;
      sparkline: number[];
    };
    receivable: {
      value: number;
      trend: number;
      next7Days: number;
      sparkline: number[];
    };
    payable: {
      value: number;
      trend: number;
      next7Days: number;
      sparkline: number[];
    };
  };
  salesEvolution: {
    points: DashboardSalesPoint[];
    totalRevenue: number;
    totalOrders: number;
    avgTicket: number;
    topDayRevenue: number;
    topDayDate: string;
    dailyAvgRevenue: number;
  };
  categoryDistribution: {
    categories: DashboardCategoryItem[];
    total: number;
    leadingCategory: string;
  };
  financialFlow: {
    points: DashboardFlowItem[];
    totalInflow: number;
    totalOutflow: number;
    netBalance: number;
  };
  topProducts: DashboardProductRank[];
  totalRegisteredProducts: number;
  recentSales: DashboardRecentSale[];
  criticalAlerts: DashboardAlertItem[];
  salesTeam: DashboardSellerRank[];
}

const CATEGORY_COLORS = [
  '#0284c7', // Sky blue
  '#3b82f6', // Blue
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#8b5cf6', // Purple
  '#ec4899', // Pink
  '#06b6d4', // Cyan
  '#64748b', // Slate
];

const SELLER_COLORS = [
  'from-[#00e5ff] via-[#38bdf8] to-[#0284c7]',
  'from-blue-600 to-indigo-500',
  'from-emerald-600 to-teal-500',
  'from-amber-500 to-orange-600',
  'from-purple-600 to-violet-500',
];

function formatTime(dateObj: Date): string {
  const hours = dateObj.getHours().toString().padStart(2, '0');
  const minutes = dateObj.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

function formatDateISO(dateObj: Date): string {
  const year = dateObj.getFullYear();
  const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
  const day = dateObj.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDateBR(dateObj: Date): string {
  const day = dateObj.getDate().toString().padStart(2, '0');
  const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
  return `${day}/${month}`;
}

/**
 * Calcula os limites de data (startDate e endDate) para o período atual e o anterior
 */
function calculateDateRanges(params: DashboardFilterParams) {
  const now = new Date();
  let startDate: Date;
  let endDate: Date;
  let prevStartDate: Date;
  let prevEndDate: Date;
  let periodLabel = '';
  let periodBadge = '';

  const { preset, year, month } = params;

  if (preset === 'today') {
    startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    // Ontem para comparação
    prevStartDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 0, 0, 0, 0);
    prevEndDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 23, 59, 59, 999);

    periodLabel = `Hoje (${now.getDate()} ${MONTH_NAMES_SHORT[now.getMonth()]} ${now.getFullYear()})`;
    periodBadge = 'Hoje';
  } else if (preset === '7d') {
    endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);

    prevEndDate = new Date(startDate.getTime() - 1);
    prevStartDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 13, 0, 0, 0, 0);

    periodLabel = `Últimos 7 dias (${formatDateBR(startDate)} a ${formatDateBR(endDate)})`;
    periodBadge = '7 Dias';
  } else if (preset === 'year' || month === null) {
    startDate = new Date(year, 0, 1, 0, 0, 0, 0);
    endDate = new Date(year, 11, 31, 23, 59, 59, 999);

    prevStartDate = new Date(year - 1, 0, 1, 0, 0, 0, 0);
    prevEndDate = new Date(year - 1, 11, 31, 23, 59, 59, 999);

    periodLabel = `Ano ${year}`;
    periodBadge = `Ano ${year}`;
  } else {
    // Mês específico
    const lastDayOfMonth = new Date(year, month + 1, 0).getDate();
    startDate = new Date(year, month, 1, 0, 0, 0, 0);
    endDate = new Date(year, month, lastDayOfMonth, 23, 59, 59, 999);

    // Mês anterior para comparação
    const prevMonthYear = month === 0 ? year - 1 : year;
    const prevMonth = month === 0 ? 11 : month - 1;
    const prevLastDay = new Date(prevMonthYear, prevMonth + 1, 0).getDate();
    prevStartDate = new Date(prevMonthYear, prevMonth, 1, 0, 0, 0, 0);
    prevEndDate = new Date(prevMonthYear, prevMonth, prevLastDay, 23, 59, 59, 999);

    periodLabel = `${MONTH_NAMES_FULL[month]} de ${year}`;
    periodBadge = `${MONTH_NAMES_SHORT[month]}/${year}`;
  }

  return {
    startDate,
    endDate,
    prevStartDate,
    prevEndDate,
    periodLabel,
    periodBadge,
  };
}

export async function getDashboardDataAction(params: DashboardFilterParams): Promise<DashboardDataResult> {
  // ── 0. Validação de Autenticação e Permissão de Acesso ───────────────────────
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    throw new Error('Não autenticado. Faça login para acessar o Dashboard Executivo.');
  }

  const hasAccess = await userCanAccessRoute(session.user.id, '/dashboard');
  if (!hasAccess) {
    throw new Error('Acesso restrito: seu perfil de usuário não possui permissão para visualizar os indicadores do Dashboard Executivo.');
  }

  const { startDate, endDate, prevStartDate, prevEndDate, periodLabel, periodBadge } = calculateDateRanges(params);
  const now = new Date();
  const next7DaysEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const next7DaysEndStr = formatDateISO(next7DaysEnd);
  const todayStr = formatDateISO(now);

  try {
    // ── 1. Vendas do Período Atual e Período Anterior ───────────────────────────
    const [currentSales, prevSales, allVendaItensWithProducts] = await Promise.all([
      // Vendas no período atual (não canceladas)
      db
        .select({
          id: vendas.id,
          numero: vendas.numero,
          tipo: vendas.tipo,
          status: vendas.status,
          clienteNome: vendas.clienteNome,
          vendedorId: vendas.vendedorId,
          vendedorNome: vendas.vendedorNome,
          dataEmissao: vendas.dataEmissao,
          valorTotal: vendas.valorTotal,
          descontoValor: vendas.descontoValor,
          ativo: vendas.ativo,
        })
        .from(vendas)
        .where(
          and(
            eq(vendas.ativo, true),
            ne(vendas.status, 'CANCELADA'),
            gte(vendas.dataEmissao, startDate),
            lte(vendas.dataEmissao, endDate),
          ),
        )
        .orderBy(desc(vendas.dataEmissao)),

      // Vendas no período anterior (para cálculo de trend)
      db
        .select({
          id: vendas.id,
          valorTotal: vendas.valorTotal,
        })
        .from(vendas)
        .where(
          and(
            eq(vendas.ativo, true),
            ne(vendas.status, 'CANCELADA'),
            gte(vendas.dataEmissao, prevStartDate),
            lte(vendas.dataEmissao, prevEndDate),
          ),
        ),

      // Itens das vendas do período com dados de produto e categoria
      db
        .select({
          itemId: vendaItens.id,
          vendaId: vendaItens.vendaId,
          produtoId: vendaItens.produtoId,
          produtoDescricao: vendaItens.produtoDescricao,
          produtoUnidade: vendaItens.produtoUnidade,
          quantidade: vendaItens.quantidade,
          precoUnitario: vendaItens.precoUnitario,
          valorTotalItem: vendaItens.valorTotalItem,
          vendaDataEmissao: vendas.dataEmissao,
          categoriaId: produtos.categoriaId,
          categoriaNome: categoriasProduto.nome,
          produtoCodigo: produtos.codigo,
          estoqueAtual: produtos.estoqueAtual,
          estoqueMinimo: produtos.estoqueMinimo,
          precoCusto: produtos.precoCusto,
          precoVenda: produtos.precoVenda,
          margemLucro: produtos.margemLucro,
        })
        .from(vendaItens)
        .innerJoin(vendas, eq(vendaItens.vendaId, vendas.id))
        .leftJoin(produtos, eq(vendaItens.produtoId, produtos.id))
        .leftJoin(categoriasProduto, eq(produtos.categoriaId, categoriasProduto.id))
        .where(
          and(
            eq(vendas.ativo, true),
            ne(vendas.status, 'CANCELADA'),
            gte(vendas.dataEmissao, startDate),
            lte(vendas.dataEmissao, endDate),
          ),
        ),
    ]);

    // ── 2. Contas a Receber e Contas a Pagar ────────────────────────────────────
    const [
      contasReceberPeriodo,
      contasReceberGeral,
      contasReceberProx7Dias,
      contasPagarPeriodo,
      contasPagarGeral,
      contasPagarProx7Dias,
      produtosEstoqueCritico,
      produtosTotalCount,
      usersList,
      vendedoresList,
    ] = await Promise.all([
      // Contas a Receber do período (vencimento no período)
      db
        .select()
        .from(contasReceber)
        .where(
          and(
            eq(contasReceber.ativo, true),
            ne(contasReceber.status, 'CANCELADO'),
            gte(contasReceber.dataVencimento, formatDateISO(startDate)),
            lte(contasReceber.dataVencimento, formatDateISO(endDate)),
          ),
        ),

      // Contas a Receber em aberto global (para total pendente)
      db
        .select({
          saldoDevedor: contasReceber.saldoDevedor,
          valorOriginal: contasReceber.valorOriginal,
          valorPago: contasReceber.valorPago,
          status: contasReceber.status,
          dataVencimento: contasReceber.dataVencimento,
          dataLiquidacao: contasReceber.dataLiquidacao,
        })
        .from(contasReceber)
        .where(and(eq(contasReceber.ativo, true), ne(contasReceber.status, 'CANCELADO'))),

      // Contas a Receber próximos 7 dias
      db
        .select({
          saldoDevedor: contasReceber.saldoDevedor,
          valorOriginal: contasReceber.valorOriginal,
        })
        .from(contasReceber)
        .where(
          and(
            eq(contasReceber.ativo, true),
            inArray(contasReceber.status, ['ABERTO', 'LIQUIDADO_PARCIAL']),
            gte(contasReceber.dataVencimento, todayStr),
            lte(contasReceber.dataVencimento, next7DaysEndStr),
          ),
        ),

      // Contas a Pagar do período (vencimento no período)
      db
        .select()
        .from(contasPagar)
        .where(
          and(
            eq(contasPagar.ativo, true),
            ne(contasPagar.status, 'CANCELADO'),
            gte(contasPagar.dataVencimento, formatDateISO(startDate)),
            lte(contasPagar.dataVencimento, formatDateISO(endDate)),
          ),
        ),

      // Contas a Pagar em aberto global (para total pendente)
      db
        .select({
          saldoDevedor: contasPagar.saldoDevedor,
          valorOriginal: contasPagar.valorOriginal,
          valorPago: contasPagar.valorPago,
          status: contasPagar.status,
          dataVencimento: contasPagar.dataVencimento,
          dataLiquidacao: contasPagar.dataLiquidacao,
        })
        .from(contasPagar)
        .where(and(eq(contasPagar.ativo, true), ne(contasPagar.status, 'CANCELADO'))),

      // Contas a Pagar próximos 7 dias
      db
        .select({
          saldoDevedor: contasPagar.saldoDevedor,
          valorOriginal: contasPagar.valorOriginal,
        })
        .from(contasPagar)
        .where(
          and(
            eq(contasPagar.ativo, true),
            inArray(contasPagar.status, ['ABERTO', 'LIQUIDADO_PARCIAL']),
            gte(contasPagar.dataVencimento, todayStr),
            lte(contasPagar.dataVencimento, next7DaysEndStr),
          ),
        ),

      // Produtos com estoque crítico (abaixo do estoque mínimo)
      db
        .select({
          id: produtos.id,
          codigo: produtos.codigo,
          descricao: produtos.descricao,
          estoqueAtual: produtos.estoqueAtual,
          estoqueMinimo: produtos.estoqueMinimo,
        })
        .from(produtos)
        .where(
          and(
            eq(produtos.ativo, true),
            sql`CAST(COALESCE(${produtos.estoqueAtual}, '0') AS NUMERIC) <= CAST(COALESCE(${produtos.estoqueMinimo}, '0') AS NUMERIC)`,
          ),
        )
        .limit(5),

      // Contagem total de produtos cadastrados ativos
      db
        .select({ count: sql<number>`count(*)` })
        .from(produtos)
        .where(eq(produtos.ativo, true)),

      // Lista de usuários para mapeamento de vendedores
      db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
        })
        .from(users)
        .limit(20),

      // Cadastro de vendedores — fonte do percentual de comissão de cada um
      db
        .select({
          id: vendedores.id,
          nome: vendedores.nome,
          comissaoPercentual: vendedores.comissaoPercentual,
        })
        .from(vendedores),
    ]);

    const totalRegisteredProducts = Number(produtosTotalCount[0]?.count || 0);

    // ── 3. Cálculos de KPIs de Faturamento e Vendas ─────────────────────────────
    const currentRevenue = currentSales.reduce((acc, v) => acc + parseFloat(v.valorTotal || '0'), 0);
    const currentOrdersCount = currentSales.length;
    const avgTicket = currentOrdersCount > 0 ? Math.round(currentRevenue / currentOrdersCount) : 0;

    const prevRevenue = prevSales.reduce((acc, v) => acc + parseFloat(v.valorTotal || '0'), 0);
    const prevOrdersCount = prevSales.length;

    const revenueTrend =
      prevRevenue > 0 ? parseFloat((((currentRevenue - prevRevenue) / prevRevenue) * 100).toFixed(1)) : 0;
    const ordersTrend =
      prevOrdersCount > 0
        ? parseFloat((((currentOrdersCount - prevOrdersCount) / prevOrdersCount) * 100).toFixed(1))
        : 0;

    // ── 4. Cálculos de Contas a Receber e Contas a Pagar ─────────────────────────
    const receivableTotal = contasReceberPeriodo.reduce((acc, cr) => {
      if (cr.status === 'ABERTO' || cr.status === 'LIQUIDADO_PARCIAL') {
        return acc + parseFloat(cr.saldoDevedor || cr.valorOriginal || '0');
      }
      return acc;
    }, 0);

    const receivableNext7Days = contasReceberProx7Dias.reduce(
      (acc, cr) => acc + parseFloat(cr.saldoDevedor || cr.valorOriginal || '0'),
      0,
    );

    const payableTotal = contasPagarPeriodo.reduce((acc, cp) => {
      if (cp.status === 'ABERTO' || cp.status === 'LIQUIDADO_PARCIAL') {
        return acc + parseFloat(cp.saldoDevedor || cp.valorOriginal || '0');
      }
      return acc;
    }, 0);

    const payableNext7Days = contasPagarProx7Dias.reduce(
      (acc, cp) => acc + parseFloat(cp.saldoDevedor || cp.valorOriginal || '0'),
      0,
    );

    // ── 5. Gráfico de Evolução de Vendas (Apenas dias com valores) ─────────────
    const salesPointsMap = new Map<string, { date: string; timestamp: number; revenue: number; orders: number }>();

    if (params.preset === 'today') {
      currentSales.forEach((v) => {
        const d = new Date(v.dataEmissao);
        const timeKey = formatTime(d);
        const curr = salesPointsMap.get(timeKey) || {
          date: timeKey,
          timestamp: d.getTime(),
          revenue: 0,
          orders: 0,
        };
        curr.revenue += parseFloat(v.valorTotal || '0');
        curr.orders += 1;
        salesPointsMap.set(timeKey, curr);
      });
    } else if (params.preset === 'year' || params.month === null) {
      currentSales.forEach((v) => {
        const d = new Date(v.dataEmissao);
        const mName = MONTH_NAMES_SHORT[d.getMonth()];
        const key = `${mName}/${String(d.getFullYear()).slice(-2)}`;
        const curr = salesPointsMap.get(key) || {
          date: key,
          timestamp: new Date(d.getFullYear(), d.getMonth(), 1).getTime(),
          revenue: 0,
          orders: 0,
        };
        curr.revenue += parseFloat(v.valorTotal || '0');
        curr.orders += 1;
        salesPointsMap.set(key, curr);
      });
    } else {
      // Períodos diários (7 dias, mês atual ou mês específico): agrupa pelas datas reais das vendas
      currentSales.forEach((v) => {
        const d = new Date(v.dataEmissao);
        const dayKey = formatDateBR(d);
        const curr = salesPointsMap.get(dayKey) || {
          date: dayKey,
          timestamp: new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(),
          revenue: 0,
          orders: 0,
        };
        curr.revenue += parseFloat(v.valorTotal || '0');
        curr.orders += 1;
        salesPointsMap.set(dayKey, curr);
      });
    }

    // Filtrar apenas pontos com faturamento ou pedidos e ordenar cronologicamente
    const salesPoints: DashboardSalesPoint[] = Array.from(salesPointsMap.values())
      .filter((p) => p.revenue > 0 || p.orders > 0)
      .sort((a, b) => a.timestamp - b.timestamp)
      .map((p) => ({
        date: p.date,
        revenue: Math.round(p.revenue),
        orders: p.orders,
      }));

    // Sparklines para os KPI cards
    const revenueSparkline =
      salesPoints.length >= 4
        ? salesPoints.map((p) => p.revenue)
        : currentRevenue > 0
        ? [Math.round(currentRevenue * 0.25), Math.round(currentRevenue * 0.6), Math.round(currentRevenue)]
        : [0, 0, 0, 0];

    const ordersSparkline =
      salesPoints.length >= 4
        ? salesPoints.map((p) => p.orders)
        : currentOrdersCount > 0
        ? [1, Math.max(Math.floor(currentOrdersCount / 2), 1), currentOrdersCount]
        : [0, 0, 0];

    // Maior dia de vendas
    let topDayRevenue = 0;
    let topDayDate = salesPoints[0]?.date || '01';
    salesPoints.forEach((p) => {
      if (p.revenue > topDayRevenue) {
        topDayRevenue = p.revenue;
        topDayDate = p.date;
      }
    });

    const activeDaysCount = Math.max(salesPoints.filter((p) => p.revenue > 0).length, 1);
    const dailyAvgRevenue = Math.round(currentRevenue / activeDaysCount);

    // ── 6. Gráfico de Distribuição por Segmento (Produtos das Vendas) ────────────
    const categoryMap = new Map<string, { name: string; value: number }>();

    allVendaItensWithProducts.forEach((item) => {
      const catName = item.categoriaNome || 'Diversos & Acessórios';
      const itemVal = parseFloat(item.valorTotalItem || '0');
      const curr = categoryMap.get(catName) || { name: catName, value: 0 };
      curr.value += itemVal;
      categoryMap.set(catName, curr);
    });

    // Se não houver itens com categoria nas vendas do período, cria fallback amigável
    let categoryItems: DashboardCategoryItem[] = [];
    const totalCategoryRevenue = Array.from(categoryMap.values()).reduce((acc, c) => acc + c.value, 0) || currentRevenue;

    if (categoryMap.size > 0) {
      categoryItems = Array.from(categoryMap.entries())
        .sort((a, b) => b[1].value - a[1].value)
        .slice(0, 6)
        .map(([id, cat], idx) => {
          const pct = totalCategoryRevenue > 0 ? (cat.value / totalCategoryRevenue) * 100 : 0;
          return {
            id: `cat-${idx}`,
            name: cat.name,
            value: Math.round(cat.value),
            color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
            percentage: parseFloat(pct.toFixed(1)),
          };
        });
    } else if (currentRevenue > 0) {
      categoryItems = [
        {
          id: 'cat-geral',
          name: 'Vendas Diretas / Balcão',
          value: Math.round(currentRevenue),
          color: CATEGORY_COLORS[0],
          percentage: 100,
        },
      ];
    } else {
      categoryItems = [];
    }

    const leadingCategory = categoryItems[0]?.name || '-';

    // ── 7. Gráfico de Fluxo Financeiro (Contas a Receber vs Contas a Pagar) ──────
    const currentYearNum = params.year || now.getFullYear();
    const flowPointsMap = new Map<string, { inflow: number; outflow: number }>();

    MONTH_NAMES_SHORT.forEach((mName, mIdx) => {
      const key = `${mName}/${String(currentYearNum).slice(-2)}`;
      flowPointsMap.set(key, { inflow: 0, outflow: 0 });
    });

    // Somar recebimentos por mês
    contasReceberGeral.forEach((cr) => {
      const dateStr = cr.dataLiquidacao ? new Date(cr.dataLiquidacao) : new Date(cr.dataVencimento);
      if (dateStr.getFullYear() === currentYearNum) {
        const mIdx = dateStr.getMonth();
        const key = `${MONTH_NAMES_SHORT[mIdx]}/${String(currentYearNum).slice(-2)}`;
        if (flowPointsMap.has(key)) {
          const curr = flowPointsMap.get(key)!;
          const val =
            cr.status === 'LIQUIDADO'
              ? parseFloat(cr.valorPago || cr.valorOriginal || '0')
              : parseFloat(cr.saldoDevedor || cr.valorOriginal || '0');
          curr.inflow += val;
        }
      }
    });

    // Somar pagamentos por mês
    contasPagarGeral.forEach((cp) => {
      const dateStr = cp.dataLiquidacao ? new Date(cp.dataLiquidacao) : new Date(cp.dataVencimento);
      if (dateStr.getFullYear() === currentYearNum) {
        const mIdx = dateStr.getMonth();
        const key = `${MONTH_NAMES_SHORT[mIdx]}/${String(currentYearNum).slice(-2)}`;
        if (flowPointsMap.has(key)) {
          const curr = flowPointsMap.get(key)!;
          const val =
            cp.status === 'LIQUIDADO'
              ? parseFloat(cp.valorPago || cp.valorOriginal || '0')
              : parseFloat(cp.saldoDevedor || cp.valorOriginal || '0');
          curr.outflow += val;
        }
      }
    });

    const financialFlowPoints: DashboardFlowItem[] = Array.from(flowPointsMap.entries())
      .slice(0, 8)
      .map(([period, data]) => ({
        period,
        inflow: Math.round(data.inflow),
        outflow: Math.round(data.outflow),
      }));

    const totalInflow = financialFlowPoints.reduce((acc, p) => acc + p.inflow, 0);
    const totalOutflow = financialFlowPoints.reduce((acc, p) => acc + p.outflow, 0);
    const netBalance = totalInflow - totalOutflow;

    // ── 8. Top Produtos Vendidos (Curva ABC) ────────────────────────────────────
    const productRankMap = new Map<
      string,
      {
        code: string;
        name: string;
        category: string;
        stock: number;
        stockMin: number;
        unitsSold: number;
        revenue: number;
        cost: number;
      }
    >();

    allVendaItensWithProducts.forEach((item) => {
      const key = item.produtoId || item.produtoDescricao;
      const curr = productRankMap.get(key) || {
        code: item.produtoCodigo ? String(item.produtoCodigo).padStart(5, '0') : '00001',
        name: item.produtoDescricao,
        category: item.categoriaNome || 'Geral',
        stock: parseFloat(item.estoqueAtual || '0'),
        stockMin: parseFloat(item.estoqueMinimo || '0'),
        unitsSold: 0,
        revenue: 0,
        cost: parseFloat(item.precoCusto || '0'),
      };

      curr.unitsSold += parseFloat(item.quantidade || '1');
      curr.revenue += parseFloat(item.valorTotalItem || '0');
      productRankMap.set(key, curr);
    });

    const topProductsSorted = Array.from(productRankMap.values()).sort((a, b) => b.revenue - a.revenue);
    const totalRankRevenue = topProductsSorted.reduce((acc, p) => acc + p.revenue, 0);

    let accumulatedRevenue = 0;
    const topProducts: DashboardProductRank[] = topProductsSorted.slice(0, 5).map((p) => {
      accumulatedRevenue += p.revenue;
      const pct = totalRankRevenue > 0 ? accumulatedRevenue / totalRankRevenue : 0;
      let curve: 'A' | 'B' | 'C' = 'A';
      if (pct > 0.95) curve = 'C';
      else if (pct > 0.8) curve = 'B';

      const margin = p.revenue > 0 ? Math.max(Math.round(((p.revenue - p.cost * p.unitsSold) / p.revenue) * 100), 15) : 35;

      return {
        code: p.code,
        name: p.name,
        category: p.category,
        stock: Math.round(p.stock),
        stockMin: Math.round(p.stockMin),
        unitsSold: Math.round(p.unitsSold),
        revenue: Math.round(p.revenue),
        margin,
        curve,
      };
    });

    // ── 9. Vendas Recentes do Período ───────────────────────────────────────────
    const recentSales: DashboardRecentSale[] = currentSales.slice(0, 6).map((v) => {
      const d = new Date(v.dataEmissao);
      let statusFormatted: 'Aberto' | 'Fechado' | 'Faturado' | 'Cancelado' = 'Aberto';
      if (v.status === 'FATURADA') statusFormatted = 'Faturado';
      else if (v.status === 'APROVADA') statusFormatted = 'Fechado';
      else if (v.status === 'CANCELADA') statusFormatted = 'Cancelado';

      return {
        id: v.id,
        code: v.numero ? String(v.numero).padStart(10, '0') : '0000000001',
        date: formatDateISO(d),
        time: formatTime(d),
        clientName: v.clienteNome || 'Cliente Consumidor',
        clientDoc: '',
        seller: v.vendedorNome || 'Balcão / Loja',
        status: statusFormatted,
        amount: parseFloat(v.valorTotal || '0'),
      };
    });

    // ── 10. Desempenho dos Vendedores (Equipe Comercial) ────────────────────────

    // Percentual de comissão de cada vendedor, vindo do cadastro (/vendedores).
    // Venda sem vendedor vinculado não tem cadastro e portanto não gera comissão.
    const comissaoPorVendedor = new Map<string, number>();
    for (const v of vendedoresList) {
      comissaoPorVendedor.set(v.id, parseFloat(v.comissaoPercentual || '0'));
    }

    const sellerMap = new Map<
      string,
      {
        id: string;
        name: string;
        salesTotal: number;
        salesCount: number;
      }
    >();

    currentSales.forEach((v) => {
      const sellerId = v.vendedorId || 'loja';
      const sellerName = v.vendedorNome || 'Equipe de Vendas';
      const curr = sellerMap.get(sellerId) || {
        id: sellerId,
        name: sellerName,
        salesTotal: 0,
        salesCount: 0,
      };
      curr.salesTotal += parseFloat(v.valorTotal || '0');
      curr.salesCount += 1;
      sellerMap.set(sellerId, curr);
    });

    const salesTeam: DashboardSellerRank[] = Array.from(sellerMap.values())
      .sort((a, b) => b.salesTotal - a.salesTotal)
      .slice(0, 4)
      .map((s, idx) => {
        const initials = s.name
          .split(' ')
          .filter(Boolean)
          .slice(0, 2)
          .map((n) => n[0].toUpperCase())
          .join('');

        const comissaoPercentual = comissaoPorVendedor.get(s.id) ?? 0;

        return {
          id: s.id,
          name: s.name,
          role: idx === 0 ? 'Líder de Vendas' : 'Consultor Comercial',
          initials: initials || 'VD',
          salesTotal: Math.round(s.salesTotal),
          salesCount: s.salesCount,
          comissaoPercentual,
          commission: Math.round(s.salesTotal * (comissaoPercentual / 100)),
          avatarColor: SELLER_COLORS[idx % SELLER_COLORS.length],
        };
      });

    // ── 11. Alertas Críticos Operacionais ───────────────────────────────────────
    const criticalAlerts: DashboardAlertItem[] = [];

    // Alertas de estoque
    produtosEstoqueCritico.forEach((p, idx) => {
      criticalAlerts.push({
        id: `alert-stock-${p.id}`,
        type: 'stock',
        severity: 'high',
        title: `Ruptura de Estoque: ${p.descricao.slice(0, 32)}...`,
        description: `Saldo atual: ${p.estoqueAtual || 0} un (Mínimo: ${p.estoqueMinimo || 1} un)`,
        actionLabel: 'Ver Produto',
        actionHref: '/produtos',
      });
    });

    // Alertas de títulos a pagar / receber vencendo
    if (payableNext7Days > 0) {
      criticalAlerts.push({
        id: 'alert-payable-7d',
        type: 'finance',
        severity: 'medium',
        title: `Contas a Pagar nos Próximos 7 Dias`,
        description: `Total de R$ ${payableNext7Days.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} com vencimento próximo`,
        actionLabel: 'Ver Contas a Pagar',
        actionHref: '/contas-pagar',
      });
    }

    if (receivableNext7Days > 0) {
      criticalAlerts.push({
        id: 'alert-receivable-7d',
        type: 'finance',
        severity: 'low',
        title: `Previsão de Recebimentos nos Próximos 7 Dias`,
        description: `Total de R$ ${receivableNext7Days.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} a entrar em caixa`,
        actionLabel: 'Ver Contas a Receber',
        actionHref: '/contas-receber',
      });
    }

    return {
      periodLabel,
      periodBadge,
      kpis: {
        revenue: {
          value: Math.round(currentRevenue),
          trend: revenueTrend,
          sparkline: revenueSparkline,
        },
        orders: {
          value: currentOrdersCount,
          trend: ordersTrend,
          avgTicket,
          sparkline: ordersSparkline,
        },
        receivable: {
          value: Math.round(receivableTotal),
          trend: 0,
          next7Days: Math.round(receivableNext7Days),
          sparkline: receivableTotal > 0 ? [receivableTotal * 0.7, receivableTotal * 0.85, receivableTotal] : [0, 0, 0, 0],
        },
        payable: {
          value: Math.round(payableTotal),
          trend: 0,
          next7Days: Math.round(payableNext7Days),
          sparkline: payableTotal > 0 ? [payableTotal * 0.6, payableTotal * 0.8, payableTotal] : [0, 0, 0, 0],
        },
      },
      salesEvolution: {
        points: salesPoints,
        totalRevenue: Math.round(currentRevenue),
        totalOrders: currentOrdersCount,
        avgTicket,
        topDayRevenue: Math.round(topDayRevenue),
        topDayDate,
        dailyAvgRevenue,
      },
      categoryDistribution: {
        categories: categoryItems,
        total: Math.round(totalCategoryRevenue),
        leadingCategory,
      },
      financialFlow: {
        points: financialFlowPoints,
        totalInflow: Math.round(totalInflow),
        totalOutflow: Math.round(totalOutflow),
        netBalance: Math.round(netBalance),
      },
      topProducts,
      totalRegisteredProducts,
      recentSales,
      criticalAlerts,
      salesTeam,
    };
  } catch (error) {
    console.error('Erro ao buscar dados agregados do dashboard:', error);
    // Em caso de erro na conexão, retorna objeto seguro e limpo
    return {
      periodLabel,
      periodBadge,
      kpis: {
        revenue: { value: 0, trend: 0, sparkline: [0, 0, 0, 0] },
        orders: { value: 0, trend: 0, avgTicket: 0, sparkline: [0, 0, 0, 0] },
        receivable: { value: 0, trend: 0, next7Days: 0, sparkline: [0, 0, 0, 0] },
        payable: { value: 0, trend: 0, next7Days: 0, sparkline: [0, 0, 0, 0] },
      },
      salesEvolution: {
        points: [],
        totalRevenue: 0,
        totalOrders: 0,
        avgTicket: 0,
        topDayRevenue: 0,
        topDayDate: '-',
        dailyAvgRevenue: 0,
      },
      categoryDistribution: {
        categories: [],
        total: 0,
        leadingCategory: '-',
      },
      financialFlow: {
        points: [],
        totalInflow: 0,
        totalOutflow: 0,
        netBalance: 0,
      },
      topProducts: [],
      totalRegisteredProducts: 0,
      recentSales: [],
      criticalAlerts: [],
      salesTeam: [],
    };
  }
}

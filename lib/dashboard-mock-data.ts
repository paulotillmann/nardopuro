import {
  Laptop,
  Cpu,
  BatteryCharging,
  Network,
  Wrench,
} from 'lucide-react';

export const MONTH_NAMES_SHORT = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

export const MONTH_NAMES_FULL = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export interface DashboardSalesPoint {
  date: string;
  revenue: number;
  orders: number;
  target: number;
}

export interface DashboardCategoryItem {
  id: string;
  name: string;
  value: number;
  color: string;
  icon: React.ElementType;
  percentage: number;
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
  target: number;
  commission: number;
  avatarColor: string;
}

export interface DashboardData {
  periodLabel: string;
  periodBadge: string;
  kpis: {
    revenue: {
      value: number;
      trend: number;
      target: number;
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
    targetProjection: number;
  };
  categoryDistribution: {
    categories: DashboardCategoryItem[];
    total: number;
    leadingCategory: string;
  };
  topProducts: DashboardProductRank[];
  recentSales: DashboardRecentSale[];
  criticalAlerts: DashboardAlertItem[];
  salesTeam: DashboardSellerRank[];
}

function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export type DashboardPreset = 'today' | '7d' | 'current_month' | 'year' | null;

export function getDashboardDataForPeriod(
  year: number,
  monthIndex: number | null,
  preset: DashboardPreset = null,
): DashboardData {
  // Deterministic monthly seed multipliers for realistic historical variations
  const monthlyMultipliers = [
    0.82, // Jan (pós-festas)
    0.78, // Fev (carnaval / menor dias)
    0.92, // Mar
    0.95, // Abr
    1.02, // Mai (dia das mães/corporativo)
    0.98, // Jun
    1.05, // Jul
    1.12, // Ago (mês atual de referência)
    1.08, // Set
    1.15, // Out
    1.28, // Nov (Black Friday)
    1.45, // Dez (fechamento de ano)
  ];

  // Handling 'today' preset
  if (preset === 'today') {
    const todayPoints: DashboardSalesPoint[] = [
      { date: '08:00', revenue: 1800, orders: 1, target: 2000 },
      { date: '10:00', revenue: 4900, orders: 2, target: 5000 },
      { date: '12:00', revenue: 11200, orders: 5, target: 12000 },
      { date: '14:00', revenue: 18400, orders: 8, target: 19000 },
      { date: '16:00', revenue: 26800, orders: 11, target: 27000 },
      { date: '18:00', revenue: 33450, orders: 14, target: 35000 },
    ];
    const totalRev = 33450;
    const totalOrd = 14;
    return {
      periodLabel: 'Hoje (26 Ago 2026)',
      periodBadge: 'Hoje',
      kpis: {
        revenue: {
          value: totalRev,
          trend: 14.2,
          target: 35000,
          sparkline: [8, 14, 22, 35, 48, 62, 75, 88],
        },
        orders: {
          value: totalOrd,
          trend: 11.5,
          avgTicket: Math.round(totalRev / totalOrd),
          sparkline: [2, 4, 7, 9, 11, 14],
        },
        receivable: {
          value: 106027,
          trend: 8.5,
          next7Days: 23140,
          sparkline: [45, 42, 50, 58, 62, 68, 75],
        },
        payable: {
          value: 68420,
          trend: 4.2,
          next7Days: 18250,
          sparkline: [35, 40, 48, 52, 45, 42, 38],
        },
      },
      salesEvolution: {
        points: todayPoints,
        totalRevenue: totalRev,
        totalOrders: totalOrd,
        avgTicket: Math.round(totalRev / totalOrd),
        topDayRevenue: 8400,
        topDayDate: '16:00',
        targetProjection: 36000,
      },
      categoryDistribution: {
        categories: [
          { id: 'hardware', name: 'Desktops & Servidores', value: 14480, color: '#0284c7', icon: Laptop, percentage: 43.3 },
          { id: 'parts', name: 'Peças & Upgrades (SSDs, RAM)', value: 7990, color: '#3b82f6', icon: Cpu, percentage: 23.9 },
          { id: 'power', name: 'Nobreaks & Baterias', value: 4680, color: '#10b981', icon: BatteryCharging, percentage: 14.0 },
          { id: 'network', name: 'Redes & Conectividade', value: 3540, color: '#f59e0b', icon: Network, percentage: 10.6 },
          { id: 'services', name: 'Serviços & Contratos TI', value: 2760, color: '#8b5cf6', icon: Wrench, percentage: 8.2 },
        ],
        total: totalRev,
        leadingCategory: 'Desktops Dell & Servidores',
      },
      topProducts: [
        { code: '00011', name: 'DELL OPTIPLEX 3070 I5 9500 8GB SSD256GB M2 WIN11PRO', category: 'Desktops & PCs', stock: 0, stockMin: 1, unitsSold: 4, revenue: 10000, margin: 45.0, curve: 'A' },
        { code: '00098', name: 'HD WESTERN DIGITAL PURPLE 4TB SATA 3', category: 'Armazenamento / CFTV', stock: 4, stockMin: 2, unitsSold: 3, revenue: 5250, margin: 38.5, curve: 'A' },
        { code: '00034', name: 'BATERIA ESTACIONÁRIA UNIPOWER 12V 45AH', category: 'Nobreaks & Energia', stock: 12, stockMin: 5, unitsSold: 5, revenue: 4500, margin: 32.0, curve: 'A' },
        { code: '00041', name: 'CABO DE REDE PATCH CORD CAT6 GIGABIT 2.5M', category: 'Redes & Conexões', stock: 140, stockMin: 30, unitsSold: 20, revenue: 1800, margin: 62.0, curve: 'B' },
        { code: '00003', name: 'FORMATAÇÃO E INSTALAÇÃO DE PROGRAMAS PADRÃO', category: 'Serviços Técnicos', stock: 999, stockMin: 0, unitsSold: 6, revenue: 1500, margin: 88.0, curve: 'B' },
      ],
      recentSales: [
        { id: '1', code: '00481', date: '2026-08-26', time: '15:42', clientName: 'Supermercado União Ltda', clientDoc: '14.285.910/0001-44', seller: 'Otávio Silveira', status: 'Faturado', amount: 14850 },
        { id: '2', code: '00480', date: '2026-08-26', time: '14:18', clientName: 'Construtora Vale do Sol', clientDoc: '08.192.433/0001-92', seller: 'Mariana Duarte', status: 'Aberto', amount: 8940 },
        { id: '3', code: '00479', date: '2026-08-26', time: '11:05', clientName: 'Dr. Roberto Mendonça (Clínica)', clientDoc: '541.890.231-55', seller: 'Carlos Eduardo', status: 'Faturado', amount: 3450 },
      ],
      criticalAlerts: [
        { id: '1', type: 'stock', severity: 'high', title: 'Ruptura de Estoque: Dell Optiplex 3070', description: 'Saldo: 0 un (Estoque Mínimo: 1 un) • 3 pedidos em espera', actionLabel: 'Emitir Pedido de Compra', actionHref: '/produtos' },
        { id: '2', type: 'finance', severity: 'high', title: 'Título Vencido: TGM Comércio e Serviços', description: 'Valor: R$ 763,24 • Vencido em 25/08/2026 (1 dia em atraso)', actionLabel: 'Enviar Cobrança WhatsApp', actionHref: '/contas-receber' },
      ],
      salesTeam: [
        { id: '1', name: 'Otávio Silveira', role: 'Vendedor Sênior / Balcão', initials: 'OS', salesTotal: 17400, salesCount: 8, target: 15000, commission: 522, avatarColor: 'from-[#00e5ff] via-[#38bdf8] to-[#0284c7]' },
        { id: '2', name: 'Mariana Duarte', role: 'Executiva Comercial / B2B', initials: 'MD', salesTotal: 11000, salesCount: 4, target: 12000, commission: 330, avatarColor: 'from-blue-600 to-indigo-500' },
        { id: '3', name: 'Carlos Eduardo', role: 'Consultor de TI / Suporte', initials: 'CE', salesTotal: 5050, salesCount: 2, target: 6000, commission: 151, avatarColor: 'from-emerald-600 to-teal-500' },
      ],
    };
  }

  // Handling '7d' preset
  if (preset === '7d') {
    const points7d: DashboardSalesPoint[] = [
      { date: '20/08', revenue: 14200, orders: 5, target: 15000 },
      { date: '21/08', revenue: 16800, orders: 6, target: 15500 },
      { date: '22/08', revenue: 26150, orders: 11, target: 16000 },
      { date: '23/08', revenue: 12400, orders: 4, target: 16000 },
      { date: '24/08', revenue: 28900, orders: 12, target: 16500 },
      { date: '25/08', revenue: 34800, orders: 15, target: 17000 },
      { date: '26/08', revenue: 33450, orders: 14, target: 17500 },
    ];
    const totalRev = points7d.reduce((acc, p) => acc + p.revenue, 0);
    const totalOrd = points7d.reduce((acc, p) => acc + p.orders, 0);
    return {
      periodLabel: '20 - 26 Ago 2026 (7 Dias)',
      periodBadge: '7 Dias',
      kpis: {
        revenue: {
          value: totalRev,
          trend: 16.8,
          target: 170000,
          sparkline: [14, 16, 26, 12, 28, 34, 33],
        },
        orders: {
          value: totalOrd,
          trend: 12.4,
          avgTicket: Math.round(totalRev / totalOrd),
          sparkline: [5, 6, 11, 4, 12, 15, 14],
        },
        receivable: {
          value: 106027,
          trend: 8.5,
          next7Days: 23140,
          sparkline: [45, 42, 50, 58, 62, 68, 75],
        },
        payable: {
          value: 68420,
          trend: 4.2,
          next7Days: 18250,
          sparkline: [35, 40, 48, 52, 45, 42, 38],
        },
      },
      salesEvolution: {
        points: points7d,
        totalRevenue: totalRev,
        totalOrders: totalOrd,
        avgTicket: Math.round(totalRev / totalOrd),
        topDayRevenue: 34800,
        topDayDate: '25/08',
        targetProjection: 175000,
      },
      categoryDistribution: {
        categories: [
          { id: 'hardware', name: 'Desktops & Servidores', value: Math.round(totalRev * 0.433), color: '#0284c7', icon: Laptop, percentage: 43.3 },
          { id: 'parts', name: 'Peças & Upgrades (SSDs, RAM)', value: Math.round(totalRev * 0.239), color: '#3b82f6', icon: Cpu, percentage: 23.9 },
          { id: 'power', name: 'Nobreaks & Baterias', value: Math.round(totalRev * 0.14), color: '#10b981', icon: BatteryCharging, percentage: 14.0 },
          { id: 'network', name: 'Redes & Conectividade', value: Math.round(totalRev * 0.106), color: '#f59e0b', icon: Network, percentage: 10.6 },
          { id: 'services', name: 'Serviços & Contratos TI', value: Math.round(totalRev * 0.082), color: '#8b5cf6', icon: Wrench, percentage: 8.2 },
        ],
        total: totalRev,
        leadingCategory: 'Desktops Dell & Servidores',
      },
      topProducts: [
        { code: '00011', name: 'DELL OPTIPLEX 3070 I5 9500 8GB SSD256GB M2 WIN11PRO', category: 'Desktops & PCs', stock: 0, stockMin: 1, unitsSold: 18, revenue: 45000, margin: 45.0, curve: 'A' },
        { code: '00098', name: 'HD WESTERN DIGITAL PURPLE 4TB SATA 3', category: 'Armazenamento / CFTV', stock: 4, stockMin: 2, unitsSold: 12, revenue: 21000, margin: 38.5, curve: 'A' },
        { code: '00034', name: 'BATERIA ESTACIONÁRIA UNIPOWER 12V 45AH', category: 'Nobreaks & Energia', stock: 12, stockMin: 5, unitsSold: 19, revenue: 17100, margin: 32.0, curve: 'A' },
        { code: '00041', name: 'CABO DE REDE PATCH CORD CAT6 GIGABIT 2.5M', category: 'Redes & Conexões', stock: 140, stockMin: 30, unitsSold: 85, revenue: 7650, margin: 62.0, curve: 'B' },
        { code: '00003', name: 'FORMATAÇÃO E INSTALAÇÃO DE PROGRAMAS PADRÃO', category: 'Serviços Técnicos', stock: 999, stockMin: 0, unitsSold: 26, revenue: 6500, margin: 88.0, curve: 'B' },
      ],
      recentSales: [
        { id: '1', code: '00481', date: '2026-08-26', time: '15:42', clientName: 'Supermercado União Ltda', clientDoc: '14.285.910/0001-44', seller: 'Otávio Silveira', status: 'Faturado', amount: 14850 },
        { id: '2', code: '00480', date: '2026-08-26', time: '14:18', clientName: 'Construtora Vale do Sol', clientDoc: '08.192.433/0001-92', seller: 'Mariana Duarte', status: 'Aberto', amount: 8940 },
        { id: '3', code: '00479', date: '2026-08-25', time: '17:05', clientName: 'Dr. Roberto Mendonça (Clínica)', clientDoc: '541.890.231-55', seller: 'Carlos Eduardo', status: 'Faturado', amount: 3450 },
        { id: '4', code: '00478', date: '2026-08-24', time: '11:30', clientName: 'Loteamento Paraíso Empreendimentos', clientDoc: '22.401.889/0001-15', seller: 'Otávio Silveira', status: 'Fechado', amount: 28900 },
        { id: '5', code: '00477', date: '2026-08-23', time: '09:12', clientName: 'Auto Peças Modelo ME', clientDoc: '19.882.100/0001-08', seller: 'Mariana Duarte', status: 'Faturado', amount: 5120 },
      ],
      criticalAlerts: [
        { id: '1', type: 'stock', severity: 'high', title: 'Ruptura de Estoque: Dell Optiplex 3070', description: 'Saldo: 0 un (Estoque Mínimo: 1 un) • 3 pedidos em espera', actionLabel: 'Emitir Pedido de Compra', actionHref: '/produtos' },
        { id: '2', type: 'finance', severity: 'high', title: 'Título Vencido: TGM Comércio e Serviços', description: 'Valor: R$ 763,24 • Vencido em 25/08/2026 (1 dia em atraso)', actionLabel: 'Enviar Cobrança WhatsApp', actionHref: '/contas-receber' },
      ],
      salesTeam: [
        { id: '1', name: 'Otávio Silveira', role: 'Vendedor Sênior / Balcão', initials: 'OS', salesTotal: Math.round(totalRev * 0.52), salesCount: Math.round(totalOrd * 0.54), target: 80000, commission: Math.round(totalRev * 0.52 * 0.03), avatarColor: 'from-[#00e5ff] via-[#38bdf8] to-[#0284c7]' },
        { id: '2', name: 'Mariana Duarte', role: 'Executiva Comercial / B2B', initials: 'MD', salesTotal: Math.round(totalRev * 0.33), salesCount: Math.round(totalOrd * 0.31), target: 55000, commission: Math.round(totalRev * 0.33 * 0.03), avatarColor: 'from-blue-600 to-indigo-500' },
        { id: '3', name: 'Carlos Eduardo', role: 'Consultor de TI / Suporte', initials: 'CE', salesTotal: Math.round(totalRev * 0.15), salesCount: Math.round(totalOrd * 0.15), target: 30000, commission: Math.round(totalRev * 0.15 * 0.03), avatarColor: 'from-emerald-600 to-teal-500' },
      ],
    };
  }

  const effectiveMonthIndex = preset === 'current_month' ? 7 : preset === 'year' ? null : monthIndex;
  const isAll = effectiveMonthIndex === null;
  const multiplier = isAll
    ? 12.0
    : (monthlyMultipliers[effectiveMonthIndex] || 1.0) * (year === 2026 ? 1.0 : year === 2025 ? 0.88 : 1.15);

  const monthNum = isAll ? 8 : effectiveMonthIndex + 1;
  const monthStr = monthNum.toString().padStart(2, '0');
  const daysInMonth = isAll ? 31 : getDaysInMonth(year, effectiveMonthIndex);

  const periodLabel = isAll
    ? `Ano ${year}`
    : `01 - ${daysInMonth} ${MONTH_NAMES_SHORT[effectiveMonthIndex]} ${year}`;

  const periodBadge = isAll
    ? `Ano ${year}`
    : `${MONTH_NAMES_FULL[effectiveMonthIndex]}/${year}`;

  // 1. KPIs
  const baseRevenue = isAll ? 4450000 : Math.round(368000 * multiplier);
  const baseOrders = isAll ? 1580 : Math.round(128 * multiplier);
  const baseReceivable = isAll ? 184000 : Math.round(95000 * (0.9 + (monthNum % 4) * 0.08));
  const basePayable = isAll ? 122000 : Math.round(62000 * (0.85 + (monthNum % 3) * 0.09));

  // 2. Sales Evolution daily points
  const points: DashboardSalesPoint[] = [];

  if (isAll) {
    // 12 months
    for (let m = 0; m < 12; m++) {
      const mRev = Math.round(368000 * monthlyMultipliers[m] * (year === 2026 ? 1.0 : 0.9));
      const mOrd = Math.round(128 * monthlyMultipliers[m]);
      points.push({
        date: MONTH_NAMES_SHORT[m],
        revenue: mRev,
        orders: mOrd,
        target: Math.round(mRev * 1.05),
      });
    }
  } else {
    // Selected month daily sample points
    const dayIndices = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, daysInMonth];
    const uniqueDays = Array.from(new Set(dayIndices)).filter((d) => d <= daysInMonth);

    uniqueDays.forEach((day, idx) => {
      const dayStr = day.toString().padStart(2, '0');
      const dailyFactor = 0.55 + Math.sin(idx * 0.75) * 0.25 + (idx / uniqueDays.length) * 0.6;
      const dailyRev = Math.round((baseRevenue / (daysInMonth * 0.65)) * dailyFactor);
      const dailyOrd = Math.max(2, Math.round(dailyRev / 2450));
      const dailyTarget = Math.round(dailyRev * (idx % 2 === 0 ? 0.95 : 1.1));

      points.push({
        date: `${dayStr}/${monthStr}`,
        revenue: dailyRev,
        orders: dailyOrd,
        target: dailyTarget,
      });
    });
  }

  const totalRev = isAll ? baseRevenue : points.reduce((acc, p) => acc + p.revenue, 0) || baseRevenue;
  const totalOrd = isAll ? baseOrders : points.reduce((acc, p) => acc + p.orders, 0) || baseOrders;
  const avgTicket = Math.round(totalRev / (totalOrd || 1));

  const maxPoint = points.reduce(
    (max, p) => (p.revenue > max.revenue ? p : max),
    points[0] || { date: '31/08', revenue: 48900 },
  );

  // 3. Category Distribution
  const categories: DashboardCategoryItem[] = [
    {
      id: 'hardware',
      name: 'Desktops & Servidores',
      value: Math.round(totalRev * 0.433),
      color: '#0284c7',
      icon: Laptop,
      percentage: 43.3,
    },
    {
      id: 'parts',
      name: 'Peças & Upgrades (SSDs, RAM)',
      value: Math.round(totalRev * 0.239),
      color: '#3b82f6',
      icon: Cpu,
      percentage: 23.9,
    },
    {
      id: 'power',
      name: 'Nobreaks & Baterias',
      value: Math.round(totalRev * 0.14),
      color: '#10b981',
      icon: BatteryCharging,
      percentage: 14.0,
    },
    {
      id: 'network',
      name: 'Redes & Conectividade',
      value: Math.round(totalRev * 0.106),
      color: '#f59e0b',
      icon: Network,
      percentage: 10.6,
    },
    {
      id: 'services',
      name: 'Serviços & Contratos TI',
      value: Math.round(totalRev * 0.082),
      color: '#8b5cf6',
      icon: Wrench,
      percentage: 8.2,
    },
  ];

  // 4. Top Products
  const topProducts: DashboardProductRank[] = [
    {
      code: '00011',
      name: 'DELL OPTIPLEX 3070 I5 9500 8GB SSD256GB M2 WIN11PRO',
      category: 'Desktops & PCs',
      stock: 0,
      stockMin: 1,
      unitsSold: Math.round(38 * multiplier),
      revenue: Math.round(95000 * multiplier),
      margin: 45.0,
      curve: 'A',
    },
    {
      code: '00098',
      name: 'HD WESTERN DIGITAL PURPLE 4TB SATA 3',
      category: 'Armazenamento / CFTV',
      stock: 4,
      stockMin: 2,
      unitsSold: Math.round(26 * multiplier),
      revenue: Math.round(45500 * multiplier),
      margin: 38.5,
      curve: 'A',
    },
    {
      code: '00034',
      name: 'BATERIA ESTACIONÁRIA UNIPOWER 12V 45AH',
      category: 'Nobreaks & Energia',
      stock: 12,
      stockMin: 5,
      unitsSold: Math.round(42 * multiplier),
      revenue: Math.round(37800 * multiplier),
      margin: 32.0,
      curve: 'A',
    },
    {
      code: '00041',
      name: 'CABO DE REDE PATCH CORD CAT6 GIGABIT 2.5M',
      category: 'Redes & Conexões',
      stock: 140,
      stockMin: 30,
      unitsSold: Math.round(180 * multiplier),
      revenue: Math.round(16200 * multiplier),
      margin: 62.0,
      curve: 'B',
    },
    {
      code: '00003',
      name: 'FORMATAÇÃO E INSTALAÇÃO DE PROGRAMAS PADRÃO',
      category: 'Serviços Técnicos',
      stock: 999,
      stockMin: 0,
      unitsSold: Math.round(54 * multiplier),
      revenue: Math.round(13500 * multiplier),
      margin: 88.0,
      curve: 'B',
    },
  ];

  // 5. Recent Sales for the selected period
  const rawSales = [
    {
      id: '1',
      code: '00481',
      day: Math.min(26, daysInMonth),
      time: '15:42',
      clientName: 'Supermercado União Ltda',
      clientDoc: '14.285.910/0001-44',
      seller: 'Otávio Silveira',
      status: 'Faturado' as const,
      amount: 14850,
    },
    {
      id: '2',
      code: '00480',
      day: Math.min(26, daysInMonth),
      time: '14:18',
      clientName: 'Construtora Vale do Sol',
      clientDoc: '08.192.433/0001-92',
      seller: 'Mariana Duarte',
      status: 'Aberto' as const,
      amount: 8940,
    },
    {
      id: '3',
      code: '00479',
      day: Math.min(25, daysInMonth),
      time: '17:05',
      clientName: 'Dr. Roberto Mendonça (Clínica)',
      clientDoc: '541.890.231-55',
      seller: 'Carlos Eduardo',
      status: 'Faturado' as const,
      amount: 3450,
    },
    {
      id: '4',
      code: '00478',
      day: Math.min(24, daysInMonth),
      time: '11:30',
      clientName: 'Loteamento Paraíso Empreendimentos',
      clientDoc: '22.401.889/0001-15',
      seller: 'Otávio Silveira',
      status: 'Fechado' as const,
      amount: 28900,
    },
    {
      id: '5',
      code: '00477',
      day: Math.min(23, daysInMonth),
      time: '09:12',
      clientName: 'Auto Peças Modelo ME',
      clientDoc: '19.882.100/0001-08',
      seller: 'Mariana Duarte',
      status: 'Faturado' as const,
      amount: 5120,
    },
  ];

  const recentSales: DashboardRecentSale[] = rawSales.map((s) => ({
    id: s.id,
    code: s.code,
    date: `${year}-${monthStr}-${s.day.toString().padStart(2, '0')}`,
    time: s.time,
    clientName: s.clientName,
    clientDoc: s.clientDoc,
    seller: s.seller,
    status: s.status,
    amount: Math.round(s.amount * (isAll ? 1.0 : multiplier > 1 ? 1.05 : 0.95)),
  }));

  // 6. Critical Alerts
  const criticalAlerts: DashboardAlertItem[] = [
    {
      id: '1',
      type: 'stock',
      severity: 'high',
      title: 'Ruptura de Estoque: Dell Optiplex 3070',
      description: 'Saldo: 0 un (Estoque Mínimo: 1 un) • 3 pedidos em espera',
      actionLabel: 'Emitir Pedido de Compra',
      actionHref: '/produtos',
    },
    {
      id: '2',
      type: 'finance',
      severity: 'high',
      title: 'Título Vencido: TGM Comércio e Serviços',
      description: `Valor: R$ 763,24 • Vencido em 25/${monthStr}/${year}`,
      actionLabel: 'Enviar Cobrança WhatsApp',
      actionHref: '/contas-receber',
    },
    {
      id: '3',
      type: 'finance',
      severity: 'medium',
      title: `5 Títulos Vencendo no Período (${isAll ? 'R$ 48.900' : 'R$ 5.980'})`,
      description: 'Clientes: Supermercado União, Loteamento Paraíso, etc.',
      actionLabel: 'Ver Títulos do Dia',
      actionHref: '/contas-receber',
    },
    {
      id: '4',
      type: 'fiscal',
      severity: 'medium',
      title: 'NFe #881 Aguardando Transmissão SEFAZ',
      description: 'Lote de notas fiscais prontas para autorização',
      actionLabel: 'Acessar Módulo Fiscal',
      actionHref: '/nfe',
    },
  ];

  // 7. Sales Team
  const salesTeam: DashboardSellerRank[] = [
    {
      id: '1',
      name: 'Otávio Silveira',
      role: 'Vendedor Sênior / Balcão',
      initials: 'OS',
      salesTotal: Math.round(totalRev * 0.52),
      salesCount: Math.round(totalOrd * 0.54),
      target: Math.round(totalRev * 0.48),
      commission: Math.round(totalRev * 0.52 * 0.03),
      avatarColor: 'from-[#00e5ff] via-[#38bdf8] to-[#0284c7]',
    },
    {
      id: '2',
      name: 'Mariana Duarte',
      role: 'Executiva Comercial / B2B',
      initials: 'MD',
      salesTotal: Math.round(totalRev * 0.33),
      salesCount: Math.round(totalOrd * 0.31),
      target: Math.round(totalRev * 0.36),
      commission: Math.round(totalRev * 0.33 * 0.03),
      avatarColor: 'from-blue-600 to-indigo-500',
    },
    {
      id: '3',
      name: 'Carlos Eduardo',
      role: 'Consultor de TI / Suporte',
      initials: 'CE',
      salesTotal: Math.round(totalRev * 0.15),
      salesCount: Math.round(totalOrd * 0.15),
      target: Math.round(totalRev * 0.19),
      commission: Math.round(totalRev * 0.15 * 0.03),
      avatarColor: 'from-emerald-600 to-teal-500',
    },
  ];

  return {
    periodLabel,
    periodBadge,
    kpis: {
      revenue: {
        value: totalRev,
        trend: isAll ? 24.5 : 12.0 + (monthNum % 7) * 1.8,
        target: Math.round(totalRev * 1.08),
        sparkline: [22, 28, 35, 30, 48, 52, 65, 78, 88],
      },
      orders: {
        value: totalOrd,
        trend: isAll ? 18.2 : 8.5 + (monthNum % 5) * 1.4,
        avgTicket,
        sparkline: [14, 18, 22, 19, 28, 32, 38, 42],
      },
      receivable: {
        value: baseReceivable,
        trend: 8.5,
        next7Days: Math.round(baseReceivable * 0.22),
        sparkline: [45, 42, 50, 58, 62, 68, 75],
      },
      payable: {
        value: basePayable,
        trend: 4.2,
        next7Days: Math.round(basePayable * 0.27),
        sparkline: [35, 40, 48, 52, 45, 42, 38],
      },
    },
    salesEvolution: {
      points,
      totalRevenue: totalRev,
      totalOrders: totalOrd,
      avgTicket,
      topDayRevenue: maxPoint.revenue,
      topDayDate: maxPoint.date,
      targetProjection: Math.round(totalRev * 1.09),
    },
    categoryDistribution: {
      categories,
      total: totalRev,
      leadingCategory: 'Desktops Dell & Servidores',
    },
    topProducts,
    recentSales,
    criticalAlerts,
    salesTeam,
  };
}

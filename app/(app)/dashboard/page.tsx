'use client';

import * as React from 'react';
import {
  DollarSign,
  ShoppingCart,
  ArrowDownCircle,
  ArrowUpCircle,
  TrendingUp,
} from 'lucide-react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { KpiCard } from '@/components/dashboard/kpi-card';
import { SalesRevenueChart } from '@/components/dashboard/sales-revenue-chart';
import { CategoryDistributionChart } from '@/components/dashboard/category-distribution-chart';
import { FinancialFlowChart } from '@/components/dashboard/financial-flow-chart';
import { TopProductsCard } from '@/components/dashboard/top-products-card';
import { RecentSalesTable } from '@/components/dashboard/recent-sales-table';
import { SalesTeamCard } from '@/components/dashboard/sales-team-card';
import { brl } from '@/lib/utils/format';
import {
  getDashboardDataAction,
  DashboardPreset,
  DashboardDataResult,
} from '@/app/actions/dashboard';
import { usePermissions } from '@/components/providers/permissions-provider';
import { OperationalDashboard } from '@/components/dashboard/operational-dashboard';

export default function DashboardPage() {
  const { canAccessExecutiveDashboard, isLoading: isPermissionsLoading } = usePermissions();

  const now = new Date();
  const [selectedYear, setSelectedYear] = React.useState<number>(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = React.useState<number | null>(now.getMonth());
  const [selectedPreset, setSelectedPreset] = React.useState<DashboardPreset>('current_month');
  const [dashboardData, setDashboardData] = React.useState<DashboardDataResult | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const fetchDashboardData = React.useCallback(async (isManualRefresh = false) => {
    if (!canAccessExecutiveDashboard) return;

    if (isManualRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const data = await getDashboardDataAction({
        preset: selectedPreset,
        year: selectedYear,
        month: selectedMonth,
      });
      setDashboardData(data);
    } catch (error) {
      console.error('Erro ao buscar dados do dashboard:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [selectedPreset, selectedYear, selectedMonth, canAccessExecutiveDashboard]);

  React.useEffect(() => {
    if (!isPermissionsLoading && canAccessExecutiveDashboard) {
      fetchDashboardData();
    }
  }, [fetchDashboardData, isPermissionsLoading, canAccessExecutiveDashboard]);

  const handleSelectPreset = (preset: DashboardPreset) => {
    setSelectedPreset(preset);
    const currentDate = new Date();
    if (preset === 'today' || preset === '7d' || preset === 'current_month') {
      setSelectedYear(currentDate.getFullYear());
      setSelectedMonth(preset === 'current_month' ? currentDate.getMonth() : null);
    } else if (preset === 'year') {
      setSelectedYear(currentDate.getFullYear());
      setSelectedMonth(null);
    }
  };

  const handleSelectMonth = (year: number, month: number | null) => {
    setSelectedYear(year);
    setSelectedMonth(month);
    const currentDate = new Date();
    if (month === null) {
      setSelectedPreset('year');
    } else if (month === currentDate.getMonth() && year === currentDate.getFullYear()) {
      setSelectedPreset('current_month');
    } else {
      setSelectedPreset(null);
    }
  };

  if (!isPermissionsLoading && !canAccessExecutiveDashboard) {
    return <OperationalDashboard />;
  }

  const kpis = dashboardData?.kpis;

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300">
      {/* 1. Header with Controls & Actions */}
      <DashboardHeader
        preset={selectedPreset}
        year={selectedYear}
        month={selectedMonth}
        onSelectPreset={handleSelectPreset}
        onSelectMonth={handleSelectMonth}
        onRefresh={() => fetchDashboardData(true)}
        isRefreshing={isRefreshing || isLoading}
      />

      {/* 2. KPI Cards Grid (4 Core Business Metrics) */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Faturamento Bruto */}
        <KpiCard
          title="Faturamento Bruto"
          value={brl(kpis?.revenue.value ?? 0, false)}
          icon={DollarSign}
          variant="accent"
          trend={{
            value: Math.abs(kpis?.revenue.trend ?? 0),
            direction: (kpis?.revenue.trend ?? 0) >= 0 ? 'up' : 'down',
            label: 'vs período anterior',
          }}
          sparkline={kpis?.revenue.sparkline}
        />

        {/* Total de Vendas */}
        <KpiCard
          title="Total de Vendas"
          value={(kpis?.orders.value ?? 0).toLocaleString('pt-BR')}
          suffix="vendas"
          icon={ShoppingCart}
          variant="info"
          trend={{
            value: Math.abs(kpis?.orders.trend ?? 0),
            direction: (kpis?.orders.trend ?? 0) >= 0 ? 'up' : 'down',
            label: `Ticket méd: ${brl(kpis?.orders.avgTicket ?? 0, false)}`,
          }}
          sparkline={kpis?.orders.sparkline}
        />

        {/* Contas a Receber */}
        <KpiCard
          title="Contas a Receber"
          value={brl(kpis?.receivable.value ?? 0, false)}
          icon={ArrowDownCircle}
          variant="success"
          trend={{
            value: 0,
            direction: 'neutral',
            label: `${brl(kpis?.receivable.next7Days ?? 0, false)} próx 7 dias`,
          }}
          sparkline={kpis?.receivable.sparkline}
        />

        {/* Contas a Pagar */}
        <KpiCard
          title="Contas a Pagar"
          value={brl(kpis?.payable.value ?? 0, false)}
          icon={ArrowUpCircle}
          variant="warning"
          trend={{
            value: 0,
            direction: 'neutral',
            label: `${brl(kpis?.payable.next7Days ?? 0, false)} próx 7 dias`,
          }}
          sparkline={kpis?.payable.sparkline}
        />
      </div>

      {/* 3. Main Analytics Section: Sales Evolution (60%) + Donut Breakdown (40%) */}
      <div className="grid grid-cols-1 gap-4 sm:gap-4.5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <SalesRevenueChart
            periodBadge={dashboardData?.periodBadge}
            dataPoints={dashboardData?.salesEvolution.points}
            totalRevenue={dashboardData?.salesEvolution.totalRevenue}
            totalOrders={dashboardData?.salesEvolution.totalOrders}
            avgTicket={dashboardData?.salesEvolution.avgTicket}
            topDayRevenue={dashboardData?.salesEvolution.topDayRevenue}
            topDayDate={dashboardData?.salesEvolution.topDayDate}
            dailyAvgRevenue={dashboardData?.salesEvolution.dailyAvgRevenue}
          />
        </div>
        <div className="lg:col-span-2">
          <CategoryDistributionChart
            categories={dashboardData?.categoryDistribution.categories}
            total={dashboardData?.categoryDistribution.total}
            leadingCategory={dashboardData?.categoryDistribution.leadingCategory}
          />
        </div>
      </div>

      {/* 4. Financial & Product Performance: Weekly Flow + Top Products & ABC */}
      <div className="grid grid-cols-1 gap-4 sm:gap-4.5 lg:grid-cols-2">
        <FinancialFlowChart
          flowData={dashboardData?.financialFlow.points}
          totalInflow={dashboardData?.financialFlow.totalInflow}
          totalOutflow={dashboardData?.financialFlow.totalOutflow}
          netBalance={dashboardData?.financialFlow.netBalance}
          year={selectedYear}
        />
        <TopProductsCard
          products={dashboardData?.topProducts}
          periodBadge={dashboardData?.periodBadge}
          totalRegisteredProducts={dashboardData?.totalRegisteredProducts}
        />
      </div>

      {/* 5. Operational Core: Recent Sales Table + Sales Team */}
      <div className="grid grid-cols-1 gap-4 sm:gap-4.5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentSalesTable
            sales={dashboardData?.recentSales}
            periodBadge={dashboardData?.periodBadge}
          />
        </div>
        <div className="lg:col-span-1">
          <SalesTeamCard
            sellers={dashboardData?.salesTeam}
            periodBadge={dashboardData?.periodBadge}
          />
        </div>
      </div>
    </div>
  );
}


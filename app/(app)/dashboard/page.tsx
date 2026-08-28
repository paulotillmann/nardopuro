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
import { CriticalAlertsCard } from '@/components/dashboard/critical-alerts-card';
import { SalesTeamCard } from '@/components/dashboard/sales-team-card';
import { brl } from '@/lib/utils/format';

import { getDashboardDataForPeriod, DashboardPreset } from '@/lib/dashboard-mock-data';

export default function DashboardPage() {
  const [selectedYear, setSelectedYear] = React.useState<number>(2026);
  const [selectedMonth, setSelectedMonth] = React.useState<number | null>(7); // Default to August (0-indexed: 7 = Ago)
  const [selectedPreset, setSelectedPreset] = React.useState<DashboardPreset>('current_month');

  const dashboardData = React.useMemo(() => {
    return getDashboardDataForPeriod(selectedYear, selectedMonth, selectedPreset);
  }, [selectedYear, selectedMonth, selectedPreset]);

  const handleSelectPreset = (preset: DashboardPreset) => {
    setSelectedPreset(preset);
    if (preset === 'current_month') {
      setSelectedYear(2026);
      setSelectedMonth(7);
    } else if (preset === 'year') {
      setSelectedYear(2026);
      setSelectedMonth(null);
    }
  };

  const handleSelectMonth = (year: number, month: number | null) => {
    setSelectedYear(year);
    setSelectedMonth(month);
    if (month === null) {
      setSelectedPreset('year');
    } else if (month === 7 && year === 2026) {
      setSelectedPreset('current_month');
    } else {
      setSelectedPreset(null);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300">
      
      {/* 1. Header with Controls & Actions */}
      <DashboardHeader
        preset={selectedPreset}
        year={selectedYear}
        month={selectedMonth}
        onSelectPreset={handleSelectPreset}
        onSelectMonth={handleSelectMonth}
      />

      {/* 2. KPI Cards Grid (4 Core Business Metrics) */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Faturamento Bruto */}
        <KpiCard
          title="Faturamento Bruto"
          value={brl(dashboardData.kpis.revenue.value, false)}
          icon={DollarSign}
          variant="accent"
          trend={{
            value: dashboardData.kpis.revenue.trend,
            direction: 'up',
            label: 'vs período anterior',
          }}
          sparkline={dashboardData.kpis.revenue.sparkline}
          progress={{
            current: dashboardData.kpis.revenue.value,
            target: dashboardData.kpis.revenue.target,
            label: 'Meta do período',
          }}
        />

        {/* Total de Vendas */}
        <KpiCard
          title="Total de Vendas"
          value={dashboardData.kpis.orders.value.toLocaleString('pt-BR')}
          suffix="vendas"
          icon={ShoppingCart}
          variant="info"
          trend={{
            value: dashboardData.kpis.orders.trend,
            direction: 'up',
            label: `Ticket méd: ${brl(dashboardData.kpis.orders.avgTicket, false)}`,
          }}
          sparkline={dashboardData.kpis.orders.sparkline}
        />

        {/* Contas a Receber */}
        <KpiCard
          title="Contas a Receber"
          value={brl(dashboardData.kpis.receivable.value, false)}
          icon={ArrowDownCircle}
          variant="success"
          trend={{
            value: dashboardData.kpis.receivable.trend,
            direction: 'up',
            label: `${brl(dashboardData.kpis.receivable.next7Days, false)} próx 7 dias`,
          }}
          sparkline={dashboardData.kpis.receivable.sparkline}
        />

        {/* Contas a Pagar */}
        <KpiCard
          title="Contas a Pagar"
          value={brl(dashboardData.kpis.payable.value, false)}
          icon={ArrowUpCircle}
          variant="warning"
          trend={{
            value: dashboardData.kpis.payable.trend,
            direction: 'down',
            label: `${brl(dashboardData.kpis.payable.next7Days, false)} próx 7 dias`,
          }}
          sparkline={dashboardData.kpis.payable.sparkline}
        />
      </div>

      {/* 3. Main Analytics Section: Sales Evolution (60%) + Donut Breakdown (40%) */}
      <div className="grid grid-cols-1 gap-4 sm:gap-4.5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <SalesRevenueChart
            periodBadge={dashboardData.periodBadge}
            dataPoints={dashboardData.salesEvolution.points}
            totalRevenue={dashboardData.salesEvolution.totalRevenue}
            totalOrders={dashboardData.salesEvolution.totalOrders}
            avgTicket={dashboardData.salesEvolution.avgTicket}
            topDayRevenue={dashboardData.salesEvolution.topDayRevenue}
            topDayDate={dashboardData.salesEvolution.topDayDate}
            targetProjection={dashboardData.salesEvolution.targetProjection}
          />
        </div>
        <div className="lg:col-span-2">
          <CategoryDistributionChart
            categories={dashboardData.categoryDistribution.categories}
            total={dashboardData.categoryDistribution.total}
          />
        </div>
      </div>

      {/* 4. Financial & Product Performance: Weekly Flow + Top Products & ABC */}
      <div className="grid grid-cols-1 gap-4 sm:gap-4.5 lg:grid-cols-2">
        <FinancialFlowChart />
        <TopProductsCard
          products={dashboardData.topProducts}
          periodBadge={dashboardData.periodBadge}
        />
      </div>

      {/* 5. Operational Core: Recent Sales Table + (Critical Alerts & Sales Team) */}
      <div className="grid grid-cols-1 gap-4 sm:gap-4.5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentSalesTable
            sales={dashboardData.recentSales}
            periodBadge={dashboardData.periodBadge}
          />
        </div>
        <div className="lg:col-span-1 space-y-4">
          <CriticalAlertsCard alerts={dashboardData.criticalAlerts} />
          <SalesTeamCard
            sellers={dashboardData.salesTeam}
            periodBadge={dashboardData.periodBadge}
          />
        </div>
      </div>

    </div>
  );
}

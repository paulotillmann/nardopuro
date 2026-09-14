'use client';

import * as React from 'react';
import {
  TrendingUp,
  Calendar,
  DollarSign,
  ShoppingCart,
  Sparkles,
  Info,
} from 'lucide-react';
import { brl } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

import { DashboardSalesPoint } from '@/app/actions/dashboard';

export interface SalesRevenueChartProps {
  periodBadge?: string;
  dataPoints?: DashboardSalesPoint[];
  totalRevenue?: number;
  totalOrders?: number;
  avgTicket?: number;
  topDayRevenue?: number;
  topDayDate?: string;
  dailyAvgRevenue?: number;
}

export function SalesRevenueChart({
  periodBadge = 'Período Atual',
  dataPoints = [],
  totalRevenue: propTotalRevenue = 0,
  totalOrders: propTotalOrders = 0,
  avgTicket: propAvgTicket = 0,
  topDayRevenue: propTopDayRevenue = 0,
  topDayDate: propTopDayDate = '-',
  dailyAvgRevenue: propDailyAvgRevenue = 0,
}: SalesRevenueChartProps) {
  const [metric, setMetric] = React.useState<'revenue' | 'orders'>('revenue');
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);

  const activeData = React.useMemo(() => {
    if (!dataPoints) return [];
    return dataPoints.filter((d) => d.revenue > 0 || d.orders > 0);
  }, [dataPoints]);

  const hasData = activeData.length > 0;
  const values = hasData ? activeData.map((d) => (metric === 'revenue' ? d.revenue : d.orders)) : [0];
  const maxVal = Math.max(...values, 10) * 1.04;
  const minVal = 0;
  const range = maxVal - minVal || 1;

  const width = 800;
  const height = 290;
  const paddingX = 40;
  const paddingTop = 18;
  const paddingBottom = 28;
  const chartHeight = height - paddingTop - paddingBottom;

  const points = activeData.map((d, i) => {
    const val = metric === 'revenue' ? d.revenue : d.orders;
    const x =
      activeData.length === 1
        ? width / 2
        : paddingX + (i / (activeData.length - 1)) * (width - paddingX * 2);
    const y = paddingTop + (1 - (val - minVal) / range) * chartHeight;
    return { x, y, data: d };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPoints = hasData
    ? activeData.length === 1
      ? `${points[0].x - 60},${height - paddingBottom} ${points[0].x},${points[0].y} ${points[0].x + 60},${height - paddingBottom}`
      : `${points[0].x},${height - paddingBottom} ${polylinePoints} ${points[points.length - 1].x},${height - paddingBottom}`
    : '';

  const totalRevenue = propTotalRevenue ?? activeData.reduce((acc, d) => acc + d.revenue, 0);
  const totalOrders = propTotalOrders ?? activeData.reduce((acc, d) => acc + d.orders, 0);
  const avgTicket = propAvgTicket ?? Math.round(totalRevenue / Math.max(totalOrders, 1));
  const topDayRevenue = propTopDayRevenue ?? Math.max(...activeData.map((d) => d.revenue), 0);
  const topDayDate = propTopDayDate;
  const dailyAvgRevenue = propDailyAvgRevenue ?? Math.round(totalRevenue / Math.max(activeData.length, 1));

  return (
    <div className="flex flex-col justify-between rounded-xl border border-border bg-surface p-5 sm:p-6 shadow-xs h-full">
      {/* Header with Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/50">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-sans text-base sm:text-lg font-bold text-fg-primary">
              Evolução de Vendas
            </h2>
            <span className="rounded-full bg-brand-gold-50 text-brand-gold-800 border border-brand-gold-300 dark:bg-brand-gold-900/40 dark:text-brand-gold-200 dark:border-brand-gold-700 px-2.5 py-0.5 text-xs font-semibold">
              {periodBadge}
            </span>
          </div>
          <p className="text-xs text-fg-muted mt-0.5">
            Acompanhamento de faturamento e volume de pedidos no período selecionado
          </p>
        </div>

        {/* Metric Selector */}
        <div className="flex items-center rounded-lg bg-brand-100 p-1 border border-border self-start sm:self-auto">
          <button
            onClick={() => setMetric('revenue')}
            className={cn(
              'flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-all cursor-pointer',
              metric === 'revenue'
                ? 'bg-surface text-brand-gold-800 dark:text-brand-gold-200 shadow-xs font-bold border border-border-strong/60'
                : 'text-fg-muted hover:text-fg-primary',
            )}
          >
            <DollarSign size={13} />
            <span>Faturamento (R$)</span>
          </button>
          <button
            onClick={() => setMetric('orders')}
            className={cn(
              'flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-all cursor-pointer',
              metric === 'orders'
                ? 'bg-surface text-brand-gold-800 dark:text-brand-gold-200 shadow-xs font-bold border border-border-strong/60'
                : 'text-fg-muted hover:text-fg-primary',
            )}
          >
            <ShoppingCart size={13} />
            <span>Pedidos (Qtd)</span>
          </button>
        </div>
      </div>

      {/* SVG Interactive Chart */}
      <div className="relative mt-4 sm:mt-5 w-full flex-1 flex flex-col justify-end min-h-[220px] overflow-hidden">
        {!hasData ? (
          <div className="flex flex-col items-center justify-center h-64 text-center p-6 text-fg-muted">
            <div className="rounded-full bg-brand-100 p-3 mb-2 text-fg-muted/60">
              <ShoppingCart size={24} />
            </div>
            <p className="text-sm font-semibold text-fg-primary">Nenhuma venda registrada no período</p>
            <p className="text-xs text-fg-muted mt-1">Altere os filtros acima para visualizar outros períodos</p>
          </div>
        ) : (
          <>
            {/* Tooltip Overlay */}
            {hoveredIndex !== null && points[hoveredIndex] && (
              <div
                className="pointer-events-none absolute z-20 rounded-lg border border-brand-gold-300 dark:border-brand-gold-700 bg-surface/98 px-3 py-2 text-xs shadow-md backdrop-blur-sm transition-all"
                style={{
                  left: `${Math.min(Math.max((points[hoveredIndex].x / width) * 100 - 8, 2), 78)}%`,
                  top: `${Math.max(points[hoveredIndex].y - 70, 0)}px`,
                }}
              >
                <p className="font-semibold text-fg-muted text-[11px]">
                  Data: {points[hoveredIndex].data.date}
                </p>
                <p className="font-bold text-brand-primary text-sm mt-0.5 tabular-nums">
                  {metric === 'revenue'
                    ? brl(points[hoveredIndex].data.revenue, false)
                    : `${points[hoveredIndex].data.orders} pedidos emitidos`}
                </p>
                <p className="text-[10px] text-fg-muted font-medium mt-0.5">
                  {metric === 'revenue'
                    ? `${points[hoveredIndex].data.orders} pedidos no dia`
                    : brl(points[hoveredIndex].data.revenue, false)}
                </p>
              </div>
            )}

            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-72 sm:h-80 lg:h-[330px] overflow-visible"
            >
              <defs>
                <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#C7A05D" stopOpacity="0.32" />
                  <stop offset="60%" stopColor="#EAC881" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#C7A05D" stopOpacity="0.00" />
                </linearGradient>
                <linearGradient id="salesLineGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#A3814C" />
                  <stop offset="50%" stopColor="#C7A05D" />
                  <stop offset="100%" stopColor="#EAC881" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid lines */}
              {[0.25, 0.5, 0.75, 1.0].map((ratio, idx) => {
                const y = paddingTop + (1 - ratio) * chartHeight;
                return (
                  <g key={idx}>
                    <line
                      x1={16}
                      y1={y}
                      x2={width - 16}
                      y2={y}
                      stroke="currentColor"
                      strokeOpacity="0.08"
                      strokeDasharray="4 4"
                    />
                  </g>
                );
              })}

              {/* Area Fill */}
              {areaPoints && <polygon points={areaPoints} fill="url(#salesGradient)" />}

              {/* Main Trend Line */}
              {activeData.length > 1 && (
                <polyline
                  fill="none"
                  stroke="url(#salesLineGradient)"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylinePoints}
                />
              )}

              {/* Interactive Points */}
              {points.map((p, idx) => {
                const isHovered = hoveredIndex === idx;
                return (
                  <g
                    key={idx}
                    className="cursor-pointer transition-all"
                    onMouseEnter={() => setHoveredIndex(idx)}
                    onMouseLeave={() => setHoveredIndex(null)}
                  >
                    {/* Invisible hit box for easier hovering */}
                    <circle cx={p.x} cy={p.y} r="22" fill="transparent" />

                    {/* Outer glow on single or hovered */}
                    {(isHovered || activeData.length === 1) && (
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="12"
                        className="fill-brand-gold-300/40 animate-pulse"
                      />
                    )}

                    {/* Visible node */}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isHovered ? '6' : '4.5'}
                      className={cn(
                        'transition-all duration-150',
                        isHovered
                          ? 'fill-brand-primary stroke-surface stroke-2 drop-shadow-sm'
                          : 'fill-surface stroke-brand-primary stroke-2',
                      )}
                    />
                  </g>
                );
              })}

              {/* X Axis Labels */}
              {points.map((p, idx) => (
                <text
                  key={idx}
                  x={p.x}
                  y={height - 6}
                  textAnchor="middle"
                  className={cn(
                    'text-[11px] font-medium select-none transition-colors',
                    hoveredIndex === idx ? 'fill-accent-9 font-bold' : 'fill-fg-muted',
                  )}
                >
                  {p.data.date}
                </text>
              ))}
            </svg>
          </>
        )}
      </div>

      {/* Chart Footer Stats */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-border/50">
        <div>
          <p className="text-[11px] text-fg-muted font-medium">Total Período</p>
          <p className="text-tgph-3 font-bold text-fg-primary mt-0.5">
            {brl(totalRevenue, false)}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-fg-muted font-medium">Ticket Médio</p>
          <p className="text-tgph-3 font-bold text-fg-primary mt-0.5">
            {brl(avgTicket, false)}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-fg-muted font-medium">Maior Dia de Vendas</p>
          <p className="text-tgph-3 font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
            {brl(topDayRevenue, false)}{' '}
            {topDayRevenue > 0 && <span className="text-[10px] text-fg-muted font-normal">({topDayDate})</span>}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-fg-muted font-medium">Total de Pedidos</p>
          <p className="text-tgph-3 font-bold text-accent-9 mt-0.5">
            {totalOrders} <span className="text-xs text-fg-muted font-normal">({brl(dailyAvgRevenue, false)}/dia)</span>
          </p>
        </div>
      </div>
    </div>
  );
}



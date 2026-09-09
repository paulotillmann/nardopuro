'use client';

import * as React from 'react';
import { ArrowDownCircle, ArrowUpCircle, Wallet, TrendingUp } from 'lucide-react';
import { brl } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

import { DashboardFlowItem } from '@/app/actions/dashboard';

const DEFAULT_FLOW_DATA: DashboardFlowItem[] = [
  { period: 'Jan/26', inflow: 305000, outflow: 198000 },
  { period: 'Fev/26', inflow: 290000, outflow: 185000 },
  { period: 'Mar/26', inflow: 340000, outflow: 215000 },
  { period: 'Abr/26', inflow: 365000, outflow: 230000 },
  { period: 'Mai/26', inflow: 388000, outflow: 242000 },
  { period: 'Jun/26', inflow: 395000, outflow: 251000 },
  { period: 'Jul/26', inflow: 402000, outflow: 248000 },
  { period: 'Ago/26', inflow: 412455, outflow: 258900 },
];

export interface FinancialFlowChartProps {
  flowData?: DashboardFlowItem[];
  totalInflow?: number;
  totalOutflow?: number;
  netBalance?: number;
}

export function FinancialFlowChart({
  flowData = DEFAULT_FLOW_DATA,
  totalInflow: propTotalInflow,
  totalOutflow: propTotalOutflow,
  netBalance: propNetBalance,
}: FinancialFlowChartProps) {
  const activeFlowData = flowData && flowData.length > 0 ? flowData : DEFAULT_FLOW_DATA;

  const totalInflow = propTotalInflow ?? activeFlowData.reduce((acc, d) => acc + d.inflow, 0);
  const totalOutflow = propTotalOutflow ?? activeFlowData.reduce((acc, d) => acc + d.outflow, 0);
  const netBalance = propNetBalance ?? totalInflow - totalOutflow;

  const maxVal = Math.max(...activeFlowData.map((d) => Math.max(d.inflow, d.outflow)), 1000) * 1.12;
  const isSuperavit = netBalance >= 0;

  return (
    <div className="flex flex-col justify-between rounded-5 border border-border/80 bg-surface p-5 sm:p-6 shadow-1 h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-border/50">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-tgph-4 font-bold text-fg-primary">
              Fluxo Financeiro Mensal
            </h2>
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-[11px] font-bold',
                isSuperavit
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
              )}
            >
              {isSuperavit ? 'Superavitário' : 'Déficit no Período'}
            </span>
          </div>
          <p className="text-tgph-1 text-fg-muted mt-0.5">
            Entradas (Contas a Receber) vs Saídas (Contas a Pagar)
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
            <span>Entradas</span>
          </div>
          <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
            <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" />
            <span>Saídas</span>
          </div>
        </div>
      </div>

      {/* Bar Chart Visualization */}
      <div
        className="my-6 grid gap-1.5 sm:gap-2.5 items-end h-52 pt-4"
        style={{
          gridTemplateColumns: `repeat(${activeFlowData.length}, minmax(0, 1fr))`,
        }}
      >
        {activeFlowData.map((item, idx) => {
          const inPercent = Math.max((item.inflow / maxVal) * 100, item.inflow > 0 ? 4 : 0);
          const outPercent = Math.max((item.outflow / maxVal) * 100, item.outflow > 0 ? 4 : 0);
          const monthBalance = item.inflow - item.outflow;

          return (
            <div key={idx} className="group flex flex-col items-center h-full justify-end">
              {/* Tooltip on group hover */}
              <div className="opacity-0 group-hover:opacity-100 transition-opacity mb-2 text-center text-[10px] font-bold text-fg-muted whitespace-nowrap">
                Saldo: {monthBalance >= 0 ? `+${brl(monthBalance, false)}` : `-${brl(Math.abs(monthBalance), false)}`}
              </div>

              {/* Bars side-by-side */}
              <div className="flex items-end gap-1 sm:gap-1.5 w-full max-w-[38px] sm:max-w-[44px] h-38">
                {/* Inflow Bar */}
                <div
                  className="flex-1 rounded-t-2 bg-emerald-500/90 transition-all duration-300 group-hover:brightness-110 group-hover:scale-y-[1.02] origin-bottom shadow-xs relative cursor-pointer"
                  style={{ height: `${inPercent}%` }}
                  title={`Entradas: ${brl(item.inflow, false)}`}
                />
                {/* Outflow Bar */}
                <div
                  className="flex-1 rounded-t-2 bg-rose-500/80 transition-all duration-300 group-hover:brightness-110 group-hover:scale-y-[1.02] origin-bottom shadow-xs cursor-pointer"
                  style={{ height: `${outPercent}%` }}
                  title={`Saídas: ${brl(item.outflow, false)}`}
                />
              </div>

              {/* X Label */}
              <span className="mt-2 text-[10px] sm:text-[11px] font-semibold text-fg-muted group-hover:text-fg-primary whitespace-nowrap">
                {item.period}
              </span>
            </div>
          );
        })}
      </div>

      {/* Financial Summary Footer */}
      <div className="grid grid-cols-3 gap-3 pt-4 border-t border-border/50">
        <div className="rounded-3 bg-emerald-500/5 p-2.5 border border-emerald-500/15">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            <ArrowDownCircle size={13} />
            <span>Total Recebido</span>
          </div>
          <p className="text-tgph-2 sm:text-tgph-3 font-bold text-fg-primary mt-1 tabular-nums">
            {brl(totalInflow, false)}
          </p>
        </div>

        <div className="rounded-3 bg-rose-500/5 p-2.5 border border-rose-500/15">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400">
            <ArrowUpCircle size={13} />
            <span>Total Pago</span>
          </div>
          <p className="text-tgph-2 sm:text-tgph-3 font-bold text-fg-primary mt-1 tabular-nums">
            {brl(totalOutflow, false)}
          </p>
        </div>

        <div className="rounded-3 bg-accent-9/5 p-2.5 border border-accent-9/15">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-accent-9">
            <Wallet size={13} />
            <span>Saldo Líquido</span>
          </div>
          <p
            className={cn(
              'text-tgph-2 sm:text-tgph-3 font-bold mt-1 tabular-nums',
              isSuperavit ? 'text-accent-9' : 'text-rose-600 dark:text-rose-400',
            )}
          >
            {isSuperavit ? `+${brl(netBalance, false)}` : `-${brl(Math.abs(netBalance), false)}`}
          </p>
        </div>
      </div>
    </div>
  );
}


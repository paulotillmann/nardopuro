'use client';

import * as React from 'react';
import { ArrowDownCircle, ArrowUpCircle, Wallet, Layers, CheckCircle2 } from 'lucide-react';
import { brl } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import { DashboardFlowItem } from '@/app/actions/dashboard';

export interface FinancialFlowChartProps {
  flowData?: DashboardFlowItem[];
  totalInflow?: number;
  totalOutflow?: number;
  netBalance?: number;
  year?: number;
}

type FlowViewMode = 'consolidated' | 'realized';

function computeNiceMax(rawMax: number): number {
  if (rawMax <= 0) return 1000;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawMax)));
  const normalized = rawMax / magnitude;
  let niceNormalized = 1;
  if (normalized <= 1) niceNormalized = 1;
  else if (normalized <= 1.5) niceNormalized = 1.6;
  else if (normalized <= 2) niceNormalized = 2;
  else if (normalized <= 3) niceNormalized = 3.2;
  else if (normalized <= 4) niceNormalized = 4;
  else if (normalized <= 5) niceNormalized = 5;
  else if (normalized <= 6) niceNormalized = 6;
  else if (normalized <= 8) niceNormalized = 8;
  else niceNormalized = 10;
  return niceNormalized * magnitude;
}

function formatAxisTick(value: number): string {
  if (value === 0) return 'R$ 0';
  if (value >= 1000000) {
    const m = value / 1000000;
    return `R$ ${Number.isInteger(m) ? m : m.toFixed(1).replace('.', ',')}M`;
  }
  if (value >= 1000) {
    const k = value / 1000;
    return `R$ ${Number.isInteger(k) ? k : k.toFixed(1).replace('.', ',')}k`;
  }
  return `R$ ${Math.round(value)}`;
}

function formatSignedBRL(value: number): string {
  const absFormatted = brl(Math.abs(value));
  return value >= 0 ? `+${absFormatted}` : `-${absFormatted}`;
}

export function FinancialFlowChart({
  flowData = [],
  totalInflow: propTotalInflow,
  totalOutflow: propTotalOutflow,
  netBalance: propNetBalance,
  year,
}: FinancialFlowChartProps) {
  const [viewMode, setViewMode] = React.useState<FlowViewMode>('consolidated');
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);

  const activeFlowData = React.useMemo(() => flowData || [], [flowData]);

  const normalizedPoints = React.useMemo(
    () =>
      activeFlowData.map((d) => {
        const inflowRealized = d.inflowRealized ?? d.inflow;
        const inflowPending = d.inflowPending ?? 0;
        const outflowRealized = d.outflowRealized ?? d.outflow;
        const outflowPending = d.outflowPending ?? 0;
        return {
          period: d.period,
          inflowTotal: d.inflow,
          inflowRealized,
          inflowPending,
          outflowTotal: d.outflow,
          outflowRealized,
          outflowPending,
        };
      }),
    [activeFlowData],
  );

  const totals = React.useMemo(() => {
    if (normalizedPoints.length === 0) {
      const inflowAll = propTotalInflow ?? 0;
      const outflowAll = propTotalOutflow ?? 0;
      return {
        inflowAll,
        outflowAll,
        netAll: propNetBalance ?? inflowAll - outflowAll,
        inflowRealized: inflowAll,
        inflowPending: 0,
        outflowRealized: outflowAll,
        outflowPending: 0,
        netRealized: inflowAll - outflowAll,
      };
    }

    const inflowAll = normalizedPoints.reduce((acc, p) => acc + p.inflowTotal, 0);
    const outflowAll = normalizedPoints.reduce((acc, p) => acc + p.outflowTotal, 0);
    const inflowRealized = normalizedPoints.reduce((acc, p) => acc + p.inflowRealized, 0);
    const inflowPending = normalizedPoints.reduce((acc, p) => acc + p.inflowPending, 0);
    const outflowRealized = normalizedPoints.reduce((acc, p) => acc + p.outflowRealized, 0);
    const outflowPending = normalizedPoints.reduce((acc, p) => acc + p.outflowPending, 0);

    return {
      inflowAll,
      outflowAll,
      netAll: inflowAll - outflowAll,
      inflowRealized,
      inflowPending,
      outflowRealized,
      outflowPending,
      netRealized: inflowRealized - outflowRealized,
    };
  }, [normalizedPoints, propTotalInflow, propTotalOutflow, propNetBalance]);

  const displayInflow = viewMode === 'consolidated' ? totals.inflowAll : totals.inflowRealized;
  const displayOutflow = viewMode === 'consolidated' ? totals.outflowAll : totals.outflowRealized;
  const displayNet = viewMode === 'consolidated' ? totals.netAll : totals.netRealized;

  const hasMovements = displayInflow > 0 || displayOutflow > 0;
  const isSuperavit = displayNet >= 0;

  const rawMax = Math.max(
    ...normalizedPoints.map((d) =>
      viewMode === 'consolidated'
        ? Math.max(d.inflowTotal, d.outflowTotal)
        : Math.max(d.inflowRealized, d.outflowRealized),
    ),
    0,
  );
  const maxVal = computeNiceMax(rawMax * 1.08);
  const yTicks = [1, 0.75, 0.5, 0.25, 0];

  const activePoint = activeIndex !== null ? normalizedPoints[activeIndex] : null;
  const inferredYear =
    year ??
    (normalizedPoints[0]?.period.includes('/')
      ? Number(`20${normalizedPoints[0].period.split('/')[1]}`)
      : new Date().getFullYear());

  return (
    <div className="flex flex-col justify-between rounded-xl border border-border bg-surface p-5 sm:p-6 shadow-xs h-full">
      {/* Header */}
      <div className="flex flex-col gap-3 pb-4 border-b border-border/60">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-sans text-base sm:text-lg font-bold text-fg-primary">
                Fluxo Financeiro Mensal
              </h2>
              <span className="rounded-full bg-brand-gold-50 text-brand-gold-800 border border-brand-gold-300 dark:bg-brand-gold-900/40 dark:text-brand-gold-200 dark:border-brand-gold-700 px-2.5 py-0.5 text-xs font-semibold tabular-nums">
                {inferredYear}
              </span>
              <span
                className={cn(
                  'rounded-full px-2.5 py-0.5 text-xs font-semibold border',
                  !hasMovements
                    ? 'bg-brand-100 text-fg-muted border-border'
                    : isSuperavit
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20'
                    : 'bg-danger-bg text-danger border-danger/20',
                )}
              >
                {!hasMovements
                  ? 'Sem Movimentação'
                  : isSuperavit
                  ? 'Superavitário'
                  : 'Déficit no Período'}
              </span>
            </div>
            <p className="text-xs text-fg-muted mt-0.5">
              Entradas (Contas a Receber) vs Saídas (Contas a Pagar)
            </p>
          </div>

          {/* View Mode Switcher */}
          <div
            className="flex items-center rounded-lg bg-brand-100 p-1 border border-border self-start sm:self-auto"
            role="tablist"
            aria-label="Modo de visualização do fluxo financeiro"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'consolidated'}
              onClick={() => setViewMode('consolidated')}
              className={cn(
                'flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer',
                viewMode === 'consolidated'
                  ? 'bg-surface text-brand-gold-800 dark:text-brand-gold-200 shadow-xs font-bold border border-border-strong/60'
                  : 'text-fg-muted hover:text-fg-primary',
              )}
            >
              <Layers size={13} />
              <span>Consolidado</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'realized'}
              onClick={() => setViewMode('realized')}
              className={cn(
                'flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer',
                viewMode === 'realized'
                  ? 'bg-surface text-brand-gold-800 dark:text-brand-gold-200 shadow-xs font-bold border border-border-strong/60'
                  : 'text-fg-muted hover:text-fg-primary',
              )}
            >
              <CheckCircle2 size={13} />
              <span>Realizado</span>
            </button>
          </div>
        </div>

        {/* Legend & Active Month Pill */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-4 font-semibold">
            <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#2E7D5B]" />
              <span>Entradas</span>
            </div>
            <div className="flex items-center gap-1.5 text-danger">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#B44242]" />
              <span>Saídas</span>
            </div>
            {viewMode === 'consolidated' && (
              <div className="flex items-center gap-1.5 text-fg-muted font-medium">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#2E7D5B]/35 border border-[#2E7D5B]/50" />
                <span>Parte sólida: liquidado • Clara: em aberto</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bar Chart Area */}
      <div className="relative my-5">
        {/* Floating Inspection Tooltip */}
        {activePoint && (
          <div
            className="mb-3 rounded-lg border border-border bg-surface-subtle/90 px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-x-4 gap-y-1 shadow-xs"
            role="status"
          >
            <span className="font-bold text-fg-primary">{activePoint.period}</span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                Entradas:{' '}
                {brl(
                  viewMode === 'consolidated'
                    ? activePoint.inflowTotal
                    : activePoint.inflowRealized,
                )}
                {viewMode === 'consolidated' && activePoint.inflowPending > 0 && (
                  <span className="text-fg-muted font-normal ml-1">
                    ({brl(activePoint.inflowRealized)} rec. / {brl(activePoint.inflowPending)} aberto)
                  </span>
                )}
              </span>
              <span className="text-danger font-semibold">
                Saídas:{' '}
                {brl(
                  viewMode === 'consolidated'
                    ? activePoint.outflowTotal
                    : activePoint.outflowRealized,
                )}
                {viewMode === 'consolidated' && activePoint.outflowPending > 0 && (
                  <span className="text-fg-muted font-normal ml-1">
                    ({brl(activePoint.outflowRealized)} pago / {brl(activePoint.outflowPending)} aberto)
                  </span>
                )}
              </span>
              <span
                className={cn(
                  'font-bold',
                  (viewMode === 'consolidated'
                    ? activePoint.inflowTotal - activePoint.outflowTotal
                    : activePoint.inflowRealized - activePoint.outflowRealized) >= 0
                    ? 'text-brand-gold-700 dark:text-brand-gold-300'
                    : 'text-danger',
                )}
              >
                Saldo:{' '}
                {formatSignedBRL(
                  viewMode === 'consolidated'
                    ? activePoint.inflowTotal - activePoint.outflowTotal
                    : activePoint.inflowRealized - activePoint.outflowRealized,
                )}
              </span>
            </div>
          </div>
        )}

        <div className="overflow-x-auto pb-1">
          <div className="min-w-[540px] flex gap-2.5 items-stretch">
            {/* Y-Axis Labels */}
            <div className="flex flex-col justify-between h-48 pb-6 text-right pr-1 shrink-0 select-none">
              {yTicks.map((ratio) => (
                <span
                  key={ratio}
                  className="text-[11px] font-medium text-fg-muted tabular-nums leading-none"
                >
                  {formatAxisTick(maxVal * ratio)}
                </span>
              ))}
            </div>

            {/* Plot Area with Grid Lines + 12 Month Columns */}
            <div className="relative flex-1 flex flex-col">
              <div className="relative h-42 border-b border-border">
                {/* Horizontal Grid Lines */}
                {yTicks.slice(0, -1).map((ratio) => (
                  <div
                    key={ratio}
                    className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-border/60"
                    style={{ bottom: `${ratio * 100}%` }}
                  />
                ))}

                {/* Bars Grid */}
                <div
                  className="relative z-10 grid h-full gap-1.5 sm:gap-2 items-end px-1"
                  style={{
                    gridTemplateColumns: `repeat(${Math.max(normalizedPoints.length, 1)}, minmax(0, 1fr))`,
                  }}
                >
                  {normalizedPoints.map((item, idx) => {
                    const inVal =
                      viewMode === 'consolidated' ? item.inflowTotal : item.inflowRealized;
                    const outVal =
                      viewMode === 'consolidated' ? item.outflowTotal : item.outflowRealized;

                    const inTotalPct =
                      inVal > 0 ? Math.max((inVal / maxVal) * 100, 3) : 0;
                    const outTotalPct =
                      outVal > 0 ? Math.max((outVal / maxVal) * 100, 3) : 0;

                    const inRealizedShare =
                      viewMode === 'consolidated' && inVal > 0
                        ? (item.inflowRealized / inVal) * 100
                        : 100;
                    const outRealizedShare =
                      viewMode === 'consolidated' && outVal > 0
                        ? (item.outflowRealized / outVal) * 100
                        : 100;

                    const isActive = activeIndex === idx;
                    const monthBalance = inVal - outVal;

                    return (
                      <button
                        key={item.period}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onMouseLeave={() => setActiveIndex(null)}
                        onFocus={() => setActiveIndex(idx)}
                        onBlur={() => setActiveIndex(null)}
                        onClick={() => setActiveIndex(isActive ? null : idx)}
                        aria-label={`${item.period}: Entradas ${brl(inVal)}, Saídas ${brl(outVal)}, Saldo ${formatSignedBRL(monthBalance)}`}
                        className={cn(
                          'group flex flex-col items-center justify-end h-full w-full rounded-t-md transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-brand-primary/60',
                          isActive ? 'bg-brand-100/70' : 'hover:bg-brand-100/40',
                        )}
                      >
                        <div className="flex items-end justify-center gap-1 w-full max-w-[34px] h-full pt-1">
                          {/* Inflow Bar */}
                          <div
                            className={cn(
                              'relative flex-1 rounded-t-sm overflow-hidden flex flex-col justify-end transition-all duration-200',
                              inVal > 0 ? 'bg-[#2E7D5B]/35 border border-[#2E7D5B]/45 border-b-0' : 'bg-transparent',
                              isActive && inVal > 0 && 'brightness-110 shadow-xs',
                            )}
                            style={{ height: `${inTotalPct}%` }}
                          >
                            {inVal > 0 && (
                              <div
                                className="w-full bg-[#2E7D5B] transition-all duration-200"
                                style={{ height: `${inRealizedShare}%` }}
                              />
                            )}
                          </div>

                          {/* Outflow Bar */}
                          <div
                            className={cn(
                              'relative flex-1 rounded-t-sm overflow-hidden flex flex-col justify-end transition-all duration-200',
                              outVal > 0 ? 'bg-[#B44242]/35 border border-[#B44242]/45 border-b-0' : 'bg-transparent',
                              isActive && outVal > 0 && 'brightness-110 shadow-xs',
                            )}
                            style={{ height: `${outTotalPct}%` }}
                          >
                            {outVal > 0 && (
                              <div
                                className="w-full bg-[#B44242] transition-all duration-200"
                                style={{ height: `${outRealizedShare}%` }}
                              />
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* X-Axis Labels */}
              <div
                className="grid gap-1.5 sm:gap-2 px-1 pt-2"
                style={{
                  gridTemplateColumns: `repeat(${Math.max(normalizedPoints.length, 1)}, minmax(0, 1fr))`,
                }}
              >
                {normalizedPoints.map((item, idx) => {
                  const hasMonthMovement =
                    (viewMode === 'consolidated'
                      ? item.inflowTotal + item.outflowTotal
                      : item.inflowRealized + item.outflowRealized) > 0;
                  const isActive = activeIndex === idx;

                  return (
                    <span
                      key={item.period}
                      className={cn(
                        'text-center text-xs whitespace-nowrap transition-colors select-none',
                        isActive
                          ? 'font-bold text-fg-primary'
                          : hasMonthMovement
                          ? 'font-semibold text-fg-secondary'
                          : 'font-medium text-fg-muted',
                      )}
                    >
                      {item.period}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Financial Summary Footer */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-4 border-t border-border/60">
        <div className="rounded-lg bg-emerald-500/5 p-3 border border-emerald-500/15">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <ArrowDownCircle size={14} />
            <span>{viewMode === 'consolidated' ? 'Total Entradas' : 'Total Recebido'}</span>
          </div>
          <p className="text-base sm:text-lg font-bold text-fg-primary mt-1 tabular-nums">
            {brl(displayInflow)}
          </p>
          <p className="text-xs text-fg-muted mt-0.5 tabular-nums">
            {viewMode === 'consolidated'
              ? `Recebido: ${brl(totals.inflowRealized)} • Aberto: ${brl(totals.inflowPending)}`
              : `Em aberto no ano: ${brl(totals.inflowPending)}`}
          </p>
        </div>

        <div className="rounded-lg bg-danger-bg/40 p-3 border border-danger/20">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-danger">
            <ArrowUpCircle size={14} />
            <span>{viewMode === 'consolidated' ? 'Total Saídas' : 'Total Pago'}</span>
          </div>
          <p className="text-base sm:text-lg font-bold text-fg-primary mt-1 tabular-nums">
            {brl(displayOutflow)}
          </p>
          <p className="text-xs text-fg-muted mt-0.5 tabular-nums">
            {viewMode === 'consolidated'
              ? `Pago: ${brl(totals.outflowRealized)} • Aberto: ${brl(totals.outflowPending)}`
              : `Em aberto no ano: ${brl(totals.outflowPending)}`}
          </p>
        </div>

        <div
          className={cn(
            'rounded-lg p-3 border',
            isSuperavit
              ? 'bg-brand-gold-50/70 dark:bg-brand-gold-900/20 border-brand-gold-300/70 dark:border-brand-gold-700/60'
              : 'bg-danger-bg/40 border-danger/20',
          )}
        >
          <div
            className={cn(
              'flex items-center gap-1.5 text-xs font-semibold',
              isSuperavit
                ? 'text-brand-gold-700 dark:text-brand-gold-300'
                : 'text-danger',
            )}
          >
            <Wallet size={14} />
            <span>{viewMode === 'consolidated' ? 'Saldo Líquido' : 'Saldo Realizado'}</span>
          </div>
          <p
            className={cn(
              'text-base sm:text-lg font-bold mt-1 tabular-nums',
              isSuperavit
                ? 'text-brand-gold-800 dark:text-brand-gold-200'
                : 'text-danger',
            )}
          >
            {formatSignedBRL(displayNet)}
          </p>
          <p className="text-xs text-fg-muted mt-0.5 tabular-nums">
            {viewMode === 'consolidated'
              ? `Caixa realizado: ${formatSignedBRL(totals.netRealized)}`
              : `Consolidado: ${formatSignedBRL(totals.netAll)}`}
          </p>
        </div>
      </div>
    </div>
  );
}

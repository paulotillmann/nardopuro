'use client';

import * as React from 'react';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface KpiCardProps {
  title: string;
  value: string;
  suffix?: string;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number; // ex: 18.4
    direction: 'up' | 'down' | 'neutral';
    label: string; // ex: "vs mês anterior"
  };
  sparkline?: number[];
  variant?: 'default' | 'accent' | 'success' | 'warning' | 'info';
  progress?: {
    current: number;
    target: number;
    label: string;
  };
}

export function KpiCard({
  title,
  value,
  suffix,
  subtitle,
  icon: Icon,
  trend,
  sparkline,
  variant = 'default',
  progress,
}: KpiCardProps) {
  // Sparkline calculation
  const hasSparkline = !!(sparkline && sparkline.length > 1);
  const max = hasSparkline ? Math.max(...sparkline, 1) : 1;
  const min = hasSparkline ? Math.min(...sparkline, 0) : 0;
  const range = max - min || 1;
  const height = 32;
  const width = 90;

  const points = hasSparkline
    ? sparkline!
        .map((val, idx) => {
          const x = (idx / (sparkline!.length - 1)) * width;
          const y = height - ((val - min) / range) * (height - 6) - 3;
          return `${x},${y}`;
        })
        .join(' ')
    : '';

  const strokeColor =
    variant === 'accent'
      ? '#00e5ff'
      : variant === 'success'
      ? '#10b981'
      : variant === 'warning'
      ? '#f59e0b'
      : variant === 'info'
      ? '#3b82f6'
      : 'var(--color-accent-9)';

  const isAccent = variant === 'accent';

  const iconBg = {
    default: 'bg-brand-200 text-fg-secondary',
    accent: 'bg-sky-500/20 text-[#00e5ff] ring-1 ring-sky-500/30',
    success: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    warning: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    info: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  }[variant];

  return (
    <div
      className={cn(
        'group relative flex flex-col justify-between overflow-hidden rounded-5 border p-4 sm:p-4.5 transition-all duration-200 min-w-0',
        isAccent
          ? 'bg-gradient-to-br from-[#0a0f1d] via-[#0f172a] to-[#050811] text-white border-slate-800 shadow-md hover:border-sky-500/50 hover:shadow-[0_0_20px_rgba(0,229,255,0.2)]'
          : 'bg-surface border-border/80 shadow-1 hover:shadow-2 hover:border-border text-fg-primary'
      )}
    >
      {/* Top row: Title and Icon */}
      <div>
        <div className="flex items-center justify-between gap-2.5">
          <p
            className={cn(
              'text-tgph-2 font-semibold tracking-tight truncate leading-tight',
              isAccent ? 'text-slate-300 dark:text-slate-300' : 'text-fg-muted'
            )}
            title={title}
          >
            {title}
          </p>
          <div
            className={cn(
              'flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-3.5 transition-transform group-hover:scale-105',
              iconBg
            )}
          >
            <Icon size={18} strokeWidth={2} />
          </div>
        </div>

        {/* Value & Suffix */}
        <div className="mt-1 flex items-baseline gap-1.5 flex-wrap min-w-0 overflow-hidden">
          <span
            className={cn(
              'font-display text-tgph-6 sm:text-tgph-7 font-extrabold tracking-tight tabular-nums whitespace-nowrap truncate leading-none',
              isAccent ? 'text-white' : 'text-fg-primary'
            )}
            title={value}
          >
            {value}
          </span>
          {suffix && (
            <span
              className={cn(
                'text-tgph-2 font-semibold whitespace-nowrap pb-0.5 leading-none',
                isAccent ? 'text-slate-400' : 'text-fg-muted'
              )}
            >
              {suffix}
            </span>
          )}
        </div>
      </div>

      {/* Middle/Bottom: Trend and Sparkline */}
      {(trend || hasSparkline) && (
        <div
          className={cn(
            'mt-2.5 flex items-end justify-between gap-2.5 pt-2 border-t min-w-0',
            isAccent ? 'border-slate-800/80' : 'border-border/40'
          )}
        >
          {trend && (
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-center gap-1.5 text-tgph-1 font-semibold leading-none">
                {trend.direction === 'up' && (
                  <span
                    className={cn(
                      'inline-flex items-center rounded px-1.5 py-0.5 whitespace-nowrap',
                      isAccent
                        ? 'text-emerald-400 bg-emerald-500/15'
                        : 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                    )}
                  >
                    <TrendingUp size={11} className="mr-0.5 shrink-0" />
                    +{trend.value}%
                  </span>
                )}
                {trend.direction === 'down' && (
                  <span
                    className={cn(
                      'inline-flex items-center rounded px-1.5 py-0.5 whitespace-nowrap',
                      isAccent
                        ? 'text-rose-400 bg-rose-500/15'
                        : 'text-rose-600 dark:text-rose-400 bg-rose-500/10'
                    )}
                  >
                    <TrendingDown size={11} className="mr-0.5 shrink-0" />
                    -{trend.value}%
                  </span>
                )}
                {trend.direction === 'neutral' && (
                  <span
                    className={cn(
                      'inline-flex items-center rounded px-1.5 py-0.5 whitespace-nowrap',
                      isAccent ? 'text-slate-400 bg-slate-800' : 'text-fg-muted bg-brand-200'
                    )}
                  >
                    <Minus size={11} className="mr-0.5 shrink-0" />
                    {trend.value}%
                  </span>
                )}
              </div>
              <p
                className={cn(
                  'text-[11px] truncate leading-tight mt-0.5',
                  isAccent ? 'text-slate-400' : 'text-fg-muted'
                )}
                title={trend.label}
              >
                {trend.label}
              </p>
            </div>
          )}

          {/* Inline Mini Sparkline */}
          {hasSparkline && (
            <div className="w-18 sm:w-22 h-7.5 shrink-0">
              <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id={`grad-${title.replace(/\s+/g, '')}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={strokeColor} stopOpacity={isAccent ? 0.45 : 0.25} />
                    <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <polygon
                  points={`0,${height} ${points} ${width},${height}`}
                  fill={`url(#grad-${title.replace(/\s+/g, '')})`}
                />
                <polyline
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={points}
                />
              </svg>
            </div>
          )}
        </div>
      )}

      {/* Optional Progress Bar (ex: Meta de vendas) */}
      {progress && (
        <div
          className={cn(
            'mt-2 pt-2 border-t',
            isAccent ? 'border-slate-800/80' : 'border-border/50'
          )}
        >
          <div
            className={cn(
              'flex items-center justify-between text-[11px] font-medium mb-1',
              isAccent ? 'text-slate-300' : 'text-fg-muted'
            )}
          >
            <span className="truncate">{progress.label}</span>
            <span
              className={cn(
                'font-bold ml-1 shrink-0 tabular-nums',
                isAccent ? 'text-white' : 'text-fg-primary'
              )}
            >
              {Math.round((progress.current / progress.target) * 100)}%
            </span>
          </div>
          <div
            className={cn(
              'h-1.5 w-full rounded-full overflow-hidden',
              isAccent ? 'bg-slate-800' : 'bg-brand-200'
            )}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0284c7] via-[#38bdf8] to-[#00e5ff] transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.round((progress.current / progress.target) * 100))}%`,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

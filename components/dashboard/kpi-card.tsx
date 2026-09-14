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

  const isAccent = variant === 'accent';

  const strokeColor =
    variant === 'accent'
      ? '#EAC881'
      : variant === 'success'
      ? '#2E7D5B'
      : variant === 'warning'
      ? '#A86F18'
      : variant === 'info'
      ? '#3E6E8C'
      : '#C7A05D';

  const iconBg = {
    default: 'bg-brand-100 text-fg-secondary border border-border/60',
    accent:
      'bg-gradient-to-br from-brand-gold-400/25 via-brand-gold-500/20 to-brand-gold-800/35 text-brand-gold-300 border border-brand-gold-400/40 shadow-xs',
    success: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20',
    warning: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20',
    info: 'bg-info-bg text-info border border-info/20',
  }[variant];

  return (
    <div
      className={cn(
        'group relative flex flex-col justify-between overflow-hidden rounded-xl border p-4 sm:p-5 transition-all duration-200 min-w-0 shadow-xs hover:shadow-md',
        isAccent
          ? 'bg-gradient-to-b from-[#141210] via-[#0D0C0A] to-[#090705] border-brand-gold-500/40 hover:border-brand-gold-400/70 text-white shadow-lg shadow-black/25'
          : 'bg-surface border-border hover:border-border-strong'
      )}
    >
      {/* Top row: Title and Icon */}
      <div>
        <div className="flex items-center justify-between gap-2.5">
          <p
            className={cn(
              'text-xs sm:text-sm font-medium tracking-tight truncate leading-tight',
              isAccent ? 'text-[#D3CEC3]' : 'text-fg-secondary'
            )}
            title={title}
          >
            {title}
          </p>
          <div
            className={cn(
              'flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg transition-transform group-hover:scale-105',
              iconBg
            )}
          >
            <Icon size={18} strokeWidth={2} />
          </div>
        </div>

        {/* Value & Suffix */}
        <div className="mt-1.5 flex items-baseline gap-1.5 flex-wrap min-w-0 overflow-hidden">
          <span
            className={cn(
              'font-sans text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight tabular-nums whitespace-nowrap truncate leading-none',
              isAccent ? 'text-[#F8F5EE] drop-shadow-xs' : 'text-fg-primary'
            )}
            title={value}
          >
            {value}
          </span>
          {suffix && (
            <span
              className={cn(
                'text-xs font-semibold whitespace-nowrap pb-0.5 leading-none',
                isAccent ? 'text-[#AAA399]' : 'text-fg-muted'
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
            'mt-3 flex items-end justify-between gap-2.5 pt-2.5 border-t min-w-0',
            isAccent ? 'border-brand-gold-500/20' : 'border-border/50'
          )}
        >
          {trend && (
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold leading-none">
                {trend.direction === 'up' && (
                  <span
                    className={cn(
                      'inline-flex items-center rounded-md px-1.5 py-0.5 whitespace-nowrap text-[11px] font-bold',
                      isAccent
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
                    )}
                  >
                    <TrendingUp size={11} className="mr-0.5 shrink-0" />
                    +{trend.value}%
                  </span>
                )}
                {trend.direction === 'down' && (
                  <span
                    className={cn(
                      'inline-flex items-center rounded-md px-1.5 py-0.5 whitespace-nowrap text-[11px] font-bold',
                      isAccent
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : 'text-danger bg-danger-bg border border-danger/20'
                    )}
                  >
                    <TrendingDown size={11} className="mr-0.5 shrink-0" />
                    -{trend.value}%
                  </span>
                )}
                {trend.direction === 'neutral' && (
                  <span
                    className={cn(
                      'inline-flex items-center rounded-md px-1.5 py-0.5 whitespace-nowrap text-[11px] font-bold',
                      isAccent
                        ? 'bg-white/10 text-[#D3CEC3] border border-white/15'
                        : 'text-fg-muted bg-brand-100 border border-border'
                    )}
                  >
                    <Minus size={11} className="mr-0.5 shrink-0" />
                    {trend.value}%
                  </span>
                )}
              </div>
              <p
                className={cn(
                  'text-[11px] truncate leading-tight mt-0.5 font-medium',
                  isAccent ? 'text-[#AAA399]' : 'text-fg-muted'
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
                    <stop offset="0%" stopColor={strokeColor} stopOpacity={isAccent ? 0.35 : 0.25} />
                    <stop offset="100%" stopColor={strokeColor} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <polygon
                  points={`0,${height} ${points} ${width},${height}`}
                  fill={`url(#grad-${title.replace(/\s+/g, '')})`}
                />
                <polyline
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={points}
                />
              </svg>
            </div>
          )}
        </div>
      )}

      {/* Optional Progress Bar */}
      {progress && (
        <div
          className={cn(
            'mt-2.5 pt-2 border-t',
            isAccent ? 'border-brand-gold-500/20' : 'border-border/50'
          )}
        >
          <div
            className={cn(
              'flex items-center justify-between text-[11px] font-medium mb-1',
              isAccent ? 'text-[#AAA399]' : 'text-fg-muted'
            )}
          >
            <span className="truncate">{progress.label}</span>
            <span
              className={cn(
                'font-bold ml-1 shrink-0 tabular-nums',
                isAccent ? 'text-[#F8F5EE]' : 'text-fg-primary'
              )}
            >
              {Math.round((progress.current / progress.target) * 100)}%
            </span>
          </div>
          <div
            className={cn(
              'h-1.5 w-full rounded-full overflow-hidden',
              isAccent ? 'bg-white/10' : 'bg-brand-100'
            )}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-primary-dark via-brand-primary to-brand-highlight transition-all duration-500"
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

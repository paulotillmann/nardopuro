'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Plus,
  FileSpreadsheet,
  Download,
  Calendar,
  Sparkles,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

import { MonthPicker } from '@/components/dashboard/month-picker';
import { DashboardPreset } from '@/app/actions/dashboard';

interface DashboardHeaderProps {
  preset: DashboardPreset;
  year: number;
  month: number | null;
  onSelectPreset: (preset: DashboardPreset) => void;
  onSelectMonth: (year: number, month: number | null) => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function DashboardHeader({
  preset,
  year,
  month,
  onSelectPreset,
  onSelectMonth,
  onRefresh,
  isRefreshing = false,
}: DashboardHeaderProps) {
  const [internalRefreshing, setInternalRefreshing] = React.useState(false);

  const handleRefresh = () => {
    if (onRefresh) {
      onRefresh();
    } else {
      setInternalRefreshing(true);
      setTimeout(() => setInternalRefreshing(false), 600);
    }
  };

  const refreshing = isRefreshing || internalRefreshing;

  const PRESETS: { id: DashboardPreset; label: string }[] = [
    { id: 'today', label: 'Hoje' },
    { id: '7d', label: '7 Dias' },
    { id: 'current_month', label: 'Mês Atual' },
    { id: 'year', label: 'Ano' },
  ];

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-0">
      <div>
        <div className="flex items-center gap-2 text-xs text-fg-muted mb-1.5">
          <span className="text-fg-primary font-semibold">Início</span>
          <span className="text-fg-muted/60">/</span>
          <span className="text-fg-muted">Dashboard</span>
        </div>
        <div className="flex items-center gap-3">
          <h1 className="font-sans text-xl sm:text-2xl font-bold tracking-tight text-fg-primary">
            Dashboard Executivo
          </h1>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live Sync
          </span>
        </div>
        <p className="text-xs sm:text-sm text-fg-muted mt-0.5">
          Visão consolidada de vendas, faturamento e fluxo financeiro da NARDO PURO
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
        {/* Quick Filter Presets: Hoje, 7 Dias, Mês Atual, Ano */}
        <div className="flex items-center rounded-lg bg-brand-100 p-1 border border-border">
          {PRESETS.map((item) => {
            const isSelected = preset === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectPreset(item.id)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer',
                  isSelected
                    ? 'bg-surface text-fg-primary shadow-xs font-bold border border-border-strong/60'
                    : 'text-fg-muted hover:text-fg-primary',
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Month/Year Filter Dropdown */}
        <MonthPicker
          year={year}
          month={month}
          onSelect={(y, m) => {
            onSelectMonth(y, m);
          }}
        />

        {/* Refresh button */}
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          className="h-9 px-2.5 text-fg-secondary hover:text-fg-primary cursor-pointer"
          title="Atualizar dados"
        >
          <RefreshCw size={14} className={cn(refreshing && 'animate-spin text-brand-primary')} />
        </Button>

        {/* Action Button: Nova Pré-Venda */}
        <Link href="/pre-venda">
          <Button size="sm" variant="primary" className="h-9 gap-1.5">
            <Plus size={16} strokeWidth={2.5} />
            <span>Nova Venda / Orçamento</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}


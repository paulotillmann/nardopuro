'use client';

import * as React from 'react';
import {
  Laptop,
  Cpu,
  BatteryCharging,
  Network,
  Wrench,
  Package,
  Boxes,
  Layers,
  Tag,
} from 'lucide-react';
import { brl } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

import { DashboardCategoryItem } from '@/app/actions/dashboard';

const ICON_MAP: Record<string, React.ElementType> = {
  hardware: Laptop,
  computador: Laptop,
  desktop: Laptop,
  servidor: Laptop,
  notebook: Laptop,
  peça: Cpu,
  pecas: Cpu,
  processador: Cpu,
  ssd: Cpu,
  memoria: Cpu,
  energia: BatteryCharging,
  bateria: BatteryCharging,
  nobreak: BatteryCharging,
  rede: Network,
  conectividade: Network,
  roteador: Network,
  switch: Network,
  servico: Wrench,
  suporte: Wrench,
  manutencao: Wrench,
};

function getCategoryIcon(name: string): React.ElementType {
  const normalized = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  for (const [key, Icon] of Object.entries(ICON_MAP)) {
    if (normalized.includes(key)) {
      return Icon;
    }
  }
  return Package;
}

export interface CategoryDistributionChartProps {
  categories?: DashboardCategoryItem[];
  total?: number;
  leadingCategory?: string;
}

export function CategoryDistributionChart({
  categories = [],
  total: propTotal = 0,
  leadingCategory: propLeadingCategory = '-',
}: CategoryDistributionChartProps) {
  const activeCategories = categories || [];
  const [activeCategory, setActiveCategory] = React.useState<DashboardCategoryItem | null>(null);

  const total = propTotal ?? activeCategories.reduce((acc, c) => acc + c.value, 0);
  const leadingCategory = propLeadingCategory || activeCategories[0]?.name || '-';
  const hasData = activeCategories.length > 0 && total > 0;

  // Donut geometry constants
  const size = 180;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // Compute strokeDasharray offsets
  let accumulatedPercent = 0;
  const segments = activeCategories.map((cat, idx) => {
    const defaultColors = ['#C7A05D', '#3E6E8C', '#6F8064', '#A86F18', '#8A6F8E', '#625E57'];
    const resolvedColor = cat.color && !cat.color.startsWith('#0284') && !cat.color.startsWith('#3b82')
      ? cat.color
      : defaultColors[idx % defaultColors.length];

    const dashLength = (cat.percentage / 100) * circumference;
    const dashOffset = circumference - (accumulatedPercent / 100) * circumference;
    accumulatedPercent += cat.percentage;
    return {
      ...cat,
      color: resolvedColor,
      dashLength,
      dashOffset,
    };
  });

  return (
    <div className="flex flex-col justify-between rounded-xl border border-border bg-surface p-5 sm:p-6 shadow-xs h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border/50">
        <div>
          <h2 className="font-sans text-base sm:text-lg font-bold text-fg-primary">
            Distribuição por Segmento
          </h2>
          <p className="text-xs text-fg-muted mt-0.5">
            Participação de faturamento por categoria no período
          </p>
        </div>
      </div>

      {!hasData ? (
        <div className="my-auto flex flex-col items-center justify-center py-12 text-center p-4 text-fg-muted">
          <div className="rounded-full bg-brand-100 p-3 mb-2 text-fg-muted/60">
            <Tag size={24} />
          </div>
          <p className="text-sm font-semibold text-fg-primary">Nenhuma categoria com vendas</p>
          <p className="text-xs text-fg-muted mt-1">Nenhum produto faturado no período selecionado</p>
        </div>
      ) : (
        /* Donut and Active Focus */
        <div className="my-5 flex flex-col sm:flex-row items-center justify-around gap-6">
          {/* SVG Donut */}
          <div className="relative flex items-center justify-center shrink-0">
            <svg width={size} height={size} className="-rotate-90">
              {/* Background ring */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke="currentColor"
                strokeOpacity="0.06"
                strokeWidth={strokeWidth}
              />

              {/* Category segments */}
              {segments.map((seg) => {
                const isHovered = activeCategory?.id === seg.id;
                return (
                  <circle
                    key={seg.id}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="transparent"
                    stroke={seg.color}
                    strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                    strokeDasharray={`${seg.dashLength} ${circumference}`}
                    strokeDashoffset={seg.dashOffset}
                    strokeLinecap="round"
                    className="cursor-pointer transition-all duration-200"
                    onMouseEnter={() => setActiveCategory(seg)}
                    onMouseLeave={() => setActiveCategory(null)}
                  />
                );
              })}
            </svg>

            {/* Donut Center Display */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-2">
              <span className="text-[11px] font-semibold text-fg-muted uppercase tracking-wider truncate max-w-[110px]">
                {activeCategory ? activeCategory.name.split(' ')[0] : 'Total'}
              </span>
              <span className="font-display text-tgph-4 font-extrabold text-fg-primary tabular-nums mt-0.5">
                {activeCategory ? `${activeCategory.percentage}%` : brl(total, false)}
              </span>
              <span className="text-[10px] text-emerald-600 font-medium truncate max-w-[110px]">
                {activeCategory ? brl(activeCategory.value, false) : '100% faturado'}
              </span>
            </div>
          </div>

          {/* Breakdown List (2 lines per category item) */}
          <div className="flex-1 space-y-2 w-full">
            {activeCategories.map((cat) => {
              const Icon = getCategoryIcon(cat.name);
              const isSelected = activeCategory?.id === cat.id;

              return (
                <div
                  key={cat.id}
                  onMouseEnter={() => setActiveCategory(cat)}
                  onMouseLeave={() => setActiveCategory(null)}
                  className={cn(
                    'flex items-center gap-2.5 rounded-3 p-2 transition-all cursor-pointer min-w-0',
                    isSelected
                      ? 'bg-brand-100 ring-1 ring-border shadow-xs'
                      : 'hover:bg-brand-100/60',
                  )}
                >
                  {/* Category Icon */}
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-2 text-white shadow-xs"
                    style={{ backgroundColor: cat.color }}
                  >
                    <Icon size={15} />
                  </div>

                  {/* 2-line Content */}
                  <div className="flex-1 min-w-0">
                    {/* Line 1: Name and Percentage */}
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-tgph-1 font-semibold text-fg-primary leading-tight truncate">
                        {cat.name}
                      </span>
                      <span className="text-xs font-bold text-fg-primary tabular-nums shrink-0 ml-1">
                        {cat.percentage}%
                      </span>
                    </div>

                    {/* Line 2: Value in R$ (no cents) */}
                    <div className="flex items-center justify-between text-tgph-0 text-fg-muted mt-0.5">
                      <span className="tabular-nums font-medium">
                        {brl(cat.value, false)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="pt-3 border-t border-border/50 text-right">
        <p className="text-[11px] text-fg-muted">
          Categoria líder: <strong className="text-accent-9">{leadingCategory}</strong>
        </p>
      </div>
    </div>
  );
}


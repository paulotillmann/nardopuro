'use client';

import * as React from 'react';
import { Package, TrendingUp, Sparkles, ChevronRight, Boxes } from 'lucide-react';
import Link from 'next/link';
import { brl } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

import { DashboardProductRank } from '@/app/actions/dashboard';

export interface TopProductsCardProps {
  products?: DashboardProductRank[];
  periodBadge?: string;
  totalRegisteredProducts?: number;
}

export function TopProductsCard({
  products = [],
  periodBadge = 'Curva A/B',
  totalRegisteredProducts,
}: TopProductsCardProps) {
  const activeProducts = products || [];
  const hasData = activeProducts.length > 0;
  const maxRevenue = Math.max(...activeProducts.map((p) => p.revenue), 1);

  return (
    <div className="flex flex-col justify-between rounded-xl border border-border bg-surface p-5 sm:p-6 shadow-xs h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border/50">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-sans text-base sm:text-lg font-bold text-fg-primary">
              Top Produtos
            </h2>
            <span className="rounded-full bg-brand-gold-50 text-brand-gold-800 border border-brand-gold-300 dark:bg-brand-gold-900/40 dark:text-brand-gold-200 dark:border-brand-gold-700 px-2 py-0.5 text-xs font-semibold">
              Curva ABC
            </span>
          </div>
          <p className="text-xs text-fg-muted mt-0.5">
            Itens de maior faturamento acumulado no período
          </p>
        </div>

        <Link
          href="/produtos"
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:text-brand-primary-dark transition-colors"
        >
          Ver catálogo <ChevronRight size={13} />
        </Link>
      </div>

      {!hasData ? (
        <div className="my-auto flex flex-col items-center justify-center py-12 text-center p-4 text-fg-muted">
          <div className="rounded-full bg-brand-100 p-3 mb-2 text-fg-muted/60">
            <Package size={24} />
          </div>
          <p className="text-sm font-semibold text-fg-primary">Nenhum produto vendido no período</p>
          <p className="text-xs text-fg-muted mt-1">As vendas registradas aparecerão no ranking da curva ABC</p>
        </div>
      ) : (
        /* Products List */
        <div className="my-3 divide-y divide-border/40">
          {activeProducts.map((prod, idx) => {
            const percent = (prod.revenue / maxRevenue) * 100;
            const isCritical = prod.stock <= prod.stockMin && prod.category !== 'Serviços Técnicos';

            return (
              <div key={prod.code} className="py-3 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-brand-100 text-xs font-bold text-fg-secondary">
                      #{idx + 1}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-semibold text-fg-primary truncate">
                          {prod.name}
                        </span>
                        <span
                          className={cn(
                            'rounded-md px-1.5 py-0.2 text-[10px] font-bold border',
                            prod.curve === 'A'
                              ? 'bg-brand-gold-50 text-brand-gold-800 border-brand-gold-300 dark:bg-brand-gold-900/40 dark:text-brand-gold-200 dark:border-brand-gold-700'
                              : 'bg-info-bg text-info border-info/20',
                          )}
                        >
                          Curva {prod.curve}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-fg-muted mt-0.5 flex-wrap">
                        <span>Cód: {prod.code}</span>
                        <span>•</span>
                        <span>{prod.category}</span>
                        <span>•</span>
                        <span className={cn(isCritical ? 'font-bold text-danger' : 'text-fg-muted')}>
                          Estoque: {prod.category === 'Serviços Técnicos' ? 'Ilimitado' : `${prod.stock} un`}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-xs sm:text-sm font-bold text-fg-primary tabular-nums">
                      {brl(prod.revenue, false)}
                    </p>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                      {prod.unitsSold} un • Margem {prod.margin}%
                    </p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="h-1.5 w-full rounded-full bg-brand-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-primary-dark via-brand-primary to-brand-highlight transition-all duration-500 shadow-xs"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="pt-3 border-t border-border/50 flex items-center justify-between text-[11px] text-fg-muted">
        <span>* Curva A responde pela maior parte da receita</span>
        <span className="font-semibold text-fg-primary">
          {activeProducts.length} de {totalRegisteredProducts ?? activeProducts.length} cadastrados
        </span>
      </div>
    </div>
  );
}

'use client';

import * as React from 'react';
import Link from 'next/link';
import { UserCheck, Award, TrendingUp, ChevronRight } from 'lucide-react';
import { brl } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

import { DashboardSellerRank } from '@/app/actions/dashboard';

interface SellerRank {
  id: string;
  name: string;
  role: string;
  initials: string;
  salesTotal: number;
  salesCount: number;
  target?: number;
  commission: number;
  avatarColor: string;
}

export interface SalesTeamCardProps {
  sellers?: DashboardSellerRank[];
  periodBadge?: string;
}

export function SalesTeamCard({
  sellers = [],
  periodBadge = 'Desempenho',
}: SalesTeamCardProps) {
  const activeSellers = sellers || [];
  const hasSellers = activeSellers.length > 0;
  const maxSales = Math.max(...activeSellers.map((s) => s.salesTotal), 1);

  return (
    <div className="flex flex-col rounded-xl border border-border bg-surface p-5 sm:p-6 shadow-xs h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border/50">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-sans text-sm sm:text-base font-bold text-fg-primary">
              Performance Comercial
            </h2>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {periodBadge}
            </span>
          </div>
          <p className="text-xs text-fg-muted mt-0.5">
            Faturamento individual e comissões provisionadas
          </p>
        </div>

        <Link
          href="/vendedores"
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:text-brand-primary-dark transition-colors"
        >
          Vendedores <ChevronRight size={13} />
        </Link>
      </div>

      {!hasSellers ? (
        <div className="flex-1 flex flex-col items-center justify-center py-10 text-center p-4 text-fg-muted">
          <div className="rounded-full bg-brand-100 p-3 mb-2 text-fg-muted/60">
            <UserCheck size={24} />
          </div>
          <p className="text-sm font-semibold text-fg-primary">Nenhum vendedor com movimentação</p>
          <p className="text-xs text-fg-muted mt-1">As comissões e vendas dos consultores aparecerão aqui</p>
        </div>
      ) : (
        /* Sellers List */
        <div className="flex-1 space-y-3.5 pt-3 pb-3">
          {activeSellers.map((seller, idx) => {
            const isWinner = idx === 0 && seller.salesTotal > 0;
            const sharePercent = Math.round((seller.salesTotal / maxSales) * 100);

            return (
              <div key={seller.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative">
                      <div
                        className={cn(
                          'flex h-8.5 w-8.5 items-center justify-center rounded-full bg-gradient-to-tr text-white text-xs font-bold shadow-xs',
                          seller.avatarColor,
                        )}
                      >
                        {seller.initials}
                      </div>
                      {isWinner && (
                        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-primary text-[10px] text-[#17130D] shadow-xs">
                          <Award size={10} />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs sm:text-sm font-semibold text-fg-primary truncate">
                          {seller.name}
                        </p>
                        {isWinner && (
                          <span className="rounded bg-brand-gold-50 text-brand-gold-800 border border-brand-gold-300 dark:bg-brand-gold-900/40 dark:text-brand-gold-200 dark:border-brand-gold-700 px-1.5 py-0.2 text-[10px] font-bold">
                            Destaque 🏆
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-fg-muted">
                        {seller.salesCount} pedidos • Comissão
                        {seller.comissaoPercentual > 0
                          ? ` ${seller.comissaoPercentual.toFixed(seller.comissaoPercentual % 1 === 0 ? 0 : 2)}%`
                          : ''}
                        : {brl(seller.commission, false)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-xs sm:text-sm font-bold text-fg-primary tabular-nums">
                      {brl(seller.salesTotal, false)}
                    </p>
                    <p className="text-[11px] text-fg-muted font-medium">
                      {seller.salesCount} vendas
                    </p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="h-1.5 w-full rounded-full bg-brand-100 overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-500',
                      isWinner ? 'bg-brand-primary' : 'bg-brand-primary/60',
                    )}
                    style={{ width: `${Math.min(100, Math.max(sharePercent, 4))}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-auto pt-3 border-t border-border/50 flex items-center justify-between text-xs text-fg-muted">
        <span>Comissão total estimada no período:</span>
        <strong className="text-xs sm:text-sm font-bold text-fg-primary tabular-nums">
          {brl(activeSellers.reduce((acc, s) => acc + s.commission, 0), false)}
        </strong>
      </div>
    </div>
  );
}

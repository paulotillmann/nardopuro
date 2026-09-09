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

const DEFAULT_SELLERS: SellerRank[] = [
  {
    id: '1',
    name: 'Otávio Silveira',
    role: 'Vendedor Sênior / Balcão',
    initials: 'OS',
    salesTotal: 218400,
    salesCount: 76,
    target: 200000,
    commission: 6552,
    avatarColor: 'from-[#00e5ff] via-[#38bdf8] to-[#0284c7]',
  },
  {
    id: '2',
    name: 'Mariana Duarte',
    role: 'Executiva Comercial / B2B',
    initials: 'MD',
    salesTotal: 134200,
    salesCount: 44,
    target: 150000,
    commission: 4026,
    avatarColor: 'from-blue-600 to-indigo-500',
  },
  {
    id: '3',
    name: 'Carlos Eduardo',
    role: 'Consultor de TI / Suporte',
    initials: 'CE',
    salesTotal: 59855,
    salesCount: 22,
    target: 80000,
    commission: 1795,
    avatarColor: 'from-emerald-600 to-teal-500',
  },
];

export interface SalesTeamCardProps {
  sellers?: DashboardSellerRank[];
  periodBadge?: string;
}

export function SalesTeamCard({
  sellers = DEFAULT_SELLERS,
  periodBadge = 'Desempenho',
}: SalesTeamCardProps) {
  const activeSellers = sellers && sellers.length > 0 ? sellers : DEFAULT_SELLERS;
  const maxSales = Math.max(...activeSellers.map((s) => s.salesTotal), 1);

  return (
    <div className="flex flex-col justify-between rounded-5 border border-border/80 bg-surface p-5 sm:p-6 shadow-1">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border/50">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-tgph-3 font-bold text-fg-primary">
              Performance Comercial
            </h2>
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              {periodBadge}
            </span>
          </div>
          <p className="text-tgph-1 text-fg-muted mt-0.5">
            Faturamento individual e comissões provisionadas
          </p>
        </div>

        <Link
          href="/representantes"
          className="inline-flex items-center gap-1 text-xs font-semibold text-accent-9 hover:underline"
        >
          Equipe <ChevronRight size={13} />
        </Link>
      </div>

      {/* Sellers List */}
      <div className="my-3 space-y-4">
        {activeSellers.map((seller, idx) => {
          const isWinner = idx === 0 && seller.salesTotal > 0;
          const sharePercent = Math.round((seller.salesTotal / maxSales) * 100);

          return (
            <div key={seller.id} className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative">
                    <div
                      className={cn(
                        'flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr text-white text-xs font-extrabold shadow-sm',
                        seller.avatarColor,
                      )}
                    >
                      {seller.initials}
                    </div>
                    {isWinner && (
                      <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] text-white shadow-xs">
                        <Award size={10} />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-tgph-1 font-bold text-fg-primary truncate">
                        {seller.name}
                      </p>
                      {isWinner && (
                        <span className="rounded bg-amber-500/15 px-1.5 py-0.2 text-[10px] font-black text-amber-600 dark:text-amber-400">
                          Top Vendedor 🏆
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-fg-muted">
                      {seller.salesCount} pedidos • Comissão: {brl(seller.commission, false)}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-tgph-2 font-bold text-fg-primary tabular-nums">
                    {brl(seller.salesTotal, false)}
                  </p>
                  <p className="text-[11px] text-fg-muted font-medium">
                    {seller.salesCount} vendas
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="h-1.5 w-full rounded-full bg-brand-200 overflow-hidden">
                <div
                  className={cn(
                    'h-full rounded-full transition-all duration-500',
                    isWinner ? 'bg-emerald-500' : 'bg-accent-9',
                  )}
                  style={{ width: `${Math.min(100, Math.max(sharePercent, 4))}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="pt-3 border-t border-border/50 flex items-center justify-between text-[11px] text-fg-muted">
        <span>Comissão total estimada no período:</span>
        <strong className="text-tgph-2 font-bold text-fg-primary">
          {brl(activeSellers.reduce((acc, s) => acc + s.commission, 0), false)}
        </strong>
      </div>
    </div>
  );
}


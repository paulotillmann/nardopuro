'use client';

import * as React from 'react';
import { Package, TrendingUp, Sparkles, ChevronRight, Boxes } from 'lucide-react';
import Link from 'next/link';
import { brl } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

import { DashboardProductRank } from '@/lib/dashboard-mock-data';

interface ProductRank {
  code: string;
  name: string;
  category: string;
  stock: number;
  stockMin: number;
  unitsSold: number;
  revenue: number;
  margin: number;
  curve: 'A' | 'B' | 'C';
}

const DEFAULT_TOP_PRODUCTS: ProductRank[] = [
  {
    code: '00011',
    name: 'DELL OPTIPLEX 3070 I5 9500 8GB SSD256GB M2 WIN11PRO',
    category: 'Desktops & PCs',
    stock: 0,
    stockMin: 1,
    unitsSold: 38,
    revenue: 95000,
    margin: 45.0,
    curve: 'A',
  },
  {
    code: '00098',
    name: 'HD WESTERN DIGITAL PURPLE 4TB SATA 3',
    category: 'Armazenamento / CFTV',
    stock: 4,
    stockMin: 2,
    unitsSold: 26,
    revenue: 45500,
    margin: 38.5,
    curve: 'A',
  },
  {
    code: '00034',
    name: 'BATERIA ESTACIONÁRIA UNIPOWER 12V 45AH',
    category: 'Nobreaks & Energia',
    stock: 12,
    stockMin: 5,
    unitsSold: 42,
    revenue: 37800,
    margin: 32.0,
    curve: 'A',
  },
  {
    code: '00041',
    name: 'CABO DE REDE PATCH CORD CAT6 GIGABIT 2.5M',
    category: 'Redes & Conexões',
    stock: 140,
    stockMin: 30,
    unitsSold: 180,
    revenue: 16200,
    margin: 62.0,
    curve: 'B',
  },
  {
    code: '00003',
    name: 'FORMATAÇÃO E INSTALAÇÃO DE PROGRAMAS PADRÃO',
    category: 'Serviços Técnicos',
    stock: 999, // Serviço
    stockMin: 0,
    unitsSold: 54,
    revenue: 13500,
    margin: 88.0,
    curve: 'B',
  },
];

export interface TopProductsCardProps {
  products?: DashboardProductRank[];
  periodBadge?: string;
}

export function TopProductsCard({
  products = DEFAULT_TOP_PRODUCTS,
  periodBadge = 'Curva A/B',
}: TopProductsCardProps) {
  const activeProducts = products && products.length > 0 ? products : DEFAULT_TOP_PRODUCTS;
  const maxRevenue = Math.max(...activeProducts.map((p) => p.revenue), 1);

  return (
    <div className="flex flex-col justify-between rounded-5 border border-border/80 bg-surface p-5 sm:p-6 shadow-1">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border/50">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-tgph-4 font-bold text-fg-primary">
              Top Produtos & Curva ABC
            </h2>
            <span className="rounded-full bg-accent-9/10 px-2 py-0.5 text-[11px] font-bold text-accent-9">
              {periodBadge}
            </span>
          </div>
          <p className="text-tgph-1 text-fg-muted mt-0.5">
            Itens de maior impacto na receita líquida e giro de estoque
          </p>
        </div>

        <Link
          href="/produtos"
          className="inline-flex items-center gap-1 text-xs font-semibold text-accent-9 hover:underline"
        >
          Ver catálogo <ChevronRight size={13} />
        </Link>
      </div>

      {/* Products List */}
      <div className="my-3 divide-y divide-border/40">
        {activeProducts.map((prod, idx) => {
          const percent = (prod.revenue / maxRevenue) * 100;
          const isCritical = prod.stock <= prod.stockMin && prod.category !== 'Serviços Técnicos';

          return (
            <div key={prod.code} className="py-3.5 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-2 bg-brand-200 text-xs font-extrabold text-fg-secondary">
                    #{idx + 1}
                  </span>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-tgph-2 font-bold text-fg-primary truncate">
                        {prod.name}
                      </span>
                      <span
                        className={cn(
                          'rounded px-1.5 py-0.2 text-[10px] font-black',
                          prod.curve === 'A'
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                            : 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
                        )}
                      >
                        Curva {prod.curve}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-fg-muted mt-0.5">
                      <span>Cód: {prod.code}</span>
                      <span>•</span>
                      <span>{prod.category}</span>
                      <span>•</span>
                      <span className={cn(isCritical && 'font-bold text-rose-600 dark:text-rose-400')}>
                        Estoque: {prod.category === 'Serviços Técnicos' ? 'Ilimitado' : `${prod.stock} un`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-tgph-2 font-extrabold text-fg-primary tabular-nums">
                    {brl(prod.revenue, false)}
                  </p>
                  <p className="text-[11px] text-emerald-600 font-semibold">
                    {prod.unitsSold} un • Margem {prod.margin}%
                  </p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="h-1.5 w-full rounded-full bg-brand-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0284c7] via-[#38bdf8] to-[#00e5ff] transition-all duration-500 shadow-xs"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="pt-3 border-t border-border/50 flex items-center justify-between text-[11px] text-fg-muted">
        <span>* Curva A responde por 78.2% da receita total</span>
        <span className="font-semibold text-fg-primary">5 de 104 cadastrados</span>
      </div>
    </div>
  );
}

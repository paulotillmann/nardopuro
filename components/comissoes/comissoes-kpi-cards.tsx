'use client';

import * as React from 'react';
import {
  DollarSign,
  TrendingUp,
  Package,
  Award,
  Receipt,
  Users,
} from 'lucide-react';
import type { ComissaoKPIs } from './types';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';

interface ComissoesKpiCardsProps {
  kpis: ComissaoKPIs;
  isLoading?: boolean;
}

export function ComissoesKpiCards({ kpis, isLoading = false }: ComissoesKpiCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      
      {/* 1. Faturamento Liquidado */}
      <div className="rounded-xl border border-border/80 bg-surface p-4 shadow-xs transition-all hover:border-[#C7A05D]/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
            Faturamento Liquidado
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
            <DollarSign size={16} />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="font-sans text-2xl font-bold text-fg-primary tabular-nums">
            {isLoading ? '...' : formatCurrencyBRL(kpis.totalFaturadoPago)}
          </span>
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-fg-muted">
          <Receipt size={12} className="text-[#C7A05D]" />
          <span>
            <strong className="text-fg-primary">{kpis.qtdTitulosPagos}</strong> títulos quitados
          </span>
        </div>
      </div>

      {/* 2. Custo dos Produtos */}
      <div className="rounded-xl border border-border/80 bg-surface p-4 shadow-xs transition-all hover:border-border">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
            Custo das Mercadorias
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-subtle text-fg-muted border border-border">
            <Package size={16} />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="font-sans text-2xl font-bold text-fg-secondary tabular-nums">
            {isLoading ? '...' : formatCurrencyBRL(kpis.custoTotalMercadoria)}
          </span>
        </div>
        <div className="mt-1 text-xs text-fg-muted">
          Custo proporcional dos itens vendidos
        </div>
      </div>

      {/* 3. Lucro Bruto Real */}
      <div className="rounded-xl border border-emerald-500/30 bg-surface p-4 shadow-xs transition-all hover:border-emerald-500/50">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Lucro Bruto Real
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
            <TrendingUp size={16} />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="font-sans text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {isLoading ? '...' : formatCurrencyBRL(kpis.lucroBrutoTotal)}
          </span>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-500/10 px-2 py-0.5 rounded-full">
            {kpis.margemMediaGeral.toFixed(1)}% margem
          </span>
        </div>
        <div className="mt-1 text-xs text-fg-muted">
          Base real para aplicação da comissão
        </div>
      </div>

      {/* 4. Total de Comissões a Pagar */}
      <div className="rounded-xl border border-[#C7A05D]/40 bg-[#C7A05D]/5 p-4 shadow-xs transition-all hover:border-[#C7A05D]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#A3814C] dark:text-[#EAC881]">
            Comissões a Pagar
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C7A05D]/20 text-[#A3814C] border border-[#C7A05D]/30">
            <Award size={16} />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="font-sans text-2xl font-bold text-[#A3814C] dark:text-[#EAC881] tabular-nums">
            {isLoading ? '...' : formatCurrencyBRL(kpis.totalComissoes)}
          </span>
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-fg-muted">
          <Users size={12} className="text-[#C7A05D]" />
          <span>
            <strong className="text-fg-primary">{kpis.qtdVendedoresAtivos}</strong> vendedores comissionados
          </span>
        </div>
      </div>

    </div>
  );
}

'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  FileText,
  Search,
  ExternalLink,
  ChevronRight,
  Filter,
  CheckCircle2,
  Clock,
  Ban,
  ArrowUpRight,
} from 'lucide-react';
import { brl, dateBR } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

import { DashboardRecentSale } from '@/app/actions/dashboard';

interface SaleItem {
  id: string;
  code: string;
  clientName: string;
  clientDoc: string;
  date: string;
  time: string;
  amount: number;
  status: 'Aberto' | 'Fechado' | 'Faturado' | 'Cancelado';
  seller: string;
  itemsCount?: number;
}

export interface RecentSalesTableProps {
  sales?: DashboardRecentSale[];
  periodBadge?: string;
}

export function RecentSalesTable({
  sales = [],
  periodBadge,
}: RecentSalesTableProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('todos');

  const activeSales = sales || [];

  const filteredSales = activeSales.filter((sale) => {
    const matchesSearch =
      sale.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.code.includes(searchTerm) ||
      sale.seller.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'todos' || sale.status.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: SaleItem['status']) => {
    switch (status) {
      case 'Aberto':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-gold-50 text-brand-gold-800 border border-brand-gold-300 dark:bg-brand-gold-900/40 dark:text-brand-gold-200 dark:border-brand-gold-700 px-2.5 py-0.5 text-xs font-semibold">
            <Clock size={11} />
            Aberto
          </span>
        );
      case 'Fechado':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-info-bg text-info border border-info/20 px-2.5 py-0.5 text-xs font-semibold">
            <Clock size={11} />
            Fechado
          </span>
        );
      case 'Faturado':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold">
            <CheckCircle2 size={11} />
            Faturado
          </span>
        );
      case 'Cancelado':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-danger-bg text-danger border border-danger/20 px-2.5 py-0.5 text-xs font-semibold">
            <Ban size={11} />
            Cancelado
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col justify-between rounded-xl border border-border bg-surface p-5 sm:p-6 shadow-xs">
      {/* Header with Search & Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/50">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-sans text-base sm:text-lg font-bold text-fg-primary">
              Últimas Vendas &amp; Orçamentos
            </h2>
          </div>
          <p className="text-xs text-fg-muted mt-0.5">
            Documentos comerciais e movimentações recentes emitidos no sistema
          </p>
        </div>

        {/* Filters and Search Bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Quick Search */}
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
            <input
              type="text"
              placeholder="Buscar cliente, cód..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-8.5 w-44 sm:w-56 rounded-md border border-border bg-surface pl-8 pr-3 text-xs text-fg-primary placeholder:text-fg-muted focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20"
            />
          </div>

          {/* Status Tabs */}
          <div className="flex items-center rounded-lg bg-brand-100 p-0.5 border border-border text-xs">
            {['todos', 'Aberto', 'Fechado', 'Faturado'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-semibold transition-all capitalize cursor-pointer',
                  statusFilter === status
                    ? 'bg-surface text-fg-primary shadow-xs font-bold border border-border-strong/60'
                    : 'text-fg-muted hover:text-fg-primary',
                )}
              >
                {status}
              </button>
            ))}
          </div>

          <Link
            href="/pre-venda"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:text-brand-primary-dark transition-colors ml-1"
          >
            Ver todas <ChevronRight size={13} />
          </Link>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border/70 bg-surface-subtle text-fg-muted text-[11px] font-semibold uppercase tracking-wider">
              <th className="py-2.5 px-3">Venda / Data</th>
              <th className="py-2.5 px-3">Cliente</th>
              <th className="py-2.5 px-3">Vendedor</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3 text-right">Valor Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {filteredSales.map((sale) => (
              <tr
                key={sale.id}
                className="group hover:bg-brand-50 transition-colors"
              >
                {/* Code & Date */}
                <td className="py-2.5 px-3 whitespace-nowrap">
                  <span className="font-mono text-xs font-bold text-brand-primary block">
                    #{sale.code}
                  </span>
                  <span className="text-[11px] text-fg-muted">
                    {dateBR(sale.date)} • {sale.time}
                  </span>
                </td>

                {/* Client */}
                <td className="py-2.5 px-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-fg-secondary">
                      {sale.clientName.charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-fg-primary truncate uppercase" title={sale.clientName}>
                        {sale.clientName}
                      </p>
                      <p className="text-[11px] text-fg-muted font-mono">{sale.clientDoc}</p>
                    </div>
                  </div>
                </td>

                {/* Seller */}
                <td className="py-2.5 px-3 text-xs font-medium text-fg-secondary whitespace-nowrap uppercase">
                  {sale.seller}
                </td>

                {/* Status */}
                <td className="py-2.5 px-3 whitespace-nowrap">
                  {getStatusBadge(sale.status)}
                </td>

                {/* Amount & Quick Action */}
                <td className="py-2.5 px-3 text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1.5">
                    <span className="font-sans text-xs sm:text-sm font-bold text-fg-primary tabular-nums">
                      {brl(sale.amount, false)}
                    </span>
                    <Link
                      href={`/pre-venda?id=${sale.code}`}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-md text-fg-muted hover:bg-brand-100 hover:text-brand-primary transition-colors"
                      title="Visualizar pedido"
                    >
                      <ArrowUpRight size={13} />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredSales.length === 0 && (
        <div className="py-12 text-center text-fg-muted text-xs">
          <div className="flex flex-col items-center justify-center">
            <div className="rounded-full bg-brand-100 p-3 mb-2 text-fg-muted/60">
              <FileText size={24} />
            </div>
            <p className="text-sm font-semibold text-fg-primary">Nenhuma venda encontrada</p>
            <p className="text-xs text-fg-muted mt-1">
              {searchTerm || statusFilter !== 'todos'
                ? 'Nenhum resultado para os filtros aplicados'
                : 'Nenhuma venda ou orçamento registrado no período'}
            </p>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="pt-3 border-t border-border/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-fg-muted">
        <span>
          Exibindo {filteredSales.length} {filteredSales.length === 1 ? 'venda' : 'vendas'}{' '}
          {activeSales.length !== filteredSales.length
            ? `(de ${activeSales.length} no período)`
            : 'no período'}
        </span>
        <div className="flex items-center gap-2">
          <span>Total Selecionado:</span>
          <strong className="text-sm font-bold text-fg-primary tabular-nums">
            {brl(filteredSales.reduce((acc, s) => acc + s.amount, 0), false)}
          </strong>
        </div>
      </div>
    </div>
  );
}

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

import { DashboardRecentSale } from '@/lib/dashboard-mock-data';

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

const DEFAULT_RECENT_SALES: SaleItem[] = [
  {
    id: '1',
    code: '0000000138',
    clientName: 'CLAYDSON CAMPOS ALMEIDA',
    clientDoc: '22.252.112/0001-89',
    date: '2026-08-22',
    time: '14:32',
    amount: 26150.0,
    status: 'Aberto',
    seller: 'OTÁVIO',
    itemsCount: 8,
  },
  {
    id: '2',
    code: '0000000144',
    clientName: 'CELMINAS LTDA',
    clientDoc: '04.892.100/0001-44',
    date: '2026-08-22',
    time: '15:10',
    amount: 90.0,
    status: 'Fechado',
    seller: 'OTÁVIO',
    itemsCount: 1,
  },
  {
    id: '3',
    code: '0000000145',
    clientName: 'ESTANCIA DO CUPIM CHOPERIA RESTAURANTE LTDA',
    clientDoc: '15.071.427/0001-32',
    date: '2026-08-23',
    time: '10:15',
    amount: 5480.0,
    status: 'Faturado',
    seller: 'MARIANA',
    itemsCount: 3,
  },
  {
    id: '4',
    code: '0000000146',
    clientName: 'UNIMED ARAGUARI COOPERATIVA DE TRABALHO',
    clientDoc: '00.640.115/0001-01',
    date: '2026-08-24',
    time: '11:45',
    amount: 14000.0,
    status: 'Faturado',
    seller: 'OTÁVIO',
    itemsCount: 5,
  },
  {
    id: '5',
    code: '0000000147',
    clientName: 'TGM COMERCIO E SERVICOS LTDA',
    clientDoc: '00.450.071/0001-11',
    date: '2026-08-25',
    time: '16:20',
    amount: 1550.0,
    status: 'Fechado',
    seller: 'CARLOS',
    itemsCount: 2,
  },
  {
    id: '6',
    code: '0000000148',
    clientName: 'SANTA CASA DE MISERICORDIA DE ARAGUARI',
    clientDoc: '00.680.119/0001-91',
    date: '2026-08-26',
    time: '09:05',
    amount: 5280.0,
    status: 'Aberto',
    seller: 'OTÁVIO',
    itemsCount: 4,
  },
];

export interface RecentSalesTableProps {
  sales?: DashboardRecentSale[];
  periodBadge?: string;
}

export function RecentSalesTable({
  sales = DEFAULT_RECENT_SALES,
  periodBadge,
}: RecentSalesTableProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('todos');

  const activeSales = sales && sales.length > 0 ? sales : DEFAULT_RECENT_SALES;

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
          <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/10 px-2.5 py-0.5 text-[9pt] font-bold lowercase text-sky-600 dark:text-sky-400">
            <Clock size={11} />
            Aberto
          </span>
        );
      case 'Fechado':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[9pt] font-bold lowercase text-amber-600 dark:text-amber-400">
            <Clock size={11} />
            Fechado
          </span>
        );
      case 'Faturado':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[9pt] font-bold lowercase text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 size={11} />
            Faturado
          </span>
        );
      case 'Cancelado':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-200 px-2.5 py-0.5 text-[9pt] font-bold lowercase text-fg-muted">
            <Ban size={11} />
            Cancelado
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col justify-between rounded-5 border border-border/80 bg-surface p-5 sm:p-6 shadow-1">
      {/* Header with Search & Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/50">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-tgph-4 font-bold text-fg-primary">
              Últimas Pré-vendas & Vendas
            </h2>
          </div>
          <p className="text-tgph-1 text-fg-muted mt-0.5">
            Documentos auxiliares e pedidos recentes emitidos no caixa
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
              className="h-8 w-44 sm:w-56 rounded-3 border border-border bg-surface-subtle pl-8 pr-3 text-xs text-fg-primary placeholder:text-fg-muted focus:border-accent-9"
            />
          </div>

          {/* Status Tabs */}
          <div className="flex items-center rounded-3 bg-brand-100 p-0.5 border border-border/40 text-xs">
            {['todos', 'Aberto', 'Fechado', 'Faturado'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={cn(
                  'rounded-2 px-2.5 py-1 font-semibold transition-all capitalize',
                  statusFilter === status
                    ? 'bg-surface text-fg-primary shadow-xs font-bold'
                    : 'text-fg-muted hover:text-fg-primary',
                )}
              >
                {status}
              </button>
            ))}
          </div>

          <Link
            href="/pre-venda"
            className="inline-flex items-center gap-1 text-xs font-semibold text-accent-9 hover:underline ml-1"
          >
            Ver todas <ChevronRight size={13} />
          </Link>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[9pt] uppercase">
          <thead>
            <tr className="border-b border-border/50 text-fg-muted text-[9pt] font-bold uppercase tracking-wider">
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
                className="group hover:bg-brand-100/60 transition-colors"
              >
                {/* Code & Date */}
                <td className="py-2.5 px-3 whitespace-nowrap">
                  <span className="font-mono text-[9pt] font-bold text-accent-9 block uppercase">
                    #{sale.code}
                  </span>
                  <span className="text-[9pt] text-fg-muted uppercase">
                    {dateBR(sale.date)} • {sale.time}
                  </span>
                </td>

                {/* Client */}
                <td className="py-2.5 px-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-full bg-brand-200 text-[9pt] font-bold text-fg-secondary">
                      {sale.clientName.charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[9pt] font-bold text-fg-primary truncate uppercase" title={sale.clientName}>
                        {sale.clientName}
                      </p>
                      <p className="text-[9pt] text-fg-muted font-mono uppercase">{sale.clientDoc}</p>
                    </div>
                  </div>
                </td>

                {/* Seller */}
                <td className="py-2.5 px-3 text-[9pt] font-bold text-fg-secondary whitespace-nowrap uppercase">
                  {sale.seller}
                </td>

                {/* Status */}
                <td className="py-2.5 px-3 whitespace-nowrap">
                  {getStatusBadge(sale.status)}
                </td>

                {/* Amount & Quick Action */}
                <td className="py-2.5 px-3 text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1.5">
                    <span className="font-display text-[9pt] font-extrabold text-fg-primary tabular-nums uppercase">
                      {brl(sale.amount, false)}
                    </span>
                    <Link
                      href={`/pre-venda?id=${sale.code}`}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-2 text-fg-muted hover:bg-brand-200 hover:text-accent-9 transition-colors"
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
        <div className="py-8 text-center text-fg-muted text-xs">
          Nenhuma venda encontrada com os filtros selecionados.
        </div>
      )}

      {/* Footer */}
      <div className="pt-3 border-t border-border/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-fg-muted">
        <span>Exibindo {filteredSales.length} de 142 vendas registradas no mês</span>
        <div className="flex items-center gap-3">
          <span>Total Selecionado:</span>
          <strong className="text-tgph-2 font-bold text-fg-primary">
            {brl(filteredSales.reduce((acc, s) => acc + s.amount, 0), false)}
          </strong>
        </div>
      </div>
    </div>
  );
}

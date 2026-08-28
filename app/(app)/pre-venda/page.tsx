'use client';

import * as React from 'react';
import {
  FileText,
  Plus,
  Search,
  Filter,
  Download,
  Sparkles,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileCheck,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function PreVendaPage() {
  const [search, setSearch] = React.useState('');

  const QUOTES_SAMPLE = [
    {
      id: '1',
      number: 'ORC-2026-0492',
      customer: 'TechSul Soluções em TI Ltda',
      date: '26/08/2026 15:40',
      seller: 'Marcos Vinícius',
      itemsCount: 6,
      total: 'R$ 18.450,00',
      status: 'Aguardando Aprovação',
    },
    {
      id: '2',
      number: 'ORC-2026-0491',
      customer: 'Hospital Regional São Lucas',
      date: '26/08/2026 14:15',
      seller: 'Juliana Santos',
      itemsCount: 12,
      total: 'R$ 54.200,00',
      status: 'Aprovado',
    },
    {
      id: '3',
      number: 'ORC-2026-0490',
      customer: 'Mercado & Conveniência Silva',
      date: '26/08/2026 11:30',
      seller: 'Lucas Antunes',
      itemsCount: 3,
      total: 'R$ 3.890,00',
      status: 'Faturado / Convertido',
    },
    {
      id: '4',
      number: 'ORC-2026-0489',
      customer: 'Alexandre Moreira de Oliveira',
      date: '25/08/2026 18:20',
      seller: 'Balcão TI Informática',
      itemsCount: 2,
      total: 'R$ 1.250,00',
      status: 'Aprovado',
    },
  ];

  const filteredQuotes = QUOTES_SAMPLE.filter(
    (q) =>
      q.number.toLowerCase().includes(search.toLowerCase()) ||
      q.customer.toLowerCase().includes(search.toLowerCase()) ||
      q.seller.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300">
      <PageHeader
        title="Pré-venda & Orçamentos"
        subtitle="Emissão rápida de propostas comerciais, pedidos balcão e cotações"
        icon={FileText}
        breadcrumbs={[
          { label: 'Início', href: '/dashboard' },
          { label: 'Vendas' },
          { label: 'Pré-venda & Orçamentos' },
        ]}
        actions={
          <Button className="gap-2">
            <Plus size={16} />
            <span>Novo Orçamento (F9)</span>
          </Button>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Orçamentos Emitidos (Mês)</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">184 Propostas</span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              +18% vs mês ant.
            </span>
          </div>
        </div>
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Volume Total em Negociação</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">R$ 382.400</span>
            <span className="text-[11px] font-semibold text-fg-muted">pipeline de vendas</span>
          </div>
        </div>
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Taxa de Conversão em Venda</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-emerald-600">68.4%</span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              Meta: 65%
            </span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-4 bg-surface p-3 border border-border/80 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <Input
            placeholder="Buscar por número, cliente ou vendedor..."
            className="pl-9 h-9 text-xs"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs text-fg-secondary">
            <Filter size={14} />
            <span>Filtrar Status</span>
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs text-fg-secondary">
            <Download size={14} />
            <span>Exportar Propostas</span>
          </Button>
        </div>
      </div>

      {/* Quotes Table */}
      <div className="rounded-5 border border-border/80 bg-surface shadow-1 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[9pt] uppercase">
            <thead className="bg-brand-100/60 border-b border-border text-fg-muted font-bold uppercase tracking-wider text-[9pt]">
              <tr>
                <th className="px-5 py-3">Número / Proposta</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Data / Hora</th>
                <th className="px-4 py-3">Vendedor</th>
                <th className="px-4 py-3 text-center">Qtd. Itens</th>
                <th className="px-4 py-3 text-right">Valor Total</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredQuotes.map((q) => (
                <tr key={q.id} className="hover:bg-brand-100/40 transition-colors">
                  <td className="px-5 py-3 font-bold font-mono text-fg-primary text-[9pt] uppercase">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6.5 w-6.5 items-center justify-center rounded-2 bg-brand-200 text-fg-secondary shrink-0">
                        <FileText size={13} />
                      </div>
                      <span>{q.number}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-bold text-fg-primary text-[9pt] uppercase">{q.customer}</td>
                  <td className="px-4 py-3 text-fg-muted text-[9pt] uppercase">{q.date}</td>
                  <td className="px-4 py-3 text-fg-secondary text-[9pt] uppercase">{q.seller}</td>
                  <td className="px-4 py-3 text-center text-fg-secondary font-medium text-[9pt] uppercase">{q.itemsCount} ITENS</td>
                  <td className="px-4 py-3 text-right font-bold text-fg-primary text-[9pt] uppercase">{q.total}</td>
                  <td className="px-4 py-3 text-center">
                    {q.status === 'Faturado / Convertido' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[9pt] font-bold lowercase text-emerald-600 dark:text-emerald-400">
                        <FileCheck size={11} />
                        {q.status}
                      </span>
                    ) : q.status === 'Aprovado' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/10 px-2.5 py-0.5 text-[9pt] font-bold lowercase text-sky-600 dark:text-sky-400">
                        <CheckCircle2 size={11} />
                        {q.status}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[9pt] font-bold lowercase text-amber-600 dark:text-amber-400">
                        <Clock size={11} />
                        {q.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

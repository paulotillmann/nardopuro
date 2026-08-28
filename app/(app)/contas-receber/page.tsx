'use client';

import * as React from 'react';
import {
  ArrowDownCircle,
  Plus,
  Search,
  Filter,
  Download,
  Calendar,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ContasReceberPage() {
  const [search, setSearch] = React.useState('');

  const RECEIVABLES_SAMPLE = [
    {
      id: '1',
      title: 'DUP-014280/01',
      customer: 'TechSul Soluções em TI Ltda',
      dueDate: '10/09/2026',
      amount: 'R$ 9.225,00',
      paymentMethod: 'Boleto Bancário Itaú',
      status: 'A Vencer',
    },
    {
      id: '2',
      title: 'DUP-014280/02',
      customer: 'TechSul Soluções em TI Ltda',
      dueDate: '10/10/2026',
      amount: 'R$ 9.225,00',
      paymentMethod: 'Boleto Bancário Itaú',
      status: 'A Vencer',
    },
    {
      id: '3',
      title: 'DUP-014279/01',
      customer: 'Hospital Regional São Lucas',
      dueDate: '25/08/2026',
      amount: 'R$ 54.200,00',
      paymentMethod: 'Transferência PIX',
      status: 'Liquidado',
    },
    {
      id: '4',
      title: 'DUP-014190/01',
      customer: 'Distribuidora Atlântica Ltda',
      dueDate: '15/08/2026',
      amount: 'R$ 6.450,00',
      paymentMethod: 'Boleto Bancário Bradesco',
      status: 'Em Atraso',
    },
  ];

  const filteredReceivables = RECEIVABLES_SAMPLE.filter(
    (r) =>
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.customer.toLowerCase().includes(search.toLowerCase()) ||
      r.paymentMethod.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300">
      <PageHeader
        title="Contas a Receber"
        subtitle="Controle de duplicatas, liquidações bancárias e inadimplência de clientes"
        icon={ArrowDownCircle}
        badge="Financeiro"
        badgeVariant="emerald"
        breadcrumbs={[
          { label: 'Início', href: '/dashboard' },
          { label: 'Financeiro' },
          { label: 'Contas a Receber' },
        ]}
        actions={
          <Button className="gap-2">
            <Plus size={16} />
            <span>Novo Título / Duplicata</span>
          </Button>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-4">
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Total a Receber (Mês)</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">R$ 106.890</span>
          </div>
        </div>
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Recebidos no Período</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-emerald-600">R$ 82.400</span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              77% liquidado
            </span>
          </div>
        </div>
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">A Vencer</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">R$ 18.040</span>
            <span className="text-[11px] font-semibold text-fg-muted">em dia</span>
          </div>
        </div>
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Inadimplência / Atraso</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-rose-600">R$ 6.450</span>
            <span className="text-[11px] font-semibold text-rose-600 bg-rose-500/10 px-2 py-0.5 rounded-full">
              1 título
            </span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-4 bg-surface p-3 border border-border/80 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <Input
            placeholder="Buscar por duplicata, cliente ou banco..."
            className="pl-9 h-9 text-xs"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs text-fg-secondary">
            <Filter size={14} />
            <span>Status</span>
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs text-fg-secondary">
            <Download size={14} />
            <span>Relatório CNAB</span>
          </Button>
        </div>
      </div>

      {/* Receivables Table */}
      <div className="rounded-5 border border-border/80 bg-surface shadow-1 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[9pt] uppercase">
            <thead className="bg-brand-100/60 border-b border-border text-fg-muted font-bold uppercase tracking-wider text-[9pt]">
              <tr>
                <th className="px-5 py-3">Duplicata / Título</th>
                <th className="px-4 py-3">Cliente / Devedor</th>
                <th className="px-4 py-3">Data Vencimento</th>
                <th className="px-4 py-3">Forma de Pagamento</th>
                <th className="px-4 py-3 text-right">Valor Nominal</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredReceivables.map((r) => (
                <tr key={r.id} className="hover:bg-brand-100/40 transition-colors">
                  <td className="px-5 py-3 font-bold font-mono text-fg-primary text-[9pt] uppercase">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6.5 w-6.5 items-center justify-center rounded-2 bg-emerald-500/10 text-emerald-600 shrink-0">
                        <ArrowDownCircle size={13} />
                      </div>
                      <span>{r.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-bold text-fg-primary text-[9pt] uppercase">{r.customer}</td>
                  <td className="px-4 py-3 text-fg-secondary font-medium text-[9pt] uppercase">{r.dueDate}</td>
                  <td className="px-4 py-3 text-fg-muted text-[9pt] uppercase">{r.paymentMethod}</td>
                  <td className="px-4 py-3 text-right font-bold text-fg-primary text-[9pt] uppercase">{r.amount}</td>
                  <td className="px-4 py-3 text-center">
                    {r.status === 'Liquidado' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[9pt] font-bold lowercase text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 size={11} />
                        {r.status}
                      </span>
                    ) : r.status === 'Em Atraso' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2.5 py-0.5 text-[9pt] font-bold lowercase text-rose-600 dark:text-rose-400">
                        <AlertCircle size={11} />
                        {r.status}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/10 px-2.5 py-0.5 text-[9pt] font-bold lowercase text-sky-600 dark:text-sky-400">
                        <Clock size={11} />
                        {r.status}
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

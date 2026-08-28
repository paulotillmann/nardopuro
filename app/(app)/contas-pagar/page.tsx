'use client';

import * as React from 'react';
import {
  ArrowUpCircle,
  Plus,
  Search,
  Filter,
  Download,
  Calendar,
  Building2,
  AlertCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ContasPagarPage() {
  const [search, setSearch] = React.useState('');

  const PAYABLES_SAMPLE = [
    {
      id: '1',
      title: 'NF-e 048.912 / Fornecedor',
      supplier: 'Aldo Componentes Eletrônicos S/A',
      dueDate: '05/09/2026',
      amount: 'R$ 42.800,00',
      category: 'Compra de Mercadorias',
      status: 'Aberto',
    },
    {
      id: '2',
      title: 'NF-e 019.231 / Distribuidora',
      supplier: 'SND Distribuição de Informática Ltda',
      dueDate: '12/09/2026',
      amount: 'R$ 28.400,00',
      category: 'Notebooks & Monitores',
      status: 'Aberto',
    },
    {
      id: '3',
      title: 'FAT-2026-08 / Energia Elétrica',
      supplier: 'CEEE Equatorial Energia',
      dueDate: '20/08/2026',
      amount: 'R$ 3.420,00',
      category: 'Despesas Fixas',
      status: 'Pago',
    },
    {
      id: '4',
      title: 'TRIB-2026-08 / Simples Nacional',
      supplier: 'Receita Federal do Brasil (DAS)',
      dueDate: '20/09/2026',
      amount: 'R$ 14.890,00',
      category: 'Impostos & Tributos',
      status: 'Aberto',
    },
  ];

  const filteredPayables = PAYABLES_SAMPLE.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.supplier.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300">
      <PageHeader
        title="Contas a Pagar"
        subtitle="Gestão de compromissos financeiros, compras de fornecedores e tributos"
        icon={ArrowUpCircle}
        badge="Financeiro"
        badgeVariant="amber"
        breadcrumbs={[
          { label: 'Início', href: '/dashboard' },
          { label: 'Financeiro' },
          { label: 'Contas a Pagar' },
        ]}
        actions={
          <Button className="gap-2">
            <Plus size={16} />
            <span>Nova Conta a Pagar</span>
          </Button>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-4">
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Total a Pagar (Mês)</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">R$ 89.510</span>
          </div>
        </div>
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Pagos no Período</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-emerald-600">R$ 3.420</span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              Em dia
            </span>
          </div>
        </div>
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Previsão Próximos 15 dias</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">R$ 71.200</span>
            <span className="text-[11px] font-semibold text-fg-muted">Fornecedores</span>
          </div>
        </div>
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Contas Vencidas</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-emerald-600">R$ 0,00</span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              Nenhum atraso
            </span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-4 bg-surface p-3 border border-border/80 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <Input
            placeholder="Buscar por fatura, fornecedor ou categoria..."
            className="pl-9 h-9 text-xs"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs text-fg-secondary">
            <Filter size={14} />
            <span>Categorias</span>
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs text-fg-secondary">
            <Download size={14} />
            <span>Fluxo Projetado</span>
          </Button>
        </div>
      </div>

      {/* Payables Table */}
      <div className="rounded-5 border border-border/80 bg-surface shadow-1 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[9pt] uppercase">
            <thead className="bg-brand-100/60 border-b border-border text-fg-muted font-bold uppercase tracking-wider text-[9pt]">
              <tr>
                <th className="px-5 py-3">Documento / Fatura</th>
                <th className="px-4 py-3">Favorecido / Fornecedor</th>
                <th className="px-4 py-3">Categoria</th>
                <th className="px-4 py-3">Data Vencimento</th>
                <th className="px-4 py-3 text-right">Valor a Pagar</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredPayables.map((p) => (
                <tr key={p.id} className="hover:bg-brand-100/40 transition-colors">
                  <td className="px-5 py-3 font-bold font-mono text-fg-primary text-[9pt] uppercase">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6.5 w-6.5 items-center justify-center rounded-2 bg-amber-500/10 text-amber-600 shrink-0">
                        <ArrowUpCircle size={13} />
                      </div>
                      <span>{p.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-bold text-fg-primary text-[9pt] uppercase">{p.supplier}</td>
                  <td className="px-4 py-3 text-fg-secondary text-[9pt] uppercase">{p.category}</td>
                  <td className="px-4 py-3 text-fg-secondary font-medium text-[9pt] uppercase">{p.dueDate}</td>
                  <td className="px-4 py-3 text-right font-bold text-fg-primary text-[9pt] uppercase">{p.amount}</td>
                  <td className="px-4 py-3 text-center">
                    {p.status === 'Pago' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[9pt] font-bold lowercase text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 size={11} />
                        {p.status}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[9pt] font-bold lowercase text-amber-600 dark:text-amber-400">
                        <Clock size={11} />
                        {p.status}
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

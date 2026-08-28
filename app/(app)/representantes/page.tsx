'use client';

import * as React from 'react';
import {
  UserCog,
  Plus,
  Search,
  Filter,
  Download,
  Award,
  TrendingUp,
  Percent,
  CheckCircle2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function RepresentantesPage() {
  const [search, setSearch] = React.useState('');

  const REPS_SAMPLE = [
    {
      id: '1',
      name: 'Marcos Vinícius Prado',
      region: 'Porto Alegre & Região Metropolitana',
      commission: '4.5%',
      salesMonth: 'R$ 142.500,00',
      target: 'R$ 120.000,00',
      achievement: '118.7%',
      status: 'Ativo',
    },
    {
      id: '2',
      name: 'Juliana Beatriz Santos',
      region: 'Serra Gaúcha & Caxias do Sul',
      commission: '5.0%',
      salesMonth: 'R$ 98.200,00',
      target: 'R$ 100.000,00',
      achievement: '98.2%',
      status: 'Ativo',
    },
    {
      id: '3',
      name: 'Lucas Antunes Silveira',
      region: 'Pelotas & Sul do Estado',
      commission: '4.0%',
      salesMonth: 'R$ 84.600,00',
      target: 'R$ 80.000,00',
      achievement: '105.7%',
      status: 'Ativo',
    },
  ];

  const filteredReps = REPS_SAMPLE.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.region.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300">
      <PageHeader
        title="Representantes Comerciais"
        subtitle="Gestão de vendedores, metas de vendas e controle de comissões"
        icon={UserCog}
        badge="Comercial"
        badgeVariant="accent"
        breadcrumbs={[
          { label: 'Início', href: '/dashboard' },
          { label: 'Cadastros' },
          { label: 'Representantes' },
        ]}
        actions={
          <Button className="gap-2">
            <Plus size={16} />
            <span>Novo Representante</span>
          </Button>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Equipe Comercial</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">14 Vendedores</span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              Ativos em campo
            </span>
          </div>
        </div>
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Faturamento da Equipe (Mês)</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">R$ 518.300</span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              106.8% da Meta
            </span>
          </div>
        </div>
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Total Comissões a Pagar</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-accent-9">R$ 23.323,50</span>
            <span className="text-[11px] font-semibold text-fg-muted">base de comissionamento</span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-4 bg-surface p-3 border border-border/80 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <Input
            placeholder="Buscar por nome ou região..."
            className="pl-9 h-9 text-xs"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs text-fg-secondary">
            <Filter size={14} />
            <span>Regiões</span>
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs text-fg-secondary">
            <Download size={14} />
            <span>Relatório de Comissões</span>
          </Button>
        </div>
      </div>

      {/* Representatives Table */}
      <div className="rounded-5 border border-border/80 bg-surface shadow-1 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[9pt] uppercase">
            <thead className="bg-brand-100/60 border-b border-border text-fg-muted font-bold uppercase tracking-wider text-[9pt]">
              <tr>
                <th className="px-5 py-3">Representante Comercial</th>
                <th className="px-4 py-3">Região de Atuação</th>
                <th className="px-4 py-3 text-center">Taxa Comissão</th>
                <th className="px-4 py-3 text-right">Vendas do Mês</th>
                <th className="px-4 py-3 text-right">Meta Estabelecida</th>
                <th className="px-4 py-3 text-center">Atingimento</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredReps.map((r) => (
                <tr key={r.id} className="hover:bg-brand-100/40 transition-colors">
                  <td className="px-5 py-3 font-medium text-fg-primary">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6.5 w-6.5 items-center justify-center rounded-2 bg-brand-200 text-fg-secondary shrink-0">
                        <UserCog size={13} />
                      </div>
                      <span className="font-bold text-fg-primary text-[9pt] uppercase tracking-tight">{r.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-fg-secondary text-[9pt] uppercase">{r.region}</td>
                  <td className="px-4 py-3 text-center font-bold text-accent-9 text-[9pt] uppercase">{r.commission}</td>
                  <td className="px-4 py-3 text-right font-bold text-fg-primary text-[9pt] uppercase">{r.salesMonth}</td>
                  <td className="px-4 py-3 text-right text-fg-muted text-[9pt] uppercase">{r.target}</td>
                  <td className="px-4 py-3 text-center font-bold text-emerald-600 dark:text-emerald-400 text-[9pt] uppercase">
                    {r.achievement}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[9pt] font-bold lowercase text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 size={11} />
                      {r.status}
                    </span>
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

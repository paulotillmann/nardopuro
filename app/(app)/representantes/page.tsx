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
  DollarSign,
  Target,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';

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
    {
      id: '4',
      name: 'Camila Fernandes Costa',
      region: 'Vale dos Sinos & Novo Hamburgo',
      commission: '4.5%',
      salesMonth: 'R$ 112.000,00',
      target: 'R$ 110.000,00',
      achievement: '101.8%',
      status: 'Ativo',
    },
    {
      id: '5',
      name: 'Eduardo Martins Rocha',
      region: 'Passo Fundo & Planalto Médio',
      commission: '5.0%',
      salesMonth: 'R$ 81.000,00',
      target: 'R$ 90.000,00',
      achievement: '90.0%',
      status: 'Ativo',
    },
  ];

  const filteredReps = REPS_SAMPLE.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.region.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      <PageHeader
        title="Representantes Comerciais"
        subtitle="Gestão de vendedores, metas de vendas e controle de comissões"
        icon={UserCog}
        badge="Comercial"
        badgeVariant="gold"
        breadcrumbs={[
          { label: 'Início', href: '/dashboard' },
          { label: 'Cadastros' },
          { label: 'Representantes' },
        ]}
        actions={
          <Button variant="primary" className="gap-2">
            <Plus size={16} />
            <span>Novo Representante</span>
          </Button>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="rounded-xl border border-border/80 bg-surface py-3 px-4 sm:py-3.5 sm:px-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-fg-muted uppercase tracking-wider leading-none">Equipe Comercial</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
              <Users size={14} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-sans text-2xl font-bold text-fg-primary tabular-nums leading-none">14 Vendedores</span>
            <span className="text-[11px] font-semibold text-[#2E7D5B] bg-[#2E7D5B]/10 px-2 py-0.5 rounded-full border border-[#2E7D5B]/20 leading-none">
              Ativos em campo
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-border/80 bg-surface py-3 px-4 sm:py-3.5 sm:px-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-fg-muted uppercase tracking-wider leading-none">Faturamento da Equipe (Mês)</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
              <TrendingUp size={14} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-sans text-2xl font-bold text-fg-primary tabular-nums leading-none">R$ 518.300,00</span>
            <span className="text-[11px] font-semibold text-[#2E7D5B] bg-[#2E7D5B]/10 px-2 py-0.5 rounded-full border border-[#2E7D5B]/20 leading-none">
              106.8% da Meta
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-border/80 bg-surface py-3 px-4 sm:py-3.5 sm:px-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-fg-muted uppercase tracking-wider leading-none">Total Comissões a Pagar</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
              <DollarSign size={14} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-sans text-2xl font-bold text-[#C7A05D] tabular-nums leading-none">R$ 23.323,50</span>
            <span className="text-[11px] font-medium text-fg-muted leading-none">base comissionada</span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl bg-surface p-4 border border-border/80 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <input
            placeholder="Buscar por nome ou região..."
            className="h-9 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-fg-primary placeholder:text-fg-muted focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <Button variant="outline" size="sm" className="gap-1.5">
            <Filter size={13} />
            <span>Regiões</span>
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Download size={13} />
            <span>Relatório de Comissões</span>
          </Button>
        </div>
      </div>

      {/* Desktop Representatives Table */}
      <div className="hidden md:block rounded-xl border border-border/80 bg-surface shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-border/80 bg-surface-subtle text-xs font-bold uppercase tracking-wider text-fg-secondary">
                <th className="px-3.5 py-2.5">Representante Comercial</th>
                <th className="px-3.5 py-2.5">Região de Atuação</th>
                <th className="px-3.5 py-2.5 text-center">Comissão</th>
                <th className="px-3.5 py-2.5 text-right">Vendas do Mês</th>
                <th className="px-3.5 py-2.5 text-right">Meta Estabelecida</th>
                <th className="px-3.5 py-2.5 text-center">Atingimento</th>
                <th className="px-3.5 py-2.5 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 text-[13.5px]">
              {filteredReps.map((r) => {
                const achievementNum = parseFloat(r.achievement);
                const isOverTarget = achievementNum >= 100;

                return (
                  <tr key={r.id} className="hover:bg-brand-50/80 transition-colors">
                    <td className="px-3.5 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] shrink-0 border border-[#C7A05D]/20">
                          <UserCog size={14} />
                        </div>
                        <span className="font-bold text-fg-primary uppercase text-[13.5px]">{r.name}</span>
                      </div>
                    </td>
                    <td className="px-3.5 py-2.5 text-fg-secondary uppercase text-[13.5px]">{r.region}</td>
                    <td className="px-3.5 py-2.5 text-center font-bold font-mono text-[#C7A05D] tabular-nums text-[13.5px]">{r.commission}</td>
                    <td className="px-3.5 py-2.5 text-right font-bold font-mono text-fg-primary tabular-nums text-[13.5px]">{r.salesMonth}</td>
                    <td className="px-3.5 py-2.5 text-right font-mono text-fg-secondary tabular-nums text-[13.5px]">{r.target}</td>
                    <td className="px-3.5 py-2.5 text-center">
                      <span className={`font-bold font-mono text-xs tabular-nums ${isOverTarget ? 'text-[#2E7D5B]' : 'text-[#A86F18]'}`}>
                        {r.achievement}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-center">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#2E7D5B]/10 px-2.5 py-0.5 text-xs font-bold text-[#2E7D5B] border border-[#2E7D5B]/20">
                        <CheckCircle2 size={11} />
                        {r.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card List (< 768px) */}
      <div className="md:hidden space-y-3">
        {filteredReps.map((r) => {
          const achievementNum = parseFloat(r.achievement);
          const isOverTarget = achievementNum >= 100;

          return (
            <div
              key={r.id}
              className="p-4 rounded-xl border border-border/80 bg-surface shadow-xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] shrink-0 border border-[#C7A05D]/20">
                    <UserCog size={14} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-xs text-fg-primary uppercase truncate">{r.name}</h4>
                    <p className="text-[11px] text-fg-muted truncate">{r.region}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#2E7D5B]/10 px-2 py-0.5 text-[10px] font-bold text-[#2E7D5B] border border-[#2E7D5B]/20 shrink-0">
                  <CheckCircle2 size={10} /> {r.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-border/40">
                <div>
                  <span className="text-fg-muted block">Vendas do Mês:</span>
                  <span className="font-mono font-bold text-fg-primary tabular-nums">{r.salesMonth}</span>
                </div>
                <div>
                  <span className="text-fg-muted block">Meta:</span>
                  <span className="font-mono text-fg-muted tabular-nums">{r.target}</span>
                </div>
                <div>
                  <span className="text-fg-muted block">Comissão:</span>
                  <span className="font-mono font-bold text-[#C7A05D] tabular-nums">{r.commission}</span>
                </div>
                <div>
                  <span className="text-fg-muted block">Atingimento:</span>
                  <span className={`font-mono font-bold tabular-nums ${isOverTarget ? 'text-[#2E7D5B]' : 'text-[#A86F18]'}`}>
                    {r.achievement}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

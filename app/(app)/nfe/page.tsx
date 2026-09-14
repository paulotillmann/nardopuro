'use client';

import * as React from 'react';
import {
  Receipt,
  Plus,
  Search,
  Filter,
  Download,
  FileCheck2,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function NfePage() {
  const [search, setSearch] = React.useState('');

  const INVOICES_SAMPLE = [
    {
      id: '1',
      number: 'NF-e 000.014.280',
      series: '1',
      customer: 'TechSul Soluções em TI Ltda',
      issuedAt: '26/08/2026 16:10',
      total: 'R$ 18.450,00',
      accessKey: '4326 0814 2859 0100 0144 5500 1000 0142 8019 8234 1120',
      status: 'Autorizada SEFAZ',
      protocol: '143260098124991',
    },
    {
      id: '2',
      number: 'NF-e 000.014.279',
      series: '1',
      customer: 'Hospital Regional São Lucas',
      issuedAt: '26/08/2026 14:45',
      total: 'R$ 54.200,00',
      accessKey: '4326 0802 4913 3200 0188 5500 1000 0142 7919 8234 1119',
      status: 'Autorizada SEFAZ',
      protocol: '143260098124880',
    },
    {
      id: '3',
      number: 'NF-e 000.014.278',
      series: '1',
      customer: 'Mercado & Conveniência Silva',
      issuedAt: '26/08/2026 12:00',
      total: 'R$ 3.890,00',
      accessKey: '4326 0833 1098 4500 0112 5500 1000 0142 7819 8234 1118',
      status: 'Autorizada SEFAZ',
      protocol: '143260098124775',
    },
  ];

  const filteredInvoices = INVOICES_SAMPLE.filter(
    (i) =>
      i.number.toLowerCase().includes(search.toLowerCase()) ||
      i.customer.toLowerCase().includes(search.toLowerCase()) ||
      i.protocol.includes(search),
  );

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300">
      <PageHeader
        title="Emissão NF-e & Fiscal"
        subtitle="Gerenciamento e emissão de notas fiscais eletrônicas, cupons fiscais e MDF-e"
        icon={Receipt}
        badge="SEFAZ Online"
        badgeVariant="emerald"
        breadcrumbs={[
          { label: 'Início', href: '/dashboard' },
          { label: 'Vendas' },
          { label: 'Emissão NF-e' },
        ]}
        actions={
          <Button className="gap-2">
            <Plus size={16} />
            <span>Emitir Nova NF-e</span>
          </Button>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Notas Emitidas (Mês)</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">312 NF-e</span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              100% transmitidas
            </span>
          </div>
        </div>
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Valor Total Faturado</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">R$ 648.950</span>
            <span className="text-[11px] font-semibold text-fg-muted">base de cálculo fiscal</span>
          </div>
        </div>
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Status do Webservice SEFAZ</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-emerald-600">Disponível</span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              Latência 42ms
            </span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl bg-surface p-4 border border-border/80 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <Input
            placeholder="Buscar por número da nota, cliente ou protocolo..."
            className="pl-9 h-9 text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <Button variant="outline" size="sm" className="gap-1.5">
            <Filter size={13} />
            <span>Série / Período</span>
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Download size={13} />
            <span>Baixar XMLs em Lote</span>
          </Button>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="rounded-xl border border-border/80 bg-surface shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.5px]">
            <thead className="bg-surface-subtle border-b border-border/80 text-fg-secondary font-bold uppercase tracking-wider text-xs">
              <tr>
                <th className="px-3.5 py-2.5">Número / Série</th>
                <th className="px-3.5 py-2.5">Destinatário</th>
                <th className="px-3.5 py-2.5">Data / Hora Emissão</th>
                <th className="px-3.5 py-2.5 text-right">Valor Total</th>
                <th className="px-3.5 py-2.5">Protocolo de Autorização</th>
                <th className="px-3.5 py-2.5 text-center">Status SEFAZ</th>
                <th className="px-3.5 py-2.5 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 text-[13.5px]">
              {filteredInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-brand-50/80 transition-colors">
                  <td className="px-3.5 py-2.5 font-bold font-mono text-fg-primary text-[13.5px] uppercase">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 shrink-0 border border-emerald-500/20">
                        <FileCheck2 size={14} />
                      </div>
                      <span>{inv.number}</span>
                    </div>
                  </td>
                  <td className="px-3.5 py-2.5 font-bold text-fg-primary text-[13.5px] uppercase">{inv.customer}</td>
                  <td className="px-3.5 py-2.5 text-fg-secondary text-[13.5px] uppercase">{inv.issuedAt}</td>
                  <td className="px-3.5 py-2.5 text-right font-bold font-mono text-fg-primary text-[13.5px]">{inv.total}</td>
                  <td className="px-3.5 py-2.5 font-mono text-fg-secondary text-[13.5px]">{inv.protocol}</td>
                  <td className="px-3.5 py-2.5 text-center">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 size={11} />
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-3.5 py-2.5 text-center">
                    <Button variant="ghost" size="sm" className="h-7 px-2.5 text-xs font-bold text-[#C7A05D] gap-1 hover:underline">
                      <Download size={13} />
                      <span>DANFE</span>
                    </Button>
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

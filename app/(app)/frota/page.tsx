'use client';

import * as React from 'react';
import {
  Truck,
  Plus,
  Search,
  Filter,
  Download,
  MapPin,
  Fuel,
  Gauge,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function FrotaPage() {
  const [search, setSearch] = React.useState('');

  const FLEET_SAMPLE = [
    {
      id: '1',
      plate: 'IXZ-4E82',
      vehicle: 'Fiat Fiorino Endurance 1.4 EVO',
      driver: 'Rodrigo Medeiros',
      status: 'Em Trânsito',
      odometer: '48.250 km',
      fuel: '85%',
      route: 'Entregas Zona Norte / POA',
    },
    {
      id: '2',
      plate: 'JBL-9A14',
      vehicle: 'Renault Master Furgão L3H2',
      driver: 'Tiago Dornelles',
      status: 'Disponível',
      odometer: '92.110 km',
      fuel: '100%',
      route: 'Pátio Central Nardo Puro',
    },
    {
      id: '3',
      plate: 'KLO-2D99',
      vehicle: 'Chevrolet Montana 1.2 Turbo',
      driver: 'Mateus Silveira',
      status: 'Em Trânsito',
      odometer: '18.400 km',
      fuel: '60%',
      route: 'Atendimento Técnico Caxias do Sul',
    },
    {
      id: '4',
      plate: 'HYT-7B33',
      vehicle: 'Volkswagen Saveiro Robust 1.6',
      driver: 'Oficina Autorizada',
      status: 'Manutenção',
      odometer: '124.800 km',
      fuel: '40%',
      route: 'Revisão Preventiva Freios',
    },
  ];

  const filteredFleet = FLEET_SAMPLE.filter(
    (f) =>
      f.vehicle.toLowerCase().includes(search.toLowerCase()) ||
      f.plate.toLowerCase().includes(search.toLowerCase()) ||
      f.driver.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300">
      <PageHeader
        title="Controle de Frota & Logística"
        subtitle="Gestão de veículos corporativos, rotas de entregas e manutenções preventivas"
        icon={Truck}
        badge="Logística"
        badgeVariant="info"
        breadcrumbs={[
          { label: 'Início', href: '/dashboard' },
          { label: 'Logística' },
          { label: 'Frota' },
        ]}
        actions={
          <Button className="gap-2">
            <Plus size={16} />
            <span>Novo Veículo</span>
          </Button>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-4">
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Veículos na Frota</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">8 Unidades</span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              100% Rastreados
            </span>
          </div>
        </div>
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Em Rota de Entrega</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-sky-600">5 Veículos</span>
            <span className="text-[11px] font-semibold text-fg-muted">em trânsito</span>
          </div>
        </div>
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Disponíveis no Pátio</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-emerald-600">2 Veículos</span>
            <span className="text-[11px] font-semibold text-fg-muted">prontos</span>
          </div>
        </div>
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Em Manutenção</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-amber-600">1 Veículo</span>
            <span className="text-[11px] font-semibold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-full">
              Revisão
            </span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl bg-surface p-4 border border-border/80 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <Input
            placeholder="Buscar por placa, modelo ou motorista..."
            className="pl-9 h-9 text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <Button variant="outline" size="sm" className="gap-1.5">
            <Filter size={13} />
            <span>Status</span>
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Download size={13} />
            <span>Relatório de Combustível</span>
          </Button>
        </div>
      </div>

      {/* Fleet Table */}
      <div className="rounded-xl border border-border/80 bg-surface shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.5px]">
            <thead className="bg-surface-subtle border-b border-border/80 text-fg-secondary font-bold uppercase tracking-wider text-xs">
              <tr>
                <th className="px-3.5 py-2.5">Placa / Veículo</th>
                <th className="px-3.5 py-2.5">Motorista Responsável</th>
                <th className="px-3.5 py-2.5">Odômetro</th>
                <th className="px-3.5 py-2.5">Combustível</th>
                <th className="px-3.5 py-2.5">Destino / Localização Atual</th>
                <th className="px-3.5 py-2.5 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 text-[13.5px]">
              {filteredFleet.map((f) => (
                <tr key={f.id} className="hover:bg-brand-50/80 transition-colors">
                  <td className="px-3.5 py-2.5 font-medium text-fg-primary">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 shrink-0 border border-sky-500/20">
                        <Truck size={14} />
                      </div>
                      <div>
                        <span className="font-bold text-fg-primary block font-mono text-[13.5px] uppercase tracking-tight">{f.plate}</span>
                        <span className="text-xs text-fg-secondary uppercase font-normal">{f.vehicle}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-3.5 py-2.5 font-bold text-fg-primary text-[13.5px] uppercase">{f.driver}</td>
                  <td className="px-3.5 py-2.5 text-fg-secondary font-mono text-[13.5px] uppercase">{f.odometer}</td>
                  <td className="px-3.5 py-2.5 text-fg-secondary font-bold text-[13.5px] uppercase">{f.fuel}</td>
                  <td className="px-3.5 py-2.5 text-fg-secondary text-[13.5px] uppercase">{f.route}</td>
                  <td className="px-3.5 py-2.5 text-center">
                    {f.status === 'Em Trânsito' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/10 px-2.5 py-0.5 text-xs font-bold text-sky-600 dark:text-sky-400">
                        <MapPin size={11} />
                        {f.status}
                      </span>
                    ) : f.status === 'Disponível' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#2E7D5B]/10 px-2.5 py-0.5 text-xs font-bold text-[#2E7D5B]">
                        <CheckCircle2 size={11} />
                        {f.status}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-bold text-amber-600 dark:text-amber-400">
                        <AlertTriangle size={11} />
                        {f.status}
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

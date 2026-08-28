'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Clock,
  Boxes,
  FileSpreadsheet,
  ArrowRight,
  ShieldAlert,
  Check,
} from 'lucide-react';
import { brl } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

import { DashboardAlertItem } from '@/lib/dashboard-mock-data';

interface AlertItem {
  id: string;
  type: 'stock' | 'finance' | 'fiscal';
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionLabel: string;
  actionHref: string;
}

const DEFAULT_ALERTS: AlertItem[] = [
  {
    id: '1',
    type: 'stock',
    severity: 'high',
    title: 'Ruptura de Estoque: Dell Optiplex 3070',
    description: 'Saldo: 0 un (Estoque Mínimo: 1 un) • 3 pedidos em espera',
    actionLabel: 'Emitir Pedido de Compra',
    actionHref: '/produtos',
  },
  {
    id: '2',
    type: 'finance',
    severity: 'high',
    title: 'Título Vencido: TGM Comércio e Serviços',
    description: 'Valor: R$ 763,24 • Vencido em 25/08/2026 (1 dia em atraso)',
    actionLabel: 'Enviar Cobrança WhatsApp',
    actionHref: '/contas-receber',
  },
  {
    id: '3',
    type: 'finance',
    severity: 'medium',
    title: '5 Títulos Vencendo no Período (R$ 5.980,00)',
    description: 'Clientes: Supermercado União, Loteamento Paraíso, etc.',
    actionLabel: 'Ver Títulos do Dia',
    actionHref: '/contas-receber',
  },
  {
    id: '4',
    type: 'fiscal',
    severity: 'medium',
    title: 'NFe #881 Aguardando Transmissão SEFAZ',
    description: 'Lote de notas fiscais prontas para autorização',
    actionLabel: 'Transmitir NFe',
    actionHref: '/nfe',
  },
];

export interface CriticalAlertsCardProps {
  alerts?: DashboardAlertItem[];
}

export function CriticalAlertsCard({ alerts = DEFAULT_ALERTS }: CriticalAlertsCardProps) {
  const activeAlerts = alerts && alerts.length > 0 ? alerts : DEFAULT_ALERTS;

  return (
    <div className="flex flex-col justify-between rounded-5 border border-border/80 bg-surface p-5 sm:p-6 shadow-1">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border/50">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-3 bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <AlertTriangle size={16} />
          </div>
          <div>
            <h2 className="font-display text-tgph-3 font-bold text-fg-primary">
              Alertas & Ações Imediatas
            </h2>
            <p className="text-[11px] text-fg-muted">
              Pendências que requerem atenção operacional no dia
            </p>
          </div>
        </div>

        <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-[11px] font-bold text-rose-600 dark:text-rose-400">
          {activeAlerts.filter((a) => a.severity === 'high').length} Críticos
        </span>
      </div>

      {/* Alerts List */}
      <div className="my-3 divide-y divide-border/40">
        {activeAlerts.map((alert) => (
          <div
            key={alert.id}
            className={cn(
              'group rounded-4 p-3 border transition-all duration-150',
              alert.severity === 'high'
                ? 'bg-rose-500/5 border-rose-500/20 hover:border-rose-500/40'
                : 'bg-brand-100/60 border-border/60 hover:border-border',
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'h-2 w-2 rounded-full shrink-0',
                      alert.severity === 'high' ? 'bg-rose-500' : 'bg-amber-500',
                    )}
                  />
                  <h3 className="text-tgph-1 font-bold text-fg-primary truncate">
                    {alert.title}
                  </h3>
                </div>
                <p className="text-[11px] text-fg-muted pl-4">
                  {alert.description}
                </p>
              </div>
            </div>

            <div className="mt-2.5 pl-4 flex items-center justify-between">
              <Link
                href={alert.actionHref}
                className={cn(
                  'inline-flex items-center gap-1 text-[11px] font-bold transition-colors',
                  alert.severity === 'high'
                    ? 'text-rose-600 hover:text-rose-700 dark:text-rose-400'
                    : 'text-accent-9 hover:text-accent-10',
                )}
              >
                <span>{alert.actionLabel}</span>
                <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-2 border-t border-border/50 text-center">
        <p className="text-[11px] text-fg-muted">
          Sistema com monitoramento contínuo via Supabase Triggers
        </p>
      </div>
    </div>
  );
}

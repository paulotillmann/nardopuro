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

import { DashboardAlertItem } from '@/app/actions/dashboard';

interface AlertItem {
  id: string;
  type: 'stock' | 'finance' | 'fiscal';
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionLabel: string;
  actionHref: string;
}

export interface CriticalAlertsCardProps {
  alerts?: DashboardAlertItem[];
}

export function CriticalAlertsCard({ alerts = [] }: CriticalAlertsCardProps) {
  const activeAlerts = alerts || [];
  const highAlertsCount = activeAlerts.filter((a) => a.severity === 'high').length;
  const hasAlerts = activeAlerts.length > 0;

  return (
    <div className="flex flex-col justify-between rounded-xl border border-border bg-surface p-5 sm:p-6 shadow-xs h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border/50">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
            <AlertTriangle size={16} />
          </div>
          <div>
            <h2 className="font-sans text-sm sm:text-base font-bold text-fg-primary">
              Alertas &amp; Ações Imediatas
            </h2>
            <p className="text-xs text-fg-muted">
              Pendências que requerem atenção operacional
            </p>
          </div>
        </div>

        <span
          className={cn(
            'rounded-full px-2 py-0.5 text-xs font-bold border',
            !hasAlerts
              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20'
              : highAlertsCount > 0
              ? 'bg-danger-bg text-danger border-danger/20'
              : 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
          )}
        >
          {!hasAlerts ? 'Tudo em dia' : highAlertsCount > 0 ? `${highAlertsCount} Críticos` : `${activeAlerts.length} Avisos`}
        </span>
      </div>

      {!hasAlerts ? (
        <div className="my-auto flex flex-col items-center justify-center py-10 text-center p-4 text-fg-muted">
          <div className="rounded-full bg-emerald-500/10 p-3 mb-2 text-emerald-600 dark:text-emerald-400">
            <Check size={24} />
          </div>
          <p className="text-sm font-semibold text-fg-primary">Nenhum alerta pendente</p>
          <p className="text-xs text-fg-muted mt-1">Estoque e compromissos financeiros em dia</p>
        </div>
      ) : (
        /* Alerts List */
        <div className="my-3 space-y-2.5">
          {activeAlerts.map((alert) => (
            <div
              key={alert.id}
              className={cn(
                'group rounded-lg p-3 border transition-all duration-150',
                alert.severity === 'high'
                  ? 'bg-danger-bg/50 border-danger/20 hover:border-danger/40'
                  : 'bg-brand-50 border-border hover:border-border-strong',
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'h-2 w-2 rounded-full shrink-0',
                        alert.severity === 'high' ? 'bg-danger' : 'bg-warning',
                      )}
                    />
                    <h3 className="text-xs font-bold text-fg-primary truncate">
                      {alert.title}
                    </h3>
                  </div>
                  <p className="text-[11px] text-fg-muted pl-4">
                    {alert.description}
                  </p>
                </div>
              </div>

              <div className="mt-2 pl-4 flex items-center justify-between">
                <Link
                  href={alert.actionHref}
                  className={cn(
                    'inline-flex items-center gap-1 text-xs font-semibold transition-colors',
                    alert.severity === 'high'
                      ? 'text-danger hover:underline'
                      : 'text-brand-primary hover:text-brand-primary-dark',
                  )}
                >
                  <span>{alert.actionLabel}</span>
                  <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="pt-2 border-t border-border/50 text-center">
        <p className="text-[11px] text-fg-muted">
          Monitoramento contínuo de estoque e vencimentos
        </p>
      </div>
    </div>
  );
}

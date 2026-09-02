'use client';

import * as React from 'react';
import {
  CheckCircle2,
  AlertOctagon,
  AlertTriangle,
  Info,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { toast as sonnerToast } from 'sonner';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastNotificationProps {
  id: string | number;
  type: ToastType;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
}

const toastConfig: Record<
  ToastType,
  {
    icon: React.ComponentType<{ className?: string; size?: number }>;
    badge: string;
    containerClass: string;
    iconBgClass: string;
    iconClass: string;
    badgeClass: string;
    titleClass: string;
    descClass: string;
    accentBarClass: string;
    closeBtnClass: string;
  }
> = {
  success: {
    icon: CheckCircle2,
    badge: 'Sucesso',
    containerClass:
      'border-emerald-500/40 bg-surface/95 dark:bg-[#071a12]/95 shadow-[0_8px_30px_rgb(16,185,129,0.15)] ring-1 ring-emerald-500/20',
    iconBgClass: 'bg-emerald-500/15 dark:bg-emerald-500/25 text-emerald-600 dark:text-emerald-400',
    iconClass: 'text-emerald-600 dark:text-emerald-400',
    badgeClass:
      'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
    titleClass: 'text-fg-primary dark:text-emerald-100',
    descClass: 'text-fg-secondary dark:text-emerald-200/80',
    accentBarClass: 'bg-gradient-to-b from-emerald-400 to-emerald-600',
    closeBtnClass:
      'text-emerald-700/60 hover:text-emerald-800 dark:text-emerald-300/60 dark:hover:text-emerald-200 hover:bg-emerald-500/10',
  },
  error: {
    icon: AlertOctagon,
    badge: 'Falha',
    containerClass:
      'border-rose-500/40 bg-surface/95 dark:bg-[#1a0808]/95 shadow-[0_8px_30px_rgb(244,63,94,0.18)] ring-1 ring-rose-500/20',
    iconBgClass: 'bg-rose-500/15 dark:bg-rose-500/25 text-rose-600 dark:text-rose-400',
    iconClass: 'text-rose-600 dark:text-rose-400',
    badgeClass:
      'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20',
    titleClass: 'text-fg-primary dark:text-rose-100',
    descClass: 'text-fg-secondary dark:text-rose-200/80',
    accentBarClass: 'bg-gradient-to-b from-rose-400 to-rose-600',
    closeBtnClass:
      'text-rose-700/60 hover:text-rose-800 dark:text-rose-300/60 dark:hover:text-rose-200 hover:bg-rose-500/10',
  },
  warning: {
    icon: AlertTriangle,
    badge: 'Alerta',
    containerClass:
      'border-amber-500/40 bg-surface/95 dark:bg-[#1a1205]/95 shadow-[0_8px_30px_rgb(245,158,11,0.18)] ring-1 ring-amber-500/20',
    iconBgClass: 'bg-amber-500/15 dark:bg-amber-500/25 text-amber-600 dark:text-amber-400',
    iconClass: 'text-amber-600 dark:text-amber-400',
    badgeClass:
      'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
    titleClass: 'text-fg-primary dark:text-amber-100',
    descClass: 'text-fg-secondary dark:text-amber-200/80',
    accentBarClass: 'bg-gradient-to-b from-amber-400 to-amber-600',
    closeBtnClass:
      'text-amber-700/60 hover:text-amber-800 dark:text-amber-300/60 dark:hover:text-amber-200 hover:bg-amber-500/10',
  },
  info: {
    icon: Info,
    badge: 'Aviso',
    containerClass:
      'border-sky-500/40 bg-surface/95 dark:bg-[#061524]/95 shadow-[0_8px_30px_rgb(14,165,233,0.15)] ring-1 ring-sky-500/20',
    iconBgClass: 'bg-sky-500/15 dark:bg-sky-500/25 text-sky-600 dark:text-sky-400',
    iconClass: 'text-sky-600 dark:text-sky-400',
    badgeClass:
      'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20',
    titleClass: 'text-fg-primary dark:text-sky-100',
    descClass: 'text-fg-secondary dark:text-sky-200/80',
    accentBarClass: 'bg-gradient-to-b from-sky-400 to-sky-600',
    closeBtnClass:
      'text-sky-700/60 hover:text-sky-800 dark:text-sky-300/60 dark:hover:text-sky-200 hover:bg-sky-500/10',
  },
};

export function ToastNotification({
  id,
  type,
  title,
  description,
  action,
}: ToastNotificationProps) {
  const config = toastConfig[type] || toastConfig.info;
  const Icon = config.icon;

  return (
    <div
      className={cn(
        'relative flex w-full max-w-[420px] items-start gap-3 overflow-hidden rounded-4 border p-3.5 backdrop-blur-md transition-all duration-300 select-none pointer-events-auto',
        config.containerClass,
      )}
      role="alert"
    >
      {/* Left colored decorative bar */}
      <div
        className={cn(
          'absolute left-0 top-0 bottom-0 w-1.5 rounded-l-4',
          config.accentBarClass,
        )}
      />

      {/* Icon */}
      <div
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-3',
          config.iconBgClass,
        )}
      >
        <Icon size={20} className={config.iconClass} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 pr-6">
        <div className="flex items-center gap-2 mb-0.5">
          <span
            className={cn(
              'inline-flex items-center rounded-2 border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider',
              config.badgeClass,
            )}
          >
            {config.badge}
          </span>
        </div>

        <div
          className={cn(
            'text-xs font-semibold leading-snug break-words',
            config.titleClass,
          )}
        >
          {title}
        </div>

        {description && (
          <div
            className={cn(
              'mt-1 text-[11px] leading-relaxed break-words opacity-90',
              config.descClass,
            )}
          >
            {description}
          </div>
        )}

        {action && (
          <div className="mt-2">
            <button
              type="button"
              onClick={() => {
                action.onClick();
                sonnerToast.dismiss(id);
              }}
              className="text-xs font-bold underline opacity-90 hover:opacity-100 cursor-pointer"
            >
              {action.label}
            </button>
          </div>
        )}
      </div>

      {/* Close button */}
      <button
        type="button"
        onClick={() => sonnerToast.dismiss(id)}
        className={cn(
          'absolute right-2 top-2 rounded-2 p-1 transition-colors cursor-pointer',
          config.closeBtnClass,
        )}
        aria-label="Fechar notificação"
      >
        <X size={14} />
      </button>
    </div>
  );
}

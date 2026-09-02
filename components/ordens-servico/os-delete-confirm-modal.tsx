'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
  AlertTriangle,
  Building2,
  Loader2,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { OSRow, StatusOS, PrioridadeOS, TipoServico } from './types';
import {
  STATUS_CONFIG,
  PRIORIDADE_CONFIG,
  TIPO_SERVICO_LABELS,
} from './types';

interface OSDeleteConfirmModalProps {
  isOpen: boolean;
  os: OSRow | null;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export function OSDeleteConfirmModal({
  isOpen,
  os,
  onClose,
  onConfirm,
}: OSDeleteConfirmModalProps) {
  const [isDeleting, setIsDeleting] = React.useState(false);

  // Fecha no ESC
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isOpen && !isDeleting) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isDeleting, onClose]);

  if (!isOpen || !os) return null;

  const statusConfig = STATUS_CONFIG[os.status as StatusOS];
  const prioConfig = PRIORIDADE_CONFIG[os.prioridade as PrioridadeOS];
  const tipoLabel = TIPO_SERVICO_LABELS[os.tipoServico as TipoServico] || os.tipoServico;

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop com blur moderno */}
      <div
        className="absolute inset-0 bg-slate-950/65 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={() => {
          if (!isDeleting) onClose();
        }}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-md rounded-2xl border border-rose-500/25 bg-surface dark:bg-slate-900 shadow-2xl shadow-rose-950/20 animate-in zoom-in-95 fade-in duration-200 overflow-hidden">
        {/* Barra superior decorativa */}
        <div className="h-1 w-full bg-gradient-to-r from-rose-500 via-red-500 to-amber-500" />

        {/* Glow de fundo */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 h-36 w-36 rounded-full bg-rose-500/15 blur-3xl pointer-events-none" />

        <div className="p-6">
          {/* Botão de Fechar */}
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="absolute right-4 top-4 rounded-lg p-1.5 text-fg-muted hover:bg-brand-100 dark:hover:bg-slate-800 hover:text-fg-primary transition-colors cursor-pointer disabled:opacity-50"
            aria-label="Fechar"
          >
            <X size={17} />
          </button>

          {/* Ícone de Destaque */}
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 shadow-inner mb-4">
            <Trash2 size={26} className="animate-pulse" />
          </div>

          {/* Cabeçalho */}
          <div className="text-center space-y-1 mb-5">
            <h3 className="text-lg font-bold text-fg-primary tracking-tight">
              Excluir Ordem de Serviço
            </h3>
            <p className="text-xs text-fg-muted max-w-xs mx-auto">
              Esta ação removerá permanentemente a OS e não poderá ser desfeita.
            </p>
          </div>

          {/* Preview Card da OS a ser excluída */}
          <div className="rounded-xl border border-border/80 bg-brand-50/50 dark:bg-slate-800/40 p-3.5 space-y-2 mb-4 text-left shadow-2xs">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="font-mono font-bold text-xs text-slate-800 dark:text-slate-200 bg-slate-200/80 dark:bg-slate-700/80 px-2 py-0.5 rounded-md">
                OS #{os.numero}
              </span>
              <div className="flex items-center gap-1.5">
                {statusConfig && (
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold',
                      statusConfig.badgeBg,
                      statusConfig.badgeText,
                    )}
                  >
                    {statusConfig.label}
                  </span>
                )}
                {prioConfig && (
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold',
                      prioConfig.color,
                    )}
                  >
                    <span className={cn('h-1.5 w-1.5 rounded-full', prioConfig.dotColor)} />
                    {prioConfig.label}
                  </span>
                )}
              </div>
            </div>

            <h4 className="text-sm font-semibold text-fg-primary line-clamp-2 leading-snug">
              {os.titulo}
            </h4>

            <div className="flex items-center gap-3 text-[11px] text-fg-muted pt-1 border-t border-border/40">
              {os.clienteNome && (
                <span className="flex items-center gap-1 truncate text-slate-700 dark:text-slate-300 font-medium">
                  <Building2 size={12} className="shrink-0 text-sky-500" />
                  <span className="truncate">{os.clienteNome}</span>
                </span>
              )}
              {tipoLabel && (
                <span className="flex items-center gap-1 shrink-0 text-fg-muted">
                  <Wrench size={11} className="shrink-0 text-accent-9" />
                  <span>{tipoLabel}</span>
                </span>
              )}
            </div>
          </div>

          {/* Aviso de Impacto */}
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 mb-6 text-left">
            <AlertTriangle size={16} className="shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            <p className="text-[11.5px] leading-relaxed text-amber-900 dark:text-amber-200">
              <strong>Atenção:</strong> O histórico de atendimentos, registros técnicos e status serão excluídos do sistema de forma irreversível.
            </p>
          </div>

          {/* Ações / Botões */}
          <div className="grid grid-cols-2 gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isDeleting}
              className="w-full cursor-pointer h-10 rounded-xl font-medium text-xs hover:bg-brand-100"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleConfirm}
              disabled={isDeleting}
              className="w-full cursor-pointer h-10 rounded-xl font-semibold text-xs bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/25 hover:shadow-rose-600/40 transition-all border-none"
            >
              {isDeleting ? (
                <>
                  <Loader2 size={14} className="animate-spin mr-1.5" />
                  Excluindo...
                </>
              ) : (
                <>
                  <Trash2 size={14} className="mr-1.5" />
                  Excluir OS
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import * as React from 'react';
import { Trash2, X, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getTipoConfig } from '@/components/agenda/tipo-config';
import type { AgendaEventoRow } from '@/components/agenda/types';

export interface AgendaDeleteModalProps {
  isOpen: boolean;
  /** Evento único, quando a exclusão veio da linha da grade. */
  evento: AgendaEventoRow | null;
  /** Quantidade, quando a exclusão veio da seleção em lote. */
  quantidade?: number;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

function formatDataHora(value: Date | string): string {
  const d = value instanceof Date ? value : new Date(value);
  return `${d.toLocaleDateString('pt-BR')} às ${d.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

export function AgendaDeleteModal({
  isOpen,
  evento,
  quantidade,
  onClose,
  onConfirm,
}: AgendaDeleteModalProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const emLote = !evento && !!quantidade;

  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const config = evento ? getTipoConfig(evento.tipo) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div
        role="alertdialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-md rounded-5 border border-border/80 bg-surface p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200"
      >
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Fechar"
          className="absolute right-4 top-4 rounded-2 p-1 text-fg-muted transition-colors hover:bg-brand-100 hover:text-fg-primary cursor-pointer disabled:opacity-50"
        >
          <X size={16} />
        </button>

        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-3 bg-rose-500/10">
            <Trash2 size={20} className="text-rose-600 dark:text-rose-400" />
          </div>
          <div>
            <h3 className="font-display text-tgph-4 font-bold text-fg-primary">
              {emLote ? 'Excluir compromissos' : 'Excluir compromisso'}
            </h3>
            <p className="text-[9pt] text-fg-muted">Esta ação remove o registro da sua agenda</p>
          </div>
        </div>

        {evento && config && (
          <div className="mb-4 rounded-3 border border-border bg-brand-50 p-3">
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${config.dotColor}`} />
              <span className="text-tgph-2 font-bold text-fg-primary">{evento.titulo}</span>
            </div>
            <p className="mt-1 text-[9pt] text-fg-muted tabular-nums">
              {config.label} · {formatDataHora(evento.dataInicio)}
            </p>
            {(evento.local || evento.pessoa) && (
              <p className="mt-0.5 text-[9pt] text-fg-muted">
                {[evento.local, evento.pessoa].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>
        )}

        {emLote && (
          <div className="mb-4 rounded-3 border border-border bg-brand-50 p-3">
            <p className="text-tgph-2 font-bold text-fg-primary">
              {quantidade} compromisso(s) selecionado(s)
            </p>
          </div>
        )}

        <div className="mb-5 flex items-start gap-2 rounded-3 border border-amber-500/30 bg-amber-500/5 px-3 py-2">
          <AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
          <span className="text-[9pt] text-fg-secondary">
            O registro sai da agenda, mas continua no log de auditoria.
          </span>
        </div>

        <div className="flex items-center justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="button" variant="destructive" onClick={handleConfirm} disabled={isSubmitting}>
            {isSubmitting ? 'Excluindo...' : 'Excluir'}
          </Button>
        </div>
      </div>
    </div>
  );
}

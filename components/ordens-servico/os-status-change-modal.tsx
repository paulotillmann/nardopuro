'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { AlertTriangle, ArrowRight, X } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { StatusOS } from './types';
import { STATUS_CONFIG, STATUS_OS_LABELS } from './types';

interface OSStatusChangeModalProps {
  isOpen: boolean;
  osNumero: number | null;
  osTitulo: string;
  statusAtual: StatusOS;
  novoStatus: StatusOS;
  requiresObservation?: boolean;
  onClose: () => void;
  onConfirm: (observacao?: string) => Promise<void>;
}

export function OSStatusChangeModal({
  isOpen,
  osNumero,
  osTitulo,
  statusAtual,
  novoStatus,
  requiresObservation = false,
  onClose,
  onConfirm,
}: OSStatusChangeModalProps) {
  const [observacao, setObservacao] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);

  if (!isOpen) return null;

  const configAtual = STATUS_CONFIG[statusAtual];
  const configNovo = STATUS_CONFIG[novoStatus];
  const isCancelar = novoStatus === 'CANCELADO';

  const handleConfirm = async () => {
    if (requiresObservation && !observacao.trim()) return;
    setIsLoading(true);
    try {
      await onConfirm(observacao.trim() || undefined);
    } finally {
      setIsLoading(false);
      setObservacao('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md rounded-4 border border-border bg-surface shadow-xl animate-in zoom-in-95 fade-in duration-200">
        <div className="p-5">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-tgph-3 font-bold text-fg-primary">
                Alterar Status da OS
              </h3>
              <p className="text-xs text-fg-muted mt-0.5">
                OS #{osNumero} — {osTitulo}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-2 hover:bg-brand-100 text-fg-muted hover:text-fg-primary transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          {/* Status Transition Visual */}
          <div className="flex items-center justify-center gap-3 py-4 mb-4 rounded-3 bg-brand-50/50 border border-border/50">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold',
                configAtual.badgeBg,
                configAtual.badgeText,
              )}
            >
              {configAtual.label}
            </span>
            <ArrowRight size={16} className="text-fg-muted" />
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold',
                configNovo.badgeBg,
                configNovo.badgeText,
              )}
            >
              {configNovo.label}
            </span>
          </div>

          {/* Warning for cancel */}
          {isCancelar && (
            <div className="flex items-start gap-2 rounded-3 border border-amber-500/30 bg-amber-500/10 p-3 mb-4">
              <AlertTriangle size={16} className="shrink-0 text-amber-600 mt-0.5" />
              <span className="text-xs text-amber-800 dark:text-amber-200">
                <strong>Atenção:</strong> Esta ação é irreversível. A OS cancelada não poderá ser reaberta.
              </span>
            </div>
          )}

          {/* Observation field */}
          <div className="mb-4">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-fg-muted mb-1">
              {isCancelar ? 'Motivo do Cancelamento *' : novoStatus === 'CONCLUIDO' ? 'Solução Aplicada' : 'Observação'}
            </label>
            <textarea
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              placeholder={
                isCancelar
                  ? 'Informe o motivo do cancelamento...'
                  : novoStatus === 'CONCLUIDO'
                  ? 'Descreva a solução aplicada...'
                  : 'Observação sobre a mudança (opcional)...'
              }
              rows={3}
              className="w-full rounded-3 border border-border bg-surface px-3 py-2 text-xs text-fg-primary placeholder:text-fg-muted/60 outline-none focus:ring-2 focus:ring-accent-9/20 focus:border-accent-9/40 transition-all resize-none"
              required={requiresObservation || isCancelar}
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
              className="cursor-pointer"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleConfirm}
              disabled={isLoading || (isCancelar && !observacao.trim())}
              className={cn(
                'cursor-pointer',
                isCancelar && 'bg-rose-600 hover:bg-rose-700 text-white',
              )}
            >
              {isLoading ? 'Processando...' : 'Confirmar'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

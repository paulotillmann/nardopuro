'use client';

import * as React from 'react';
import {
  CheckCircle2,
  XCircle,
  FileCheck,
  AlertTriangle,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { VendaRow, StatusVenda } from '@/components/vendas/types';

interface StatusChangeModalProps {
  isOpen: boolean;
  venda: VendaRow | null;
  targetStatus: StatusVenda;
  onClose: () => void;
  onConfirm: (vendaId: string, novoStatus: StatusVenda, motivo?: string) => Promise<void>;
}

const STATUS_CONFIG: Record<StatusVenda, { label: string; icon: React.ElementType; color: string; bgColor: string; borderColor: string; description: string }> = {
  RASCUNHO: { label: 'Rascunho', icon: AlertTriangle, color: 'text-fg-muted', bgColor: 'bg-gray-500/10', borderColor: 'border-gray-500/30', description: '' },
  AGUARDANDO_APROVACAO: { label: 'Aguardando Aprovação', icon: AlertTriangle, color: 'text-amber-600', bgColor: 'bg-amber-500/10', borderColor: 'border-amber-500/30', description: 'A venda será enviada para aprovação.' },
  APROVADA: { label: 'Aprovada', icon: CheckCircle2, color: 'text-sky-600', bgColor: 'bg-sky-500/10', borderColor: 'border-sky-500/30', description: 'Ao aprovar a pré-venda, a saída de estoque será gerada automaticamente para todos os itens.' },
  FATURADA: { label: 'Faturada', icon: FileCheck, color: 'text-emerald-600', bgColor: 'bg-emerald-500/10', borderColor: 'border-emerald-500/30', description: 'Ao faturar, a venda será concluída.' },
  CANCELADA: { label: 'Cancelada', icon: XCircle, color: 'text-rose-600', bgColor: 'bg-rose-500/10', borderColor: 'border-rose-500/30', description: 'Ao cancelar, caso a pré-venda já tenha sido aprovada, o estoque dos produtos será estornado automaticamente.' },
};

export function StatusChangeModal({
  isOpen,
  venda,
  targetStatus,
  onClose,
  onConfirm,
}: StatusChangeModalProps) {
  const [motivo, setMotivo] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) setMotivo('');
  }, [isOpen]);

  if (!isOpen || !venda) return null;

  const config = STATUS_CONFIG[targetStatus];
  const Icon = config.icon;
  const requiresMotivo = targetStatus === 'CANCELADA';

  const handleConfirm = async () => {
    if (requiresMotivo && !motivo.trim()) return;
    setIsSubmitting(true);
    try {
      await onConfirm(venda.id, targetStatus, motivo.trim() || undefined);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-md mx-4 rounded-5 border border-border/80 bg-surface p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-2 text-fg-muted hover:text-fg-primary hover:bg-brand-100 transition-colors cursor-pointer"
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className={`flex h-10 w-10 items-center justify-center rounded-3 ${config.bgColor}`}>
            <Icon size={20} className={config.color} />
          </div>
          <div>
            <h3 className="font-display text-tgph-4 font-bold text-fg-primary">
              {targetStatus === 'CANCELADA' ? 'Cancelar' : targetStatus === 'FATURADA' ? 'Faturar' : targetStatus === 'APROVADA' ? 'Aprovar' : 'Alterar Status'}
            </h3>
            <p className="text-xs text-fg-muted">
              Venda #{String(venda.numero).padStart(4, '0')} — {venda.clienteNome || 'Sem cliente'}
            </p>
          </div>
        </div>

        {/* Description */}
        {config.description && (
          <div className={`rounded-3 border ${config.borderColor} ${config.bgColor} p-3 mb-4`}>
            <p className={`text-xs font-medium ${config.color}`}>
              {targetStatus === 'FATURADA' && <AlertTriangle size={13} className="inline mr-1" />}
              {config.description}
            </p>
          </div>
        )}

        {/* Info */}
        <div className="space-y-2 mb-5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-fg-muted">Valor Total:</span>
            <span className="font-bold text-fg-primary">
              {parseFloat(String(venda.valorTotal || '0')).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-fg-muted">Status Atual:</span>
            <span className="font-semibold text-fg-secondary">
              {STATUS_CONFIG[venda.status as StatusVenda]?.label || venda.status}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-fg-muted">Novo Status:</span>
            <span className={`font-bold ${config.color}`}>{config.label}</span>
          </div>
        </div>

        {/* Motivo (for cancel) */}
        {requiresMotivo && (
          <div className="space-y-1.5 mb-5">
            <label className="text-xs font-semibold text-fg-secondary">Motivo do Cancelamento *</label>
            <textarea
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Informe o motivo do cancelamento..."
              rows={3}
              className="w-full rounded-3 border border-border bg-surface px-3 py-2 text-xs text-fg-primary placeholder:text-fg-muted focus:ring-2 focus:ring-accent-9/30 focus:border-accent-9 transition-colors resize-none"
              required
            />
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Button
            onClick={handleConfirm}
            disabled={isSubmitting || (requiresMotivo && !motivo.trim())}
            className={`gap-2 cursor-pointer flex-1 ${
              targetStatus === 'CANCELADA'
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : targetStatus === 'FATURADA'
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : ''
            }`}
          >
            {isSubmitting ? (
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
            ) : (
              <Icon size={16} />
            )}
            <span>Confirmar</span>
          </Button>
          <Button variant="outline" onClick={onClose} className="cursor-pointer flex-1">
            Cancelar
          </Button>
        </div>
      </div>
    </div>
  );
}

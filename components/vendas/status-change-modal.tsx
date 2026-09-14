'use client';

import * as React from 'react';
import {
  CheckCircle2,
  XCircle,
  FileCheck,
  AlertTriangle,
  AlertCircle,
  CreditCard,
  Calendar,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { VendaRow, StatusVenda } from '@/components/vendas/types';
import { parseCondicaoPagamento } from '@/lib/utils/masks-and-validators';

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
  FATURADA: { label: 'Faturada', icon: FileCheck, color: 'text-emerald-600', bgColor: 'bg-emerald-500/10', borderColor: 'border-emerald-500/30', description: 'Ao faturar, a venda será concluída e os títulos financeiros serão gerados no Contas a Receber.' },
  CANCELADA: { label: 'Cancelada', icon: XCircle, color: 'text-rose-600', bgColor: 'bg-rose-500/10', borderColor: 'border-rose-500/30', description: 'Ao cancelar, caso a pré-venda já tenha sido aprovada ou faturada, o estoque dos produtos será estornado e os títulos em aberto serão cancelados.' },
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
  const isFaturamento = targetStatus === 'FATURADA';
  const hasFormaPagamento = Boolean(venda.formaPagamentoId);

  // Calcular parcelas estimadas se for faturamento
  let totalParcelasEstimadas = 1;
  let valorParcelaEstimada = parseFloat(String(venda.valorTotal || '0'));
  if (isFaturamento && venda.condicaoPagamento) {
    const diasParsed = parseCondicaoPagamento(venda.condicaoPagamento);
    if (diasParsed && diasParsed.length > 0) {
      totalParcelasEstimadas = diasParsed.length;
      valorParcelaEstimada = valorParcelaEstimada / totalParcelasEstimadas;
    }
  }

  const handleConfirm = async () => {
    if (requiresMotivo && !motivo.trim()) return;
    if (isFaturamento && !hasFormaPagamento) return;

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
              {targetStatus === 'CANCELADA' ? 'Cancelar' : targetStatus === 'FATURADA' ? 'Faturar Venda' : targetStatus === 'APROVADA' ? 'Aprovar' : 'Alterar Status'}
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
              {targetStatus === 'FATURADA' && <CheckCircle2 size={13} className="inline mr-1" />}
              {config.description}
            </p>
          </div>
        )}

        {/* Alerta de bloqueio se não tiver forma de pagamento no faturamento */}
        {isFaturamento && !hasFormaPagamento && (
          <div className="rounded-3 border border-amber-500/30 bg-amber-500/10 p-3.5 mb-4 flex items-start gap-2.5">
            <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 dark:text-amber-200 space-y-1">
              <p className="font-bold">Forma de Pagamento obrigatória</p>
              <p className="text-amber-800 dark:text-amber-300">
                Esta venda não possui uma <strong>Forma de Pagamento</strong> selecionada. Por favor, edite a venda e informe a forma de pagamento antes de faturar.
              </p>
            </div>
          </div>
        )}

        {/* Informações Financeiras do Faturamento */}
        {isFaturamento && hasFormaPagamento && (
          <div className="rounded-3 border border-emerald-500/20 bg-emerald-500/5 p-3.5 mb-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
              <CreditCard size={14} />
              <span>Dados Financeiros do Lançamento:</span>
            </div>
            <div className="text-xs text-fg-secondary space-y-1.5 pl-1">
              <div className="flex items-center justify-between">
                <span className="text-fg-muted">Forma de Pagamento:</span>
                <span className="font-semibold text-fg-primary">{venda.formaPagamentoNome || 'Definida'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-fg-muted">Condição:</span>
                <span className="font-medium text-fg-primary">{venda.condicaoPagamento || 'À vista'}</span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-emerald-500/10">
                <span className="text-fg-muted">Previsão Contas a Receber:</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-400">
                  {totalParcelasEstimadas > 1
                    ? `${totalParcelasEstimadas}x de ${valorParcelaEstimada.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`
                    : `1x de ${valorParcelaEstimada.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Info Geral */}
        <div className="space-y-2 mb-5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-fg-muted">Valor Total da Venda:</span>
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
            disabled={isSubmitting || (requiresMotivo && !motivo.trim()) || (isFaturamento && !hasFormaPagamento)}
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

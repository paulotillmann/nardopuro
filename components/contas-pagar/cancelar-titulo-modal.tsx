'use client';

import * as React from 'react';
import { XCircle, X, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ContaPagarRow } from '@/components/contas-pagar/types';

interface CancelarTituloModalProps {
  isOpen: boolean;
  conta: ContaPagarRow | null;
  onClose: () => void;
  onConfirm: (contaId: string, motivo: string) => Promise<void>;
}

function formatCurrency(val: string | number | null | undefined): string {
  const num = parseFloat(String(val || '0'));
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const MOTIVOS_SUGERIDOS = [
  'Lançamento duplicado ou incorreto',
  'Compra cancelada ou mercadoria devolvida',
  'Acordo comercial / cancelamento pelo fornecedor',
  'Negociação ou parcelamento refeito',
  'Erro no valor ou alíquota de imposto',
];

export function CancelarTituloModal({
  isOpen,
  conta,
  onClose,
  onConfirm,
}: CancelarTituloModalProps) {
  const [motivo, setMotivo] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState('');
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    if (isOpen) {
      setMotivo('');
      setError('');
    }
  }, [isOpen]);

  if (!isOpen || !conta) return null;

  const handleConfirm = async () => {
    setError('');
    const motivoLimpo = motivo.trim();

    if (!motivoLimpo) {
      setError('Por favor, informe o motivo do cancelamento para continuar.');
      textareaRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      await onConfirm(conta.id, motivoLimpo);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao cancelar título.');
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
          disabled={isSubmitting}
          className="absolute top-4 right-4 p-1 rounded-2 text-fg-muted hover:text-fg-primary hover:bg-brand-100 transition-colors cursor-pointer disabled:opacity-50"
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-3 bg-rose-500/10">
            <XCircle size={20} className="text-rose-600" />
          </div>
          <div>
            <h3 className="font-display text-tgph-4 font-bold text-fg-primary">
              Cancelar Título a Pagar
            </h3>
            <p className="text-xs text-fg-muted">
              {conta.documento} — {conta.fornecedorNome || 'Sem fornecedor informado'}
            </p>
          </div>
        </div>

        {/* Warning */}
        <div className="rounded-3 border border-rose-500/30 bg-rose-500/10 p-3 mb-4">
          <p className="text-xs font-medium text-rose-600">
            <AlertTriangle size={13} className="inline mr-1" />
            Ao cancelar, este título a pagar não poderá mais ser liquidado. Esta ação é irreversível.
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="rounded-3 border border-rose-500/40 bg-rose-500/15 p-3 mb-4 animate-in fade-in">
            <p className="text-xs font-bold text-rose-600">{error}</p>
          </div>
        )}

        {/* Info */}
        <div className="space-y-2 mb-4 bg-brand-50/60 p-3 rounded-3 border border-border/60">
          <div className="flex items-center justify-between text-xs">
            <span className="text-fg-muted">Valor Original:</span>
            <span className="font-bold text-fg-primary">
              {formatCurrency(conta.valorOriginal)}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-fg-muted">Saldo Devedor:</span>
            <span className="font-bold text-rose-600">
              {formatCurrency(conta.saldoDevedor)}
            </span>
          </div>
          {conta.categoria && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-fg-muted">Categoria:</span>
              <span className="font-semibold text-fg-secondary">
                {conta.categoria}
              </span>
            </div>
          )}
        </div>

        {/* Motivo */}
        <div className="space-y-2 mb-5">
          <label className="text-xs font-semibold text-fg-secondary block">
            Motivo do Cancelamento *
          </label>
          <textarea
            ref={textareaRef}
            value={motivo}
            onChange={(e) => {
              setMotivo(e.target.value);
              if (error) setError('');
            }}
            placeholder="Informe a justificativa do cancelamento..."
            rows={3}
            className={`w-full rounded-3 border bg-surface px-3 py-2 text-xs text-fg-primary placeholder:text-fg-muted focus:ring-2 transition-colors resize-none ${
              error
                ? 'border-rose-500 focus:ring-rose-500/30'
                : 'border-border focus:ring-accent-9/30 focus:border-accent-9'
            }`}
          />

          {/* Atalhos de motivos */}
          <div className="flex flex-wrap gap-1">
            {MOTIVOS_SUGERIDOS.map((sug) => (
              <button
                key={sug}
                type="button"
                onClick={() => {
                  setMotivo(sug);
                  if (error) setError('');
                }}
                className="text-[7.5pt] px-2 py-0.5 rounded-full border border-border bg-surface text-fg-muted hover:text-fg-primary hover:border-accent-9 transition-colors cursor-pointer"
              >
                {sug}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={isSubmitting}
            className="gap-2 cursor-pointer flex-1 bg-rose-600 hover:bg-rose-700 text-white"
          >
            {isSubmitting ? (
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
            ) : (
              <XCircle size={16} />
            )}
            <span>Confirmar Cancelamento</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
            className="cursor-pointer flex-1"
          >
            Voltar
          </Button>
        </div>
      </div>
    </div>
  );
}

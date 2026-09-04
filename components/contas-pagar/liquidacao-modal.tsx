'use client';

import * as React from 'react';
import {
  CheckCircle2,
  X,
  CreditCard,
  Calendar,
  DollarSign,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  maskCurrency,
  parseCurrencyInput,
  formatNumberPtBr,
  formatCurrencyBRL,
} from '@/lib/utils/masks-and-validators';
import type { ContaPagarRow, LiquidacaoPagarFormData } from '@/components/contas-pagar/types';

interface LiquidacaoModalProps {
  isOpen: boolean;
  conta: ContaPagarRow | null;
  onClose: () => void;
  onConfirm: (contaId: string, dados: LiquidacaoPagarFormData) => Promise<void>;
}

function formatCurrency(val: string | number | null | undefined): string {
  const num = parseFloat(String(val || '0'));
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function LiquidacaoModal({
  isOpen,
  conta,
  onClose,
  onConfirm,
}: LiquidacaoModalProps) {
  const [dataLiquidacao, setDataLiquidacao] = React.useState('');
  const [valorPago, setValorPago] = React.useState('');
  const [valorJuros, setValorJuros] = React.useState('');
  const [valorMulta, setValorMulta] = React.useState('');
  const [valorDesconto, setValorDesconto] = React.useState('');
  const [observacoes, setObservacoes] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    if (isOpen && conta) {
      setDataLiquidacao(new Date().toISOString().split('T')[0]);
      setValorPago(formatNumberPtBr(conta.saldoDevedor || '0'));
      setValorJuros('');
      setValorMulta('');
      setValorDesconto('');
      setObservacoes('');
      setError('');
    }
  }, [isOpen, conta]);

  if (!isOpen || !conta) return null;

  const saldoDevedor = parseFloat(String(conta.saldoDevedor || '0'));
  const valorOriginal = parseFloat(String(conta.valorOriginal || '0'));
  const valorJaPago = parseFloat(String(conta.valorPago || '0'));
  const pgto = parseCurrencyInput(valorPago);
  const juros = parseCurrencyInput(valorJuros);
  const multa = parseCurrencyInput(valorMulta);
  const desconto = parseCurrencyInput(valorDesconto);
  const novoSaldo = saldoDevedor + juros + multa - desconto - pgto;
  const isParcial = novoSaldo > 0.01;

  const handleConfirm = async () => {
    setError('');
    if (!dataLiquidacao) {
      setError('Data de pagamento/liquidação é obrigatória.');
      return;
    }
    if (pgto <= 0) {
      setError('O valor pago deve ser maior que zero.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onConfirm(conta.id, {
        dataLiquidacao,
        valorPago: pgto.toFixed(2),
        valorJuros: juros.toFixed(2),
        valorMulta: multa.toFixed(2),
        valorDesconto: desconto.toFixed(2),
        observacoes: observacoes.trim() || undefined,
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao liquidar título.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-lg mx-4 rounded-5 border border-border/80 bg-surface p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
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
          <div className="flex h-10 w-10 items-center justify-center rounded-3 bg-emerald-500/10">
            <CheckCircle2 size={20} className="text-emerald-600" />
          </div>
          <div>
            <h3 className="font-display text-tgph-4 font-bold text-fg-primary">
              Pagar / Liquidar Título
            </h3>
            <p className="text-xs text-fg-muted">
              {conta.documento} — {conta.fornecedorNome || 'Sem fornecedor cadastrado'}
            </p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="rounded-3 border border-rose-500/40 bg-rose-500/15 p-3 mb-4 animate-in fade-in">
            <p className="text-xs font-bold text-rose-600">{error}</p>
          </div>
        )}

        {/* Info do título */}
        <div className="rounded-3 border border-border/80 bg-brand-50 p-3 mb-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-fg-muted">Valor Original:</span>
            <span className="font-bold text-fg-primary">{formatCurrency(valorOriginal)}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-fg-muted">Já Pago:</span>
            <span className="font-semibold text-emerald-600">{formatCurrency(valorJaPago)}</span>
          </div>
          <div className="flex items-center justify-between text-xs border-t border-border/60 pt-1.5">
            <span className="text-fg-muted font-semibold">Saldo Devedor:</span>
            <span className="font-bold text-rose-600">{formatCurrency(saldoDevedor)}</span>
          </div>
          {conta.totalParcelas > 1 && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-fg-muted">Parcela:</span>
              <span className="font-semibold text-fg-secondary">{conta.parcela}/{conta.totalParcelas}</span>
            </div>
          )}
          {conta.codigoBarras && (
            <div className="flex items-center justify-between text-xs border-t border-border/60 pt-1.5">
              <span className="text-fg-muted">Código/Boleto:</span>
              <span className="font-mono text-[8pt] text-fg-secondary truncate max-w-[260px]">{conta.codigoBarras}</span>
            </div>
          )}
        </div>

        {/* Formulário de liquidação */}
        <div className="space-y-3 mb-4">
          {/* Data Liquidação */}
          <div>
            <label className="text-xs font-semibold text-fg-secondary mb-1 block">Data do Pagamento *</label>
            <input
              type="date"
              value={dataLiquidacao}
              onChange={(e) => setDataLiquidacao(e.target.value)}
              className="w-full rounded-3 border border-border bg-surface px-3 py-2 text-xs text-fg-primary focus:ring-2 focus:ring-accent-9/30 focus:border-accent-9 transition-colors"
              required
            />
          </div>

          {/* Valor Pago */}
          <div>
            <label className="text-xs font-semibold text-fg-secondary mb-1 block">Valor a Pagar (R$) *</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-fg-muted">
                R$
              </span>
              <input
                type="text"
                value={valorPago}
                onChange={(e) => setValorPago(maskCurrency(e.target.value))}
                placeholder="0,00"
                className="w-full rounded-3 border border-border bg-surface pl-9 pr-3 py-2 text-xs font-mono font-bold text-fg-primary focus:ring-2 focus:ring-accent-9/30 focus:border-accent-9 transition-colors"
                required
              />
            </div>
          </div>

          {/* Juros, Multa, Desconto em grid */}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[8.5pt] font-semibold text-fg-muted mb-1 block">Juros (R$)</label>
              <input
                type="text"
                value={valorJuros}
                onChange={(e) => setValorJuros(maskCurrency(e.target.value))}
                placeholder="0,00"
                className="w-full rounded-3 border border-border bg-surface px-2 py-1.5 text-xs font-mono text-fg-primary focus:ring-2 focus:ring-accent-9/30 focus:border-accent-9 transition-colors"
              />
            </div>
            <div>
              <label className="text-[8.5pt] font-semibold text-fg-muted mb-1 block">Multa (R$)</label>
              <input
                type="text"
                value={valorMulta}
                onChange={(e) => setValorMulta(maskCurrency(e.target.value))}
                placeholder="0,00"
                className="w-full rounded-3 border border-border bg-surface px-2 py-1.5 text-xs font-mono text-fg-primary focus:ring-2 focus:ring-accent-9/30 focus:border-accent-9 transition-colors"
              />
            </div>
            <div>
              <label className="text-[8.5pt] font-semibold text-fg-muted mb-1 block">Desconto (R$)</label>
              <input
                type="text"
                value={valorDesconto}
                onChange={(e) => setValorDesconto(maskCurrency(e.target.value))}
                placeholder="0,00"
                className="w-full rounded-3 border border-border bg-surface px-2 py-1.5 text-xs font-mono text-fg-primary focus:ring-2 focus:ring-accent-9/30 focus:border-accent-9 transition-colors"
              />
            </div>
          </div>

          {/* Observações */}
          <div>
            <label className="text-xs font-semibold text-fg-muted mb-1 block">Observações</label>
            <textarea
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Ex: Pago via PIX pelo Santander, comp. #12345..."
              rows={2}
              className="w-full rounded-3 border border-border bg-surface px-3 py-2 text-xs text-fg-primary placeholder:text-fg-muted focus:ring-2 focus:ring-accent-9/30 focus:border-accent-9 transition-colors resize-none"
            />
          </div>
        </div>

        {/* Preview do resultado */}
        <div className={`rounded-3 border p-3 mb-5 ${isParcial ? 'border-amber-500/30 bg-amber-500/10' : 'border-emerald-500/30 bg-emerald-500/10'}`}>
          <div className="flex items-center justify-between text-xs">
            <span className={`font-semibold ${isParcial ? 'text-amber-600' : 'text-emerald-600'}`}>
              {isParcial ? '⚠ Baixa Parcial — Saldo Restante:' : '✓ Liquidação Total'}
            </span>
            <span className={`font-bold ${isParcial ? 'text-amber-600' : 'text-emerald-600'}`}>
              {isParcial ? formatCurrency(Math.max(0, novoSaldo)) : formatCurrency(0)}
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-xs"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={isSubmitting}
            className="gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <CheckCircle2 size={14} />
            <span>{isSubmitting ? 'Registrando...' : 'Confirmar Pagamento'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

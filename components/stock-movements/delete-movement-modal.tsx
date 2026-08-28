'use client';

import * as React from 'react';
import { Trash2, X, AlertTriangle, ArrowRight, ShieldAlert, Boxes } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';
import type { MovimentacaoRow } from './types';
import type { Produto } from '@/db/schema/produtos';

export interface DeleteMovementModalProps {
  isOpen: boolean;
  movement: MovimentacaoRow | null;
  product?: Produto | null;
  onClose: () => void;
  onConfirm: (movementId: string, motivo?: string) => Promise<void>;
}

export function DeleteMovementModal({
  isOpen,
  movement,
  product,
  onClose,
  onConfirm,
}: DeleteMovementModalProps) {
  const [motivo, setMotivo] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setMotivo('');
      setIsLoading(false);
    }
  }, [isOpen]);

  if (!isOpen || !movement) return null;

  const qtdMov = parseFloat(String(movement.quantidade || '0'));
  const saldoAtualProduto = product ? parseFloat(String(product.estoqueAtual || '0')) : null;
  const saldoRevertido =
    saldoAtualProduto !== null
      ? movement.tipoMovimento === 'ENTRADA' || movement.tipoMovimento === 'AJUSTE_POSITIVO'
        ? saldoAtualProduto - qtdMov
        : saldoAtualProduto + qtdMov
      : null;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onConfirm(movement.id, motivo.trim() || undefined);
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-lg rounded-5 border border-border bg-surface shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-rose-500/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-2.5 bg-rose-500/20 text-rose-600 dark:text-rose-400">
              <Trash2 size={18} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-fg-primary">
                Excluir e Estornar Movimentação #{movement.codigo}
              </h4>
              <p className="text-[9pt] text-rose-600 dark:text-rose-400 font-semibold">
                Estorno automático de saldo de estoque
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-2 p-1.5 text-fg-muted hover:text-fg-primary hover:bg-brand-100 transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-5 space-y-4 text-xs">
          {/* Alerta de Impacto */}
          <div className="p-3.5 rounded-3 border border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300 flex items-start gap-3">
            <ShieldAlert size={20} className="shrink-0 mt-0.5" />
            <div className="space-y-1 text-[9pt] leading-relaxed">
              <p className="font-bold text-fg-primary">
                Atenção: O estoque do produto será revertido imediatamente!
              </p>
              <p className="text-fg-secondary">
                Ao excluir esta entrada de{' '}
                <strong className="text-rose-600 dark:text-rose-400">
                  {qtdMov.toFixed(0)} {movement.produtoUnidade || 'UND'}
                </strong>
                , a quantidade será estornada (subtraída) do saldo atual de{' '}
                <strong>{movement.produtoDescricao}</strong>. Esta ação é registrada na auditoria.
              </p>
            </div>
          </div>

          {/* Comparativo de Saldo */}
          <div className="rounded-3 border border-border bg-brand-50 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-[9pt]">
              <span className="text-fg-muted">Produto:</span>
              <span className="font-bold text-fg-primary uppercase truncate max-w-[260px]">
                {movement.produtoDescricao}
              </span>
            </div>

            {saldoAtualProduto !== null && saldoRevertido !== null && (
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/60 text-center">
                <div className="rounded-2 bg-surface p-2 border border-border/80">
                  <span className="text-[10px] text-fg-muted block uppercase font-medium">Saldo Atual</span>
                  <span className="font-mono font-bold text-fg-primary text-sm">
                    {saldoAtualProduto.toFixed(0)} {movement.produtoUnidade || 'UND'}
                  </span>
                </div>
                <div className="rounded-2 bg-rose-500/15 p-2 border border-rose-500/30 text-rose-600 dark:text-rose-400">
                  <span className="text-[10px] block uppercase font-bold">Estorno</span>
                  <span className="font-mono font-bold text-sm">
                    -{qtdMov.toFixed(0)} {movement.produtoUnidade || 'UND'}
                  </span>
                </div>
                <div className="rounded-2 bg-surface p-2 border border-border/80">
                  <span className="text-[10px] text-fg-muted block uppercase font-medium">Saldo Após Exclusão</span>
                  <span
                    className={cn(
                      'font-mono font-bold text-sm',
                      saldoRevertido < 0 ? 'text-rose-600' : 'text-fg-primary'
                    )}
                  >
                    {saldoRevertido.toFixed(0)} {movement.produtoUnidade || 'UND'}
                  </span>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between text-[8.5pt] text-fg-muted pt-2 border-t border-border/50">
              {movement.numeroNf && <span>NF: {movement.numeroNf}</span>}
              {movement.fornecedorNome && <span>Fornecedor: {movement.fornecedorNome}</span>}
              <span>Valor: {formatCurrencyBRL(movement.custoTotal)}</span>
            </div>
          </div>

          {/* Justificativa */}
          <div>
            <label className="block text-[9pt] font-semibold text-fg-primary mb-1">
              Motivo do Cancelamento / Justificativa (Opcional):
            </label>
            <input
              type="text"
              placeholder="Ex: Entrada lançada com NF incorreta / Lançamento duplicado"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              className="h-8.5 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary placeholder:text-fg-muted focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
            />
          </div>

          {/* Botões */}
          <div className="pt-3 border-t border-border flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="rounded-3 border border-border bg-surface px-4 py-1.5 text-xs font-semibold text-fg-secondary hover:bg-brand-100 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-3 bg-rose-600 px-4 py-1.5 text-xs font-bold text-white shadow-1 hover:bg-rose-700 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Trash2 size={13} />
              <span>{isLoading ? 'Estornando...' : 'Confirmar Exclusão e Estorno'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

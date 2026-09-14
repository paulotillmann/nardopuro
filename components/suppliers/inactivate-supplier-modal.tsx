'use client';

import * as React from 'react';
import { CheckCircle2, X, ShieldAlert, Ban } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { Fornecedor } from '@/db/schema/fornecedores';
import { Button } from '@/components/ui/button';

export interface InactivateSupplierModalProps {
  isOpen: boolean;
  fornecedor: Fornecedor | null;
  onClose: () => void;
  onConfirm: (fornecedorId: string, novoStatus: boolean, motivo?: string) => Promise<void>;
}

export function InactivateSupplierModal({
  isOpen,
  fornecedor,
  onClose,
  onConfirm,
}: InactivateSupplierModalProps) {
  const [motivo, setMotivo] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setMotivo('');
      setIsLoading(false);
    }
  }, [isOpen]);

  if (!isOpen || !fornecedor) return null;

  const isCurrentlyActive = fornecedor.ativo;
  const targetStatus = !isCurrentlyActive;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onConfirm(fornecedor.id, targetStatus, motivo.trim() || undefined);
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-surface-subtle">
          <div className="flex items-center gap-2.5">
            <div
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-lg',
                isCurrentlyActive
                  ? 'bg-[#B44242]/15 text-[#B44242]'
                  : 'bg-[#2E7D5B]/15 text-[#2E7D5B]',
              )}
            >
              {isCurrentlyActive ? <Ban size={18} /> : <CheckCircle2 size={18} />}
            </div>
            <div>
              <h4 className="text-xs font-bold text-fg-primary">
                {isCurrentlyActive ? 'Inativar Cadastro de Fornecedor' : 'Reativar Cadastro de Fornecedor'}
              </h4>
              <p className="text-[11px] text-fg-muted font-mono">
                Cód #{fornecedor.codigo} • {fornecedor.tipoPessoa}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-lg p-1.5 text-fg-muted hover:text-fg-primary hover:bg-brand-100 transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content & Form */}
        <form onSubmit={handleConfirm} className="p-4 space-y-3.5 text-xs">
          {/* Main Warning Box */}
          <div
            className={cn(
              'p-3.5 rounded-xl border flex items-start gap-3',
              isCurrentlyActive
                ? 'bg-[#B44242]/10 border-[#B44242]/30 text-[#B44242]'
                : 'bg-[#2E7D5B]/10 border-[#2E7D5B]/30 text-[#2E7D5B]',
            )}
          >
            <ShieldAlert size={20} className="shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs leading-relaxed">
              {isCurrentlyActive ? (
                <>
                  <p className="font-bold text-fg-primary">
                    Atenção: O fornecedor não será mais exibido para consulta!
                  </p>
                  <p className="text-fg-secondary">
                    Ao inativar <strong>{fornecedor.nomeRazaoSocial}</strong>, este registro será ocultado de todas as consultas, novos pedidos de compra e movimentações no sistema.
                  </p>
                </>
              ) : (
                <>
                  <p className="font-bold text-fg-primary">
                    Reativar este fornecedor no sistema?
                  </p>
                  <p className="text-fg-secondary">
                    Ao reativar <strong>{fornecedor.nomeRazaoSocial}</strong>, ele voltará a estar disponível para consultas, pedidos de compra e movimentações comerciais.
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Supplier Details Summary */}
          <div className="p-3 rounded-xl bg-brand-50 border border-border/80 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-fg-muted">Razão Social:</span>
              <span className="font-semibold text-fg-primary uppercase truncate max-w-[220px]">
                {fornecedor.nomeRazaoSocial}
              </span>
            </div>
            {fornecedor.cpfCnpj && (
              <div className="flex justify-between font-mono">
                <span className="text-fg-muted">Documento:</span>
                <span className="text-fg-secondary">{fornecedor.cpfCnpj}</span>
              </div>
            )}
            {fornecedor.cidade && (
              <div className="flex justify-between">
                <span className="text-fg-muted">Localização:</span>
                <span className="text-fg-secondary uppercase">
                  {fornecedor.cidade} {fornecedor.estado ? `/ ${fornecedor.estado}` : ''}
                </span>
              </div>
            )}
            {fornecedor.categoria && (
              <div className="flex justify-between">
                <span className="text-fg-muted">Categoria:</span>
                <span className="text-fg-secondary">{fornecedor.categoria}</span>
              </div>
            )}
          </div>

          {/* Motivo (Opcional) */}
          <div>
            <label className="block text-xs font-semibold text-fg-primary mb-1">
              Motivo ou Justificativa (Opcional):
            </label>
            <input
              type="text"
              placeholder={isCurrentlyActive ? 'Ex: Empresa encerrou atividades / Problemas com entregas' : 'Ex: Regularização cadastral / Retomada de parceria'}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary placeholder:text-fg-muted focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-border flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant={isCurrentlyActive ? 'destructive' : 'primary'}
              size="sm"
              disabled={isLoading}
            >
              {isLoading
                ? 'Processando...'
                : isCurrentlyActive
                ? 'Sim, Inativar Fornecedor'
                : 'Confirmar Reativação'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

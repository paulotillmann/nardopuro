'use client';

import * as React from 'react';
import {
  UserCheck,
  User,
  AlertCircle,
  X,
  Loader2,
  Info,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { VendaRow, VendedorOption } from '@/components/vendas/types';
import { updateVendedorVendaAction } from '@/app/actions/vendas';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';
import { toast } from '@/lib/toast';

interface AlterarVendedorModalProps {
  isOpen: boolean;
  venda: VendaRow | null;
  vendedores: VendedorOption[];
  onClose: () => void;
  onSuccess: () => void;
}

export function AlterarVendedorModal({
  isOpen,
  venda,
  vendedores,
  onClose,
  onSuccess,
}: AlterarVendedorModalProps) {
  const [selectedVendedorId, setSelectedVendedorId] = React.useState('');
  const [motivo, setMotivo] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (isOpen && venda) {
      setSelectedVendedorId(venda.vendedorId || '');
      setMotivo('');
    }
  }, [isOpen, venda]);

  if (!isOpen || !venda) return null;

  const currentVendedorNome = venda.vendedorNome || 'Nenhum vendedor vinculado';
  const hasChanged = selectedVendedorId !== '' && selectedVendedorId !== (venda.vendedorId || '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVendedorId) {
      toast.error('Selecione o novo vendedor.');
      return;
    }
    if (!hasChanged) {
      toast.info('Selecione um vendedor diferente do atual.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await updateVendedorVendaAction(
        venda.id,
        selectedVendedorId,
        motivo.trim() || undefined
      );

      if (res.success) {
        toast.success(`Vendedor da venda #${venda.numero} alterado com sucesso!`);
        onSuccess();
        onClose();
      } else {
        toast.error(res.error || 'Erro ao alterar o vendedor da venda.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha na comunicação com o servidor.';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal Dialog */}
      <div className="relative z-10 w-full max-w-md mx-4 rounded-5 border border-border/80 bg-surface p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isSubmitting}
          className="absolute top-4 right-4 p-1.5 rounded-2 text-fg-muted hover:text-fg-primary hover:bg-brand-100 transition-colors cursor-pointer disabled:pointer-events-none"
          title="Fechar"
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-3 bg-sky-500/10 border border-sky-500/20 text-sky-600 dark:text-sky-400">
            <UserCheck size={20} />
          </div>
          <div>
            <h3 className="font-display text-tgph-4 font-bold text-fg-primary">
              Alterar Vendedor da Venda
            </h3>
            <p className="text-xs text-fg-muted">
              Venda #{String(venda.numero).padStart(4, '0')} • {venda.clienteNome || 'Cliente não informado'}
            </p>
          </div>
        </div>

        {/* Resumo da Venda */}
        <div className="rounded-3 border border-border bg-brand-50/50 dark:bg-brand-900/10 p-3.5 mb-4 space-y-2 text-xs">
          <div className="flex justify-between items-center text-fg-secondary">
            <span>Valor Total da Venda:</span>
            <span className="font-mono font-bold text-fg-primary">
              {formatCurrencyBRL(venda.valorTotal || 0)}
            </span>
          </div>
          <div className="flex justify-between items-center text-fg-secondary">
            <span>Status Atual:</span>
            <span className="font-semibold text-fg-primary uppercase text-[11px]">
              {venda.status}
            </span>
          </div>
          <div className="flex justify-between items-center pt-1 border-t border-border/50">
            <span className="text-fg-secondary">Vendedor Atual:</span>
            <span className="font-bold text-sky-600 dark:text-sky-400 flex items-center gap-1">
              <User size={12} />
              {currentVendedorNome}
            </span>
          </div>
        </div>

        {/* Aviso de Impacto */}
        <div className="rounded-3 border border-sky-500/20 bg-sky-500/5 p-3 mb-5 flex items-start gap-2.5">
          <Info size={16} className="text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
          <p className="text-[11.5px] leading-relaxed text-fg-secondary">
            A troca de vendedor atualiza os relatórios de desempenho e transfere a apuração de comissões desta venda para o novo vendedor, <strong>sem alterar estoque ou parcelas financeiras</strong>.
          </p>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-fg-primary mb-1.5">
              Novo Vendedor <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedVendedorId}
              onChange={(e) => setSelectedVendedorId(e.target.value)}
              disabled={isSubmitting}
              className="w-full rounded-2.5 border border-border bg-surface px-3 py-2 text-xs text-fg-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all cursor-pointer"
            >
              <option value="" disabled>
                Selecione o novo vendedor...
              </option>
              {vendedores.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.codigo ? `#${v.codigo} - ` : ''}{v.nome}{v.apelido ? ` (${v.apelido})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-fg-primary mb-1.5">
              Motivo / Observação <span className="text-fg-muted font-normal">(opcional)</span>
            </label>
            <textarea
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              disabled={isSubmitting}
              rows={2}
              placeholder="Ex: Correção de lançamento ou venda atendida em conjunto..."
              className="w-full rounded-2.5 border border-border bg-surface px-3 py-2 text-xs text-fg-primary placeholder:text-fg-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary resize-none transition-all"
            />
          </div>

          {/* Ações */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border/80">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={!hasChanged || isSubmitting}
              className="bg-brand-primary text-white hover:bg-brand-primary/90 flex items-center gap-1.5"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <UserCheck size={13} />
                  Confirmar Alteração
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}


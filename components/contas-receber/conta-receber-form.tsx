'use client';

import * as React from 'react';
import {
  Save,
  X,
  User,
  CreditCard,
  Calendar,
  DollarSign,
  FileText,
  Tag,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type {
  ContaReceberFormData,
  ClienteOption,
  FormaPagamentoOption,
} from '@/components/contas-receber/types';
import type { ContaReceber } from '@/db/schema/contas-receber';

interface ContaReceberFormProps {
  initialData?: ContaReceber | null;
  onSave: (formData: ContaReceberFormData) => Promise<{ success: boolean; error?: string }>;
  onCancel: () => void;
}

export function ContaReceberForm({
  initialData,
  onSave,
  onCancel,
}: ContaReceberFormProps) {
  const isEdit = !!initialData;

  // Form state
  const [documento, setDocumento] = React.useState(initialData?.documento || '');
  const [clienteId, setClienteId] = React.useState(initialData?.clienteId || '');
  const [clienteNome, setClienteNome] = React.useState(initialData?.clienteNome || '');
  const [formaPagamentoId, setFormaPagamentoId] = React.useState(initialData?.formaPagamentoId || '');
  const [formaPagamentoNome, setFormaPagamentoNome] = React.useState(initialData?.formaPagamentoNome || '');
  const [dataVencimento, setDataVencimento] = React.useState(initialData?.dataVencimento || '');
  const [valorOriginal, setValorOriginal] = React.useState(String(initialData?.valorOriginal || ''));
  const [categoria, setCategoria] = React.useState(initialData?.categoria || 'Outros');
  const [observacoes, setObservacoes] = React.useState(initialData?.observacoes || '');

  // Options
  const [clientesOptions, setClientesOptions] = React.useState<ClienteOption[]>([]);
  const [formasPgtoOptions, setFormasPgtoOptions] = React.useState<FormaPagamentoOption[]>([]);
  const [isLoadingOptions, setIsLoadingOptions] = React.useState(true);

  // Submission
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState('');

  // Load options
  React.useEffect(() => {
    const loadOptions = async () => {
      setIsLoadingOptions(true);
      try {
        const [cliRes, fpRes] = await Promise.all([
          import('@/app/actions/contas-receber').then((m) => m.getClientesForContasAction()),
          import('@/app/actions/contas-receber').then((m) => m.getFormasPagamentoForContasAction()),
        ]);

        if (cliRes.success) setClientesOptions(cliRes.data);
        if (fpRes.success) setFormasPgtoOptions(fpRes.data);
      } catch {
        // Silently fail; options will be empty
      } finally {
        setIsLoadingOptions(false);
      }
    };
    loadOptions();
  }, []);

  // Quando muda o cliente selecionado
  const handleClienteChange = (id: string) => {
    setClienteId(id);
    const found = clientesOptions.find((c) => c.id === id);
    setClienteNome(found?.nomeRazaoSocial || '');
  };

  // Quando muda a forma de pagamento selecionada
  const handleFormaPgtoChange = (id: string) => {
    setFormaPagamentoId(id);
    const found = formasPgtoOptions.find((f) => f.id === id);
    setFormaPagamentoNome(found?.nome || '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!dataVencimento) {
      setError('Data de vencimento é obrigatória.');
      return;
    }

    const val = parseFloat(valorOriginal.replace(/[^\d.,]/g, '').replace(',', '.'));
    if (!val || val <= 0) {
      setError('Valor original deve ser maior que zero.');
      return;
    }

    setIsSaving(true);

    try {
      const result = await onSave({
        id: initialData?.id,
        documento: documento.trim() || undefined,
        clienteId: clienteId || undefined,
        clienteNome: clienteNome || undefined,
        formaPagamentoId: formaPagamentoId || undefined,
        formaPagamentoNome: formaPagamentoNome || undefined,
        dataVencimento,
        valorOriginal: val.toFixed(2),
        categoria: categoria || 'Outros',
        observacoes: observacoes.trim() || undefined,
      });

      if (!result.success) {
        setError(result.error || 'Erro ao salvar título.');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro inesperado.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-border/60">
        <div className="flex h-9 w-9 items-center justify-center rounded-3 bg-emerald-500/10">
          <FileText size={18} className="text-emerald-600" />
        </div>
        <div>
          <h3 className="font-display text-tgph-3 font-bold text-fg-primary">
            {isEdit ? 'Editar Título' : 'Novo Título Manual'}
          </h3>
          <p className="text-[9pt] text-fg-muted">
            {isEdit
              ? `Editando ${initialData?.documento}`
              : 'Cadastre um título avulso no contas a receber'}
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-3 border border-rose-500/30 bg-rose-500/10 p-3">
          <p className="text-xs font-medium text-rose-600">{error}</p>
        </div>
      )}

      {/* Campos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Documento */}
        <div>
          <label className="text-xs font-semibold text-fg-secondary mb-1.5 block">
            <FileText size={12} className="inline mr-1" />
            Nº Documento
          </label>
          <input
            type="text"
            value={documento}
            onChange={(e) => setDocumento(e.target.value)}
            placeholder="Automático se não informado"
            className="h-9 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary placeholder:text-fg-muted focus:border-accent-9 focus:ring-1 focus:ring-accent-9"
          />
        </div>

        {/* Categoria */}
        <div>
          <label className="text-xs font-semibold text-fg-secondary mb-1.5 block">
            <Tag size={12} className="inline mr-1" />
            Categoria
          </label>
          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="h-9 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:border-accent-9"
          >
            <option value="Venda">Venda</option>
            <option value="Serviço">Serviço</option>
            <option value="Aluguel">Aluguel</option>
            <option value="Comissão">Comissão</option>
            <option value="Outros">Outros</option>
          </select>
        </div>

        {/* Cliente */}
        <div className="sm:col-span-2">
          <label className="text-xs font-semibold text-fg-secondary mb-1.5 block">
            <User size={12} className="inline mr-1" />
            Cliente / Devedor
          </label>
          <select
            value={clienteId}
            onChange={(e) => handleClienteChange(e.target.value)}
            disabled={isLoadingOptions}
            className="h-9 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:border-accent-9 disabled:opacity-50"
          >
            <option value="">— Selecione o cliente —</option>
            {clientesOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nomeRazaoSocial} {c.cpfCnpj ? `(${c.cpfCnpj})` : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Forma de Pagamento */}
        <div>
          <label className="text-xs font-semibold text-fg-secondary mb-1.5 block">
            <CreditCard size={12} className="inline mr-1" />
            Forma de Pagamento
          </label>
          <select
            value={formaPagamentoId}
            onChange={(e) => handleFormaPgtoChange(e.target.value)}
            disabled={isLoadingOptions}
            className="h-9 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:border-accent-9 disabled:opacity-50"
          >
            <option value="">— Selecione —</option>
            {formasPgtoOptions.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nome} {f.tipo ? `(${f.tipo})` : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Data de Vencimento */}
        <div>
          <label className="text-xs font-semibold text-fg-secondary mb-1.5 block">
            <Calendar size={12} className="inline mr-1" />
            Data de Vencimento *
          </label>
          <input
            type="date"
            value={dataVencimento}
            onChange={(e) => setDataVencimento(e.target.value)}
            className="h-9 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:border-accent-9 focus:ring-1 focus:ring-accent-9"
            required
          />
        </div>

        {/* Valor Original */}
        <div>
          <label className="text-xs font-semibold text-fg-secondary mb-1.5 block">
            <DollarSign size={12} className="inline mr-1" />
            Valor Original (R$) *
          </label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={valorOriginal}
            onChange={(e) => setValorOriginal(e.target.value)}
            placeholder="0,00"
            className="h-9 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary placeholder:text-fg-muted focus:border-accent-9 focus:ring-1 focus:ring-accent-9"
            required
          />
        </div>

        {/* Observações */}
        <div className="sm:col-span-2">
          <label className="text-xs font-semibold text-fg-muted mb-1.5 block">Observações</label>
          <textarea
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            placeholder="Informações adicionais sobre o título..."
            rows={3}
            className="w-full rounded-3 border border-border bg-surface px-3 py-2 text-xs text-fg-primary placeholder:text-fg-muted focus:ring-2 focus:ring-accent-9/30 focus:border-accent-9 transition-colors resize-none"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 pt-4 border-t border-border/60">
        <Button
          type="submit"
          disabled={isSaving}
          className="gap-2 cursor-pointer"
        >
          {isSaving ? (
            <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
          ) : (
            <Save size={16} />
          )}
          <span>{isEdit ? 'Salvar Alterações' : 'Cadastrar Título'}</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="gap-2 cursor-pointer text-fg-secondary"
        >
          <X size={16} />
          <span>Cancelar</span>
        </Button>
      </div>
    </form>
  );
}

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
  Layers,
  Clock,
  Check,
  AlertCircle,
} from 'lucide-react';
import {
  maskCurrency,
  parseCurrencyInput,
  formatNumberPtBr,
  formatCurrencyBRL,
  parseCondicaoPagamento,
} from '@/lib/utils/masks-and-validators';
import type {
  ContaReceberFormData,
  ClienteOption,
  FormaPagamentoOption,
  ParcelaPreview,
} from '@/components/contas-receber/types';
import type { ContaReceber } from '@/db/schema/contas-receber';

interface ContaReceberFormProps {
  initialData?: ContaReceber | null;
  onSave: (formData: ContaReceberFormData) => Promise<{ success: boolean; error?: string }>;
  onCancel: () => void;
}

const ATALHOS_PARCELAMENTO = [
  { label: 'À Vista', value: '0' },
  { label: '30 dias', value: '30' },
  { label: '15/45', value: '15/45' },
  { label: '30/60', value: '30/60' },
  { label: '30/60/90', value: '30/60/90' },
  { label: '30/60/90/120', value: '30/60/90/120' },
  { label: '0/30/60', value: '0/30/60' },
];

export function ContaReceberForm({
  initialData,
  onSave,
  onCancel,
}: ContaReceberFormProps) {
  const isEdit = !!initialData;
  const todayStr = new Date().toISOString().split('T')[0];

  // Form state
  const [documento, setDocumento] = React.useState(initialData?.documento || '');
  const [clienteId, setClienteId] = React.useState(initialData?.clienteId || '');
  const [clienteNome, setClienteNome] = React.useState(initialData?.clienteNome || '');
  const [formaPagamentoId, setFormaPagamentoId] = React.useState(initialData?.formaPagamentoId || '');
  const [formaPagamentoNome, setFormaPagamentoNome] = React.useState(initialData?.formaPagamentoNome || '');
  const [dataEmissao, setDataEmissao] = React.useState(
    initialData?.dataEmissao
      ? new Date(initialData.dataEmissao).toISOString().split('T')[0]
      : todayStr,
  );
  const [dataVencimento, setDataVencimento] = React.useState(
    initialData?.dataVencimento || todayStr,
  );
  const [valorOriginal, setValorOriginal] = React.useState(
    initialData?.valorOriginal ? formatNumberPtBr(initialData.valorOriginal) : '',
  );
  const [condicaoPagamento, setCondicaoPagamento] = React.useState('');
  const [categoria, setCategoria] = React.useState(initialData?.categoria || 'Outros');
  const [observacoes, setObservacoes] = React.useState(initialData?.observacoes || '');

  // Options
  const [clientesOptions, setClientesOptions] = React.useState<ClienteOption[]>([]);
  const [formasPgtoOptions, setFormasPgtoOptions] = React.useState<FormaPagamentoOption[]>([]);
  const [isLoadingOptions, setIsLoadingOptions] = React.useState(true);

  // Submission
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState('');

  // Status calculado do vencimento (Vencido, Vence hoje, A vencer)
  const vencimentoStatus = React.useMemo(() => {
    if (!dataVencimento) return null;
    const [y, m, d] = dataVencimento.split('-').map(Number);
    if (!y || !m || !d) return null;
    const vencDate = new Date(y, m - 1, d);
    const [ty, tm, td] = todayStr.split('-').map(Number);
    const todayDate = new Date(ty, tm - 1, td);

    const diffTime = vencDate.getTime() - todayDate.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      const diasAtraso = Math.abs(diffDays);
      return {
        tipo: 'vencido' as const,
        dias: diasAtraso,
        label: `Vencido há ${diasAtraso} dia${diasAtraso > 1 ? 's' : ''}`,
        badgeClass: 'text-rose-600 bg-rose-500/10 border-rose-500/30',
      };
    } else if (diffDays === 0) {
      return {
        tipo: 'hoje' as const,
        dias: 0,
        label: 'Vence hoje',
        badgeClass: 'text-amber-600 bg-amber-500/10 border-amber-500/30',
      };
    } else {
      return {
        tipo: 'a_vencer' as const,
        dias: diffDays,
        label: `A vencer em ${diffDays} dia${diffDays > 1 ? 's' : ''}`,
        badgeClass: 'text-sky-600 bg-sky-500/10 border-sky-500/30',
      };
    }
  }, [dataVencimento, todayStr]);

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

  // Calcular parcelas em tempo real para pré-visualização
  const parcelasCalculadas = React.useMemo<ParcelaPreview[]>(() => {
    if (isEdit || !condicaoPagamento.trim()) return [];

    const diasList = parseCondicaoPagamento(condicaoPagamento);
    if (!diasList || diasList.length === 0) return [];

    const valTotal = parseCurrencyInput(valorOriginal);
    const total = diasList.length;
    const valBase = total > 0 ? parseFloat((valTotal / total).toFixed(2)) : 0;
    const valUltima = total > 0 ? parseFloat((valTotal - (valBase * (total - 1))).toFixed(2)) : 0;

    const baseDate = dataEmissao ? new Date(dataEmissao + 'T12:00:00') : new Date();
    const docBase = documento.trim() || 'MAN-NOVO';

    return diasList.map((dias, idx) => {
      const numParcela = idx + 1;
      const isUltima = numParcela === total;
      const vDate = new Date(baseDate);
      vDate.setDate(vDate.getDate() + dias);
      const isVencida = vDate.toISOString().split('T')[0] < todayStr;

      return {
        numero: numParcela,
        total,
        documento: total > 1 ? `${docBase}/${String(numParcela).padStart(2, '0')}` : docBase,
        dias,
        dataVencimento: vDate.toLocaleDateString('pt-BR'),
        valor: isUltima && total > 1 ? valUltima : valBase,
        isVencida,
      };
    });
  }, [isEdit, condicaoPagamento, valorOriginal, dataEmissao, documento, todayStr]);

  // Altera condição de parcelamento e sincroniza vencimento se for parcela única
  const handleCondicaoChange = (novaCondicao: string) => {
    setCondicaoPagamento(novaCondicao);
    if (novaCondicao.trim()) {
      const diasList = parseCondicaoPagamento(novaCondicao);
      if (diasList && diasList.length === 1) {
        const baseDate = dataEmissao ? new Date(dataEmissao + 'T12:00:00') : new Date();
        baseDate.setDate(baseDate.getDate() + diasList[0]);
        setDataVencimento(baseDate.toISOString().split('T')[0]);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const val = parseCurrencyInput(valorOriginal);
    if (!val || val <= 0) {
      setError('Valor original deve ser maior que zero.');
      return;
    }

    if (!dataVencimento && parcelasCalculadas.length === 0) {
      setError('Data de vencimento é obrigatória.');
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
        dataEmissao,
        dataVencimento,
        valorOriginal: val.toFixed(2),
        categoria: categoria || 'Outros',
        observacoes: observacoes.trim() || undefined,
        condicaoPagamento: !isEdit && condicaoPagamento.trim() ? condicaoPagamento.trim() : undefined,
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
              : 'Cadastre um título avulso, vencido ou gere parcelamentos no contas a receber'}
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-3 border border-rose-500/30 bg-rose-500/10 p-3">
          <p className="text-xs font-medium text-rose-600">{error}</p>
        </div>
      )}

      {/* Campos Principais */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Documento */}
        <div>
          <label className="text-xs font-semibold text-fg-secondary mb-1.5 block">
            <FileText size={12} className="inline mr-1" />
            Nº Documento / Prefixo
          </label>
          <input
            type="text"
            value={documento}
            onChange={(e) => setDocumento(e.target.value)}
            placeholder="Automático (ex: DUP-001)"
            className="h-9 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary placeholder:text-fg-muted focus:border-accent-9 focus:ring-1 focus:ring-accent-9 uppercase"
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

        {/* Valor Original com Máscara PT-BR */}
        <div>
          <label className="text-xs font-semibold text-fg-secondary mb-1.5 block">
            <DollarSign size={12} className="inline mr-1" />
            Valor Original (R$) *
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-fg-muted">
              R$
            </span>
            <input
              type="text"
              value={valorOriginal}
              onChange={(e) => setValorOriginal(maskCurrency(e.target.value))}
              placeholder="0,00"
              className="h-9 w-full rounded-3 border border-border bg-surface pl-9 pr-3 text-xs font-mono font-bold text-fg-primary placeholder:text-fg-muted focus:border-accent-9 focus:ring-1 focus:ring-accent-9"
              required
            />
          </div>
        </div>

        {/* Data de Emissão (Base) */}
        <div>
          <label className="text-xs font-semibold text-fg-secondary mb-1.5 block">
            <Calendar size={12} className="inline mr-1" />
            Data de Emissão *
          </label>
          <input
            type="date"
            value={dataEmissao}
            onChange={(e) => setDataEmissao(e.target.value)}
            className="h-9 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:border-accent-9 focus:ring-1 focus:ring-accent-9"
            required
          />
        </div>

        {/* Data de Vencimento (Aceita qualquer data: anterior/vencida, hoje ou futura) */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-fg-secondary flex items-center gap-1">
              <Clock size={12} className="inline" />
              <span>Data de Vencimento {parcelasCalculadas.length > 1 ? '(1ª Parcela)' : '*'}</span>
            </label>
            {vencimentoStatus && (
              <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full border ${vencimentoStatus.badgeClass}`}>
                {vencimentoStatus.label}
              </span>
            )}
          </div>
          <input
            type="date"
            value={dataVencimento}
            onChange={(e) => setDataVencimento(e.target.value)}
            className={`h-9 w-full rounded-3 border bg-surface px-3 text-xs text-fg-primary focus:border-accent-9 focus:ring-1 focus:ring-accent-9 ${
              vencimentoStatus?.tipo === 'vencido'
                ? 'border-rose-300 dark:border-rose-900/60 bg-rose-50/20'
                : 'border-border'
            }`}
            required
          />
          {vencimentoStatus?.tipo === 'vencido' && (
            <p className="mt-1 text-[11px] text-rose-600 font-medium flex items-center gap-1">
              <AlertCircle size={12} className="shrink-0" />
              <span>Título vencido: será registrado como <strong>Inadimplente / Em atraso</strong> no painel.</span>
            </p>
          )}
        </div>

        {/* Condição de Pagamento / Parcelamento (Somente no Cadastro) */}
        {!isEdit && (
          <div className="sm:col-span-2 rounded-4 border border-border/70 bg-brand-50/50 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-fg-primary flex items-center gap-1.5">
                <Layers size={14} className="text-accent-9" />
                Condição de Parcelamento
              </label>
              <span className="text-[8.5pt] text-fg-muted">
                Exemplos: <strong>30/60/90</strong>, <strong>15/45</strong>, <strong>30 dias</strong>, <strong>3x</strong>
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="text"
                value={condicaoPagamento}
                onChange={(e) => handleCondicaoChange(e.target.value)}
                placeholder="Ex: 30/60/90 ou 15/45 ou 30 dias"
                className="h-9 flex-1 rounded-3 border border-border bg-surface px-3 text-xs font-mono font-medium text-fg-primary placeholder:text-fg-muted focus:border-accent-9 focus:ring-1 focus:ring-accent-9"
              />
              {condicaoPagamento && (
                <button
                  type="button"
                  onClick={() => setCondicaoPagamento('')}
                  className="px-2.5 py-1 text-xs text-fg-muted hover:text-rose-600 transition-colors cursor-pointer"
                >
                  Limpar
                </button>
              )}
            </div>

            {/* Atalhos Rápidos */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[8pt] text-fg-muted font-medium mr-1">Atalhos:</span>
              {ATALHOS_PARCELAMENTO.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleCondicaoChange(item.value)}
                  className={`px-2 py-0.5 rounded-full text-[8pt] font-semibold border transition-all cursor-pointer ${
                    condicaoPagamento === item.value
                      ? 'bg-accent-9 text-white border-accent-9 shadow-sm'
                      : 'bg-surface border-border text-fg-secondary hover:border-accent-9 hover:text-accent-9'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Pré-visualização das Parcelas */}
            {parcelasCalculadas.length > 1 && (
              <div className="mt-3 pt-3 border-t border-border/60">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[8.5pt] font-bold text-fg-primary flex items-center gap-1 text-emerald-600">
                    <Check size={12} />
                    {parcelasCalculadas.length} Títulos serão gerados automaticamente:
                  </span>
                  <span className="text-[8.5pt] font-bold text-fg-primary font-mono">
                    Total: {formatCurrencyBRL(parseCurrencyInput(valorOriginal))}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {parcelasCalculadas.map((p) => (
                    <div
                      key={p.numero}
                      className={`rounded-3 border p-2.5 shadow-sm space-y-1 ${
                        p.isVencida ? 'border-rose-300 dark:border-rose-900/40 bg-rose-50/30' : 'border-border/80 bg-surface'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[8.5pt]">
                        <span className="font-bold text-fg-secondary">
                          Parcela {p.numero}/{p.total}
                        </span>
                        <span className="font-mono font-bold text-emerald-600">
                          {formatCurrencyBRL(p.valor)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[8pt] text-fg-muted">
                        <span>Vencimento:</span>
                        <span className={`font-semibold flex items-center gap-1 ${p.isVencida ? 'text-rose-600' : 'text-fg-primary'}`}>
                          {p.dataVencimento} ({p.dias}d)
                          {p.isVencida && <span className="text-[7.5pt] px-1 py-0.2 bg-rose-500/10 text-rose-600 rounded font-bold">Vencida</span>}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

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

      {/* Bottom Actions Bar */}
      <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-border/60">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="rounded-3 border border-border bg-surface px-5 py-2 text-xs font-semibold text-fg-secondary hover:bg-brand-100 transition-colors cursor-pointer"
        >
          Cancelar / Voltar à Lista
        </button>

        <button
          type="submit"
          disabled={isSaving}
          className="relative group inline-flex items-center gap-1.5 rounded-3 bg-gradient-to-r from-[#0a0f1d] via-[#111827] to-[#0a0f1d] py-2 px-6 text-xs font-bold text-white border border-slate-800 shadow-md shadow-slate-950/20 hover:border-sky-500/50 hover:shadow-[0_0_20px_rgba(0,229,255,0.2)] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50"
        >
          {isSaving ? (
            <div className="animate-spin h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full" />
          ) : (
            <Save size={14} />
          )}
          <span>
            {isEdit
              ? 'Salvar Alterações'
              : parcelasCalculadas.length > 1
              ? `Gerar ${parcelasCalculadas.length} Parcelas`
              : 'Salvar Título a Receber'}
          </span>
        </button>
      </div>
    </form>
  );
}

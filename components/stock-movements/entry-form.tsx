'use client';

import * as React from 'react';
import {
  PackagePlus,
  ArrowLeft,
  Save,
  AlertCircle,
  Boxes,
  Search,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { formatCurrencyBRL, maskCurrency, parseCurrencyInput } from '@/lib/utils/masks-and-validators';
import type { Produto } from '@/db/schema/produtos';
import type { Fornecedor } from '@/db/schema/fornecedores';
import type { EntradaEstoqueFormData, TipoEntrada } from './types';

export interface EntryFormProps {
  products: Produto[];
  fornecedores: Fornecedor[];
  onSave: (data: EntradaEstoqueFormData) => Promise<{ success: boolean; error?: string }>;
  onCancel: () => void;
}

const TIPOS_ENTRADA: TipoEntrada[] = [
  'Compra',
  'Devolução de Cliente',
  'Ajuste de Inventário',
  'Transferência',
  'Bonificação',
  'Outro',
];

export function EntryForm({ products, fornecedores, onSave, onCancel }: EntryFormProps) {
  const [produtoId, setProdutoId] = React.useState('');
  const [fornecedorId, setFornecedorId] = React.useState('');
  const [tipoEntrada, setTipoEntrada] = React.useState<TipoEntrada>('Compra');
  const [quantidade, setQuantidade] = React.useState('');
  const [custoUnitario, setCustoUnitario] = React.useState('');
  const [numeroNf, setNumeroNf] = React.useState('');
  const [serieNf, setSerieNf] = React.useState('1');
  const [dataNf, setDataNf] = React.useState('');
  const [motivo, setMotivo] = React.useState('');
  const [productSearch, setProductSearch] = React.useState('');

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  // Produto selecionado (dados em tempo real)
  const selectedProduct = React.useMemo(() => {
    return products.find((p) => p.id === produtoId) || null;
  }, [products, produtoId]);

  // Filtragem de produtos no dropdown
  const filteredProducts = React.useMemo(() => {
    if (!productSearch.trim()) return products.filter(p => p.ativo);
    const search = productSearch.toLowerCase();
    return products.filter(
      (p) =>
        p.ativo &&
        (p.descricao.toLowerCase().includes(search) ||
          (p.codigoEan && p.codigoEan.includes(search)) ||
          String(p.codigo).includes(search)),
    );
  }, [products, productSearch]);

  // Cálculo automático do custo total
  const custoTotal = React.useMemo(() => {
    const qty = parseFloat(String(quantidade).replace(',', '.')) || 0;
    const unit = parseCurrencyInput(custoUnitario);
    return qty * unit;
  }, [quantidade, custoUnitario]);

  // Saldo projetado
  const saldoProjetado = React.useMemo(() => {
    if (!selectedProduct) return null;
    const atual = parseFloat(String(selectedProduct.estoqueAtual || '0'));
    const qty = parseFloat(String(quantidade).replace(',', '.')) || 0;
    return { anterior: atual, posterior: atual + qty };
  }, [selectedProduct, quantidade]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!produtoId) {
      setErrorMessage('Selecione um produto para registrar a entrada.');
      return;
    }

    const qty = parseFloat(String(quantidade).replace(',', '.'));
    if (!qty || qty <= 0) {
      setErrorMessage('A quantidade deve ser maior que zero.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: EntradaEstoqueFormData = {
        produtoId,
        fornecedorId: fornecedorId || undefined,
        tipoEntrada,
        quantidade,
        custoUnitario: custoUnitario || '0',
        numeroNf: numeroNf.trim() || undefined,
        serieNf: serieNf.trim() || undefined,
        dataNf: dataNf || undefined,
        motivo: motivo.trim() || undefined,
      };
      const res = await onSave(payload);
      if (!res.success) {
        setErrorMessage(res.error || 'Erro ao registrar entrada.');
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro inesperado.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 animate-in fade-in duration-200">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-4 bg-brand-50 border border-border">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-3 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <PackagePlus size={22} />
          </div>
          <div>
            <h3 className="font-display text-tgph-4 font-bold text-fg-primary">
              Registrar Entrada de Estoque
            </h3>
            <p className="text-tgph-1 text-fg-muted mt-0.5">
              Selecione o produto, informe quantidade, custo e dados da NF.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button type="button" onClick={onCancel} disabled={isSubmitting}
            className="inline-flex items-center gap-1.5 rounded-3 border border-border bg-surface px-4 py-2 text-xs font-semibold text-fg-secondary hover:bg-brand-100 transition-colors cursor-pointer">
            <ArrowLeft size={14} /><span>Cancelar</span>
          </button>
          <button type="submit" disabled={isSubmitting}
            className="relative group inline-flex items-center gap-1.5 rounded-3 bg-gradient-to-r from-[#0a0f1d] via-[#111827] to-[#0a0f1d] py-2 px-5 text-xs font-bold text-white border border-slate-800 shadow-md shadow-slate-950/20 hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.2)] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50">
            <Save size={14} />
            <span>{isSubmitting ? 'Gravando...' : 'Registrar Entrada'}</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="rounded-3 border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-600 dark:text-rose-400 flex items-start gap-2.5 animate-in slide-in-from-top-2">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <div className="space-y-0.5"><span className="font-bold">Erro:</span><p>{errorMessage}</p></div>
        </div>
      )}

      <div className="rounded-5 border border-border/80 bg-surface shadow-1 overflow-hidden">
        <div className="p-5 space-y-5">

          {/* Produto Selection */}
          <div className="space-y-2">
            <label className="block text-[9pt] font-bold text-fg-primary">Produto: *</label>
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
              <input type="text" placeholder="Buscar por descrição, EAN ou código..."
                value={productSearch} onChange={(e) => setProductSearch(e.target.value)}
                className="h-8.5 w-full rounded-3 border border-border bg-surface pl-8 pr-3 text-[9pt] text-fg-primary placeholder:text-fg-muted focus:border-accent-9 focus:ring-1 focus:ring-accent-9 mb-1.5" />
            </div>
            <select value={produtoId} onChange={(e) => setProdutoId(e.target.value)} required
              className="h-9 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:border-accent-9">
              <option value="">Selecione o produto...</option>
              {filteredProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  #{p.codigo} — {p.descricao} ({p.unidadeMedida})
                </option>
              ))}
            </select>
          </div>

          {/* Produto Info Card */}
          {selectedProduct && (
            <div className="p-3.5 rounded-3 bg-emerald-500/5 border border-emerald-500/20 text-[9pt] animate-in fade-in duration-200">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Boxes size={16} className="text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <span className="font-bold text-fg-primary uppercase">{selectedProduct.descricao}</span>
                    <span className="text-fg-muted block text-[8.5pt]">
                      EAN: {selectedProduct.codigoEan || '—'} • {selectedProduct.unidadeMedida} • Custo atual: {formatCurrencyBRL(selectedProduct.precoCusto)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-[9pt]">
                  <div className="text-center">
                    <span className="block text-fg-muted font-semibold">Saldo Atual</span>
                    <span className="font-bold text-fg-primary font-mono text-base">
                      {parseFloat(String(selectedProduct.estoqueAtual || '0')).toFixed(0)}
                    </span>
                  </div>
                  {saldoProjetado && parseFloat(String(quantidade).replace(',', '.')) > 0 && (
                    <div className="text-center">
                      <span className="block text-fg-muted font-semibold">Após Entrada</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono text-base">
                        {saldoProjetado.posterior.toFixed(0)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Quantidade e Custo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label className="block text-[9pt] font-bold text-fg-primary mb-1">Quantidade: *</label>
              <input type="text" required placeholder="Ex: 50"
                value={quantidade} onChange={(e) => setQuantidade(e.target.value)}
                className="h-9 w-full rounded-3 border border-border bg-surface px-3 font-mono font-bold text-xs text-fg-primary focus:border-accent-9 focus:ring-1 focus:ring-accent-9" />
            </div>
            <div>
              <label className="block text-[9pt] font-bold text-fg-primary mb-1">Custo Unitário (R$):</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-fg-muted font-bold">R$</span>
                <input type="text" placeholder="0,00"
                  value={custoUnitario} onChange={(e) => setCustoUnitario(maskCurrency(e.target.value))}
                  className="h-9 w-full rounded-3 border border-border bg-surface pl-9 pr-3 font-mono text-xs text-fg-primary focus:border-accent-9" />
              </div>
            </div>
            <div>
              <label className="block text-[9pt] font-semibold text-fg-primary mb-1">Custo Total (calculado):</label>
              <div className="h-9 w-full rounded-3 border border-border bg-brand-50 px-3 flex items-center font-mono font-bold text-xs text-emerald-600 dark:text-emerald-400">
                {formatCurrencyBRL(custoTotal)}
              </div>
            </div>
            <div>
              <label className="block text-[9pt] font-bold text-fg-primary mb-1">Tipo de Entrada:</label>
              <select value={tipoEntrada} onChange={(e) => setTipoEntrada(e.target.value as TipoEntrada)}
                className="h-9 w-full rounded-3 border border-border bg-surface px-2.5 text-xs text-fg-primary focus:border-accent-9">
                {TIPOS_ENTRADA.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          {/* Fornecedor e NF */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-[9pt] font-semibold text-fg-primary mb-1">Fornecedor:</label>
              <select value={fornecedorId} onChange={(e) => setFornecedorId(e.target.value)}
                className="h-9 w-full rounded-3 border border-border bg-surface px-2.5 text-xs text-fg-primary focus:border-accent-9">
                <option value="">Nenhum / Não informado</option>
                {fornecedores.filter(f => f.ativo).map((f) => (
                  <option key={f.id} value={f.id}>{f.nomeRazaoSocial}{f.nomeFantasia ? ` (${f.nomeFantasia})` : ''}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[9pt] font-semibold text-fg-primary mb-1">Número da NF:</label>
              <input type="text" placeholder="Ex: 123456"
                value={numeroNf} onChange={(e) => setNumeroNf(e.target.value)}
                className="h-9 w-full rounded-3 border border-border bg-surface px-3 font-mono text-xs text-fg-primary focus:border-accent-9" />
            </div>
            <div>
              <label className="block text-[9pt] font-semibold text-fg-primary mb-1">Série NF:</label>
              <input type="text" placeholder="1"
                value={serieNf} onChange={(e) => setSerieNf(e.target.value)}
                className="h-9 w-full rounded-3 border border-border bg-surface px-3 font-mono text-xs text-fg-primary focus:border-accent-9" />
            </div>
          </div>

          {/* Data NF e Motivo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[9pt] font-semibold text-fg-primary mb-1">Data de Emissão NF:</label>
              <input type="date" value={dataNf} onChange={(e) => setDataNf(e.target.value)}
                className="h-9 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:border-accent-9" />
            </div>
            <div>
              <label className="block text-[9pt] font-semibold text-fg-primary mb-1">Motivo / Observação:</label>
              <input type="text" placeholder="Ex: Reposição mensal de estoque — Pedido #4522"
                value={motivo} onChange={(e) => setMotivo(e.target.value)}
                className="h-9 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:border-accent-9" />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="flex items-center justify-end gap-2.5 pt-2">
        <button type="button" onClick={onCancel} disabled={isSubmitting}
          className="rounded-3 border border-border bg-surface px-5 py-2 text-xs font-semibold text-fg-secondary hover:bg-brand-100 transition-colors cursor-pointer">
          Cancelar
        </button>
        <button type="submit" disabled={isSubmitting}
          className="relative group inline-flex items-center gap-1.5 rounded-3 bg-gradient-to-r from-[#0a0f1d] via-[#111827] to-[#0a0f1d] py-2 px-6 text-xs font-bold text-white border border-slate-800 shadow-md shadow-slate-950/20 hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.2)] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50">
          <Save size={14} />
          <span>{isSubmitting ? 'Gravando Entrada...' : 'Confirmar Entrada no Estoque'}</span>
        </button>
      </div>
    </form>
  );
}

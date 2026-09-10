'use client';

import * as React from 'react';
import {
  Plus,
  Trash2,
  Search,
  CheckCircle2,
  Package,
  ShoppingCart,
  Calculator,
  FileText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type {
  VendaFormData,
  VendaItemFormData,
  VendaComItens,
  TipoVenda,
  ClienteOption,
  ProdutoOption,
} from '@/components/vendas/types';

interface VendaFormProps {
  initialData?: VendaComItens | null;
  clientes: ClienteOption[];
  produtos: ProdutoOption[];
  formasPagamento: { id: string; nome: string }[];
  onSave: (formData: VendaFormData) => Promise<{ success: boolean; error?: string }>;
  onCancel: () => void;
}

export function VendaForm({
  initialData,
  clientes,
  produtos,
  formasPagamento,
  onSave,
  onCancel,
}: VendaFormProps) {
  const isEditing = !!initialData;

  // Form state
  const [tipo, setTipo] = React.useState<TipoVenda>(initialData?.tipo as TipoVenda || 'PRE_VENDA');
  const [clienteId, setClienteId] = React.useState(initialData?.clienteId || '');
  const [clienteSearch, setClienteSearch] = React.useState('');
  const [showClienteDropdown, setShowClienteDropdown] = React.useState(false);
  const [formaPagamentoId, setFormaPagamentoId] = React.useState(initialData?.formaPagamentoId || '');
  const [condicaoPagamento, setCondicaoPagamento] = React.useState(initialData?.condicaoPagamento || '');
  const [descontoPercentual, setDescontoPercentual] = React.useState(String(initialData?.descontoPercentual || '0'));
  const [descontoValor, setDescontoValor] = React.useState(String(initialData?.descontoValor || '0'));
  const [lastEditedDiscount, setLastEditedDiscount] = React.useState<'PERCENT' | 'VALOR' | null>(() => {
    if (initialData?.descontoValor && parseFloat(initialData.descontoValor) > 0) return 'VALOR';
    if (initialData?.descontoPercentual && parseFloat(initialData.descontoPercentual) > 0) return 'PERCENT';
    return null;
  });
  const [acrescimo, setAcrescimo] = React.useState(String(initialData?.acrescimo || '0'));
  const [valorFrete, setValorFrete] = React.useState(String(initialData?.valorFrete || '0'));
  const [observacoes, setObservacoes] = React.useState(initialData?.observacoes || '');
  const [isSaving, setIsSaving] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  // Items
  const [itens, setItens] = React.useState<VendaItemFormData[]>(() => {
    if (initialData?.itens && initialData.itens.length > 0) {
      return initialData.itens.map((item) => ({
        produtoId: item.produtoId,
        produtoDescricao: item.produtoDescricao,
        produtoUnidade: item.produtoUnidade,
        quantidade: String(item.quantidade),
        precoUnitario: String(item.precoUnitario),
        descontoItemPercentual: String(item.descontoItemPercentual || '0'),
        descontoItemValor: String(item.descontoItemValor || '0'),
        valorTotalItem: String(item.valorTotalItem),
        observacoes: item.observacoes || '',
      }));
    }
    return [];
  });

  // Add product item
  const [produtoSearch, setProdutoSearch] = React.useState('');
  const [showProdutoDropdown, setShowProdutoDropdown] = React.useState(false);

  // Selected client name
  const selectedCliente = clientes.find((c) => c.id === clienteId);

  // Client search
  const filteredClientes = React.useMemo(() => {
    if (!clienteSearch.trim()) return clientes.slice(0, 20);
    const search = clienteSearch.toLowerCase();
    return clientes
      .filter(
        (c) =>
          c.nomeRazaoSocial.toLowerCase().includes(search) ||
          (c.cpfCnpj && c.cpfCnpj.includes(search)) ||
          String(c.codigo).includes(search),
      )
      .slice(0, 20);
  }, [clientes, clienteSearch]);

  // Product search
  const filteredProdutos = React.useMemo(() => {
    if (!produtoSearch.trim()) return produtos.slice(0, 20);
    const search = produtoSearch.toLowerCase();
    return produtos
      .filter(
        (p) =>
          p.descricao.toLowerCase().includes(search) ||
          String(p.codigo).includes(search),
      )
      .slice(0, 20);
  }, [produtos, produtoSearch]);

  // Add product to items
  const handleAddProduto = (produto: ProdutoOption) => {
    // Check if already in list
    const existing = itens.find((i) => i.produtoId === produto.id);
    if (existing) {
      // Increment quantity
      setItens(
        itens.map((i) =>
          i.produtoId === produto.id
            ? { ...i, quantidade: String(parseFloat(String(i.quantidade)) + 1) }
            : i,
        ),
      );
    } else {
      setItens([
        ...itens,
        {
          produtoId: produto.id,
          produtoDescricao: produto.descricao,
          produtoUnidade: produto.unidadeMedida,
          quantidade: '1',
          precoUnitario: produto.precoVenda || '0',
          descontoItemPercentual: '0',
          descontoItemValor: '0',
          observacoes: '',
        },
      ]);
    }
    setProdutoSearch('');
    setShowProdutoDropdown(false);
  };

  // Remove item
  const handleRemoveItem = (index: number) => {
    setItens(itens.filter((_, i) => i !== index));
  };

  // Update item field
  const handleUpdateItem = (index: number, field: keyof VendaItemFormData, value: string) => {
    setItens(
      itens.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  };

  // Calculate item total
  const calcItemTotal = (item: VendaItemFormData): number => {
    const qty = parseFloat(String(item.quantidade)) || 0;
    const price = parseFloat(String(item.precoUnitario)) || 0;
    const descPct = parseFloat(String(item.descontoItemPercentual)) || 0;
    let descVal = parseFloat(String(item.descontoItemValor)) || 0;
    const bruto = qty * price;
    if (descPct > 0) descVal = bruto * (descPct / 100);
    return bruto - descVal;
  };

  // Totals
  const subtotal = React.useMemo(() => {
    return itens.reduce((acc, item) => acc + calcItemTotal(item), 0);
  }, [itens]);

  // Sincronização de desconto ao digitar
  const handleDescontoPercentualChange = (value: string) => {
    setLastEditedDiscount('PERCENT');
    setDescontoPercentual(value);
    const pct = parseFloat(value) || 0;
    if (subtotal > 0 && value.trim() !== '') {
      const val = (subtotal * pct) / 100;
      setDescontoValor(val === 0 && value === '0' ? '0' : (Math.round(val * 100) / 100).toString());
    } else if (value.trim() === '') {
      setDescontoValor('');
    } else {
      setDescontoValor('0');
    }
  };

  const handleDescontoValorChange = (value: string) => {
    setLastEditedDiscount('VALOR');
    setDescontoValor(value);
    const val = parseFloat(value) || 0;
    if (subtotal > 0 && value.trim() !== '') {
      const pct = (val / subtotal) * 100;
      const roundedPct = Math.round(pct * 100) / 100;
      setDescontoPercentual(val === 0 && value === '0' ? '0' : roundedPct.toString());
    } else if (value.trim() === '') {
      setDescontoPercentual('');
    } else {
      setDescontoPercentual('0');
    }
  };

  // Recalcular quando o subtotal dos itens mudar
  const prevSubtotalRef = React.useRef(subtotal);
  React.useEffect(() => {
    if (prevSubtotalRef.current !== subtotal) {
      prevSubtotalRef.current = subtotal;
      if (subtotal > 0) {
        if (lastEditedDiscount === 'VALOR') {
          const val = parseFloat(descontoValor) || 0;
          if (val > 0) {
            const pct = (val / subtotal) * 100;
            const roundedPct = Math.round(pct * 100) / 100;
            setDescontoPercentual(roundedPct.toString());
          }
        } else if (lastEditedDiscount === 'PERCENT') {
          const pct = parseFloat(descontoPercentual) || 0;
          if (pct > 0) {
            const val = (subtotal * pct) / 100;
            const roundedVal = Math.round(val * 100) / 100;
            setDescontoValor(roundedVal.toString());
          }
        }
      }
    }
  }, [subtotal, lastEditedDiscount, descontoPercentual, descontoValor]);

  const descValGeral = parseFloat(descontoValor) || 0;
  const descPctGeral = parseFloat(descontoPercentual) || 0;
  const acrescimoVal = parseFloat(acrescimo) || 0;
  const freteVal = parseFloat(valorFrete) || 0;
  const valorTotal = Math.max(0, subtotal - descValGeral + acrescimoVal + freteVal);

  const formatCurrency = (val: number) => {
    return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  // Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (itens.length === 0) {
      setFormError('Adicione pelo menos um produto à venda.');
      return;
    }

    setIsSaving(true);
    try {
      const formData: VendaFormData = {
        tipo,
        clienteId: clienteId || undefined,
        clienteNome: selectedCliente?.nomeRazaoSocial || undefined,
        formaPagamentoId: formaPagamentoId || undefined,
        condicaoPagamento: condicaoPagamento || undefined,
        descontoPercentual: descPctGeral > 0 ? descPctGeral.toString() : '0',
        descontoValor: descValGeral.toFixed(2),
        acrescimo,
        valorFrete,
        observacoes,
        itens,
      };

      const result = await onSave(formData);
      if (!result.success) {
        setFormError(result.error || 'Erro ao salvar.');
      }
    } catch {
      setFormError('Erro inesperado ao salvar.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Error */}
      {formError && (
        <div className="rounded-3 border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300 font-semibold animate-in slide-in-from-top-2">
          {formError}
        </div>
      )}

      {/* ─── Seção 1: Identificação ─── */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <FileText size={16} className="text-accent-9" />
          <h3 className="text-sm font-bold text-fg-primary">Identificação da Venda</h3>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Tipo */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-fg-secondary">Tipo *</label>
            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value as TipoVenda)}
              className="w-full h-9 rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:ring-2 focus:ring-accent-9/30 focus:border-accent-9 transition-colors cursor-pointer"
            >
              <option value="PRE_VENDA">Pré-venda</option>
              <option value="VENDA">Venda</option>
            </select>
          </div>

          {/* Cliente */}
          <div className="space-y-1.5 relative sm:col-span-2">
            <label className="text-xs font-semibold text-fg-secondary">Cliente</label>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
              <input
                type="text"
                placeholder={selectedCliente ? selectedCliente.nomeRazaoSocial : 'Buscar cliente por nome ou CPF/CNPJ...'}
                value={clienteSearch}
                onChange={(e) => {
                  setClienteSearch(e.target.value);
                  setShowClienteDropdown(true);
                }}
                onFocus={() => setShowClienteDropdown(true)}
                className={`w-full h-9 rounded-3 border border-border bg-surface pl-9 pr-3 text-xs text-fg-primary focus:ring-2 focus:ring-accent-9/30 focus:border-accent-9 transition-colors ${selectedCliente ? 'font-semibold' : ''}`}
              />
              {selectedCliente && (
                <button
                  type="button"
                  onClick={() => {
                    setClienteId('');
                    setClienteSearch('');
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-fg-muted hover:text-fg-primary cursor-pointer"
                >
                  ×
                </button>
              )}
            </div>
            {showClienteDropdown && filteredClientes.length > 0 && (
              <div className="absolute z-20 top-full mt-1 w-full max-h-48 overflow-y-auto rounded-3 border border-border bg-surface shadow-lg">
                {filteredClientes.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setClienteId(c.id);
                      setClienteSearch('');
                      setShowClienteDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-brand-100 transition-colors cursor-pointer"
                  >
                    <span className="font-mono text-fg-muted mr-2">#{String(c.codigo).padStart(3, '0')}</span>
                    <span className="font-semibold text-fg-primary">{c.nomeRazaoSocial}</span>
                    {c.cpfCnpj && <span className="text-fg-muted ml-2">({c.cpfCnpj})</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ─── Seção 2: Itens ─── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ShoppingCart size={16} className="text-accent-9" />
            <h3 className="text-sm font-bold text-fg-primary">Itens da Venda</h3>
            <span className="text-xs text-fg-muted">({itens.length} {itens.length === 1 ? 'item' : 'itens'})</span>
          </div>
        </div>

        {/* Add product */}
        <div className="relative mb-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Package size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
              <input
                type="text"
                placeholder="Buscar produto por nome ou código..."
                value={produtoSearch}
                onChange={(e) => {
                  setProdutoSearch(e.target.value);
                  setShowProdutoDropdown(true);
                }}
                onFocus={() => setShowProdutoDropdown(true)}
                className="w-full h-9 rounded-3 border border-border bg-surface pl-9 pr-3 text-xs text-fg-primary focus:ring-2 focus:ring-accent-9/30 focus:border-accent-9 transition-colors"
              />
            </div>
          </div>
          {showProdutoDropdown && produtoSearch.trim() && filteredProdutos.length > 0 && (
            <div className="absolute z-20 top-full mt-1 w-full max-h-60 overflow-y-auto rounded-3 border border-border bg-surface shadow-lg">
              {filteredProdutos.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleAddProduto(p)}
                  className="w-full text-left px-3 py-2.5 text-xs hover:bg-brand-100 transition-colors border-b border-border/40 last:border-0 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono text-fg-muted mr-2">#{String(p.codigo).padStart(3, '0')}</span>
                      <span className="font-semibold text-fg-primary">{p.descricao}</span>
                      <span className="text-fg-muted ml-2">({p.unidadeMedida})</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-fg-primary">
                        {parseFloat(String(p.precoVenda || '0')).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </span>
                      <span className="text-fg-muted ml-2 text-[8pt]">
                        Est: {parseFloat(String(p.estoqueAtual || '0')).toFixed(0)}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Items table */}
        {itens.length > 0 ? (
          <div className="overflow-x-auto rounded-3 border border-border/60">
            <table className="w-full text-left text-xs">
              <thead className="bg-brand-100/40 border-b border-border text-fg-muted font-bold text-[8pt] uppercase">
                <tr>
                  <th className="px-3 py-2 w-8">#</th>
                  <th className="px-3 py-2">Produto</th>
                  <th className="px-3 py-2 w-20 text-center">Qtd</th>
                  <th className="px-3 py-2 w-28 text-right">Preço Unit.</th>
                  <th className="px-3 py-2 w-20 text-center">Desc %</th>
                  <th className="px-3 py-2 w-28 text-right">Total Item</th>
                  <th className="px-3 py-2 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {itens.map((item, index) => (
                  <tr key={index} className="hover:bg-brand-100/20 transition-colors">
                    <td className="px-3 py-2 font-mono text-fg-muted text-[9pt]">{index + 1}</td>
                    <td className="px-3 py-2">
                      <div className="font-semibold text-fg-primary text-[9pt]">{item.produtoDescricao}</div>
                      <div className="text-[8pt] text-fg-muted">{item.produtoUnidade}</div>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        value={item.quantidade}
                        onChange={(e) => handleUpdateItem(index, 'quantidade', e.target.value)}
                        min="0.001"
                        step="0.001"
                        className="w-full h-7 rounded-2 border border-border bg-surface px-2 text-xs text-center text-fg-primary focus:ring-1 focus:ring-accent-9/30"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        value={item.precoUnitario}
                        onChange={(e) => handleUpdateItem(index, 'precoUnitario', e.target.value)}
                        min="0"
                        step="0.01"
                        className="w-full h-7 rounded-2 border border-border bg-surface px-2 text-xs text-right text-fg-primary focus:ring-1 focus:ring-accent-9/30"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        value={item.descontoItemPercentual}
                        onChange={(e) => handleUpdateItem(index, 'descontoItemPercentual', e.target.value)}
                        min="0"
                        max="100"
                        step="0.01"
                        className="w-full h-7 rounded-2 border border-border bg-surface px-2 text-xs text-center text-fg-primary focus:ring-1 focus:ring-accent-9/30"
                      />
                    </td>
                    <td className="px-3 py-2 text-right font-bold text-fg-primary text-[9pt]">
                      {formatCurrency(calcItemTotal(item))}
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(index)}
                        className="p-1 rounded-2 text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10 rounded-3 border border-dashed border-border/60">
            <Package size={32} className="mx-auto text-fg-muted/40 mb-2" />
            <p className="text-xs text-fg-muted font-semibold">Nenhum produto adicionado</p>
            <p className="text-[10px] text-fg-muted mt-1">Use a busca acima para adicionar produtos à venda.</p>
          </div>
        )}
      </div>

      {/* ─── Seção 3: Financeiro ─── */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Calculator size={16} className="text-accent-9" />
          <h3 className="text-sm font-bold text-fg-primary">Resumo Financeiro</h3>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Desconto % */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-fg-secondary">Desconto (%)</label>
            <Input
              type="number"
              value={descontoPercentual}
              onChange={(e) => handleDescontoPercentualChange(e.target.value)}
              min="0"
              max="100"
              step="0.01"
              placeholder="0,00"
              className="text-xs"
            />
          </div>

          {/* Desconto R$ */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-fg-secondary">Desconto (R$)</label>
            <Input
              type="number"
              value={descontoValor}
              onChange={(e) => handleDescontoValorChange(e.target.value)}
              min="0"
              step="0.01"
              placeholder="0,00"
              className="text-xs"
            />
          </div>

          {/* Acréscimo */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-fg-secondary">Acréscimo (R$)</label>
            <Input
              type="number"
              value={acrescimo}
              onChange={(e) => setAcrescimo(e.target.value)}
              min="0"
              step="0.01"
              className="text-xs"
            />
          </div>

          {/* Frete */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-fg-secondary">Frete (R$)</label>
            <Input
              type="number"
              value={valorFrete}
              onChange={(e) => setValorFrete(e.target.value)}
              min="0"
              step="0.01"
              className="text-xs"
            />
          </div>
        </div>

        {/* Totals summary */}
        <div className="mt-4 rounded-3 border border-border/60 bg-brand-100/30 p-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-fg-muted font-medium">Subtotal</span>
              <div className="font-bold text-fg-primary text-sm">{formatCurrency(subtotal)}</div>
            </div>
            <div>
              <span className="text-fg-muted font-medium">Desconto</span>
              <div className="font-bold text-rose-600 text-sm">- {formatCurrency(descValGeral)}</div>
            </div>
            <div>
              <span className="text-fg-muted font-medium">Acréscimo + Frete</span>
              <div className="font-bold text-fg-primary text-sm">+ {formatCurrency(acrescimoVal + freteVal)}</div>
            </div>
            <div className="rounded-2 bg-accent-9/10 p-2 -m-1">
              <span className="text-accent-9 font-semibold text-[10px] uppercase tracking-wider">Total Geral</span>
              <div className="font-display font-extrabold text-accent-9 text-lg">{formatCurrency(valorTotal)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Seção 4: Pagamento ─── */}
      <div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Forma de Pagamento */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-fg-secondary">Forma de Pagamento</label>
            <select
              value={formaPagamentoId}
              onChange={(e) => setFormaPagamentoId(e.target.value)}
              className="w-full h-9 rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:ring-2 focus:ring-accent-9/30 focus:border-accent-9 transition-colors cursor-pointer"
            >
              <option value="">Selecione...</option>
              {formasPagamento.map((fp) => (
                <option key={fp.id} value={fp.id}>{fp.nome}</option>
              ))}
            </select>
          </div>

          {/* Condição */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-fg-secondary">Condição de Pagamento</label>
            <Input
              value={condicaoPagamento}
              onChange={(e) => setCondicaoPagamento(e.target.value)}
              placeholder="Ex: À vista, 30/60/90 dias..."
              className="text-xs"
            />
          </div>
        </div>
      </div>

      {/* ─── Seção 5: Observações ─── */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-fg-secondary">Observações</label>
        <textarea
          value={observacoes}
          onChange={(e) => setObservacoes(e.target.value)}
          placeholder="Observações gerais da venda..."
          rows={3}
          className="w-full rounded-3 border border-border bg-surface px-3 py-2 text-xs text-fg-primary placeholder:text-fg-muted focus:ring-2 focus:ring-accent-9/30 focus:border-accent-9 transition-colors resize-none"
        />
      </div>

      {/* ─── Actions ─── */}
      <div className="flex items-center gap-3 pt-4 border-t border-border/60">
        <Button type="submit" disabled={isSaving} className="gap-2 cursor-pointer">
          {isSaving ? (
            <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
          ) : (
            <CheckCircle2 size={16} />
          )}
          <span>{isEditing ? 'Salvar Alterações' : 'Registrar Venda'}</span>
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} className="cursor-pointer">
          Cancelar
        </Button>
      </div>
    </form>
  );
}

'use client';

import * as React from 'react';
import {
  Package,
  Plus,
  ArrowLeft,
  DollarSign,
  Coins,
  Boxes,
  TrendingUp,
  ShoppingCart,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { ProductTable } from '@/components/products/product-table';
import { ProductForm } from '@/components/products/product-form';
import { InactivateProductModal } from '@/components/products/inactivate-product-modal';
import type { Produto } from '@/db/schema/produtos';
import type { CategoriaProduto } from '@/db/schema/produtos';
import type { Fornecedor } from '@/db/schema/fornecedores';
import type { ViewMode, ProdutoFormData, ProdutoKPIs } from '@/components/products/types';
import {
  getProdutosAction,
  getCategoriasAction,
  createProdutoAction,
  updateProdutoAction,
  toggleStatusProdutoAction,
} from '@/app/actions/produtos';
import { getFornecedoresAction } from '@/app/actions/fornecedores';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';
import { supabase } from '@/lib/db/supabase';
import { toast } from '@/lib/toast';

export default function ProdutosPage() {
  const [viewMode, setViewMode] = React.useState<ViewMode>('list');
  const [products, setProducts] = React.useState<Produto[]>([]);
  const [categories, setCategories] = React.useState<CategoriaProduto[]>([]);
  const [fornecedores, setFornecedores] = React.useState<Fornecedor[]>([]);
  const [kpis, setKpis] = React.useState<ProdutoKPIs>({
    total: 0,
    ativos: 0,
    inativos: 0,
    valorEstoque: 0,
    valorEstoqueVenda: 0,
    qtdeTotalEstoque: 0,
    qtdeTotalComprados: 0,
    mediaMargemLucro: 0,
  });
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [isRealtimeActive, setIsRealtimeActive] = React.useState(false);
  const [highlightedProductId, setHighlightedProductId] = React.useState<string | null>(null);

  const [editingProduct, setEditingProduct] = React.useState<Produto | null>(null);
  const [inactivatingProduct, setInactivatingProduct] = React.useState<Produto | null>(null);
  const [isInactivateModalOpen, setIsInactivateModalOpen] = React.useState(false);

  // ── KPIs Computados em Tempo Real Diretamente do Estado de Produtos ─────────
  const computedKpis = React.useMemo<ProdutoKPIs>(() => {
    let total = products.length;
    let ativos = 0;
    let inativos = 0;
    let valorEstoque = 0;
    let valorEstoqueVenda = 0;
    let qtdeTotalEstoque = 0;
    let qtdeTotalComprados = 0;
    let somaMargemLucro = 0;
    let countMargem = 0;
    let abaixoMinimo = 0;

    for (const p of products) {
      if (p.ativo) ativos++;
      else inativos++;

      const custo = parseFloat(String(p.precoCusto || '0'));
      const venda = parseFloat(String(p.precoVenda || '0'));
      const qtd = parseFloat(String(p.estoqueAtual || '0'));
      const qtdCompra = parseFloat(String(p.estoqueCompra || '0'));

      if (!isNaN(qtd)) {
        qtdeTotalEstoque += qtd;
        if (!isNaN(custo)) valorEstoque += custo * qtd;
        if (!isNaN(venda)) valorEstoqueVenda += venda * qtd;
      }

      if (!isNaN(qtdCompra) && qtdCompra > 0) {
        qtdeTotalComprados += qtdCompra;
      }

      const margemStored = parseFloat(String(p.margemLucro || '0'));
      let margem = 0;
      if (!isNaN(margemStored) && margemStored !== 0) {
        margem = margemStored;
        somaMargemLucro += margem;
        countMargem++;
      } else if (!isNaN(custo) && custo > 0 && !isNaN(venda) && venda > 0) {
        margem = ((venda - custo) / custo) * 100;
        somaMargemLucro += margem;
        countMargem++;
      }

      const estoqueAtual = parseFloat(String(p.estoqueAtual || '0'));
      const estoqueMin = parseFloat(String(p.estoqueMinimo || '0'));
      if (estoqueMin > 0 && estoqueAtual < estoqueMin && p.ativo) abaixoMinimo++;
    }

    const mediaMargemLucro = countMargem > 0 ? somaMargemLucro / countMargem : 0;

    return {
      total,
      ativos,
      inativos,
      valorEstoque,
      valorEstoqueVenda,
      qtdeTotalEstoque,
      qtdeTotalComprados: qtdeTotalComprados > 0 ? qtdeTotalComprados : kpis.qtdeTotalComprados,
      mediaMargemLucro,
      abaixoMinimo,
    };
  }, [products, kpis.qtdeTotalComprados]);

  const loadData = React.useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const [prodRes, catRes, fornRes] = await Promise.all([
        getProdutosAction(),
        getCategoriasAction(),
        getFornecedoresAction(),
      ]);

      if (prodRes.success) {
        setProducts((prev) => {
          if (prev.length === 0) return prodRes.data;

          const serverMap = new Map(prodRes.data.map((p) => [p.id, p]));

          // Mescla respeitando versões locais que acabaram de ser salvas
          const merged = prodRes.data.map((serverP) => {
            const localP = prev.find((p) => p.id === serverP.id);
            if (localP && localP.updatedAt && serverP.updatedAt) {
              const localTime = new Date(localP.updatedAt).getTime();
              const serverTime = new Date(serverP.updatedAt).getTime();
              if (localTime > serverTime) {
                return localP;
              }
            }
            return serverP;
          });

          for (const localP of prev) {
            if (!serverMap.has(localP.id)) {
              merged.unshift(localP);
            }
          }

          return merged;
        });

        setKpis(prodRes.kpis);
      } else {
        toast.error(prodRes.error || 'Falha ao carregar produtos.');
      }

      if (catRes.success) setCategories(catRes.data);
      if (fornRes.success) setFornecedores(fornRes.data);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Erro inesperado.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  React.useEffect(() => { loadData(); }, [loadData]);

  // ── Realtime Subscription (Supabase) ───────────────────────────────────────
  React.useEffect(() => {
    const channel = supabase
      .channel('produtos_realtime_channel')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'produtos' },
        (payload) => {
          if (payload.eventType === 'UPDATE' && payload.new) {
            const updated = payload.new as Produto;
            setProducts((prev) =>
              prev.map((p) => (p.id === updated.id ? { ...p, ...updated, updatedAt: new Date() } : p))
            );
          } else if (payload.eventType === 'INSERT' && payload.new) {
            const inserted = payload.new as Produto;
            setProducts((prev) => [inserted, ...prev.filter((p) => p.id !== inserted.id)]);
          } else if (payload.eventType === 'DELETE' && payload.old) {
            const deletedId = (payload.old as { id: string }).id;
            setProducts((prev) => prev.filter((p) => p.id !== deletedId));
          }
          loadData(true);
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'categorias_produto' },
        () => {
          loadData(true);
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'fornecedores' },
        () => {
          loadData(true);
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'movimentacoes_estoque' },
        () => {
          loadData(true);
        },
      )
      .subscribe((status) => {
        setIsRealtimeActive(status === 'SUBSCRIBED');
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadData]);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setViewMode('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEdit = (product: Produto) => {
    setEditingProduct(product);
    setViewMode('edit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveProduct = async (formData: ProdutoFormData) => {
    let result: { success: boolean; data?: Produto; error?: string };

    if (viewMode === 'edit' && editingProduct) {
      result = await updateProdutoAction(editingProduct.id, formData);
    } else {
      result = await createProdutoAction(formData);
    }

    if (result.success) {
      toast.success(viewMode === 'edit' ? 'Produto atualizado com sucesso!' : 'Novo produto cadastrado com sucesso!');
      
      const savedProd = result.data ? { ...result.data, updatedAt: new Date() } : null;

      // Atualização imediata otimista no estado local do grid e posicionamento
      if (savedProd) {
        setHighlightedProductId(savedProd.id);
        setProducts((prev) => {
          const exists = prev.some((p) => p.id === savedProd.id);
          if (exists) {
            return prev.map((p) => (p.id === savedProd.id ? savedProd : p));
          }
          return [savedProd, ...prev];
        });

        // Limpa o destaque após 6 segundos
        setTimeout(() => {
          setHighlightedProductId((curr) => (curr === savedProd.id ? null : curr));
        }, 6000);
      }

      setViewMode('list');
      setEditingProduct(null);
      
      // Sincroniza em background
      loadData(true);
      return { success: true };
    } else {
      toast.error(result.error || 'Erro ao salvar produto.');
      return { success: false, error: result.error };
    }
  };

  const handleOpenInactivate = (product: Produto) => {
    setInactivatingProduct(product);
    setIsInactivateModalOpen(true);
  };

  const handleConfirmInactivate = async (produtoId: string, novoStatus: boolean, motivo?: string) => {
    const res = await toggleStatusProdutoAction(produtoId, novoStatus, motivo);
    if (res.success) {
      toast.success(
        novoStatus
          ? 'Produto reativado com sucesso e disponível no sistema.'
          : 'Produto inativado com sucesso.',
      );
      await loadData(true);
    } else {
      toast.error(res.error || 'Erro ao alterar status.');
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Page Header */}
      <PageHeader
        title={
          viewMode === 'create' ? 'Novo Produto'
          : viewMode === 'edit' ? 'Editar Produto'
          : 'Produtos'
        }
        subtitle={
          viewMode === 'create' ? 'Cadastramento completo de novo produto'
          : viewMode === 'edit' ? `Edição de ${editingProduct?.descricao}`
          : 'Catálogo de peças, periféricos e tabela de precificação'
        }
        icon={Package}
        badge={viewMode === 'create' ? 'Inclusão' : viewMode === 'edit' ? 'Edição' : 'Catálogo'}
        badgeVariant="gold"
        breadcrumbs={
          viewMode === 'list'
            ? [{ label: 'Início', href: '/dashboard' }, { label: 'Cadastros' }, { label: 'Produtos' }]
            : [{ label: 'Início', href: '/dashboard' }, { label: 'Cadastros' }, { label: 'Produtos', href: '#' }, { label: viewMode === 'create' ? 'Novo Produto' : 'Editar Produto' }]
        }
        actions={
          viewMode === 'list' ? (
            <Button variant="primary" onClick={handleOpenCreate} className="gap-2">
              <Plus size={16} /><span>Cadastrar Produto</span>
            </Button>
          ) : (
            <Button variant="outline" onClick={() => { setViewMode('list'); setEditingProduct(null); }} className="gap-2">
              <ArrowLeft size={16} /><span>Voltar à Lista</span>
            </Button>
          )
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {/* Card 1: Quantidade Total de Produtos Comprados */}
        <div className="rounded-xl border border-border/80 bg-surface py-3 px-4 sm:py-3.5 sm:px-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-fg-muted uppercase tracking-wider leading-none">Qtd. Total Comprada</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
              <ShoppingCart size={14} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-sans text-2xl font-bold text-fg-primary tabular-nums leading-none">
              {isLoading ? '...' : Number((computedKpis.qtdeTotalComprados ?? 0).toFixed(0)).toLocaleString('pt-BR')}
            </span>
            <span className="text-[11px] font-medium text-fg-muted leading-none">
              unidades compradas
            </span>
          </div>
        </div>

        {/* Card 2: Quantidade Total Atual em Estoque */}
        <div className="rounded-xl border border-border/80 bg-surface py-3 px-4 sm:py-3.5 sm:px-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-fg-muted uppercase tracking-wider leading-none">Qtd. Estoque Atual</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
              <Boxes size={14} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-sans text-2xl font-bold text-fg-primary tabular-nums leading-none">
              {isLoading ? '...' : Number(computedKpis.qtdeTotalEstoque.toFixed(0)).toLocaleString('pt-BR')}
            </span>
            <span className="text-[11px] font-medium text-fg-muted leading-none">
              unidades em estoque
            </span>
          </div>
        </div>

        {/* Card 3: Valor Total em Estoque (Preço de Custo) */}
        <div className="rounded-xl border border-border/80 bg-surface py-3 px-4 sm:py-3.5 sm:px-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-fg-muted uppercase tracking-wider leading-none">Valor Estoque (Custo)</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
              <Coins size={14} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-sans text-2xl font-bold text-fg-primary tabular-nums leading-none">
              {isLoading ? '...' : formatCurrencyBRL(computedKpis.valorEstoque)}
            </span>
            <span className="text-[11px] font-medium text-fg-muted leading-none">preço de custo</span>
          </div>
        </div>

        {/* Card 4: Valor Total em Estoque (Preço de Venda) */}
        <div className="rounded-xl border border-border/80 bg-surface py-3 px-4 sm:py-3.5 sm:px-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-fg-muted uppercase tracking-wider leading-none">Valor Estoque (Venda)</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
              <DollarSign size={14} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-sans text-2xl font-bold text-fg-primary tabular-nums leading-none">
              {isLoading ? '...' : formatCurrencyBRL(computedKpis.valorEstoqueVenda)}
            </span>
            <span className="text-[11px] font-medium text-fg-muted leading-none">preço de venda</span>
          </div>
        </div>

        {/* Card 5: Média de Margem de Lucro (%) */}
        <div className="rounded-xl border border-border/80 bg-surface py-3 px-4 sm:py-3.5 sm:px-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-fg-muted uppercase tracking-wider leading-none">Média Margem de Lucro</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
              <TrendingUp size={14} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-sans text-2xl font-bold text-fg-primary tabular-nums leading-none">
              {isLoading ? '...' : `${computedKpis.mediaMargemLucro.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })}%`}
            </span>
            <span className="text-[11px] font-semibold text-[#2E7D5B] bg-[#2E7D5B]/10 px-2 py-0.5 rounded-full border border-[#2E7D5B]/20 leading-none">
              lucratividade média
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === 'list' ? (
        <div className="rounded-xl border border-border/80 bg-surface p-5 sm:p-6 shadow-xs min-h-[500px]">
          <ProductTable
            products={products}
            categories={categories}
            isLoading={isLoading}
            isRefreshing={isRefreshing}
            isRealtimeActive={isRealtimeActive}
            highlightedProductId={highlightedProductId}
            onRefresh={() => loadData(true)}
            onNewProduct={handleOpenCreate}
            onEditProduct={handleOpenEdit}
            onInactivateProduct={handleOpenInactivate}
          />
        </div>
      ) : (
        <div className="rounded-xl border border-border/80 bg-surface p-5 sm:p-6 shadow-xs">
          <ProductForm
            initialData={editingProduct}
            categories={categories}
            fornecedores={fornecedores}
            onSave={handleSaveProduct}
            onCancel={() => { setViewMode('list'); setEditingProduct(null); }}
          />
        </div>
      )}

      {/* Inactivate Modal */}
      <InactivateProductModal
        isOpen={isInactivateModalOpen}
        produto={inactivatingProduct}
        onClose={() => { setIsInactivateModalOpen(false); setInactivatingProduct(null); }}
        onConfirm={handleConfirmInactivate}
      />
    </div>
  );
}

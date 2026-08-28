'use client';

import * as React from 'react';
import {
  Package,
  Plus,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  DollarSign,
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

export default function ProdutosPage() {
  const [viewMode, setViewMode] = React.useState<ViewMode>('list');
  const [products, setProducts] = React.useState<Produto[]>([]);
  const [categories, setCategories] = React.useState<CategoriaProduto[]>([]);
  const [fornecedores, setFornecedores] = React.useState<Fornecedor[]>([]);
  const [kpis, setKpis] = React.useState<ProdutoKPIs>({
    total: 0, ativos: 0, inativos: 0, valorEstoque: 0, abaixoMinimo: 0,
  });
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [editingProduct, setEditingProduct] = React.useState<Produto | null>(null);
  const [inactivatingProduct, setInactivatingProduct] = React.useState<Produto | null>(null);
  const [isInactivateModalOpen, setIsInactivateModalOpen] = React.useState(false);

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
        setProducts(prodRes.data);
        setKpis(prodRes.kpis);
      } else {
        setFeedback({ type: 'error', message: prodRes.error || 'Falha ao carregar produtos.' });
      }

      if (catRes.success) setCategories(catRes.data);
      if (fornRes.success) setFornecedores(fornRes.data);
    } catch (err: unknown) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Erro inesperado.' });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  React.useEffect(() => { loadData(); }, [loadData]);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setViewMode('create');
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEdit = (product: Produto) => {
    setEditingProduct(product);
    setViewMode('edit');
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveProduct = async (formData: ProdutoFormData) => {
    let result: { success: boolean; error?: string };

    if (viewMode === 'edit' && editingProduct) {
      result = await updateProdutoAction(editingProduct.id, formData);
    } else {
      result = await createProdutoAction(formData);
    }

    if (result.success) {
      setFeedback({
        type: 'success',
        message: viewMode === 'edit' ? 'Produto atualizado com sucesso!' : 'Novo produto cadastrado com sucesso!',
      });
      setViewMode('list');
      setEditingProduct(null);
      await loadData(true);
      return { success: true };
    } else {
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
      setFeedback({
        type: 'success',
        message: novoStatus
          ? 'Produto reativado com sucesso e disponível no sistema.'
          : 'Produto inativado com sucesso.',
      });
      await loadData(true);
    } else {
      setFeedback({ type: 'error', message: res.error || 'Erro ao alterar status.' });
    }
  };

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300">

      {/* Page Header */}
      <PageHeader
        title={
          viewMode === 'create' ? 'Novo Produto'
          : viewMode === 'edit' ? 'Editar Produto'
          : 'Produtos & Serviços'
        }
        subtitle={
          viewMode === 'create' ? 'Cadastramento completo de novo produto ou serviço'
          : viewMode === 'edit' ? `Edição de ${editingProduct?.descricao}`
          : 'Catálogo de peças, periféricos, serviços e tabela de precificação'
        }
        icon={Package}
        badge={viewMode === 'create' ? 'Inclusão' : viewMode === 'edit' ? 'Edição' : 'Catálogo'}
        badgeVariant="accent"
        breadcrumbs={
          viewMode === 'list'
            ? [{ label: 'Início', href: '/dashboard' }, { label: 'Cadastros' }, { label: 'Produtos' }]
            : [{ label: 'Início', href: '/dashboard' }, { label: 'Cadastros' }, { label: 'Produtos', href: '#' }, { label: viewMode === 'create' ? 'Novo Produto' : 'Editar Produto' }]
        }
        actions={
          viewMode === 'list' ? (
            <Button onClick={handleOpenCreate} className="gap-2 cursor-pointer">
              <Plus size={16} /><span>Cadastrar Produto</span>
            </Button>
          ) : (
            <Button variant="outline" onClick={() => { setViewMode('list'); setEditingProduct(null); }}
              className="gap-2 cursor-pointer text-fg-secondary">
              <ArrowLeft size={16} /><span>Voltar à Lista</span>
            </Button>
          )
        }
      />

      {/* Feedback Banner */}
      {feedback && (
        <div className={`rounded-3 border p-3.5 text-xs flex items-center justify-between animate-in slide-in-from-top-2 ${
          feedback.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
          : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'}`}>
          <div className="flex items-center gap-2">
            {feedback.type === 'success'
              ? <CheckCircle2 size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
              : <AlertCircle size={16} className="shrink-0 text-rose-600 dark:text-rose-400" />}
            <span className="font-semibold">{feedback.message}</span>
          </div>
          <button type="button" onClick={() => setFeedback(null)}
            className="text-xs font-bold underline opacity-80 hover:opacity-100 cursor-pointer">Fechar</button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Itens Cadastrados</span>
            <Package size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading ? '...' : kpis.total}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              {kpis.ativos} ativos
            </span>
          </div>
        </div>

        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Valor Total em Estoque</span>
            <DollarSign size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading ? '...' : formatCurrencyBRL(kpis.valorEstoque)}
            </span>
            <span className="text-[11px] font-semibold text-fg-muted">custo de reposição</span>
          </div>
        </div>

        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Itens Abaixo do Mínimo</span>
            <AlertTriangle size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className={`font-display text-tgph-6 font-bold ${kpis.abaixoMinimo > 0 ? 'text-amber-600' : 'text-fg-primary'}`}>
              {isLoading ? '...' : `${kpis.abaixoMinimo} ${kpis.abaixoMinimo === 1 ? 'item' : 'itens'}`}
            </span>
            {kpis.abaixoMinimo > 0 && (
              <span className="text-[11px] font-semibold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-full">
                Reposição urgente
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === 'list' ? (
        <div className="rounded-5 border border-border/80 bg-surface p-5 sm:p-7 shadow-1 min-h-[500px]">
          <ProductTable
            products={products}
            categories={categories}
            isLoading={isLoading}
            isRefreshing={isRefreshing}
            onRefresh={() => loadData(true)}
            onNewProduct={handleOpenCreate}
            onEditProduct={handleOpenEdit}
            onInactivateProduct={handleOpenInactivate}
          />
        </div>
      ) : (
        <div className="rounded-5 border border-border/80 bg-surface p-5 sm:p-7 shadow-1">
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

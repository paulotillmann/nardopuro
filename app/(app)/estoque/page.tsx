'use client';

import * as React from 'react';
import {
  Boxes,
  Plus,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  DollarSign,
  Calendar,
  Package,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { MovementTable } from '@/components/stock-movements/movement-table';
import { EntryForm } from '@/components/stock-movements/entry-form';
import { MovementDetailsDrawer } from '@/components/stock-movements/movement-details-drawer';
import { DeleteMovementModal } from '@/components/stock-movements/delete-movement-modal';
import type { Produto } from '@/db/schema/produtos';
import type { Fornecedor } from '@/db/schema/fornecedores';
import type { ViewMode, MovimentacaoRow, MovimentacaoKPIs, EntradaEstoqueFormData } from '@/components/stock-movements/types';
import {
  getMovimentacoesAction,
  createEntradaEstoqueAction,
  deleteMovimentacaoAction,
} from '@/app/actions/movimentacoes-estoque';
import { getProdutosAction } from '@/app/actions/produtos';
import { getFornecedoresAction } from '@/app/actions/fornecedores';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';

export default function EstoquePage() {
  const [viewMode, setViewMode] = React.useState<ViewMode>('list');
  const [movements, setMovements] = React.useState<MovimentacaoRow[]>([]);
  const [products, setProducts] = React.useState<Produto[]>([]);
  const [fornecedores, setFornecedores] = React.useState<Fornecedor[]>([]);
  const [kpis, setKpis] = React.useState<MovimentacaoKPIs>({
    totalEntradas: 0, valorTotalEntradas: 0, entradasMes: 0, ultimaEntrada: null,
  });
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Estados para Ver e Excluir
  const [viewingMovement, setViewingMovement] = React.useState<MovimentacaoRow | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);
  const [deletingMovement, setDeletingMovement] = React.useState<MovimentacaoRow | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);

  const loadData = React.useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const [movRes, prodRes, fornRes] = await Promise.all([
        getMovimentacoesAction(),
        getProdutosAction(),
        getFornecedoresAction(),
      ]);

      if (movRes.success) {
        setMovements(movRes.data);
        setKpis(movRes.kpis);
      } else {
        setFeedback({ type: 'error', message: movRes.error || 'Falha ao carregar movimentações.' });
      }

      if (prodRes.success) setProducts(prodRes.data);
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
    setViewMode('create');
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenView = (movement: MovimentacaoRow) => {
    setViewingMovement(movement);
    setIsDrawerOpen(true);
  };

  const handleOpenDelete = (movement: MovimentacaoRow) => {
    setDeletingMovement(movement);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async (movementId: string, motivo?: string) => {
    const res = await deleteMovimentacaoAction(movementId, motivo);
    if (res.success) {
      setFeedback({
        type: 'success',
        message: 'Movimentação excluída e saldo do produto estornado com sucesso!',
      });
      await loadData(true);
    } else {
      setFeedback({
        type: 'error',
        message: res.error || 'Erro ao excluir e estornar movimentação.',
      });
    }
  };

  const handleSaveEntry = async (formData: EntradaEstoqueFormData) => {
    const result = await createEntradaEstoqueAction(formData);

    if (result.success) {
      setFeedback({ type: 'success', message: 'Entrada de estoque registrada com sucesso! Saldo do produto atualizado.' });
      setViewMode('list');
      await loadData(true);
      return { success: true };
    }
    return { success: false, error: result.error };
  };

  // Produto associado ao movimento em exclusão (para preview de saldo)
  const productForDeletion = React.useMemo(() => {
    if (!deletingMovement) return null;
    return products.find((p) => p.id === deletingMovement.produtoId) || null;
  }, [deletingMovement, products]);

  // Quantidade total de itens físicos em estoque (soma dos saldos atuais)
  const totalItensEstoque = React.useMemo(() => {
    return products.reduce((acc, p) => {
      const qtd = parseFloat(String(p.estoqueAtual || '0'));
      return acc + (isNaN(qtd) ? 0 : qtd);
    }, 0);
  }, [products]);

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300">

      <PageHeader
        title={viewMode === 'create' ? 'Nova Entrada de Estoque' : 'Movimentações de Entrada'}
        subtitle={
          viewMode === 'create'
            ? 'Registre a entrada de produtos no almoxarifado com rastreabilidade completa'
            : 'Histórico completo de entradas no estoque — extrato progressivo por produto'
        }
        icon={Boxes}
        badge={viewMode === 'create' ? 'Entrada' : 'Almoxarifado'}
        badgeVariant="amber"
        breadcrumbs={
          viewMode === 'list'
            ? [{ label: 'Início', href: '/dashboard' }, { label: 'Estoque' }, { label: 'Movimentações de Entrada' }]
            : [{ label: 'Início', href: '/dashboard' }, { label: 'Estoque' }, { label: 'Movimentações de Entrada', href: '#' }, { label: 'Nova Entrada' }]
        }
        actions={
          viewMode === 'list' ? (
            <Button onClick={handleOpenCreate} className="gap-2 cursor-pointer">
              <Plus size={16} /><span>Nova Entrada</span>
            </Button>
          ) : (
            <Button variant="outline" onClick={() => setViewMode('list')}
              className="gap-2 cursor-pointer text-fg-secondary">
              <ArrowLeft size={16} /><span>Voltar ao Histórico</span>
            </Button>
          )
        }
      />

      {/* Feedback */}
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

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Quantidade em Estoque</span>
            <Package size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading
                ? '...'
                : totalItensEstoque.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              {products.length} produtos
            </span>
          </div>
        </div>

        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Entradas no Mês</span>
            <TrendingUp size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading ? '...' : kpis.entradasMes}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              {kpis.totalEntradas} total
            </span>
          </div>
        </div>

        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Valor Total de Entradas</span>
            <DollarSign size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading ? '...' : formatCurrencyBRL(kpis.valorTotalEntradas)}
            </span>
            <span className="text-[11px] font-semibold text-fg-muted">acumulado</span>
          </div>
        </div>

        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Última Entrada</span>
            <Calendar size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading ? '...' : kpis.ultimaEntrada || 'Nenhuma'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {viewMode === 'list' ? (
        <div className="rounded-5 border border-border/80 bg-surface p-3 sm:p-5 lg:p-7 shadow-1 min-h-[500px]">
          <MovementTable
            movements={movements}
            products={products}
            fornecedores={fornecedores}
            isLoading={isLoading}
            isRefreshing={isRefreshing}
            onRefresh={() => loadData(true)}
            onNewEntry={handleOpenCreate}
            onViewMovement={handleOpenView}
            onDeleteMovement={handleOpenDelete}
          />
        </div>
      ) : (
        <div className="rounded-5 border border-border/80 bg-surface p-3 sm:p-5 lg:p-7 shadow-1">
          <EntryForm
            products={products}
            fornecedores={fornecedores}
            onSave={handleSaveEntry}
            onCancel={() => setViewMode('list')}
          />
        </div>
      )}

      {/* Drawer de Detalhes da Movimentação */}
      <MovementDetailsDrawer
        isOpen={isDrawerOpen}
        movement={viewingMovement}
        onClose={() => {
          setIsDrawerOpen(false);
          setViewingMovement(null);
        }}
      />

      {/* Modal de Exclusão e Estorno */}
      <DeleteMovementModal
        isOpen={isDeleteModalOpen}
        movement={deletingMovement}
        product={productForDeletion}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeletingMovement(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

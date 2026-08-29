'use client';

import * as React from 'react';
import {
  FileText,
  Plus,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
  TrendingUp,
  DollarSign,
  AlertTriangle,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { VendaTable } from '@/components/vendas/venda-table';
import { VendaForm } from '@/components/vendas/venda-form';
import { StatusChangeModal } from '@/components/vendas/status-change-modal';
import { generateVendaPdf } from '@/lib/utils/venda-pdf';
import type { VendaRow, VendaComItens, VendaKPIs, VendaFormData, StatusVenda, ViewMode, ClienteOption, ProdutoOption } from '@/components/vendas/types';
import {
  getVendasAction,
  getVendaByIdAction,
  createVendaAction,
  updateVendaAction,
  updateStatusVendaAction,
  getClientesForSelectAction,
  getProdutosForSelectAction,
  getFormasPagamentoForSelectAction,
} from '@/app/actions/vendas';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';

export default function PreVendaPage() {
  const [viewMode, setViewMode] = React.useState<ViewMode>('list');
  const [vendas, setVendas] = React.useState<VendaRow[]>([]);
  const [kpis, setKpis] = React.useState<VendaKPIs>({
    total: 0,
    orcamentos: 0,
    preVendas: 0,
    vendas: 0,
    valorPipeline: 0,
    valorFaturado: 0,
    taxaConversao: 0,
    vencidos: 0,
  });
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Edit state
  const [editingVenda, setEditingVenda] = React.useState<VendaComItens | null>(null);

  // Form data (select options)
  const [clientesOptions, setClientesOptions] = React.useState<ClienteOption[]>([]);
  const [produtosOptions, setProdutosOptions] = React.useState<ProdutoOption[]>([]);
  const [formasPagamentoOptions, setFormasPagamentoOptions] = React.useState<{ id: string; nome: string }[]>([]);

  // Status change modal
  const [statusModalOpen, setStatusModalOpen] = React.useState(false);
  const [statusModalVenda, setStatusModalVenda] = React.useState<VendaRow | null>(null);
  const [statusModalTarget, setStatusModalTarget] = React.useState<StatusVenda>('APROVADA');

  // Load vendas
  const loadVendas = React.useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const res = await getVendasAction();
      if (res.success) {
        setVendas(res.data);
        setKpis(res.kpis);
      } else {
        setFeedback({ type: 'error', message: res.error || 'Falha ao carregar vendas.' });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro inesperado.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Load select options
  const loadSelectOptions = React.useCallback(async () => {
    const [cRes, pRes, fpRes] = await Promise.all([
      getClientesForSelectAction(),
      getProdutosForSelectAction(),
      getFormasPagamentoForSelectAction(),
    ]);
    if (cRes.success) setClientesOptions(cRes.data);
    if (pRes.success) setProdutosOptions(pRes.data);
    if (fpRes.success) setFormasPagamentoOptions(fpRes.data);
  }, []);

  React.useEffect(() => {
    loadVendas();
  }, [loadVendas]);

  // Open create
  const handleOpenCreate = async () => {
    setEditingVenda(null);
    await loadSelectOptions();
    setViewMode('create');
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open edit
  const handleOpenEdit = async (venda: VendaRow) => {
    const res = await getVendaByIdAction(venda.id);
    if (res.success && res.data) {
      setEditingVenda(res.data);
      await loadSelectOptions();
      setViewMode('edit');
      setFeedback(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setFeedback({ type: 'error', message: res.error || 'Erro ao carregar venda para edição.' });
    }
  };

  // Save
  const handleSave = async (formData: VendaFormData) => {
    let result: { success: boolean; error?: string };

    if (viewMode === 'edit' && editingVenda) {
      result = await updateVendaAction(editingVenda.id, formData);
    } else {
      result = await createVendaAction(formData);
    }

    if (result.success) {
      setFeedback({
        type: 'success',
        message: viewMode === 'edit'
          ? 'Venda atualizada com sucesso!'
          : 'Nova venda registrada com sucesso!',
      });
      setViewMode('list');
      setEditingVenda(null);
      await loadVendas(true);
      return { success: true };
    } else {
      return { success: false, error: result.error };
    }
  };

  // Change status
  const handleOpenStatusChange = (venda: VendaRow, status: StatusVenda) => {
    setStatusModalVenda(venda);
    setStatusModalTarget(status);
    setStatusModalOpen(true);
  };

  const handleConfirmStatusChange = async (vendaId: string, novoStatus: StatusVenda, motivo?: string) => {
    const res = await updateStatusVendaAction(vendaId, novoStatus, motivo);
    if (res.success) {
      const statusLabels: Record<string, string> = {
        AGUARDANDO_APROVACAO: 'Venda enviada para aprovação.',
        APROVADA: 'Venda aprovada com sucesso!',
        FATURADA: 'Venda faturada com sucesso! Movimentações de estoque geradas.',
        CANCELADA: 'Venda cancelada.',
      };
      setFeedback({
        type: 'success',
        message: statusLabels[novoStatus] || 'Status alterado com sucesso.',
      });
      await loadVendas(true);
    } else {
      setFeedback({
        type: 'error',
        message: res.error || 'Erro ao alterar status.',
      });
    }
  };

  // Print PDF
  const handlePrintPdf = async (venda: VendaRow) => {
    const res = await getVendaByIdAction(venda.id);
    if (res.success && res.data) {
      generateVendaPdf(res.data);
    } else {
      setFeedback({ type: 'error', message: 'Erro ao carregar dados da venda para impressão.' });
    }
  };

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300">
      {/* Page Header */}
      <PageHeader
        title={
          viewMode === 'create'
            ? 'Nova Venda / Orçamento'
            : viewMode === 'edit'
            ? 'Editar Venda / Orçamento'
            : 'Pré-venda & Orçamentos'
        }
        subtitle={
          viewMode === 'create'
            ? 'Emissão de orçamento, pré-venda ou venda direta com seleção de produtos'
            : viewMode === 'edit'
            ? `Editando venda #${String(editingVenda?.numero || 0).padStart(4, '0')}`
            : 'Emissão rápida de propostas comerciais, pedidos balcão e cotações'
        }
        icon={FileText}
        badge={
          viewMode === 'create'
            ? 'Novo Registro'
            : viewMode === 'edit'
            ? 'Edição'
            : 'Vendas'
        }
        badgeVariant="accent"
        breadcrumbs={
          viewMode === 'list'
            ? [
                { label: 'Início', href: '/dashboard' },
                { label: 'Vendas' },
                { label: 'Pré-venda & Orçamentos' },
              ]
            : [
                { label: 'Início', href: '/dashboard' },
                { label: 'Vendas' },
                { label: 'Pré-venda & Orçamentos', href: '#' },
                { label: viewMode === 'create' ? 'Nova Venda' : 'Editar Venda' },
              ]
        }
        actions={
          viewMode === 'list' ? (
            <Button onClick={handleOpenCreate} className="gap-2 cursor-pointer">
              <Plus size={16} />
              <span>Nova Venda (F9)</span>
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => {
                setViewMode('list');
                setEditingVenda(null);
              }}
              className="gap-2 cursor-pointer text-fg-secondary"
            >
              <ArrowLeft size={16} />
              <span>Voltar à Lista</span>
            </Button>
          )
        }
      />

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`rounded-3 border p-3.5 text-xs flex items-center justify-between animate-in slide-in-from-top-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertCircle size={16} className="shrink-0 text-rose-600 dark:text-rose-400" />
            )}
            <span className="font-semibold">{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-bold underline opacity-80 hover:opacity-100 cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total de Registros */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Orçamentos & Vendas</span>
            <ShoppingBag size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading ? '...' : kpis.total}
            </span>
            <span className="text-[11px] font-semibold text-fg-muted">
              {kpis.orcamentos} orç · {kpis.preVendas} pré · {kpis.vendas} vendas
            </span>
          </div>
        </div>

        {/* Pipeline */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Em Negociação</span>
            <TrendingUp size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading ? '...' : formatCurrencyBRL(kpis.valorPipeline)}
            </span>
            <span className="text-[11px] font-semibold text-fg-muted">pipeline</span>
          </div>
        </div>

        {/* Faturado */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Valor Faturado</span>
            <DollarSign size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-emerald-600">
              {isLoading ? '...' : formatCurrencyBRL(kpis.valorFaturado)}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              {kpis.taxaConversao.toFixed(1)}% conversão
            </span>
          </div>
        </div>

        {/* Vencidos */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Orçamentos Vencidos</span>
            <AlertTriangle size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className={`font-display text-tgph-6 font-bold ${kpis.vencidos > 0 ? 'text-amber-600' : 'text-fg-primary'}`}>
              {isLoading ? '...' : kpis.vencidos}
            </span>
            {kpis.vencidos > 0 && (
              <span className="text-[11px] font-semibold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-full">
                requer atenção
              </span>
            )}
            {kpis.vencidos === 0 && (
              <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                tudo em dia
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'list' ? (
        <div className="rounded-5 border border-border/80 bg-surface p-5 sm:p-7 shadow-1 min-h-[500px]">
          <VendaTable
            vendas={vendas}
            isLoading={isLoading}
            isRefreshing={isRefreshing}
            vencidos={kpis.vencidos}
            onRefresh={() => loadVendas(true)}
            onEditVenda={handleOpenEdit}
            onChangeStatus={handleOpenStatusChange}
            onPrintPdf={handlePrintPdf}
          />
        </div>
      ) : (
        <div className="rounded-5 border border-border/80 bg-surface p-5 sm:p-7 shadow-1">
          <VendaForm
            initialData={editingVenda}
            clientes={clientesOptions}
            produtos={produtosOptions}
            formasPagamento={formasPagamentoOptions}
            onSave={handleSave}
            onCancel={() => {
              setViewMode('list');
              setEditingVenda(null);
            }}
          />
        </div>
      )}

      {/* Status Change Modal */}
      <StatusChangeModal
        isOpen={statusModalOpen}
        venda={statusModalVenda}
        targetStatus={statusModalTarget}
        onClose={() => {
          setStatusModalOpen(false);
          setStatusModalVenda(null);
        }}
        onConfirm={handleConfirmStatusChange}
      />
    </div>
  );
}

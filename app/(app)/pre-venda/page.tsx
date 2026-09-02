'use client';

import * as React from 'react';
import {
  FileText,
  Plus,
  ArrowLeft,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
  ShoppingBag,
  AlertTriangle,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { VendaTable } from '@/components/vendas/venda-table';
import { VendaForm } from '@/components/vendas/venda-form';
import { StatusChangeModal } from '@/components/vendas/status-change-modal';
import { generateVendaPdf } from '@/lib/utils/venda-pdf';
import type {
  ViewMode,
  VendaRow,
  VendaComItens,
  VendaKPIs,
  VendaFormData,
  StatusVenda,
  ClienteOption,
  ProdutoOption,
} from '@/components/vendas/types';
import {
  getVendasAction,
  createVendaAction,
  updateVendaAction,
  updateStatusVendaAction,
  getVendaByIdAction,
  getClientesForSelectAction,
  getProdutosForSelectAction,
  getFormasPagamentoForSelectAction,
} from '@/app/actions/vendas';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';
import { toast } from '@/lib/toast';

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
        toast.error(res.error || 'Falha ao carregar vendas.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro inesperado.';
      toast.error(msg);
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open edit
  const handleOpenEdit = async (venda: VendaRow) => {
    const res = await getVendaByIdAction(venda.id);
    if (res.success && res.data) {
      setEditingVenda(res.data);
      await loadSelectOptions();
      setViewMode('edit');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      toast.error(res.error || 'Erro ao carregar venda para edição.');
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
      toast.success(
        viewMode === 'edit'
          ? 'Venda atualizada com sucesso!'
          : 'Nova venda registrada com sucesso!',
      );
      setViewMode('list');
      setEditingVenda(null);
      await loadVendas(true);
      return { success: true };
    } else {
      toast.error(result.error || 'Erro ao salvar venda.');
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
        APROVADA: 'Pré-venda aprovada com sucesso! Saída de estoque gerada.',
        FATURADA: 'Venda faturada com sucesso!',
        CANCELADA: 'Venda cancelada com sucesso.',
      };
      toast.success(statusLabels[novoStatus] || 'Status alterado com sucesso.');
      await loadVendas(true);
    } else {
      toast.error(res.error || 'Erro ao alterar status.');
    }
  };

  // Print PDF
  const handlePrintPdf = async (venda: VendaRow) => {
    const res = await getVendaByIdAction(venda.id);
    if (res.success && res.data) {
      generateVendaPdf(res.data);
    } else {
      toast.error('Erro ao carregar dados da venda para impressão.');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300">
      {/* Page Header */}
      <PageHeader
        title={
          viewMode === 'create'
            ? 'Novo Orçamento / Pré-Venda'
            : viewMode === 'edit'
            ? 'Editar Venda'
            : 'Pré-Venda & Pedidos'
        }
        subtitle={
          viewMode === 'create'
            ? 'Crie uma nova proposta comercial, orçamento ou pedido de venda'
            : viewMode === 'edit'
            ? `Edição da Venda #${editingVenda?.numero || ''}`
            : 'Gestão do pipeline comercial, orçamentos e emissão de vendas'
        }
        icon={FileText}
        badge={viewMode === 'create' ? 'Inclusão' : viewMode === 'edit' ? 'Edição' : 'Vendas'}
        badgeVariant="accent"
        breadcrumbs={
          viewMode === 'list'
            ? [
                { label: 'Início', href: '/dashboard' },
                { label: 'Comercial' },
                { label: 'Pré-Venda & Pedidos' },
              ]
            : [
                { label: 'Início', href: '/dashboard' },
                { label: 'Comercial' },
                { label: 'Pré-Venda & Pedidos', href: '#' },
                { label: viewMode === 'create' ? 'Novo Pedido' : 'Editar Venda' },
              ]
        }
        actions={
          viewMode === 'list' ? (
            <Button onClick={handleOpenCreate} className="gap-2 cursor-pointer">
              <Plus size={16} />
              <span>Nova Pré-Venda</span>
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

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
  PiggyBank,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { VendaTable } from '@/components/vendas/venda-table';
import { VendaForm } from '@/components/vendas/venda-form';
import { StatusChangeModal } from '@/components/vendas/status-change-modal';
import { AlterarVendedorModal } from '@/components/vendas/alterar-vendedor-modal';
import { generateVendaPdf } from '@/lib/utils/venda-pdf';
import { usePermissions } from '@/components/providers/permissions-provider';
import type {
  ViewMode,
  VendaRow,
  VendaComItens,
  VendaKPIs,
  VendaFormData,
  StatusVenda,
  ClienteOption,
  ProdutoOption,
  VendedorOption,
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
  getVendedoresForSelectAction,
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
    valorVendido: 0,
    valorLucro: 0,
    valorFaturado: 0,
    vendasPagasQtd: 0,
    valorEmAberto: 0,
    vendasEmAbertoQtd: 0,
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

  // Permissions & Alterar Vendedor state
  const { isAdmin, perfilNome } = usePermissions();
  const canAlterarVendedor =
    isAdmin ||
    Boolean(
      perfilNome &&
        (perfilNome.toUpperCase().includes('ADMIN') ||
          perfilNome.toUpperCase().includes('GEREN') ||
          perfilNome.toUpperCase().includes('GESTAO') ||
          perfilNome.toUpperCase().includes('DIRETOR'))
    );

  const [vendedoresOptions, setVendedoresOptions] = React.useState<VendedorOption[]>([]);
  const [alterarVendedorModalOpen, setAlterarVendedorModalOpen] = React.useState(false);
  const [vendaAlterarVendedor, setVendaAlterarVendedor] = React.useState<VendaRow | null>(null);

  const ensureVendedoresLoaded = React.useCallback(async () => {
    if (vendedoresOptions.length === 0) {
      const res = await getVendedoresForSelectAction();
      if (res.success) {
        setVendedoresOptions(res.data);
        return res.data;
      }
    }
    return vendedoresOptions;
  }, [vendedoresOptions]);

  const handleOpenAlterarVendedor = async (venda: VendaRow) => {
    await ensureVendedoresLoaded();
    setVendaAlterarVendedor(venda);
    setAlterarVendedorModalOpen(true);
  };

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
        FATURADA: 'Venda faturada com sucesso! Lançamentos gerados no Contas a Receber.',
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
            ? 'Nova Venda / Orçamento'
            : viewMode === 'edit'
              ? 'Editar Venda'
              : 'Vendas'
        }
        subtitle={
          viewMode === 'create'
            ? 'Crie uma nova proposta comercial, orçamento ou pedido de venda'
            : viewMode === 'edit'
              ? `Edição da Venda #${editingVenda?.numero || ''}`
              : 'Gestão de vendas, pedidos comerciais e emissão de faturamento'
        }
        icon={FileText}
        badge={viewMode === 'create' ? 'Inclusão' : viewMode === 'edit' ? 'Edição' : 'Vendas'}
        badgeVariant="accent"
        breadcrumbs={
          viewMode === 'list'
            ? [
              { label: 'Início', href: '/dashboard' },
              { label: 'Comercial' },
              { label: 'Vendas' },
            ]
            : [
              { label: 'Início', href: '/dashboard' },
              { label: 'Comercial' },
              { label: 'Vendas', href: '#' },
              { label: viewMode === 'create' ? 'Nova Venda' : 'Editar Venda' },
            ]
        }
        actions={
          viewMode === 'list' ? (
            <Button onClick={handleOpenCreate} className="gap-2 cursor-pointer">
              <Plus size={16} />
              <span>Nova Venda</span>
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
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {/* 1. Lucro (Cores do modelo dark luxury) */}
        <div className="rounded-5 border border-brand-gold-500/40 bg-gradient-to-b from-[#141210] via-[#0D0C0A] to-[#090705] p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-[#38bdf8] font-medium">Lucro</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C7A05D]/15 border border-[#C7A05D]/30 text-[#EAC881]">
              <PiggyBank size={15} strokeWidth={2.2} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-white">
              {isLoading ? '...' : formatCurrencyBRL(kpis.valorLucro)}
            </span>
            <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full">
              {kpis.valorVendido > 0
                ? `${((kpis.valorLucro / kpis.valorVendido) * 100).toFixed(1)}% margem`
                : '—'}
            </span>
          </div>
        </div>

        {/* 2. Vendidos — soma do valor total das vendas */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Vendidos</span>
            <TrendingUp size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading ? '...' : formatCurrencyBRL(kpis.valorVendido)}
            </span>
            <span className="text-[11px] font-semibold text-fg-muted">total vendido</span>
          </div>
        </div>

        {/* 3. Valor Faturado (Padrão de superfície restaurado) */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Valor Faturado</span>
            <DollarSign size={16} className="text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-emerald-600 dark:text-emerald-400">
              {isLoading ? '...' : formatCurrencyBRL(kpis.valorFaturado)}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              {kpis.vendasPagasQtd} pagas
            </span>
          </div>
        </div>

        {/* 4. Vendas em Aberto */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Vendas em Aberto</span>
            <Clock size={16} className="text-amber-600 dark:text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-amber-600 dark:text-amber-400">
              {isLoading ? '...' : formatCurrencyBRL(kpis.valorEmAberto)}
            </span>
            <span className="text-[11px] font-semibold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-full">
              {kpis.vendasEmAbertoQtd} a receber
            </span>
          </div>
        </div>

        {/* 5. Vendas */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Vendas</span>
            <ShoppingBag size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading ? '...' : kpis.total}
            </span>
            <span className="text-[11px] font-semibold text-fg-muted">
              {kpis.total} {kpis.total === 1 ? 'venda' : 'vendas'}
            </span>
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
            onAlterarVendedor={handleOpenAlterarVendedor}
            canAlterarVendedor={canAlterarVendedor}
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

      {/* Alterar Vendedor Modal */}
      <AlterarVendedorModal
        isOpen={alterarVendedorModalOpen}
        venda={vendaAlterarVendedor}
        vendedores={vendedoresOptions}
        onClose={() => {
          setAlterarVendedorModalOpen(false);
          setVendaAlterarVendedor(null);
        }}
        onSuccess={() => loadVendas(true)}
      />
    </div>
  );
}

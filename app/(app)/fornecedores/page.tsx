'use client';

import * as React from 'react';
import {
  Truck,
  Plus,
  ArrowLeft,
  CreditCard,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { SupplierTable } from '@/components/suppliers/supplier-table';
import { SupplierForm } from '@/components/suppliers/supplier-form';
import { InactivateSupplierModal } from '@/components/suppliers/inactivate-supplier-modal';
import type { Fornecedor } from '@/db/schema/fornecedores';
import type { ViewMode, FornecedorFormData, FornecedorKPIs } from '@/components/suppliers/types';
import {
  getFornecedoresAction,
  createFornecedorAction,
  updateFornecedorAction,
  toggleStatusFornecedorAction,
} from '@/app/actions/fornecedores';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';
import { toast } from '@/lib/toast';

export default function FornecedoresPage() {
  const [viewMode, setViewMode] = React.useState<ViewMode>('list');
  const [suppliers, setSuppliers] = React.useState<Fornecedor[]>([]);
  const [kpis, setKpis] = React.useState<FornecedorKPIs>({
    total: 0,
    ativos: 0,
    inativos: 0,
    limiteTotal: 0,
  });
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  // Fornecedor selecionado para edição
  const [editingSupplier, setEditingSupplier] = React.useState<Fornecedor | null>(null);

  // Modal de Inativação
  const [inactivatingSupplier, setInactivatingSupplier] = React.useState<Fornecedor | null>(null);
  const [isInactivateModalOpen, setIsInactivateModalOpen] = React.useState(false);

  // Carregamento de fornecedores
  const loadSuppliers = React.useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const res = await getFornecedoresAction();
      if (res.success) {
        setSuppliers(res.data);
        setKpis(res.kpis);
      } else {
        toast.error(res.error || 'Falha ao carregar fornecedores do banco.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro inesperado ao consultar fornecedores.';
      toast.error(msg);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    loadSuppliers();
  }, [loadSuppliers]);

  // Ação: Abrir Formulário de Novo Fornecedor
  const handleOpenCreate = () => {
    setEditingSupplier(null);
    setViewMode('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Ação: Abrir Formulário de Edição
  const handleOpenEdit = (supplier: Fornecedor) => {
    setEditingSupplier(supplier);
    setViewMode('edit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Ação: Salvar formulário (Inclusão ou Edição)
  const handleSaveSupplier = async (formData: FornecedorFormData) => {
    let result: { success: boolean; error?: string };

    if (viewMode === 'edit' && editingSupplier) {
      result = await updateFornecedorAction(editingSupplier.id, formData);
    } else {
      result = await createFornecedorAction(formData);
    }

    if (result.success) {
      toast.success(viewMode === 'edit' ? 'Cadastro do fornecedor atualizado com sucesso!' : 'Novo fornecedor cadastrado com sucesso!');
      setViewMode('list');
      setEditingSupplier(null);
      await loadSuppliers(true);
      return { success: true };
    } else {
      toast.error(result.error || 'Erro ao salvar fornecedor.');
      return { success: false, error: result.error };
    }
  };

  // Ação: Abrir Modal de Inativação / Reativação
  const handleOpenInactivate = (supplier: Fornecedor) => {
    setInactivatingSupplier(supplier);
    setIsInactivateModalOpen(true);
  };

  // Confirmação no Modal de Inativação
  const handleConfirmInactivate = async (fornecedorId: string, novoStatus: boolean, motivo?: string) => {
    const res = await toggleStatusFornecedorAction(fornecedorId, novoStatus, motivo);
    if (res.success) {
      toast.success(
        novoStatus
          ? 'Fornecedor reativado com sucesso e disponível no sistema.'
          : 'Fornecedor inativado com sucesso. Ele não será mais exibido para consultas.',
      );
      await loadSuppliers(true);
    } else {
      toast.error(res.error || 'Erro ao alterar status do fornecedor.');
    }
  };

  const activePercent = kpis.total > 0 ? ((kpis.ativos / kpis.total) * 100).toFixed(1) : '100.0';

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300">
      
      {/* 1. Page Header com adaptação dinâmica */}
      <PageHeader
        title={
          viewMode === 'create'
            ? 'Novo Fornecedor'
            : viewMode === 'edit'
            ? 'Editar Cadastro de Fornecedor'
            : 'Fornecedores'
        }
        subtitle={
          viewMode === 'create'
            ? 'Cadastramento completo de novo fornecedor de produtos ou serviços'
            : viewMode === 'edit'
            ? `Edição das informações cadastrais, contatos e condições de ${editingSupplier?.nomeRazaoSocial}`
            : 'Gestão da cadeia de suprimentos, catálogo de parceiros e dados fiscais'
        }
        icon={Truck}
        badge={
          viewMode === 'create'
            ? 'Inclusão Cadastral'
            : viewMode === 'edit'
            ? 'Edição Cadastral'
            : 'Base de Fornecedores'
        }
        badgeVariant="accent"
        breadcrumbs={
          viewMode === 'list'
            ? [
                { label: 'Início', href: '/dashboard' },
                { label: 'Cadastros' },
                { label: 'Fornecedores' },
              ]
            : [
                { label: 'Início', href: '/dashboard' },
                { label: 'Cadastros' },
                { label: 'Fornecedores', href: '#' },
                { label: viewMode === 'create' ? 'Novo Fornecedor' : 'Editar Fornecedor' },
              ]
        }
        actions={
          viewMode === 'list' ? (
            <Button onClick={handleOpenCreate} className="gap-2 cursor-pointer">
              <Plus size={16} />
              <span>Novo Fornecedor</span>
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => {
                setViewMode('list');
                setEditingSupplier(null);
              }}
              className="gap-2 cursor-pointer text-fg-secondary"
            >
              <ArrowLeft size={16} />
              <span>Voltar à Lista</span>
            </Button>
          )
        }
      />

      {/* 2. Summary KPI Cards (Exibidos em todos os modos) */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        {/* Total de Fornecedores */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Total de Fornecedores</span>
            <Truck size={16} className="text-fg-muted" />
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

        {/* Limite Global Concedido */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Limite de Crédito Total</span>
            <CreditCard size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading ? '...' : formatCurrencyBRL(kpis.limiteTotal)}
            </span>
            <span className="text-[11px] font-semibold text-fg-muted">
              em crédito ativo
            </span>
          </div>
        </div>

        {/* Fornecedores Ativos */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Fornecedores Ativos</span>
            <ShieldCheck size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading ? '...' : `${activePercent}%`}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              {kpis.inativos === 0 ? '100% Saudável' : `${kpis.inativos} inativo(s)`}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Área Principal de Conteúdo: Grid ou Formulário */}
      {viewMode === 'list' ? (
        <div className="rounded-5 border border-border/80 bg-surface p-5 sm:p-7 shadow-1 min-h-[500px]">
          <SupplierTable
            suppliers={suppliers}
            isLoading={isLoading}
            isRefreshing={isRefreshing}
            onRefresh={() => loadSuppliers(true)}
            onNewSupplier={handleOpenCreate}
            onEditSupplier={handleOpenEdit}
            onInactivateSupplier={handleOpenInactivate}
          />
        </div>
      ) : (
        <div className="rounded-5 border border-border/80 bg-surface p-5 sm:p-7 shadow-1">
          <SupplierForm
            initialData={editingSupplier}
            onSave={handleSaveSupplier}
            onCancel={() => {
              setViewMode('list');
              setEditingSupplier(null);
            }}
          />
        </div>
      )}

      {/* 4. Modal de Confirmação de Inativação / Reativação */}
      <InactivateSupplierModal
        isOpen={isInactivateModalOpen}
        fornecedor={inactivatingSupplier}
        onClose={() => {
          setIsInactivateModalOpen(false);
          setInactivatingSupplier(null);
        }}
        onConfirm={handleConfirmInactivate}
      />

    </div>
  );
}

'use client';

import * as React from 'react';
import {
  ArrowDownCircle,
  Plus,
  ArrowLeft,
  DollarSign,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { ContaReceberTable } from '@/components/contas-receber/conta-receber-table';
import { ContaReceberForm } from '@/components/contas-receber/conta-receber-form';
import { LiquidacaoModal } from '@/components/contas-receber/liquidacao-modal';
import { CancelarTituloModal } from '@/components/contas-receber/cancelar-titulo-modal';
import type { ContaReceber } from '@/db/schema/contas-receber';
import type {
  ViewMode,
  ContaReceberRow,
  ContaReceberKPIs,
  ContaReceberFormData,
  LiquidacaoFormData,
} from '@/components/contas-receber/types';
import {
  getContasReceberAction,
  createContaReceberAction,
  updateContaReceberAction,
  liquidarContaReceberAction,
  cancelarContaReceberAction,
} from '@/app/actions/contas-receber';
import { toast } from '@/lib/toast';

function formatCurrencyBRL(val: number): string {
  return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export default function ContasReceberPage() {
  const [viewMode, setViewMode] = React.useState<ViewMode>('list');
  const [contas, setContas] = React.useState<ContaReceberRow[]>([]);
  const [kpis, setKpis] = React.useState<ContaReceberKPIs>({
    totalReceber: 0,
    totalRecebido: 0,
    totalAVencer: 0,
    totalVencido: 0,
    qtdTitulos: 0,
    qtdVencidos: 0,
    percentualLiquidado: 0,
  });
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  // Editing state
  const [editingConta, setEditingConta] = React.useState<ContaReceber | null>(null);

  // Modal states
  const [liquidacaoConta, setLiquidacaoConta] = React.useState<ContaReceberRow | null>(null);
  const [isLiquidacaoOpen, setIsLiquidacaoOpen] = React.useState(false);
  const [cancelarConta, setCancelarConta] = React.useState<ContaReceberRow | null>(null);
  const [isCancelarOpen, setIsCancelarOpen] = React.useState(false);

  // Load data
  const loadContas = React.useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const res = await getContasReceberAction();
      if (res.success) {
        setContas(res.data);
        setKpis(res.kpis);
      } else {
        toast.error(res.error || 'Falha ao carregar contas a receber.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro inesperado.';
      toast.error(msg);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    loadContas();
  }, [loadContas]);

  // Actions: Create
  const handleOpenCreate = () => {
    setEditingConta(null);
    setViewMode('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Actions: Edit
  const handleOpenEdit = (conta: ContaReceberRow) => {
    setEditingConta(conta);
    setViewMode('edit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Actions: Save (Create or Edit)
  const handleSaveConta = async (formData: ContaReceberFormData) => {
    let result: { success: boolean; error?: string };

    if (viewMode === 'edit' && editingConta) {
      result = await updateContaReceberAction(editingConta.id, formData);
    } else {
      result = await createContaReceberAction(formData);
    }

    if (result.success) {
      toast.success(
        viewMode === 'edit'
          ? 'Título atualizado com sucesso!'
          : 'Novo título cadastrado com sucesso!',
      );
      setViewMode('list');
      setEditingConta(null);
      await loadContas(true);
      return { success: true };
    } else {
      toast.error(result.error || 'Erro ao salvar título.');
      return { success: false, error: result.error };
    }
  };

  // Actions: Liquidar
  const handleOpenLiquidar = (conta: ContaReceberRow) => {
    setLiquidacaoConta(conta);
    setIsLiquidacaoOpen(true);
  };

  const handleConfirmLiquidar = async (contaId: string, dados: LiquidacaoFormData) => {
    const res = await liquidarContaReceberAction(contaId, dados);
    if (res.success) {
      toast.success('Liquidação registrada com sucesso!');
      await loadContas(true);
    } else {
      toast.error(res.error || 'Erro ao liquidar título.');
    }
  };

  // Actions: Cancelar
  const handleOpenCancelar = (conta: ContaReceberRow) => {
    setCancelarConta(conta);
    setIsCancelarOpen(true);
  };

  const handleConfirmCancelar = async (contaId: string, motivo: string) => {
    const res = await cancelarContaReceberAction(contaId, motivo);
    if (res.success) {
      toast.success('Título cancelado com sucesso.');
      await loadContas(true);
    } else {
      toast.error(res.error || 'Erro ao cancelar título.');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300">

      {/* 1. Page Header */}
      <PageHeader
        title={
          viewMode === 'create'
            ? 'Novo Título a Receber'
            : viewMode === 'edit'
            ? 'Editar Título a Receber'
            : 'Contas a Receber'
        }
        subtitle={
          viewMode === 'create'
            ? 'Cadastro manual de título, duplicata ou receita avulsa'
            : viewMode === 'edit'
            ? `Edição do título ${editingConta?.documento || ''}`
            : 'Controle de duplicatas, liquidações bancárias e inadimplência de clientes'
        }
        icon={ArrowDownCircle}
        badge={
          viewMode === 'create'
            ? 'Novo Título'
            : viewMode === 'edit'
            ? 'Edição de Título'
            : 'Financeiro'
        }
        badgeVariant="emerald"
        breadcrumbs={
          viewMode === 'list'
            ? [
                { label: 'Início', href: '/dashboard' },
                { label: 'Financeiro' },
                { label: 'Contas a Receber' },
              ]
            : [
                { label: 'Início', href: '/dashboard' },
                { label: 'Financeiro' },
                { label: 'Contas a Receber', href: '#' },
                { label: viewMode === 'create' ? 'Novo Título' : 'Editar Título' },
              ]
        }
        actions={
          viewMode === 'list' ? (
            <Button onClick={handleOpenCreate} className="gap-2 cursor-pointer">
              <Plus size={16} />
              <span>Novo Título / Duplicata</span>
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => {
                setViewMode('list');
                setEditingConta(null);
              }}
              className="gap-2 cursor-pointer text-fg-secondary"
            >
              <ArrowLeft size={16} />
              <span>Voltar à Lista</span>
            </Button>
          )
        }
      />

      {/* 2. Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-4">
        {/* Total a Receber */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Total a Receber</span>
            <DollarSign size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading ? '...' : formatCurrencyBRL(kpis.totalReceber)}
            </span>
          </div>
        </div>

        {/* Recebidos no Período */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Recebidos no Mês</span>
            <CheckCircle2 size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-emerald-600">
              {isLoading ? '...' : formatCurrencyBRL(kpis.totalRecebido)}
            </span>
            {kpis.percentualLiquidado > 0 && (
              <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                {kpis.percentualLiquidado.toFixed(0)}% liquidado
              </span>
            )}
          </div>
        </div>

        {/* A Vencer */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">A Vencer</span>
            <Clock size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading ? '...' : formatCurrencyBRL(kpis.totalAVencer)}
            </span>
            <span className="text-[11px] font-semibold text-fg-muted">em dia</span>
          </div>
        </div>

        {/* Inadimplência */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Inadimplência / Atraso</span>
            <AlertCircle size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className={`font-display text-tgph-6 font-bold ${kpis.totalVencido > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
              {isLoading ? '...' : formatCurrencyBRL(kpis.totalVencido)}
            </span>
            {kpis.qtdVencidos > 0 && (
              <span className="text-[11px] font-semibold text-rose-600 bg-rose-500/10 px-2 py-0.5 rounded-full">
                {kpis.qtdVencidos} título{kpis.qtdVencidos !== 1 ? 's' : ''}
              </span>
            )}
            {kpis.qtdVencidos === 0 && !isLoading && (
              <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                Nenhum atraso
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 3. Content Area */}
      {viewMode === 'list' ? (
        <div className="rounded-5 border border-border/80 bg-surface p-5 sm:p-7 shadow-1 min-h-[500px]">
          <ContaReceberTable
            contas={contas}
            isLoading={isLoading}
            isRefreshing={isRefreshing}
            onRefresh={() => loadContas(true)}
            onNewConta={handleOpenCreate}
            onEditConta={handleOpenEdit}
            onLiquidarConta={handleOpenLiquidar}
            onCancelarConta={handleOpenCancelar}
          />
        </div>
      ) : (
        <div className="rounded-5 border border-border/80 bg-surface p-5 sm:p-7 shadow-1">
          <ContaReceberForm
            initialData={editingConta}
            onSave={handleSaveConta}
            onCancel={() => {
              setViewMode('list');
              setEditingConta(null);
            }}
          />
        </div>
      )}

      {/* 4. Modais */}
      <LiquidacaoModal
        isOpen={isLiquidacaoOpen}
        conta={liquidacaoConta}
        onClose={() => {
          setIsLiquidacaoOpen(false);
          setLiquidacaoConta(null);
        }}
        onConfirm={handleConfirmLiquidar}
      />

      <CancelarTituloModal
        isOpen={isCancelarOpen}
        conta={cancelarConta}
        onClose={() => {
          setIsCancelarOpen(false);
          setCancelarConta(null);
        }}
        onConfirm={handleConfirmCancelar}
      />

    </div>
  );
}

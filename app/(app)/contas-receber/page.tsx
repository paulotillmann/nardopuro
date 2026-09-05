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
import { MonthPicker } from '@/components/dashboard/month-picker';
import { MONTH_NAMES_SHORT } from '@/lib/dashboard-mock-data';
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
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  // Month & Year Filter state (defaults to current month)
  const [selectedYear, setSelectedYear] = React.useState<number>(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = React.useState<number | null>(new Date().getMonth());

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

  // Filtragem de contas por Período / Mês
  const filteredContasByPeriod = React.useMemo(() => {
    if (selectedMonth === null) {
      const yearStr = String(selectedYear);
      return contas.filter((c) => {
        const vencYear = c.dataVencimento ? c.dataVencimento.slice(0, 4) : '';
        const emiYear = c.dataEmissao ? new Date(c.dataEmissao).getFullYear().toString() : '';
        const liqYear = c.dataLiquidacao ? new Date(c.dataLiquidacao).getFullYear().toString() : '';
        return vencYear === yearStr || emiYear === yearStr || liqYear === yearStr;
      });
    }

    const startStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-01`;
    const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    const endStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`;

    return contas.filter((c) => {
      // Vencimento dentro do mês
      const vencMatch = !!(c.dataVencimento && c.dataVencimento >= startStr && c.dataVencimento <= endStr);

      // Ou liquidação dentro do mês
      let liqMatch = false;
      if (c.dataLiquidacao) {
        const liqDateStr = new Date(c.dataLiquidacao).toISOString().split('T')[0];
        liqMatch = liqDateStr >= startStr && liqDateStr <= endStr;
      }

      // Ou emissão dentro do mês
      let emiMatch = false;
      if (c.dataEmissao) {
        const emiDateStr = new Date(c.dataEmissao).toISOString().split('T')[0];
        emiMatch = emiDateStr >= startStr && emiDateStr <= endStr;
      }

      return vencMatch || liqMatch || emiMatch;
    });
  }, [contas, selectedYear, selectedMonth]);

  // Recalcular KPIs com base no período filtrado
  const kpis = React.useMemo<ContaReceberKPIs>(() => {
    const today = new Date().toISOString().split('T')[0];
    const startStr = selectedMonth !== null
      ? `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-01`
      : `${selectedYear}-01-01`;
    const daysInMonth = selectedMonth !== null
      ? new Date(selectedYear, selectedMonth + 1, 0).getDate()
      : 31;
    const endStr = selectedMonth !== null
      ? `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`
      : `${selectedYear}-12-31`;

    let totalReceber = 0;
    let totalRecebido = 0;
    let totalAVencer = 0;
    let totalVencido = 0;
    let qtdTitulos = 0;
    let qtdVencidos = 0;

    for (const c of filteredContasByPeriod) {
      qtdTitulos++;
      const valorPg = parseFloat(String(c.valorPago || '0'));
      const saldo = parseFloat(String(c.saldoDevedor || '0'));

      if (c.status === 'ABERTO' || c.status === 'LIQUIDADO_PARCIAL') {
        totalReceber += saldo;
        if (c.dataVencimento < today) {
          totalVencido += saldo;
          qtdVencidos++;
        } else {
          totalAVencer += saldo;
        }
      }

      if (c.status === 'LIQUIDADO' || c.status === 'LIQUIDADO_PARCIAL') {
        if (c.dataLiquidacao) {
          const liqDateStr = new Date(c.dataLiquidacao).toISOString().split('T')[0];
          if (liqDateStr >= startStr && liqDateStr <= endStr) {
            totalRecebido += valorPg;
          }
        }
      }
    }

    const percentualLiquidado = totalReceber + totalRecebido > 0
      ? (totalRecebido / (totalReceber + totalRecebido)) * 100
      : 0;

    return {
      totalReceber,
      totalRecebido,
      totalAVencer,
      totalVencido,
      qtdTitulos,
      qtdVencidos,
      percentualLiquidado,
    };
  }, [filteredContasByPeriod, selectedYear, selectedMonth]);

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
    let result: { success: boolean; count?: number; error?: string };

    if (viewMode === 'edit' && editingConta) {
      result = await updateContaReceberAction(editingConta.id, formData);
    } else {
      result = await createContaReceberAction(formData);
    }

    if (result.success) {
      if (viewMode === 'edit') {
        toast.success('Título atualizado com sucesso!');
      } else if (result.count && result.count > 1) {
        toast.success(`${result.count} parcelas cadastradas com sucesso!`);
      } else {
        toast.success('Novo título cadastrado com sucesso!');
      }

      // Sincronizar filtro de período para o vencimento do título cadastrado/editado
      if (formData.dataVencimento) {
        const vDate = new Date(formData.dataVencimento + 'T12:00:00');
        if (!isNaN(vDate.getTime())) {
          setSelectedYear(vDate.getFullYear());
          setSelectedMonth(vDate.getMonth());
        }
      }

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
      throw new Error(res.error || 'Erro ao liquidar título.');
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
      throw new Error(res.error || 'Erro ao cancelar título.');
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
            <div className="flex items-center gap-2">
              <MonthPicker
                year={selectedYear}
                month={selectedMonth}
                onSelect={(y, m) => {
                  setSelectedYear(y);
                  setSelectedMonth(m);
                }}
              />
              <Button onClick={handleOpenCreate} className="gap-2 cursor-pointer">
                <Plus size={16} />
                <span>Novo Título / Duplicata</span>
              </Button>
            </div>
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
            <span className="text-tgph-1 text-fg-muted font-medium">
              {selectedMonth !== null ? `Recebidos em ${MONTH_NAMES_SHORT[selectedMonth]}` : `Recebidos no Ano ${selectedYear}`}
            </span>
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
            contas={filteredContasByPeriod}
            totalGeralContas={contas.length}
            isLoading={isLoading}
            isRefreshing={isRefreshing}
            onRefresh={() => loadContas(true)}
            onNewConta={handleOpenCreate}
            onEditConta={handleOpenEdit}
            onLiquidarConta={handleOpenLiquidar}
            onCancelarConta={handleOpenCancelar}
            selectedYear={selectedYear}
            selectedMonth={selectedMonth}
            onSelectMonth={(y, m) => {
              setSelectedYear(y);
              setSelectedMonth(m);
            }}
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

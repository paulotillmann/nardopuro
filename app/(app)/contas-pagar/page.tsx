'use client';

import * as React from 'react';
import {
  ArrowUpCircle,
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
import { ContaPagarTable } from '@/components/contas-pagar/conta-pagar-table';
import { ContaPagarForm } from '@/components/contas-pagar/conta-pagar-form';
import { LiquidacaoModal } from '@/components/contas-pagar/liquidacao-modal';
import { CancelarTituloModal } from '@/components/contas-pagar/cancelar-titulo-modal';
import type { ContaPagar } from '@/db/schema/contas-pagar';
import type {
  ViewModePagar,
  ContaPagarRow,
  ContaPagarKPIs,
  ContaPagarFormData,
  LiquidacaoPagarFormData,
} from '@/components/contas-pagar/types';
import {
  getContasPagarAction,
  createContaPagarAction,
  updateContaPagarAction,
  liquidarContaPagarAction,
  cancelarContaPagarAction,
} from '@/app/actions/contas-pagar';
import { toast } from '@/lib/toast';

function formatCurrencyBRL(val: number): string {
  return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export default function ContasPagarPage() {
  const [viewMode, setViewMode] = React.useState<ViewModePagar>('list');
  const [contas, setContas] = React.useState<ContaPagarRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  // Month & Year Filter state (defaults to current month)
  const [selectedYear, setSelectedYear] = React.useState<number>(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = React.useState<number | null>(new Date().getMonth());

  // Editing state
  const [editingConta, setEditingConta] = React.useState<ContaPagar | null>(null);

  // Modal states
  const [liquidacaoConta, setLiquidacaoConta] = React.useState<ContaPagarRow | null>(null);
  const [isLiquidacaoOpen, setIsLiquidacaoOpen] = React.useState(false);
  const [cancelarConta, setCancelarConta] = React.useState<ContaPagarRow | null>(null);
  const [isCancelarOpen, setIsCancelarOpen] = React.useState(false);

  // Load data
  const loadContas = React.useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const res = await getContasPagarAction();
      if (res.success) {
        setContas(res.data);
      } else {
        toast.error(res.error || 'Falha ao carregar contas a pagar.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro inesperado ao carregar dados.';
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
  const kpis = React.useMemo<ContaPagarKPIs>(() => {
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

    let totalPagar = 0;
    let totalPago = 0;
    let totalAVencer = 0;
    let totalVencido = 0;
    let qtdTitulos = 0;
    let qtdVencidos = 0;

    for (const c of filteredContasByPeriod) {
      qtdTitulos++;
      const valorPg = parseFloat(String(c.valorPago || '0'));
      const saldo = parseFloat(String(c.saldoDevedor || '0'));

      if (c.status === 'ABERTO' || c.status === 'LIQUIDADO_PARCIAL') {
        totalPagar += saldo;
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
            totalPago += valorPg;
          }
        }
      }
    }

    const percentualLiquidado = totalPagar + totalPago > 0
      ? (totalPago / (totalPagar + totalPago)) * 100
      : 0;

    return {
      totalPagar,
      totalPago,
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
  const handleOpenEdit = (conta: ContaPagarRow) => {
    setEditingConta(conta);
    setViewMode('edit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Actions: Save (Create or Edit)
  const handleSaveConta = async (formData: ContaPagarFormData) => {
    let result: { success: boolean; count?: number; error?: string };

    if (viewMode === 'edit' && editingConta) {
      result = await updateContaPagarAction(editingConta.id, formData);
    } else {
      result = await createContaPagarAction(formData);
    }

    if (result.success) {
      if (viewMode === 'edit') {
        toast.success('Título a pagar atualizado com sucesso!');
      } else if (result.count && result.count > 1) {
        toast.success(`${result.count} parcelas a pagar cadastradas com sucesso!`);
      } else {
        toast.success('Novo título a pagar cadastrado com sucesso!');
      }

      // Sincronizar filtro de período para o vencimento do título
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
      toast.error(result.error || 'Erro ao salvar título a pagar.');
      return { success: false, error: result.error };
    }
  };

  // Actions: Liquidar
  const handleOpenLiquidar = (conta: ContaPagarRow) => {
    setLiquidacaoConta(conta);
    setIsLiquidacaoOpen(true);
  };

  const handleConfirmLiquidar = async (contaId: string, dados: LiquidacaoPagarFormData) => {
    const res = await liquidarContaPagarAction(contaId, dados);
    if (res.success) {
      toast.success('Pagamento registrado com sucesso!');
      await loadContas(true);
    } else {
      toast.error(res.error || 'Erro ao registrar pagamento.');
      throw new Error(res.error || 'Erro ao registrar pagamento.');
    }
  };

  // Actions: Cancelar
  const handleOpenCancelar = (conta: ContaPagarRow) => {
    setCancelarConta(conta);
    setIsCancelarOpen(true);
  };

  const handleConfirmCancelar = async (contaId: string, motivo: string) => {
    const res = await cancelarContaPagarAction(contaId, motivo);
    if (res.success) {
      toast.success('Título a pagar cancelado com sucesso.');
      await loadContas(true);
    } else {
      toast.error(res.error || 'Erro ao cancelar título a pagar.');
      throw new Error(res.error || 'Erro ao cancelar título a pagar.');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300">

      {/* 1. Page Header */}
      <PageHeader
        title={
          viewMode === 'create'
            ? 'Novo Título a Pagar'
            : viewMode === 'edit'
            ? 'Editar Título a Pagar'
            : 'Contas a Pagar'
        }
        subtitle={
          viewMode === 'create'
            ? 'Cadastro de compras de fornecedores, despesas fixas, tributos e parcelamentos'
            : viewMode === 'edit'
            ? `Edição do título ${editingConta?.documento || ''}`
            : 'Gestão de compromissos financeiros, faturas de fornecedores e controle de fluxo'
        }
        icon={ArrowUpCircle}
        badge={
          viewMode === 'create'
            ? 'Novo Título'
            : viewMode === 'edit'
            ? 'Edição de Título'
            : 'Financeiro'
        }
        badgeVariant="amber"
        breadcrumbs={
          viewMode === 'list'
            ? [
                { label: 'Início', href: '/dashboard' },
                { label: 'Financeiro' },
                { label: 'Contas a Pagar' },
              ]
            : [
                { label: 'Início', href: '/dashboard' },
                { label: 'Financeiro' },
                { label: 'Contas a Pagar', href: '#' },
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
                <span>Novo Título a Pagar</span>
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
        {/* Total a Pagar */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Total a Pagar</span>
            <DollarSign size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading ? '...' : formatCurrencyBRL(kpis.totalPagar)}
            </span>
          </div>
        </div>

        {/* Pagos no Período */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">
              {selectedMonth !== null ? `Pagos em ${MONTH_NAMES_SHORT[selectedMonth]}` : `Pagos no Ano ${selectedYear}`}
            </span>
            <CheckCircle2 size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-emerald-600">
              {isLoading ? '...' : formatCurrencyBRL(kpis.totalPago)}
            </span>
            {kpis.percentualLiquidado > 0 && (
              <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                {kpis.percentualLiquidado.toFixed(0)}% quitado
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

        {/* Vencidos / Em Atraso */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Contas Vencidas</span>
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
          <ContaPagarTable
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
          <ContaPagarForm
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

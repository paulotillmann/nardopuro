'use client';

import * as React from 'react';
import {
  Headphones,
  Plus,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  LayoutGrid,
  List,
  ClipboardList,
  Clock,
  Wrench,
  CheckCheck,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { OSKanbanBoard } from '@/components/ordens-servico/os-kanban-board';
import { OSGridTable } from '@/components/ordens-servico/os-grid-table';
import { OSForm } from '@/components/ordens-servico/os-form';
import { OSDetailSheet } from '@/components/ordens-servico/os-detail-sheet';
import { OSStatusChangeModal } from '@/components/ordens-servico/os-status-change-modal';
import { OSDeleteConfirmModal } from '@/components/ordens-servico/os-delete-confirm-modal';
import { OSDateFilter, type OSDatePreset } from '@/components/ordens-servico/os-date-filter';
import { KpiCard } from '@/components/dashboard/kpi-card';
import type {
  ViewMode,
  OSRow,
  OSComHistorico,
  OSKPIs,
  StatusOS,
  OSFormData,
  ClienteOption,
  TecnicoOption,
} from '@/components/ordens-servico/types';
import {
  getOrdensServicoAction,
  createOrdemServicoAction,
  updateOrdemServicoAction,
  updateOrdemKanbanAction,
  updateStatusOSAction,
  deleteOrdemServicoAction,
  getOrdemServicoByIdAction,
  getClientesForOSSelectAction,
  getTecnicosForSelectAction,
} from '@/app/actions/ordens-servico';
import { supabase } from '@/lib/db/supabase';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/utils/cn';

export default function CRMPage() {
  const [viewMode, setViewMode] = React.useState<ViewMode>('kanban');
  const [ordensServico, setOrdensServico] = React.useState<OSRow[]>([]);
  const [kpis, setKpis] = React.useState<OSKPIs>({
    total: 0,
    abertas: 0,
    emAndamento: 0,
    aguardandoCliente: 0,
    concluidasHoje: 0,
    canceladas: 0,
    fechadas: 0,
  });
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRealtimeActive, setIsRealtimeActive] = React.useState(false);

  // Filtro de data (Hoje, 7 Dias, Últimos 30 dias, Dropdown de Mês/Ano)
  const [datePreset, setDatePreset] = React.useState<OSDatePreset>('30d');
  const [selectedYear, setSelectedYear] = React.useState<number>(() => new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = React.useState<number | null>(() => new Date().getMonth());

  // Dados auxiliares para formulário
  const [clienteOptions, setClienteOptions] = React.useState<ClienteOption[]>([]);
  const [tecnicoOptions, setTecnicoOptions] = React.useState<TecnicoOption[]>([]);

  // Edição
  const [editingOS, setEditingOS] = React.useState<OSRow | null>(null);

  // Detail Sheet
  const [detailOS, setDetailOS] = React.useState<OSComHistorico | null>(null);
  const [isDetailOpen, setIsDetailOpen] = React.useState(false);
  const detailOSRef = React.useRef<OSComHistorico | null>(null);
  detailOSRef.current = detailOS;
  const isDetailOpenRef = React.useRef(isDetailOpen);
  isDetailOpenRef.current = isDetailOpen;

  // Status Change Modal
  const [statusModal, setStatusModal] = React.useState<{
    isOpen: boolean;
    os: OSRow | null;
    novoStatus: StatusOS;
  }>({ isOpen: false, os: null, novoStatus: 'ABERTO' });

  // Delete Confirmation Modal
  const [deleteModal, setDeleteModal] = React.useState<{
    isOpen: boolean;
    os: OSRow | null;
  }>({ isOpen: false, os: null });

  // ── Handlers do Filtro de Data ─────────────────────────────────────────────

  const handleSelectPreset = (preset: OSDatePreset) => {
    setDatePreset(preset);
    const cur = new Date();
    setSelectedYear(cur.getFullYear());
    setSelectedMonth(cur.getMonth());
  };

  const handleSelectMonthYear = (year: number, month: number | null) => {
    setSelectedYear(year);
    setSelectedMonth(month);
    setDatePreset('custom');
  };

  // ── Filtragem de OS com base no Período Selecionado ────────────────────────

  const filteredOrdensServico = React.useMemo(() => {
    return ordensServico.filter((os) => {
      if (!os.dataAbertura) return true;
      const date = new Date(os.dataAbertura);
      const itemYear = date.getFullYear();
      const itemMonth = date.getMonth();
      const itemDay = date.getDate();

      if (datePreset === 'today') {
        const today = new Date();
        return (
          itemYear === today.getFullYear() &&
          itemMonth === today.getMonth() &&
          itemDay === today.getDate()
        );
      }

      if (datePreset === '7d') {
        const today = new Date();
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(today.getDate() - 6);
        sevenDaysAgo.setHours(0, 0, 0, 0);
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);
        return date >= sevenDaysAgo && date <= endOfToday;
      }

      if (datePreset === '30d') {
        const today = new Date();
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(today.getDate() - 29);
        thirtyDaysAgo.setHours(0, 0, 0, 0);
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);
        return date >= thirtyDaysAgo && date <= endOfToday;
      }

      if (datePreset === 'custom') {
        if (selectedMonth === null) {
          return itemYear === selectedYear;
        }
        return itemYear === selectedYear && itemMonth === selectedMonth;
      }

      return true;
    });
  }, [ordensServico, datePreset, selectedYear, selectedMonth]);

  // ── KPIs Dinâmicos baseados nas OS Filtradas ────────────────────────────────

  const filteredKPIs = React.useMemo<OSKPIs>(() => {
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    let total = 0;
    let abertas = 0;
    let emAndamento = 0;
    let aguardandoCliente = 0;
    let concluidasHoje = 0;
    let canceladas = 0;
    let fechadas = 0;

    for (const r of filteredOrdensServico) {
      total++;
      if (r.status === 'ABERTO') abertas++;
      else if (r.status === 'EM_ANDAMENTO') emAndamento++;
      else if (r.status === 'AGUARDANDO_CLIENTE') aguardandoCliente++;
      else if (r.status === 'CONCLUIDO') {
        concluidasHoje++;
      } else if (r.status === 'FECHADO') fechadas++;
      else if (r.status === 'CANCELADO') canceladas++;
    }

    return {
      total,
      abertas,
      emAndamento,
      aguardandoCliente,
      concluidasHoje,
      canceladas,
      fechadas,
    };
  }, [filteredOrdensServico]);

  // ── Load Data ──────────────────────────────────────────────────────────────

  const loadData = React.useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const res = await getOrdensServicoAction();
      if (res.success) {
        setOrdensServico(res.data);
        setKpis(res.kpis);
      } else if (!silent) {
        toast.error(res.error || 'Falha ao carregar OS.');
      }
    } catch (err: unknown) {
      if (!silent) {
        const msg = err instanceof Error ? err.message : 'Erro inesperado.';
        toast.error(msg);
      }
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  const loadFormOptions = React.useCallback(async () => {
    const [clientesRes, tecnicosRes] = await Promise.all([
      getClientesForOSSelectAction(),
      getTecnicosForSelectAction(),
    ]);
    if (clientesRes.success) setClienteOptions(clientesRes.data);
    if (tecnicosRes.success) setTecnicoOptions(tecnicosRes.data);
  }, []);

  // Recarrega detalhe se o sheet estiver aberto para a OS
  const refreshDetailIfOpen = React.useCallback(async (targetOsId?: string) => {
    if (isDetailOpenRef.current && detailOSRef.current) {
      if (!targetOsId || detailOSRef.current.id === targetOsId) {
        const res = await getOrdemServicoByIdAction(detailOSRef.current.id);
        if (res.success && res.data) {
          setDetailOS(res.data);
        }
      }
    }
  }, []);

  // Carga inicial
  React.useEffect(() => {
    loadData();
    loadFormOptions();
  }, [loadData, loadFormOptions]);

  // ── Realtime Subscription (Supabase) ───────────────────────────────────────
  React.useEffect(() => {
    const channel = supabase
      .channel('crm_os_realtime')
      // Escutar todas as alterações em ordens_servico (INSERT, UPDATE, DELETE)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'ordens_servico' },
        (payload) => {
          loadData(true);
          const changedId = (payload.new as { id?: string })?.id || (payload.old as { id?: string })?.id;
          if (changedId) {
            refreshDetailIfOpen(changedId);
          }
        },
      )
      // Escutar novos históricos de status da OS
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'os_historico' },
        (payload) => {
          const osId = (payload.new as { os_id?: string })?.os_id || (payload.old as { os_id?: string })?.os_id;
          if (osId) {
            refreshDetailIfOpen(osId);
          }
        },
      )
      // Escutar alterações na tabela de clientes (opções do formulário)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'clientes' },
        () => {
          loadFormOptions();
        },
      )
      // Escutar alterações na tabela de usuários/técnicos
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'users' },
        () => {
          loadFormOptions();
        },
      )
      .subscribe((status) => {
        setIsRealtimeActive(status === 'SUBSCRIBED');
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadData, loadFormOptions, refreshDetailIfOpen]);

  // ── Actions ────────────────────────────────────────────────────────────────

  const handleOpenCreate = () => {
    setEditingOS(null);
    setViewMode('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEdit = (os: OSRow) => {
    setEditingOS(os);
    setViewMode('edit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenView = async (os: OSRow) => {
    const res = await getOrdemServicoByIdAction(os.id);
    if (res.success && res.data) {
      setDetailOS(res.data);
      setIsDetailOpen(true);
    }
  };

  const handleSaveOS = async (formData: OSFormData) => {
    let result: { success: boolean; error?: string };

    if (viewMode === 'edit' && editingOS) {
      result = await updateOrdemServicoAction(editingOS.id, formData);
    } else {
      result = await createOrdemServicoAction(formData);
    }

    if (result.success) {
      toast.success(
        viewMode === 'edit'
          ? 'Ordem de serviço atualizada com sucesso!'
          : 'Nova OS criada e adicionada ao Kanban!',
      );
      setViewMode('kanban');
      setEditingOS(null);
      await loadData();
      return { success: true };
    } else {
      toast.error(result.error || 'Erro ao salvar ordem de serviço.');
      return { success: false, error: result.error };
    }
  };

  const handleDelete = (os: OSRow) => {
    setDeleteModal({ isOpen: true, os });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.os) return;
    const osId = deleteModal.os.id;
    const osNumero = deleteModal.os.numero;
    const res = await deleteOrdemServicoAction(osId);
    if (res.success) {
      toast.success(`OS #${osNumero} excluída com sucesso.`);
      setDeleteModal({ isOpen: false, os: null });
      if (isDetailOpen && detailOS?.id === osId) {
        setIsDetailOpen(false);
        setDetailOS(null);
      }
      await loadData();
    } else {
      toast.error(res.error || 'Erro ao excluir OS.');
    }
  };

  // Kanban drag-and-drop
  const handleKanbanStatusChange = async (osId: string, novoStatus: StatusOS, ordemKanban: number) => {
    const res = await updateOrdemKanbanAction(osId, novoStatus, ordemKanban);
    if (res.success) {
      await loadData();
    } else {
      toast.error(res.error || 'Erro ao mover OS.');
    }
  };

  // Status change via modal (from detail sheet)
  const handleOpenStatusModal = (novoStatus: StatusOS) => {
    if (!detailOS) return;
    const osRow = ordensServico.find((o) => o.id === detailOS.id);
    if (!osRow) return;
    setStatusModal({ isOpen: true, os: osRow, novoStatus });
    setIsDetailOpen(false);
  };

  const handleConfirmStatusChange = async (observacao?: string) => {
    if (!statusModal.os) return;
    const res = await updateStatusOSAction(statusModal.os.id, statusModal.novoStatus, observacao);
    if (res.success) {
      toast.success(`OS #${statusModal.os.numero} movida para "${statusModal.novoStatus}" com sucesso.`);
      setStatusModal({ isOpen: false, os: null, novoStatus: 'ABERTO' });
      await loadData();
    } else {
      toast.error(res.error || 'Erro ao alterar status.');
    }
  };

  const isListView = viewMode === 'kanban' || viewMode === 'grid';

  return (
    <div className="space-y-3.5 sm:space-y-4 animate-in fade-in duration-300 flex-1 flex flex-col min-h-0">
      {/* Page Header */}
      <div className="shrink-0">
        <PageHeader
          title={
            viewMode === 'create'
              ? 'Nova Ordem de Serviço'
              : viewMode === 'edit'
              ? 'Editar Ordem de Serviço'
              : 'CRM — Atendimentos & OS'
          }
          subtitle={
            viewMode === 'create'
              ? 'Preencha os dados do novo chamado técnico ou ordem de serviço'
              : viewMode === 'edit'
              ? `Edição da OS #${editingOS?.numero} — ${editingOS?.titulo}`
              : 'Gestão de chamados técnicos, manutenções e atendimentos ao cliente'
          }
          icon={Headphones}
          badge={
            viewMode === 'create'
              ? 'Novo Chamado'
              : viewMode === 'edit'
              ? 'Edição'
              : 'CRM'
          }
          badgeVariant="accent"
          showBackButton={false}
          breadcrumbs={
            isListView
              ? [
                  { label: 'Início', href: '/dashboard' },
                  { label: 'CRM' },
                  { label: 'Atendimentos & OS' },
                ]
              : [
                  { label: 'Início', href: '/dashboard' },
                  { label: 'CRM' },
                  { label: 'Atendimentos & OS', href: '#' },
                  { label: viewMode === 'create' ? 'Nova OS' : 'Editar OS' },
                ]
          }
          actions={
            isListView ? (
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                {/* Indicador de Tempo Real */}
                <div
                  className={cn(
                    'flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition-all shadow-2xs',
                    isRealtimeActive
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400',
                  )}
                  title={
                    isRealtimeActive
                      ? 'Sincronização em tempo real ativa via Supabase'
                      : 'Conectando ao canal em tempo real...'
                  }
                >
                  <span className="relative flex h-2 w-2">
                    {isRealtimeActive && (
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    )}
                    <span
                      className={cn(
                        'relative inline-flex h-2 w-2 rounded-full',
                        isRealtimeActive ? 'bg-emerald-500' : 'bg-amber-500',
                      )}
                    />
                  </span>
                  <span>{isRealtimeActive ? 'Ao Vivo' : 'Conectando...'}</span>
                </div>

                {/* Filtro de Período (Hoje, 7 Dias, Mês Atual, Ano + MonthPicker) */}
                <OSDateFilter
                  preset={datePreset}
                  year={selectedYear}
                  month={selectedMonth}
                  onSelectPreset={handleSelectPreset}
                  onSelectMonthYear={handleSelectMonthYear}
                />

                {/* Toggle Kanban / Grid */}
                <div className="flex items-center rounded-xl border border-border bg-surface p-0.5 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setViewMode('kanban')}
                    className={cn(
                      'flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer',
                      viewMode === 'kanban'
                        ? 'bg-accent-9/10 text-accent-9 font-bold'
                        : 'text-fg-muted hover:text-fg-primary',
                    )}
                  >
                    <LayoutGrid size={13} /> Kanban
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      'flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer',
                      viewMode === 'grid'
                        ? 'bg-accent-9/10 text-accent-9 font-bold'
                        : 'text-fg-muted hover:text-fg-primary',
                    )}
                  >
                    <List size={13} /> Grid
                  </button>
                </div>

                <Button onClick={handleOpenCreate} className="gap-1.5 cursor-pointer h-8.5 px-3">
                  <Plus size={15} />
                  <span>Nova OS</span>
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  setViewMode('kanban');
                  setEditingOS(null);
                }}
                className="gap-2 cursor-pointer text-fg-secondary"
              >
                <ArrowLeft size={16} />
                <span>Voltar ao Kanban</span>
              </Button>
            )
          }
        />
      </div>

      {/* KPI Cards */}
      {isListView && (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 shrink-0">
          {/* Total de OS */}
          <KpiCard
            title="Total de Chamados"
            value={isLoading ? '...' : filteredKPIs.total.toLocaleString('pt-BR')}
            suffix="OS"
            icon={ClipboardList}
            variant="default"
          />

          {/* Abertas */}
          <KpiCard
            title="OS em Aberto"
            value={isLoading ? '...' : filteredKPIs.abertas.toLocaleString('pt-BR')}
            suffix="chamados"
            icon={AlertCircle}
            variant="info"
          />

          {/* Aguardando Cliente */}
          <KpiCard
            title="Aguardando Cliente"
            value={isLoading ? '...' : filteredKPIs.aguardandoCliente.toLocaleString('pt-BR')}
            suffix="pendentes"
            icon={Clock}
            variant="warning"
          />

          {/* Concluídas Hoje */}
          <KpiCard
            title="Concluídas no Período"
            value={isLoading ? '...' : filteredKPIs.concluidasHoje.toLocaleString('pt-BR')}
            suffix="resolvidas"
            icon={CheckCheck}
            variant="success"
          />
        </div>
      )}

      {/* Main Content Area */}
      {viewMode === 'kanban' && (
        <div className="rounded-5 border border-border/80 bg-surface p-3.5 sm:p-4 shadow-1 flex-1 flex flex-col min-h-[420px] lg:min-h-[calc(100vh-275px)]">
          {isLoading ? (
            <div className="flex items-center justify-center flex-1 min-h-[300px] text-fg-muted text-sm">
              Carregando ordens de serviço...
            </div>
          ) : (
            <OSKanbanBoard
              items={filteredOrdensServico}
              onStatusChange={handleKanbanStatusChange}
              onView={handleOpenView}
              onEdit={handleOpenEdit}
              onDelete={handleDelete}
            />
          )}
        </div>
      )}

      {viewMode === 'grid' && (
        <div className="rounded-5 border border-border/80 bg-surface p-4 sm:p-6 shadow-1 flex-1 flex flex-col min-h-[420px]">
          <OSGridTable
            data={filteredOrdensServico}
            isLoading={isLoading}
            onView={handleOpenView}
            onEdit={handleOpenEdit}
            onDelete={handleDelete}
          />
        </div>
      )}

      {(viewMode === 'create' || viewMode === 'edit') && (
        <div className="rounded-5 border border-border/80 bg-surface p-5 sm:p-7 shadow-1">
          <OSForm
            initialData={editingOS}
            clientes={clienteOptions}
            tecnicos={tecnicoOptions}
            onSave={handleSaveOS}
            onCancel={() => {
              setViewMode('kanban');
              setEditingOS(null);
            }}
          />
        </div>
      )}

      {/* Detail Sheet */}
      <OSDetailSheet
        isOpen={isDetailOpen}
        os={detailOS}
        onClose={() => { setIsDetailOpen(false); setDetailOS(null); }}
        onChangeStatus={handleOpenStatusModal}
        onEdit={(os) => {
          setIsDetailOpen(false);
          setDetailOS(null);
          handleOpenEdit(os);
        }}
        onDelete={(os) => {
          handleDelete(os);
        }}
      />

      {/* Status Change Modal */}
      <OSStatusChangeModal
        isOpen={statusModal.isOpen}
        osNumero={statusModal.os?.numero ?? null}
        osTitulo={statusModal.os?.titulo || ''}
        statusAtual={(statusModal.os?.status as StatusOS) || 'ABERTO'}
        novoStatus={statusModal.novoStatus}
        requiresObservation={statusModal.novoStatus === 'CANCELADO'}
        onClose={() => setStatusModal({ isOpen: false, os: null, novoStatus: 'ABERTO' })}
        onConfirm={handleConfirmStatusChange}
      />

      {/* Delete Confirmation Modal */}
      <OSDeleteConfirmModal
        isOpen={deleteModal.isOpen}
        os={deleteModal.os}
        onClose={() => setDeleteModal({ isOpen: false, os: null })}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

'use client';

import * as React from 'react';
import {
  CalendarDays,
  Plus,
  CalendarClock,
  Users,
  ListChecks,
  X,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { KpiCard } from '@/components/dashboard/kpi-card';
import { AgendaCalendar, toDayKey } from '@/components/agenda/agenda-calendar';
import { AgendaHojePanel } from '@/components/agenda/agenda-hoje-panel';
import { AgendaTable } from '@/components/agenda/agenda-table';
import { AgendaFormModal } from '@/components/agenda/agenda-form-modal';
import { AgendaDeleteModal } from '@/components/agenda/agenda-delete-modal';
import type {
  AgendaEventoFormData,
  AgendaEventoRow,
  AgendaKPIs,
  AgendaQuickFilter,
} from '@/components/agenda/types';
import {
  getEventosAgendaAction,
  createEventoAgendaAction,
  updateEventoAgendaAction,
  deleteEventoAgendaAction,
  deleteEventosAgendaAction,
  toggleConcluidoAgendaAction,
} from '@/app/actions/agenda';
import { toast } from '@/lib/toast';

const EMPTY_KPIS: AgendaKPIs = {
  total: 0,
  compromissos: 0,
  reunioes: 0,
  anotacoes: 0,
  tarefas: 0,
  tarefasPendentes: 0,
};

function inicioDoDia(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Converte `YYYY-MM-DD` do `<input type="date">` em Date local. */
function parseDateInput(value: string): Date | null {
  if (!value) return null;
  const d = new Date(`${value}T00:00:00`);
  return isNaN(d.getTime()) ? null : d;
}

export default function AgendaPage() {
  const [eventos, setEventos] = React.useState<AgendaEventoRow[]>([]);
  const [kpis, setKpis] = React.useState<AgendaKPIs>(EMPTY_KPIS);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  // Recorte da grade: ou um dia específico, ou um intervalo. Nunca os dois.
  const [diaSelecionado, setDiaSelecionado] = React.useState<Date | null>(null);
  const [periodoInicio, setPeriodoInicio] = React.useState('');
  const [periodoFim, setPeriodoFim] = React.useState('');

  const [mesAtual, setMesAtual] = React.useState<Date>(() => {
    const hoje = new Date();
    return new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  });

  const [formModal, setFormModal] = React.useState<{
    isOpen: boolean;
    evento: AgendaEventoRow | null;
  }>({ isOpen: false, evento: null });

  const [deleteModal, setDeleteModal] = React.useState<{
    isOpen: boolean;
    evento: AgendaEventoRow | null;
    ids: string[];
  }>({ isOpen: false, evento: null, ids: [] });

  // ── Carga ──────────────────────────────────────────────────────────────────

  const loadData = React.useCallback(async (silent = false) => {
    if (silent) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const res = await getEventosAgendaAction();
      if (res.success) {
        setEventos(res.data);
        setKpis(res.kpis);
      } else {
        toast.error(res.error ?? 'Falha ao carregar a agenda.');
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Erro inesperado ao carregar a agenda.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  // ── Recortes ───────────────────────────────────────────────────────────────

  const eventosDeHoje = React.useMemo(() => {
    const hojeKey = toDayKey(new Date());
    return eventos.filter((ev) => toDayKey(new Date(ev.dataInicio)) === hojeKey);
  }, [eventos]);

  const eventosDaGrade = React.useMemo(() => {
    if (diaSelecionado) {
      const key = toDayKey(diaSelecionado);
      return eventos.filter((ev) => toDayKey(new Date(ev.dataInicio)) === key);
    }

    const inicio = parseDateInput(periodoInicio);
    const fim = parseDateInput(periodoFim);
    if (!inicio && !fim) return eventos;

    return eventos.filter((ev) => {
      const data = inicioDoDia(new Date(ev.dataInicio));
      if (inicio && data < inicio) return false;
      if (fim && data > fim) return false;
      return true;
    });
  }, [eventos, diaSelecionado, periodoInicio, periodoFim]);

  // O preset ativo é lido do recorte, não guardado em paralelo — assim clicar
  // no calendário e clicar em "Hoje" nunca divergem.
  const quickFilter: AgendaQuickFilter = React.useMemo(() => {
    if (!diaSelecionado) return 'todos';
    const key = toDayKey(diaSelecionado);
    const hoje = new Date();
    if (key === toDayKey(hoje)) return 'hoje';
    const amanha = new Date(hoje);
    amanha.setDate(hoje.getDate() + 1);
    if (key === toDayKey(amanha)) return 'amanha';
    return 'todos';
  }, [diaSelecionado]);

  const handleChangeQuickFilter = (filtro: AgendaQuickFilter) => {
    setPeriodoInicio('');
    setPeriodoFim('');

    if (filtro === 'todos') {
      setDiaSelecionado(null);
      return;
    }

    const alvo = new Date();
    if (filtro === 'amanha') alvo.setDate(alvo.getDate() + 1);
    const dia = inicioDoDia(alvo);
    setDiaSelecionado(dia);
    setMesAtual(new Date(dia.getFullYear(), dia.getMonth(), 1));
  };

  const handleSelectDia = (dia: Date | null) => {
    setDiaSelecionado(dia ? inicioDoDia(dia) : null);
    if (dia) {
      setPeriodoInicio('');
      setPeriodoFim('');
    }
  };

  const handleChangePeriodo = (inicio: string, fim: string) => {
    setPeriodoInicio(inicio);
    setPeriodoFim(fim);
    // Intervalo e dia são recortes concorrentes: o último escolhido vence.
    if (inicio || fim) setDiaSelecionado(null);
  };

  const limparFiltros = () => {
    setDiaSelecionado(null);
    setPeriodoInicio('');
    setPeriodoFim('');
  };

  const temFiltroAtivo = !!diaSelecionado || !!periodoInicio || !!periodoFim;

  // ── Mutations ──────────────────────────────────────────────────────────────

  const handleSave = async (formData: AgendaEventoFormData) => {
    const emEdicao = formModal.evento;
    const res = emEdicao
      ? await updateEventoAgendaAction(emEdicao.id, formData)
      : await createEventoAgendaAction(formData);

    if (res.success) {
      toast.success(emEdicao ? 'Compromisso atualizado.' : 'Compromisso criado.');
      await loadData(true);
      return { success: true };
    }

    return { success: false, error: res.error };
  };

  const handleConfirmDelete = async () => {
    const { evento, ids } = deleteModal;

    if (evento) {
      const res = await deleteEventoAgendaAction(evento.id);
      if (res.success) {
        toast.success('Compromisso excluído.');
        await loadData(true);
      } else {
        toast.error(res.error ?? 'Erro ao excluir o compromisso.');
      }
      return;
    }

    const res = await deleteEventosAgendaAction(ids);
    if (res.success) {
      toast.success(`${res.count} compromisso(s) excluído(s).`);
      await loadData(true);
    } else {
      toast.error(res.error ?? 'Erro ao excluir os compromissos.');
    }
  };

  const handleToggleConcluido = async (evento: AgendaEventoRow) => {
    const novoValor = !evento.concluido;

    // Atualização otimista: o checkbox responde na hora e o reload confirma.
    setEventos((atual) =>
      atual.map((ev) => (ev.id === evento.id ? { ...ev, concluido: novoValor } : ev)),
    );

    const res = await toggleConcluidoAgendaAction(evento.id, novoValor);
    if (res.success) {
      await loadData(true);
    } else {
      setEventos((atual) =>
        atual.map((ev) => (ev.id === evento.id ? { ...ev, concluido: evento.concluido } : ev)),
      );
      toast.error(res.error ?? 'Erro ao atualizar o compromisso.');
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-3.5 animate-in fade-in duration-300 sm:gap-4">
      <PageHeader
        title="Agenda"
        subtitle="Gestão de compromissos, reuniões, anotações e tarefas"
        icon={CalendarDays}
        badge="Pessoal"
        badgeVariant="accent"
        breadcrumbs={[
          { label: 'Início', href: '/dashboard' },
          { label: 'CRM', href: '/crm' },
          { label: 'Agenda' },
        ]}
        actions={
          <button
            type="button"
            onClick={() => setFormModal({ isOpen: true, evento: null })}
            className="relative group inline-flex items-center gap-1.5 rounded-3 border border-slate-800 bg-gradient-to-r from-[#0a0f1d] via-[#111827] to-[#0a0f1d] px-4 py-2 text-[9pt] font-semibold text-white shadow-md shadow-slate-950/20 transition-all hover:border-sky-500/50 hover:shadow-[0_0_20px_rgba(0,229,255,0.2)] active:scale-[0.99] cursor-pointer"
          >
            <Plus size={14} />
            <span>Novo Compromisso</span>
          </button>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total"
          value={isLoading ? '...' : kpis.total.toLocaleString('pt-BR')}
          suffix="registros"
          icon={CalendarDays}
          variant="default"
        />
        <KpiCard
          title="Compromissos"
          value={isLoading ? '...' : kpis.compromissos.toLocaleString('pt-BR')}
          suffix="agendados"
          icon={CalendarClock}
          variant="info"
        />
        <KpiCard
          title="Reuniões"
          value={isLoading ? '...' : kpis.reunioes.toLocaleString('pt-BR')}
          suffix="marcadas"
          icon={Users}
          variant="warning"
        />
        <KpiCard
          title="Tarefas Pendentes"
          value={isLoading ? '...' : kpis.tarefasPendentes.toLocaleString('pt-BR')}
          suffix={`de ${kpis.tarefas}`}
          icon={ListChecks}
          variant="success"
        />
      </div>

      {/* Calendário + Agenda de hoje */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <AgendaCalendar
          eventos={eventos}
          mesAtual={mesAtual}
          onChangeMes={setMesAtual}
          diaSelecionado={diaSelecionado}
          onSelectDia={handleSelectDia}
          isLoading={isLoading}
        />

        <AgendaHojePanel
          eventos={eventosDeHoje}
          isLoading={isLoading}
          onNovoEvento={() => setFormModal({ isOpen: true, evento: null })}
          onSelectEvento={(evento) => setFormModal({ isOpen: true, evento })}
        />
      </div>

      {/* Filtros ativos */}
      {temFiltroAtivo && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[9pt] font-semibold text-fg-muted">Filtros ativos:</span>

          {diaSelecionado && (
            <button
              type="button"
              onClick={() => setDiaSelecionado(null)}
              className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 px-2.5 py-1 text-[8.5pt] font-semibold text-violet-600 dark:text-violet-400 transition-colors hover:bg-violet-500/20 cursor-pointer"
            >
              Dia: {diaSelecionado.toLocaleDateString('pt-BR')}
              <X size={11} />
            </button>
          )}

          {(periodoInicio || periodoFim) && (
            <button
              type="button"
              onClick={() => {
                setPeriodoInicio('');
                setPeriodoFim('');
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/10 px-2.5 py-1 text-[8.5pt] font-semibold text-sky-600 dark:text-sky-400 transition-colors hover:bg-sky-500/20 cursor-pointer"
            >
              Período: {periodoInicio || '...'} até {periodoFim || '...'}
              <X size={11} />
            </button>
          )}

          <button
            type="button"
            onClick={limparFiltros}
            className="text-[8.5pt] font-semibold text-fg-muted hover:text-fg-primary transition-colors cursor-pointer"
          >
            limpar tudo
          </button>
        </div>
      )}

      {/* Grade */}
      <AgendaTable
        eventos={eventosDaGrade}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        quickFilter={quickFilter}
        onChangeQuickFilter={handleChangeQuickFilter}
        periodoInicio={periodoInicio}
        periodoFim={periodoFim}
        onChangePeriodo={handleChangePeriodo}
        onRefresh={() => loadData(true)}
        onNovoEvento={() => setFormModal({ isOpen: true, evento: null })}
        onEditEvento={(evento) => setFormModal({ isOpen: true, evento })}
        onDeleteEvento={(evento) => setDeleteModal({ isOpen: true, evento, ids: [] })}
        onDeleteSelecionados={(ids) => setDeleteModal({ isOpen: true, evento: null, ids })}
        onToggleConcluido={handleToggleConcluido}
      />

      {/* Modais */}
      <AgendaFormModal
        isOpen={formModal.isOpen}
        evento={formModal.evento}
        dataPadrao={diaSelecionado}
        onClose={() => setFormModal({ isOpen: false, evento: null })}
        onSave={handleSave}
      />

      <AgendaDeleteModal
        isOpen={deleteModal.isOpen}
        evento={deleteModal.evento}
        quantidade={deleteModal.ids.length}
        onClose={() => setDeleteModal({ isOpen: false, evento: null, ids: [] })}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

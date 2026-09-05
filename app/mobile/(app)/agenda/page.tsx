'use client';

import { useState, useEffect, useMemo } from 'react';
import { MobileHeader } from '@/components/mobile/mobile-header';
import { AgendaMobileCard } from '@/components/mobile/agenda-mobile-card';
import { AgendaNovoDrawer } from '@/components/mobile/agenda-novo-drawer';
import { getEventosAgendaAction } from '@/app/actions/agenda';
import type { AgendaEventoRow, AgendaKPIs, TipoEventoAgenda } from '@/components/agenda/types';
import {
  CalendarDays,
  Plus,
  Clock,
  Users,
  CheckSquare,
  FileText,
  Loader2,
  RefreshCw,
  FolderOpen,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils/cn';

type FilterTipo = 'TODOS' | TipoEventoAgenda;

// Gera 14 dias a partir de 3 dias atrás para o seletor horizontal
function generateDaysStrip() {
  const days = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = -2; i < 12; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);

    const isToday = i === 0;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;

    const weekdayShort = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
    const dayNum = String(d.getDate()).padStart(2, '0');

    days.push({
      dateStr,
      weekdayShort: isToday ? 'Hoje' : weekdayShort,
      dayNum,
      isToday,
      rawDate: d,
    });
  }
  return days;
}

export default function MobileAgendaPage() {
  const [loading, setLoading] = useState(true);
  const [eventos, setEventos] = useState<AgendaEventoRow[]>([]);
  const [kpis, setKpis] = useState<AgendaKPIs>({
    total: 0,
    compromissos: 0,
    reunioes: 0,
    anotacoes: 0,
    tarefas: 0,
    tarefasPendentes: 0,
  });

  const daysStrip = useMemo(() => generateDaysStrip(), []);
  
  // Data selecionada padrão: Hoje (YYYY-MM-DD) ou 'TODOS'
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  });

  const [filterTipo, setFilterTipo] = useState<FilterTipo>('TODOS');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  async function loadData() {
    setLoading(true);
    try {
      const res = await getEventosAgendaAction();
      if (res.success && res.data) {
        setEventos(res.data);
        if (res.kpis) setKpis(res.kpis);
      } else if (res.error) {
        toast.error(res.error);
      }
    } catch {
      toast.error('Erro ao carregar a agenda.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // Mapa de datas com eventos para pintar bolinhas (dots) no seletor
  const datesWithEvents = useMemo(() => {
    const set = new Set<string>();
    for (const ev of eventos) {
      const d = new Date(ev.dataInicio);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      set.add(`${y}-${m}-${day}`);
    }
    return set;
  }, [eventos]);

  // Filtragem dos eventos
  const filteredEventos = useMemo(() => {
    return eventos.filter((ev) => {
      // Filtro de Data
      if (selectedDate !== 'ALL') {
        const d = new Date(ev.dataInicio);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const evDateStr = `${y}-${m}-${day}`;
        if (evDateStr !== selectedDate) return false;
      }

      // Filtro de Tipo
      if (filterTipo !== 'TODOS' && ev.tipo !== filterTipo) {
        return false;
      }

      return true;
    });
  }, [eventos, selectedDate, filterTipo]);

  // Contadores por tipo no recorte selecionado
  const typeCounts = useMemo(() => {
    const currentBase =
      selectedDate === 'ALL'
        ? eventos
        : eventos.filter((ev) => {
            const d = new Date(ev.dataInicio);
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${y}-${m}-${day}` === selectedDate;
          });

    return {
      TODOS: currentBase.length,
      REUNIAO: currentBase.filter((ev) => ev.tipo === 'REUNIAO').length,
      COMPROMISSO: currentBase.filter((ev) => ev.tipo === 'COMPROMISSO').length,
      TAREFA: currentBase.filter((ev) => ev.tipo === 'TAREFA').length,
      ANOTACAO: currentBase.filter((ev) => ev.tipo === 'ANOTACAO').length,
    };
  }, [eventos, selectedDate]);

  return (
    <div className="flex-1 flex flex-col">
      <MobileHeader />

      <div className="px-4 py-3 space-y-4">
        {/* Title Bar with New Event button */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-[#00e5ff]" />
              Minha Agenda
            </h1>
            <p className="text-xs text-zinc-400">
              {filteredEventos.length} evento(s) no período
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              disabled={loading}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white active:scale-95 transition-all"
              title="Atualizar agenda"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={() => setIsDrawerOpen(true)}
              className="flex h-9 items-center gap-1.5 px-3 rounded-xl bg-gradient-to-r from-[#00e5ff] to-[#0284c7] text-black font-bold text-xs shadow-md active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4 stroke-[3]" />
              <span>Novo Evento</span>
            </button>
          </div>
        </div>

        {/* KPIs Compactos */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-sky-500/20 bg-[#0a0f1d] p-2.5 text-center">
            <span className="text-[10px] text-zinc-400 block font-medium">Reuniões</span>
            <span className="text-base font-bold text-purple-400 mt-0.5 block">
              {kpis.reunioes}
            </span>
          </div>

          <div className="rounded-xl border border-sky-500/20 bg-[#0a0f1d] p-2.5 text-center">
            <span className="text-[10px] text-zinc-400 block font-medium">Compromissos</span>
            <span className="text-base font-bold text-[#00e5ff] mt-0.5 block">
              {kpis.compromissos}
            </span>
          </div>

          <div className="rounded-xl border border-sky-500/20 bg-[#0a0f1d] p-2.5 text-center">
            <span className="text-[10px] text-zinc-400 block font-medium">Tarefas Pend.</span>
            <span className="text-base font-bold text-emerald-400 mt-0.5 block">
              {kpis.tarefasPendentes}
            </span>
          </div>
        </div>

        {/* Horizontal Days Strip (Carrossel de Dias) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-zinc-300">Selecione o Dia:</span>
            <button
              onClick={() => setSelectedDate(selectedDate === 'ALL' ? daysStrip[2]?.dateStr : 'ALL')}
              className="text-[11px] font-bold text-[#00e5ff] hover:underline"
            >
              {selectedDate === 'ALL' ? 'Filtrar por dia' : 'Ver Todos os Dias'}
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1.5 no-scrollbar select-none">
            {daysStrip.map((day) => {
              const isSelected = selectedDate === day.dateStr;
              const hasEvents = datesWithEvents.has(day.dateStr);

              return (
                <button
                  key={day.dateStr}
                  onClick={() => setSelectedDate(day.dateStr)}
                  className={cn(
                    'flex flex-col items-center justify-center min-w-[54px] py-2.5 px-2 rounded-2xl border transition-all active:scale-95 cursor-pointer relative',
                    isSelected
                      ? 'bg-gradient-to-b from-sky-950/80 to-[#0a0f1d] border-[#00e5ff] shadow-[0_0_15px_rgba(0,229,255,0.3)]'
                      : 'bg-[#0a0f1d] border-zinc-800 hover:border-zinc-700 text-zinc-400'
                  )}
                >
                  <span
                    className={cn(
                      'text-[10px] uppercase font-bold tracking-tight',
                      isSelected ? 'text-[#00e5ff]' : day.isToday ? 'text-sky-300' : 'text-zinc-400'
                    )}
                  >
                    {day.weekdayShort}
                  </span>
                  <span
                    className={cn(
                      'text-sm font-bold mt-0.5',
                      isSelected ? 'text-white' : 'text-zinc-200'
                    )}
                  >
                    {day.dayNum}
                  </span>

                  {/* Indicador de compromisso no dia */}
                  {hasEvents && (
                    <span
                      className={cn(
                        'absolute bottom-1 h-1.5 w-1.5 rounded-full',
                        isSelected ? 'bg-[#00e5ff] shadow-[0_0_6px_#00e5ff]' : 'bg-sky-400'
                      )}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filter Chips por Tipo */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar select-none">
          {[
            { id: 'TODOS', label: 'Todos', count: typeCounts.TODOS },
            { id: 'REUNIAO', label: 'Reuniões', count: typeCounts.REUNIAO },
            { id: 'COMPROMISSO', label: 'Compromissos', count: typeCounts.COMPROMISSO },
            { id: 'TAREFA', label: 'Tarefas', count: typeCounts.TAREFA },
            { id: 'ANOTACAO', label: 'Anotações', count: typeCounts.ANOTACAO },
          ].map((tab) => {
            const isSelected = filterTipo === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFilterTipo(tab.id as FilterTipo)}
                className={cn(
                  'flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 cursor-pointer border',
                  isSelected
                    ? 'bg-[#00e5ff]/15 text-[#00e5ff] border-[#00e5ff]/40 shadow-[0_0_12px_rgba(0,229,255,0.2)]'
                    : 'bg-[#0a0f1d] text-zinc-400 border-zinc-800 hover:border-zinc-700'
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.2 text-[10px]',
                    isSelected ? 'bg-[#00e5ff] text-black font-bold' : 'bg-zinc-800 text-zinc-400'
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Events List */}
        <div className="pt-2">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-2 text-zinc-400">
              <Loader2 className="h-6 w-6 animate-spin text-[#00e5ff]" />
              <span className="text-xs">Carregando sua agenda...</span>
            </div>
          ) : filteredEventos.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800 bg-[#0a0f1d] p-8 text-center text-zinc-400 space-y-3">
              <FolderOpen className="h-10 w-10 mx-auto text-zinc-600" />
              <div>
                <p className="text-sm font-bold text-white">Nenhum evento agendado</p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {selectedDate !== 'ALL'
                    ? 'Não há compromissos para a data selecionada.'
                    : 'Sua agenda está livre.'}
                </p>
              </div>
              <button
                onClick={() => setIsDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#00e5ff] to-[#0284c7] text-black text-xs font-bold shadow-md cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Agendar Evento</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredEventos.map((ev) => (
                <AgendaMobileCard key={ev.id} evento={ev} onUpdated={loadData} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Drawer para Novo Evento */}
      <AgendaNovoDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onCreated={loadData}
        defaultDate={selectedDate !== 'ALL' ? selectedDate : undefined}
      />
    </div>
  );
}

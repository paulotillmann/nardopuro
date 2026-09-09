'use client';

import { useState, type FormEvent } from 'react';
import {
  X,
  CalendarDays,
  Clock,
  MapPin,
  User,
  FileText,
  Loader2,
  CheckCircle2,
  Users,
  CheckSquare,
} from 'lucide-react';
import type { TipoEventoAgenda, AgendaEventoFormData } from '@/components/agenda/types';
import { createEventoAgendaAction } from '@/app/actions/agenda';
import { toast } from 'sonner';
import { cn } from '@/lib/utils/cn';

interface AgendaNovoDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
  defaultDate?: string; // YYYY-MM-DD
}

const TIPOS: { value: TipoEventoAgenda; label: string; icon: any; color: string }[] = [
  { value: 'REUNIAO', label: 'Reunião', icon: Users, color: 'text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-500/40 bg-purple-50 dark:bg-purple-500/15' },
  { value: 'COMPROMISSO', label: 'Compromisso', icon: CalendarDays, color: 'text-sky-700 dark:text-sky-400 border-sky-200 dark:border-sky-500/40 bg-sky-50 dark:bg-sky-500/15' },
  { value: 'TAREFA', label: 'Tarefa', icon: CheckSquare, color: 'text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/15' },
  { value: 'ANOTACAO', label: 'Anotação', icon: FileText, color: 'text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/15' },
];

function formatDefaultDateTime(dateStr?: string, defaultHour = 9) {
  const base = dateStr ? new Date(`${dateStr}T00:00:00`) : new Date();
  base.setHours(defaultHour, 0, 0, 0);

  const year = base.getFullYear();
  const month = String(base.getMonth() + 1).padStart(2, '0');
  const day = String(base.getDate()).padStart(2, '0');
  const hours = String(base.getHours()).padStart(2, '0');
  const minutes = String(base.getMinutes()).padStart(2, '0');

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function AgendaNovoDrawer({
  isOpen,
  onClose,
  onCreated,
  defaultDate,
}: AgendaNovoDrawerProps) {
  const [loading, setLoading] = useState(false);
  const [tipo, setTipo] = useState<TipoEventoAgenda>('REUNIAO');
  const [titulo, setTitulo] = useState('');
  const [dataInicio, setDataInicio] = useState(() => formatDefaultDateTime(defaultDate, 9));
  const [dataFim, setDataFim] = useState(() => formatDefaultDateTime(defaultDate, 10));
  const [local, setLocal] = useState('');
  const [pessoa, setPessoa] = useState('');
  const [detalhes, setDetalhes] = useState('');

  if (!isOpen) return null;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!titulo.trim()) {
      toast.error('Informe o título do evento.');
      return;
    }

    if (!dataInicio || !dataFim) {
      toast.error('Informe os horários de início e término.');
      return;
    }

    if (new Date(dataFim) < new Date(dataInicio)) {
      toast.error('O horário de término não pode ser anterior ao início.');
      return;
    }

    setLoading(true);
    try {
      const res = await createEventoAgendaAction({
        titulo: titulo.trim(),
        tipo,
        dataInicio,
        dataFim,
        local: local.trim() || undefined,
        pessoa: pessoa.trim() || undefined,
        detalhes: detalhes.trim() || undefined,
      });

      if (!res.success) {
        toast.error(res.error || 'Erro ao agendar compromisso.');
      } else {
        toast.success('Evento agendado com sucesso!');
        setTitulo('');
        setLocal('');
        setPessoa('');
        setDetalhes('');
        onCreated();
        onClose();
      }
    } catch (err: any) {
      toast.error(err?.message || 'Erro inesperado.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/70 dark:bg-black/80 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-3xl border border-slate-200/90 dark:border-sky-500/30 bg-white dark:bg-[#0a0f1d] text-slate-900 dark:text-white shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-300">
        
        {/* Pull handle */}
        <div className="w-full flex justify-center pt-3 pb-1">
          <div className="h-1.5 w-12 rounded-full bg-slate-300 dark:bg-zinc-700" />
        </div>

        {/* Drawer Header */}
        <div className="px-5 pt-2 pb-3.5 flex items-center justify-between border-b border-slate-200/80 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 flex items-center justify-center">
              <CalendarDays className="h-4 w-4 text-sky-600 dark:text-[#00e5ff]" />
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Novo Evento na Agenda</h2>
          </div>

          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body (Form) */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Tipo de Evento (Chips Seletor) */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Tipo de Evento</label>
            <div className="grid grid-cols-2 gap-2">
              {TIPOS.map((t) => {
                const Icon = t.icon;
                const isSelected = tipo === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setTipo(t.value)}
                    className={cn(
                      'flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer shadow-xs',
                      isSelected
                        ? t.color + ' dark:shadow-[0_0_12px_rgba(0,229,255,0.2)]'
                        : 'border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#050811] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Título */}
          <div className="space-y-1">
            <label htmlFor="agenda-titulo" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Título do Evento *
            </label>
            <input
              id="agenda-titulo"
              type="text"
              required
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ex: Reunião com diretoria sobre infraestrutura"
              className="w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#050811] py-2.5 px-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:border-sky-500 dark:focus:border-[#00e5ff] focus:outline-none"
            />
          </div>

          {/* Horários Início e Fim */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label htmlFor="agenda-inicio" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Início *
              </label>
              <input
                id="agenda-inicio"
                type="datetime-local"
                required
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#050811] py-2.5 px-2.5 text-xs text-slate-900 dark:text-white focus:border-sky-500 dark:focus:border-[#00e5ff] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="agenda-fim" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Término *
              </label>
              <input
                id="agenda-fim"
                type="datetime-local"
                required
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#050811] py-2.5 px-2.5 text-xs text-slate-900 dark:text-white focus:border-sky-500 dark:focus:border-[#00e5ff] focus:outline-none"
              />
            </div>
          </div>

          {/* Local / Link */}
          <div className="space-y-1">
            <label htmlFor="agenda-local" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Local ou Link da Reunião
            </label>
            <div className="relative flex items-center">
              <div className="pointer-events-none absolute left-3 flex items-center text-slate-400 dark:text-zinc-500">
                <MapPin className="h-3.5 w-3.5" />
              </div>
              <input
                id="agenda-local"
                type="text"
                value={local}
                onChange={(e) => setLocal(e.target.value)}
                placeholder="Ex: Sala de Reunião 2 / Presencial"
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#050811] py-2.5 pl-9 pr-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:border-sky-500 dark:focus:border-[#00e5ff] focus:outline-none"
              />
            </div>
          </div>

          {/* Pessoa / Participantes */}
          <div className="space-y-1">
            <label htmlFor="agenda-pessoa" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Pessoa / Participantes
            </label>
            <div className="relative flex items-center">
              <div className="pointer-events-none absolute left-3 flex items-center text-slate-400 dark:text-zinc-500">
                <User className="h-3.5 w-3.5" />
              </div>
              <input
                id="agenda-pessoa"
                type="text"
                value={pessoa}
                onChange={(e) => setPessoa(e.target.value)}
                placeholder="Ex: Carlos (Cliente) e João (Suporte)"
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#050811] py-2.5 pl-9 pr-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:border-sky-500 dark:focus:border-[#00e5ff] focus:outline-none"
              />
            </div>
          </div>

          {/* Detalhes / Pauta */}
          <div className="space-y-1">
            <label htmlFor="agenda-detalhes" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Pauta / Observações
            </label>
            <textarea
              id="agenda-detalhes"
              rows={3}
              value={detalhes}
              onChange={(e) => setDetalhes(e.target.value)}
              placeholder="Descreva a pauta ou pontos importantes..."
              className="w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#050811] p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:border-sky-500 dark:focus:border-[#00e5ff] focus:outline-none"
            />
          </div>

          {/* Submit Action */}
          <div className="pt-2 pb-[max(env(safe-area-inset-bottom),16px)]">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00e5ff] via-[#38bdf8] to-[#0284c7] font-bold text-black text-xs shadow-[0_0_20px_rgba(0,229,255,0.35)] active:scale-[0.98] disabled:opacity-70 disabled:pointer-events-none cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-black" />
                  <span>Salvando Evento...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 stroke-[2.5]" />
                  <span>Agendar Evento</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

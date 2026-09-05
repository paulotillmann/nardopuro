'use client';

import { useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Users,
  CheckCircle2,
  Circle,
  Trash2,
  FileText,
  Video,
  Loader2,
  CheckSquare,
  Square,
} from 'lucide-react';
import type { AgendaEventoRow, TipoEventoAgenda } from '@/components/agenda/types';
import { toggleConcluidoAgendaAction, deleteEventoAgendaAction } from '@/app/actions/agenda';
import { toast } from 'sonner';
import { cn } from '@/lib/utils/cn';

interface AgendaMobileCardProps {
  evento: AgendaEventoRow;
  onUpdated: () => void;
}

const TIPO_CONFIG: Record<
  TipoEventoAgenda,
  { label: string; bg: string; text: string; border: string; icon: any }
> = {
  REUNIAO: {
    label: 'Reunião',
    bg: 'bg-purple-50 dark:bg-purple-500/15',
    text: 'text-purple-700 dark:text-purple-400',
    border: 'border-purple-200 dark:border-purple-500/30',
    icon: Users,
  },
  COMPROMISSO: {
    label: 'Compromisso',
    bg: 'bg-sky-50 dark:bg-sky-500/15',
    text: 'text-sky-700 dark:text-sky-400',
    border: 'border-sky-200 dark:border-sky-500/30',
    icon: Calendar,
  },
  TAREFA: {
    label: 'Tarefa',
    bg: 'bg-emerald-50 dark:bg-emerald-500/15',
    text: 'text-emerald-700 dark:text-emerald-400',
    border: 'border-emerald-200 dark:border-emerald-500/30',
    icon: CheckSquare,
  },
  ANOTACAO: {
    label: 'Anotação',
    bg: 'bg-amber-50 dark:bg-amber-500/15',
    text: 'text-amber-700 dark:text-amber-400',
    border: 'border-amber-200 dark:border-amber-500/30',
    icon: FileText,
  },
};

export function AgendaMobileCard({ evento, onUpdated }: AgendaMobileCardProps) {
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const tipoCfg = TIPO_CONFIG[evento.tipo] || TIPO_CONFIG.COMPROMISSO;
  const TipoIcon = tipoCfg.icon;

  const inicio = new Date(evento.dataInicio);
  const fim = new Date(evento.dataFim);

  const horaInicioStr = inicio.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const horaFimStr = fim.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  async function handleToggleConcluido() {
    setToggling(true);
    try {
      const res = await toggleConcluidoAgendaAction(evento.id, !evento.concluido);
      if (res.success) {
        toast.success(evento.concluido ? 'Tarefa reaberta!' : 'Tarefa concluída com sucesso!');
        onUpdated();
      } else {
        toast.error(res.error || 'Erro ao alterar status.');
      }
    } catch {
      toast.error('Erro ao comunicar com o servidor.');
    } finally {
      setToggling(false);
    }
  }

  async function handleDelete() {
    if (!confirm('Deseja realmente remover este item da sua agenda?')) return;
    setDeleting(true);
    try {
      const res = await deleteEventoAgendaAction(evento.id);
      if (res.success) {
        toast.success('Item removido da agenda.');
        onUpdated();
      } else {
        toast.error(res.error || 'Erro ao remover item.');
      }
    } catch {
      toast.error('Erro ao remover item.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div
      className={cn(
        'group relative rounded-2xl border p-4 backdrop-blur-md transition-all duration-200 shadow-sm dark:shadow-md space-y-3',
        evento.concluido
          ? 'border-emerald-200 dark:border-emerald-500/20 bg-emerald-50/40 dark:bg-[#05110d]/40 opacity-80'
          : 'bg-white dark:bg-[#0a0f1d]/90 border-slate-200/90 dark:border-sky-500/20 hover:border-sky-400 dark:hover:border-[#00e5ff]/40'
      )}
    >
      {/* Top Header: Tipo + Horário + Ação Excluir */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border',
              tipoCfg.bg,
              tipoCfg.text,
              tipoCfg.border
            )}
          >
            <TipoIcon className="h-3 w-3" />
            <span>{tipoCfg.label}</span>
          </span>

          {evento.concluido && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-500/20 dark:border-emerald-500/30 dark:text-emerald-400 text-[10px] font-bold">
              <CheckCircle2 className="h-3 w-3" />
              Concluído
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-xs font-mono font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-500/20 px-2 py-0.5 rounded-lg">
            <Clock className="h-3 w-3 text-sky-600 dark:text-[#00e5ff]" />
            <span>
              {horaInicioStr} - {horaFimStr}
            </span>
          </div>

          <button
            onClick={handleDelete}
            disabled={deleting}
            aria-label="Excluir evento"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 dark:text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {deleting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Título e Detalhes */}
      <div className="space-y-1">
        <div className="flex items-start gap-2.5">
          {evento.tipo === 'TAREFA' && (
            <button
              onClick={handleToggleConcluido}
              disabled={toggling}
              aria-label={evento.concluido ? 'Reabrir tarefa' : 'Concluir tarefa'}
              className="mt-0.5 flex-shrink-0 text-emerald-600 dark:text-emerald-400 hover:scale-110 active:scale-95 transition-transform cursor-pointer"
            >
              {toggling ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : evento.concluido ? (
                <CheckSquare className="h-4 w-4 text-emerald-600 dark:text-emerald-400 fill-emerald-500/20" />
              ) : (
                <Square className="h-4 w-4 text-slate-400 dark:text-zinc-500 hover:text-emerald-600 dark:hover:text-emerald-400" />
              )}
            </button>
          )}

          <div className="flex-1 min-w-0">
            <h3
              className={cn(
                'text-sm font-bold leading-snug',
                evento.concluido
                  ? 'line-through text-slate-400 dark:text-zinc-400'
                  : 'text-slate-900 dark:text-white'
              )}
            >
              {evento.titulo}
            </h3>

            {evento.detalhes && (
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed whitespace-pre-line">
                {evento.detalhes}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Informações Auxiliares: Local e Pessoa/Participantes */}
      {(evento.local || evento.pessoa) && (
        <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/80 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-zinc-300">
          {evento.local && (
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-zinc-400">
              <MapPin className="h-3.5 w-3.5 text-sky-600 dark:text-[#00e5ff]" />
              <span className="text-slate-700 dark:text-zinc-200">{evento.local}</span>
            </div>
          )}

          {evento.pessoa && (
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-zinc-400">
              <User className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />
              <span className="text-slate-700 dark:text-zinc-200">{evento.pessoa}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

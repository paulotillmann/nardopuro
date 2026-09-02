'use client';

import * as React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Clock,
  User,
  Building2,
  Phone,
  MoreHorizontal,
  Eye,
  Pencil,
  Trash2,
  Wrench,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { OSRow } from './types';
import {
  TIPO_SERVICO_LABELS,
  PRIORIDADE_CONFIG,
  type PrioridadeOS,
  type TipoServico,
} from './types';

interface OSKanbanCardProps {
  os: OSRow;
  onView?: (os: OSRow) => void;
  onEdit?: (os: OSRow) => void;
  onDelete?: (os: OSRow) => void;
}

export function OSKanbanCard({ os, onView, onEdit, onDelete }: OSKanbanCardProps) {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: os.id,
    data: { type: 'card', os },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const prioridade = PRIORIDADE_CONFIG[os.prioridade as PrioridadeOS] || PRIORIDADE_CONFIG.MEDIA;
  const tipo = TIPO_SERVICO_LABELS[os.tipoServico as TipoServico] || os.tipoServico;
  const tempoRelativo = formatDistanceToNow(new Date(os.dataAbertura), {
    addSuffix: true,
    locale: ptBR,
  });

  // Close menu on click outside
  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [menuOpen]);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => {
        if (!menuOpen && onView) onView(os);
      }}
      className={cn(
        'group relative rounded-xl border border-border/80 bg-surface p-3.5 shadow-xs cursor-grab active:cursor-grabbing select-none',
        'hover:border-accent-9/40 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200',
        'border-l-[4px]',
        prioridade.borderLeft,
        isDragging && 'ring-2 ring-accent-9/50 shadow-xl opacity-50 scale-[1.02]',
      )}
    >
      {/* Header: Número + Prioridade + Menu */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-mono font-bold text-[11px] text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700/90 px-1.5 py-0.5 rounded-md shadow-xs">
            #{os.numero}
          </span>
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border shadow-xs',
              prioridade.badgeBg,
              prioridade.color,
              prioridade.borderColor,
            )}
          >
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full shrink-0',
                prioridade.dotColor,
                os.prioridade === 'URGENTE' && 'animate-pulse',
              )}
            />
            {prioridade.label}
          </span>
        </div>

        {/* Menu de ações */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen(!menuOpen);
            }}
            onPointerDown={(e) => e.stopPropagation()}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-brand-200/60 dark:hover:bg-slate-800 text-fg-muted hover:text-fg-primary cursor-pointer"
            aria-label="Ações da OS"
          >
            <MoreHorizontal size={15} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-7 z-50 w-36 rounded-lg border border-border bg-surface shadow-lg py-1 animate-in fade-in slide-in-from-top-1 duration-150">
              {onView && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpen(false);
                    onView(os);
                  }}
                  onPointerDown={(e) => e.stopPropagation()}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-xs font-medium text-fg-secondary hover:bg-brand-100 hover:text-fg-primary cursor-pointer"
                >
                  <Eye size={13} className="text-accent-9" /> Visualizar
                </button>
              )}
              {onEdit && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpen(false);
                    onEdit(os);
                  }}
                  onPointerDown={(e) => e.stopPropagation()}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-xs font-medium text-fg-secondary hover:bg-brand-100 hover:text-fg-primary cursor-pointer"
                >
                  <Pencil size={13} className="text-amber-500" /> Editar
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpen(false);
                    onDelete(os);
                  }}
                  onPointerDown={(e) => e.stopPropagation()}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                >
                  <Trash2 size={13} /> Excluir
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Título */}
      <h4 className="text-[13.5px] font-bold text-fg-primary leading-snug line-clamp-2 mb-2 group-hover:text-accent-9 transition-colors">
        {os.titulo}
      </h4>

      {/* Tipo de Serviço */}
      <div className="mb-2.5">
        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700/80 px-2 py-0.5 rounded-md">
          <Wrench size={11} className="text-accent-9 shrink-0" />
          <span className="truncate">{tipo}</span>
        </span>
      </div>

      {/* Info do card */}
      <div className="flex flex-col gap-1.5 text-xs bg-slate-50/70 dark:bg-slate-900/50 rounded-lg p-2 border border-slate-100 dark:border-slate-800/60">
        {os.clienteNome && (
          <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200 font-semibold min-w-0">
            <Building2 size={12.5} className="text-sky-600 dark:text-sky-400 shrink-0" />
            <span className="truncate">{os.clienteNome}</span>
          </div>
        )}
        {os.tecnicoNome && (
          <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium min-w-0">
            <User size={12.5} className="text-violet-600 dark:text-violet-400 shrink-0" />
            <span className="truncate">{os.tecnicoNome}</span>
          </div>
        )}
        {os.contatoTelefone && (
          <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium min-w-0">
            <Phone size={12.5} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="font-mono text-[11px]">{os.contatoTelefone}</span>
          </div>
        )}
      </div>

      {/* Footer: Tempo */}
      <div className="flex items-center justify-between gap-1 mt-2.5 pt-2 border-t border-border/60">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-fg-muted">
          <Clock size={11.5} className="shrink-0" />
          <span>{tempoRelativo}</span>
        </div>
      </div>
    </div>
  );
}

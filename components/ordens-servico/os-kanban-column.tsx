'use client';

import * as React from 'react';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { cn } from '@/lib/utils/cn';
import { OSKanbanCard } from './os-kanban-card';
import type { OSRow, StatusOS } from './types';
import { STATUS_CONFIG } from './types';

interface OSKanbanColumnProps {
  status: StatusOS;
  items: OSRow[];
  onView?: (os: OSRow) => void;
  onEdit?: (os: OSRow) => void;
  onDelete?: (os: OSRow) => void;
}

export function OSKanbanColumn({
  status,
  items,
  onView,
  onEdit,
  onDelete,
}: OSKanbanColumnProps) {
  const config = STATUS_CONFIG[status];

  const { setNodeRef, isOver } = useDroppable({
    id: `column-${status}`,
    data: { type: 'column', status },
  });

  const itemIds = items.map((item) => item.id);

  return (
    <div
      className={cn(
        'flex flex-col rounded-2xl border min-w-[280px] w-[280px] lg:w-auto lg:flex-1 h-full min-h-[500px] self-stretch',
        config.borderColor,
        config.bgColor,
        isOver && 'ring-2 ring-accent-9/30 border-accent-9/50 bg-accent-9/[0.03]',
        'transition-all duration-200',
      )}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between px-3.5 py-3 border-b border-border/50 shrink-0">
        <div className="flex items-center gap-2.5">
          <span
            className={cn(
              'h-2.5 w-2.5 rounded-full shrink-0 shadow-xs',
              status === 'ABERTO' && 'bg-sky-500 shadow-sky-500/50',
              status === 'EM_ANDAMENTO' && 'bg-orange-500 shadow-orange-500/50',
              status === 'AGUARDANDO_CLIENTE' && 'bg-amber-500 shadow-amber-500/50',
              status === 'CONCLUIDO' && 'bg-emerald-500 shadow-emerald-500/50',
              status === 'FECHADO' && 'bg-slate-400',
              status === 'CANCELADO' && 'bg-rose-500 shadow-rose-500/50',
            )}
          />
          <span className="text-[13.5px] font-bold text-fg-primary tracking-tight">
            {config.label}
          </span>
        </div>
        <span
          className={cn(
            'inline-flex items-center justify-center h-5 min-w-[22px] px-2 rounded-full text-[11px] font-bold shadow-xs border border-border/40',
            config.badgeBg,
            config.badgeText,
          )}
        >
          {items.length}
        </span>
      </div>

      {/* Column Body (droppable) */}
      <div
        ref={setNodeRef}
        className={cn(
          'flex-1 flex flex-col px-2.5 py-2.5 space-y-2.5 overflow-y-auto min-h-0',
          'scrollbar-thin scrollbar-thumb-border/50 scrollbar-track-transparent',
        )}
      >
        <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center flex-1 min-h-[160px] text-center border border-dashed border-border/60 rounded-xl m-0.5 bg-surface/30">
              <span className="text-xs text-fg-muted font-medium">
                Nenhuma OS nesta coluna
              </span>
            </div>
          ) : (
            items.map((os) => (
              <OSKanbanCard
                key={os.id}
                os={os}
                onView={onView}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))
          )}
        </SortableContext>
      </div>
    </div>
  );
}

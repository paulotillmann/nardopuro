'use client';

import * as React from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { OSKanbanColumn } from './os-kanban-column';
import { OSKanbanCard } from './os-kanban-card';
import type { OSRow, StatusOS } from './types';
import { KANBAN_COLUMNS } from './types';

interface OSKanbanBoardProps {
  items: OSRow[];
  onStatusChange: (osId: string, novoStatus: StatusOS, ordemKanban: number) => Promise<void>;
  onView?: (os: OSRow) => void;
  onEdit?: (os: OSRow) => void;
  onDelete?: (os: OSRow) => void;
}

export function OSKanbanBoard({
  items,
  onStatusChange,
  onView,
  onEdit,
  onDelete,
}: OSKanbanBoardProps) {
  const [activeCard, setActiveCard] = React.useState<OSRow | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  // Agrupar items por status
  const columnItems = React.useMemo(() => {
    const map: Record<string, OSRow[]> = {};
    for (const col of KANBAN_COLUMNS) {
      map[col] = [];
    }
    for (const item of items) {
      const status = item.status as StatusOS;
      if (map[status]) {
        map[status].push(item);
      }
    }
    // Ordenar cada coluna pela ordem kanban
    for (const col of KANBAN_COLUMNS) {
      map[col].sort((a, b) => a.ordemKanban - b.ordemKanban);
    }
    return map;
  }, [items]);

  function handleDragStart(event: DragStartEvent) {
    const { active } = event;
    const os = items.find((item) => item.id === active.id);
    if (os) {
      setActiveCard(os);
    }
  }

  function handleDragOver(_event: DragOverEvent) {
    // Feedback visual é tratado pelo isOver do useDroppable
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveCard(null);

    if (!over) return;

    const osId = active.id as string;
    const os = items.find((item) => item.id === osId);
    if (!os) return;

    // Determinar a coluna de destino
    let targetStatus: StatusOS | null = null;

    if (over.data.current?.type === 'column') {
      targetStatus = over.data.current.status as StatusOS;
    } else if (over.data.current?.type === 'card') {
      // Caiu sobre outro card — pegar o status desse card
      const overOs = items.find((item) => item.id === over.id);
      if (overOs) {
        targetStatus = overOs.status as StatusOS;
      }
    }

    if (!targetStatus) return;

    // Calcular nova ordem
    const targetItems = columnItems[targetStatus] || [];
    const overIndex = targetItems.findIndex((item) => item.id === over.id);
    const newOrder = overIndex >= 0 ? overIndex : targetItems.length;

    // Atualizar no banco via server action
    await onStatusChange(osId, targetStatus, newOrder);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-3 overflow-x-auto pb-2 flex-1 h-full items-stretch min-h-0">
        {KANBAN_COLUMNS.map((status) => (
          <OSKanbanColumn
            key={status}
            status={status}
            items={columnItems[status] || []}
            onView={onView}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>

      {/* Drag Overlay — card "fantasma" flutuando durante o drag */}
      <DragOverlay>
        {activeCard ? (
          <div className="rotate-2 opacity-90">
            <OSKanbanCard os={activeCard} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

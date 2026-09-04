'use client';

import * as React from 'react';
import { Clock, CalendarDays, MapPin, User, Plus, Check } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { getTipoConfig } from '@/components/agenda/tipo-config';
import type { AgendaEventoRow } from '@/components/agenda/types';

export interface AgendaHojePanelProps {
  eventos: AgendaEventoRow[];
  isLoading?: boolean;
  onNovoEvento: () => void;
  onSelectEvento: (evento: AgendaEventoRow) => void;
}

function formatHora(date: Date | string): string {
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function AgendaHojePanel({
  eventos,
  isLoading = false,
  onNovoEvento,
  onSelectEvento,
}: AgendaHojePanelProps) {
  const hoje = new Date();

  const ordenados = React.useMemo(
    () =>
      [...eventos].sort(
        (a, b) => new Date(a.dataInicio).getTime() - new Date(b.dataInicio).getTime(),
      ),
    [eventos],
  );

  return (
    <div className="flex flex-col rounded-5 border border-border/80 bg-surface p-4 sm:p-5 shadow-1">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-fg-muted" />
          <h3 className="font-display text-tgph-4 font-bold text-fg-primary">Agenda de Hoje</h3>
        </div>
        <span className="rounded-full bg-sky-500/10 px-2.5 py-0.5 text-[8.5pt] font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
          {hoje.toLocaleDateString('pt-BR')}
        </span>
      </div>

      {/* Conteúdo */}
      <div className="flex-1 min-h-[240px]">
        {isLoading ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="h-14 animate-pulse rounded-3 bg-brand-200/60" />
            ))}
          </div>
        ) : ordenados.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 py-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-4 bg-brand-100">
              <CalendarDays size={22} className="text-fg-muted" />
            </div>
            <p className="text-tgph-2 text-fg-muted">Nenhum compromisso hoje</p>
            <button
              type="button"
              onClick={onNovoEvento}
              className="text-[9pt] font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50 rounded-2 px-1"
            >
              + Adicionar compromisso
            </button>
          </div>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {ordenados.map((ev) => {
              const config = getTipoConfig(ev.tipo);
              const Icon = config.icon;

              return (
                <li key={ev.id}>
                  <button
                    type="button"
                    onClick={() => onSelectEvento(ev)}
                    className="flex w-full items-start gap-2.5 rounded-3 border border-transparent p-2 text-left transition-colors hover:border-border hover:bg-brand-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50"
                  >
                    <div
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-3',
                        config.bgColor,
                      )}
                    >
                      <Icon size={15} className={config.color} strokeWidth={1.75} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2">
                        <span className="text-[9pt] font-bold text-fg-secondary tabular-nums shrink-0">
                          {formatHora(ev.dataInicio)}
                        </span>
                        <span
                          className={cn(
                            'truncate text-tgph-2 font-semibold text-fg-primary',
                            ev.concluido && 'line-through text-fg-muted',
                          )}
                        >
                          {ev.titulo}
                        </span>
                        {ev.concluido && (
                          <Check size={12} className="shrink-0 text-emerald-500" />
                        )}
                      </div>

                      {(ev.local || ev.pessoa) && (
                        <div className="mt-0.5 flex items-center gap-2.5 text-[8.5pt] text-fg-muted">
                          {ev.local && (
                            <span className="flex min-w-0 items-center gap-1">
                              <MapPin size={10} className="shrink-0" />
                              <span className="truncate">{ev.local}</span>
                            </span>
                          )}
                          {ev.pessoa && (
                            <span className="flex min-w-0 items-center gap-1">
                              <User size={10} className="shrink-0" />
                              <span className="truncate">{ev.pessoa}</span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Rodapé — some no estado vazio, que já traz o próprio atalho */}
      {!isLoading && ordenados.length > 0 && (
        <button
          type="button"
          onClick={onNovoEvento}
          className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-3 border border-border bg-surface px-3 py-1.5 text-[9pt] font-semibold text-fg-secondary transition-colors hover:bg-brand-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50"
        >
          <Plus size={13} />
          <span>Adicionar compromisso</span>
        </button>
      )}
    </div>
  );
}

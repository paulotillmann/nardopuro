'use client';

import * as React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { getTipoConfig } from '@/components/agenda/tipo-config';
import type { AgendaEventoRow } from '@/components/agenda/types';

const WEEKDAYS = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

/** Quantos eventos cabem na célula antes de virar "+N mais". */
const MAX_EVENTOS_VISIVEIS = 2;

export interface AgendaCalendarProps {
  eventos: AgendaEventoRow[];
  /** Mês exibido, sempre no dia 1. */
  mesAtual: Date;
  onChangeMes: (novoMes: Date) => void;
  /** Dia filtrado na grade, ou null quando o filtro está limpo. */
  diaSelecionado: Date | null;
  onSelectDia: (dia: Date | null) => void;
  isLoading?: boolean;
}

/** Chave local `YYYY-MM-DD` — evita o deslocamento de fuso do `toISOString()`. */
export function toDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatHora(date: Date | string): string {
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function AgendaCalendar({
  eventos,
  mesAtual,
  onChangeMes,
  diaSelecionado,
  onSelectDia,
  isLoading = false,
}: AgendaCalendarProps) {
  const hojeKey = toDayKey(new Date());
  const selecionadoKey = diaSelecionado ? toDayKey(diaSelecionado) : null;

  // Agrupa por dia uma única vez; cada célula é uma leitura no mapa.
  const eventosPorDia = React.useMemo(() => {
    const mapa = new Map<string, AgendaEventoRow[]>();
    for (const ev of eventos) {
      const key = toDayKey(new Date(ev.dataInicio));
      const lista = mapa.get(key);
      if (lista) lista.push(ev);
      else mapa.set(key, [ev]);
    }
    for (const lista of mapa.values()) {
      lista.sort(
        (a, b) => new Date(a.dataInicio).getTime() - new Date(b.dataInicio).getTime(),
      );
    }
    return mapa;
  }, [eventos]);

  // Grade completa: começa no domingo da semana do dia 1 e fecha semanas inteiras.
  const dias = React.useMemo(() => {
    const ano = mesAtual.getFullYear();
    const mes = mesAtual.getMonth();
    const primeiroDia = new Date(ano, mes, 1);
    const inicioGrade = new Date(ano, mes, 1 - primeiroDia.getDay());

    const ultimoDia = new Date(ano, mes + 1, 0);
    const totalCelulas = Math.ceil((primeiroDia.getDay() + ultimoDia.getDate()) / 7) * 7;

    return Array.from({ length: totalCelulas }, (_, i) => {
      const d = new Date(inicioGrade);
      d.setDate(inicioGrade.getDate() + i);
      return d;
    });
  }, [mesAtual]);

  const handleNavegar = (delta: number) => {
    onChangeMes(new Date(mesAtual.getFullYear(), mesAtual.getMonth() + delta, 1));
  };

  const handleClickDia = (dia: Date) => {
    // Clicar no dia já filtrado limpa o filtro.
    if (selecionadoKey === toDayKey(dia)) onSelectDia(null);
    else onSelectDia(dia);
  };

  return (
    <div className="rounded-5 border border-border/80 bg-surface p-4 sm:p-5 shadow-1">
      {/* Navegação de mês */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <button
          type="button"
          onClick={() => handleNavegar(-1)}
          aria-label="Mês anterior"
          className="flex h-8 w-8 items-center justify-center rounded-3 text-fg-muted hover:bg-brand-100 hover:text-fg-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50"
        >
          <ChevronLeft size={16} />
        </button>

        <h3 className="font-display text-tgph-4 font-bold text-fg-primary">
          {MONTH_NAMES[mesAtual.getMonth()]} {mesAtual.getFullYear()}
        </h3>

        <button
          type="button"
          onClick={() => handleNavegar(1)}
          aria-label="Próximo mês"
          className="flex h-8 w-8 items-center justify-center rounded-3 text-fg-muted hover:bg-brand-100 hover:text-fg-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Cabeçalho dos dias da semana */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAYS.map((dia) => (
          <div
            key={dia}
            className="py-1 text-center text-[8pt] font-bold uppercase tracking-wider text-fg-muted"
          >
            {dia}
          </div>
        ))}
      </div>

      {/* Grade de dias */}
      <div className="grid grid-cols-7 gap-1">
        {dias.map((dia) => {
          const key = toDayKey(dia);
          const doMes = dia.getMonth() === mesAtual.getMonth();
          const isHoje = key === hojeKey;
          const isSelecionado = key === selecionadoKey;
          const doDia = eventosPorDia.get(key) ?? [];
          const visiveis = doDia.slice(0, MAX_EVENTOS_VISIVEIS);
          const restantes = doDia.length - visiveis.length;

          return (
            <button
              key={key}
              type="button"
              onClick={() => handleClickDia(dia)}
              aria-pressed={isSelecionado}
              aria-label={`${dia.getDate()} de ${MONTH_NAMES[dia.getMonth()]} — ${doDia.length} compromisso(s)`}
              className={cn(
                'flex min-h-[74px] flex-col rounded-3 border p-1.5 text-left transition-colors cursor-pointer',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50',
                doMes ? 'bg-surface' : 'bg-brand-50/50',
                isSelecionado
                  ? 'border-sky-500 bg-sky-500/5 ring-1 ring-sky-500/30'
                  : isHoje
                    ? 'border-sky-500/40 hover:border-sky-500/70'
                    : 'border-transparent hover:border-border hover:bg-brand-50',
              )}
            >
              {/* Número do dia */}
              <div className="flex justify-end">
                <span
                  className={cn(
                    'flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[9pt] font-bold tabular-nums',
                    isHoje
                      ? 'bg-sky-500 text-white'
                      : doMes
                        ? 'text-fg-primary'
                        : 'text-fg-muted/50',
                  )}
                >
                  {dia.getDate()}
                </span>
              </div>

              {/* Eventos do dia */}
              <div className="mt-0.5 flex flex-col gap-0.5 overflow-hidden">
                {isLoading && doMes ? (
                  <div className="h-2.5 w-full animate-pulse rounded bg-brand-200/60" />
                ) : (
                  <>
                    {visiveis.map((ev) => {
                      const config = getTipoConfig(ev.tipo);
                      return (
                        <div
                          key={ev.id}
                          title={`${formatHora(ev.dataInicio)} — ${ev.titulo}`}
                          className="flex items-center gap-1 overflow-hidden"
                        >
                          <span
                            className={cn('h-1.5 w-1.5 shrink-0 rounded-full', config.dotColor)}
                          />
                          <span className="truncate text-[8pt] font-medium text-fg-secondary tabular-nums">
                            {formatHora(ev.dataInicio)}
                          </span>
                          <span className="truncate text-[8pt] text-fg-muted">
                            {config.label}
                          </span>
                        </div>
                      );
                    })}

                    {restantes > 0 && (
                      <span className="text-[8pt] font-semibold text-sky-600 dark:text-sky-400">
                        +{restantes} mais
                      </span>
                    )}
                  </>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

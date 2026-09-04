'use client';

import * as React from 'react';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  Bell,
  BellRing,
  CalendarDays,
  RefreshCw,
  Download,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { getTipoConfig, TIPOS_AGENDA, TIPO_CONFIG } from '@/components/agenda/tipo-config';
import type { AgendaEventoRow, AgendaQuickFilter } from '@/components/agenda/types';

const PAGE_SIZE = 10;

type SortKey = 'dataInicio' | 'titulo';
type SortDir = 'asc' | 'desc';

export interface AgendaTableProps {
  eventos: AgendaEventoRow[];
  isLoading: boolean;
  isRefreshing: boolean;
  quickFilter: AgendaQuickFilter;
  onChangeQuickFilter: (filtro: AgendaQuickFilter) => void;
  periodoInicio: string;
  periodoFim: string;
  onChangePeriodo: (inicio: string, fim: string) => void;
  onRefresh: () => void;
  onNovoEvento: () => void;
  onEditEvento: (evento: AgendaEventoRow) => void;
  onDeleteEvento: (evento: AgendaEventoRow) => void;
  onDeleteSelecionados: (ids: string[]) => void;
  onToggleConcluido: (evento: AgendaEventoRow) => void;
}

function formatData(value: Date | string): string {
  const d = value instanceof Date ? value : new Date(value);
  return d.toLocaleDateString('pt-BR');
}

function formatHora(value: Date | string): string {
  const d = value instanceof Date ? value : new Date(value);
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function formatDataHora(value: Date | string | null): string {
  if (!value) return '—';
  const d = value instanceof Date ? value : new Date(value);
  return `${d.toLocaleDateString('pt-BR')} ${formatHora(d)}`;
}

export function AgendaTable({
  eventos,
  isLoading,
  isRefreshing,
  quickFilter,
  onChangeQuickFilter,
  periodoInicio,
  periodoFim,
  onChangePeriodo,
  onRefresh,
  onNovoEvento,
  onEditEvento,
  onDeleteEvento,
  onDeleteSelecionados,
  onToggleConcluido,
}: AgendaTableProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [tipoFilter, setTipoFilter] = React.useState<string>('todos');
  const [sortKey, setSortKey] = React.useState<SortKey>('dataInicio');
  const [sortDir, setSortDir] = React.useState<SortDir>('asc');
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = React.useState(1);

  const filteredEventos = React.useMemo(() => {
    const termo = searchTerm.toLowerCase().trim();

    const lista = eventos.filter((ev) => {
      const matchBusca =
        !termo ||
        ev.titulo.toLowerCase().includes(termo) ||
        (ev.local?.toLowerCase().includes(termo) ?? false) ||
        (ev.pessoa?.toLowerCase().includes(termo) ?? false) ||
        (ev.detalhes?.toLowerCase().includes(termo) ?? false);

      const matchTipo = tipoFilter === 'todos' || ev.tipo === tipoFilter;

      return matchBusca && matchTipo;
    });

    const fator = sortDir === 'asc' ? 1 : -1;
    return lista.sort((a, b) => {
      if (sortKey === 'titulo') return a.titulo.localeCompare(b.titulo, 'pt-BR') * fator;
      return (
        (new Date(a.dataInicio).getTime() - new Date(b.dataInicio).getTime()) * fator
      );
    });
  }, [eventos, searchTerm, tipoFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredEventos.length / PAGE_SIZE));

  // Qualquer mudança no recorte volta para a primeira página.
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, tipoFilter, eventos, sortKey, sortDir]);

  React.useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const paginados = React.useMemo(() => {
    const inicio = (currentPage - 1) * PAGE_SIZE;
    return filteredEventos.slice(inicio, inicio + PAGE_SIZE);
  }, [filteredEventos, currentPage]);

  // A seleção acompanha o que está em tela; itens que saíram do filtro somem dela.
  React.useEffect(() => {
    setSelectedIds((atual) => {
      if (atual.size === 0) return atual;
      const visiveis = new Set(filteredEventos.map((ev) => ev.id));
      const proximo = new Set([...atual].filter((id) => visiveis.has(id)));
      return proximo.size === atual.size ? atual : proximo;
    });
  }, [filteredEventos]);

  const todosDaPaginaSelecionados =
    paginados.length > 0 && paginados.every((ev) => selectedIds.has(ev.id));

  const handleToggleTodos = () => {
    setSelectedIds((atual) => {
      const proximo = new Set(atual);
      if (todosDaPaginaSelecionados) paginados.forEach((ev) => proximo.delete(ev.id));
      else paginados.forEach((ev) => proximo.add(ev.id));
      return proximo;
    });
  };

  const handleToggleUm = (id: string) => {
    setSelectedIds((atual) => {
      const proximo = new Set(atual);
      if (proximo.has(id)) proximo.delete(id);
      else proximo.add(id);
      return proximo;
    });
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const handleExportCSV = () => {
    if (filteredEventos.length === 0) return;

    const cabecalho = ['Data', 'Hora_Inicio', 'Hora_Fim', 'Titulo', 'Tipo', 'Local', 'Pessoa', 'Lembrete_Enviado_Em', 'Concluido'];
    const linhas = filteredEventos.map((ev) => [
      formatData(ev.dataInicio),
      formatHora(ev.dataInicio),
      formatHora(ev.dataFim),
      `"${ev.titulo.replace(/"/g, '""')}"`,
      getTipoConfig(ev.tipo).label,
      `"${(ev.local ?? '').replace(/"/g, '""')}"`,
      `"${(ev.pessoa ?? '').replace(/"/g, '""')}"`,
      ev.lembreteEnviadoEm ? formatDataHora(ev.lembreteEnviadoEm) : '',
      ev.concluido ? 'Sim' : 'Nao',
    ]);

    const csv = [cabecalho.join(';'), ...linhas.map((l) => l.join(';'))].join('\n');
    const blob = new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `agenda-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const SortIcon = ({ ativo }: { ativo: boolean }) => {
    if (!ativo) return <ChevronsUpDown size={11} className="opacity-40" />;
    return sortDir === 'asc' ? <ChevronUp size={11} /> : <ChevronDown size={11} />;
  };

  return (
    <div className="flex flex-col gap-3.5 rounded-5 border border-border/80 bg-surface p-4 sm:p-5 shadow-1">
      {/* Barra de filtros */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px]">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
            <input
              type="text"
              placeholder="Buscar compromisso..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-8.5 w-full rounded-3 border border-border bg-surface pl-8 pr-3 text-[9pt] text-fg-primary placeholder:text-fg-muted focus:border-accent-9 focus:ring-1 focus:ring-accent-9"
            />
          </div>

          {/* Presets rápidos */}
          <div className="flex items-center rounded-3 border border-border bg-surface p-0.5">
            {(['hoje', 'amanha', 'todos'] as AgendaQuickFilter[]).map((filtro) => (
              <button
                key={filtro}
                type="button"
                onClick={() => onChangeQuickFilter(filtro)}
                className={cn(
                  'rounded-2 px-2.5 py-1 text-[9pt] font-semibold transition-colors cursor-pointer',
                  quickFilter === filtro
                    ? 'bg-accent-9/10 text-accent-9'
                    : 'text-fg-muted hover:text-fg-primary',
                )}
              >
                {filtro === 'hoje' ? 'Hoje' : filtro === 'amanha' ? 'Amanhã' : 'Todos'}
              </button>
            ))}
          </div>

          <select
            value={tipoFilter}
            onChange={(e) => setTipoFilter(e.target.value)}
            className="h-8.5 rounded-3 border border-border bg-surface px-2.5 text-[9pt] text-fg-primary focus:border-accent-9"
          >
            <option value="todos">Todos os tipos</option>
            {TIPOS_AGENDA.map((tipo) => (
              <option key={tipo} value={tipo}>
                {TIPO_CONFIG[tipo].label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-[8.5pt] font-bold uppercase tracking-wider text-fg-muted">
            Período:
            <input
              type="date"
              value={periodoInicio}
              onChange={(e) => onChangePeriodo(e.target.value, periodoFim)}
              className="h-8.5 rounded-3 border border-border bg-surface px-2 text-[9pt] font-normal normal-case tracking-normal text-fg-primary focus:border-accent-9"
            />
          </label>
          <span className="text-[9pt] text-fg-muted">até</span>
          <input
            type="date"
            value={periodoFim}
            onChange={(e) => onChangePeriodo(periodoInicio, e.target.value)}
            aria-label="Fim do período"
            className="h-8.5 rounded-3 border border-border bg-surface px-2 text-[9pt] text-fg-primary focus:border-accent-9"
          />

          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading || isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-3 border border-border bg-surface px-3 py-1.5 text-[9pt] font-semibold text-fg-secondary hover:bg-brand-100 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw size={12} className={cn(isRefreshing && 'animate-spin text-accent-9')} />
            <span>{isRefreshing ? 'Atualizando...' : 'Atualizar'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filteredEventos.length === 0}
            className="inline-flex items-center gap-1.5 rounded-3 border border-border bg-surface px-3 py-1.5 text-[9pt] font-semibold text-fg-secondary hover:bg-brand-100 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Download size={13} />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* Ações em lote */}
      {selectedIds.size > 0 && (
        <div className="flex items-center justify-between gap-3 rounded-3 border border-sky-500/30 bg-sky-500/5 px-3 py-2">
          <span className="text-[9pt] font-semibold text-fg-secondary">
            {selectedIds.size} compromisso(s) selecionado(s)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="rounded-2 px-2.5 py-1 text-[9pt] font-semibold text-fg-muted hover:text-fg-primary transition-colors cursor-pointer"
            >
              Limpar seleção
            </button>
            <button
              type="button"
              onClick={() => onDeleteSelecionados([...selectedIds])}
              className="inline-flex items-center gap-1.5 rounded-2 bg-rose-500/10 px-2.5 py-1 text-[9pt] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition-colors cursor-pointer"
            >
              <Trash2 size={12} />
              Excluir selecionados
            </button>
          </div>
        </div>
      )}

      {/* Grade */}
      <div className="overflow-x-auto rounded-4 border border-border bg-surface">
        <table className="w-full text-left text-[9pt]">
          <thead>
            <tr className="border-b border-border/70 bg-surface-subtle">
              <th className="w-10 py-2.5 px-3">
                <input
                  type="checkbox"
                  checked={todosDaPaginaSelecionados}
                  onChange={handleToggleTodos}
                  disabled={paginados.length === 0}
                  aria-label="Selecionar todos da página"
                  className="h-3.5 w-3.5 cursor-pointer accent-accent-9 disabled:cursor-not-allowed"
                />
              </th>
              <th className="py-2.5 px-3">
                <button
                  type="button"
                  onClick={() => handleSort('dataInicio')}
                  className="inline-flex items-center gap-1 text-[9pt] font-bold uppercase tracking-wider text-fg-muted hover:text-fg-primary transition-colors cursor-pointer"
                >
                  Data / Hora <SortIcon ativo={sortKey === 'dataInicio'} />
                </button>
              </th>
              <th className="py-2.5 px-3">
                <button
                  type="button"
                  onClick={() => handleSort('titulo')}
                  className="inline-flex items-center gap-1 text-[9pt] font-bold uppercase tracking-wider text-fg-muted hover:text-fg-primary transition-colors cursor-pointer"
                >
                  Título <SortIcon ativo={sortKey === 'titulo'} />
                </button>
              </th>
              <th className="py-2.5 px-3 text-[9pt] font-bold uppercase tracking-wider text-fg-muted">
                Tipo
              </th>
              <th className="py-2.5 px-3 text-[9pt] font-bold uppercase tracking-wider text-fg-muted">
                Local / Pessoa
              </th>
              <th className="py-2.5 px-3 text-[9pt] font-bold uppercase tracking-wider text-fg-muted">
                Lembrete
              </th>
              <th className="py-2.5 px-3 text-right text-[9pt] font-bold uppercase tracking-wider text-fg-muted">
                Ações
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border/40">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-3 px-3"><div className="h-3.5 w-3.5 rounded bg-brand-200/60" /></td>
                  <td className="py-3 px-3"><div className="h-3.5 w-20 rounded bg-brand-200/60" /></td>
                  <td className="py-3 px-3"><div className="h-3.5 w-52 rounded bg-brand-200/60" /></td>
                  <td className="py-3 px-3"><div className="h-4 w-20 rounded-full bg-brand-200/60" /></td>
                  <td className="py-3 px-3"><div className="h-3.5 w-32 rounded bg-brand-200/60" /></td>
                  <td className="py-3 px-3"><div className="h-3.5 w-16 rounded bg-brand-200/60" /></td>
                  <td className="py-3 px-3"><div className="ml-auto h-4 w-14 rounded bg-brand-200/60" /></td>
                </tr>
              ))
            ) : paginados.length > 0 ? (
              paginados.map((ev) => {
                const config = getTipoConfig(ev.tipo);
                const selecionado = selectedIds.has(ev.id);

                return (
                  <tr
                    key={ev.id}
                    className={cn(
                      'transition-colors hover:bg-brand-50/80',
                      selecionado && 'bg-sky-500/5',
                    )}
                  >
                    <td className="py-2.5 px-3">
                      <input
                        type="checkbox"
                        checked={selecionado}
                        onChange={() => handleToggleUm(ev.id)}
                        aria-label={`Selecionar ${ev.titulo}`}
                        className="h-3.5 w-3.5 cursor-pointer accent-accent-9"
                      />
                    </td>

                    {/* Data / Hora */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="block font-bold text-fg-primary tabular-nums">
                        {formatData(ev.dataInicio)}
                      </span>
                      <span className="block font-mono text-[8pt] text-fg-muted tabular-nums">
                        {formatHora(ev.dataInicio)}
                      </span>
                    </td>

                    {/* Título */}
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => onToggleConcluido(ev)}
                        title={ev.concluido ? 'Marcar como pendente' : 'Marcar como concluído'}
                        className={cn(
                          'text-left font-semibold transition-colors cursor-pointer hover:text-accent-9',
                          ev.concluido ? 'text-fg-muted line-through' : 'text-fg-primary',
                        )}
                      >
                        {ev.titulo}
                      </button>
                      {ev.detalhes && (
                        <span className="block truncate max-w-xs text-[8pt] text-fg-muted">
                          {ev.detalhes}
                        </span>
                      )}
                    </td>

                    {/* Tipo */}
                    <td className="py-2.5 px-3">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[8.5pt] font-semibold',
                          config.bgColor,
                          config.color,
                        )}
                      >
                        <span className={cn('h-1.5 w-1.5 rounded-full', config.dotColor)} />
                        {config.label}
                      </span>
                    </td>

                    {/* Local / Pessoa */}
                    <td className="py-2.5 px-3 max-w-[220px]">
                      {ev.local || ev.pessoa ? (
                        <>
                          {ev.local && (
                            <span className="block truncate text-fg-secondary" title={ev.local}>
                              {ev.local}
                            </span>
                          )}
                          {ev.pessoa && (
                            <span className="block truncate text-[8pt] text-fg-muted" title={ev.pessoa}>
                              {ev.pessoa}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-fg-muted">—</span>
                      )}
                    </td>

                    {/* Lembrete — a antecedência é fixa em 30 min, então a coluna
                        mostra o estado do envio, não um horário escolhido. */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {ev.lembreteEnviadoEm ? (
                        <span
                          className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 tabular-nums"
                          title={`Lembrete enviado em ${formatDataHora(ev.lembreteEnviadoEm)}`}
                        >
                          <BellRing size={11} />
                          Enviado
                        </span>
                      ) : new Date(ev.dataInicio) > new Date() ? (
                        <span className="inline-flex items-center gap-1.5 text-fg-muted">
                          <Bell size={11} className="text-amber-500" />
                          30 min antes
                        </span>
                      ) : (
                        <span className="text-fg-muted">—</span>
                      )}
                    </td>

                    {/* Ações */}
                    <td className="py-2.5 px-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onEditEvento(ev)}
                          title="Editar"
                          className="rounded-2 p-1.5 text-fg-muted transition-colors hover:bg-brand-100 hover:text-fg-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteEvento(ev)}
                          title="Excluir"
                          className="rounded-2 p-1.5 text-fg-muted transition-colors hover:bg-rose-500/10 hover:text-rose-600 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="py-12">
                  <div className="flex flex-col items-center justify-center gap-2 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-4 bg-brand-100">
                      <CalendarDays size={22} className="text-fg-muted" />
                    </div>
                    <p className="text-tgph-2 text-fg-muted">
                      Nenhum compromisso encontrado neste recorte
                    </p>
                    <button
                      type="button"
                      onClick={onNovoEvento}
                      className="inline-flex items-center gap-1.5 rounded-3 border border-border bg-surface px-3 py-1.5 text-[9pt] font-semibold text-fg-secondary transition-colors hover:bg-brand-100 cursor-pointer"
                    >
                      <Plus size={13} />
                      Novo compromisso
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Paginação */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[9pt] text-fg-muted">
          Página {currentPage} de {totalPages} · {filteredEventos.length} compromisso(s)
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="rounded-3 border border-border bg-surface px-3 py-1 text-[9pt] font-semibold text-fg-secondary transition-colors hover:bg-brand-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Anterior
          </button>
          <span className="flex h-7 min-w-7 items-center justify-center rounded-3 bg-accent-9/10 px-2 text-[9pt] font-bold text-accent-9 tabular-nums">
            {currentPage}
          </span>
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="rounded-3 border border-border bg-surface px-3 py-1 text-[9pt] font-semibold text-fg-secondary transition-colors hover:bg-brand-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Próximo
          </button>
        </div>
      </div>
    </div>
  );
}

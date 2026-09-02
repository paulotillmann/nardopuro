'use client';

import * as React from 'react';
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { OSRow, StatusOS, PrioridadeOS, TipoServico } from './types';
import {
  STATUS_CONFIG,
  PRIORIDADE_CONFIG,
  TIPO_SERVICO_LABELS,
} from './types';

interface OSGridTableProps {
  data: OSRow[];
  isLoading?: boolean;
  onView?: (os: OSRow) => void;
  onEdit?: (os: OSRow) => void;
  onDelete?: (os: OSRow) => void;
}

type SortKey = 'numero' | 'titulo' | 'status' | 'prioridade' | 'dataAbertura';
type SortDir = 'asc' | 'desc';

const PAGE_SIZE = 20;

export function OSGridTable({
  data,
  isLoading,
  onView,
  onEdit,
  onDelete,
}: OSGridTableProps) {
  const [search, setSearch] = React.useState('');
  const [sortKey, setSortKey] = React.useState<SortKey>('numero');
  const [sortDir, setSortDir] = React.useState<SortDir>('desc');
  const [page, setPage] = React.useState(0);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(0);
  };

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <ArrowUpDown size={11} className="opacity-40" />;
    return sortDir === 'asc'
      ? <ArrowUp size={11} className="text-accent-9" />
      : <ArrowDown size={11} className="text-accent-9" />;
  };

  // Filter
  const filtered = React.useMemo(() => {
    if (!search.trim()) return data;
    const term = search.toLowerCase();
    return data.filter(
      (os) =>
        String(os.numero).includes(term) ||
        os.titulo.toLowerCase().includes(term) ||
        (os.clienteNome && os.clienteNome.toLowerCase().includes(term)) ||
        (os.tecnicoNome && os.tecnicoNome.toLowerCase().includes(term)),
    );
  }, [data, search]);

  // Sort
  const sorted = React.useMemo(() => {
    const arr = [...filtered];
    arr.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case 'numero':
          cmp = (a.numero ?? 0) - (b.numero ?? 0);
          break;
        case 'titulo':
          cmp = a.titulo.localeCompare(b.titulo);
          break;
        case 'status':
          cmp = (a.status ?? '').localeCompare(b.status ?? '');
          break;
        case 'prioridade': {
          const order = { URGENTE: 0, ALTA: 1, MEDIA: 2, BAIXA: 3 };
          cmp =
            (order[a.prioridade as keyof typeof order] ?? 4) -
            (order[b.prioridade as keyof typeof order] ?? 4);
          break;
        }
        case 'dataAbertura':
          cmp = new Date(a.dataAbertura).getTime() - new Date(b.dataAbertura).getTime();
          break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return arr;
  }, [filtered, sortKey, sortDir]);

  // Paginate
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const pageData = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <div className="space-y-3">
      {/* Search */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted/60" />
        <input
          type="text"
          placeholder="Buscar OS por número, título, cliente ou técnico..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          className="w-full h-9 rounded-3 border border-border bg-surface pl-9 pr-3 text-xs text-fg-primary placeholder:text-fg-muted/60 outline-none focus:ring-2 focus:ring-accent-9/20 focus:border-accent-9/40 transition-all"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-3 border border-border/70">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border/60 bg-brand-50/50">
              <th
                className="px-3 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider text-fg-muted w-[70px] cursor-pointer"
                onClick={() => toggleSort('numero')}
              >
                <span className="flex items-center gap-1">
                  Nº <SortIcon col="numero" />
                </span>
              </th>
              <th
                className="px-3 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider text-fg-muted cursor-pointer"
                onClick={() => toggleSort('titulo')}
              >
                <span className="flex items-center gap-1">
                  Título <SortIcon col="titulo" />
                </span>
              </th>
              <th
                className="px-3 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider text-fg-muted w-[150px] cursor-pointer"
                onClick={() => toggleSort('status')}
              >
                <span className="flex items-center gap-1">
                  Status <SortIcon col="status" />
                </span>
              </th>
              <th
                className="px-3 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider text-fg-muted w-[100px] cursor-pointer"
                onClick={() => toggleSort('prioridade')}
              >
                <span className="flex items-center gap-1">
                  Prioridade <SortIcon col="prioridade" />
                </span>
              </th>
              <th className="px-3 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider text-fg-muted w-[150px]">
                Tipo
              </th>
              <th className="px-3 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider text-fg-muted w-[180px]">
                Cliente
              </th>
              <th className="px-3 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider text-fg-muted w-[140px]">
                Técnico
              </th>
              <th
                className="px-3 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider text-fg-muted w-[130px] cursor-pointer"
                onClick={() => toggleSort('dataAbertura')}
              >
                <span className="flex items-center gap-1">
                  Abertura <SortIcon col="dataAbertura" />
                </span>
              </th>
              <th className="px-3 py-2.5 text-center text-[11px] font-bold uppercase tracking-wider text-fg-muted w-[90px]">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={9} className="px-3 py-12 text-center text-fg-muted">
                  Carregando ordens de serviço...
                </td>
              </tr>
            ) : pageData.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-3 py-12 text-center text-fg-muted">
                  Nenhuma ordem de serviço encontrada.
                </td>
              </tr>
            ) : (
              pageData.map((os) => {
                const status = os.status as StatusOS;
                const statusConfig = STATUS_CONFIG[status];
                const prio = os.prioridade as PrioridadeOS;
                const prioConfig = PRIORIDADE_CONFIG[prio];
                return (
                  <tr
                    key={os.id}
                    className="border-b border-border/40 hover:bg-brand-50/30 transition-colors"
                  >
                    <td className="px-3 py-2.5">
                      <span className="font-bold text-fg-primary">#{os.numero}</span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="font-medium text-fg-primary line-clamp-1">{os.titulo}</span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold',
                          statusConfig.badgeBg,
                          statusConfig.badgeText,
                        )}
                      >
                        <span
                          className={cn(
                            'h-1.5 w-1.5 rounded-full',
                            status === 'ABERTO' && 'bg-sky-500',
                            status === 'EM_ANDAMENTO' && 'bg-orange-500',
                            status === 'AGUARDANDO_CLIENTE' && 'bg-amber-500',
                            status === 'CONCLUIDO' && 'bg-emerald-500',
                            status === 'FECHADO' && 'bg-slate-400',
                            status === 'CANCELADO' && 'bg-rose-500',
                          )}
                        />
                        {statusConfig.label}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={cn('flex items-center gap-1 text-[11px] font-semibold', prioConfig.color)}>
                        <span className={cn('h-1.5 w-1.5 rounded-full', prioConfig.dotColor)} />
                        {prioConfig.label}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="text-[11px] text-fg-muted">
                        {TIPO_SERVICO_LABELS[os.tipoServico as TipoServico]}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="text-xs text-fg-secondary truncate">
                        {os.clienteNome || '—'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="text-xs text-fg-secondary truncate">
                        {os.tecnicoNome || '—'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="text-[11px] text-fg-muted">
                        {formatDistanceToNow(new Date(os.dataAbertura), {
                          addSuffix: true,
                          locale: ptBR,
                        })}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center justify-center gap-1">
                        {onView && (
                          <button
                            type="button"
                            onClick={() => onView(os)}
                            className="p-1 rounded-2 hover:bg-brand-100 text-fg-muted hover:text-fg-primary transition-colors cursor-pointer"
                            title="Visualizar"
                          >
                            <Eye size={14} />
                          </button>
                        )}
                        {onEdit && (
                          <button
                            type="button"
                            onClick={() => onEdit(os)}
                            className="p-1 rounded-2 hover:bg-brand-100 text-fg-muted hover:text-fg-primary transition-colors cursor-pointer"
                            title="Editar"
                          >
                            <Pencil size={14} />
                          </button>
                        )}
                        {onDelete && (
                          <button
                            type="button"
                            onClick={() => onDelete(os)}
                            className="p-1 rounded-2 hover:bg-rose-500/10 text-fg-muted hover:text-rose-600 transition-colors cursor-pointer"
                            title="Excluir"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-xs text-fg-muted">
        <span>
          {filtered.length} registro(s)
          {search && ` (filtrado de ${data.length})`}
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="h-7 px-2 text-[11px] cursor-pointer"
          >
            <ChevronLeft size={14} />
          </Button>
          <span className="text-[11px] font-medium">
            {page + 1} de {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="h-7 px-2 text-[11px] cursor-pointer"
          >
            <ChevronRight size={14} />
          </Button>
        </div>
      </div>
    </div>
  );
}

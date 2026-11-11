'use client';

import * as React from 'react';
import {
  FileText,
  Search,
  RefreshCw,
  Edit2,
  CheckCircle2,
  FileCheck,
  Clock,
  XCircle,
  AlertTriangle,
  ShoppingBag,
  Printer,
  ChevronDown,
  Ban,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  UserCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import PremiumRibbon from '@/components/shadcn-space/pagination/pagination-02';
import type { VendaRow, StatusVenda } from '@/components/vendas/types';

export interface VendaTableProps {
  vendas: VendaRow[];
  isLoading: boolean;
  isRefreshing: boolean;
  vencidos: number;
  onRefresh: () => void;
  onEditVenda: (venda: VendaRow) => void;
  onChangeStatus: (venda: VendaRow, status: StatusVenda) => void;
  onPrintPdf: (venda: VendaRow) => void;
  onAlterarVendedor?: (venda: VendaRow) => void;
  canAlterarVendedor?: boolean;
}

type SortField = 'numero' | 'data' | 'cliente' | 'descricao' | 'valorTotal';
type SortDirection = 'asc' | 'desc';

const STATUS_PAGAMENTO_BADGES: Record<string, { label: string; icon: React.ElementType; className: string }> = {
  PAGO: { label: 'Pago', icon: CheckCircle2, className: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' },
  A_RECEBER: { label: 'A Receber', icon: Clock, className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20' },
  PARCIAL: { label: 'Parcial', icon: Clock, className: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20' },
  CANCELADA: { label: 'Cancelada', icon: XCircle, className: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20' },
};

export function VendaTable({
  vendas,
  isLoading,
  isRefreshing,
  vencidos,
  onRefresh,
  onEditVenda,
  onChangeStatus,
  onPrintPdf,
  onAlterarVendedor,
  canAlterarVendedor = true,
}: VendaTableProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [tipoFilter, setTipoFilter] = React.useState<string>('todos');
  const [statusFilter, setStatusFilter] = React.useState<string>('todos');
  const [vendedorFilter, setVendedorFilter] = React.useState<string>('todos');
  const [currentPage, setCurrentPage] = React.useState(1);
  const [sortField, setSortField] = React.useState<SortField | null>('data');
  const [sortDirection, setSortDirection] = React.useState<SortDirection>('desc');
  const [openActionId, setOpenActionId] = React.useState<string | null>(null);
  const [dropdownPos, setDropdownPos] = React.useState<{ top: number; left: number } | null>(null);
  const PAGE_SIZE = 15;

  // Lista única e ordenada de vendedores presentes nas vendas
  const vendedoresDisponiveis = React.useMemo(() => {
    const sellersMap = new Map<string, string>();
    for (const v of vendas) {
      if (v.vendedorNome && v.vendedorNome.trim()) {
        sellersMap.set(v.vendedorNome.trim(), v.vendedorNome.trim());
      }
    }
    return Array.from(sellersMap.values()).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [vendas]);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, tipoFilter, statusFilter, vendedorFilter, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'data' || field === 'numero' || field === 'valorTotal' ? 'desc' : 'asc');
    }
  };

  // Close action menu on outside click (mousedown para não conflitar com o click do botão)
  const dropdownRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenActionId(null);
        setDropdownPos(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filteredVendas = React.useMemo(() => {
    const searchLower = searchTerm.toLowerCase().trim();
    return vendas.filter((v) => {
      const matchesSearch =
        !searchLower ||
        (v.clienteNome && v.clienteNome.toLowerCase().includes(searchLower)) ||
        (v.vendedorNome && v.vendedorNome.toLowerCase().includes(searchLower)) ||
        (v.produtosDescricao && v.produtosDescricao.toLowerCase().includes(searchLower)) ||
        String(v.numero).includes(searchLower);

      const matchesTipo = tipoFilter === 'todos' || v.tipo === tipoFilter;
      const matchesStatus = statusFilter === 'todos' || v.statusPagamento === statusFilter;
      const matchesVendedor =
        vendedorFilter === 'todos' ||
        (v.vendedorNome && v.vendedorNome.trim().toLowerCase() === vendedorFilter.toLowerCase());

      return matchesSearch && matchesTipo && matchesStatus && matchesVendedor;
    });
  }, [vendas, searchTerm, tipoFilter, statusFilter, vendedorFilter]);

  const sortedVendas = React.useMemo(() => {
    if (!sortField) return filteredVendas;

    return [...filteredVendas].sort((a, b) => {
      let comparison = 0;

      if (sortField === 'data') {
        const dateA = a.dataEmissao ? new Date(a.dataEmissao).getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
        const dateB = b.dataEmissao ? new Date(b.dataEmissao).getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
        comparison = dateA - dateB;
      } else if (sortField === 'cliente') {
        const nomeA = (a.clienteNome || '').trim();
        const nomeB = (b.clienteNome || '').trim();
        comparison = nomeA.localeCompare(nomeB, 'pt-BR', { sensitivity: 'base' });
      } else if (sortField === 'descricao') {
        const descA = (a.produtosDescricao || '').trim();
        const descB = (b.produtosDescricao || '').trim();
        comparison = descA.localeCompare(descB, 'pt-BR', { sensitivity: 'base' });
      } else if (sortField === 'numero') {
        comparison = (a.numero || 0) - (b.numero || 0);
      } else if (sortField === 'valorTotal') {
        const valA = parseFloat(String(a.valorTotal || '0'));
        const valB = parseFloat(String(b.valorTotal || '0'));
        comparison = valA - valB;
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [filteredVendas, sortField, sortDirection]);

  const totalPages = Math.ceil(sortedVendas.length / PAGE_SIZE);
  const paginatedVendas = sortedVendas.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const formatCurrency = (val: string | number | null | undefined) => {
    const num = parseFloat(String(val || '0'));
    return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return '—';
    const d = new Date(date);
    if (isNaN(d.getTime())) return '—';
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const isVencido = (v: VendaRow) => {
    if (!v.dataValidade || v.status === 'FATURADA' || v.status === 'CANCELADA') return false;
    const today = new Date().toISOString().split('T')[0];
    return v.dataValidade < today;
  };

  return (
    <div>
      {/* Alerta de vencidos */}
      {vencidos > 0 && (
        <div className="mb-4 rounded-3 border border-amber-500/30 bg-amber-500/10 p-3 flex items-center gap-2 animate-in slide-in-from-top-2">
          <AlertTriangle size={16} className="text-amber-600 shrink-0" />
          <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
            {vencidos} orçamento(s) com validade expirada. Revise e renove ou cancele-os.
          </span>
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row items-center gap-3 mb-5 flex-wrap">
        <div className="relative w-full sm:w-64">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <Input
            placeholder="Buscar número, cliente, produto..."
            className="pl-9 h-9 text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Tipo filter */}
        <select
          value={tipoFilter}
          onChange={(e) => setTipoFilter(e.target.value)}
          className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-fg-primary focus:ring-2 focus:ring-[#C7A05D]/20 focus:border-[#C7A05D] outline-none cursor-pointer"
        >
          <option value="todos">Todos os Tipos</option>
          <option value="ORCAMENTO">Orçamento</option>
          <option value="PRE_VENDA">Pré-venda</option>
          <option value="VENDA">Venda</option>
        </select>

        {/* Status Pagamento filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-fg-primary focus:ring-2 focus:ring-[#C7A05D]/20 focus:border-[#C7A05D] outline-none cursor-pointer"
        >
          <option value="todos">Status: Todos</option>
          <option value="PAGO">Pago</option>
          <option value="A_RECEBER">A Receber</option>
          <option value="PARCIAL">Parcial</option>
          <option value="CANCELADA">Cancelada</option>
        </select>

        {/* Vendedor filter */}
        <select
          value={vendedorFilter}
          onChange={(e) => setVendedorFilter(e.target.value)}
          className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-fg-primary focus:ring-2 focus:ring-[#C7A05D]/20 focus:border-[#C7A05D] outline-none cursor-pointer"
        >
          <option value="todos">Vendedor: Todos</option>
          {vendedoresDisponiveis.map((nome) => (
            <option key={nome} value={nome}>
              {nome}
            </option>
          ))}
        </select>

        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 text-xs text-fg-secondary ml-auto cursor-pointer"
          onClick={onRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw size={14} className={isRefreshing ? 'animate-spin text-[#C7A05D]' : ''} />
          <span>Atualizar</span>
        </Button>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin h-8 w-8 border-2 border-[#C7A05D] border-t-transparent rounded-full" />
        </div>
      ) : paginatedVendas.length === 0 ? (
        <div className="text-center py-16">
          <ShoppingBag size={40} className="mx-auto text-fg-muted/40 mb-3" />
          <p className="text-base font-semibold text-fg-primary">Nenhuma venda encontrada</p>
          <p className="text-sm text-fg-secondary mt-1">
            {searchTerm || tipoFilter !== 'todos' || statusFilter !== 'todos'
              ? 'Ajuste os filtros para encontrar resultados.'
              : 'Crie a primeira venda ou orçamento clicando no botão acima.'}
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-border/80 bg-surface shadow-xs">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-surface-subtle border-b border-border/80 text-fg-secondary font-bold uppercase tracking-wider text-xs">
                <tr>
                  <th
                    onClick={() => handleSort('numero')}
                    className="px-3 py-2.5 cursor-pointer select-none transition-colors hover:text-fg-primary group"
                    title="Ordenar por Nº"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className={sortField === 'numero' ? 'text-[#C7A05D] font-bold' : ''}>Nº</span>
                      {sortField === 'numero' ? (
                        sortDirection === 'asc' ? <ArrowUp size={13} className="text-[#C7A05D]" /> : <ArrowDown size={13} className="text-[#C7A05D]" />
                      ) : (
                        <ArrowUpDown size={12} className="opacity-0 group-hover:opacity-60 transition-opacity text-fg-muted" />
                      )}
                    </div>
                  </th>

                  <th
                    onClick={() => handleSort('data')}
                    className="px-3 py-2.5 cursor-pointer select-none transition-colors hover:text-fg-primary group"
                    title="Ordenar por Data (Crescente / Decrescente)"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className={sortField === 'data' ? 'text-[#C7A05D] font-bold' : ''}>Data</span>
                      {sortField === 'data' ? (
                        sortDirection === 'asc' ? <ArrowUp size={13} className="text-[#C7A05D]" /> : <ArrowDown size={13} className="text-[#C7A05D]" />
                      ) : (
                        <ArrowUpDown size={12} className="opacity-40 group-hover:opacity-80 transition-opacity text-fg-muted" />
                      )}
                    </div>
                  </th>

                  <th
                    onClick={() => handleSort('cliente')}
                    className="px-3 py-2.5 cursor-pointer select-none transition-colors hover:text-fg-primary group"
                    title="Ordenar por Cliente (A-Z / Z-A)"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className={sortField === 'cliente' ? 'text-[#C7A05D] font-bold' : ''}>Cliente</span>
                      {sortField === 'cliente' ? (
                        sortDirection === 'asc' ? <ArrowUp size={13} className="text-[#C7A05D]" /> : <ArrowDown size={13} className="text-[#C7A05D]" />
                      ) : (
                        <ArrowUpDown size={12} className="opacity-40 group-hover:opacity-80 transition-opacity text-fg-muted" />
                      )}
                    </div>
                  </th>

                  <th
                    onClick={() => handleSort('descricao')}
                    className="px-3 py-2.5 cursor-pointer select-none transition-colors hover:text-fg-primary group"
                    title="Ordenar por Descrição do Produto (A-Z / Z-A)"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className={sortField === 'descricao' ? 'text-[#C7A05D] font-bold' : ''}>Descrição do Produto</span>
                      {sortField === 'descricao' ? (
                        sortDirection === 'asc' ? <ArrowUp size={13} className="text-[#C7A05D]" /> : <ArrowDown size={13} className="text-[#C7A05D]" />
                      ) : (
                        <ArrowUpDown size={12} className="opacity-40 group-hover:opacity-80 transition-opacity text-fg-muted" />
                      )}
                    </div>
                  </th>

                  <th
                    onClick={() => handleSort('valorTotal')}
                    className="px-3 py-2.5 text-right cursor-pointer select-none transition-colors hover:text-fg-primary group"
                    title="Ordenar por Valor Total"
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span className={sortField === 'valorTotal' ? 'text-[#C7A05D] font-bold' : ''}>Valor Total</span>
                      {sortField === 'valorTotal' ? (
                        sortDirection === 'asc' ? <ArrowUp size={13} className="text-[#C7A05D]" /> : <ArrowDown size={13} className="text-[#C7A05D]" />
                      ) : (
                        <ArrowUpDown size={12} className="opacity-0 group-hover:opacity-60 transition-opacity text-fg-muted" />
                      )}
                    </div>
                  </th>

                  <th className="px-3 py-2.5 text-right">Pago / A Pagar</th>
                  <th className="px-3 py-2.5 text-right">Custo / Lucro</th>
                  <th className="px-3 py-2.5 text-center">Status Pagamento</th>
                  <th className="px-3 py-2.5 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40 text-[13px]">
                {paginatedVendas.map((v) => {
                  const statusPagBadge = STATUS_PAGAMENTO_BADGES[v.statusPagamento || 'A_RECEBER'] || STATUS_PAGAMENTO_BADGES.A_RECEBER;
                  const StatusPagIcon = statusPagBadge.icon;
                  const vencido = isVencido(v);

                  const valorPago = v.valorPago ?? 0;
                  const valorAPagar = v.valorAPagar ?? (v.status === 'CANCELADA' ? 0 : parseFloat(String(v.valorTotal || '0')));
                  const custoTotal = v.custoTotal ?? 0;
                  const lucroTotal = v.lucroTotal ?? (parseFloat(String(v.valorTotal || '0')) - custoTotal);

                  return (
                    <tr
                      key={v.id}
                      className={cn(
                        'hover:bg-brand-50/80 transition-colors',
                        vencido && 'bg-amber-500/5',
                      )}
                    >
                      {/* Nº */}
                      <td className="px-3 py-2.5 font-bold font-mono text-fg-primary text-[13px] whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20 shrink-0">
                            <FileText size={13} />
                          </div>
                          <span>#{String(v.numero).padStart(4, '0')}</span>
                          {vencido && (
                            <span title="Orçamento vencido">
                              <AlertTriangle size={13} className="text-amber-500" />
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Data (00/00/0000) */}
                      <td className="px-3 py-2.5 text-fg-secondary text-[12.5px] font-mono whitespace-nowrap">
                        {formatDate(v.dataEmissao)}
                      </td>

                      {/* Cliente */}
                      <td className="px-3 py-2.5 text-fg-primary text-[13px] max-w-[170px]" title={v.clienteNome || '—'}>
                        <div className="font-bold truncate uppercase">{v.clienteNome || '—'}</div>
                        {v.vendedorNome && (
                          <div className="text-[11px] text-fg-muted font-normal truncate mt-0.5" title={`Vendedor: ${v.vendedorNome}`}>
                            Vend: {v.vendedorNome}
                          </div>
                        )}
                      </td>

                      {/* Descrição do Produto */}
                      <td className="px-3 py-2.5 text-[12.5px] text-fg-primary max-w-[200px]">
                        <div className="font-medium truncate text-fg-primary" title={v.produtosDescricao || (v.itensCount ? `${v.itensCount} item(ns)` : '—')}>
                          {v.produtosDescricao || (v.itensCount ? `${v.itensCount} item(ns)` : '—')}
                        </div>
                        {v.itensCount && v.itensCount > 1 ? (
                          <span className="text-[10.5px] text-fg-muted font-normal block">
                            {v.itensCount} itens
                          </span>
                        ) : null}
                      </td>

                      {/* Valor Total */}
                      <td className="px-3 py-2.5 text-right font-bold font-mono text-fg-primary text-[13px] whitespace-nowrap">
                        {formatCurrency(v.valorTotal)}
                      </td>

                      {/* Valor Pago e Valor a Pagar (na mesma coluna) */}
                      <td className="px-3 py-2.5 text-right font-mono whitespace-nowrap">
                        <div className="flex flex-col items-end leading-tight">
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-[12px]">
                            <span className="text-[9.5px] text-fg-muted uppercase font-sans font-normal mr-1">Pago:</span>
                            {formatCurrency(valorPago)}
                          </span>
                          <span className={cn('text-[11.5px] mt-0.5', valorAPagar > 0 ? 'text-amber-600 dark:text-amber-400 font-medium' : 'text-fg-muted')}>
                            <span className="text-[9.5px] text-fg-muted uppercase font-sans font-normal mr-1">A Pagar:</span>
                            {formatCurrency(valorAPagar)}
                          </span>
                        </div>
                      </td>

                      {/* Custo do Item e Lucro do Item (na mesma coluna) */}
                      <td className="px-3 py-2.5 text-right font-mono whitespace-nowrap">
                        <div className="flex flex-col items-end leading-tight">
                          <span className="text-fg-secondary text-[11.5px]">
                            <span className="text-[9.5px] text-fg-muted uppercase font-sans font-normal mr-1">Custo:</span>
                            {formatCurrency(custoTotal)}
                          </span>
                          <span className={cn('text-[12px] font-bold mt-0.5', lucroTotal >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400')}>
                            <span className="text-[9.5px] text-fg-muted uppercase font-sans font-normal mr-1">Lucro:</span>
                            {formatCurrency(lucroTotal)}
                          </span>
                        </div>
                      </td>

                      {/* Status Pagamento */}
                      <td className="px-3 py-2.5 text-center whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${statusPagBadge.className}`}>
                          <StatusPagIcon size={11} />
                          {statusPagBadge.label}
                        </span>
                      </td>

                      {/* Ações */}
                      <td className="px-3 py-2.5 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {/* Editar — direto */}
                          {v.status !== 'FATURADA' && v.status !== 'CANCELADA' && (
                            <button
                              onClick={() => onEditVenda(v)}
                              className="p-1.5 rounded-2 hover:bg-sky-500/10 text-fg-muted hover:text-sky-600 transition-colors cursor-pointer"
                              title="Editar"
                            >
                              <Edit2 size={14} />
                            </button>
                          )}

                          {/* Cancelar — direto */}
                          {(v.status === 'RASCUNHO' || v.status === 'AGUARDANDO_APROVACAO' || v.status === 'APROVADA') && (
                            <button
                              onClick={() => onChangeStatus(v, 'CANCELADA')}
                              className="p-1.5 rounded-2 hover:bg-rose-500/10 text-fg-muted hover:text-rose-600 transition-colors cursor-pointer"
                              title="Cancelar"
                            >
                              <Ban size={14} />
                            </button>
                          )}

                          {/* Dropdown para ações extras */}
                          <div className="relative inline-block" ref={openActionId === v.id ? dropdownRef : undefined}>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (openActionId === v.id) {
                                  setOpenActionId(null);
                                  setDropdownPos(null);
                                } else {
                                  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                                  setDropdownPos({ top: rect.bottom + 4, left: rect.right - 192 });
                                  setOpenActionId(v.id);
                                }
                              }}
                              className="p-1.5 rounded-2 hover:bg-brand-200 text-fg-muted hover:text-fg-primary transition-colors cursor-pointer"
                              title="Mais ações"
                            >
                              <ChevronDown size={14} />
                            </button>

                            {openActionId === v.id && dropdownPos && (
                              <div
                                className="fixed z-50 w-48 rounded-3 border border-border bg-surface shadow-lg py-1 animate-in fade-in zoom-in-95 duration-100"
                                style={{ top: dropdownPos.top, left: dropdownPos.left }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  onClick={() => { setOpenActionId(null); setDropdownPos(null); onPrintPdf(v); }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-fg-primary hover:bg-brand-100 transition-colors cursor-pointer"
                                >
                                  <Printer size={13} /> Imprimir PDF
                                </button>

                                <div className="border-t border-border/60 my-1" />

                                {(v.status === 'RASCUNHO' || v.status === 'AGUARDANDO_APROVACAO') && (
                                  <button
                                    onClick={() => { setOpenActionId(null); setDropdownPos(null); onChangeStatus(v, 'APROVADA'); }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-sky-600 hover:bg-sky-500/10 transition-colors cursor-pointer"
                                  >
                                    <CheckCircle2 size={13} /> Aprovar
                                  </button>
                                )}

                                {(v.status === 'APROVADA' || v.status === 'RASCUNHO' || v.status === 'AGUARDANDO_APROVACAO') && (
                                  <button
                                    onClick={() => { setOpenActionId(null); setDropdownPos(null); onChangeStatus(v, 'FATURADA'); }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-emerald-600 hover:bg-emerald-500/10 transition-colors cursor-pointer"
                                  >
                                    <FileCheck size={13} /> Faturar
                                  </button>
                                )}

                                {canAlterarVendedor && v.status !== 'CANCELADA' && onAlterarVendedor && (
                                  <button
                                    onClick={() => { setOpenActionId(null); setDropdownPos(null); onAlterarVendedor(v); }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-black dark:text-white hover:bg-brand-100 transition-colors cursor-pointer"
                                  >
                                    <UserCheck size={13} /> Alterar Vendedor
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-5 flex items-center justify-between">
              <span className="text-xs text-fg-muted">
                Exibindo {(currentPage - 1) * PAGE_SIZE + 1} – {Math.min(currentPage * PAGE_SIZE, filteredVendas.length)} de {filteredVendas.length}
              </span>
              <PremiumRibbon
                activePage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}

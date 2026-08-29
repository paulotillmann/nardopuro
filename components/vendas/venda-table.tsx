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
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import PremiumRibbon from '@/components/shadcn-space/pagination/pagination-02';
import type { VendaRow, StatusVenda, TipoVenda } from '@/components/vendas/types';

export interface VendaTableProps {
  vendas: VendaRow[];
  isLoading: boolean;
  isRefreshing: boolean;
  vencidos: number;
  onRefresh: () => void;
  onEditVenda: (venda: VendaRow) => void;
  onChangeStatus: (venda: VendaRow, status: StatusVenda) => void;
  onPrintPdf: (venda: VendaRow) => void;
}

const STATUS_BADGES: Record<string, { label: string; icon: React.ElementType; className: string }> = {
  RASCUNHO: { label: 'Rascunho', icon: Clock, className: 'bg-gray-500/10 text-gray-600 dark:text-gray-400' },
  AGUARDANDO_APROVACAO: { label: 'Aguardando', icon: Clock, className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' },
  APROVADA: { label: 'Aprovada', icon: CheckCircle2, className: 'bg-sky-500/10 text-sky-600 dark:text-sky-400' },
  FATURADA: { label: 'Faturada', icon: FileCheck, className: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' },
  CANCELADA: { label: 'Cancelada', icon: XCircle, className: 'bg-rose-500/10 text-rose-600 dark:text-rose-400' },
};

const TIPO_BADGES: Record<string, { label: string; className: string }> = {
  ORCAMENTO: { label: 'Orçamento', className: 'bg-purple-500/10 text-purple-600 dark:text-purple-400' },
  PRE_VENDA: { label: 'Pré-venda', className: 'bg-sky-500/10 text-sky-600 dark:text-sky-400' },
  VENDA: { label: 'Venda', className: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' },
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
}: VendaTableProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [tipoFilter, setTipoFilter] = React.useState<string>('todos');
  const [statusFilter, setStatusFilter] = React.useState<string>('todos');
  const [currentPage, setCurrentPage] = React.useState(1);
  const [openActionId, setOpenActionId] = React.useState<string | null>(null);
  const [dropdownPos, setDropdownPos] = React.useState<{ top: number; left: number } | null>(null);
  const PAGE_SIZE = 15;

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, tipoFilter, statusFilter]);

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
        String(v.numero).includes(searchLower);

      const matchesTipo = tipoFilter === 'todos' || v.tipo === tipoFilter;
      const matchesStatus = statusFilter === 'todos' || v.status === statusFilter;

      return matchesSearch && matchesTipo && matchesStatus;
    });
  }, [vendas, searchTerm, tipoFilter, statusFilter]);

  const totalPages = Math.ceil(filteredVendas.length / PAGE_SIZE);
  const paginatedVendas = filteredVendas.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const formatCurrency = (val: string | number | null) => {
    const num = parseFloat(String(val || '0'));
    return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return '—';
    const d = new Date(date);
    return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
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
      <div className="flex flex-col sm:flex-row items-center gap-3 mb-5">
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <Input
            placeholder="Buscar número, cliente, vendedor..."
            className="pl-9 h-9 text-xs"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Tipo filter */}
        <select
          value={tipoFilter}
          onChange={(e) => setTipoFilter(e.target.value)}
          className="h-9 rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:ring-2 focus:ring-accent-9/30 cursor-pointer"
        >
          <option value="todos">Todos os Tipos</option>
          <option value="ORCAMENTO">Orçamento</option>
          <option value="PRE_VENDA">Pré-venda</option>
          <option value="VENDA">Venda</option>
        </select>

        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:ring-2 focus:ring-accent-9/30 cursor-pointer"
        >
          <option value="todos">Todos os Status</option>
          <option value="RASCUNHO">Rascunho</option>
          <option value="AGUARDANDO_APROVACAO">Aguardando Aprovação</option>
          <option value="APROVADA">Aprovada</option>
          <option value="FATURADA">Faturada</option>
          <option value="CANCELADA">Cancelada</option>
        </select>

        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 text-xs text-fg-secondary ml-auto cursor-pointer"
          onClick={onRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
          <span>Atualizar</span>
        </Button>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin h-8 w-8 border-2 border-accent-9 border-t-transparent rounded-full" />
        </div>
      ) : paginatedVendas.length === 0 ? (
        <div className="text-center py-16">
          <ShoppingBag size={40} className="mx-auto text-fg-muted/40 mb-3" />
          <p className="text-sm font-semibold text-fg-muted">Nenhuma venda encontrada</p>
          <p className="text-xs text-fg-muted mt-1">
            {searchTerm || tipoFilter !== 'todos' || statusFilter !== 'todos'
              ? 'Ajuste os filtros para encontrar resultados.'
              : 'Crie a primeira venda ou orçamento clicando no botão acima.'}
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[9pt] uppercase">
              <thead className="bg-brand-100/60 border-b border-border text-fg-muted font-bold uppercase tracking-wider text-[9pt]">
                <tr>
                  <th className="px-4 py-3">Nº</th>
                  <th className="px-4 py-3">Tipo</th>
                  <th className="px-4 py-3">Cliente</th>
                  <th className="px-4 py-3">Data</th>
                  <th className="px-4 py-3">Vendedor</th>
                  <th className="px-4 py-3 text-center">Itens</th>
                  <th className="px-4 py-3 text-right">Valor Total</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {paginatedVendas.map((v) => {
                  const tipoBadge = TIPO_BADGES[v.tipo] || TIPO_BADGES.ORCAMENTO;
                  const statusBadge = STATUS_BADGES[v.status] || STATUS_BADGES.RASCUNHO;
                  const StatusIcon = statusBadge.icon;
                  const vencido = isVencido(v);

                  return (
                    <tr
                      key={v.id}
                      className={cn(
                        'hover:bg-brand-100/40 transition-colors',
                        vencido && 'bg-amber-500/5',
                      )}
                    >
                      <td className="px-4 py-3 font-bold font-mono text-fg-primary text-[9pt]">
                        <div className="flex items-center gap-2">
                          <div className="flex h-6.5 w-6.5 items-center justify-center rounded-2 bg-brand-200 text-fg-secondary shrink-0">
                            <FileText size={13} />
                          </div>
                          #{String(v.numero).padStart(4, '0')}
                          {vencido && (
                            <AlertTriangle size={12} className="text-amber-500" />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[8pt] font-bold ${tipoBadge.className}`}>
                          {tipoBadge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-bold text-fg-primary text-[9pt] max-w-[180px] truncate">
                        {v.clienteNome || '—'}
                      </td>
                      <td className="px-4 py-3 text-fg-muted text-[9pt]">
                        {formatDate(v.dataEmissao)}
                      </td>
                      <td className="px-4 py-3 text-fg-secondary text-[9pt]">
                        {v.vendedorNome || '—'}
                      </td>
                      <td className="px-4 py-3 text-center text-fg-secondary font-medium text-[9pt]">
                        {v.itensCount ?? 0}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-fg-primary text-[9pt]">
                        {formatCurrency(v.valorTotal)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[8pt] font-bold lowercase ${statusBadge.className}`}>
                          <StatusIcon size={11} />
                          {statusBadge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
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

                          {/* Cancelar — direto (somente para vendas não faturadas e não canceladas) */}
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

                                {v.status === 'RASCUNHO' && (
                                  <button
                                    onClick={() => { setOpenActionId(null); setDropdownPos(null); onChangeStatus(v, 'AGUARDANDO_APROVACAO'); }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-amber-600 hover:bg-amber-500/10 transition-colors cursor-pointer"
                                  >
                                    <Clock size={13} /> Enviar p/ Aprovação
                                  </button>
                                )}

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

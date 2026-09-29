'use client';

import * as React from 'react';
import {
  ArrowDownCircle,
  Search,
  Download,
  RefreshCw,
  Plus,
  CheckCircle2,
  AlertCircle,
  Clock,
  XCircle,
  Ban,
  Edit2,
  CreditCard,
  Eye,
  Calendar,
  Printer,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { ContaReceberRow, StatusVisual } from '@/components/contas-receber/types';
import PremiumRibbon from '@/components/shadcn-space/pagination/pagination-02';
import { MonthPicker } from '@/components/dashboard/month-picker';
import { MONTH_NAMES_SHORT } from '@/lib/dashboard-mock-data';
import { Button } from '@/components/ui/button';
import { generateContasReceberPdf } from '@/lib/utils/contas-receber-pdf';

export interface ContaReceberTableProps {
  contas: ContaReceberRow[];
  totalGeralContas?: number;
  isLoading: boolean;
  isRefreshing: boolean;
  onRefresh: () => void;
  onNewConta: () => void;
  onEditConta: (conta: ContaReceberRow) => void;
  onLiquidarConta: (conta: ContaReceberRow) => void;
  onCancelarConta: (conta: ContaReceberRow) => void;
  selectedYear?: number;
  selectedMonth?: number | null;
  onSelectMonth?: (year: number, month: number | null) => void;
}

const STATUS_CONFIG: Record<string, { label: string; icon: React.ElementType; color: string; bgColor: string }> = {
  A_VENCER: { label: 'A Vencer', icon: Clock, color: 'text-sky-600 dark:text-sky-400', bgColor: 'bg-sky-500/10' },
  VENCIDO: { label: 'Vencido', icon: AlertCircle, color: 'text-rose-600 dark:text-rose-400', bgColor: 'bg-rose-500/10' },
  ABERTO: { label: 'Aberto', icon: Clock, color: 'text-amber-600 dark:text-amber-400', bgColor: 'bg-amber-500/10' },
  LIQUIDADO: { label: 'Liquidado', icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-400', bgColor: 'bg-emerald-500/10' },
  LIQUIDADO_PARCIAL: { label: 'Parcial', icon: CreditCard, color: 'text-violet-600 dark:text-violet-400', bgColor: 'bg-violet-500/10' },
  CANCELADO: { label: 'Cancelado', icon: XCircle, color: 'text-gray-500 dark:text-gray-400', bgColor: 'bg-gray-500/10' },
};

function formatCurrency(val: string | number | null | undefined): string {
  const num = parseFloat(String(val || '0'));
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatDate(val: string | Date | null | undefined): string {
  if (!val) return '-';
  if (val instanceof Date) return val.toLocaleDateString('pt-BR');
  if (typeof val === 'string') {
    if (val.includes('T')) {
      const d = new Date(val);
      return isNaN(d.getTime()) ? val : d.toLocaleDateString('pt-BR');
    }
    const d = new Date(val + 'T12:00:00');
    return isNaN(d.getTime()) ? val : d.toLocaleDateString('pt-BR');
  }
  return '-';
}

export function ContaReceberTable({
  contas,
  totalGeralContas,
  isLoading,
  isRefreshing,
  onRefresh,
  onNewConta,
  onEditConta,
  onLiquidarConta,
  onCancelarConta,
  selectedYear,
  selectedMonth,
  onSelectMonth,
}: ContaReceberTableProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('todos');
  const [vendedorFilter, setVendedorFilter] = React.useState<string>('todos');
  const [currentPage, setCurrentPage] = React.useState(1);
  const PAGE_SIZE = 20;

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, vendedorFilter, selectedYear, selectedMonth]);

  // Lista de vendedores únicos presentes nos títulos
  const vendedoresDisponiveis = React.useMemo(() => {
    const set = new Set<string>();
    contas.forEach((c) => {
      if (c.vendedorNome && c.vendedorNome.trim()) {
        set.add(c.vendedorNome.trim());
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [contas]);

  // Filtragem
  const filteredContas = React.useMemo(() => {
    const searchLower = searchTerm.toLowerCase().trim();
    return contas.filter((c) => {
      const matchesSearch =
        !searchLower ||
        c.documento.toLowerCase().includes(searchLower) ||
        (c.clienteNome && c.clienteNome.toLowerCase().includes(searchLower)) ||
        (c.vendedorNome && c.vendedorNome.toLowerCase().includes(searchLower)) ||
        (c.formaPagamentoNome && c.formaPagamentoNome.toLowerCase().includes(searchLower)) ||
        String(c.numero).includes(searchLower);

      let matchesStatus = true;
      if (statusFilter !== 'todos') {
        if (statusFilter === 'A_VENCER' || statusFilter === 'VENCIDO') {
          matchesStatus = c.statusVisual === statusFilter;
        } else {
          matchesStatus = c.status === statusFilter;
        }
      }

      let matchesVendedor = true;
      if (vendedorFilter !== 'todos') {
        if (vendedorFilter === '__SEM_VENDEDOR__') {
          matchesVendedor = !c.vendedorNome;
        } else {
          matchesVendedor = c.vendedorNome === vendedorFilter;
        }
      }

      return matchesSearch && matchesStatus && matchesVendedor;
    });
  }, [contas, searchTerm, statusFilter, vendedorFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredContas.length / PAGE_SIZE));

  React.useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const paginatedContas = React.useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredContas.slice(start, start + PAGE_SIZE);
  }, [filteredContas, currentPage]);

  // Export CSV
  const handleExportCSV = () => {
    if (filteredContas.length === 0) return;

    const headers = [
      'Numero', 'Documento', 'Parcela', 'Cliente', 'Vendedor', 'Emissao', 'Vencimento',
      'Forma_Pagamento', 'Valor_Original', 'Valor_Pago', 'Saldo_Devedor',
      'Status', 'Categoria',
    ];

    const rows = filteredContas.map((c) => [
      c.numero,
      `"${c.documento}"`,
      `${c.parcela}/${c.totalParcelas}`,
      `"${(c.clienteNome || '').replace(/"/g, '""')}"`,
      `"${(c.vendedorNome || '').replace(/"/g, '""')}"`,
      formatDate(c.dataEmissao),
      c.dataVencimento || '',
      `"${(c.formaPagamentoNome || '').replace(/"/g, '""')}"`,
      c.valorOriginal || '0',
      c.valorPago || '0',
      c.saldoDevedor || '0',
      c.statusVisual || c.status,
      c.categoria || '',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(';'), ...rows.map((e) => e.join(';'))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `contas_receber_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Gerar Relatório PDF
  const handleGeneratePdf = () => {
    if (filteredContas.length === 0) return;
    generateContasReceberPdf({
      items: filteredContas,
      searchTerm,
      statusFilter,
      vendedorFilter,
      selectedYear,
      selectedMonth,
    });
  };

  return (
    <div className="space-y-4">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-surface border border-border/80 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
            <ArrowDownCircle size={20} />
          </div>
          <div>
            <h3 className="font-sans text-sm font-bold text-fg-primary tracking-tight">
              Títulos a Receber
            </h3>
            <p className="text-xs text-fg-muted mt-0.5">
              Duplicatas, parcelamentos e liquidações de clientes.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          {onSelectMonth && selectedYear !== undefined && (
            <MonthPicker
              year={selectedYear}
              month={selectedMonth ?? null}
              onSelect={onSelectMonth}
            />
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isLoading || isRefreshing}
          >
            <RefreshCw size={13} className={cn(isRefreshing && 'animate-spin text-[#C7A05D]')} />
            <span>{isRefreshing ? 'Atualizando...' : 'Atualizar'}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            disabled={filteredContas.length === 0}
            title="Exportar planilha CSV"
          >
            <Download size={13} />
            <span>Exportar CSV</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleGeneratePdf}
            disabled={filteredContas.length === 0}
            title="Gerar Relatório em PDF com dados filtrados"
            className="hover:border-[#C7A05D] hover:text-[#A3814C]"
          >
            <Printer size={13} className="text-[#C7A05D]" />
            <span>Relatório PDF</span>
          </Button>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onNewConta}
          >
            <Plus size={14} />
            <span>Novo Título</span>
          </Button>
        </div>
      </div>

      {/* Search & Filter Dropdowns */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <input
            type="text"
            placeholder="Buscar por documento, cliente, vendedor ou forma de pagamento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-9 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-fg-primary placeholder:text-fg-muted focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 transition-all outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-sm">
          {/* Filtro por Vendedor */}
          <select
            value={vendedorFilter}
            onChange={(e) => setVendedorFilter(e.target.value)}
            className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
          >
            <option value="todos">Todos os Vendedores</option>
            {vendedoresDisponiveis.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
            <option value="__SEM_VENDEDOR__">Sem Vendedor (Avulsos)</option>
          </select>

          {/* Filtro por Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
          >
            <option value="todos">Todos os Status</option>
            <option value="A_VENCER">A Vencer</option>
            <option value="VENCIDO">Vencidos</option>
            <option value="ABERTO">Abertos</option>
            <option value="LIQUIDADO">Liquidados</option>
            <option value="LIQUIDADO_PARCIAL">Liquidados Parcial</option>
            <option value="CANCELADO">Cancelados</option>
          </select>
        </div>
      </div>

      {/* Grid Table */}
      <div className="overflow-x-auto rounded-xl border border-border/80 bg-surface shadow-xs">
        <table className="w-full text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-border/80 bg-surface-subtle text-xs font-bold uppercase tracking-wider text-fg-secondary">
              <th className="py-2.5 px-3">Documento</th>
              <th className="py-2.5 px-3">Cliente / Devedor</th>
              <th className="py-2.5 px-3">Vendedor</th>
              <th className="py-2.5 px-3">Emissão</th>
              <th className="py-2.5 px-3">Vencimento</th>
              <th className="py-2.5 px-3">Forma Pgto</th>
              <th className="py-2.5 px-3 text-right">Valor Original</th>
              <th className="py-2.5 px-3 text-right">Valor Pago</th>
              <th className="py-2.5 px-3 text-right">Saldo</th>
              <th className="py-2.5 px-3 text-center">Status</th>
              <th className="py-2.5 px-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40 text-[13.5px]">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-2.5 px-3"><div className="h-3.5 w-28 bg-brand-200/60 rounded" /></td>
                  <td className="py-2.5 px-3"><div className="h-3.5 w-44 bg-brand-200/60 rounded" /></td>
                  <td className="py-2.5 px-3"><div className="h-3.5 w-32 bg-brand-200/60 rounded" /></td>
                  <td className="py-2.5 px-3"><div className="h-3.5 w-20 bg-brand-200/60 rounded" /></td>
                  <td className="py-2.5 px-3"><div className="h-3.5 w-20 bg-brand-200/60 rounded" /></td>
                  <td className="py-2.5 px-3"><div className="h-3.5 w-28 bg-brand-200/60 rounded" /></td>
                  <td className="py-2.5 px-3 text-right"><div className="h-3.5 w-20 bg-brand-200/60 rounded ml-auto" /></td>
                  <td className="py-2.5 px-3 text-right"><div className="h-3.5 w-20 bg-brand-200/60 rounded ml-auto" /></td>
                  <td className="py-2.5 px-3 text-right"><div className="h-3.5 w-20 bg-brand-200/60 rounded ml-auto" /></td>
                  <td className="py-2.5 px-3 text-center"><div className="h-4 w-16 bg-brand-200/60 rounded-full mx-auto" /></td>
                  <td className="py-2.5 px-3 text-right"><div className="h-4 w-20 bg-brand-200/60 rounded ml-auto" /></td>
                </tr>
              ))
            ) : paginatedContas.length > 0 ? (
              paginatedContas.map((conta) => {
                const sv = (conta.statusVisual || conta.status) as string;
                const config = STATUS_CONFIG[sv] || STATUS_CONFIG.ABERTO;
                const Icon = config.icon;
                const isActionable = conta.status === 'ABERTO' || conta.status === 'LIQUIDADO_PARCIAL';

                return (
                  <tr
                    key={conta.id}
                    className="hover:bg-brand-50/80 transition-colors group text-[13.5px]"
                  >
                    {/* Documento */}
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <div className={`flex h-7 w-7 items-center justify-center rounded-lg ${config.bgColor} shrink-0`}>
                          <ArrowDownCircle size={14} className={config.color} />
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold font-mono text-fg-primary text-[13.5px] uppercase block">
                            {conta.documento}
                          </span>
                          {conta.totalParcelas > 1 && (
                            <span className="text-xs text-fg-secondary font-medium">
                              Parcela {conta.parcela}/{conta.totalParcelas}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Cliente */}
                    <td className="py-2.5 px-3 font-bold text-fg-primary text-[13.5px] uppercase">
                      {conta.clienteNome || <span className="text-fg-muted font-normal italic text-xs">Não inf.</span>}
                    </td>

                    {/* Vendedor */}
                    <td className="py-2.5 px-3 text-fg-secondary text-[13.5px] uppercase whitespace-nowrap">
                      {conta.vendedorNome ? (
                        <span className="text-fg-primary font-medium">{conta.vendedorNome}</span>
                      ) : (
                        <span className="text-fg-muted font-normal italic text-xs">-</span>
                      )}
                    </td>

                    {/* Emissão */}
                    <td className="py-2.5 px-3 text-fg-secondary font-medium text-[13.5px] whitespace-nowrap">
                      {formatDate(conta.dataEmissao)}
                    </td>

                    {/* Vencimento */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className={cn(
                        'text-[13.5px]',
                        sv === 'VENCIDO' ? 'text-[#B44242] font-bold' : 'text-fg-secondary font-medium',
                      )}>
                        {formatDate(conta.dataVencimento)}
                      </span>
                    </td>

                    {/* Forma Pagamento */}
                    <td className="py-2.5 px-3 text-fg-secondary text-[13.5px] uppercase">
                      {conta.formaPagamentoNome || '-'}
                    </td>

                    {/* Valor Original */}
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-fg-primary text-[13.5px]">
                      {formatCurrency(conta.valorOriginal)}
                    </td>

                    {/* Valor Pago */}
                    <td className="py-2.5 px-3 text-right font-mono text-fg-secondary text-[13.5px]">
                      {formatCurrency(conta.valorPago)}
                    </td>

                    {/* Saldo Devedor */}
                    <td className={cn(
                      "py-2.5 px-3 text-right font-mono font-bold text-[13.5px]",
                      parseFloat(String(conta.saldoDevedor || '0')) > 0 ? 'text-[#B44242]' : 'text-[#2E7D5B]'
                    )}>
                      {formatCurrency(conta.saldoDevedor)}
                    </td>

                    {/* Status */}
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 rounded-full ${config.bgColor} px-2.5 py-0.5 text-xs font-bold ${config.color}`}>
                        <Icon size={11} />
                        {config.label}
                      </span>
                    </td>

                    {/* Ações */}
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        {isActionable && (
                          <button
                            type="button"
                            onClick={() => onLiquidarConta(conta)}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#2E7D5B] hover:bg-[#2E7D5B]/10 transition-colors cursor-pointer"
                            title="Liquidar Título"
                          >
                            <CheckCircle2 size={13} />
                            <span>Liquidar</span>
                          </button>
                        )}
                        {conta.status === 'ABERTO' && (
                          <button
                            type="button"
                            onClick={() => onEditConta(conta)}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-fg-secondary hover:text-[#C7A05D] hover:bg-brand-100 transition-colors cursor-pointer"
                            title="Editar Título"
                          >
                            <Edit2 size={13} />
                            <span>Editar</span>
                          </button>
                        )}
                        {isActionable && (
                          <button
                            type="button"
                            onClick={() => onCancelarConta(conta)}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#B44242] hover:bg-[#B44242]/10 transition-colors cursor-pointer"
                            title="Cancelar Título"
                          >
                            <Ban size={13} />
                            <span>Cancelar</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={11} className="py-12 text-center text-sm text-fg-muted">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <ArrowDownCircle size={32} className="text-fg-muted/40" />
                    <p className="font-semibold text-fg-primary text-base">Nenhum título encontrado</p>
                    <p className="text-sm text-fg-secondary">
                      Tente ajustar os filtros ou clique em &quot;Novo Título&quot; para cadastrar.
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-end py-2">
          <PremiumRibbon
            activePage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </div>
      )}

      {/* Rodapé informativo */}
      <div className="flex flex-col sm:flex-row items-center justify-between text-[9pt] text-fg-muted pt-2 border-t border-border/50 gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span>
            Exibindo <strong>{paginatedContas.length}</strong> de <strong>{filteredContas.length}</strong> títulos filtrados (Total: <strong>{contas.length}</strong>)
          </span>
          <span className="inline-block h-1 w-1 rounded-full bg-border" />
          <span>
            Página <strong>{currentPage}</strong> de <strong>{totalPages}</strong> (20 por página)
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span>Ordenação: <strong>Mais recentes primeiro</strong></span>
        </div>
      </div>
    </div>
  );
}

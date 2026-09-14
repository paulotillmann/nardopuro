'use client';

import * as React from 'react';
import {
  ArrowUpRight,
  Search,
  Download,
  RefreshCw,
  Plus,
  PackagePlus,
  TrendingUp,
  Calendar,
  FileText,
  Eye,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';
import type { MovimentacaoRow } from './types';
import type { Produto } from '@/db/schema/produtos';
import type { Fornecedor } from '@/db/schema/fornecedores';
import PremiumRibbon from '@/components/shadcn-space/pagination/pagination-02';
import { Button } from '@/components/ui/button';

export interface MovementTableProps {
  movements: MovimentacaoRow[];
  products: Produto[];
  fornecedores: Fornecedor[];
  isLoading: boolean;
  isRefreshing: boolean;
  onRefresh: () => void;
  onNewEntry: () => void;
  onViewMovement: (movement: MovimentacaoRow) => void;
  onDeleteMovement: (movement: MovimentacaoRow) => void;
}

export function MovementTable({
  movements,
  products,
  fornecedores,
  isLoading,
  isRefreshing,
  onRefresh,
  onNewEntry,
  onViewMovement,
  onDeleteMovement,
}: MovementTableProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [productFilter, setProductFilter] = React.useState<string>('todos');
  const [supplierFilter, setSupplierFilter] = React.useState<string>('todos');
  const [typeFilter, setTypeFilter] = React.useState<string>('todos');

  const [currentPage, setCurrentPage] = React.useState(1);
  const PAGE_SIZE = 20;

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, productFilter, supplierFilter, typeFilter]);

  // Filtragem
  const filteredMovements = React.useMemo(() => {
    const searchLower = searchTerm.toLowerCase().trim();
    return movements.filter((m) => {
      const matchesSearch =
        !searchLower ||
        (m.produtoDescricao && m.produtoDescricao.toLowerCase().includes(searchLower)) ||
        (m.fornecedorNome && m.fornecedorNome.toLowerCase().includes(searchLower)) ||
        (m.numeroNf && m.numeroNf.includes(searchLower)) ||
        String(m.codigo).includes(searchLower);

      const matchesProduct = productFilter === 'todos' || m.produtoId === productFilter;
      const matchesSupplier = supplierFilter === 'todos' || m.fornecedorId === supplierFilter;
      const matchesType = typeFilter === 'todos' || m.tipoEntrada === typeFilter;

      return matchesSearch && matchesProduct && matchesSupplier && matchesType;
    });
  }, [movements, searchTerm, productFilter, supplierFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredMovements.length / PAGE_SIZE));

  React.useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const paginatedMovements = React.useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredMovements.slice(start, start + PAGE_SIZE);
  }, [filteredMovements, currentPage]);

  // CSV export
  const handleExportCSV = () => {
    if (filteredMovements.length === 0) return;
    const headers = ['Cod', 'Data', 'Produto', 'Tipo', 'Qtd', 'Custo_Un', 'Custo_Total', 'Saldo_Ant', 'Saldo_Pos', 'Fornecedor', 'NF', 'Operador'];
    const rows = filteredMovements.map((m) => [
      m.codigo,
      m.dataMovimento ? new Date(m.dataMovimento).toLocaleDateString('pt-BR') : '',
      `"${(m.produtoDescricao || '').replace(/"/g, '""')}"`,
      m.tipoEntrada || m.tipoMovimento,
      m.quantidade,
      m.custoUnitario || '0',
      m.custoTotal || '0',
      m.saldoAnterior || '0',
      m.saldoPosterior || '0',
      `"${(m.fornecedorNome || '').replace(/"/g, '""')}"`,
      m.numeroNf || '',
      `"${(m.userName || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(';'), ...rows.map((e) => e.join(';'))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `movimentacoes_estoque_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Tipos de entrada únicos para filtro
  const uniqueTypes = React.useMemo(() => {
    const types = new Set<string>();
    movements.forEach((m) => { if (m.tipoEntrada) types.add(m.tipoEntrada); });
    return Array.from(types).sort();
  }, [movements]);

  // Fornecedores com movimentação
  const suppliersWithMovements = React.useMemo(() => {
    const ids = new Set<string>();
    movements.forEach((m) => { if (m.fornecedorId) ids.add(m.fornecedorId); });
    return fornecedores.filter((f) => ids.has(f.id));
  }, [movements, fornecedores]);

  // Produtos com movimentação
  const productsWithMovements = React.useMemo(() => {
    const ids = new Set<string>();
    movements.forEach((m) => ids.add(m.produtoId));
    return products.filter((p) => ids.has(p.id));
  }, [movements, products]);

  return (
    <div className="space-y-4">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-surface border border-border/80 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <TrendingUp size={20} />
          </div>
          <div>
            <h3 className="font-sans text-sm font-bold text-fg-primary tracking-tight">
              Histórico de Movimentações
            </h3>
            <p className="text-xs text-fg-muted mt-0.5">
              Registro completo de entradas no estoque — extrato progressivo com rastreabilidade.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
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
            disabled={filteredMovements.length === 0}
          >
            <Download size={13} />
            <span>Exportar CSV</span>
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onNewEntry}
          >
            <PackagePlus size={14} />
            <span>Nova Entrada</span>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <input
            type="text"
            placeholder="Buscar por produto, fornecedor, NF ou código..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-9 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-fg-primary placeholder:text-fg-muted focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 transition-all outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {productsWithMovements.length > 0 && (
            <select
              value={productFilter}
              onChange={(e) => setProductFilter(e.target.value)}
              className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
            >
              <option value="todos">Todos Produtos</option>
              {productsWithMovements.map((p) => (
                <option key={p.id} value={p.id}>{p.descricao}</option>
              ))}
            </select>
          )}
          {suppliersWithMovements.length > 0 && (
            <select
              value={supplierFilter}
              onChange={(e) => setSupplierFilter(e.target.value)}
              className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
            >
              <option value="todos">Todos Fornecedores</option>
              {suppliersWithMovements.map((f) => (
                <option key={f.id} value={f.id}>{f.nomeRazaoSocial}</option>
              ))}
            </select>
          )}
          {uniqueTypes.length > 0 && (
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
            >
              <option value="todos">Todos os Tipos</option>
              {uniqueTypes.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-border/80 bg-surface shadow-xs">
        <table className="w-full text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-border/80 bg-surface-subtle text-xs font-bold uppercase tracking-wider text-fg-secondary">
              <th className="py-2.5 px-3 w-14">Mov</th>
              <th className="py-2.5 px-3">Data</th>
              <th className="py-2.5 px-3">Produto</th>
              <th className="py-2.5 px-3 w-24 hidden sm:table-cell">Tipo</th>
              <th className="py-2.5 px-3 text-center">Qtd</th>
              <th className="py-2.5 px-3 text-right hidden lg:table-cell">Custo Un.</th>
              <th className="py-2.5 px-3 text-right">Custo Total</th>
              <th className="py-2.5 px-3 text-center hidden md:table-cell">Saldo</th>
              <th className="py-2.5 px-3 hidden sm:table-cell">Fornecedor / NF</th>
              <th className="py-2.5 px-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40 text-[13.5px]">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-2.5 px-3"><div className="h-3.5 w-8 bg-brand-200/60 rounded" /></td>
                  <td className="py-2.5 px-3"><div className="h-3.5 w-14 bg-brand-200/60 rounded" /></td>
                  <td className="py-2.5 px-3"><div className="h-3.5 w-36 bg-brand-200/60 rounded mb-1" /><div className="h-2.5 w-16 bg-brand-200/40 rounded" /></td>
                  <td className="py-2.5 px-3 hidden sm:table-cell"><div className="h-4 w-12 bg-brand-200/60 rounded" /></td>
                  <td className="py-2.5 px-3 text-center"><div className="h-3.5 w-8 bg-brand-200/60 rounded mx-auto" /></td>
                  <td className="py-2.5 px-3 text-right hidden lg:table-cell"><div className="h-3.5 w-14 bg-brand-200/60 rounded ml-auto" /></td>
                  <td className="py-2.5 px-3 text-right"><div className="h-3.5 w-14 bg-brand-200/60 rounded ml-auto" /></td>
                  <td className="py-2.5 px-3 text-center hidden md:table-cell"><div className="h-3.5 w-14 bg-brand-200/60 rounded mx-auto" /></td>
                  <td className="py-2.5 px-3 hidden sm:table-cell"><div className="h-3.5 w-20 bg-brand-200/60 rounded" /></td>
                  <td className="py-2.5 px-3 text-right"><div className="h-4 w-12 bg-brand-200/60 rounded ml-auto" /></td>
                </tr>
              ))
            ) : paginatedMovements.length > 0 ? (
              paginatedMovements.map((m) => {
                const dataMovimento = m.dataMovimento ? new Date(m.dataMovimento) : null;
                const saldoAnt = parseFloat(String(m.saldoAnterior || '0'));
                const saldoPos = parseFloat(String(m.saldoPosterior || '0'));

                return (
                  <tr key={m.id} className="hover:bg-brand-50/80 transition-colors group">
                    <td className="py-2.5 px-3 font-mono font-bold text-fg-secondary whitespace-nowrap">
                      #{m.codigo}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-fg-muted hidden xs:inline shrink-0" />
                        <div>
                          <span className="font-semibold text-fg-primary block text-[13.5px]">
                            {dataMovimento ? dataMovimento.toLocaleDateString('pt-BR') : '—'}
                          </span>
                          <span className="text-xs text-fg-secondary">
                            {dataMovimento ? dataMovimento.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="min-w-0">
                        <span className="font-bold text-fg-primary uppercase truncate block max-w-[180px] md:max-w-[240px] lg:max-w-[320px] text-[13.5px]">
                          {m.produtoDescricao || '—'}
                        </span>
                        <span className="text-xs text-fg-secondary font-mono block">
                          Cód #{m.produtoCodigo} • {m.produtoUnidade}
                        </span>
                        {/* Subtítulo complementar em telas mobile */}
                        <div className="flex sm:hidden items-center gap-1 mt-0.5 text-xs text-fg-secondary flex-wrap">
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            {m.tipoEntrada || m.tipoMovimento}
                          </span>
                          {m.fornecedorNome && (
                            <span className="truncate max-w-[120px] text-fg-secondary">
                              • {m.fornecedorNome}
                            </span>
                          )}
                          {m.numeroNf && <span>• NF {m.numeroNf}</span>}
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 hidden sm:table-cell">
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 leading-tight">
                        <ArrowUpRight size={11} className="shrink-0" />
                        <span className="truncate max-w-[100px]">{m.tipoEntrada || m.tipoMovimento}</span>
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 text-[13.5px]">
                        +{parseFloat(String(m.quantidade)).toFixed(0)}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-fg-secondary whitespace-nowrap hidden lg:table-cell text-[13.5px]">
                      {formatCurrencyBRL(m.custoUnitario)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-fg-primary whitespace-nowrap text-[13.5px]">
                      {formatCurrencyBRL(m.custoTotal)}
                    </td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap hidden md:table-cell">
                      <div className="inline-flex items-center gap-1 text-xs">
                        <span className="text-fg-secondary font-mono">{saldoAnt.toFixed(0)}</span>
                        <span className="text-emerald-500 font-bold">→</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold font-mono">{saldoPos.toFixed(0)}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap hidden sm:table-cell">
                      <div className="min-w-0">
                        <span className="font-semibold text-fg-primary truncate block max-w-[160px] md:max-w-[200px] text-[13.5px]">
                          {m.fornecedorNome || '—'}
                        </span>
                        {m.numeroNf && (
                          <span className="text-xs text-fg-secondary flex items-center gap-1">
                            <FileText size={11} />
                            NF {m.numeroNf}{m.serieNf ? ` / Série ${m.serieNf}` : ''}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onViewMovement(m)}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-fg-secondary hover:text-[#C7A05D] hover:bg-brand-100 transition-colors cursor-pointer"
                          title="Ver detalhes da movimentação"
                        >
                          <Eye size={13} />
                          <span className="hidden sm:inline">Ver</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteMovement(m)}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#B44242] hover:bg-[#B44242]/10 transition-colors cursor-pointer"
                          title="Excluir e estornar movimentação"
                        >
                          <Trash2 size={13} />
                          <span className="hidden sm:inline">Excluir</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={10} className="py-12 text-center text-sm text-fg-muted">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <TrendingUp size={32} className="text-fg-muted/40" />
                    <p className="font-semibold text-fg-primary text-base">Nenhuma movimentação encontrada</p>
                    <p className="text-sm text-fg-secondary">
                      Clique em &quot;Nova Entrada&quot; para registrar a primeira movimentação de estoque.
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-end py-2">
          <PremiumRibbon activePage={currentPage} totalPages={totalPages} onPageChange={(page) => setCurrentPage(page)} />
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-between text-[9pt] text-fg-muted pt-2 border-t border-border/50 gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span>Exibindo <strong>{paginatedMovements.length}</strong> de <strong>{filteredMovements.length}</strong> movimentações (Total: <strong>{movements.length}</strong>)</span>
          <span className="inline-block h-1 w-1 rounded-full bg-border" />
          <span>Página <strong>{currentPage}</strong> de <strong>{totalPages}</strong> (20 por página)</span>
        </div>
        <span>Ordenação: <strong>Mais recentes primeiro</strong></span>
      </div>
    </div>
  );
}

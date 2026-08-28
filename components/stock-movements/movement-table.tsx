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
  Database,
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-4 bg-brand-50 border border-border">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-3 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <TrendingUp size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-tgph-3 font-bold text-fg-primary">
                Histórico de Movimentações
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9pt] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <Database size={10} />
                movimentacoes_estoque
              </span>
            </div>
            <p className="text-tgph-1 text-fg-muted mt-0.5">
              Registro completo de entradas no estoque — extrato progressivo com rastreabilidade.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          <button type="button" onClick={onRefresh} disabled={isLoading || isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-3 border border-border bg-surface px-3 py-1.5 text-[9pt] font-semibold text-fg-secondary hover:bg-brand-100 transition-colors disabled:opacity-50 cursor-pointer">
            <RefreshCw size={12} className={cn(isRefreshing && 'animate-spin text-accent-9')} />
            <span>{isRefreshing ? 'Atualizando...' : 'Atualizar'}</span>
          </button>
          <button type="button" onClick={handleExportCSV} disabled={filteredMovements.length === 0}
            className="inline-flex items-center gap-1.5 rounded-3 border border-border bg-surface px-3 py-1.5 text-[9pt] font-semibold text-fg-secondary hover:bg-brand-100 transition-colors disabled:opacity-50 cursor-pointer">
            <Download size={13} />
            <span>CSV</span>
          </button>
          <button type="button" onClick={onNewEntry}
            className="relative group inline-flex items-center gap-1.5 rounded-3 bg-gradient-to-r from-[#0a0f1d] via-[#111827] to-[#0a0f1d] py-1.5 px-4 text-[9pt] font-semibold text-white border border-slate-800 shadow-md shadow-slate-950/20 hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.2)] active:scale-[0.99] transition-all cursor-pointer">
            <PackagePlus size={14} />
            <span>Nova Entrada</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <input type="text" placeholder="Buscar por produto, fornecedor, NF ou código..."
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            className="h-8.5 w-full rounded-3 border border-border bg-surface pl-8 pr-3 text-[9pt] text-fg-primary placeholder:text-fg-muted focus:border-accent-9 focus:ring-1 focus:ring-accent-9" />
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[9pt]">
          {productsWithMovements.length > 0 && (
            <select value={productFilter} onChange={(e) => setProductFilter(e.target.value)}
              className="h-8.5 rounded-3 border border-border bg-surface px-2.5 text-[9pt] text-fg-primary focus:border-accent-9">
              <option value="todos">Todos Produtos</option>
              {productsWithMovements.map((p) => (
                <option key={p.id} value={p.id}>{p.descricao}</option>
              ))}
            </select>
          )}
          {suppliersWithMovements.length > 0 && (
            <select value={supplierFilter} onChange={(e) => setSupplierFilter(e.target.value)}
              className="h-8.5 rounded-3 border border-border bg-surface px-2.5 text-[9pt] text-fg-primary focus:border-accent-9">
              <option value="todos">Todos Fornecedores</option>
              {suppliersWithMovements.map((f) => (
                <option key={f.id} value={f.id}>{f.nomeRazaoSocial}</option>
              ))}
            </select>
          )}
          {uniqueTypes.length > 0 && (
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
              className="h-8.5 rounded-3 border border-border bg-surface px-2.5 text-[9pt] text-fg-primary focus:border-accent-9">
              <option value="todos">Todos os Tipos</option>
              {uniqueTypes.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-4 border border-border bg-surface shadow-sm">
        <table className="w-full text-left text-[8pt] sm:text-[8.5pt] lg:text-[9pt]">
          <thead>
            <tr className="border-b border-border/70 bg-surface-subtle text-[7.5pt] sm:text-[8.5pt] lg:text-[9pt] font-bold uppercase tracking-wider text-fg-muted">
              <th className="py-2 px-1.5 sm:px-2.5 sm:py-2.5 w-12 sm:w-14">Mov</th>
              <th className="py-2 px-1.5 sm:px-2.5 sm:py-2.5">Data</th>
              <th className="py-2 px-1.5 sm:px-2.5 sm:py-2.5">Produto</th>
              <th className="py-2 px-1 sm:px-2 sm:py-2.5 w-16 sm:w-20 max-w-[85px] hidden sm:table-cell">Tipo</th>
              <th className="py-2 px-1.5 sm:px-2.5 sm:py-2.5 text-center">Qtd</th>
              <th className="py-2 px-1.5 sm:px-2.5 sm:py-2.5 text-right hidden lg:table-cell">Custo Un.</th>
              <th className="py-2 px-1.5 sm:px-2.5 sm:py-2.5 text-right">Custo Total</th>
              <th className="py-2 px-1.5 sm:px-2.5 sm:py-2.5 text-center hidden md:table-cell">Saldo</th>
              <th className="py-2 px-1.5 sm:px-2.5 sm:py-2.5 hidden sm:table-cell">Fornecedor / NF</th>
              <th className="py-2 px-1.5 sm:px-2.5 sm:py-2.5 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40 text-[8pt] sm:text-[8.5pt] lg:text-[9pt]">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-2.5 px-1.5 sm:px-2.5"><div className="h-3.5 w-8 bg-brand-200/60 rounded" /></td>
                  <td className="py-2.5 px-1.5 sm:px-2.5"><div className="h-3.5 w-14 bg-brand-200/60 rounded" /></td>
                  <td className="py-2.5 px-1.5 sm:px-2.5"><div className="h-3.5 w-24 sm:w-36 bg-brand-200/60 rounded mb-1" /><div className="h-2.5 w-16 bg-brand-200/40 rounded" /></td>
                  <td className="py-2.5 px-1 sm:px-2 w-16 sm:w-20 hidden sm:table-cell"><div className="h-4 w-12 bg-brand-200/60 rounded" /></td>
                  <td className="py-2.5 px-1.5 sm:px-2.5 text-center"><div className="h-3.5 w-8 bg-brand-200/60 rounded mx-auto" /></td>
                  <td className="py-2.5 px-1.5 sm:px-2.5 text-right hidden lg:table-cell"><div className="h-3.5 w-14 bg-brand-200/60 rounded ml-auto" /></td>
                  <td className="py-2.5 px-1.5 sm:px-2.5 text-right"><div className="h-3.5 w-14 bg-brand-200/60 rounded ml-auto" /></td>
                  <td className="py-2.5 px-1.5 sm:px-2.5 text-center hidden md:table-cell"><div className="h-3.5 w-14 bg-brand-200/60 rounded mx-auto" /></td>
                  <td className="py-2.5 px-1.5 sm:px-2.5 hidden sm:table-cell"><div className="h-3.5 w-20 bg-brand-200/60 rounded" /></td>
                  <td className="py-2.5 px-1.5 sm:px-2.5 text-right"><div className="h-4 w-12 bg-brand-200/60 rounded ml-auto" /></td>
                </tr>
              ))
            ) : paginatedMovements.length > 0 ? (
              paginatedMovements.map((m) => {
                const dataMovimento = m.dataMovimento ? new Date(m.dataMovimento) : null;
                const saldoAnt = parseFloat(String(m.saldoAnterior || '0'));
                const saldoPos = parseFloat(String(m.saldoPosterior || '0'));

                return (
                  <tr key={m.id} className="hover:bg-brand-50/80 transition-colors group">
                    <td className="py-2 px-1.5 sm:px-2.5 sm:py-2.5 font-mono font-bold text-fg-muted whitespace-nowrap">
                      #{m.codigo}
                    </td>
                    <td className="py-2 px-1.5 sm:px-2.5 sm:py-2.5 whitespace-nowrap">
                      <div className="flex items-center gap-1 sm:gap-1.5">
                        <Calendar size={11} className="text-fg-muted hidden xs:inline shrink-0" />
                        <div>
                          <span className="font-semibold text-fg-primary block text-[8pt] sm:text-[8.5pt]">
                            {dataMovimento ? dataMovimento.toLocaleDateString('pt-BR') : '—'}
                          </span>
                          <span className="text-[7.5pt] sm:text-[8pt] text-fg-muted">
                            {dataMovimento ? dataMovimento.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-2 px-1.5 sm:px-2.5 sm:py-2.5">
                      <div className="min-w-0">
                        <span className="font-bold text-fg-primary uppercase truncate block max-w-[120px] sm:max-w-[180px] md:max-w-[220px] lg:max-w-[280px]">
                          {m.produtoDescricao || '—'}
                        </span>
                        <span className="text-[7.5pt] sm:text-[8pt] text-fg-muted font-mono block">
                          Cód #{m.produtoCodigo} • {m.produtoUnidade}
                        </span>
                        {/* Subtítulo complementar em telas mobile quando colunas estão compactadas */}
                        <div className="flex sm:hidden items-center gap-1 mt-0.5 text-[7.5pt] text-fg-muted flex-wrap">
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            {m.tipoEntrada || m.tipoMovimento}
                          </span>
                          {m.fornecedorNome && (
                            <span className="truncate max-w-[90px] text-fg-secondary">
                              • {m.fornecedorNome}
                            </span>
                          )}
                          {m.numeroNf && <span>• NF {m.numeroNf}</span>}
                        </div>
                      </div>
                    </td>
                    <td className="py-2 px-1 sm:px-2 sm:py-2.5 w-16 sm:w-20 max-w-[85px] hidden sm:table-cell">
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-1.5 py-0.5 text-[7.5pt] sm:text-[8pt] font-bold text-emerald-600 dark:text-emerald-400 leading-tight">
                        <ArrowUpRight size={10} className="shrink-0" />
                        <span className="break-words">{m.tipoEntrada || m.tipoMovimento}</span>
                      </span>
                    </td>
                    <td className="py-2 px-1.5 sm:px-2.5 sm:py-2.5 text-center whitespace-nowrap">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        +{parseFloat(String(m.quantidade)).toFixed(0)}
                      </span>
                    </td>
                    <td className="py-2 px-1.5 sm:px-2.5 sm:py-2.5 text-right font-mono text-fg-muted whitespace-nowrap hidden lg:table-cell">
                      {formatCurrencyBRL(m.custoUnitario)}
                    </td>
                    <td className="py-2 px-1.5 sm:px-2.5 sm:py-2.5 text-right font-mono font-bold text-fg-primary whitespace-nowrap">
                      {formatCurrencyBRL(m.custoTotal)}
                    </td>
                    <td className="py-2 px-1.5 sm:px-2.5 sm:py-2.5 text-center whitespace-nowrap hidden md:table-cell">
                      <div className="inline-flex items-center gap-1">
                        <span className="text-fg-muted font-mono">{saldoAnt.toFixed(0)}</span>
                        <span className="text-emerald-500 font-bold">→</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold font-mono">{saldoPos.toFixed(0)}</span>
                      </div>
                    </td>
                    <td className="py-2 px-1.5 sm:px-2.5 sm:py-2.5 whitespace-nowrap hidden sm:table-cell">
                      <div className="min-w-0">
                        <span className="font-semibold text-fg-primary truncate block max-w-[140px] md:max-w-[180px]">
                          {m.fornecedorNome || '—'}
                        </span>
                        {m.numeroNf && (
                          <span className="text-[7.5pt] sm:text-[8.5pt] text-fg-muted flex items-center gap-1">
                            <FileText size={9} />
                            NF {m.numeroNf}{m.serieNf ? ` / Série ${m.serieNf}` : ''}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-2 px-1.5 sm:px-2.5 sm:py-2.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-0.5 sm:gap-1">
                        <button
                          type="button"
                          onClick={() => onViewMovement(m)}
                          className="inline-flex items-center gap-1 rounded p-1 sm:px-2 sm:py-1 text-[7.5pt] sm:text-[8.5pt] font-semibold text-fg-secondary hover:text-accent-9 hover:bg-brand-100 transition-colors cursor-pointer"
                          title="Ver detalhes da movimentação"
                        >
                          <Eye size={12} />
                          <span className="hidden sm:inline">Ver</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteMovement(m)}
                          className="inline-flex items-center gap-1 rounded p-1 sm:px-2 sm:py-1 text-[7.5pt] sm:text-[8.5pt] font-semibold text-rose-600 hover:bg-rose-500/10 transition-colors cursor-pointer"
                          title="Excluir e estornar movimentação"
                        >
                          <Trash2 size={12} />
                          <span className="hidden sm:inline">Excluir</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={10} className="py-12 text-center text-[9pt] text-fg-muted">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <TrendingUp size={32} className="text-fg-muted/40" />
                    <p className="font-semibold text-fg-primary">Nenhuma movimentação encontrada</p>
                    <p className="text-xs text-fg-muted">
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
          <span>Fonte: <code>public.movimentacoes_estoque</code></span>
        </div>
        <span>Ordenação: <strong>Mais recentes primeiro</strong></span>
      </div>
    </div>
  );
}

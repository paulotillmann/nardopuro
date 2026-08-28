'use client';

import * as React from 'react';
import {
  Package,
  Search,
  Download,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Edit2,
  Ban,
  UserCheck,
  Plus,
  Database,
  Cpu,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { Produto } from '@/db/schema/produtos';
import type { CategoriaProduto } from '@/db/schema/produtos';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';
import PremiumRibbon from '@/components/shadcn-space/pagination/pagination-02';

export interface ProductTableProps {
  products: Produto[];
  categories: CategoriaProduto[];
  isLoading: boolean;
  isRefreshing: boolean;
  onRefresh: () => void;
  onNewProduct: () => void;
  onEditProduct: (product: Produto) => void;
  onInactivateProduct: (product: Produto) => void;
}

export function ProductTable({
  products,
  categories,
  isLoading,
  isRefreshing,
  onRefresh,
  onNewProduct,
  onEditProduct,
  onInactivateProduct,
}: ProductTableProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState<string>('todos');
  const [statusFilter, setStatusFilter] = React.useState<string>('todos');
  const [stockFilter, setStockFilter] = React.useState<string>('todos');

  const [currentPage, setCurrentPage] = React.useState(1);
  const PAGE_SIZE = 20;

  // Mapa de categorias para lookup rápido
  const categoryMap = React.useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.id, c.nome));
    return map;
  }, [categories]);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, categoryFilter, statusFilter, stockFilter]);

  // Filtragem
  const filteredProducts = React.useMemo(() => {
    const searchLower = searchTerm.toLowerCase().trim();
    return products.filter((p) => {
      const catName = p.categoriaId ? categoryMap.get(p.categoriaId) || '' : '';

      const matchesSearch =
        !searchLower ||
        p.descricao.toLowerCase().includes(searchLower) ||
        (p.codigoEan && p.codigoEan.includes(searchLower)) ||
        (p.marca && p.marca.toLowerCase().includes(searchLower)) ||
        (p.ncm && p.ncm.includes(searchLower)) ||
        catName.toLowerCase().includes(searchLower) ||
        String(p.codigo).includes(searchLower);

      const matchesCategory = categoryFilter === 'todos' || p.categoriaId === categoryFilter;
      const matchesStatus =
        statusFilter === 'todos' ||
        (statusFilter === 'ativos' && p.ativo) ||
        (statusFilter === 'inativos' && !p.ativo);

      const estoqueAtual = parseFloat(String(p.estoqueAtual || '0'));
      const estoqueMin = parseFloat(String(p.estoqueMinimo || '0'));
      const matchesStock =
        stockFilter === 'todos' ||
        (stockFilter === 'baixo' && estoqueMin > 0 && estoqueAtual < estoqueMin) ||
        (stockFilter === 'normal' && (estoqueMin <= 0 || estoqueAtual >= estoqueMin));

      return matchesSearch && matchesCategory && matchesStatus && matchesStock;
    });
  }, [products, searchTerm, categoryFilter, statusFilter, stockFilter, categoryMap]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));

  React.useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const paginatedProducts = React.useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, currentPage]);

  // Exportar CSV
  const handleExportCSV = () => {
    if (filteredProducts.length === 0) return;
    const headers = ['Codigo', 'EAN', 'Descricao', 'Categoria', 'Unidade', 'Preco_Custo', 'Preco_Venda', 'Estoque_Atual', 'Estoque_Minimo', 'Marca', 'NCM', 'Status'];
    const rows = filteredProducts.map((p) => [
      p.codigo,
      p.codigoEan || '',
      `"${p.descricao.replace(/"/g, '""')}"`,
      `"${(p.categoriaId ? categoryMap.get(p.categoriaId) || '' : '').replace(/"/g, '""')}"`,
      p.unidadeMedida,
      p.precoCusto || '0.00',
      p.precoVenda || '0.00',
      p.estoqueAtual || '0',
      p.estoqueMinimo || '0',
      `"${(p.marca || '').replace(/"/g, '""')}"`,
      p.ncm || '',
      p.ativo ? 'Ativo' : 'Inativo',
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(';'), ...rows.map((e) => e.join(';'))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `produtos_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStockStatus = (p: Produto) => {
    const atual = parseFloat(String(p.estoqueAtual || '0'));
    const min = parseFloat(String(p.estoqueMinimo || '0'));
    if (min > 0 && atual < min) return 'baixo';
    return 'normal';
  };

  return (
    <div className="space-y-4">
      {/* Header Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-4 bg-brand-50 border border-border">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-3 bg-brand-200 text-fg-primary">
            <Package size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-tgph-3 font-bold text-fg-primary">
                Cadastro Geral de Produtos
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9pt] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <Database size={10} />
                Supabase produtos
              </span>
            </div>
            <p className="text-tgph-1 text-fg-muted mt-0.5">
              Catálogo de peças, periféricos, serviços, precificação e dados fiscais.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          <button type="button" onClick={onRefresh} disabled={isLoading || isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-3 border border-border bg-surface px-3 py-1.5 text-[9pt] font-semibold text-fg-secondary hover:bg-brand-100 transition-colors disabled:opacity-50 cursor-pointer">
            <RefreshCw size={12} className={cn(isRefreshing && 'animate-spin text-accent-9')} />
            <span>{isRefreshing ? 'Atualizando...' : 'Atualizar'}</span>
          </button>
          <button type="button" onClick={handleExportCSV} disabled={filteredProducts.length === 0}
            className="inline-flex items-center gap-1.5 rounded-3 border border-border bg-surface px-3 py-1.5 text-[9pt] font-semibold text-fg-secondary hover:bg-brand-100 transition-colors disabled:opacity-50 cursor-pointer">
            <Download size={13} />
            <span>Exportar CSV</span>
          </button>
          <button type="button" onClick={onNewProduct}
            className="relative group inline-flex items-center gap-1.5 rounded-3 bg-gradient-to-r from-[#0a0f1d] via-[#111827] to-[#0a0f1d] py-1.5 px-4 text-[9pt] font-semibold text-white border border-slate-800 shadow-md shadow-slate-950/20 hover:border-sky-500/50 hover:shadow-[0_0_20px_rgba(0,229,255,0.2)] active:scale-[0.99] transition-all cursor-pointer">
            <Plus size={14} />
            <span>Novo Produto</span>
          </button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <input type="text" placeholder="Buscar por descrição, EAN, código, marca ou NCM..."
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            className="h-8.5 w-full rounded-3 border border-border bg-surface pl-8 pr-3 text-[9pt] text-fg-primary placeholder:text-fg-muted focus:border-accent-9 focus:ring-1 focus:ring-accent-9" />
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[9pt]">
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-8.5 rounded-3 border border-border bg-surface px-2.5 text-[9pt] text-fg-primary focus:border-accent-9">
            <option value="todos">Todas Categorias ({categories.length})</option>
            {categories.filter(c => c.ativo).map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8.5 rounded-3 border border-border bg-surface px-2.5 text-[9pt] text-fg-primary focus:border-accent-9">
            <option value="todos">Todos os Status</option>
            <option value="ativos">Apenas Ativos</option>
            <option value="inativos">Apenas Inativos</option>
          </select>
          <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}
            className="h-8.5 rounded-3 border border-border bg-surface px-2.5 text-[9pt] text-fg-primary focus:border-accent-9">
            <option value="todos">Todo Estoque</option>
            <option value="baixo">Abaixo do Mínimo</option>
            <option value="normal">Estoque Normal</option>
          </select>
        </div>
      </div>

      {/* Grid Table */}
      <div className="overflow-x-auto rounded-4 border border-border bg-surface shadow-sm">
        <table className="w-full text-left text-[9pt]">
          <thead>
            <tr className="border-b border-border/70 bg-surface-subtle text-[9pt] font-bold uppercase tracking-wider text-fg-muted">
              <th className="py-2.5 px-3 w-16">Cód</th>
              <th className="py-2.5 px-3">Descrição do Produto</th>
              <th className="py-2.5 px-3">Categoria</th>
              <th className="py-2.5 px-3 text-center">Estoque</th>
              <th className="py-2.5 px-3 text-right">P. Custo</th>
              <th className="py-2.5 px-3 text-right">P. Venda</th>
              <th className="py-2.5 px-3 text-center">Status</th>
              <th className="py-2.5 px-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40 text-[9pt]">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-3 px-3"><div className="h-3.5 w-10 bg-brand-200/60 rounded" /></td>
                  <td className="py-3 px-3"><div className="h-3.5 w-52 bg-brand-200/60 rounded mb-1" /><div className="h-2.5 w-20 bg-brand-200/40 rounded" /></td>
                  <td className="py-3 px-3"><div className="h-3.5 w-24 bg-brand-200/60 rounded" /></td>
                  <td className="py-3 px-3 text-center"><div className="h-3.5 w-16 bg-brand-200/60 rounded mx-auto" /></td>
                  <td className="py-3 px-3 text-right"><div className="h-3.5 w-20 bg-brand-200/60 rounded ml-auto" /></td>
                  <td className="py-3 px-3 text-right"><div className="h-3.5 w-20 bg-brand-200/60 rounded ml-auto" /></td>
                  <td className="py-3 px-3 text-center"><div className="h-4 w-14 bg-brand-200/60 rounded-full mx-auto" /></td>
                  <td className="py-3 px-3 text-right"><div className="h-4 w-16 bg-brand-200/60 rounded ml-auto" /></td>
                </tr>
              ))
            ) : paginatedProducts.length > 0 ? (
              paginatedProducts.map((product) => {
                const stockStatus = getStockStatus(product);
                const catName = product.categoriaId ? categoryMap.get(product.categoriaId) : null;
                const estoqueAtual = parseFloat(String(product.estoqueAtual || '0'));

                return (
                  <tr key={product.id} className="hover:bg-brand-50/80 transition-colors group text-[9pt]">
                    <td className="py-2.5 px-3 font-mono font-bold text-fg-muted whitespace-nowrap">
                      #{product.codigo}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 items-center justify-center rounded-2 bg-accent-9/10 text-accent-9 shrink-0">
                          <Cpu size={14} />
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-fg-primary text-[9pt] uppercase truncate block max-w-[320px]">
                            {product.descricao}
                          </span>
                          <div className="flex items-center gap-2 text-[8.5pt] text-fg-muted">
                            {product.codigoEan && <span className="font-mono">EAN: {product.codigoEan}</span>}
                            {product.marca && <span>• {product.marca}</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {catName ? (
                        <span className="inline-flex items-center rounded-full bg-brand-100 px-2 py-0.5 text-[8.5pt] font-semibold text-fg-secondary">
                          {catName}
                        </span>
                      ) : (
                        <span className="text-fg-muted italic text-[8.5pt]">—</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <span className={cn(
                        'font-bold',
                        stockStatus === 'baixo' ? 'text-amber-600' : 'text-fg-primary',
                      )}>
                        {estoqueAtual.toFixed(0)} {product.unidadeMedida}
                      </span>
                      {stockStatus === 'baixo' && (
                        <span className="block text-[8pt] text-amber-500 font-semibold">
                          Mín: {parseFloat(String(product.estoqueMinimo || '0')).toFixed(0)}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-fg-muted whitespace-nowrap">
                      {formatCurrencyBRL(product.precoCusto)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-accent-9 whitespace-nowrap">
                      {formatCurrencyBRL(product.precoVenda)}
                    </td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      {!product.ativo ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2 py-0.5 text-[8.5pt] font-bold text-rose-600 dark:text-rose-400">
                          <Ban size={10} /> Inativo
                        </span>
                      ) : stockStatus === 'baixo' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[8.5pt] font-bold text-amber-600 dark:text-amber-400">
                          <AlertTriangle size={10} /> Estoque Baixo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[8.5pt] font-bold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 size={10} /> Ativo
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <button type="button" onClick={() => onEditProduct(product)}
                          className="inline-flex items-center gap-1 rounded px-2 py-1 text-[8.5pt] font-semibold text-fg-secondary hover:text-accent-9 hover:bg-brand-100 transition-colors cursor-pointer"
                          title="Editar Produto">
                          <Edit2 size={12} /><span>Editar</span>
                        </button>
                        <button type="button" onClick={() => onInactivateProduct(product)}
                          className={cn(
                            'inline-flex items-center gap-1 rounded px-2 py-1 text-[8.5pt] font-semibold transition-colors cursor-pointer',
                            product.ativo ? 'text-rose-600 hover:bg-rose-500/10' : 'text-emerald-600 hover:bg-emerald-500/10',
                          )}
                          title={product.ativo ? 'Inativar Produto' : 'Reativar Produto'}>
                          {product.ativo ? <Ban size={12} /> : <UserCheck size={12} />}
                          <span>{product.ativo ? 'Inativar' : 'Reativar'}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className="py-12 text-center text-[9pt] text-fg-muted">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Package size={32} className="text-fg-muted/40" />
                    <p className="font-semibold text-fg-primary">Nenhum produto encontrado</p>
                    <p className="text-xs text-fg-muted">
                      Tente ajustar os filtros ou clique em &quot;Novo Produto&quot; para cadastrar.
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
          <span>Exibindo <strong>{paginatedProducts.length}</strong> de <strong>{filteredProducts.length}</strong> produtos filtrados (Total: <strong>{products.length}</strong>)</span>
          <span className="inline-block h-1 w-1 rounded-full bg-border" />
          <span>Página <strong>{currentPage}</strong> de <strong>{totalPages}</strong> (20 por página)</span>
          <span className="inline-block h-1 w-1 rounded-full bg-border" />
          <span>Fonte: <code>public.produtos</code></span>
        </div>
        <span>Ordenação: <strong>Mais recentes primeiro</strong></span>
      </div>
    </div>
  );
}

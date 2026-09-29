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
  Cpu,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { Produto } from '@/db/schema/produtos';
import type { CategoriaProduto } from '@/db/schema/produtos';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';
import PremiumRibbon from '@/components/shadcn-space/pagination/pagination-02';
import { Button } from '@/components/ui/button';

export type ProductSortField = 'descricao' | 'estoque' | 'precoCusto' | 'precoVenda' | 'totalEstoque' | null;
export type SortDirection = 'asc' | 'desc';

export interface ProductTableProps {
  products: Produto[];
  categories: CategoriaProduto[];
  isLoading: boolean;
  isRefreshing: boolean;
  isRealtimeActive?: boolean;
  highlightedProductId?: string | null;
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
  isRealtimeActive,
  highlightedProductId,
  onRefresh,
  onNewProduct,
  onEditProduct,
  onInactivateProduct,
}: ProductTableProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState<string>('todos');
  const [statusFilter, setStatusFilter] = React.useState<string>('todos');
  const [stockFilter, setStockFilter] = React.useState<string>('todos');

  const [sortField, setSortField] = React.useState<ProductSortField>(null);
  const [sortDirection, setSortDirection] = React.useState<SortDirection>('asc');

  const [currentPage, setCurrentPage] = React.useState(1);
  const PAGE_SIZE = 20;

  // Mapa de categorias para lookup rápido
  const categoryMap = React.useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.id, c.nome));
    return map;
  }, [categories]);

  const handleSort = (field: ProductSortField) => {
    if (sortField === field) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        setSortField(null);
        setSortDirection('asc');
      }
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, categoryFilter, statusFilter, stockFilter, sortField, sortDirection]);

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

  // Ordenação
  const sortedProducts = React.useMemo(() => {
    if (!sortField) return filteredProducts;

    return [...filteredProducts].sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case 'descricao': {
          const descA = a.descricao || '';
          const descB = b.descricao || '';
          comparison = descA.localeCompare(descB, 'pt-BR', { sensitivity: 'base' });
          break;
        }
        case 'estoque': {
          const estA = parseFloat(String(a.estoqueAtual || '0'));
          const estB = parseFloat(String(b.estoqueAtual || '0'));
          comparison = estA - estB;
          break;
        }
        case 'precoCusto': {
          const custoA = parseFloat(String(a.precoCusto || '0'));
          const custoB = parseFloat(String(b.precoCusto || '0'));
          comparison = custoA - custoB;
          break;
        }
        case 'precoVenda': {
          const vendaA = parseFloat(String(a.precoVenda || '0'));
          const vendaB = parseFloat(String(b.precoVenda || '0'));
          comparison = vendaA - vendaB;
          break;
        }
        case 'totalEstoque': {
          const estA = parseFloat(String(a.estoqueAtual || '0'));
          const vendaA = parseFloat(String(a.precoVenda || '0'));
          const totalA = estA * vendaA;

          const estB = parseFloat(String(b.estoqueAtual || '0'));
          const vendaB = parseFloat(String(b.precoVenda || '0'));
          const totalB = estB * vendaB;

          comparison = totalA - totalB;
          break;
        }
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [filteredProducts, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / PAGE_SIZE));

  React.useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  // Posicionar e fazer scroll suave até o registro alterado/salvo
  React.useEffect(() => {
    if (!highlightedProductId) return;

    const index = sortedProducts.findIndex((p) => p.id === highlightedProductId);
    if (index !== -1) {
      const targetPage = Math.floor(index / PAGE_SIZE) + 1;
      if (currentPage !== targetPage) {
        setCurrentPage(targetPage);
      }

      // Aguarda renderização da página/linha no DOM e executa scrollIntoView centralizado
      const timer = setTimeout(() => {
        const element = document.getElementById(`product-row-${highlightedProductId}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 150);

      return () => clearTimeout(timer);
    }
  }, [highlightedProductId, sortedProducts, currentPage]);

  const paginatedProducts = React.useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return sortedProducts.slice(start, start + PAGE_SIZE);
  }, [sortedProducts, currentPage]);

  // Exportar CSV
  const handleExportCSV = () => {
    if (sortedProducts.length === 0) return;
    const headers = [
      'Codigo',
      'EAN',
      'Descricao',
      'Categoria',
      'Unidade',
      'Preco_Custo',
      'Preco_Venda',
      'Margem_Lucro_Pct',
      'Estoque_Atual',
      'Valor_Total_Estoque',
      'Estoque_Minimo',
      'Estoque_Compra',
      'Estoque_Farmacia',
      'Estoque_Tester',
      'Marca',
      'NCM',
    ];
    const rows = sortedProducts.map((p) => {
      const precoCusto = parseFloat(String(p.precoCusto || '0'));
      const precoVenda = parseFloat(String(p.precoVenda || '0'));
      const estoqueAtual = parseFloat(String(p.estoqueAtual || '0'));
      const totalEstoque = estoqueAtual * precoVenda;

      const margemStored = parseFloat(String(p.margemLucro || '0'));
      let margem = 0;
      if (!isNaN(margemStored) && margemStored !== 0) {
        margem = margemStored;
      } else if (!isNaN(precoCusto) && precoCusto > 0 && !isNaN(precoVenda) && precoVenda > 0) {
        margem = ((precoVenda - precoCusto) / precoCusto) * 100;
      }

      return [
        p.codigo,
        p.codigoEan || '',
        `"${p.descricao.replace(/"/g, '""')}"`,
        `"${(p.categoriaId ? categoryMap.get(p.categoriaId) || '' : '').replace(/"/g, '""')}"`,
        p.unidadeMedida,
        p.precoCusto || '0.00',
        p.precoVenda || '0.00',
        `${margem.toFixed(2)}%`,
        p.estoqueAtual || '0',
        totalEstoque.toFixed(2),
        p.estoqueMinimo || '0',
        p.estoqueCompra || '0',
        p.estoqueFarmacia || '0',
        p.estoqueTester || '0',
        `"${(p.marca || '').replace(/"/g, '""')}"`,
        p.ncm || '',
      ];
    });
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-surface border border-border/80 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
            <Package size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-sans text-sm font-bold text-fg-primary tracking-tight">
                Cadastro Geral de Produtos
              </h3>
              {isRealtimeActive && (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 animate-pulse">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Tempo Real
                </span>
              )}
            </div>
            <p className="text-xs text-fg-muted mt-0.5">
              Catálogo de peças, periféricos, serviços, precificação e dados fiscais.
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
            disabled={filteredProducts.length === 0}
          >
            <Download size={13} />
            <span>Exportar CSV</span>
          </Button>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onNewProduct}
          >
            <Plus size={14} />
            <span>Novo Produto</span>
          </Button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <input
            type="text"
            placeholder="Buscar por descrição, EAN, código, marca ou NCM..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-9 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-fg-primary placeholder:text-fg-muted focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
          >
            <option value="todos">Todas Categorias ({categories.length})</option>
            {categories.filter(c => c.ativo).map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
          >
            <option value="todos">Todos os Status</option>
            <option value="ativos">Apenas Ativos</option>
            <option value="inativos">Apenas Inativos</option>
          </select>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
          >
            <option value="todos">Todo Estoque</option>
            <option value="baixo">Abaixo do Mínimo</option>
            <option value="normal">Estoque Normal</option>
          </select>
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-border/80 bg-surface shadow-xs">
        <table className="w-full text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-border/80 bg-surface-subtle text-xs font-bold uppercase tracking-wider text-fg-secondary">
              <th className="py-2.5 px-3.5 w-16">Cód</th>
              <th className="py-2.5 px-3.5">
                <button
                  type="button"
                  onClick={() => handleSort('descricao')}
                  className="group inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-fg-secondary hover:text-[#C7A05D] transition-colors cursor-pointer"
                  title="Ordenar por Descrição"
                >
                  <span>Descrição do Produto</span>
                  {sortField === 'descricao' ? (
                    sortDirection === 'asc' ? (
                      <ArrowUp size={13} className="text-[#C7A05D]" />
                    ) : (
                      <ArrowDown size={13} className="text-[#C7A05D]" />
                    )
                  ) : (
                    <ArrowUpDown size={12} className="text-fg-muted/40 group-hover:text-fg-muted transition-colors" />
                  )}
                </button>
              </th>
              <th className="py-2.5 px-3.5">Categoria</th>
              <th className="py-2.5 px-3.5 text-center">
                <button
                  type="button"
                  onClick={() => handleSort('estoque')}
                  className="group inline-flex items-center justify-center gap-1.5 font-bold uppercase tracking-wider text-fg-secondary hover:text-[#C7A05D] transition-colors cursor-pointer mx-auto"
                  title="Ordenar por Estoque"
                >
                  <span>Estoque</span>
                  {sortField === 'estoque' ? (
                    sortDirection === 'asc' ? (
                      <ArrowUp size={13} className="text-[#C7A05D]" />
                    ) : (
                      <ArrowDown size={13} className="text-[#C7A05D]" />
                    )
                  ) : (
                    <ArrowUpDown size={12} className="text-fg-muted/40 group-hover:text-fg-muted transition-colors" />
                  )}
                </button>
              </th>
              <th className="py-2.5 px-3.5 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('precoCusto')}
                  className="group inline-flex items-center justify-end gap-1.5 font-bold uppercase tracking-wider text-fg-secondary hover:text-[#C7A05D] transition-colors cursor-pointer ml-auto"
                  title="Ordenar por Preço de Custo"
                >
                  <span>P. Custo</span>
                  {sortField === 'precoCusto' ? (
                    sortDirection === 'asc' ? (
                      <ArrowUp size={13} className="text-[#C7A05D]" />
                    ) : (
                      <ArrowDown size={13} className="text-[#C7A05D]" />
                    )
                  ) : (
                    <ArrowUpDown size={12} className="text-fg-muted/40 group-hover:text-fg-muted transition-colors" />
                  )}
                </button>
              </th>
              <th className="py-2.5 px-3.5 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('precoVenda')}
                  className="group inline-flex items-center justify-end gap-1.5 font-bold uppercase tracking-wider text-fg-secondary hover:text-[#C7A05D] transition-colors cursor-pointer ml-auto"
                  title="Ordenar por Preço de Venda"
                >
                  <span>P. Venda</span>
                  {sortField === 'precoVenda' ? (
                    sortDirection === 'asc' ? (
                      <ArrowUp size={13} className="text-[#C7A05D]" />
                    ) : (
                      <ArrowDown size={13} className="text-[#C7A05D]" />
                    )
                  ) : (
                    <ArrowUpDown size={12} className="text-fg-muted/40 group-hover:text-fg-muted transition-colors" />
                  )}
                </button>
              </th>
              <th className="py-2.5 px-3.5 text-right">Margem (%)</th>
              <th className="py-2.5 px-3.5 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('totalEstoque')}
                  className="group inline-flex items-center justify-end gap-1.5 font-bold uppercase tracking-wider text-fg-secondary hover:text-[#C7A05D] transition-colors cursor-pointer ml-auto"
                  title="Ordenar por Total em Estoque"
                >
                  <span>Total Estoque</span>
                  {sortField === 'totalEstoque' ? (
                    sortDirection === 'asc' ? (
                      <ArrowUp size={13} className="text-[#C7A05D]" />
                    ) : (
                      <ArrowDown size={13} className="text-[#C7A05D]" />
                    )
                  ) : (
                    <ArrowUpDown size={12} className="text-fg-muted/40 group-hover:text-fg-muted transition-colors" />
                  )}
                </button>
              </th>
              <th className="py-2.5 px-3.5 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40 text-[13.5px]">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-2.5 px-3.5"><div className="h-3.5 w-10 bg-brand-200/60 rounded" /></td>
                  <td className="py-2.5 px-3.5"><div className="h-3.5 w-52 bg-brand-200/60 rounded mb-1" /><div className="h-2.5 w-20 bg-brand-200/40 rounded" /></td>
                  <td className="py-2.5 px-3.5"><div className="h-3.5 w-24 bg-brand-200/60 rounded" /></td>
                  <td className="py-2.5 px-3.5 text-center"><div className="h-3.5 w-16 bg-brand-200/60 rounded mx-auto" /></td>
                  <td className="py-2.5 px-3.5 text-right"><div className="h-3.5 w-20 bg-brand-200/60 rounded ml-auto" /></td>
                  <td className="py-2.5 px-3.5 text-right"><div className="h-3.5 w-20 bg-brand-200/60 rounded ml-auto" /></td>
                  <td className="py-2.5 px-3.5 text-right"><div className="h-3.5 w-16 bg-brand-200/60 rounded ml-auto" /></td>
                  <td className="py-2.5 px-3.5 text-right"><div className="h-3.5 w-24 bg-brand-200/60 rounded ml-auto" /></td>
                  <td className="py-2.5 px-3.5 text-right"><div className="h-4 w-16 bg-brand-200/60 rounded ml-auto" /></td>
                </tr>
              ))
            ) : paginatedProducts.length > 0 ? (
              paginatedProducts.map((product) => {
                const stockStatus = getStockStatus(product);
                const catName = product.categoriaId ? categoryMap.get(product.categoriaId) : null;
                const estoqueAtual = parseFloat(String(product.estoqueAtual || '0'));
                const estoqueCompra = parseFloat(String(product.estoqueCompra || '0'));
                const estoqueFarmacia = parseFloat(String(product.estoqueFarmacia || '0'));
                const estoqueTester = parseFloat(String(product.estoqueTester || '0'));
                const precoCusto = parseFloat(String(product.precoCusto || '0'));
                const precoVenda = parseFloat(String(product.precoVenda || '0'));
                const totalEstoqueVenda = estoqueAtual * precoVenda;

                const margemStored = parseFloat(String(product.margemLucro || '0'));
                let margem = 0;
                if (!isNaN(margemStored) && margemStored !== 0) {
                  margem = margemStored;
                } else if (!isNaN(precoCusto) && precoCusto > 0 && !isNaN(precoVenda) && precoVenda > 0) {
                  margem = ((precoVenda - precoCusto) / precoCusto) * 100;
                }

                const isHighlighted = product.id === highlightedProductId;

                return (
                  <tr
                    key={`${product.id}-${String(product.estoqueAtual)}-${String(product.precoVenda)}-${String(product.estoqueCompra)}-${String(product.estoqueFarmacia)}-${String(product.estoqueTester)}-${String(product.precoCusto)}`}
                    id={`product-row-${product.id}`}
                    className={cn(
                      'transition-all duration-300 group',
                      isHighlighted
                        ? 'bg-[#C7A05D]/20 dark:bg-[#C7A05D]/25 ring-2 ring-[#C7A05D] shadow-sm font-medium animate-pulse'
                        : 'hover:bg-brand-50/80'
                    )}
                  >
                    <td className="py-2.5 px-3.5 font-mono font-bold text-fg-secondary whitespace-nowrap">
                      #{product.codigo}
                    </td>
                    <td className="py-2.5 px-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] shrink-0 border border-[#C7A05D]/20">
                          <Cpu size={14} />
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-fg-primary uppercase truncate block max-w-[320px] text-[13.5px]">
                            {product.descricao}
                          </span>
                          <div className="flex items-center gap-2 text-xs text-fg-secondary">
                            {product.codigoEan && <span className="font-mono">EAN: {product.codigoEan}</span>}
                            {product.marca && <span>• {product.marca}</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      {catName ? (
                        <span className="inline-flex items-center rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-fg-secondary border border-border/60">
                          {catName}
                        </span>
                      ) : (
                        <span className="text-fg-muted italic text-xs">—</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                      <span className={cn(
                        'font-bold tabular-nums text-[13.5px]',
                        stockStatus === 'baixo' ? 'text-[#A86F18]' : 'text-fg-primary',
                      )}>
                        {estoqueAtual.toFixed(0)} {product.unidadeMedida}
                      </span>
                      {stockStatus === 'baixo' && (
                        <span className="block text-[11px] text-[#A86F18] font-semibold">
                          Mín: {parseFloat(String(product.estoqueMinimo || '0')).toFixed(0)}
                        </span>
                      )}
                      {(estoqueCompra > 0 || estoqueFarmacia > 0 || estoqueTester > 0) && (
                        <span className="block text-[11px] text-fg-secondary">
                          {[
                            estoqueCompra > 0 ? `Comprado: ${estoqueCompra.toFixed(0)}` : null,
                            estoqueFarmacia > 0 ? `Farmácia: ${estoqueFarmacia.toFixed(0)}` : null,
                            estoqueTester > 0 ? `Tester: ${estoqueTester.toFixed(0)}` : null,
                          ].filter(Boolean).join(' • ')}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3.5 text-right font-mono font-medium text-fg-secondary whitespace-nowrap tabular-nums text-[13px]">
                      {formatCurrencyBRL(product.precoCusto)}
                    </td>
                    <td className="py-2.5 px-3.5 text-right font-mono font-bold text-[#C7A05D] whitespace-nowrap tabular-nums text-[13.5px]">
                      {formatCurrencyBRL(product.precoVenda)}
                    </td>
                    <td className="py-2.5 px-3.5 text-right font-mono font-semibold whitespace-nowrap tabular-nums text-[13px]">
                      {margem > 0 ? (
                        <span className="text-[#2E7D5B]">+{margem.toFixed(2)}%</span>
                      ) : margem < 0 ? (
                        <span className="text-[#B44242]">{margem.toFixed(2)}%</span>
                      ) : (
                        <span className="text-fg-muted">{margem.toFixed(2)}%</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3.5 text-right font-mono font-bold text-fg-primary whitespace-nowrap tabular-nums text-[13.5px]">
                      {formatCurrencyBRL(totalEstoqueVenda)}
                    </td>
                    <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onEditProduct(product)}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-fg-secondary hover:text-[#C7A05D] hover:bg-brand-100 transition-colors cursor-pointer"
                          title="Editar Produto"
                        >
                          <Edit2 size={12} />
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onInactivateProduct(product)}
                          className={cn(
                            'inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer',
                            product.ativo ? 'text-[#B44242] hover:bg-[#B44242]/10' : 'text-[#2E7D5B] hover:bg-[#2E7D5B]/10',
                          )}
                          title={product.ativo ? 'Inativar Produto' : 'Reativar Produto'}
                        >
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
                <td colSpan={9} className="py-12 text-center text-xs text-fg-muted">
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

      {/* Mobile Card List View (< 768px) */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="p-4 rounded-xl border border-border bg-surface animate-pulse space-y-3">
              <div className="h-4 w-32 bg-brand-200/60 rounded" />
              <div className="h-3 w-48 bg-brand-200/40 rounded" />
              <div className="h-3 w-24 bg-brand-200/40 rounded" />
            </div>
          ))
        ) : paginatedProducts.length > 0 ? (
          paginatedProducts.map((product) => {
            const stockStatus = getStockStatus(product);
            const catName = product.categoriaId ? categoryMap.get(product.categoriaId) : null;
            const estoqueAtual = parseFloat(String(product.estoqueAtual || '0'));
            const estoqueCompra = parseFloat(String(product.estoqueCompra || '0'));
            const estoqueFarmacia = parseFloat(String(product.estoqueFarmacia || '0'));
            const estoqueTester = parseFloat(String(product.estoqueTester || '0'));
            const precoCusto = parseFloat(String(product.precoCusto || '0'));
            const precoVenda = parseFloat(String(product.precoVenda || '0'));
            const totalEstoqueVenda = estoqueAtual * precoVenda;

            const margemStored = parseFloat(String(product.margemLucro || '0'));
            let margem = 0;
            if (!isNaN(margemStored) && margemStored !== 0) {
              margem = margemStored;
            } else if (!isNaN(precoCusto) && precoCusto > 0 && !isNaN(precoVenda) && precoVenda > 0) {
              margem = ((precoVenda - precoCusto) / precoCusto) * 100;
            }

            return (
              <div
                key={product.id}
                className="p-4 rounded-xl border border-border/80 bg-surface shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] shrink-0 border border-[#C7A05D]/20">
                      <Cpu size={14} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs text-fg-primary uppercase truncate">
                        {product.descricao}
                      </h4>
                      <div className="flex items-center gap-2 text-[11px] text-fg-muted">
                        <span className="font-mono">#{product.codigo}</span>
                        {catName && <span>• {catName}</span>}
                      </div>
                    </div>
                  </div>
                  {!product.ativo ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#B44242]/10 px-2 py-0.5 text-[10px] font-bold text-[#B44242] border border-[#B44242]/20 shrink-0">
                      <Ban size={10} /> Inativo
                    </span>
                  ) : stockStatus === 'baixo' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#A86F18]/10 px-2 py-0.5 text-[10px] font-bold text-[#A86F18] border border-[#A86F18]/20 shrink-0">
                      <AlertTriangle size={10} /> Baixo
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#2E7D5B]/10 px-2 py-0.5 text-[10px] font-bold text-[#2E7D5B] border border-[#2E7D5B]/20 shrink-0">
                      <CheckCircle2 size={10} /> Ativo
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-border/40">
                  <div>
                    <span className="text-fg-muted block">Estoque:</span>
                    <span className="font-bold text-fg-primary">{estoqueAtual.toFixed(0)} {product.unidadeMedida}</span>
                  </div>
                  <div>
                    <span className="text-fg-muted block">Total Estoque:</span>
                    <span className="font-mono font-bold text-fg-primary tabular-nums">{formatCurrencyBRL(totalEstoqueVenda)}</span>
                  </div>
                  <div>
                    <span className="text-fg-muted block">Preço Venda:</span>
                    <span className="font-mono font-bold text-[#C7A05D] tabular-nums">{formatCurrencyBRL(product.precoVenda)}</span>
                  </div>
                  <div>
                    <span className="text-fg-muted block">Margem Lucro:</span>
                    <span className="font-mono font-semibold text-[#2E7D5B] tabular-nums">
                      {margem > 0 ? `+${margem.toFixed(2)}%` : `${margem.toFixed(2)}%`}
                    </span>
                  </div>
                  <div>
                    <span className="text-fg-muted block">Preço Custo:</span>
                    <span className="font-mono text-fg-muted tabular-nums">{formatCurrencyBRL(product.precoCusto)}</span>
                  </div>
                  <div>
                    <span className="text-fg-muted block">Marca:</span>
                    <span className="text-fg-secondary">{product.marca || 'Não inf.'}</span>
                  </div>
                  {estoqueCompra > 0 && (
                    <div>
                      <span className="text-fg-muted block">Total Comprado:</span>
                      <span className="font-bold text-fg-primary">{estoqueCompra.toFixed(0)} {product.unidadeMedida}</span>
                    </div>
                  )}
                  {(estoqueFarmacia > 0 || estoqueTester > 0) && (
                    <>
                      <div>
                        <span className="text-fg-muted block">Na Farmácia:</span>
                        <span className="font-bold text-fg-primary">{estoqueFarmacia.toFixed(0)} {product.unidadeMedida}</span>
                      </div>
                      <div>
                        <span className="text-fg-muted block">Em Tester:</span>
                        <span className="font-bold text-fg-primary">{estoqueTester.toFixed(0)} {product.unidadeMedida}</span>
                      </div>
                    </>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/40">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onEditProduct(product)}
                  >
                    <Edit2 size={12} />
                    <span>Editar</span>
                  </Button>
                  <Button
                    type="button"
                    variant={product.ativo ? 'destructive' : 'outline'}
                    size="sm"
                    onClick={() => onInactivateProduct(product)}
                  >
                    {product.ativo ? <Ban size={12} /> : <UserCheck size={12} />}
                    <span>{product.ativo ? 'Inativar' : 'Reativar'}</span>
                  </Button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-8 text-center rounded-xl border border-border bg-surface text-fg-muted text-xs">
            Nenhum produto encontrado.
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-end py-2">
          <PremiumRibbon activePage={currentPage} totalPages={totalPages} onPageChange={(page) => setCurrentPage(page)} />
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-fg-muted pt-2 border-t border-border/50 gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span>Exibindo <strong>{paginatedProducts.length}</strong> de <strong>{sortedProducts.length}</strong> produtos filtrados (Total: <strong>{products.length}</strong>)</span>
          <span className="inline-block h-1 w-1 rounded-full bg-border" />
          <span>Página <strong>{currentPage}</strong> de <strong>{totalPages}</strong> (20 por página)</span>
        </div>
        <span>
          Ordenação:{' '}
          <strong>
            {sortField === 'descricao'
              ? `Descrição (${sortDirection === 'asc' ? 'A → Z' : 'Z → A'})`
              : sortField === 'estoque'
              ? `Estoque (${sortDirection === 'asc' ? 'Menor → Maior' : 'Maior → Menor'})`
              : sortField === 'precoCusto'
              ? `P. Custo (${sortDirection === 'asc' ? 'Menor → Maior' : 'Maior → Menor'})`
              : sortField === 'precoVenda'
              ? `P. Venda (${sortDirection === 'asc' ? 'Menor → Maior' : 'Maior → Menor'})`
              : sortField === 'totalEstoque'
              ? `Total Estoque (${sortDirection === 'asc' ? 'Menor → Maior' : 'Maior → Menor'})`
              : 'Mais recentes primeiro'}
          </strong>
        </span>
      </div>
    </div>
  );
}

'use client';

import * as React from 'react';
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Boxes,
  X,
  Package,
  Printer,
  Luggage,
} from 'lucide-react';
import type { PosicaoEstoqueItem } from '@/app/actions/posicao-estoque';
import { Button } from '@/components/ui/button';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';
import { generatePosicaoEstoquePdf } from '@/lib/utils/posicao-estoque-pdf';
import { ModalSaidaVenda } from './modal-saida-venda';
import { cn } from '@/lib/utils/cn';

interface PosicaoEstoqueTableProps {
  items: PosicaoEstoqueItem[];
  isLoading: boolean;
  isRefreshing: boolean;
  onRefresh: () => void;
}

type SortField =
  | 'descricao'
  | 'estoqueAtual'
  | 'estoqueCompra'
  | 'estoqueFarmacia'
  | 'estoqueTester'
  | 'precoVenda'
  | 'dataUltimaCompra'
  | 'dataUltimaVenda';

type SortDirection = 'asc' | 'desc';

function formatDateBR(dateStr: string | null): string {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

export function PosicaoEstoqueTable({
  items,
  isLoading,
  isRefreshing,
  onRefresh,
}: PosicaoEstoqueTableProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [sortField, setSortField] = React.useState<SortField>('descricao');
  const [sortDirection, setSortDirection] = React.useState<SortDirection>('asc');
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(15);
  const [isModalSaidaOpen, setIsModalSaidaOpen] = React.useState(false);

  // Filtragem
  const filteredItems = React.useMemo(() => {
    if (!searchTerm.trim()) return items;
    const term = searchTerm.toLowerCase().trim();
    return items.filter((item) => {
      const desc = item.descricao.toLowerCase();
      const cod = String(item.codigo || '');
      const ean = (item.codigoEan || '').toLowerCase();
      return desc.includes(term) || cod.includes(term) || ean.includes(term);
    });
  }, [items, searchTerm]);

  // Ordenação
  const sortedItems = React.useMemo(() => {
    const list = [...filteredItems];
    list.sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (sortField === 'dataUltimaCompra' || sortField === 'dataUltimaVenda') {
        const timeA = valA ? new Date(valA).getTime() : 0;
        const timeB = valB ? new Date(valB).getTime() : 0;
        return sortDirection === 'asc' ? timeA - timeB : timeB - timeA;
      }

      if (typeof valA === 'string') {
        return sortDirection === 'asc'
          ? valA.localeCompare(valB, 'pt-BR', { sensitivity: 'base' })
          : valB.localeCompare(valA, 'pt-BR', { sensitivity: 'base' });
      }

      valA = Number(valA || 0);
      valB = Number(valB || 0);
      return sortDirection === 'asc' ? valA - valB : valB - valA;
    });
    return list;
  }, [filteredItems, sortField, sortDirection]);

  // Resetar página quando o filtro mudar
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, pageSize]);

  // Paginação
  const totalRecords = sortedItems.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalRecords);
  const paginatedItems = sortedItems.slice(startIndex, endIndex);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handlePrintReport = () => {
    generatePosicaoEstoquePdf({
      items: sortedItems,
      searchTerm,
      sortBy: sortField,
      sortDirection,
    });
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown size={13} className="text-fg-muted/60 ml-1 inline-block" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp size={13} className="text-[#C7A05D] ml-1 inline-block" />
    ) : (
      <ArrowDown size={13} className="text-[#C7A05D] ml-1 inline-block" />
    );
  };

  return (
    <div className="space-y-4">
      {/* Barra de Filtro e Ações */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Campo de Busca por Nome */}
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-muted pointer-events-none"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nome do produto ou código..."
            className="w-full rounded-3 border border-border bg-surface pl-10 pr-9 py-2 text-tgph-2 text-fg-primary placeholder:text-fg-muted focus:border-[#C7A05D] focus:outline-none focus:ring-1 focus:ring-[#C7A05D] transition-colors"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-muted hover:text-fg-primary p-0.5 rounded cursor-pointer"
              title="Limpar busca"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Controles de Atualização, Tamanho de Página e Impressão / PDF */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-tgph-1 text-fg-muted">
            <span>Exibir</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="rounded-2 border border-border bg-surface px-2 py-1.5 text-tgph-1 text-fg-primary focus:border-[#C7A05D] focus:outline-none cursor-pointer"
            >
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span>itens</span>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isLoading || isRefreshing}
            className="gap-1.5 text-fg-secondary cursor-pointer h-9 px-3"
            title="Atualizar dados"
          >
            <RefreshCw
              size={14}
              className={cn((isLoading || isRefreshing) && 'animate-spin text-[#C7A05D]')}
            />
            <span className="hidden sm:inline">Atualizar</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handlePrintReport}
            disabled={isLoading || isRefreshing || sortedItems.length === 0}
            className="gap-1.5 border-[#C7A05D]/50 bg-[#FBF6EA]/70 hover:bg-[#F6EACD] text-[#7C633D] dark:bg-[#C7A05D]/15 dark:text-[#EAC881] dark:hover:bg-[#C7A05D]/25 cursor-pointer h-9 px-3.5 font-semibold shadow-xs disabled:opacity-50"
            title="Imprimir relatório consolidado idêntico ao grid ou gerar PDF"
          >
            <Printer size={14} className="text-[#A3814C] dark:text-[#EAC881]" />
            <span>Imprimir / PDF</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsModalSaidaOpen(true)}
            disabled={isLoading || items.length === 0}
            className="gap-1.5 bg-[#C7A05D] hover:bg-[#B38D4A] text-white cursor-pointer h-9 px-3.5 font-semibold shadow-xs disabled:opacity-50"
            title="Abrir processo de saída de produtos para venda e viagem"
          >
            <Luggage size={15} />
            <span>Saída para Venda</span>
          </Button>
        </div>
      </div>

      {/* Tabela de Produtos */}
      <div className="overflow-hidden rounded-4 border border-border bg-surface shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-border/80 bg-surface-subtle text-xs font-bold uppercase tracking-wider text-fg-secondary">
                <th
                  onClick={() => handleSort('descricao')}
                  className="py-2.5 px-3.5 cursor-pointer hover:text-[#C7A05D] transition-colors select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Nome do Produto</span>
                    {renderSortIcon('descricao')}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('estoqueAtual')}
                  className="py-2.5 px-3.5 text-right cursor-pointer hover:text-[#C7A05D] transition-colors select-none"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Estoque Atual</span>
                    {renderSortIcon('estoqueAtual')}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('estoqueCompra')}
                  className="py-2.5 px-3.5 text-right cursor-pointer hover:text-[#C7A05D] transition-colors select-none"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Estoque Comprado</span>
                    {renderSortIcon('estoqueCompra')}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('estoqueFarmacia')}
                  className="py-2.5 px-3.5 text-right cursor-pointer hover:text-[#C7A05D] transition-colors select-none"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Estoque Farmácia</span>
                    {renderSortIcon('estoqueFarmacia')}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('estoqueTester')}
                  className="py-2.5 px-3.5 text-right cursor-pointer hover:text-[#C7A05D] transition-colors select-none"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Estoque Tester</span>
                    {renderSortIcon('estoqueTester')}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('precoVenda')}
                  className="py-2.5 px-3.5 text-right cursor-pointer hover:text-[#C7A05D] transition-colors select-none"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Preço de Venda</span>
                    {renderSortIcon('precoVenda')}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('dataUltimaCompra')}
                  className="py-2.5 px-3.5 text-center cursor-pointer hover:text-[#C7A05D] transition-colors select-none"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span>Data Últ. Compra</span>
                    {renderSortIcon('dataUltimaCompra')}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('dataUltimaVenda')}
                  className="py-2.5 px-3.5 text-center cursor-pointer hover:text-[#C7A05D] transition-colors select-none"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span>Data Últ. Venda</span>
                    {renderSortIcon('dataUltimaVenda')}
                  </div>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border/60">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-fg-muted">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <RefreshCw size={24} className="animate-spin text-[#C7A05D]" />
                      <span className="text-tgph-2 font-medium">Carregando posição de estoque...</span>
                    </div>
                  </td>
                </tr>
              ) : paginatedItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-fg-muted">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Boxes size={36} className="text-fg-muted/40 stroke-1" />
                      <p className="text-tgph-3 font-semibold text-fg-primary">
                        Nenhum produto encontrado
                      </p>
                      <p className="text-tgph-1 text-fg-muted max-w-sm">
                        {searchTerm
                          ? 'Nenhum resultado corresponde à sua pesquisa.'
                          : 'Não há produtos cadastrados no sistema.'}
                      </p>
                      {searchTerm && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSearchTerm('')}
                          className="mt-2 text-tgph-1 cursor-pointer"
                        >
                          Limpar filtro de busca
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedItems.map((item, index) => {
                  const isLowStock = item.estoqueAtual <= 0;

                  return (
                    <tr
                      key={item.id}
                      className={cn(
                        'transition-colors hover:bg-[#F1EFEA]/60 dark:hover:bg-[#1D1914]/60',
                        index % 2 === 1 && 'bg-[#FAF9F5]/50 dark:bg-[#141210]/30'
                      )}
                    >
                      {/* Nome do Produto */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-2 bg-[#F1EFEA] dark:bg-[#1D1914] text-[#C7A05D] border border-border/80">
                            <Package size={16} />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-fg-primary truncate max-w-[280px] lg:max-w-[340px]" title={item.descricao}>
                              {item.descricao}
                            </p>
                            <div className="flex items-center gap-2 text-tgph-1 text-fg-muted mt-0.5">
                              {item.codigo && (
                                <span className="font-mono text-[11px] bg-border/40 px-1.5 py-0.2 rounded">
                                  #{item.codigo}
                                </span>
                              )}
                              <span>UN: {item.unidadeMedida}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Estoque Atual */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex flex-col items-end">
                          <span
                            className={cn(
                              'font-bold text-tgph-2 tabular-nums',
                              isLowStock
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-fg-primary font-semibold'
                            )}
                          >
                            {item.estoqueAtual.toLocaleString('pt-BR', {
                              minimumFractionDigits: 0,
                              maximumFractionDigits: 3,
                            })}
                          </span>
                          {isLowStock ? (
                            <span className="text-[10px] font-semibold text-rose-600 bg-rose-500/10 px-1.5 py-0.2 rounded mt-0.5">
                              Zerado
                            </span>
                          ) : (
                            <span className="text-[10px] text-fg-muted">físico</span>
                          )}
                        </div>
                      </td>

                      {/* Estoque Comprado */}
                      <td className="py-3 px-4 text-right">
                        <span className="tabular-nums text-fg-secondary font-medium">
                          {item.estoqueCompra.toLocaleString('pt-BR', {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 3,
                          })}
                        </span>
                      </td>

                      {/* Estoque Farmácia */}
                      <td className="py-3 px-4 text-right">
                        <span className="tabular-nums text-fg-secondary font-medium">
                          {item.estoqueFarmacia.toLocaleString('pt-BR', {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 3,
                          })}
                        </span>
                      </td>

                      {/* Estoque Tester */}
                      <td className="py-3 px-4 text-right">
                        <span className="tabular-nums text-fg-secondary font-medium">
                          {item.estoqueTester.toLocaleString('pt-BR', {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 3,
                          })}
                        </span>
                      </td>

                      {/* Preço de Venda */}
                      <td className="py-3 px-4 text-right">
                        <span className="font-semibold text-fg-primary tabular-nums">
                          {formatCurrencyBRL(item.precoVenda)}
                        </span>
                      </td>

                      {/* Data Última Compra */}
                      <td className="py-3 px-4 text-center">
                        <span className="text-tgph-1 text-fg-secondary tabular-nums">
                          {formatDateBR(item.dataUltimaCompra)}
                        </span>
                      </td>

                      {/* Data Última Venda */}
                      <td className="py-3 px-4 text-center">
                        <span className="text-tgph-1 text-fg-secondary tabular-nums">
                          {formatDateBR(item.dataUltimaVenda)}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Rodapé da Paginação */}
        {!isLoading && totalRecords > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-[#FAF9F5]/70 dark:bg-[#141210]/60 border-t border-border/80 text-tgph-1 text-fg-muted">
            <div>
              Mostrando <span className="font-semibold text-fg-primary">{startIndex + 1}</span> a{' '}
              <span className="font-semibold text-fg-primary">{endIndex}</span> de{' '}
              <span className="font-semibold text-fg-primary">{totalRecords}</span> produtos
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className="h-8 w-8 p-0 cursor-pointer disabled:opacity-40"
                title="Primeira página"
              >
                <ChevronsLeft size={14} />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="h-8 w-8 p-0 cursor-pointer disabled:opacity-40"
                title="Página anterior"
              >
                <ChevronLeft size={14} />
              </Button>

              <span className="px-2 text-tgph-1 font-medium text-fg-primary">
                Página {currentPage} de {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="h-8 w-8 p-0 cursor-pointer disabled:opacity-40"
                title="Próxima página"
              >
                <ChevronRight size={14} />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
                className="h-8 w-8 p-0 cursor-pointer disabled:opacity-40"
                title="Última página"
              >
                <ChevronsRight size={14} />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Modal de Saída de Produto para Venda / Viagem */}
      <ModalSaidaVenda
        isOpen={isModalSaidaOpen}
        onClose={() => setIsModalSaidaOpen(false)}
        produtos={items}
      />
    </div>
  );
}

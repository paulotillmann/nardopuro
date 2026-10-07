'use client';

import * as React from 'react';
import {
  Package,
  Calendar,
  DollarSign,
  ArrowUpDown,
  Eye,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import type { ComissaoItemRow } from './types';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';
import PremiumRibbon from '@/components/shadcn-space/pagination/pagination-02';

interface ComissoesDetalheViewProps {
  items: ComissaoItemRow[];
  onOpenItensModal: (row: ComissaoItemRow) => void;
}

type SortField =
  | 'dataLiquidacao'
  | 'documento'
  | 'vendedorNome'
  | 'clienteNome'
  | 'valorPagoTitulo'
  | 'custoProporcionalTitulo'
  | 'lucroBrutoTitulo'
  | 'valorComissao';

export function ComissoesDetalheView({
  items,
  onOpenItensModal,
}: ComissoesDetalheViewProps) {
  const [sortField, setSortField] = React.useState<SortField>('dataLiquidacao');
  const [sortDirection, setSortDirection] = React.useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = React.useState(1);
  const PAGE_SIZE = 20;

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const sortedItems = React.useMemo(() => {
    return [...items].sort((a, b) => {
      let valA: string | number = a[sortField] ?? '';
      let valB: string | number = b[sortField] ?? '';

      if (sortField === 'dataLiquidacao') {
        const timeA = a.dataLiquidacao ? new Date(a.dataLiquidacao).getTime() : 0;
        const timeB = b.dataLiquidacao ? new Date(b.dataLiquidacao).getTime() : 0;
        return sortDirection === 'asc' ? timeA - timeB : timeB - timeA;
      }

      if (typeof valA === 'string' && typeof valB === 'string') {
        return sortDirection === 'asc'
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      }

      const numA = Number(valA) || 0;
      const numB = Number(valB) || 0;
      return sortDirection === 'asc' ? numA - numB : numB - numA;
    });
  }, [items, sortField, sortDirection]);

  // Paginação
  const totalPages = Math.max(1, Math.ceil(sortedItems.length / PAGE_SIZE));
  const paginatedItems = React.useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return sortedItems.slice(start, start + PAGE_SIZE);
  }, [sortedItems, currentPage]);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [items.length]);

  // Totais consolidados da listagem filtrada
  const totalValorPago = items.reduce((acc, curr) => acc + curr.valorPagoTitulo, 0);
  const totalCusto = items.reduce((acc, curr) => acc + curr.custoProporcionalTitulo, 0);
  const totalLucro = items.reduce((acc, curr) => acc + curr.lucroBrutoTitulo, 0);
  const totalComissao = items.reduce((acc, curr) => acc + curr.valorComissao, 0);
  const margemMedia = totalValorPago > 0 ? (totalLucro / totalValorPago) * 100 : 0;

  function formatDateBR(dateVal: string | null): string {
    if (!dateVal) return '-';
    try {
      const d = new Date(dateVal);
      return isNaN(d.getTime()) ? dateVal : d.toLocaleDateString('pt-BR');
    } catch {
      return '-';
    }
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface py-16 px-4 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface-subtle text-fg-muted border border-border mb-3">
          <FileText size={24} />
        </div>
        <h3 className="text-sm font-bold text-fg-primary">
          Nenhum título encontrado
        </h3>
        <p className="text-xs text-fg-muted max-w-md mt-1">
          Tente ajustar os filtros de período, vendedor ou busca para visualizar as comissões.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      
      {/* Tabela de Detalhamento de Vendas */}
      <div className="overflow-x-auto rounded-xl border border-border/80 bg-surface shadow-xs">
        <table className="w-full text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-border/80 bg-surface-subtle text-xs font-bold uppercase tracking-wider text-fg-secondary">
              
              <th
                onClick={() => handleSort('documento')}
                className="py-2.5 px-3 cursor-pointer hover:text-fg-primary transition-colors"
              >
                <div className="flex items-center gap-1">
                  <span>Documento</span>
                  <ArrowUpDown size={12} />
                </div>
              </th>

              <th
                onClick={() => handleSort('dataLiquidacao')}
                className="py-2.5 px-3 text-center cursor-pointer hover:text-fg-primary transition-colors w-28"
              >
                <div className="flex items-center justify-center gap-1">
                  <span>Liquidação</span>
                  <ArrowUpDown size={12} />
                </div>
              </th>

              <th
                onClick={() => handleSort('vendedorNome')}
                className="py-2.5 px-3 cursor-pointer hover:text-fg-primary transition-colors"
              >
                <div className="flex items-center gap-1">
                  <span>Vendedor(a)</span>
                  <ArrowUpDown size={12} />
                </div>
              </th>

              <th
                onClick={() => handleSort('clienteNome')}
                className="py-2.5 px-3 cursor-pointer hover:text-fg-primary transition-colors"
              >
                <div className="flex items-center gap-1">
                  <span>Cliente</span>
                  <ArrowUpDown size={12} />
                </div>
              </th>

              <th className="py-2.5 px-3">Forma Pgto</th>

              <th
                onClick={() => handleSort('valorPagoTitulo')}
                className="py-2.5 px-3 text-right cursor-pointer hover:text-fg-primary transition-colors"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Valor Pago</span>
                  <ArrowUpDown size={12} />
                </div>
              </th>

              <th
                onClick={() => handleSort('custoProporcionalTitulo')}
                className="py-2.5 px-3 text-right cursor-pointer hover:text-fg-primary transition-colors"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Custo Itens</span>
                  <ArrowUpDown size={12} />
                </div>
              </th>

              <th
                onClick={() => handleSort('lucroBrutoTitulo')}
                className="py-2.5 px-3 text-right cursor-pointer hover:text-fg-primary transition-colors"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Lucro Bruto</span>
                  <ArrowUpDown size={12} />
                </div>
              </th>

              <th className="py-2.5 px-3 text-center w-20">Margem %</th>

              <th
                onClick={() => handleSort('valorComissao')}
                className="py-2.5 px-3 text-right cursor-pointer text-[#A3814C] hover:text-[#C7A05D] transition-colors"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Comissão R$</span>
                  <ArrowUpDown size={12} />
                </div>
              </th>

              <th className="py-2.5 px-3 text-right w-16">Itens</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border/40 text-[13.5px]">
            {paginatedItems.map((row) => (
              <tr key={row.contaReceberId} className="hover:bg-brand-50/50 transition-colors">
                
                {/* Documento & Parcela */}
                <td className="py-2.5 px-3 font-semibold text-fg-primary">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs">{row.documento}</span>
                    {row.totalParcelas > 1 && (
                      <span className="rounded bg-surface-subtle px-1.5 py-0.2 text-[10px] text-fg-muted border border-border">
                        {row.parcela}/{row.totalParcelas}
                      </span>
                    )}
                  </div>
                  {row.vendaNumero && (
                    <span className="text-[10px] text-fg-muted block font-mono">
                      Venda #{row.vendaNumero}
                    </span>
                  )}
                </td>

                {/* Data Liquidação */}
                <td className="py-2.5 px-3 text-center font-mono text-xs text-fg-secondary">
                  <div className="flex items-center justify-center gap-1">
                    <CheckCircle2 size={12} className="text-emerald-600 shrink-0" />
                    <span>{formatDateBR(row.dataLiquidacao)}</span>
                  </div>
                </td>

                {/* Vendedor */}
                <td className="py-2.5 px-3 font-medium text-fg-primary">
                  <div>{row.vendedorNome}</div>
                  <span className="text-[10px] text-[#A3814C] font-semibold font-mono">
                    {row.comissaoPercentual}% comissão
                  </span>
                </td>

                {/* Cliente */}
                <td className="py-2.5 px-3 text-fg-secondary max-w-[160px] truncate" title={row.clienteNome}>
                  {row.clienteNome}
                </td>

                {/* Forma Pagamento */}
                <td className="py-2.5 px-3 text-xs text-fg-muted">
                  <span className="truncate max-w-[100px] block" title={row.formaPagamentoNome || '-'}>
                    {row.formaPagamentoNome || '-'}
                  </span>
                </td>

                {/* Valor Pago */}
                <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums text-fg-primary">
                  {formatCurrencyBRL(row.valorPagoTitulo)}
                </td>

                {/* Custo Proporcional */}
                <td className="py-2.5 px-3 text-right font-mono tabular-nums text-fg-muted">
                  {formatCurrencyBRL(row.custoProporcionalTitulo)}
                </td>

                {/* Lucro Bruto */}
                <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                  {formatCurrencyBRL(row.lucroBrutoTitulo)}
                </td>

                {/* Margem % */}
                <td className="py-2.5 px-3 text-center font-mono font-semibold tabular-nums">
                  <span
                    className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      row.margemLucroPercentual >= 30
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                        : 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {row.margemLucroPercentual.toFixed(1)}%
                  </span>
                </td>

                {/* Comissão R$ */}
                <td className="py-2.5 px-3 text-right font-mono font-extrabold tabular-nums text-[#A3814C] bg-[#C7A05D]/5">
                  {formatCurrencyBRL(row.valorComissao)}
                </td>

                {/* Ação de Ver Itens */}
                <td className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => onOpenItensModal(row)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface text-fg-secondary hover:text-[#C7A05D] hover:border-[#C7A05D] transition-colors cursor-pointer"
                    title="Ver produtos e composição de custos desta venda"
                  >
                    <Package size={14} />
                  </button>
                </td>

              </tr>
            ))}
          </tbody>

          {/* Rodapé Consolidado */}
          <tfoot>
            <tr className="border-t-2 border-border bg-surface-subtle font-bold text-fg-primary text-xs">
              <td colSpan={5} className="py-3 px-3 text-right uppercase tracking-wider text-fg-muted">
                Totais da Seleção ({items.length} Títulos):
              </td>
              <td className="py-3 px-3 text-right font-mono tabular-nums text-fg-primary">
                {formatCurrencyBRL(totalValorPago)}
              </td>
              <td className="py-3 px-3 text-right font-mono tabular-nums text-fg-muted">
                {formatCurrencyBRL(totalCusto)}
              </td>
              <td className="py-3 px-3 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                {formatCurrencyBRL(totalLucro)}
              </td>
              <td className="py-3 px-3 text-center font-mono tabular-nums text-[#A3814C]">
                {margemMedia.toFixed(1)}%
              </td>
              <td className="py-3 px-3 text-right font-mono tabular-nums text-[#A3814C] bg-[#C7A05D]/10 text-sm">
                {formatCurrencyBRL(totalComissao)}
              </td>
              <td className="py-3 px-3" />
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Pagination Ribbon */}
      {totalPages > 1 && (
        <div className="flex justify-end py-2">
          <PremiumRibbon
            activePage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </div>
      )}

      {/* Rodapé Informativo */}
      <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-fg-muted pt-2 border-t border-border/50 gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span>
            Exibindo <strong>{paginatedItems.length}</strong> de <strong>{items.length}</strong> títulos liquidados
          </span>
          <span className="inline-block h-1 w-1 rounded-full bg-border" />
          <span>
            Página <strong>{currentPage}</strong> de <strong>{totalPages}</strong> ({PAGE_SIZE} por página)
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span>Ordenação: <strong>Data de liquidação</strong></span>
        </div>
      </div>

    </div>
  );
}

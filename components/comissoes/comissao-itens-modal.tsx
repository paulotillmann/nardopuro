'use client';

import * as React from 'react';
import { X, Package } from 'lucide-react';
import type { ComissaoItemRow, ComissaoVendaItem } from './types';
import { getVendaItensComissaoAction } from '@/app/actions/comissoes';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';

interface ComissaoItensModalProps {
  isOpen: boolean;
  onClose: () => void;
  row: ComissaoItemRow | null;
}

export function ComissaoItensModal({ isOpen, onClose, row }: ComissaoItensModalProps) {
  const [itens, setItens] = React.useState<ComissaoVendaItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    if (!isOpen || !row) {
      setItens([]);
      return;
    }

    if (row.itens && row.itens.length > 0) {
      setItens(row.itens);
      return;
    }

    setIsLoading(true);
    getVendaItensComissaoAction(row.vendaId)
      .then((res) => {
        if (res.success) {
          setItens(res.itens);
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [isOpen, row]);

  if (!isOpen || !row) return null;

  const totalCustoItens = itens.reduce((acc, curr) => acc + curr.custoTotalItem, 0);
  const totalVendaItens = itens.reduce((acc, curr) => acc + curr.valorTotalItem, 0);
  const lucroTotalItens = totalVendaItens - totalCustoItens;
  const margemTotalItens = totalVendaItens > 0 ? (lucroTotalItens / totalVendaItens) * 100 : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl border border-border bg-surface shadow-2xl text-fg-primary overflow-hidden">
        
        {/* Cabeçalho do Modal */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4 bg-surface-subtle">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#C7A05D]/10 border border-[#C7A05D]/20 text-[#C7A05D]">
              <Package size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-fg-primary">
                  Itens da Venda #{row.vendaNumero || row.documento}
                </h3>
                <span className="rounded-md bg-[#C7A05D]/10 border border-[#C7A05D]/20 px-2 py-0.5 text-xs font-semibold text-[#A3814C]">
                  {row.documento}
                </span>
              </div>
              <p className="text-xs text-fg-muted mt-0.5">
                Vendedor: <strong className="text-fg-primary">{row.vendedorNome}</strong> ({row.comissaoPercentual}% comissão) • Cliente: <strong className="text-fg-primary">{row.clienteNome}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-fg-muted hover:bg-surface hover:text-fg-primary transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Resumo Rápido da Venda */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-surface border-b border-border text-xs">
          <div className="rounded-lg bg-surface-subtle border border-border p-2.5">
            <span className="text-fg-muted block text-xs">Valor Total da Venda</span>
            <span className="text-sm font-bold text-fg-primary tabular-nums">
              {formatCurrencyBRL(row.valorVendaTotal)}
            </span>
          </div>
          <div className="rounded-lg bg-surface-subtle border border-border p-2.5">
            <span className="text-fg-muted block text-xs">Custo dos Produtos</span>
            <span className="text-sm font-bold text-fg-secondary tabular-nums">
              {formatCurrencyBRL(row.custoTotalVenda)}
            </span>
          </div>
          <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/20 p-2.5">
            <span className="text-emerald-700 dark:text-emerald-400 block text-xs">Lucro Bruto Real</span>
            <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {formatCurrencyBRL(row.lucroBrutoTitulo)} ({row.margemLucroPercentual.toFixed(1)}%)
            </span>
          </div>
          <div className="rounded-lg bg-[#C7A05D]/10 border border-[#C7A05D]/20 p-2.5">
            <span className="text-[#A3814C] block text-xs">Comissão Gerada</span>
            <span className="text-sm font-bold text-[#A3814C] tabular-nums">
              {formatCurrencyBRL(row.valorComissao)}
            </span>
          </div>
        </div>

        {/* Tabela de Produtos */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 text-fg-muted">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#C7A05D] border-t-transparent mb-2" />
              <p className="text-xs">Carregando composição de custos dos produtos...</p>
            </div>
          ) : itens.length === 0 ? (
            <div className="py-12 text-center text-fg-muted text-xs">
              Nenhum item encontrado para esta venda.
            </div>
          ) : (
            <div className="rounded-lg border border-border/80 overflow-hidden bg-surface">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="border-b border-border/80 bg-surface-subtle text-fg-secondary uppercase tracking-wider font-bold text-[11px]">
                    <th className="py-2 px-3">#</th>
                    <th className="py-2 px-3">Produto / Descrição</th>
                    <th className="py-2 px-3 text-center">Qtd</th>
                    <th className="py-2 px-3 text-right">Preço Venda</th>
                    <th className="py-2 px-3 text-right">Preço Custo</th>
                    <th className="py-2 px-3 text-right">Custo Total</th>
                    <th className="py-2 px-3 text-right">Lucro Item</th>
                    <th className="py-2 px-3 text-center">Margem %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 text-fg-primary">
                  {itens.map((item, idx) => (
                    <tr key={item.id || idx} className="hover:bg-surface-subtle transition-colors">
                      <td className="py-2 px-3 text-fg-muted font-mono">{idx + 1}</td>
                      <td className="py-2 px-3 font-medium text-fg-primary">
                        {item.produtoDescricao}
                      </td>
                      <td className="py-2 px-3 text-center font-mono tabular-nums text-fg-secondary">
                        {item.quantidade} {item.produtoUnidade}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-fg-primary">
                        {formatCurrencyBRL(item.precoUnitario)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-fg-muted">
                        {formatCurrencyBRL(item.precoCusto)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-fg-muted">
                        {formatCurrencyBRL(item.custoTotalItem)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                        {formatCurrencyBRL(item.lucroItem)}
                      </td>
                      <td className="py-2 px-3 text-center font-mono font-semibold tabular-nums">
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded text-[11px] font-bold ${
                            item.margemPercentual >= 30
                              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                              : 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {item.margemPercentual.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-surface-subtle font-bold border-t border-border text-fg-primary text-xs">
                    <td colSpan={3} className="py-2.5 px-3 text-right uppercase tracking-wider text-fg-muted">
                      Totais dos Produtos:
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-fg-primary">
                      {formatCurrencyBRL(totalVendaItens)}
                    </td>
                    <td className="py-2.5 px-3 text-right text-fg-muted">—</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-fg-muted">
                      {formatCurrencyBRL(totalCustoItens)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                      {formatCurrencyBRL(lucroTotalItens)}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono tabular-nums text-[#A3814C]">
                      {margemTotalItens.toFixed(1)}%
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>

        {/* Rodapé do Modal */}
        <div className="flex items-center justify-between border-t border-border px-6 py-3.5 bg-surface-subtle">
          <p className="text-xs text-fg-muted">
            💡 Comissão calculada: <strong className="text-[#A3814C]">{formatCurrencyBRL(row.valorComissao)}</strong> ({row.comissaoPercentual}% sobre o Lucro de {formatCurrencyBRL(row.lucroBrutoTitulo)})
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border bg-surface px-4 py-1.5 text-xs font-semibold text-fg-primary hover:bg-surface-subtle transition-colors cursor-pointer shadow-2xs"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
}

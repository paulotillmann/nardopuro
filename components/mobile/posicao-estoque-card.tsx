'use client';

import * as React from 'react';
import type { PosicaoEstoqueItem } from '@/app/actions/posicao-estoque';
import { Package, Calendar, ShoppingCart, Tag, Store, FlaskConical } from 'lucide-react';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';
import { cn } from '@/lib/utils/cn';

interface PosicaoEstoqueCardProps {
  item: PosicaoEstoqueItem;
}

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

export function PosicaoEstoqueCard({ item }: PosicaoEstoqueCardProps) {
  const isZeroStock = item.estoqueAtual <= 0;

  return (
    <div className="relative flex flex-col rounded-2xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] p-4 shadow-xs transition-all duration-200">
      {/* Top row: Código + Unidade + Badge Status */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#F1EFEA] dark:border-[#312B23]">
        <div className="flex items-center gap-1.5 min-w-0">
          {item.codigo && (
            <span className="font-mono text-xs font-bold text-[#7C633D] dark:text-[#EAC881] bg-[#FBF6EA] dark:bg-[#C7A05D]/15 px-2 py-0.5 rounded-md border border-[#C7A05D]/20">
              #{item.codigo}
            </span>
          )}
          <span className="text-[11px] text-[#8A857C] dark:text-[#AAA59B] font-medium">
            UN: {item.unidadeMedida}
          </span>
        </div>

        <div>
          {isZeroStock ? (
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FCECEC] dark:bg-[#B44242]/20 text-[#B44242] dark:text-[#F87171] border border-[#B44242]/30">
              Sem Estoque
            </span>
          ) : (
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EAF5EF] dark:bg-[#2E7D5B]/20 text-[#2E7D5B] dark:text-[#4ADE80] border border-[#2E7D5B]/30">
              Disponível
            </span>
          )}
        </div>
      </div>

      {/* Main body: Nome do produto + Preço de Venda */}
      <div className="pt-2.5 pb-2">
        <h4 className="font-bold text-base text-[#1B1916] dark:text-[#F8F5EE] line-clamp-2">
          {item.descricao}
        </h4>

        <div className="flex items-center justify-between mt-2 pt-1">
          <div className="flex items-center gap-1.5 text-xs text-[#625E57] dark:text-[#AAA59B]">
            <Tag size={13} className="text-[#C7A05D]" />
            <span>Preço de Venda:</span>
          </div>
          <span className="text-base font-extrabold text-[#1B1916] dark:text-[#F8F5EE] tabular-nums">
            {formatCurrencyBRL(item.precoVenda)}
          </span>
        </div>
      </div>

      {/* Grid de Saldos de Estoque */}
      <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-[#F7F6F2] dark:bg-[#141210] border border-[#E4E0D8]/60 dark:border-[#312B23] my-1.5">
        {/* Estoque Atual (Físico) */}
        <div className="flex flex-col">
          <span className="text-[11px] font-medium text-[#8A857C] dark:text-[#AAA59B] flex items-center gap-1">
            <Package size={12} className="text-[#C7A05D]" />
            Estoque Atual
          </span>
          <span
            className={cn(
              'text-sm font-extrabold tabular-nums mt-0.5',
              isZeroStock ? 'text-rose-600 dark:text-rose-400' : 'text-[#1B1916] dark:text-[#F8F5EE]'
            )}
          >
            {item.estoqueAtual.toLocaleString('pt-BR', { maximumFractionDigits: 3 })}
          </span>
        </div>

        {/* Estoque Comprado */}
        <div className="flex flex-col">
          <span className="text-[11px] font-medium text-[#8A857C] dark:text-[#AAA59B] flex items-center gap-1">
            <ShoppingCart size={12} className="text-[#3E6E8C]" />
            Estoque Comprado
          </span>
          <span className="text-sm font-bold tabular-nums text-[#1B1916] dark:text-[#F8F5EE] mt-0.5">
            {item.estoqueCompra.toLocaleString('pt-BR', { maximumFractionDigits: 3 })}
          </span>
        </div>

        {/* Estoque Farmácia */}
        <div className="flex flex-col pt-1 border-t border-[#E4E0D8]/40 dark:border-[#312B23]/60">
          <span className="text-[11px] font-medium text-[#8A857C] dark:text-[#AAA59B] flex items-center gap-1">
            <Store size={12} className="text-[#2E7D5B]" />
            Estoque Farmácia
          </span>
          <span className="text-sm font-bold tabular-nums text-[#1B1916] dark:text-[#F8F5EE] mt-0.5">
            {item.estoqueFarmacia.toLocaleString('pt-BR', { maximumFractionDigits: 3 })}
          </span>
        </div>

        {/* Estoque Tester */}
        <div className="flex flex-col pt-1 border-t border-[#E4E0D8]/40 dark:border-[#312B23]/60">
          <span className="text-[11px] font-medium text-[#8A857C] dark:text-[#AAA59B] flex items-center gap-1">
            <FlaskConical size={12} className="text-[#A86F18]" />
            Estoque Tester
          </span>
          <span className="text-sm font-bold tabular-nums text-[#1B1916] dark:text-[#F8F5EE] mt-0.5">
            {item.estoqueTester.toLocaleString('pt-BR', { maximumFractionDigits: 3 })}
          </span>
        </div>
      </div>

      {/* Datas de Movimentação (Última Compra e Última Venda) */}
      <div className="flex items-center justify-between pt-2.5 mt-1 border-t border-[#F1EFEA] dark:border-[#312B23] text-xs text-[#625E57] dark:text-[#AAA59B]">
        <div className="flex flex-col">
          <span className="text-[10px] text-[#8A857C] dark:text-[#AAA59B]">Última Compra</span>
          <span className="font-semibold text-[#1B1916] dark:text-[#F8F5EE] tabular-nums flex items-center gap-1 mt-0.5">
            <Calendar size={11} className="text-[#C7A05D]" />
            {formatDateBR(item.dataUltimaCompra)}
          </span>
        </div>

        <div className="flex flex-col items-end">
          <span className="text-[10px] text-[#8A857C] dark:text-[#AAA59B]">Última Venda</span>
          <span className="font-semibold text-[#1B1916] dark:text-[#F8F5EE] tabular-nums flex items-center gap-1 mt-0.5">
            <Calendar size={11} className="text-[#3E6E8C]" />
            {formatDateBR(item.dataUltimaVenda)}
          </span>
        </div>
      </div>
    </div>
  );
}

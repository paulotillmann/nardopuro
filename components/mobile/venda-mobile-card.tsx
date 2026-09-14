'use client';

import type { VendaMobileRow } from '@/app/actions/vendas-mobile';
import { ChevronRight, Calendar, User, Package, DollarSign } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface VendaMobileCardProps {
  venda: VendaMobileRow;
  onSelect: (venda: VendaMobileRow) => void;
  showSeller?: boolean;
}

export function VendaMobileCard({ venda, onSelect, showSeller }: VendaMobileCardProps) {
  const d = new Date(venda.dataEmissao);
  const dataFormatada = d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const horaFormatada = d.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const valorNum = parseFloat(String(venda.valorTotal || '0'));
  const valorFormatado = valorNum.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  // Status Badge Colors
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'FATURADA':
        return {
          label: 'Faturada',
          className: 'bg-[#EAF5EF] dark:bg-[#2E7D5B]/20 text-[#2E7D5B] dark:text-[#4ADE80] border-[#2E7D5B]/30',
        };
      case 'APROVADA':
        return {
          label: 'Aprovada',
          className: 'bg-[#EAF2F7] dark:bg-[#3E6E8C]/20 text-[#3E6E8C] dark:text-[#7DD3FC] border-[#3E6E8C]/30',
        };
      case 'AGUARDANDO_APROVACAO':
        return {
          label: 'Aguardando',
          className: 'bg-[#FFF4DD] dark:bg-[#A86F18]/20 text-[#A86F18] dark:text-[#FCD34D] border-[#A86F18]/30',
        };
      case 'CANCELADA':
        return {
          label: 'Cancelada',
          className: 'bg-[#FCECEC] dark:bg-[#B44242]/20 text-[#B44242] dark:text-[#F87171] border-[#B44242]/30',
        };
      case 'RASCUNHO':
      default:
        return {
          label: 'Rascunho',
          className: 'bg-[#F1EFEA] dark:bg-white/10 text-[#625E57] dark:text-[#AAA59B] border-[#E4E0D8] dark:border-white/10',
        };
    }
  };

  const getTipoBadge = (tipo: string) => {
    switch (tipo) {
      case 'ORCAMENTO':
        return { label: 'Orçamento', className: 'text-[#A86F18] bg-[#FFF4DD] dark:bg-[#A86F18]/15' };
      case 'PRE_VENDA':
        return { label: 'Pré-Venda', className: 'text-[#3E6E8C] bg-[#EAF2F7] dark:bg-[#3E6E8C]/15' };
      case 'VENDA':
      default:
        return { label: 'Venda', className: 'text-[#7C633D] dark:text-[#EAC881] bg-[#FBF6EA] dark:bg-[#C7A05D]/15' };
    }
  };

  const statusInfo = getStatusBadge(venda.status);
  const tipoInfo = getTipoBadge(venda.tipo);

  return (
    <div
      onClick={() => onSelect(venda)}
      className="group relative flex flex-col rounded-2xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] p-4 shadow-xs hover:shadow-md hover:border-[#C7A05D]/50 dark:hover:border-[#C7A05D]/50 transition-all duration-200 active:scale-[0.99] cursor-pointer select-none"
    >
      {/* Top row: Venda #ID + Data/Hora + Tipo */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#F1EFEA] dark:border-[#312B23]">
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm text-[#7C633D] dark:text-[#EAC881] tabular-nums">
            #{String(venda.numero).padStart(5, '0')}
          </span>
          <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full border border-transparent', tipoInfo.className)}>
            {tipoInfo.label}
          </span>
        </div>

        <div className="flex items-center gap-1 text-[11px] text-[#8A857C] dark:text-[#AAA59B]">
          <Calendar className="h-3 w-3" />
          <span>{dataFormatada}</span>
          <span>•</span>
          <span>{horaFormatada}</span>
        </div>
      </div>

      {/* Main body: Cliente + Vendedor + Resumo de itens */}
      <div className="pt-2.5 pb-2 space-y-1">
        <h4 className="font-bold text-base text-[#1B1916] dark:text-[#F8F5EE] line-clamp-1 group-hover:text-[#A3814C] dark:group-hover:text-[#EAC881] transition-colors">
          {venda.clienteNome}
        </h4>

        {showSeller && venda.vendedorNome && (
          <div className="flex items-center gap-1.5 text-xs text-[#625E57] dark:text-[#AAA59B]">
            <User className="h-3.5 w-3.5 text-[#C7A05D]" />
            <span className="font-medium">Vendedor: {venda.vendedorNome}</span>
          </div>
        )}

        <div className="flex items-center gap-1.5 text-xs text-[#625E57] dark:text-[#AAA59B] pt-0.5">
          <Package className="h-3.5 w-3.5 text-[#8A857C]" />
          <span className="line-clamp-1">
            {venda.itensCount} {venda.itensCount === 1 ? 'item' : 'itens'}: {venda.produtosResumo}
          </span>
        </div>
      </div>

      {/* Footer row: Status badge + Valor Total + Chevron */}
      <div className="flex items-center justify-between pt-2.5 mt-1 border-t border-[#F1EFEA] dark:border-[#312B23]">
        <div className="flex items-center gap-2">
          <span className={cn('text-[11px] font-bold px-2.5 py-0.5 rounded-full border', statusInfo.className)}>
            {statusInfo.label}
          </span>
          {venda.formaPagamentoNome && (
            <span className="text-[11px] text-[#8A857C] dark:text-[#AAA59B] hidden xs:inline">
              {venda.formaPagamentoNome}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="text-right">
            <span className="text-base font-extrabold text-[#1B1916] dark:text-[#F8F5EE] tabular-nums">
              {valorFormatado}
            </span>
          </div>
          <ChevronRight className="h-4 w-4 text-[#8A857C] group-hover:text-[#C7A05D] group-hover:translate-x-0.5 transition-all" />
        </div>
      </div>
    </div>
  );
}

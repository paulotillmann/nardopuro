'use client';

import { useState, useEffect } from 'react';
import type { VendaMobileRow, VendaMobileItem } from '@/app/actions/vendas-mobile';
import { getMobileVendaDetailAction } from '@/app/actions/vendas-mobile';
import {
  X,
  Calendar,
  User,
  Phone,
  MapPin,
  FileText,
  CreditCard,
  Package,
  Share2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Printer,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils/cn';

interface VendaMobileDetailDrawerProps {
  venda: VendaMobileRow | null;
  isOpen: boolean;
  onClose: () => void;
}

export function VendaMobileDetailDrawer({ venda, isOpen, onClose }: VendaMobileDetailDrawerProps) {
  const [loading, setLoading] = useState(false);
  const [detailData, setDetailData] = useState<{
    venda: any;
    itens: VendaMobileItem[];
  } | null>(null);

  useEffect(() => {
    if (isOpen && venda?.id) {
      setLoading(true);
      getMobileVendaDetailAction(venda.id)
        .then((res) => {
          if (res.success && res.data) {
            setDetailData(res.data);
          } else {
            toast.error(res.error || 'Erro ao carregar detalhes da venda.');
          }
        })
        .catch(() => toast.error('Falha de conexão ao carregar venda.'))
        .finally(() => setLoading(false));
    } else {
      setDetailData(null);
    }
  }, [isOpen, venda?.id]);

  if (!isOpen || !venda) return null;

  const currentVenda = detailData?.venda || venda;
  const itens = detailData?.itens || [];

  const d = new Date(currentVenda.dataEmissao);
  const dataFormatada = d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const valorTotalNum = parseFloat(String(currentVenda.valorTotal || '0'));
  const subtotalNum = parseFloat(String(currentVenda.subtotal || currentVenda.valorTotal || '0'));
  const descontoNum = parseFloat(String(currentVenda.descontoValor || '0'));
  const freteNum = parseFloat(String(currentVenda.valorFrete || '0'));

  const formatMoney = (val: number) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  function handleShareReceipt() {
    if (navigator.share) {
      navigator
        .share({
          title: `Venda #${String(currentVenda.numero).padStart(5, '0')} - NARDO PURO`,
          text: `Comprovante de Venda #${String(currentVenda.numero).padStart(5, '0')}\nCliente: ${currentVenda.clienteNome}\nTotal: ${formatMoney(valorTotalNum)}`,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(
        `Comprovante de Venda #${String(currentVenda.numero).padStart(5, '0')}\nCliente: ${currentVenda.clienteNome}\nTotal: ${formatMoney(valorTotalNum)}`
      );
      toast.success('Resumo da venda copiado para a área de transferência!');
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs transition-opacity duration-300">
      {/* Backdrop tap to close */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Drawer content panel */}
      <div className="relative z-10 w-full max-w-md max-h-[90vh] bg-white dark:bg-[#0D0C0A] rounded-t-3xl border-t border-[#E4E0D8] dark:border-[#312B23] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">
        {/* Top drag handle indicator */}
        <div className="w-full flex items-center justify-center pt-3 pb-1">
          <div className="h-1.5 w-12 rounded-full bg-[#D3CEC3] dark:bg-[#312B23]" />
        </div>

        {/* Header */}
        <div className="px-5 py-3 border-b border-[#E4E0D8] dark:border-[#312B23] flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-[#1B1916] dark:text-[#F8F5EE]">
                Venda #{String(currentVenda.numero).padStart(5, '0')}
              </h3>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FBF6EA] dark:bg-[#C7A05D]/20 text-[#7C633D] dark:text-[#EAC881] border border-[#C7A05D]/30">
                {currentVenda.tipo}
              </span>
            </div>
            <p className="text-xs text-[#8A857C] dark:text-[#AAA59B] mt-0.5 flex items-center gap-1">
              <Calendar className="h-3 w-3 text-[#C7A05D]" />
              {dataFormatada}
            </p>
          </div>

          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F7F6F2] dark:bg-[#1D1914] text-[#625E57] dark:text-[#AAA59B] hover:text-[#1B1916] dark:hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body content with scroll */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-2">
              <Loader2 className="h-8 w-8 animate-spin text-[#C7A05D]" />
              <span className="text-xs text-[#625E57] dark:text-[#AAA59B]">Carregando detalhes...</span>
            </div>
          ) : (
            <>
              {/* Cliente & Vendedor Info */}
              <div className="rounded-2xl bg-[#F7F6F2] dark:bg-[#1D1914] p-4 border border-[#E4E0D8] dark:border-[#312B23] space-y-2">
                <div className="flex items-start gap-2.5">
                  <div className="h-8 w-8 rounded-xl bg-[#FBF6EA] dark:bg-[#C7A05D]/15 flex items-center justify-center text-[#C7A05D] shrink-0 mt-0.5">
                    <User className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A857C] dark:text-[#AAA59B]">
                      Cliente
                    </span>
                    <h4 className="text-sm font-bold text-[#1B1916] dark:text-[#F8F5EE] truncate">
                      {currentVenda.clienteNome}
                    </h4>
                    {currentVenda.clienteCpfCnpj && (
                      <p className="text-xs text-[#625E57] dark:text-[#AAA59B]">
                        Doc: {currentVenda.clienteCpfCnpj}
                      </p>
                    )}
                    {currentVenda.clienteTelefone && (
                      <p className="text-xs text-[#625E57] dark:text-[#AAA59B] flex items-center gap-1 mt-0.5">
                        <Phone className="h-3 w-3 text-[#C7A05D]" />
                        {currentVenda.clienteTelefone}
                      </p>
                    )}
                  </div>
                </div>

                {currentVenda.vendedorNome && (
                  <div className="pt-2 border-t border-[#E4E0D8]/60 dark:border-[#312B23] flex items-center justify-between text-xs">
                    <span className="text-[#8A857C] dark:text-[#AAA59B]">Vendedor Responsável:</span>
                    <span className="font-semibold text-[#1B1916] dark:text-[#F8F5EE]">
                      {currentVenda.vendedorNome}
                    </span>
                  </div>
                )}
              </div>

              {/* Itens da Venda */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#625E57] dark:text-[#AAA59B] flex items-center gap-1.5">
                  <Package className="h-3.5 w-3.5 text-[#C7A05D]" />
                  Itens da Venda ({itens.length})
                </h4>

                <div className="rounded-2xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] divide-y divide-[#F1EFEA] dark:divide-[#312B23] overflow-hidden">
                  {itens.length === 0 ? (
                    <div className="p-4 text-center text-xs text-[#8A857C]">Nenhum item discriminado.</div>
                  ) : (
                    itens.map((item, idx) => {
                      const itemVal = parseFloat(String(item.valorTotalItem || '0'));
                      const unitVal = parseFloat(String(item.precoUnitario || '0'));
                      return (
                        <div key={item.id || idx} className="p-3.5 flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-[#1B1916] dark:text-[#F8F5EE] leading-snug">
                              {item.produtoDescricao}
                            </p>
                            <p className="text-xs text-[#8A857C] dark:text-[#AAA59B] mt-0.5">
                              {item.quantidade} {item.produtoUnidade || 'UND'} × {formatMoney(unitVal)}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-sm font-bold text-[#1B1916] dark:text-[#F8F5EE] tabular-nums">
                              {formatMoney(itemVal)}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Resumo Financeiro */}
              <div className="rounded-2xl bg-[#F7F6F2] dark:bg-[#1D1914] p-4 border border-[#E4E0D8] dark:border-[#312B23] space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#625E57] dark:text-[#AAA59B]">
                  Resumo Financeiro
                </h4>

                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-[#625E57] dark:text-[#AAA59B]">
                    <span>Subtotal</span>
                    <span className="font-semibold tabular-nums text-[#1B1916] dark:text-[#F8F5EE]">
                      {formatMoney(subtotalNum)}
                    </span>
                  </div>

                  {descontoNum > 0 && (
                    <div className="flex items-center justify-between text-[#B44242]">
                      <span>Desconto</span>
                      <span className="font-semibold tabular-nums">-{formatMoney(descontoNum)}</span>
                    </div>
                  )}

                  {freteNum > 0 && (
                    <div className="flex items-center justify-between text-[#625E57] dark:text-[#AAA59B]">
                      <span>Frete</span>
                      <span className="font-semibold tabular-nums text-[#1B1916] dark:text-[#F8F5EE]">
                        +{formatMoney(freteNum)}
                      </span>
                    </div>
                  )}

                  {currentVenda.formaPagamentoNome && (
                    <div className="flex items-center justify-between text-[#625E57] dark:text-[#AAA59B] pt-1 border-t border-[#E4E0D8]/60 dark:border-[#312B23]">
                      <span>Forma de Pagamento</span>
                      <span className="font-semibold text-[#1B1916] dark:text-[#F8F5EE]">
                        {currentVenda.formaPagamentoNome}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-base font-extrabold text-[#1B1916] dark:text-[#F8F5EE] pt-2 border-t border-[#E4E0D8] dark:border-[#312B23]">
                    <span>Valor Total</span>
                    <span className="text-[#7C633D] dark:text-[#EAC881] tabular-nums">
                      {formatMoney(valorTotalNum)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Observações */}
              {currentVenda.observacoes && (
                <div className="rounded-xl border border-[#E4E0D8] dark:border-[#312B23] p-3 text-xs bg-white dark:bg-[#1D1914]">
                  <span className="font-bold text-[#625E57] dark:text-[#AAA59B] block mb-1">
                    Observações:
                  </span>
                  <p className="text-[#1B1916] dark:text-[#F8F5EE]">{currentVenda.observacoes}</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#0D0C0A] flex gap-3">
          <button
            type="button"
            onClick={handleShareReceipt}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#C7A05D] to-[#EAC881] text-[#090705] font-bold text-sm shadow-md active:scale-98 transition-all cursor-pointer"
          >
            <Share2 className="h-4 w-4" />
            <span>Compartilhar Venda</span>
          </button>
        </div>
      </div>
    </div>
  );
}

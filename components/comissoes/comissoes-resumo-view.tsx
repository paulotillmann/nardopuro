'use client';

import * as React from 'react';
import {
  Award,
  ArrowRight,
  Percent,
} from 'lucide-react';
import type { ComissaoResumoVendedor } from './types';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';

interface ComissoesResumoViewProps {
  resumoVendedores: ComissaoResumoVendedor[];
  onSelectVendedor: (vendedorId: string) => void;
}

export function ComissoesResumoView({
  resumoVendedores,
  onSelectVendedor,
}: ComissoesResumoViewProps) {
  if (resumoVendedores.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface py-16 px-4 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface-subtle text-fg-muted border border-border mb-3">
          <Award size={24} />
        </div>
        <h3 className="text-sm font-bold text-fg-primary">
          Nenhuma comissão apurada no período
        </h3>
        <p className="text-xs text-fg-muted max-w-md mt-1">
          Não foram encontradas vendas quitadas/pagas para os filtros selecionados.
        </p>
      </div>
    );
  }

  const totalVendidoGeral = resumoVendedores.reduce((acc, curr) => acc + curr.totalVendidoPago, 0);
  const totalCustoGeral = resumoVendedores.reduce((acc, curr) => acc + curr.custoTotal, 0);
  const totalLucroGeral = resumoVendedores.reduce((acc, curr) => acc + curr.lucroBruto, 0);
  const totalComissaoGeral = resumoVendedores.reduce((acc, curr) => acc + curr.totalComissao, 0);
  const totalVendasGeral = resumoVendedores.reduce((acc, curr) => acc + curr.qtdVendasPagas, 0);

  return (
    <div className="space-y-4">
      
      {/* 1. Grid de Cards por Vendedor */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {resumoVendedores.map((v, index) => {
          const isTop1 = index === 0;
          return (
            <div
              key={v.vendedorId || 'sem_vendedor'}
              className={`relative flex flex-col justify-between rounded-xl border bg-surface p-4 shadow-xs transition-all hover:border-[#C7A05D]/60 ${
                isTop1
                  ? 'border-[#C7A05D]/50 bg-gradient-to-b from-[#C7A05D]/5 to-surface ring-1 ring-[#C7A05D]/30'
                  : 'border-border/80'
              }`}
            >
              {/* Badge de Posição & Identificação */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20 font-bold text-xs">
                    {v.vendedorNome.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-fg-primary leading-tight">
                      {v.vendedorNome}
                    </h4>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#A3814C] mt-0.5">
                      <Percent size={11} /> {v.comissaoPercentual}% comissão
                    </span>
                  </div>
                </div>

                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    isTop1
                      ? 'bg-[#C7A05D] text-white'
                      : 'bg-surface-subtle text-fg-muted border border-border'
                  }`}
                >
                  #{index + 1}
                </span>
              </div>

              {/* Bloco de Métricas Financeiras */}
              <div className="space-y-2 rounded-lg bg-surface-subtle p-3 border border-border/60 text-xs">
                
                <div className="flex items-center justify-between text-fg-secondary">
                  <span>Vendas Pagas:</span>
                  <span className="font-bold text-fg-primary">{v.qtdVendasPagas} títulos</span>
                </div>

                <div className="flex items-center justify-between text-fg-secondary">
                  <span>Faturamento Liquidado:</span>
                  <span className="font-bold text-fg-primary tabular-nums font-mono">
                    {formatCurrencyBRL(v.totalVendidoPago)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-fg-secondary">
                  <span>Custo dos Produtos:</span>
                  <span className="font-semibold text-fg-muted tabular-nums font-mono">
                    {formatCurrencyBRL(v.custoTotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-border/80 pt-2 text-emerald-700 dark:text-emerald-400">
                  <span className="font-medium">Lucro Bruto ({v.margemMediaPercentual.toFixed(1)}%):</span>
                  <span className="font-bold tabular-nums font-mono">
                    {formatCurrencyBRL(v.lucroBruto)}
                  </span>
                </div>

              </div>

              {/* Destaque da Comissão a Pagar */}
              <div className="mt-3 flex items-center justify-between rounded-lg bg-[#C7A05D]/10 border border-[#C7A05D]/20 p-2.5">
                <div>
                  <span className="block text-[10px] uppercase font-bold tracking-wider text-[#A3814C]">
                    Comissão a Pagar
                  </span>
                  <span className="text-base font-extrabold text-[#A3814C] tabular-nums font-mono">
                    {formatCurrencyBRL(v.totalComissao)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectVendedor(v.vendedorId || 'todos')}
                  className="inline-flex items-center gap-1 rounded-md bg-surface border border-border px-2.5 py-1 text-xs font-bold text-fg-primary hover:bg-[#C7A05D] hover:text-white hover:border-[#C7A05D] transition-colors cursor-pointer shadow-2xs"
                  title="Ver títulos detalhados deste vendedor"
                >
                  <span>Detalhar</span>
                  <ArrowRight size={12} />
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {/* 2. Tabela Consolidada de Ranking e Totais */}
      <div className="rounded-xl border border-border/80 bg-surface overflow-hidden shadow-xs">
        <div className="flex items-center justify-between border-b border-border/80 px-4 py-3 bg-surface-subtle">
          <div className="flex items-center gap-2">
            <Award size={16} className="text-[#C7A05D]" />
            <h3 className="text-xs font-bold text-fg-primary uppercase tracking-wider">
              Ranking Geral de Comissões por Vendedor
            </h3>
          </div>
          <span className="text-xs text-fg-muted">
            {resumoVendedores.length} vendedores com vendas pagas
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-border/80 bg-surface-subtle text-xs font-bold uppercase tracking-wider text-fg-secondary">
                <th className="py-2.5 px-3 text-center w-12">#</th>
                <th className="py-2.5 px-3">Vendedor(a)</th>
                <th className="py-2.5 px-3 text-center">% Com.</th>
                <th className="py-2.5 px-3 text-center">Qtd Vendas</th>
                <th className="py-2.5 px-3 text-right">Total Recebido</th>
                <th className="py-2.5 px-3 text-right">Custo Mercadoria</th>
                <th className="py-2.5 px-3 text-right">Lucro Bruto</th>
                <th className="py-2.5 px-3 text-center">Margem %</th>
                <th className="py-2.5 px-3 text-right text-[#A3814C]">Comissão a Pagar</th>
                <th className="py-2.5 px-3 text-right w-24">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 text-[13.5px]">
              {resumoVendedores.map((v, idx) => (
                <tr key={v.vendedorId || idx} className="hover:bg-brand-50/50 transition-colors">
                  <td className="py-2.5 px-3 text-center font-bold text-fg-muted">
                    #{idx + 1}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-fg-primary">
                    {v.vendedorNome}
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-medium text-[#A3814C]">
                    {v.comissaoPercentual}%
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono text-fg-secondary">
                    {v.qtdVendasPagas}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums text-fg-primary">
                    {formatCurrencyBRL(v.totalVendidoPago)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-fg-muted">
                    {formatCurrencyBRL(v.custoTotal)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                    {formatCurrencyBRL(v.lucroBruto)}
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-semibold tabular-nums">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${
                        v.margemMediaPercentual >= 30
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                          : 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {v.margemMediaPercentual.toFixed(1)}%
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-extrabold tabular-nums text-[#A3814C] bg-[#C7A05D]/5">
                    {formatCurrencyBRL(v.totalComissao)}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectVendedor(v.vendedorId || 'todos')}
                      className="inline-flex items-center gap-1 rounded border border-border bg-surface px-2 py-1 text-xs font-semibold text-fg-secondary hover:text-[#A3814C] hover:border-[#C7A05D] transition-colors cursor-pointer"
                    >
                      <span>Ver Vendas</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-border bg-surface-subtle font-bold text-fg-primary text-xs">
                <td colSpan={3} className="py-3 px-3 text-right uppercase tracking-wider text-fg-muted">
                  Totais Gerais:
                </td>
                <td className="py-3 px-3 text-center font-mono tabular-nums">
                  {totalVendasGeral}
                </td>
                <td className="py-3 px-3 text-right font-mono tabular-nums text-fg-primary">
                  {formatCurrencyBRL(totalVendidoGeral)}
                </td>
                <td className="py-3 px-3 text-right font-mono tabular-nums text-fg-muted">
                  {formatCurrencyBRL(totalCustoGeral)}
                </td>
                <td className="py-3 px-3 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                  {formatCurrencyBRL(totalLucroGeral)}
                </td>
                <td className="py-3 px-3 text-center font-mono tabular-nums text-[#A3814C]">
                  {totalVendidoGeral > 0 ? ((totalLucroGeral / totalVendidoGeral) * 100).toFixed(1) : 0}%
                </td>
                <td className="py-3 px-3 text-right font-mono tabular-nums text-[#A3814C] bg-[#C7A05D]/10 text-sm">
                  {formatCurrencyBRL(totalComissaoGeral)}
                </td>
                <td className="py-3 px-3" />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

    </div>
  );
}

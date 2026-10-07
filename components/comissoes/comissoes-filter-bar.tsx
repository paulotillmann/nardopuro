'use client';

import * as React from 'react';
import {
  Search,
  Calendar,
  User,
  LayoutGrid,
  ListFilter,
  Download,
  Printer,
  X,
  RefreshCw,
} from 'lucide-react';
import type { ComissoesFilterState, VendedorOption } from './types';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import { MonthPicker } from '@/components/dashboard/month-picker';

interface ComissoesFilterBarProps {
  filter: ComissoesFilterState;
  onFilterChange: (newFilter: Partial<ComissoesFilterState>) => void;
  vendedoresOptions: VendedorOption[];
  formasPagamentoList: string[];
  onExportPdf: () => void;
  onExportExcel: () => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
  totalFilteredCount: number;
  selectedYear?: number;
  selectedMonth?: number | null;
  onSelectMonth?: (year: number, month: number | null) => void;
}

export function ComissoesFilterBar({
  filter,
  onFilterChange,
  vendedoresOptions,
  formasPagamentoList,
  onExportPdf,
  onExportExcel,
  onRefresh,
  isRefreshing = false,
  totalFilteredCount,
  selectedYear,
  selectedMonth,
  onSelectMonth,
}: ComissoesFilterBarProps) {
  const [showAdvancedDates, setShowAdvancedDates] = React.useState(filter.periodoTipo === 'personalizado');

  return (
    <div className="space-y-3 rounded-xl border border-border/80 bg-surface p-4 shadow-xs">
      
      {/* Linha Superior: Alternador de Visualização (Resumo vs Detalhado) + Ações */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border/60">
        
        {/* Toggle de Visualização (Segmented Control Padrão) */}
        <div className="inline-flex rounded-lg bg-surface-subtle p-1 border border-border/80">
          <button
            type="button"
            onClick={() => onFilterChange({ viewMode: 'resumo' })}
            className={cn(
              'flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer',
              filter.viewMode === 'resumo'
                ? 'bg-surface text-fg-primary shadow-xs border border-border/60 font-bold'
                : 'text-fg-secondary hover:text-fg-primary'
            )}
          >
            <LayoutGrid size={14} className={filter.viewMode === 'resumo' ? 'text-[#C7A05D]' : ''} />
            <span>Resumo por Vendedor</span>
          </button>
          <button
            type="button"
            onClick={() => onFilterChange({ viewMode: 'detalhado' })}
            className={cn(
              'flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer',
              filter.viewMode === 'detalhado'
                ? 'bg-surface text-fg-primary shadow-xs border border-border/60 font-bold'
                : 'text-fg-secondary hover:text-fg-primary'
            )}
          >
            <ListFilter size={14} className={filter.viewMode === 'detalhado' ? 'text-[#C7A05D]' : ''} />
            <span>Visão Detalhada ({totalFilteredCount})</span>
          </button>
        </div>

        {/* Botões de Ação / Exportação */}
        <div className="flex items-center gap-2 flex-wrap">
          {onSelectMonth && selectedYear !== undefined && (
            <MonthPicker
              year={selectedYear}
              month={selectedMonth ?? null}
              onSelect={onSelectMonth}
            />
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw size={13} className={cn(isRefreshing && 'animate-spin text-[#C7A05D]')} />
            <span>{isRefreshing ? 'Atualizando...' : 'Atualizar'}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onExportExcel}
            title="Exportar dados para Excel (CSV)"
          >
            <Download size={13} />
            <span>Exportar CSV</span>
          </Button>
          
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onExportPdf}
            title="Gerar e Imprimir Relatório em PDF"
            className="hover:border-[#C7A05D] hover:text-[#A3814C]"
          >
            <Printer size={13} className="text-[#C7A05D]" />
            <span>Relatório PDF</span>
          </Button>
        </div>
      </div>

      {/* Linha Principal de Filtros: Busca, Vendedor, Forma de Pagamento e Período */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        
        {/* 1. Busca por Texto */}
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <input
            type="text"
            placeholder="Buscar por documento, cliente, venda ou vendedor..."
            value={filter.searchTerm}
            onChange={(e) => onFilterChange({ searchTerm: e.target.value })}
            className="h-9 w-full rounded-lg border border-border bg-surface pl-9 pr-8 text-sm text-fg-primary placeholder:text-fg-muted focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 transition-all outline-none"
          />
          {filter.searchTerm && (
            <button
              type="button"
              onClick={() => onFilterChange({ searchTerm: '' })}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-fg-muted hover:text-fg-primary"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Dropdowns de Filtro */}
        <div className="flex flex-wrap items-center gap-2 text-sm">
          
          {/* Filtro por Vendedor */}
          <select
            value={filter.vendedorId}
            onChange={(e) => onFilterChange({ vendedorId: e.target.value })}
            className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
          >
            <option value="todos">Todos os Vendedores</option>
            {vendedoresOptions.map((v) => (
              <option key={v.id} value={v.id}>
                {v.nome} ({v.comissaoPercentual}% comissão)
              </option>
            ))}
          </select>

          {/* Filtro por Forma de Pagamento */}
          <select
            value={filter.formaPagamento}
            onChange={(e) => onFilterChange({ formaPagamento: e.target.value })}
            className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
          >
            <option value="todos">Todas as Formas Pgto</option>
            {formasPagamentoList.map((fp) => (
              <option key={fp} value={fp}>
                {fp}
              </option>
            ))}
          </select>

          {/* Botão de Intervalo de Datas Personalizadas */}
          <button
            type="button"
            onClick={() => setShowAdvancedDates(!showAdvancedDates)}
            className={cn(
              'h-9 inline-flex items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer',
              showAdvancedDates || filter.dataInicio || filter.dataFim
                ? 'border-[#C7A05D] bg-[#C7A05D]/10 text-[#A3814C]'
                : 'border-border bg-surface text-fg-secondary hover:bg-surface-subtle'
            )}
          >
            <Calendar size={14} />
            <span>Filtrar Datas</span>
          </button>
        </div>

      </div>

      {/* Linha Condicional: Filtro de Datas Personalizadas (De / Até) */}
      {showAdvancedDates && (
        <div className="flex flex-wrap items-center gap-3 pt-2.5 border-t border-border/60 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-fg-muted font-medium">Data Liquidação De:</span>
            <input
              type="date"
              value={filter.dataInicio}
              onChange={(e) =>
                onFilterChange({
                  periodoTipo: 'personalizado',
                  dataInicio: e.target.value,
                })
              }
              className="h-8 rounded-lg border border-border bg-surface px-2.5 text-xs text-fg-primary focus:border-[#C7A05D] focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-fg-muted font-medium">Até:</span>
            <input
              type="date"
              value={filter.dataFim}
              onChange={(e) =>
                onFilterChange({
                  periodoTipo: 'personalizado',
                  dataFim: e.target.value,
                })
              }
              className="h-8 rounded-lg border border-border bg-surface px-2.5 text-xs text-fg-primary focus:border-[#C7A05D] focus:outline-none"
            />
          </div>
          {(filter.dataInicio || filter.dataFim) && (
            <button
              type="button"
              onClick={() =>
                onFilterChange({
                  periodoTipo: 'tudo',
                  dataInicio: '',
                  dataFim: '',
                })
              }
              className="text-xs text-rose-600 hover:underline ml-auto cursor-pointer font-medium"
            >
              Limpar Datas
            </button>
          )}
        </div>
      )}

    </div>
  );
}

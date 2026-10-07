'use client';

import * as React from 'react';
import {
  Award,
  HelpCircle,
} from 'lucide-react';
import type {
  ComissaoItemRow,
  ComissaoResumoVendedor,
  ComissaoKPIs,
  VendedorOption,
  ComissoesFilterState,
} from './types';
import { PageHeader } from '@/components/layout/page-header';
import { ComissoesKpiCards } from './comissoes-kpi-cards';
import { ComissoesFilterBar } from './comissoes-filter-bar';
import { ComissoesResumoView } from './comissoes-resumo-view';
import { ComissoesDetalheView } from './comissoes-detalhe-view';
import { ComissaoItensModal } from './comissao-itens-modal';
import { generateComissoesPdf } from '@/lib/utils/comissoes-pdf';
import { exportComissoesToExcel } from '@/lib/utils/comissoes-excel';
import { getComissoesAction } from '@/app/actions/comissoes';
import { useSession } from '@/lib/auth/client';
import { toast } from '@/lib/toast';

interface ComissoesViewProps {
  initialItems: ComissaoItemRow[];
  initialResumo: ComissaoResumoVendedor[];
  initialKpis: ComissaoKPIs;
  vendedoresOptions: VendedorOption[];
}

export function ComissoesView({
  initialItems,
  initialResumo,
  initialKpis,
  vendedoresOptions,
}: ComissoesViewProps) {
  const { data: session } = useSession();
  const userName = session?.user?.name || session?.user?.email || 'Administrador';

  const [allItems, setAllItems] = React.useState<ComissaoItemRow[]>(initialItems);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [selectedRowForItens, setSelectedRowForItens] = React.useState<ComissaoItemRow | null>(null);

  // Month & Year Filter state (defaults to current month)
  const [selectedYear, setSelectedYear] = React.useState<number>(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = React.useState<number | null>(new Date().getMonth());

  const [filter, setFilter] = React.useState<ComissoesFilterState>({
    periodoTipo: 'mes_atual',
    dataInicio: '',
    dataFim: '',
    vendedorId: 'todos',
    searchTerm: '',
    formaPagamento: 'todos',
    viewMode: 'resumo',
  });

  // Lista única de formas de pagamento para o filtro
  const formasPagamentoList = React.useMemo(() => {
    const set = new Set<string>();
    allItems.forEach((i) => {
      if (i.formaPagamentoNome) set.add(i.formaPagamentoNome);
    });
    return Array.from(set).sort();
  }, [allItems]);

  // Recalcula filtros dinamicamente
  const filteredItems = React.useMemo(() => {
    return allItems.filter((item) => {
      // 1. Filtro por Vendedor
      if (filter.vendedorId !== 'todos') {
        if (item.vendedorId !== filter.vendedorId) return false;
      }

      // 2. Filtro por Forma de Pagamento
      if (filter.formaPagamento !== 'todos') {
        if (item.formaPagamentoNome !== filter.formaPagamento) return false;
      }

      // 3. Filtro por Período
      if (filter.periodoTipo === 'personalizado' && (filter.dataInicio || filter.dataFim)) {
        if (!item.dataLiquidacao) return false;
        const itemDate = item.dataLiquidacao.split('T')[0];
        if (filter.dataInicio && itemDate < filter.dataInicio) return false;
        if (filter.dataFim && itemDate > filter.dataFim) return false;
      } else if (selectedMonth !== null) {
        // Filtragem por mês/ano selecionado no MonthPicker
        if (!item.dataLiquidacao) return false;
        const liqDate = new Date(item.dataLiquidacao);
        if (liqDate.getFullYear() !== selectedYear || liqDate.getMonth() !== selectedMonth) {
          return false;
        }
      } else if (selectedMonth === null) {
        // Filtragem por ano inteiro
        if (!item.dataLiquidacao) return false;
        const liqDate = new Date(item.dataLiquidacao);
        if (liqDate.getFullYear() !== selectedYear) return false;
      }

      // 4. Filtro por Texto de Busca
      if (filter.searchTerm.trim()) {
        const term = filter.searchTerm.toLowerCase().trim();
        const docMatch = item.documento.toLowerCase().includes(term);
        const vendaMatch = item.vendaNumero ? String(item.vendaNumero).includes(term) : false;
        const clienteMatch = item.clienteNome.toLowerCase().includes(term);
        const vendedorMatch = item.vendedorNome.toLowerCase().includes(term);
        const fpMatch = item.formaPagamentoNome ? item.formaPagamentoNome.toLowerCase().includes(term) : false;

        if (!docMatch && !vendaMatch && !clienteMatch && !vendedorMatch && !fpMatch) {
          return false;
        }
      }

      return true;
    });
  }, [allItems, filter, selectedYear, selectedMonth]);

  // Recalcula Resumo de Vendedores baseado nos itens filtrados
  const dynamicResumoVendedores: ComissaoResumoVendedor[] = React.useMemo(() => {
    const map = new Map<string, ComissaoResumoVendedor>();

    for (const item of filteredItems) {
      const key = item.vendedorId || 'sem_vendedor';
      const existing = map.get(key);

      if (existing) {
        existing.qtdVendasPagas += 1;
        existing.totalVendidoPago += item.valorPagoTitulo;
        existing.custoTotal += item.custoProporcionalTitulo;
        existing.lucroBruto += item.lucroBrutoTitulo;
        existing.totalComissao += item.valorComissao;
      } else {
        map.set(key, {
          vendedorId: item.vendedorId,
          vendedorNome: item.vendedorNome,
          comissaoPercentual: item.comissaoPercentual,
          qtdVendasPagas: 1,
          totalVendidoPago: item.valorPagoTitulo,
          custoTotal: item.custoProporcionalTitulo,
          lucroBruto: item.lucroBrutoTitulo,
          margemMediaPercentual: 0,
          totalComissao: item.valorComissao,
          ticketMedio: 0,
        });
      }
    }

    return Array.from(map.values())
      .map((r) => ({
        ...r,
        margemMediaPercentual: r.totalVendidoPago > 0 ? (r.lucroBruto / r.totalVendidoPago) * 100 : 0,
        ticketMedio: r.qtdVendasPagas > 0 ? r.totalVendidoPago / r.qtdVendasPagas : 0,
      }))
      .sort((a, b) => b.totalComissao - a.totalComissao);
  }, [filteredItems]);

  // Recalcula KPIs baseados nos itens filtrados
  const dynamicKpis: ComissaoKPIs = React.useMemo(() => {
    const totalFaturadoPago = filteredItems.reduce((acc, curr) => acc + curr.valorPagoTitulo, 0);
    const custoTotalMercadoria = filteredItems.reduce((acc, curr) => acc + curr.custoProporcionalTitulo, 0);
    const lucroBrutoTotal = filteredItems.reduce((acc, curr) => acc + curr.lucroBrutoTitulo, 0);
    const totalComissoes = filteredItems.reduce((acc, curr) => acc + curr.valorComissao, 0);
    const margemMediaGeral = totalFaturadoPago > 0 ? (lucroBrutoTotal / totalFaturadoPago) * 100 : 0;
    const vendedoresSet = new Set(filteredItems.map((i) => i.vendedorId).filter(Boolean));

    return {
      totalFaturadoPago,
      custoTotalMercadoria,
      lucroBrutoTotal,
      totalComissoes,
      margemMediaGeral,
      qtdTitulosPagos: filteredItems.length,
      qtdVendedoresAtivos: vendedoresSet.size,
    };
  }, [filteredItems]);

  const handleFilterChange = (newFilter: Partial<ComissoesFilterState>) => {
    setFilter((prev) => ({ ...prev, ...newFilter }));
  };

  const handleSelectMonth = (year: number, month: number | null) => {
    setSelectedYear(year);
    setSelectedMonth(month);
    setFilter((prev) => ({ ...prev, periodoTipo: 'mes_atual', dataInicio: '', dataFim: '' }));
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const res = await getComissoesAction();
      if (res.success) {
        setAllItems(res.items);
        toast.success('Dados de comissões atualizados com sucesso.');
      } else {
        toast.error(res.error || 'Erro ao atualizar comissões.');
      }
    } catch (err) {
      console.error('Erro ao atualizar dados:', err);
      toast.error('Erro ao conectar ao servidor.');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleSelectVendedor = (vendedorId: string) => {
    setFilter((prev) => ({
      ...prev,
      vendedorId: vendedorId,
      viewMode: 'detalhado',
    }));
  };

  // Descrição do período para relatórios
  const periodoDescricao = React.useMemo(() => {
    if (filter.periodoTipo === 'personalizado' && filter.dataInicio && filter.dataFim) {
      const [y1, m1, d1] = filter.dataInicio.split('-');
      const [y2, m2, d2] = filter.dataFim.split('-');
      return `${d1}/${m1}/${y1} até ${d2}/${m2}/${y2}`;
    }
    if (selectedMonth !== null) {
      const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
      return `${months[selectedMonth]} de ${selectedYear}`;
    }
    return `Ano de ${selectedYear}`;
  }, [filter, selectedMonth, selectedYear]);

  const vendedorFilterNome = React.useMemo(() => {
    if (filter.vendedorId === 'todos') return 'Todos os Vendedores';
    const found = vendedoresOptions.find((v) => v.id === filter.vendedorId);
    return found ? found.nome : 'Vendedor Selecionado';
  }, [filter.vendedorId, vendedoresOptions]);

  const handleExportPdf = () => {
    generateComissoesPdf({
      items: filteredItems,
      resumoVendedores: dynamicResumoVendedores,
      kpis: dynamicKpis,
      periodoDescricao,
      vendedorFilterNome,
      usuarioNome: userName,
      viewMode: filter.viewMode === 'resumo' ? 'resumo' : 'detalhado',
    });
  };

  const handleExportExcel = () => {
    exportComissoesToExcel({
      items: filteredItems,
      resumoVendedores: dynamicResumoVendedores,
      viewMode: filter.viewMode,
      filename: `comissoes_${filter.viewMode}_${new Date().toISOString().split('T')[0]}.csv`,
    });
  };

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300">
      
      {/* 1. Page Header Padrão Nardo Puro */}
      <PageHeader
        title="Comissões de Vendas"
        subtitle="Apuração de comissões por vendedor sobre vendas pagas (Lucro real)"
        icon={Award}
        badge="Financeiro"
        badgeVariant="emerald"
        breadcrumbs={[
          { label: 'Início', href: '/dashboard' },
          { label: 'Financeiro' },
          { label: 'Comissões de Vendas' },
        ]}
      />

      {/* 2. Cards de Indicadores (KPIs) */}
      <ComissoesKpiCards kpis={dynamicKpis} />

      {/* 3. Dica Informativa da Regra de Negócio */}
      <div className="flex items-center gap-2.5 rounded-lg border border-border/80 bg-surface px-4 py-2.5 text-xs text-fg-secondary shadow-2xs">
        <HelpCircle size={15} className="text-[#C7A05D] shrink-0" />
        <span>
          <strong className="text-fg-primary">Regra de Comissão:</strong> Liberada apenas sobre títulos quitados no Contas a Receber. O valor é calculado aplicando a alíquota cadastrada do vendedor sobre o Lucro Real (Valor Recebido minus Custo Proporcional dos Produtos).
        </span>
      </div>

      {/* 4. Barra de Filtros e Modos de Visualização */}
      <ComissoesFilterBar
        filter={filter}
        onFilterChange={handleFilterChange}
        vendedoresOptions={vendedoresOptions}
        formasPagamentoList={formasPagamentoList}
        onExportPdf={handleExportPdf}
        onExportExcel={handleExportExcel}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        totalFilteredCount={filteredItems.length}
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
        onSelectMonth={handleSelectMonth}
      />

      {/* 5. Conteúdo Principal: Alterna entre Resumo por Vendedor e Detalhamento */}
      {filter.viewMode === 'resumo' ? (
        <ComissoesResumoView
          resumoVendedores={dynamicResumoVendedores}
          onSelectVendedor={handleSelectVendedor}
        />
      ) : (
        <ComissoesDetalheView
          items={filteredItems}
          onOpenItensModal={(row) => setSelectedRowForItens(row)}
        />
      )}

      {/* 6. Modal de Detalhamento dos Itens da Venda */}
      <ComissaoItensModal
        isOpen={Boolean(selectedRowForItens)}
        onClose={() => setSelectedRowForItens(null)}
        row={selectedRowForItens}
      />

    </div>
  );
}

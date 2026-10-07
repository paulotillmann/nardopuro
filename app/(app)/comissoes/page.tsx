'use client';

import * as React from 'react';
import { getComissoesAction } from '@/app/actions/comissoes';
import { ComissoesView } from '@/components/comissoes/comissoes-view';
import type {
  ComissaoItemRow,
  ComissaoResumoVendedor,
  ComissaoKPIs,
  VendedorOption,
} from '@/components/comissoes/types';
import { Award, AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ComissoesPage() {
  const [isLoading, setIsLoading] = React.useState(true);
  const [items, setItems] = React.useState<ComissaoItemRow[]>([]);
  const [resumo, setResumo] = React.useState<ComissaoResumoVendedor[]>([]);
  const [kpis, setKpis] = React.useState<ComissaoKPIs>({
    totalFaturadoPago: 0,
    custoTotalMercadoria: 0,
    lucroBrutoTotal: 0,
    totalComissoes: 0,
    margemMediaGeral: 0,
    qtdTitulosPagos: 0,
    qtdVendedoresAtivos: 0,
  });
  const [vendedoresOptions, setVendedoresOptions] = React.useState<VendedorOption[]>([]);
  const [error, setError] = React.useState<string | null>(null);

  const loadData = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await getComissoesAction();
      if (res.success) {
        setItems(res.items);
        setResumo(res.resumoVendedores);
        setKpis(res.kpis);
        setVendedoresOptions(res.vendedoresOptions);
      } else {
        setError(res.error || 'Não foi possível carregar os dados de comissões.');
      }
    } catch (err) {
      console.error('[ComissoesPage] Erro ao carregar:', err);
      setError('Ocorreu um erro ao buscar as informações no banco de dados.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center p-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#C7A05D]/10 border border-[#C7A05D]/20 text-[#C7A05D] mb-3 shadow-xs">
          <Award size={24} className="animate-pulse" />
        </div>
        <h2 className="text-base font-bold text-fg-primary tracking-tight">
          Calculando Comissões de Vendas...
        </h2>
        <p className="text-xs text-fg-muted mt-1">
          Processando títulos liquidados e margens de custo dos produtos.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-rose-500/20 bg-surface p-6 my-8 text-center shadow-xs">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 mx-auto mb-3">
          <AlertCircle size={22} />
        </div>
        <h3 className="text-sm font-bold text-fg-primary">Falha ao carregar comissões</h3>
        <p className="text-xs text-fg-muted mt-1 mb-4">{error}</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={loadData}
          className="gap-2 mx-auto"
        >
          <RefreshCw size={13} />
          <span>Tentar Novamente</span>
        </Button>
      </div>
    );
  }

  return (
    <ComissoesView
      initialItems={items}
      initialResumo={resumo}
      initialKpis={kpis}
      vendedoresOptions={vendedoresOptions}
    />
  );
}

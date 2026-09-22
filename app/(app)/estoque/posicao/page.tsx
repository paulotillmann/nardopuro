'use client';

import * as React from 'react';
import { Boxes, PackageCheck } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { PosicaoEstoqueTable } from '@/components/estoque/posicao-estoque-table';
import {
  getPosicaoEstoqueAction,
  type PosicaoEstoqueItem,
} from '@/app/actions/posicao-estoque';
import { toast } from '@/lib/toast';

export default function PosicaoEstoquePage() {
  const [items, setItems] = React.useState<PosicaoEstoqueItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const loadData = React.useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const res = await getPosicaoEstoqueAction();
      if (res.success) {
        setItems(res.data);
      } else {
        toast.error(res.error || 'Falha ao carregar posição de estoque.');
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Erro inesperado.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="space-y-4 sm:space-y-5 animate-in fade-in duration-300">
      <PageHeader
        title="Posição de Estoque"
        subtitle="Consulta consolidada de saldos físicos, compras, farmácia, testers e datas de movimentação"
        icon={Boxes}
        badge="Saldos & Giro"
        badgeVariant="amber"
        breadcrumbs={[
          { label: 'Início', href: '/dashboard' },
          { label: 'Estoque', href: '/estoque' },
          { label: 'Posição de Estoque' },
        ]}
      />

      {/* Grid Principal com Paginação e Busca */}
      <div className="rounded-5 border border-border/80 bg-surface p-4 sm:p-6 shadow-1 min-h-[520px]">
        <PosicaoEstoqueTable
          items={items}
          isLoading={isLoading}
          isRefreshing={isRefreshing}
          onRefresh={() => loadData(true)}
        />
      </div>
    </div>
  );
}

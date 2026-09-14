'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession } from '@/lib/auth/client';
import { MobileHeader } from '@/components/mobile/mobile-header';
import { VendaMobileCard } from '@/components/mobile/venda-mobile-card';
import { VendaMobileDetailDrawer } from '@/components/mobile/venda-mobile-detail-drawer';
import {
  getMobileDashboardDataAction,
  type MobileDashboardData,
  type VendaMobileRow,
} from '@/app/actions/vendas-mobile';
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  PlusCircle,
  Sparkles,
  ArrowRight,
  Loader2,
  RefreshCw,
  FolderOpen,
  ChevronDown,
} from 'lucide-react';
import { toast } from 'sonner';

export default function MobileDashboardPage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [dashboardData, setDashboardData] = useState<MobileDashboardData | null>(null);
  const [vendasList, setVendasList] = useState<VendaMobileRow[]>([]);
  const [selectedVenda, setSelectedVenda] = useState<VendaMobileRow | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  async function loadData() {
    setLoading(true);
    try {
      const res = await getMobileDashboardDataAction(0, 7);
      if (res.success && res.data) {
        setDashboardData(res.data);
        setVendasList(res.data.vendas);
      } else if (res.error) {
        toast.error(res.error);
      }
    } catch {
      toast.error('Não foi possível carregar os dados do painel.');
    } finally {
      setLoading(false);
    }
  }

  async function handleLoadMore() {
    if (!dashboardData || !dashboardData.hasMore || loadingMore) return;
    setLoadingMore(true);
    try {
      const nextOffset = vendasList.length;
      const res = await getMobileDashboardDataAction(nextOffset, 7);
      if (res.success && res.data) {
        setVendasList((prev) => {
          const existingIds = new Set(prev.map((item) => item.id));
          const newUnique = res.data!.vendas.filter((item) => !existingIds.has(item.id));
          return [...prev, ...newUnique];
        });
        setDashboardData((prev) =>
          prev
            ? {
                ...prev,
                hasMore: res.data!.hasMore,
                loadedCount: prev.loadedCount + res.data!.vendas.length,
                nextOffset: res.data!.nextOffset,
              }
            : res.data!
        );
      } else if (res.error) {
        toast.error(res.error);
      }
    } catch {
      toast.error('Erro ao carregar mais vendas.');
    } finally {
      setLoadingMore(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const userName = session?.user?.name || dashboardData?.userName || 'Usuário';
  const firstName = userName.split(' ')[0];
  const isAdmin = dashboardData?.userRole === 'ADMINISTRADOR';

  const formatMoney = (val: number) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  function handleOpenVenda(venda: VendaMobileRow) {
    setSelectedVenda(venda);
    setIsDrawerOpen(true);
  }

  return (
    <div className="flex-1 flex flex-col">
      <MobileHeader userRole={dashboardData?.userRole} />

      <div className="px-4 py-4 space-y-5">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#141210] p-4 text-[#1B1916] dark:text-[#F8F5EE] shadow-sm dark:shadow-xl transition-colors">
          <div className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-[#C7A05D]/15 dark:bg-[#C7A05D]/20 blur-[40px]" />

          <div className="relative z-10 flex items-start justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF6EA] dark:bg-[#C7A05D]/15 border border-[#C7A05D]/30 px-2.5 py-0.5 text-[10px] font-bold text-[#7C633D] dark:text-[#EAC881]">
                <Sparkles className="h-2.5 w-2.5 text-[#C7A05D]" />
                {isAdmin ? 'Painel Executivo / Admin' : 'Painel do Vendedor'}
              </div>
              <h2 className="text-xl font-extrabold tracking-tight text-[#1B1916] dark:text-[#F8F5EE] mt-1.5">
                Olá, {firstName}!
              </h2>
              <p className="text-xs text-[#625E57] dark:text-[#AAA59B] mt-0.5">
                {isAdmin ? (
                  <>
                    Faturamento de{' '}
                    <strong className="text-[#A3814C] dark:text-[#EAC881]">
                      {dashboardData ? formatMoney(dashboardData.kpis.faturamentoMes) : 'R$ 0,00'}
                    </strong>{' '}
                    este mês.
                  </>
                ) : (
                  <>
                    Você realizou{' '}
                    <strong className="text-[#A3814C] dark:text-[#EAC881]">
                      {dashboardData?.kpis.qtdVendasMes || 0}
                    </strong>{' '}
                    {dashboardData?.kpis.qtdVendasMes === 1 ? 'venda' : 'vendas'} este mês.
                  </>
                )}
              </p>
            </div>

            <button
              onClick={loadData}
              disabled={loading}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F7F6F2] dark:bg-[#1D1914] border border-[#E4E0D8] dark:border-[#312B23] text-[#625E57] dark:text-[#AAA59B] hover:text-[#C7A05D] dark:hover:text-[#EAC881] active:scale-95 transition-all shadow-xs cursor-pointer"
              title="Atualizar dados"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-[#C7A05D]' : ''}`} />
            </button>
          </div>

          {/* Quick Actions in banner */}
          <div className="mt-4 pt-3 border-t border-[#F1EFEA] dark:border-[#312B23] flex gap-2">
            <Link
              href="/mobile/vendas/nova"
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#C7A05D] via-[#D9B36D] to-[#EAC881] text-[#090705] font-bold text-xs shadow-md active:scale-98 transition-all"
            >
              <PlusCircle className="h-4 w-4 text-[#090705]" />
              <span>Nova Venda</span>
            </Link>
            <Link
              href="/mobile/vendas"
              className="flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl bg-[#F7F6F2] dark:bg-[#1D1914] border border-[#E4E0D8] dark:border-[#312B23] text-[#1B1916] dark:text-[#F8F5EE] font-bold text-xs active:scale-98 transition-all shadow-xs hover:border-[#C7A05D]/50"
            >
              <span>Ver Vendas</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#C7A05D]" />
            </Link>
          </div>
        </div>

        {/* KPIs Grid */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#625E57] dark:text-[#AAA59B]">
              Resultados de {dashboardData?.monthName || 'Mês Atual'}
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {/* Faturamento do Mês */}
            <div className="col-span-2 rounded-2xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] p-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#625E57] dark:text-[#AAA59B]">
                  Faturamento do Mês
                </span>
                <div className="h-8 w-8 rounded-xl bg-[#FBF6EA] dark:bg-[#C7A05D]/15 border border-[#C7A05D]/30 flex items-center justify-center">
                  <DollarSign className="h-4 w-4 text-[#C7A05D] dark:text-[#EAC881]" />
                </div>
              </div>
              <div className="mt-2">
                <span className="text-2xl font-extrabold text-[#1B1916] dark:text-[#F8F5EE] tabular-nums">
                  {dashboardData ? formatMoney(dashboardData.kpis.faturamentoMes) : 'R$ 0,00'}
                </span>
              </div>
            </div>

            {/* Qtd Vendas */}
            <div className="rounded-2xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] p-3.5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#625E57] dark:text-[#AAA59B]">
                  Total Vendas
                </span>
                <div className="h-7 w-7 rounded-lg bg-[#F7F6F2] dark:bg-white/5 border border-[#E4E0D8] dark:border-[#312B23] flex items-center justify-center">
                  <ShoppingBag className="h-3.5 w-3.5 text-[#C7A05D]" />
                </div>
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-xl font-bold text-[#1B1916] dark:text-[#F8F5EE] tabular-nums">
                  {dashboardData?.kpis.qtdVendasMes ?? 0}
                </span>
                <span className="text-[10px] text-[#8A857C] dark:text-[#AAA59B]">pedidos</span>
              </div>
            </div>

            {/* Ticket Médio */}
            <div className="rounded-2xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] p-3.5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#625E57] dark:text-[#AAA59B]">
                  Ticket Médio
                </span>
                <div className="h-7 w-7 rounded-lg bg-[#F7F6F2] dark:bg-white/5 border border-[#E4E0D8] dark:border-[#312B23] flex items-center justify-center">
                  <TrendingUp className="h-3.5 w-3.5 text-[#2E7D5B]" />
                </div>
              </div>
              <div className="mt-2">
                <span className="text-lg font-bold text-[#1B1916] dark:text-[#F8F5EE] tabular-nums">
                  {dashboardData ? formatMoney(dashboardData.kpis.ticketMedio) : 'R$ 0,00'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Sales Feed */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#625E57] dark:text-[#AAA59B] flex items-center gap-1.5">
                <ShoppingBag className="h-3.5 w-3.5 text-[#C7A05D]" />
                {isAdmin ? 'Últimas Vendas do Mês' : 'Suas Vendas no Mês'}
              </h3>
              {dashboardData && (
                <p className="text-[11px] text-[#8A857C] dark:text-[#AAA59B] mt-0.5">
                  Exibindo {vendasList.length} de {dashboardData.totalMonthSales} vendas em{' '}
                  {dashboardData.monthName}
                </p>
              )}
            </div>

            <Link
              href="/mobile/vendas"
              className="text-xs font-bold text-[#7C633D] dark:text-[#EAC881] hover:underline"
            >
              Ver todas
            </Link>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 space-y-2 text-[#625E57] dark:text-[#AAA59B]">
              <Loader2 className="h-7 w-7 animate-spin text-[#C7A05D]" />
              <span className="text-xs font-medium">Carregando vendas...</span>
            </div>
          ) : vendasList.length === 0 ? (
            <div className="rounded-2xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] p-6 text-center text-[#625E57] dark:text-[#AAA59B] space-y-2 shadow-xs">
              <FolderOpen className="h-8 w-8 mx-auto text-[#8A857C] dark:text-[#AAA59B]" />
              <p className="text-xs font-semibold text-[#1B1916] dark:text-[#F8F5EE]">
                Nenhuma venda registrada neste mês.
              </p>
              <Link
                href="/mobile/vendas/nova"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#7C633D] dark:text-[#EAC881]"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                <span>Emitir primeira venda</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {vendasList.map((v, index) => (
                <VendaMobileCard
                  key={`${v.id}-${index}`}
                  venda={v}
                  onSelect={handleOpenVenda}
                  showSeller={isAdmin}
                />
              ))}

              {/* Botão para carregar mais 7 vendas (se admin e houver mais vendas) */}
              {isAdmin && dashboardData?.hasMore && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-[#C7A05D]/50 bg-white dark:bg-[#1D1914] text-[#7C633D] dark:text-[#EAC881] font-bold text-xs shadow-xs hover:bg-[#FBF6EA] dark:hover:bg-[#C7A05D]/10 active:scale-98 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {loadingMore ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-[#C7A05D]" />
                        <span>Carregando mais vendas...</span>
                      </>
                    ) : (
                      <>
                        <span>Ver mais 7 vendas do mês</span>
                        <ChevronDown className="h-4 w-4 text-[#C7A05D]" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Detail Drawer Modal */}
      <VendaMobileDetailDrawer
        venda={selectedVenda}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />
    </div>
  );
}

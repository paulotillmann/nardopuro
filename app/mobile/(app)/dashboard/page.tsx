'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession } from '@/lib/auth/client';
import { MobileHeader } from '@/components/mobile/mobile-header';
import { OSMobileCard } from '@/components/mobile/os-mobile-card';
import { OSMobileDetailDrawer } from '@/components/mobile/os-mobile-detail-drawer';
import { getOrdensServicoAction } from '@/app/actions/ordens-servico';
import type { OSRow, OSKPIs } from '@/components/ordens-servico/types';
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  Sparkles,
  ArrowRight,
  Loader2,
  RefreshCw,
  FolderOpen,
} from 'lucide-react';
import { toast } from 'sonner';

export default function MobileDashboardPage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [ordens, setOrdens] = useState<OSRow[]>([]);
  const [kpis, setKpis] = useState<OSKPIs>({
    total: 0,
    abertas: 0,
    emAndamento: 0,
    aguardandoCliente: 0,
    concluidasHoje: 0,
    canceladas: 0,
    fechadas: 0,
  });

  const [selectedOS, setSelectedOS] = useState<OSRow | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  async function loadData() {
    setLoading(true);
    try {
      const res = await getOrdensServicoAction();
      if (res.success && res.data) {
        setOrdens(res.data);
        if (res.kpis) {
          setKpis(res.kpis);
        }
      } else if (res.error) {
        toast.error(res.error);
      }
    } catch (err) {
      toast.error('Não foi possível carregar os atendimentos.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const userName = session?.user?.name || 'Técnico';
  const firstName = userName.split(' ')[0];

  function handleOpenOS(os: OSRow) {
    setSelectedOS(os);
    setIsDrawerOpen(true);
  }

  return (
    <div className="flex-1 flex flex-col">
      <MobileHeader />

      <div className="px-4 py-4 space-y-5">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 dark:border-sky-500/25 bg-gradient-to-r from-sky-50/80 via-white to-blue-50/50 dark:from-sky-950/60 dark:via-[#0a0f1d] dark:to-[#050811] p-4 text-slate-900 dark:text-white shadow-sm dark:shadow-xl transition-colors">
          <div className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-sky-400/10 dark:bg-[#00e5ff]/15 blur-[40px]" />

          <div className="relative z-10 flex items-start justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 px-2.5 py-0.5 text-[10px] font-semibold text-sky-800 dark:text-sky-300">
                <Sparkles className="h-2.5 w-2.5 text-sky-600 dark:text-[#00e5ff]" />
                Painel do Técnico
              </div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white mt-1.5">
                Olá, {firstName}!
              </h2>
              <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">
                Você tem{' '}
                <span className="text-sky-600 dark:text-[#00e5ff] font-semibold">
                  {kpis.abertas + kpis.emAndamento}
                </span>{' '}
                atendimentos ativos hoje.
              </p>
            </div>

            <button
              onClick={loadData}
              disabled={loading}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-white dark:bg-sky-950/80 border border-slate-200 dark:border-sky-500/30 text-sky-600 dark:text-[#00e5ff] hover:bg-slate-50 dark:hover:bg-sky-900/50 active:scale-95 transition-all shadow-xs cursor-pointer"
              title="Atualizar dados"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Quick Action in banner */}
          <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-sky-500/15 flex gap-2">
            <Link
              href="/mobile/crm/nova"
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-gradient-to-r from-[#00e5ff] via-[#38bdf8] to-[#0284c7] text-black font-bold text-xs shadow-md active:scale-95 transition-transform"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Nova OS</span>
            </Link>
            <Link
              href="/mobile/crm"
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white/90 dark:bg-sky-950/70 border border-slate-200 dark:border-sky-500/30 text-sky-700 dark:text-sky-300 font-semibold text-xs active:scale-95 transition-transform shadow-xs"
            >
              <span>Ver CRM</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* KPIs Grid */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            Resumo de Atendimentos
          </h3>

          <div className="grid grid-cols-2 gap-2.5">
            {/* Abertas */}
            <div className="rounded-2xl border border-slate-200/90 dark:border-sky-500/20 bg-white dark:bg-[#0a0f1d]/90 p-3.5 backdrop-blur-sm shadow-sm dark:shadow-none">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">Abertas</span>
                <div className="h-7 w-7 rounded-lg bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 flex items-center justify-center">
                  <Clock className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                </div>
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-bold text-slate-900 dark:text-white">{kpis.abertas}</span>
                <span className="text-[10px] text-slate-500 dark:text-zinc-400">pendentes</span>
              </div>
            </div>

            {/* Em Andamento */}
            <div className="rounded-2xl border border-amber-200/90 dark:border-amber-500/20 bg-white dark:bg-[#0a0f1d]/90 p-3.5 backdrop-blur-sm shadow-sm dark:shadow-none">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">Em Andamento</span>
                <div className="h-7 w-7 rounded-lg bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 flex items-center justify-center">
                  <AlertCircle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                </div>
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">{kpis.emAndamento}</span>
                <span className="text-[10px] text-slate-500 dark:text-zinc-400">em execução</span>
              </div>
            </div>

            {/* Aguardando Cliente */}
            <div className="rounded-2xl border border-purple-200/90 dark:border-purple-500/20 bg-white dark:bg-[#0a0f1d]/90 p-3.5 backdrop-blur-sm shadow-sm dark:shadow-none">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">Aguardando</span>
                <div className="h-7 w-7 rounded-lg bg-purple-50 dark:bg-purple-500/15 border border-purple-200 dark:border-purple-500/30 flex items-center justify-center">
                  <Clock className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                  {kpis.aguardandoCliente}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-zinc-400">respostas</span>
              </div>
            </div>

            {/* Concluídas Hoje */}
            <div className="rounded-2xl border border-emerald-200/90 dark:border-emerald-500/20 bg-white dark:bg-[#0a0f1d]/90 p-3.5 backdrop-blur-sm shadow-sm dark:shadow-none">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">Concluídas</span>
                <div className="h-7 w-7 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {kpis.concluidasHoje}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-zinc-400">finalizadas</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent OS List */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
              <ClipboardList className="h-3.5 w-3.5 text-sky-600 dark:text-[#00e5ff]" />
              Chamados Recentes
            </h3>
            <Link
              href="/mobile/crm"
              className="text-xs font-semibold text-sky-600 dark:text-[#00e5ff] hover:underline"
            >
              Ver todos ({ordens.length})
            </Link>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 space-y-2 text-slate-500 dark:text-zinc-400">
              <Loader2 className="h-6 w-6 animate-spin text-sky-600 dark:text-[#00e5ff]" />
              <span className="text-xs">Carregando chamados...</span>
            </div>
          ) : ordens.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0a0f1d] p-6 text-center text-slate-500 dark:text-zinc-400 space-y-2 shadow-sm">
              <FolderOpen className="h-8 w-8 mx-auto text-slate-400 dark:text-zinc-600" />
              <p className="text-xs font-medium text-slate-700 dark:text-zinc-300">Nenhuma Ordem de Serviço encontrada.</p>
              <Link
                href="/mobile/crm/nova"
                className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 dark:text-[#00e5ff]"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                <span>Criar primeira OS</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {ordens.slice(0, 5).map((os) => (
                <OSMobileCard key={os.id} os={os} onSelect={handleOpenOS} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Detail Drawer Modal */}
      <OSMobileDetailDrawer
        os={selectedOS}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onStatusUpdated={loadData}
      />
    </div>
  );
}

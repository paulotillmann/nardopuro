'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useSession } from '@/lib/auth/client';
import { MobileHeader } from '@/components/mobile/mobile-header';
import { OSMobileCard } from '@/components/mobile/os-mobile-card';
import { OSMobileDetailDrawer } from '@/components/mobile/os-mobile-detail-drawer';
import { getOrdensServicoAction } from '@/app/actions/ordens-servico';
import type { OSRow, StatusOS } from '@/components/ordens-servico/types';
import {
  Search,
  X,
  Plus,
  Filter,
  Loader2,
  RefreshCw,
  FolderOpen,
  ClipboardList,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils/cn';

type FilterTab = 'TODAS' | 'MINHAS' | 'ABERTO' | 'EM_ANDAMENTO' | 'AGUARDANDO_CLIENTE' | 'CONCLUIDO';

const TABS: { id: FilterTab; label: string; countKey?: string }[] = [
  { id: 'TODAS', label: 'Todas' },
  { id: 'MINHAS', label: 'Minhas OS' },
  { id: 'ABERTO', label: 'Abertas' },
  { id: 'EM_ANDAMENTO', label: 'Em Andamento' },
  { id: 'AGUARDANDO_CLIENTE', label: 'Aguardando' },
  { id: 'CONCLUIDO', label: 'Concluídas' },
];

export default function MobileCRMPage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [ordens, setOrdens] = useState<OSRow[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTab>('TODAS');

  const [selectedOS, setSelectedOS] = useState<OSRow | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  async function loadData() {
    setLoading(true);
    try {
      const res = await getOrdensServicoAction();
      if (res.success && res.data) {
        setOrdens(res.data);
      } else if (res.error) {
        toast.error(res.error);
      }
    } catch (err) {
      toast.error('Erro ao carregar atendimentos.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const currentUserId = session?.user?.id;
  const currentUserName = session?.user?.name || '';

  // Filtragem
  const filteredOrdens = useMemo(() => {
    return ordens.filter((os) => {
      // Filtro de aba
      if (activeTab === 'MINHAS') {
        const isMine =
          (currentUserId && os.tecnicoId === currentUserId) ||
          (currentUserName && os.tecnicoNome?.toLowerCase().includes(currentUserName.toLowerCase()));
        if (!isMine) return false;
      } else if (activeTab !== 'TODAS') {
        if (os.status !== activeTab) return false;
      }

      // Filtro de busca de texto
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchNumber = String(os.numero ?? '').includes(q);
        const matchTitle = os.titulo?.toLowerCase().includes(q);
        const matchClient = os.clienteNome?.toLowerCase().includes(q);
        const matchContact = os.contatoNome?.toLowerCase().includes(q);
        const matchTech = os.tecnicoNome?.toLowerCase().includes(q);
        const matchDesc = os.descricao?.toLowerCase().includes(q);

        if (!matchNumber && !matchTitle && !matchClient && !matchContact && !matchTech && !matchDesc) {
          return false;
        }
      }

      return true;
    });
  }, [ordens, activeTab, searchTerm, currentUserId, currentUserName]);

  // Contadores por status para os chips
  const counts = useMemo(() => {
    return {
      TODAS: ordens.length,
      MINHAS: ordens.filter(
        (os) =>
          (currentUserId && os.tecnicoId === currentUserId) ||
          (currentUserName && os.tecnicoNome?.toLowerCase().includes(currentUserName.toLowerCase()))
      ).length,
      ABERTO: ordens.filter((os) => os.status === 'ABERTO').length,
      EM_ANDAMENTO: ordens.filter((os) => os.status === 'EM_ANDAMENTO').length,
      AGUARDANDO_CLIENTE: ordens.filter((os) => os.status === 'AGUARDANDO_CLIENTE').length,
      CONCLUIDO: ordens.filter((os) => os.status === 'CONCLUIDO').length,
    };
  }, [ordens, currentUserId, currentUserName]);

  function handleSelectOS(os: OSRow) {
    setSelectedOS(os);
    setIsDrawerOpen(true);
  }

  return (
    <div className="flex-1 flex flex-col">
      <MobileHeader />

      <div className="px-4 py-3 space-y-3">
        {/* Title Bar with New Button */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-sky-600 dark:text-[#00e5ff]" />
              Atendimentos & OS
            </h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {filteredOrdens.length} de {ordens.length} registros
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              disabled={loading}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white active:scale-95 transition-all shadow-xs cursor-pointer"
              title="Recarregar lista"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <Link
              href="/mobile/crm/nova"
              className="flex h-9 items-center gap-1.5 px-3 rounded-xl bg-gradient-to-r from-[#00e5ff] via-[#38bdf8] to-[#0284c7] text-black font-bold text-xs shadow-md active:scale-95 transition-all"
            >
              <Plus className="h-4 w-4 stroke-[3]" />
              <span>Nova OS</span>
            </Link>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative flex items-center">
          <div className="pointer-events-none absolute left-3 flex items-center text-slate-400 dark:text-zinc-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por cliente, título, #OS..."
            className="w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0a0f1d] py-2.5 pl-9 pr-8 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:border-sky-500 dark:focus:border-[#00e5ff] focus:outline-none focus:ring-1 focus:ring-sky-500/30 dark:focus:ring-[#00e5ff]/30 shadow-xs"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* Horizontal Chips Filter Bar */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar select-none">
          {TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            const count = counts[tab.id];

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 cursor-pointer border shadow-xs',
                  isSelected
                    ? 'bg-sky-500/10 text-sky-700 dark:bg-[#00e5ff]/15 dark:text-[#00e5ff] border-sky-300 dark:border-[#00e5ff]/40 dark:shadow-[0_0_12px_rgba(0,229,255,0.2)]'
                    : 'bg-white dark:bg-[#0a0f1d] text-slate-600 dark:text-zinc-400 border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700'
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.2 text-[10px]',
                    isSelected ? 'bg-sky-600 text-white dark:bg-[#00e5ff] dark:text-black font-bold' : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400'
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* OS Cards List */}
        <div className="pt-2">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-2 text-slate-500 dark:text-zinc-400">
              <Loader2 className="h-6 w-6 animate-spin text-sky-600 dark:text-[#00e5ff]" />
              <span className="text-xs">Carregando ordens de serviço...</span>
            </div>
          ) : filteredOrdens.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0a0f1d] p-8 text-center text-slate-500 dark:text-zinc-400 space-y-3 shadow-sm">
              <FolderOpen className="h-10 w-10 mx-auto text-slate-400 dark:text-zinc-600" />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Nenhum chamado encontrado</p>
                <p className="text-xs text-slate-500 dark:text-zinc-500 mt-0.5">
                  {searchTerm
                    ? 'Tente ajustar os termos da sua pesquisa.'
                    : 'Não há ordens de serviço para o filtro selecionado.'}
                </p>
              </div>
              <Link
                href="/mobile/crm/nova"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#00e5ff] via-[#38bdf8] to-[#0284c7] text-black text-xs font-bold shadow-md"
              >
                <Plus className="h-4 w-4" />
                <span>Criar nova OS</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrdens.map((os) => (
                <OSMobileCard key={os.id} os={os} onSelect={handleSelectOS} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* OS Detail Drawer */}
      <OSMobileDetailDrawer
        os={selectedOS}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onStatusUpdated={loadData}
      />
    </div>
  );
}

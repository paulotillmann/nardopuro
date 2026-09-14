'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { MobileHeader } from '@/components/mobile/mobile-header';
import { VendaMobileCard } from '@/components/mobile/venda-mobile-card';
import { VendaMobileDetailDrawer } from '@/components/mobile/venda-mobile-detail-drawer';
import {
  getMobileVendasListAction,
  type VendaMobileRow,
} from '@/app/actions/vendas-mobile';
import {
  Search,
  Plus,
  Filter,
  Loader2,
  FolderOpen,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils/cn';

const STATUS_FILTERS = [
  { id: 'TODOS', label: 'Todas' },
  { id: 'FATURADA', label: 'Faturadas' },
  { id: 'APROVADA', label: 'Aprovadas' },
  { id: 'AGUARDANDO_APROVACAO', label: 'Aguardando' },
  { id: 'RASCUNHO', label: 'Rascunhos' },
  { id: 'CANCELADA', label: 'Canceladas' },
];

export default function MobileVendasPage() {
  const [loading, setLoading] = useState(true);
  const [vendas, setVendas] = useState<VendaMobileRow[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeStatus, setActiveStatus] = useState('TODOS');
  const [selectedVenda, setSelectedVenda] = useState<VendaMobileRow | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  async function loadVendas(search?: string, status?: string) {
    setLoading(true);
    try {
      const res = await getMobileVendasListAction({
        search: search !== undefined ? search : searchTerm,
        status: status !== undefined ? status : activeStatus,
      });
      if (res.success && res.data) {
        setVendas(res.data);
      } else if (res.error) {
        toast.error(res.error);
      }
    } catch {
      toast.error('Erro ao consultar vendas.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadVendas(searchTerm, activeStatus);
  }, [activeStatus]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    loadVendas(searchTerm, activeStatus);
  }

  function handleClearSearch() {
    setSearchTerm('');
    loadVendas('', activeStatus);
  }

  function handleOpenVenda(v: VendaMobileRow) {
    setSelectedVenda(v);
    setIsDrawerOpen(true);
  }

  return (
    <div className="flex-1 flex flex-col">
      <MobileHeader title="Gestão de Vendas" subtitle="Consulte e emita pedidos no ambiente mobile" />

      <div className="px-4 py-3 space-y-3.5">
        {/* Search Bar + Nova Venda Button */}
        <div className="flex items-center gap-2">
          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A857C] dark:text-[#AAA59B]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar cliente ou #número..."
              className="w-full rounded-xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] py-2.5 pl-9 pr-8 text-sm font-medium text-[#1B1916] dark:text-[#F8F5EE] placeholder-[#8A857C] dark:placeholder-[#625E57] focus:border-[#C7A05D] dark:focus:border-[#EAC881] focus:outline-none focus:ring-2 focus:ring-[#C7A05D]/20 shadow-xs"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-[#F1EFEA] dark:bg-white/10 text-[#625E57] hover:text-[#1B1916]"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </form>

          <Link
            href="/mobile/vendas/nova"
            className="flex items-center justify-center gap-1.5 h-10 px-3.5 rounded-xl bg-gradient-to-r from-[#C7A05D] via-[#D9B36D] to-[#EAC881] text-[#090705] font-bold text-xs shadow-md active:scale-95 transition-all shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden xs:inline">Nova Venda</span>
          </Link>
        </div>

        {/* Status Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar select-none">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setActiveStatus(f.id)}
              className={cn(
                'whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer',
                activeStatus === f.id
                  ? 'bg-[#C7A05D] dark:bg-[#EAC881] text-[#090705] shadow-xs'
                  : 'bg-white dark:bg-[#1D1914] text-[#625E57] dark:text-[#AAA59B] border border-[#E4E0D8] dark:border-[#312B23] hover:border-[#C7A05D]/50'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Sales List */}
        <div className="space-y-3 pt-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-2">
              <Loader2 className="h-8 w-8 animate-spin text-[#C7A05D]" />
              <span className="text-xs font-medium text-[#625E57] dark:text-[#AAA59B]">
                Buscando vendas...
              </span>
            </div>
          ) : vendas.length === 0 ? (
            <div className="rounded-2xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] p-8 text-center text-[#625E57] dark:text-[#AAA59B] space-y-3 shadow-xs">
              <FolderOpen className="h-10 w-10 mx-auto text-[#8A857C] dark:text-[#625E57]" />
              <div>
                <p className="text-sm font-bold text-[#1B1916] dark:text-[#F8F5EE]">
                  Nenhuma venda encontrada
                </p>
                <p className="text-xs text-[#8A857C] dark:text-[#AAA59B] mt-0.5">
                  Tente alterar os termos de busca ou o filtro selecionado.
                </p>
              </div>
              <Link
                href="/mobile/vendas/nova"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#7C633D] dark:text-[#EAC881] pt-1"
              >
                <Plus className="h-4 w-4" />
                <span>Emitir nova venda agora</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-[#8A857C] dark:text-[#AAA59B] px-1">
                <span>Total de {vendas.length} {vendas.length === 1 ? 'registro' : 'registros'}</span>
              </div>

              {vendas.map((v, index) => (
                <VendaMobileCard
                  key={`${v.id}-${index}`}
                  venda={v}
                  onSelect={handleOpenVenda}
                  showSeller={true}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Detail Drawer */}
      <VendaMobileDetailDrawer
        venda={selectedVenda}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />
    </div>
  );
}

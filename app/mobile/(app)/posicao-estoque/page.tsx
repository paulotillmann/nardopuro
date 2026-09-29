'use client';

import * as React from 'react';
import { MobileHeader } from '@/components/mobile/mobile-header';
import { PosicaoEstoqueCard } from '@/components/mobile/posicao-estoque-card';
import {
  getPosicaoEstoqueAction,
  type PosicaoEstoqueItem,
} from '@/app/actions/posicao-estoque';
import { Search, X, Loader2, Boxes, RefreshCw, Printer } from 'lucide-react';
import { generatePosicaoEstoquePdf } from '@/lib/utils/posicao-estoque-pdf';
import { toast } from 'sonner';

export default function MobilePosicaoEstoquePage() {
  const [loading, setLoading] = React.useState(true);
  const [items, setItems] = React.useState<PosicaoEstoqueItem[]>([]);
  const [searchTerm, setSearchTerm] = React.useState('');

  const loadData = React.useCallback(async (searchQuery?: string) => {
    setLoading(true);
    try {
      const res = await getPosicaoEstoqueAction({
        search: searchQuery !== undefined ? searchQuery : searchTerm,
      });
      if (res.success && res.data) {
        setItems(res.data);
      } else if (res.error) {
        toast.error(res.error);
      }
    } catch {
      toast.error('Erro ao consultar posição de estoque.');
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadData(searchTerm);
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    loadData('');
  };

  // Filtragem local rápida instantânea
  const displayedItems = React.useMemo(() => {
    if (!searchTerm.trim()) return items;
    const term = searchTerm.toLowerCase().trim();
    return items.filter((item) => {
      const desc = item.descricao.toLowerCase();
      const cod = String(item.codigo || '');
      const ean = (item.codigoEan || '').toLowerCase();
      return desc.includes(term) || cod.includes(term) || ean.includes(term);
    });
  }, [items, searchTerm]);

  return (
    <div className="flex-1 flex flex-col">
      <MobileHeader
        title="Posição de Estoque"
        subtitle="Consulte saldos físicos, compras e movimentações"
      />

      <div className="px-4 py-3 space-y-3.5">
        {/* Barra de Busca de Produtos */}
        <div className="flex items-center gap-2">
          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A857C] dark:text-[#AAA59B]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por produto ou código..."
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

          {/* Botão de Atualizar */}
          <button
            type="button"
            onClick={() => loadData()}
            disabled={loading}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] text-[#625E57] dark:text-[#AAA59B] active:scale-95 transition-all shadow-xs cursor-pointer"
            title="Atualizar dados"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-[#C7A05D]' : ''}`} />
          </button>

          {/* Botão de Imprimir / PDF */}
          <button
            type="button"
            onClick={() => generatePosicaoEstoquePdf({ items: displayedItems, searchTerm })}
            disabled={loading || displayedItems.length === 0}
            className="flex h-10 px-3 items-center gap-1.5 justify-center rounded-xl border border-[#C7A05D]/40 bg-[#FBF6EA] dark:bg-[#C7A05D]/15 text-[#7C633D] dark:text-[#EAC881] active:scale-95 transition-all shadow-xs cursor-pointer disabled:opacity-40 font-semibold text-xs"
            title="Imprimir relatório da posição de estoque"
          >
            <Printer className="h-4 w-4 text-[#A3814C] dark:text-[#EAC881]" />
            <span className="hidden xs:inline">PDF</span>
          </button>
        </div>

        {/* Contador de Produtos */}
        <div className="flex items-center justify-between px-1 text-xs text-[#8A857C] dark:text-[#AAA59B]">
          <span>
            {loading
              ? 'Carregando itens...'
              : `${displayedItems.length} ${
                  displayedItems.length === 1 ? 'produto encontrado' : 'produtos encontrados'
                }`}
          </span>
          {searchTerm && (
            <span className="text-[#C7A05D] font-medium">Filtrado</span>
          )}
        </div>

        {/* Lista de Cards ou Estados de Carregamento/Vazio */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#C7A05D]" />
            <p className="text-xs text-[#8A857C] dark:text-[#AAA59B] font-medium">
              Consultando estoque...
            </p>
          </div>
        ) : displayedItems.length === 0 ? (
          <div className="py-16 flex flex-col items-center justify-center text-center px-4">
            <div className="h-14 w-14 rounded-2xl bg-[#F1EFEA] dark:bg-white/5 flex items-center justify-center text-[#8A857C] mb-3">
              <Boxes className="h-7 w-7 stroke-1" />
            </div>
            <h3 className="font-bold text-base text-[#1B1916] dark:text-[#F8F5EE]">
              Nenhum produto encontrado
            </h3>
            <p className="text-xs text-[#8A857C] dark:text-[#AAA59B] max-w-xs mt-1">
              {searchTerm
                ? 'Tente buscar com outros termos ou limpe o filtro.'
                : 'Não há produtos disponíveis no estoque.'}
            </p>
            {searchTerm && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="mt-4 px-4 py-2 rounded-xl text-xs font-bold text-[#7C633D] dark:text-[#EAC881] bg-[#FBF6EA] dark:bg-[#C7A05D]/20 border border-[#C7A05D]/30 active:scale-95 transition-transform cursor-pointer"
              >
                Limpar busca
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {displayedItems.map((item) => (
              <PosicaoEstoqueCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

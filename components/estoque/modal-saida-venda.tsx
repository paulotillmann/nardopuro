'use client';

import * as React from 'react';
import {
  X,
  Search,
  Check,
  Package,
  Printer,
  ArrowRight,
  ArrowLeft,
  Trash2,
  AlertTriangle,
  RotateCcw,
  User,
  Calendar,
  MapPin,
  Luggage,
} from 'lucide-react';
import type { PosicaoEstoqueItem } from '@/app/actions/posicao-estoque';
import { getVendedoresAction } from '@/app/actions/vendedores';
import { Button } from '@/components/ui/button';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';
import { generateSaidaViagemPdf, type ItemSaidaViagem } from '@/lib/utils/saida-viagem-pdf';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/utils/cn';

interface ModalSaidaVendaProps {
  isOpen: boolean;
  onClose: () => void;
  produtos: PosicaoEstoqueItem[];
}

export function ModalSaidaVenda({ isOpen, onClose, produtos }: ModalSaidaVendaProps) {
  // Etapa 1: Seleção de Produtos | Etapa 2: Preenchimento de Quantidades e Impressão
  const [etapa, setEtapa] = React.useState<1 | 2>(1);

  // Produtos selecionados (IDs)
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());

  // Mapeamento de quantidades para viagem: { [produtoId]: quantidade }
  const [quantidades, setQuantidades] = React.useState<Record<string, number>>({});

  // Filtros da Etapa 1
  const [searchTerm, setSearchTerm] = React.useState('');

  // Dados do Romaneio (Etapa 2)
  const [vendedoresList, setVendedoresList] = React.useState<{ id: string; nome: string }[]>([]);
  const [vendedorSelecionado, setVendedorSelecionado] = React.useState('');
  const [vendedorCustom, setVendedorCustom] = React.useState('');
  const [destino, setDestino] = React.useState('');
  const [dataSaida, setDataSaida] = React.useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  // Carrega vendedores ativos ao abrir o modal
  React.useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    getVendedoresAction().then((res) => {
      if (isMounted && res.success && res.data) {
        setVendedoresList(
          res.data
            .filter((v) => v.ativo)
            .map((v) => ({ id: v.id, nome: v.nome }))
        );
      }
    });

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  // Resetar estado ao fechar ou reabrir
  const handleClose = () => {
    onClose();
  };

  // Filtragem da Etapa 1
  const filteredCatalog = React.useMemo(() => {
    if (!searchTerm.trim()) return produtos;
    const term = searchTerm.toLowerCase().trim();
    return produtos.filter((p) => {
      const desc = p.descricao.toLowerCase();
      const cod = String(p.codigo || '');
      const ean = (p.codigoEan || '').toLowerCase();
      return desc.includes(term) || cod.includes(term) || ean.includes(term);
    });
  }, [produtos, searchTerm]);

  // Alternar seleção de um produto individual
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Selecionar todos os filtrados
  const handleSelectAllFiltered = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      filteredCatalog.forEach((p) => next.add(p.id));
      return next;
    });
  };

  // Desmarcar todos os filtrados
  const handleDeselectAllFiltered = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      filteredCatalog.forEach((p) => next.delete(p.id));
      return next;
    });
  };

  // Itens selecionados para a Etapa 2
  const selectedProducts = React.useMemo(() => {
    return produtos.filter((p) => selectedIds.has(p.id));
  }, [produtos, selectedIds]);

  // Atualizar quantidade de um item
  const handleQuantidadeChange = (produtoId: string, val: number | string) => {
    const parsed = typeof val === 'string' ? parseFloat(val) : val;
    const finalVal = isNaN(parsed) || parsed < 0 ? 0 : parsed;

    setQuantidades((prev) => ({
      ...prev,
      [produtoId]: finalVal,
    }));
  };

  // Remover item selecionado na Etapa 2
  const handleRemoveItem = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  // Limpar todas as quantidades
  const handleClearQuantidades = () => {
    setQuantidades({});
    toast.info('Quantidades redefinidas para zero.');
  };

  // Totais consolidados da Etapa 2
  const totais = React.useMemo(() => {
    let totalPecas = 0;
    let valorTotal = 0;
    let itensComExcesso = 0;

    selectedProducts.forEach((p) => {
      const qtd = quantidades[p.id] || 0;
      totalPecas += qtd;
      valorTotal += qtd * Number(p.precoVenda || 0);
      if (qtd > Number(p.estoqueAtual || 0)) {
        itensComExcesso++;
      }
    });

    return {
      totalItens: selectedProducts.length,
      totalPecas,
      valorTotal,
      itensComExcesso,
    };
  }, [selectedProducts, quantidades]);

  // Validação e disparo da impressão do romaneio
  const handlePrint = () => {
    if (selectedProducts.length === 0) {
      toast.warning('Selecione pelo menos um produto para gerar a saída.');
      return;
    }

    if (totais.totalPecas <= 0) {
      toast.warning('Informe a quantidade de saída de pelo menos um produto antes de imprimir.');
      return;
    }

    const itemsParaImpressao: ItemSaidaViagem[] = selectedProducts.map((p) => ({
      id: p.id,
      codigo: p.codigo,
      codigoEan: p.codigoEan,
      descricao: p.descricao,
      unidadeMedida: p.unidadeMedida,
      estoqueAtual: Number(p.estoqueAtual || 0),
      precoVenda: Number(p.precoVenda || 0),
      quantidadeSaida: quantidades[p.id] || 0,
    }));

    const nomeVendedorFinal =
      vendedorSelecionado === '__custom__'
        ? vendedorCustom.trim()
        : vendedorSelecionado || vendedorCustom.trim();

    generateSaidaViagemPdf({
      items: itemsParaImpressao,
      vendedorNome: nomeVendedorFinal,
      destinoViagem: destino.trim(),
      dataSaida: dataSaida,
      usuarioEmissao: 'ADMINISTRADOR',
    });

    toast.success('Romaneio de saída para venda gerado com sucesso!');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-5 animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl max-h-[92vh] flex flex-col rounded-xl border border-border bg-surface shadow-2xl text-fg-primary overflow-hidden">
        
        {/* Cabeçalho do Modal */}
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5 bg-surface-subtle">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#C7A05D]/10 border border-[#C7A05D]/25 text-[#C7A05D]">
              <Luggage size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-fg-primary">
                  Saída de Produto para Venda
                </h2>
                <span className="inline-flex items-center rounded-full bg-[#C7A05D]/15 px-2.5 py-0.5 text-xs font-semibold text-[#8B6E32] dark:text-[#E5C384]">
                  Viagem / Romaneio
                </span>
              </div>
              <p className="text-xs text-fg-muted">
                {etapa === 1
                  ? 'Etapa 1 de 2: Selecione no catálogo os produtos que farão parte do romaneio de viagem'
                  : 'Etapa 2 de 2: Informe a quantidade de cada produto que sairá para viagem e imprima o documento'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Indicador de passos */}
            <div className="hidden sm:flex items-center gap-1.5 mr-2 text-xs">
              <span
                className={cn(
                  'px-2 py-0.5 rounded-full font-semibold',
                  etapa === 1
                    ? 'bg-[#C7A05D] text-white'
                    : 'bg-surface border border-border text-fg-muted'
                )}
              >
                1. Seleção
              </span>
              <span className="text-fg-muted">→</span>
              <span
                className={cn(
                  'px-2 py-0.5 rounded-full font-semibold',
                  etapa === 2
                    ? 'bg-[#C7A05D] text-white'
                    : 'bg-surface border border-border text-fg-muted'
                )}
              >
                2. Quantidades & Impressão
              </span>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg p-1.5 text-fg-muted hover:bg-surface-hover hover:text-fg-primary transition-colors cursor-pointer"
              title="Fechar modal"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Conteúdo Dinâmico por Etapa */}
        <div className="flex-1 overflow-y-auto p-5">
          {etapa === 1 ? (
            /* ── ETAPA 1: SELEÇÃO DE PRODUTOS ── */
            <div className="space-y-4">
              {/* Barra de Filtro e Seleção Rápida */}
              <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between bg-surface-subtle p-3 rounded-lg border border-border">
                <div className="relative flex-1 max-w-md">
                  <Search
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-muted pointer-events-none"
                  />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Filtrar por nome, código ou EAN..."
                    className="w-full rounded-md border border-border bg-surface pl-10 pr-9 py-1.5 text-sm text-fg-primary placeholder:text-fg-muted focus:border-[#C7A05D] focus:outline-none focus:ring-1 focus:ring-[#C7A05D] transition-colors"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-fg-muted hover:text-fg-primary p-0.5"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleSelectAllFiltered}
                    className="text-xs h-8"
                  >
                    Marcar Filtrados ({filteredCatalog.length})
                  </Button>
                  {selectedIds.size > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedIds(new Set())}
                      className="text-xs h-8 text-fg-muted hover:text-red-500"
                    >
                      Limpar Seleção
                    </Button>
                  )}
                </div>
              </div>

              {/* Grid de Produtos para Seleção */}
              <div className="rounded-lg border border-border overflow-hidden bg-surface">
                <div className="max-h-[460px] overflow-y-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead className="sticky top-0 z-10 bg-surface-subtle border-b border-border text-xs font-semibold uppercase text-fg-muted tracking-wider">
                      <tr>
                        <th className="py-2.5 px-3 w-10 text-center">
                          <input
                            type="checkbox"
                            checked={
                              filteredCatalog.length > 0 &&
                              filteredCatalog.every((p) => selectedIds.has(p.id))
                            }
                            onChange={(e) => {
                              if (e.target.checked) handleSelectAllFiltered();
                              else handleDeselectAllFiltered();
                            }}
                            className="rounded border-border text-[#C7A05D] focus:ring-[#C7A05D] cursor-pointer"
                          />
                        </th>
                        <th className="py-2.5 px-3 w-20 text-center">Código</th>
                        <th className="py-2.5 px-3">Descrição do Produto</th>
                        <th className="py-2.5 px-3 w-28 text-right">Preço Venda</th>
                        <th className="py-2.5 px-3 w-28 text-right">Estoque Atual</th>
                        <th className="py-2.5 px-3 w-24 text-center">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredCatalog.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-fg-muted">
                            <Package size={32} className="mx-auto mb-2 opacity-40" />
                            Nenhum produto encontrado com o filtro atual.
                          </td>
                        </tr>
                      ) : (
                        filteredCatalog.map((prod) => {
                          const isSelected = selectedIds.has(prod.id);
                          const estoque = Number(prod.estoqueAtual || 0);

                          return (
                            <tr
                              key={prod.id}
                              onClick={() => toggleSelect(prod.id)}
                              className={cn(
                                'hover:bg-surface-hover/80 transition-colors cursor-pointer select-none',
                                isSelected && 'bg-[#C7A05D]/10 hover:bg-[#C7A05D]/15'
                              )}
                            >
                              <td
                                className="py-2 px-3 text-center"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => toggleSelect(prod.id)}
                                  className="rounded border-border text-[#C7A05D] focus:ring-[#C7A05D] cursor-pointer"
                                />
                              </td>
                              <td className="py-2 px-3 text-center font-mono text-xs text-fg-muted font-medium">
                                {prod.codigo ?? '—'}
                              </td>
                              <td className="py-2 px-3 font-medium text-fg-primary">
                                <div>{prod.descricao}</div>
                                {prod.codigoEan && (
                                  <span className="text-[11px] text-fg-muted font-mono">
                                    EAN: {prod.codigoEan}
                                  </span>
                                )}
                              </td>
                              <td className="py-2 px-3 text-right font-mono text-xs font-semibold text-fg-primary">
                                {formatCurrencyBRL(Number(prod.precoVenda || 0))}
                              </td>
                              <td className="py-2 px-3 text-right font-mono text-xs">
                                <span
                                  className={cn(
                                    'inline-block px-2 py-0.5 rounded font-semibold',
                                    estoque > 0
                                      ? 'text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/40'
                                      : 'text-amber-700 bg-amber-50 dark:text-amber-300 dark:bg-amber-950/40'
                                  )}
                                >
                                  {estoque.toLocaleString('pt-BR')} {prod.unidadeMedida || 'UN'}
                                </span>
                              </td>
                              <td
                                className="py-2 px-3 text-center"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Button
                                  type="button"
                                  variant={isSelected ? 'primary' : 'outline'}
                                  size="sm"
                                  onClick={() => toggleSelect(prod.id)}
                                  className={cn(
                                    'text-xs h-7 px-2.5',
                                    isSelected
                                      ? 'bg-[#C7A05D] hover:bg-[#B38D4A] text-white'
                                      : 'text-fg-muted hover:text-fg-primary'
                                  )}
                                >
                                  {isSelected ? (
                                    <>
                                      <Check size={13} className="mr-1" /> Selecionado
                                    </>
                                  ) : (
                                    '+ Selecionar'
                                  )}
                                </Button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            /* ── ETAPA 2: DEFINIÇÃO DE QUANTIDADES & ROMANEIO ── */
            <div className="space-y-4">
              {/* Painel de Identificação da Viagem */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-lg border border-border bg-surface-subtle">
                {/* Vendedor / Responsável */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-fg-muted flex items-center gap-1.5">
                    <User size={13} className="text-[#C7A05D]" /> Vendedor / Responsável
                  </label>
                  {vendedoresList.length > 0 ? (
                    <div className="space-y-1.5">
                      <select
                        value={vendedorSelecionado}
                        onChange={(e) => setVendedorSelecionado(e.target.value)}
                        className="w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-fg-primary focus:border-[#C7A05D] focus:outline-none"
                      >
                        <option value="">Selecione um vendedor cadastrado...</option>
                        {vendedoresList.map((v) => (
                          <option key={v.id} value={v.nome}>
                            {v.nome}
                          </option>
                        ))}
                        <option value="__custom__">Outro responsável (digitar)...</option>
                      </select>

                      {vendedorSelecionado === '__custom__' && (
                        <input
                          type="text"
                          value={vendedorCustom}
                          onChange={(e) => setVendedorCustom(e.target.value)}
                          placeholder="Digite o nome do responsável..."
                          className="w-full rounded-md border border-border bg-surface px-2.5 py-1 text-xs text-fg-primary focus:border-[#C7A05D] focus:outline-none"
                        />
                      )}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={vendedorCustom}
                      onChange={(e) => setVendedorCustom(e.target.value)}
                      placeholder="Nome do vendedor ou responsável..."
                      className="w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-fg-primary focus:border-[#C7A05D] focus:outline-none"
                    />
                  )}
                </div>

                {/* Data da Saída */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-fg-muted flex items-center gap-1.5">
                    <Calendar size={13} className="text-[#C7A05D]" /> Data da Saída
                  </label>
                  <input
                    type="date"
                    value={dataSaida}
                    onChange={(e) => setDataSaida(e.target.value)}
                    className="w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-fg-primary focus:border-[#C7A05D] focus:outline-none"
                  />
                </div>

                {/* Destino / Observações */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-fg-muted flex items-center gap-1.5">
                    <MapPin size={13} className="text-[#C7A05D]" /> Destino / Rota de Venda
                  </label>
                  <input
                    type="text"
                    value={destino}
                    onChange={(e) => setDestino(e.target.value)}
                    placeholder="Ex: Rota Sul, Lojas Centro, Viagem Interior..."
                    className="w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-fg-primary focus:border-[#C7A05D] focus:outline-none"
                  />
                </div>
              </div>

              {/* Cards de Resumo / KPIs da Viagem */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-lg border border-border bg-surface p-3 text-center">
                  <div className="text-[11px] font-semibold text-fg-muted uppercase">
                    Itens Selecionados
                  </div>
                  <div className="text-lg font-bold text-fg-primary mt-0.5">
                    {totais.totalItens} produtos
                  </div>
                </div>

                <div className="rounded-lg border border-[#C7A05D]/40 bg-[#C7A05D]/5 p-3 text-center">
                  <div className="text-[11px] font-semibold text-[#8B6E32] dark:text-[#E5C384] uppercase">
                    Total Peças Viagem
                  </div>
                  <div className="text-lg font-bold text-[#8B6E32] dark:text-[#E5C384] mt-0.5 font-mono">
                    {totais.totalPecas.toLocaleString('pt-BR')} un
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-surface p-3 text-center">
                  <div className="text-[11px] font-semibold text-fg-muted uppercase">
                    Previsão Venda Total
                  </div>
                  <div className="text-lg font-bold text-fg-primary mt-0.5 font-mono">
                    {formatCurrencyBRL(totais.valorTotal)}
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-surface p-3 text-center">
                  <div className="text-[11px] font-semibold text-fg-muted uppercase">
                    Status Estoque
                  </div>
                  <div className="text-xs font-semibold mt-1.5">
                    {totais.itensComExcesso > 0 ? (
                      <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                        <AlertTriangle size={13} /> {totais.itensComExcesso} item(ns) excedem estoque
                      </span>
                    ) : (
                      <span className="text-emerald-600 dark:text-emerald-400">
                        ✓ Saldo suficiente
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Grid de Quantidades dos Selecionados */}
              <div className="rounded-lg border border-border overflow-hidden bg-surface">
                <div className="max-h-[380px] overflow-y-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead className="sticky top-0 z-10 bg-surface-subtle border-b border-border text-xs font-semibold uppercase text-fg-muted tracking-wider">
                      <tr>
                        <th className="py-2.5 px-3 w-16 text-center">Código</th>
                        <th className="py-2.5 px-3">Descrição do Produto</th>
                        <th className="py-2.5 px-3 w-28 text-right">Preço Venda</th>
                        <th className="py-2.5 px-3 w-28 text-right">Estoque Disp.</th>
                        <th className="py-2.5 px-3 w-40 text-center bg-[#C7A05D]/10 border-x border-[#C7A05D]/20">
                          Qtd. Saída (Viagem)
                        </th>
                        <th className="py-2.5 px-3 w-32 text-right">Subtotal</th>
                        <th className="py-2.5 px-2 w-12 text-center"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {selectedProducts.map((prod) => {
                        const qtd = quantidades[prod.id] || 0;
                        const estoque = Number(prod.estoqueAtual || 0);
                        const preco = Number(prod.precoVenda || 0);
                        const subtotal = qtd * preco;
                        const isExcedente = qtd > estoque;

                        return (
                          <tr
                            key={prod.id}
                            className={cn(
                              'hover:bg-surface-hover/70 transition-colors',
                              isExcedente && 'bg-amber-500/5'
                            )}
                          >
                            <td className="py-2.5 px-3 text-center font-mono text-xs text-fg-muted font-medium">
                              {prod.codigo ?? '—'}
                            </td>
                            <td className="py-2.5 px-3 font-medium text-fg-primary">
                              <div>{prod.descricao}</div>
                              {isExcedente && (
                                <div className="text-[11px] text-amber-600 dark:text-amber-400 font-normal flex items-center gap-1 mt-0.5">
                                  <AlertTriangle size={11} />
                                  Atenção: Qtd. solicitada ({qtd}) é maior que o estoque ({estoque})
                                </div>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-xs font-semibold text-fg-primary">
                              {formatCurrencyBRL(preco)}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-xs">
                              <span
                                className={cn(
                                  'font-semibold',
                                  estoque <= 0 ? 'text-amber-600' : 'text-fg-muted'
                                )}
                              >
                                {estoque.toLocaleString('pt-BR')} {prod.unidadeMedida || 'UN'}
                              </span>
                            </td>

                            {/* Coluna de Quantidade para Viagem */}
                            <td className="py-2 px-3 text-center bg-[#C7A05D]/5 border-x border-[#C7A05D]/20">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleQuantidadeChange(prod.id, Math.max(0, qtd - 1))
                                  }
                                  className="h-7 w-7 rounded border border-border bg-surface text-fg-muted hover:text-fg-primary hover:bg-surface-hover font-bold text-sm cursor-pointer"
                                  title="Diminuir 1"
                                >
                                  -
                                </button>
                                <input
                                  type="number"
                                  min={0}
                                  step={1}
                                  value={qtd === 0 ? '' : qtd}
                                  placeholder="0"
                                  onChange={(e) =>
                                    handleQuantidadeChange(prod.id, e.target.value)
                                  }
                                  className={cn(
                                    'w-20 text-center font-mono font-bold text-sm rounded-md border py-1 bg-surface focus:outline-none focus:ring-1',
                                    isExcedente
                                      ? 'border-amber-500 text-amber-600 focus:ring-amber-500'
                                      : 'border-border text-fg-primary focus:border-[#C7A05D] focus:ring-[#C7A05D]'
                                  )}
                                />
                                <button
                                  type="button"
                                  onClick={() => handleQuantidadeChange(prod.id, qtd + 1)}
                                  className="h-7 w-7 rounded border border-border bg-surface text-fg-muted hover:text-fg-primary hover:bg-surface-hover font-bold text-sm cursor-pointer"
                                  title="Aumentar 1"
                                >
                                  +
                                </button>
                              </div>
                            </td>

                            {/* Subtotal da linha */}
                            <td className="py-2.5 px-3 text-right font-mono text-xs font-bold text-fg-primary">
                              {formatCurrencyBRL(subtotal)}
                            </td>

                            {/* Remover item */}
                            <td className="py-2.5 px-2 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(prod.id)}
                                className="text-fg-muted hover:text-red-500 p-1 rounded transition-colors cursor-pointer"
                                title="Remover produto da viagem"
                              >
                                <Trash2 size={15} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Rodapé de Ações do Modal */}
        <div className="flex flex-col sm:flex-row items-center justify-between border-t border-border px-5 py-3.5 bg-surface-subtle gap-3">
          {etapa === 1 ? (
            <>
              <div className="text-xs text-fg-muted">
                <span className="font-bold text-fg-primary">{selectedIds.size}</span> produto(s)
                selecionado(s) de um total de {produtos.length}.
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleClose}>
                  Cancelar
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={selectedIds.size === 0}
                  onClick={() => setEtapa(2)}
                  className="bg-[#C7A05D] hover:bg-[#B38D4A] text-white font-semibold"
                >
                  Avançar para Quantidades ({selectedIds.size})
                  <ArrowRight size={15} className="ml-1.5" />
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEtapa(1)}
                  className="text-xs"
                >
                  <ArrowLeft size={14} className="mr-1.5" /> Voltar para Seleção
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearQuantidades}
                  className="text-xs text-fg-muted hover:text-fg-primary"
                >
                  <RotateCcw size={13} className="mr-1.5" /> Zerar Quantidades
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleClose}>
                  Fechar
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handlePrint}
                  disabled={totais.totalPecas <= 0}
                  className="bg-[#C7A05D] hover:bg-[#B38D4A] text-white font-semibold shadow-sm"
                >
                  <Printer size={15} className="mr-1.5" /> Imprimir Romaneio de Saída
                </Button>
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  );
}

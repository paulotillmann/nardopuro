'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { MobileHeader } from '@/components/mobile/mobile-header';
import {
  getClientesForSelectAction,
  getProdutosForSelectAction,
  createVendaAction,
} from '@/app/actions/vendas';
import { getFormasPagamentoAction } from '@/app/actions/formas-pagamento';
import type { ClienteOption, ProdutoOption, VendaItemFormData } from '@/components/vendas/types';
import type { FormaPagamento } from '@/db/schema/formas-pagamento';
import {
  ArrowLeft,
  User,
  Package,
  Plus,
  Trash2,
  CreditCard,
  DollarSign,
  Loader2,
  CheckCircle2,
  Search,
  FileText,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils/cn';

export default function MobileNovaVendaPage() {
  const router = useRouter();

  // Loading and catalogs
  const [loadingCatalogs, setLoadingCatalogs] = useState(true);
  const [saving, setSaving] = useState(false);
  const [clientes, setClientes] = useState<ClienteOption[]>([]);
  const [produtos, setProdutos] = useState<ProdutoOption[]>([]);
  const [formasPagamento, setFormasPagamento] = useState<FormaPagamento[]>([]);

  // Form State
  const [tipo, setTipo] = useState<'VENDA' | 'ORCAMENTO' | 'PRE_VENDA'>('VENDA');
  const [selectedClienteId, setSelectedClienteId] = useState<string>('');
  const [clienteNomeManual, setClienteNomeManual] = useState<string>('');
  const [clienteSearch, setClienteSearch] = useState('');
  const [isSearchingCliente, setIsSearchingCliente] = useState(false);

  // Items State
  const [itens, setItens] = useState<VendaItemFormData[]>([]);
  const [selectedProdutoId, setSelectedProdutoId] = useState<string>('');
  const [produtoSearch, setProdutoSearch] = useState('');
  const [isSearchingProduct, setIsSearchingProduct] = useState(false);
  const [itemQuantidade, setItemQuantidade] = useState<number>(1);
  const [itemPreco, setItemPreco] = useState<string>('0');
  const [itemDesconto, setItemDesconto] = useState<string>('0');

  // Filtros em tempo real
  const filteredProdutos = useMemo(() => {
    if (!produtoSearch.trim()) return produtos.slice(0, 15);
    const term = produtoSearch.toLowerCase().trim();
    return produtos
      .filter((p) => {
        const desc = (p.descricao || '').toLowerCase();
        const cod = String(p.codigo || '');
        return desc.includes(term) || cod.includes(term);
      })
      .slice(0, 15);
  }, [produtos, produtoSearch]);

  const selectedProdutoObj = useMemo(
    () => produtos.find((p) => p.id === selectedProdutoId),
    [produtos, selectedProdutoId]
  );

  const filteredClientes = useMemo(() => {
    if (!clienteSearch.trim()) return clientes.slice(0, 15);
    const term = clienteSearch.toLowerCase().trim();
    return clientes
      .filter((c) => {
        const nome = (c.nomeRazaoSocial || '').toLowerCase();
        const cod = String(c.codigo || '');
        const doc = (c.cpfCnpj || '').toLowerCase();
        return nome.includes(term) || cod.includes(term) || doc.includes(term);
      })
      .slice(0, 15);
  }, [clientes, clienteSearch]);

  const selectedClienteObj = useMemo(
    () => clientes.find((c) => c.id === selectedClienteId),
    [clientes, selectedClienteId]
  );

  // Payment & Extras
  const [selectedFormaPagamentoId, setSelectedFormaPagamentoId] = useState<string>('');
  const [condicaoPagamento, setCondicaoPagamento] = useState('');
  const [descontoValorGeral, setDescontoValorGeral] = useState<string>('0');
  const [valorFrete, setValorFrete] = useState<string>('0');
  const [observacoes, setObservacoes] = useState('');

  useEffect(() => {
    async function loadCatalogs() {
      setLoadingCatalogs(true);
      try {
        const [resCli, resProd, resFp] = await Promise.all([
          getClientesForSelectAction(),
          getProdutosForSelectAction(),
          getFormasPagamentoAction(),
        ]);

        if (resCli.success && resCli.data) setClientes(resCli.data);
        if (resProd.success && resProd.data) setProdutos(resProd.data);
        if (resFp.success && resFp.data) setFormasPagamento(resFp.data.filter((f) => f.ativo));
      } catch {
        toast.error('Erro ao carregar catálogo de clientes e produtos.');
      } finally {
        setLoadingCatalogs(false);
      }
    }

    loadCatalogs();
  }, []);

  // When selecting a product from catalog
  function handleSelectProduto(pId: string) {
    setSelectedProdutoId(pId);
    const prod = produtos.find((p) => p.id === pId);
    if (prod) {
      setItemPreco(String(prod.precoVenda || '0'));
      setItemQuantidade(1);
      setItemDesconto('0');
    }
  }

  // Add Item to sale list
  function handleAddItem() {
    if (!selectedProdutoId) {
      toast.error('Selecione um produto para adicionar.');
      return;
    }

    const prod = produtos.find((p) => p.id === selectedProdutoId);
    if (!prod) return;

    const qtd = Number(itemQuantidade) || 1;
    const price = parseFloat(String(itemPreco).replace(',', '.')) || 0;
    const desc = parseFloat(String(itemDesconto).replace(',', '.')) || 0;
    const totalItem = Math.max(0, qtd * price - desc);

    const newItem: VendaItemFormData = {
      produtoId: prod.id,
      produtoDescricao: prod.descricao,
      produtoUnidade: prod.unidadeMedida || 'UND',
      quantidade: qtd,
      precoUnitario: price.toFixed(2),
      descontoItemValor: desc.toFixed(2),
      valorTotalItem: totalItem.toFixed(2),
    };

    setItens((prev) => [...prev, newItem]);
    setSelectedProdutoId('');
    setProdutoSearch('');
    setItemQuantidade(1);
    setItemPreco('0');
    setItemDesconto('0');
    toast.success('Produto adicionado ao pedido!');
  }

  function handleRemoveItem(index: number) {
    setItens((prev) => prev.filter((_, idx) => idx !== index));
  }

  // Financial Calculations
  const subtotal = itens.reduce((acc, it) => acc + (parseFloat(String(it.valorTotalItem || '0')) || 0), 0);
  const descGeral = parseFloat(String(descontoValorGeral).replace(',', '.')) || 0;
  const frete = parseFloat(String(valorFrete).replace(',', '.')) || 0;
  const totalGeral = Math.max(0, subtotal - descGeral + frete);

  const formatMoney = (val: number) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  // Save Sale
  async function handleSubmit() {
    if (itens.length === 0) {
      toast.error('Adicione pelo menos um produto à venda.');
      return;
    }

    let finalClienteNome = clienteNomeManual.trim();
    if (selectedClienteId) {
      const cli = clientes.find((c) => c.id === selectedClienteId);
      if (cli) finalClienteNome = cli.nomeRazaoSocial;
    }

    if (!finalClienteNome) {
      finalClienteNome = 'Cliente Consumidor';
    }

    setSaving(true);
    try {
      const payload = {
        tipo,
        status: (tipo === 'ORCAMENTO' ? 'RASCUNHO' : 'APROVADA') as any,
        clienteId: selectedClienteId || undefined,
        clienteNome: finalClienteNome,
        formaPagamentoId: selectedFormaPagamentoId || undefined,
        condicaoPagamento: condicaoPagamento.trim() || undefined,
        descontoValor: descGeral.toFixed(2),
        valorFrete: frete.toFixed(2),
        observacoes: observacoes.trim() || undefined,
        itens: itens.map((it) => ({
          produtoId: it.produtoId,
          produtoDescricao: it.produtoDescricao,
          produtoUnidade: it.produtoUnidade || 'UND',
          quantidade: it.quantidade,
          precoUnitario: it.precoUnitario,
          descontoItemValor: it.descontoItemValor || '0',
          valorTotalItem: it.valorTotalItem || '0',
        })),
      };

      const res = await createVendaAction(payload as any);
      if (res.success) {
        toast.success(`Venda #${String(res.data?.numero || '').padStart(5, '0')} emitida com sucesso!`);
        router.push('/mobile/vendas');
      } else {
        toast.error(res.error || 'Erro ao emitir venda.');
      }
    } catch {
      toast.error('Erro de conexão ao salvar venda.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex-1 flex flex-col pb-6">
      <MobileHeader />

      <div className="px-4 py-3 space-y-4">
        {/* Navigation Bar */}
        <div className="flex items-center justify-between">
          <Link
            href="/mobile/vendas"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#625E57] dark:text-[#AAA59B] hover:text-[#1B1916] dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar para Vendas</span>
          </Link>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#A3814C] dark:text-[#EAC881]">
            Nova Emissão
          </span>
        </div>

        {loadingCatalogs ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-2">
            <Loader2 className="h-8 w-8 animate-spin text-[#C7A05D]" />
            <span className="text-xs text-[#625E57] dark:text-[#AAA59B]">Carregando catálogo...</span>
          </div>
        ) : (
          <div className="space-y-4">
            {/* 1. Tipo da Venda */}
            <div className="rounded-2xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] p-4 shadow-xs space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#625E57] dark:text-[#AAA59B] block">
                Tipo do Documento
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'VENDA', label: 'Venda' },
                  { id: 'ORCAMENTO', label: 'Orçamento' },
                  { id: 'PRE_VENDA', label: 'Pré-Venda' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTipo(t.id as any)}
                    className={cn(
                      'py-2.5 px-2 rounded-xl text-xs font-bold transition-all border text-center cursor-pointer',
                      tipo === t.id
                        ? 'bg-[#C7A05D] text-[#090705] border-[#C7A05D] shadow-xs'
                        : 'bg-[#F7F6F2] dark:bg-[#090705] text-[#625E57] dark:text-[#AAA59B] border-[#E4E0D8] dark:border-[#312B23]'
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Cliente */}
            <div className="rounded-2xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#625E57] dark:text-[#AAA59B]">
                  <User className="h-3.5 w-3.5 text-[#C7A05D]" />
                  <span>Identificação do Cliente</span>
                </div>
                {selectedClienteId && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedClienteId('');
                      setClienteSearch('');
                    }}
                    className="text-[11px] font-bold text-[#C7A05D] hover:underline cursor-pointer"
                  >
                    Trocar Cliente
                  </button>
                )}
              </div>

              {/* Se cliente selecionado */}
              {selectedClienteId && selectedClienteObj ? (
                <div className="p-3 rounded-xl bg-[#FBF6EA] dark:bg-[#C7A05D]/15 border border-[#C7A05D]/30 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1B1916] dark:text-[#F8F5EE] truncate">
                      {selectedClienteObj.nomeRazaoSocial}
                    </p>
                    <div className="flex items-center gap-2 text-[11px] text-[#7C633D] dark:text-[#EAC881] mt-0.5">
                      {selectedClienteObj.codigo && <span>#{selectedClienteObj.codigo}</span>}
                      {selectedClienteObj.cpfCnpj && <span>Doc: {selectedClienteObj.cpfCnpj}</span>}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedClienteId('');
                      setClienteSearch('');
                    }}
                    className="p-1 rounded-lg text-[#8A857C] hover:text-[#B44242] transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#1B1916] dark:text-[#F8F5EE]">
                    Buscar Cliente por Nome ou CPF/CNPJ
                  </label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A857C]" />
                    <input
                      type="text"
                      value={clienteSearch}
                      onChange={(e) => {
                        setClienteSearch(e.target.value);
                        setIsSearchingCliente(true);
                      }}
                      onFocus={() => setIsSearchingCliente(true)}
                      placeholder="Digite o nome ou documento do cliente..."
                      className="w-full rounded-xl border border-[#E4E0D8] dark:border-[#312B23] bg-[#F7F6F2] dark:bg-[#090705] py-2.5 pl-9 pr-8 text-sm font-medium text-[#1B1916] dark:text-[#F8F5EE] placeholder-[#8A857C] focus:border-[#C7A05D] focus:outline-none"
                    />
                    {clienteSearch && (
                      <button
                        type="button"
                        onClick={() => {
                          setClienteSearch('');
                          setIsSearchingCliente(false);
                        }}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-[#8A857C]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Lista filtrada de Clientes */}
                  {isSearchingCliente && (
                    <div className="max-h-48 overflow-y-auto rounded-xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] shadow-md divide-y divide-border/40">
                      {filteredClientes.length === 0 ? (
                        <div className="p-3 text-center text-xs text-fg-muted">
                          Nenhum cliente cadastrado encontrado com este termo.
                        </div>
                      ) : (
                        filteredClientes.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              setSelectedClienteId(c.id);
                              setClienteSearch(c.nomeRazaoSocial);
                              setClienteNomeManual('');
                              setIsSearchingCliente(false);
                            }}
                            className="w-full p-2.5 text-left text-xs hover:bg-[#F1EFEA] dark:hover:bg-[#141210] flex items-center justify-between transition-colors"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="font-bold text-fg-primary truncate">
                                {c.nomeRazaoSocial}
                              </p>
                              <p className="text-[11px] text-fg-muted mt-0.5">
                                {c.cpfCnpj ? `CPF/CNPJ: ${c.cpfCnpj}` : 'Sem documento'}
                              </p>
                            </div>
                            {c.codigo && (
                              <span className="font-mono text-[10px] bg-border/40 px-1.5 py-0.5 rounded ml-2 shrink-0">
                                #{c.codigo}
                              </span>
                            )}
                          </button>
                        ))
                      )}
                    </div>
                  )}

                  {/* Opção de cliente consumidor avulso */}
                  {!selectedClienteId && (
                    <div className="space-y-1 pt-2">
                      <label className="text-xs font-semibold text-[#1B1916] dark:text-[#F8F5EE]">
                        Ou Nome do Cliente Consumidor (Avulso)
                      </label>
                      <input
                        type="text"
                        value={clienteNomeManual}
                        onChange={(e) => setClienteNomeManual(e.target.value)}
                        placeholder="Ex: Maria da Silva / Balcão"
                        className="w-full rounded-xl border border-[#E4E0D8] dark:border-[#312B23] bg-[#F7F6F2] dark:bg-[#090705] py-2.5 px-3 text-sm font-medium text-[#1B1916] dark:text-[#F8F5EE] placeholder-[#8A857C] focus:border-[#C7A05D] focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 3. Adicionar Produtos */}
            <div className="rounded-2xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#625E57] dark:text-[#AAA59B]">
                  <Package className="h-3.5 w-3.5 text-[#C7A05D]" />
                  <span>Produtos do Pedido</span>
                </div>
                <span className="text-xs font-bold text-[#7C633D] dark:text-[#EAC881]">
                  {itens.length} {itens.length === 1 ? 'item' : 'itens'}
                </span>
              </div>

              {/* Product Search & Filter */}
              <div className="space-y-2 pt-1">
                <label className="text-xs font-semibold text-[#1B1916] dark:text-[#F8F5EE]">
                  Buscar e Incluir Produto
                </label>

                {/* Campo de Busca por Digitação */}
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A857C]" />
                  <input
                    type="text"
                    value={produtoSearch}
                    onChange={(e) => {
                      setProdutoSearch(e.target.value);
                      setIsSearchingProduct(true);
                    }}
                    onFocus={() => setIsSearchingProduct(true)}
                    placeholder="Digite parte do nome ou código do produto..."
                    className="w-full rounded-xl border border-[#E4E0D8] dark:border-[#312B23] bg-[#F7F6F2] dark:bg-[#090705] py-2.5 pl-9 pr-8 text-sm font-medium text-[#1B1916] dark:text-[#F8F5EE] placeholder-[#8A857C] focus:border-[#C7A05D] focus:outline-none focus:ring-2 focus:ring-[#C7A05D]/20 shadow-xs"
                  />
                  {produtoSearch && (
                    <button
                      type="button"
                      onClick={() => {
                        setProdutoSearch('');
                        setSelectedProdutoId('');
                        setIsSearchingProduct(false);
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-[#8A857C] hover:text-[#1B1916]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Lista Filtrada suspensa durante a digitação */}
                {isSearchingProduct && !selectedProdutoId && (
                  <div className="max-h-52 overflow-y-auto rounded-xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] shadow-md divide-y divide-border/40 animate-in fade-in duration-150">
                    {filteredProdutos.length === 0 ? (
                      <div className="p-3 text-center text-xs text-fg-muted">
                        Nenhum produto encontrado com &quot;{produtoSearch}&quot;
                      </div>
                    ) : (
                      filteredProdutos.map((p) => {
                        const estoqueNum = parseFloat(String(p.estoqueAtual || '0'));
                        const isSemEstoque = isNaN(estoqueNum) || estoqueNum <= 0;
                        const precoNum = parseFloat(String(p.precoVenda || '0'));

                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              handleSelectProduto(p.id);
                              setProdutoSearch(p.descricao);
                              setIsSearchingProduct(false);
                            }}
                            className="w-full p-2.5 text-left text-xs hover:bg-[#F1EFEA] dark:hover:bg-[#141210] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="font-bold text-fg-primary truncate">
                                {p.descricao}
                              </p>
                              <div className="flex items-center gap-2 text-[11px] text-fg-muted mt-0.5">
                                {p.codigo && (
                                  <span className="font-mono bg-border/40 px-1 py-0.2 rounded text-[10px]">
                                    #{p.codigo}
                                  </span>
                                )}
                                <span
                                  className={cn(
                                    'font-medium',
                                    isSemEstoque
                                      ? 'text-rose-600 dark:text-rose-400'
                                      : 'text-emerald-600 dark:text-emerald-400'
                                  )}
                                >
                                  Estoque: {p.estoqueAtual || '0'} {p.unidadeMedida}
                                </span>
                              </div>
                            </div>

                            <span className="font-extrabold text-xs text-fg-primary tabular-nums shrink-0">
                              {formatMoney(precoNum)}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}

                {/* Produto Selecionado e Formulário de Quantidade/Preço */}
                {selectedProdutoId && selectedProdutoObj && (
                  <div className="p-3 rounded-xl bg-[#F7F6F2] dark:bg-[#090705] border border-[#C7A05D]/40 space-y-3 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between pb-2 border-b border-[#E4E0D8] dark:border-[#312B23]">
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#C7A05D] block">
                          Produto Selecionado
                        </span>
                        <p className="font-bold text-xs text-fg-primary truncate">
                          {selectedProdutoObj.descricao}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProdutoId('');
                          setProdutoSearch('');
                          setIsSearchingProduct(true);
                        }}
                        className="text-[11px] font-bold text-[#C7A05D] hover:underline cursor-pointer ml-2 shrink-0"
                      >
                        Trocar
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {/* Qtd */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#625E57] dark:text-[#AAA59B]">
                          Qtd ({selectedProdutoObj.unidadeMedida || 'UN'})
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={itemQuantidade}
                          onChange={(e) => setItemQuantidade(Math.max(1, Number(e.target.value)))}
                          className="w-full rounded-lg border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] py-2 px-2 text-center text-sm font-bold text-[#1B1916] dark:text-[#F8F5EE]"
                        />
                      </div>

                      {/* Preço Unit */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#625E57] dark:text-[#AAA59B]">
                          Preço Unit.
                        </label>
                        <input
                          type="text"
                          value={itemPreco}
                          onChange={(e) => setItemPreco(e.target.value)}
                          className="w-full rounded-lg border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] py-2 px-2 text-center text-sm font-bold text-[#1B1916] dark:text-[#F8F5EE]"
                        />
                      </div>

                      {/* Desconto Item */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#625E57] dark:text-[#AAA59B]">
                          Desc. (R$)
                        </label>
                        <input
                          type="text"
                          value={itemDesconto}
                          onChange={(e) => setItemDesconto(e.target.value)}
                          className="w-full rounded-lg border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] py-2 px-2 text-center text-sm font-bold text-[#B44242]"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddItem}
                      className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#C7A05D] text-[#090705] font-bold text-xs shadow-xs active:scale-98 transition-all cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Adicionar Item ao Pedido</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Selected Items List */}
              {itens.length > 0 && (
                <div className="space-y-2 pt-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A857C] dark:text-[#AAA59B]">
                    Itens Inclusos
                  </span>
                  <div className="rounded-xl border border-[#E4E0D8] dark:border-[#312B23] divide-y divide-[#F1EFEA] dark:divide-[#312B23] overflow-hidden">
                    {itens.map((it, idx) => (
                      <div key={idx} className="p-3 flex items-center justify-between gap-2 bg-[#FBF6EA]/30 dark:bg-white/[0.02]">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-[#1B1916] dark:text-[#F8F5EE] truncate">
                            {it.produtoDescricao}
                          </p>
                          <p className="text-[11px] text-[#625E57] dark:text-[#AAA59B]">
                            {it.quantidade} × {formatMoney(parseFloat(String(it.precoUnitario || '0')))}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-[#1B1916] dark:text-[#F8F5EE] tabular-nums">
                            {formatMoney(parseFloat(String(it.valorTotalItem || '0')))}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(idx)}
                            className="p-1 rounded-md text-[#B44242] hover:bg-[#FCECEC] dark:hover:bg-[#B44242]/20 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 4. Pagamento e Resumo */}
            <div className="rounded-2xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] p-4 shadow-xs space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#625E57] dark:text-[#AAA59B]">
                <CreditCard className="h-3.5 w-3.5 text-[#C7A05D]" />
                <span>Condições de Pagamento & Totais</span>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#1B1916] dark:text-[#F8F5EE]">
                  Forma de Pagamento
                </label>
                <select
                  value={selectedFormaPagamentoId}
                  onChange={(e) => setSelectedFormaPagamentoId(e.target.value)}
                  className="w-full rounded-xl border border-[#E4E0D8] dark:border-[#312B23] bg-[#F7F6F2] dark:bg-[#090705] py-3 px-3 text-sm font-medium text-[#1B1916] dark:text-[#F8F5EE] focus:border-[#C7A05D] focus:outline-none"
                >
                  <option value="">-- Selecione a forma de pagamento --</option>
                  {formasPagamento.map((fp) => (
                    <option key={fp.id} value={fp.id}>
                      {fp.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#1B1916] dark:text-[#F8F5EE]">
                    Desconto Geral (R$)
                  </label>
                  <input
                    type="text"
                    value={descontoValorGeral}
                    onChange={(e) => setDescontoValorGeral(e.target.value)}
                    placeholder="0,00"
                    className="w-full rounded-xl border border-[#E4E0D8] dark:border-[#312B23] bg-[#F7F6F2] dark:bg-[#090705] py-2.5 px-3 text-sm font-medium text-[#B44242] focus:border-[#C7A05D] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#1B1916] dark:text-[#F8F5EE]">
                    Frete (R$)
                  </label>
                  <input
                    type="text"
                    value={valorFrete}
                    onChange={(e) => setValorFrete(e.target.value)}
                    placeholder="0,00"
                    className="w-full rounded-xl border border-[#E4E0D8] dark:border-[#312B23] bg-[#F7F6F2] dark:bg-[#090705] py-2.5 px-3 text-sm font-medium text-[#1B1916] dark:text-[#F8F5EE] focus:border-[#C7A05D] focus:outline-none"
                  />
                </div>
              </div>

              {/* Observações */}
              <div className="space-y-1 pt-1">
                <label className="text-xs font-semibold text-[#1B1916] dark:text-[#F8F5EE]">
                  Observações do Pedido (Opcional)
                </label>
                <textarea
                  rows={2}
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  placeholder="Instruções de entrega, recados, etc."
                  className="w-full rounded-xl border border-[#E4E0D8] dark:border-[#312B23] bg-[#F7F6F2] dark:bg-[#090705] py-2.5 px-3 text-sm font-medium text-[#1B1916] dark:text-[#F8F5EE] focus:border-[#C7A05D] focus:outline-none"
                />
              </div>

              {/* Summary Card */}
              <div className="mt-3 p-3.5 rounded-xl bg-[#F7F6F2] dark:bg-[#090705] border border-[#E4E0D8] dark:border-[#312B23] space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-[#625E57] dark:text-[#AAA59B]">
                  <span>Subtotal</span>
                  <span className="font-semibold tabular-nums text-[#1B1916] dark:text-[#F8F5EE]">
                    {formatMoney(subtotal)}
                  </span>
                </div>
                {descGeral > 0 && (
                  <div className="flex items-center justify-between text-[#B44242]">
                    <span>Desconto</span>
                    <span className="font-semibold tabular-nums">-{formatMoney(descGeral)}</span>
                  </div>
                )}
                {frete > 0 && (
                  <div className="flex items-center justify-between text-[#625E57] dark:text-[#AAA59B]">
                    <span>Frete</span>
                    <span className="font-semibold tabular-nums text-[#1B1916] dark:text-[#F8F5EE]">
                      +{formatMoney(frete)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between text-base font-extrabold text-[#1B1916] dark:text-[#F8F5EE] pt-2 border-t border-[#E4E0D8] dark:border-[#312B23]">
                  <span>Total do Pedido</span>
                  <span className="text-[#7C633D] dark:text-[#EAC881] tabular-nums">
                    {formatMoney(totalGeral)}
                  </span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={saving || itens.length === 0}
                className="w-full flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C7A05D] via-[#D9B36D] to-[#EAC881] text-[#090705] font-extrabold text-sm shadow-md active:scale-98 transition-all disabled:opacity-50 cursor-pointer"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-[#090705]" />
                    <span>Emitindo Venda...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-[#090705]" />
                    <span>Concluir e Emitir {tipo === 'ORCAMENTO' ? 'Orçamento' : 'Venda'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

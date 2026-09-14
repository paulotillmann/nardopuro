'use client';

import * as React from 'react';
import {
  Tag,
  FileText,
  DollarSign,
  Receipt,
  Boxes,
  ShoppingBag,
  Save,
  ArrowLeft,
  AlertCircle,
  Package,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { Produto } from '@/db/schema/produtos';
import type { CategoriaProduto } from '@/db/schema/produtos';
import type { Fornecedor } from '@/db/schema/fornecedores';
import type { ProdutoFormData, FormTab } from './types';
import {
  maskCurrency,
  maskDecimal,
  formatNumberPtBr,
  parseCurrencyInput,
} from '@/lib/utils/masks-and-validators';
import { Button } from '@/components/ui/button';

export interface ProductFormProps {
  initialData?: Produto | null;
  categories: CategoriaProduto[];
  fornecedores: Fornecedor[];
  onSave: (data: ProdutoFormData) => Promise<{ success: boolean; error?: string }>;
  onCancel: () => void;
}

const TABS: { id: FormTab; label: string; icon: React.ElementType }[] = [
  { id: 'identificacao', label: 'Identificação', icon: Tag },
  { id: 'estoque', label: 'Estoque', icon: Boxes },
  { id: 'precos', label: 'Preços', icon: DollarSign },
  { id: 'comercial', label: 'Comercial', icon: ShoppingBag },
  { id: 'fiscal', label: 'Fiscal / Tributário', icon: FileText },
  { id: 'impostos', label: 'ICMS / Impostos', icon: Receipt },
];

const UNIDADES_MEDIDA = ['UND', 'UN', 'PC', 'CX', 'KG', 'LT', 'MT', 'M2', 'M3', 'HR', 'SV', 'JG', 'KIT', 'PT', 'RL', 'FD', 'GL', 'PAR'];
const ORIGENS_PRODUTO = [
  { value: '0', label: '0 - Nacional' },
  { value: '1', label: '1 - Estrangeira (importação direta)' },
  { value: '2', label: '2 - Estrangeira (adquirida mercado interno)' },
  { value: '3', label: '3 - Nacional com conteúdo importado > 40%' },
  { value: '5', label: '5 - Nacional com conteúdo importado < 40%' },
  { value: '6', label: '6 - Estrangeira (importação direta, sem similar)' },
  { value: '7', label: '7 - Estrangeira (merc. interno, sem similar)' },
  { value: '8', label: '8 - Nacional com conteúdo importado > 70%' },
];

// Helper para input numérico com formatação e máscara PT-BR
interface NumericInputProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  prefix?: string;
  suffix?: string;
  bold?: boolean;
  placeholder?: string;
}

const NumericInput = React.memo(function NumericInput({
  label,
  value,
  onChange,
  prefix,
  suffix,
  bold,
  placeholder,
}: NumericInputProps) {
  const isCurrency = prefix === 'R$';
  const isPercent = suffix === '%';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (isCurrency) {
      onChange(maskCurrency(val));
    } else if (isPercent) {
      onChange(maskDecimal(val, 4));
    } else {
      onChange(val);
    }
  };

  return (
    <div>
      <label className="block text-xs font-semibold text-fg-primary mb-1">{label}</label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-fg-muted font-bold">
            {prefix}
          </span>
        )}
        <input
          type="text"
          placeholder={placeholder || (isCurrency ? '0,00' : isPercent ? '0,0000' : '0')}
          value={value}
          onChange={handleChange}
          className={cn(
            'h-9 w-full rounded-lg border border-border bg-surface text-xs text-fg-primary font-mono focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all',
            prefix ? 'pl-9 pr-3' : 'px-3',
            suffix && 'pr-12',
            bold && 'font-bold text-[#C7A05D]',
          )}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-fg-muted font-semibold">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
});

export function ProductForm({ initialData, categories, fornecedores, onSave, onCancel }: ProductFormProps) {
  const isEditing = !!initialData?.id;
  const [activeTab, setActiveTab] = React.useState<FormTab>('identificacao');

  // 1. Identificação
  const [descricao, setDescricao] = React.useState(initialData?.descricao || '');
  const [codigoEan, setCodigoEan] = React.useState(initialData?.codigoEan || '');
  const [categoriaId, setCategoriaId] = React.useState(initialData?.categoriaId || '');
  const [unidadeMedida, setUnidadeMedida] = React.useState(initialData?.unidadeMedida || 'UND');
  const [qtdEmbalagem, setQtdEmbalagem] = React.useState<number>(initialData?.qtdEmbalagem ?? 1);
  const [ativo, setAtivo] = React.useState(initialData?.ativo ?? true);

  // 2. Fiscal
  const [ncm, setNcm] = React.useState(initialData?.ncm || '');
  const [cest, setCest] = React.useState(initialData?.cest || '');
  const [csosn, setCsosn] = React.useState(initialData?.csosn || '');
  const [cfop, setCfop] = React.useState(initialData?.cfop || '');
  const [cstPisCofins, setCstPisCofins] = React.useState(initialData?.cstPisCofins || '');
  const [classificacaoFiscal, setClassificacaoFiscal] = React.useState(initialData?.classificacaoFiscal || '');
  const [origem, setOrigem] = React.useState(initialData?.origem || '0');

  // 3. Preços
  const [precoCusto, setPrecoCusto] = React.useState(
    initialData?.precoCusto != null && initialData.precoCusto !== ''
      ? formatNumberPtBr(initialData.precoCusto, 2)
      : '',
  );
  const [substituicaoTributaria, setSubstituicaoTributaria] = React.useState(
    initialData?.substituicaoTributaria != null && initialData.substituicaoTributaria !== ''
      ? formatNumberPtBr(initialData.substituicaoTributaria, 4)
      : '',
  );
  const [receitaAliquota, setReceitaAliquota] = React.useState(
    initialData?.receitaAliquota != null && initialData.receitaAliquota !== ''
      ? formatNumberPtBr(initialData.receitaAliquota, 4)
      : '',
  );
  const [precoVenda, setPrecoVenda] = React.useState(
    initialData?.precoVenda != null && initialData.precoVenda !== ''
      ? formatNumberPtBr(initialData.precoVenda, 2)
      : '',
  );
  const [margemLucro, setMargemLucro] = React.useState(
    initialData?.margemLucro != null && initialData.margemLucro !== ''
      ? formatNumberPtBr(initialData.margemLucro, 4)
      : '',
  );

  // 4. ICMS / Impostos
  const [icmsEstadual, setIcmsEstadual] = React.useState(
    initialData?.icmsEstadual != null && initialData.icmsEstadual !== ''
      ? formatNumberPtBr(initialData.icmsEstadual, 4)
      : '',
  );
  const [icmsOutrosUf, setIcmsOutrosUf] = React.useState(
    initialData?.icmsOutrosUf != null && initialData.icmsOutrosUf !== ''
      ? formatNumberPtBr(initialData.icmsOutrosUf, 4)
      : '',
  );
  const [valorIpi, setValorIpi] = React.useState(
    initialData?.valorIpi != null && initialData.valorIpi !== ''
      ? formatNumberPtBr(initialData.valorIpi, 4)
      : '',
  );
  const [valorCofins, setValorCofins] = React.useState(
    initialData?.valorCofins != null && initialData.valorCofins !== ''
      ? formatNumberPtBr(initialData.valorCofins, 4)
      : '',
  );

  // 5. Estoque
  const [estoqueAtual, setEstoqueAtual] = React.useState(
    initialData?.estoqueAtual != null && initialData.estoqueAtual !== ''
      ? String(initialData.estoqueAtual).replace('.', ',')
      : '',
  );
  const [estoqueMinimo, setEstoqueMinimo] = React.useState(
    initialData?.estoqueMinimo != null && initialData.estoqueMinimo !== ''
      ? String(initialData.estoqueMinimo).replace('.', ',')
      : '',
  );
  const [estoqueCompra, setEstoqueCompra] = React.useState(
    initialData?.estoqueCompra != null && initialData.estoqueCompra !== ''
      ? String(initialData.estoqueCompra).replace('.', ',')
      : '',
  );
  const [estoqueFarmacia, setEstoqueFarmacia] = React.useState(
    initialData?.estoqueFarmacia != null && initialData.estoqueFarmacia !== ''
      ? String(initialData.estoqueFarmacia).replace('.', ',')
      : '',
  );
  const [estoqueTester, setEstoqueTester] = React.useState(
    initialData?.estoqueTester != null && initialData.estoqueTester !== ''
      ? String(initialData.estoqueTester).replace('.', ',')
      : '',
  );
  const [localizacao, setLocalizacao] = React.useState(initialData?.localizacao || '');

  // 6. Comercial
  const [precoPromocional, setPrecoPromocional] = React.useState(
    initialData?.precoPromocional != null && initialData.precoPromocional !== ''
      ? formatNumberPtBr(initialData.precoPromocional, 2)
      : '',
  );
  const [comissao, setComissao] = React.useState(
    initialData?.comissao != null && initialData.comissao !== ''
      ? formatNumberPtBr(initialData.comissao, 4)
      : '',
  );
  const [marca, setMarca] = React.useState(initialData?.marca || '');
  const [unidadeModelo, setUnidadeModelo] = React.useState(initialData?.unidadeModelo || '');
  const [fornecedorId, setFornecedorId] = React.useState(initialData?.fornecedorId || '');

  // Handlers para cálculo automático entre Custo, Venda e Margem de Lucro
  const handlePrecoCustoChange = React.useCallback((novoCustoStr: string) => {
    setPrecoCusto(novoCustoStr);
    const custoNum = parseCurrencyInput(novoCustoStr);
    const margemNum = parseCurrencyInput(margemLucro);
    const vendaNum = parseCurrencyInput(precoVenda);

    if (custoNum > 0) {
      if (margemLucro !== '' && margemNum !== 0) {
        const venda = custoNum * (1 + margemNum / 100);
        setPrecoVenda(formatNumberPtBr(venda, 2));
      } else if (precoVenda !== '' && vendaNum > 0) {
        const margem = ((vendaNum - custoNum) / custoNum) * 100;
        setMargemLucro(formatNumberPtBr(margem, 2));
      }
    }
  }, [margemLucro, precoVenda]);

  const handlePrecoVendaChange = React.useCallback((novoPrecoVendaStr: string) => {
    setPrecoVenda(novoPrecoVendaStr);
    const vendaNum = parseCurrencyInput(novoPrecoVendaStr);
    const custoNum = parseCurrencyInput(precoCusto);

    if (custoNum > 0 && novoPrecoVendaStr !== '' && vendaNum > 0) {
      const margem = ((vendaNum - custoNum) / custoNum) * 100;
      setMargemLucro(formatNumberPtBr(margem, 2));
    } else if (!novoPrecoVendaStr || vendaNum === 0) {
      setMargemLucro('');
    }
  }, [precoCusto]);

  const handleMargemLucroChange = React.useCallback((novaMargemStr: string) => {
    setMargemLucro(novaMargemStr);
    const margemNum = parseCurrencyInput(novaMargemStr);
    const custoNum = parseCurrencyInput(precoCusto);

    if (custoNum > 0 && novaMargemStr !== '') {
      const venda = custoNum * (1 + margemNum / 100);
      setPrecoVenda(formatNumberPtBr(venda, 2));
    }
  }, [precoCusto]);

  // Status
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!descricao.trim()) {
      setErrorMessage('Por favor, informe a descrição do produto.');
      setActiveTab('identificacao');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload: ProdutoFormData = {
        id: initialData?.id,
        descricao: descricao.trim().toUpperCase(),
        codigoEan: codigoEan.trim() || undefined,
        categoriaId: categoriaId || undefined,
        unidadeMedida: unidadeMedida || 'UND',
        qtdEmbalagem,
        ncm: ncm.trim() || undefined,
        cest: cest.trim() || undefined,
        csosn: csosn.trim() || undefined,
        cfop: cfop.trim() || undefined,
        cstPisCofins: cstPisCofins.trim() || undefined,
        classificacaoFiscal: classificacaoFiscal.trim() || undefined,
        origem: origem || '0',
        precoCusto,
        substituicaoTributaria,
        receitaAliquota,
        precoVenda,
        margemLucro,
        icmsEstadual,
        icmsOutrosUf,
        valorIpi,
        valorCofins,
        estoqueAtual,
        estoqueMinimo,
        estoqueCompra,
        estoqueFarmacia,
        estoqueTester,
        localizacao: localizacao.trim().toUpperCase() || undefined,
        precoPromocional: precoPromocional || undefined,
        comissao,
        marca: marca.trim().toUpperCase() || undefined,
        unidadeModelo: unidadeModelo.trim().toUpperCase() || undefined,
        fornecedorId: fornecedorId || undefined,
        ativo,
      };

      const res = await onSave(payload);
      if (!res.success) {
        setErrorMessage(res.error || 'Ocorreu um erro ao salvar o produto.');
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao processar formulário.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-surface border border-border/80 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
            <Package size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-sans text-sm font-bold text-fg-primary">
                {isEditing ? `Editar: ${initialData.descricao}` : 'Cadastrar Novo Produto'}
              </h3>
              {isEditing && (
                <span className="font-mono text-[11px] text-fg-muted font-bold">#COD {initialData.codigo}</span>
              )}
            </div>
            <p className="text-xs text-fg-muted mt-0.5">
              Preencha os dados nas abas abaixo. Campos fiscais e tributários são opcionais.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            <ArrowLeft size={14} /><span>Cancelar / Voltar</span>
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={isSubmitting}
          >
            <Save size={14} />
            <span>{isSubmitting ? 'Gravando...' : isEditing ? 'Atualizar Produto' : 'Salvar Produto'}</span>
          </Button>
        </div>
      </div>

      {errorMessage && (
        <div className="rounded-lg border border-[#B44242]/30 bg-[#B44242]/10 p-3.5 text-xs text-[#B44242] flex items-start gap-2.5 animate-in slide-in-from-top-2">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <div className="space-y-0.5"><span className="font-bold">Atenção:</span><p>{errorMessage}</p></div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="rounded-xl border border-border/80 bg-surface shadow-xs overflow-hidden">
        <div className="flex overflow-x-auto border-b border-border bg-surface-subtle">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-2 px-5 py-3 text-xs font-bold whitespace-nowrap transition-all cursor-pointer border-b-2',
                  activeTab === tab.id
                    ? 'border-[#C7A05D] text-[#C7A05D] bg-surface'
                    : 'border-transparent text-fg-muted hover:text-fg-primary hover:bg-brand-50',
                )}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="p-5 space-y-4">
          {/* 1. Identificação */}
          {activeTab === 'identificacao' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs animate-in fade-in duration-200">
              <div className="sm:col-span-4">
                <label className="block text-xs font-bold text-fg-primary mb-1">Descrição do Produto: *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: PROCESSADOR INTEL CORE I7 13700K 3.4GHZ 30MB"
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value.toUpperCase())}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary uppercase placeholder:normal-case focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-fg-primary mb-1">Código de Barras (EAN):</label>
                <input
                  type="text"
                  placeholder="7899999999999"
                  value={codigoEan}
                  onChange={(e) => setCodigoEan(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 font-mono text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-fg-primary mb-1">Categoria:</label>
                <select
                  value={categoriaId}
                  onChange={(e) => setCategoriaId(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
                >
                  <option value="">Selecione...</option>
                  {categories.filter(c => c.ativo).map((c) => (
                    <option key={c.id} value={c.id}>{c.nome}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-fg-primary mb-1">Unidade de Medida:</label>
                <select
                  value={unidadeMedida}
                  onChange={(e) => setUnidadeMedida(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
                >
                  {UNIDADES_MEDIDA.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-fg-primary mb-1">Qtd por Embalagem:</label>
                <input
                  type="number"
                  min={1}
                  value={qtdEmbalagem}
                  onChange={(e) => setQtdEmbalagem(Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>
              {/* Status Ativo */}
              <div className="sm:col-span-4 p-3.5 rounded-lg bg-brand-50 border border-border/80 flex items-start gap-2.5">
                <input
                  type="checkbox"
                  id="check-produto-ativo"
                  checked={ativo}
                  onChange={(e) => setAtivo(e.target.checked)}
                  className="mt-0.5"
                />
                <div>
                  <label htmlFor="check-produto-ativo" className="text-xs font-bold text-fg-primary cursor-pointer select-none">
                    Produto Ativo no Sistema
                  </label>
                  <p className="text-[11px] text-fg-muted mt-0.5">
                    Produtos inativos não são exibidos em orçamentos, PDVs ou relatórios de estoque.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 2. Estoque */}
          {activeTab === 'estoque' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs animate-in fade-in duration-200">
              <div>
                <label className="block text-xs font-bold text-fg-primary mb-1">Estoque Atual:</label>
                <input
                  type="text"
                  placeholder="0"
                  value={estoqueAtual}
                  onChange={(e) => setEstoqueAtual(maskDecimal(e.target.value, 3))}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 font-mono font-bold text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-fg-primary mb-1">Estoque Mínimo:</label>
                <input
                  type="text"
                  placeholder="0"
                  value={estoqueMinimo}
                  onChange={(e) => setEstoqueMinimo(maskDecimal(e.target.value, 3))}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 font-mono text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
                <span className="text-[11px] text-fg-muted mt-1 block">Quando o estoque atingir este valor, um alerta será exibido.</span>
              </div>
              <div>
                <label className="block text-xs font-bold text-fg-primary mb-1">Estoque de Compra:</label>
                <input
                  type="text"
                  placeholder="0"
                  value={estoqueCompra}
                  onChange={(e) => setEstoqueCompra(maskDecimal(e.target.value, 3))}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 font-mono text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
                <span className="text-[11px] text-fg-muted mt-1 block">Total comprado desde a abertura da loja. Não é saldo — não é abatido por vendas.</span>
              </div>
              <div>
                <label className="block text-xs font-bold text-fg-primary mb-1">Estoque na Farmácia:</label>
                <input
                  type="text"
                  placeholder="0"
                  value={estoqueFarmacia}
                  onChange={(e) => setEstoqueFarmacia(maskDecimal(e.target.value, 3))}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 font-mono text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
                <span className="text-[11px] text-fg-muted mt-1 block">Unidades que estão fisicamente na farmácia. Já incluídas no estoque atual.</span>
              </div>
              <div>
                <label className="block text-xs font-bold text-fg-primary mb-1">Estoque em Tester:</label>
                <input
                  type="text"
                  placeholder="0"
                  value={estoqueTester}
                  onChange={(e) => setEstoqueTester(maskDecimal(e.target.value, 3))}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 font-mono text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
                <span className="text-[11px] text-fg-muted mt-1 block">Unidades abertas para demonstração, não disponíveis para venda.</span>
              </div>
              <div>
                <label className="block text-xs font-semibold text-fg-primary mb-1">Localização Física:</label>
                <input
                  type="text"
                  placeholder="Ex: RUA A / PRATELEIRA 02"
                  value={localizacao}
                  onChange={(e) => setLocalizacao(e.target.value.toUpperCase())}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary uppercase placeholder:normal-case focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>
            </div>
          )}

          {/* 3. Preços */}
          {activeTab === 'precos' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs animate-in fade-in duration-200">
              <NumericInput label="Preço de Custo (R$):" value={precoCusto} onChange={handlePrecoCustoChange} prefix="R$" />
              <NumericInput label="Preço de Venda (R$):" value={precoVenda} onChange={handlePrecoVendaChange} prefix="R$" bold />
              <NumericInput label="Margem de Lucro (%):" value={margemLucro} onChange={handleMargemLucroChange} suffix="%" />
              <div className="sm:col-span-3 p-3 rounded-lg bg-brand-50 border border-border/80 text-[11px] text-fg-muted">
                <strong>Cálculo Automático:</strong> Ao digitar o Preço de Venda, a Margem de Lucro é calculada com base no custo. Da mesma forma, ao informar a Margem de Lucro, o Preço de Venda é calculado automaticamente.
              </div>
            </div>
          )}

          {/* 4. Comercial */}
          {activeTab === 'comercial' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs animate-in fade-in duration-200">
              <NumericInput label="Preço Promocional (R$):" value={precoPromocional} onChange={setPrecoPromocional} prefix="R$" />
              <NumericInput label="Comissão do Vendedor (%):" value={comissao} onChange={setComissao} suffix="%" />
              <div>
                <label className="block text-xs font-semibold text-fg-primary mb-1">Marca / Fabricante:</label>
                <input
                  type="text"
                  placeholder="Ex: INTEL, AMD, KINGSTON"
                  value={marca}
                  onChange={(e) => setMarca(e.target.value.toUpperCase())}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary uppercase placeholder:normal-case focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-fg-primary mb-1">Modelo / Referência:</label>
                <input
                  type="text"
                  placeholder="Ex: BX8071513700K"
                  value={unidadeModelo}
                  onChange={(e) => setUnidadeModelo(e.target.value.toUpperCase())}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary uppercase placeholder:normal-case focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-fg-primary mb-1">Fornecedor Principal:</label>
                <select
                  value={fornecedorId}
                  onChange={(e) => setFornecedorId(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
                >
                  <option value="">Nenhum / Não vinculado</option>
                  {fornecedores.filter(f => f.ativo).map((f) => (
                    <option key={f.id} value={f.id}>{f.nomeRazaoSocial}{f.nomeFantasia ? ` (${f.nomeFantasia})` : ''}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* 5. Fiscal */}
          {activeTab === 'fiscal' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs animate-in fade-in duration-200">
              <div>
                <label className="block text-xs font-bold text-fg-primary mb-1">NCM:</label>
                <input
                  type="text"
                  placeholder="0000.00.00"
                  value={ncm}
                  onChange={(e) => setNcm(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 font-mono text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-fg-primary mb-1">CEST:</label>
                <input
                  type="text"
                  placeholder="00.000.00"
                  value={cest}
                  onChange={(e) => setCest(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 font-mono text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-fg-primary mb-1">CSOSN:</label>
                <input
                  type="text"
                  placeholder="Ex: 102"
                  value={csosn}
                  onChange={(e) => setCsosn(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 font-mono text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-fg-primary mb-1">CFOP Padrão:</label>
                <input
                  type="text"
                  placeholder="Ex: 5102"
                  value={cfop}
                  onChange={(e) => setCfop(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 font-mono text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-fg-primary mb-1">CST PIS/COFINS:</label>
                <input
                  type="text"
                  placeholder="Ex: 01"
                  value={cstPisCofins}
                  onChange={(e) => setCstPisCofins(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 font-mono text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-fg-primary mb-1">Origem do Produto:</label>
                <select
                  value={origem}
                  onChange={(e) => setOrigem(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
                >
                  {ORIGENS_PRODUTO.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-fg-primary mb-1">Classificação Fiscal:</label>
                <input
                  type="text"
                  placeholder="Classificação fiscal ou enquadramento IPI"
                  value={classificacaoFiscal}
                  onChange={(e) => setClassificacaoFiscal(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>
              <div className="sm:col-span-4 p-3 rounded-lg bg-[#A86F18]/10 border border-[#A86F18]/20 text-[11px] text-[#A86F18]">
                <strong>Nota fiscal:</strong> Os campos NCM, CSOSN, CFOP e Origem são obrigatórios para emissão de NF-e. O CEST é obrigatório quando o produto está sujeito a ICMS-ST.
              </div>
            </div>
          )}

          {/* 6. ICMS / Impostos */}
          {activeTab === 'impostos' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs animate-in fade-in duration-200">
              <NumericInput label="ICMS Estadual (%):" value={icmsEstadual} onChange={setIcmsEstadual} suffix="%" />
              <NumericInput label="ICMS Outros UFs (%):" value={icmsOutrosUf} onChange={setIcmsOutrosUf} suffix="%" />
              <NumericInput label="IPI (%):" value={valorIpi} onChange={setValorIpi} suffix="%" />
              <NumericInput label="COFINS (%):" value={valorCofins} onChange={setValorCofins} suffix="%" />
              <div className="sm:col-span-4 p-3 rounded-lg bg-[#A86F18]/10 border border-[#A86F18]/20 text-[11px] text-[#A86F18]">
                <strong>Atenção:</strong> As alíquotas de ICMS, IPI e COFINS são utilizadas para cálculo automático na emissão de NF-e. Consulte a legislação vigente do seu estado.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="flex items-center justify-end gap-2.5 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancelar / Voltar à Lista
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting}
        >
          <Save size={14} />
          <span>{isSubmitting ? 'Salvando...' : isEditing ? 'Gravar Alterações' : 'Salvar Produto'}</span>
        </Button>
      </div>
    </form>
  );
}

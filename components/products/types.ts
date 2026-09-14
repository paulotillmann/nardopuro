import type { Produto } from '@/db/schema/produtos';
import type { CategoriaProduto } from '@/db/schema/produtos';

export interface ProdutoKPIs {
  total: number;
  ativos: number;
  inativos: number;
  valorEstoque: number;
  valorEstoqueVenda: number;
  qtdeTotalEstoque: number;
  qtdeTotalComprados: number;
  mediaMargemLucro: number;
  abaixoMinimo?: number;
}

export interface ProdutosResponse {
  success: boolean;
  data: Produto[];
  kpis: ProdutoKPIs;
  error?: string;
}

export interface ProdutoFormData {
  id?: string;

  // Identificação
  codigoEan?: string;
  descricao: string;
  categoriaId?: string;
  unidadeMedida?: string;
  qtdEmbalagem?: number;

  // Fiscal
  ncm?: string;
  cest?: string;
  csosn?: string;
  cfop?: string;
  cstPisCofins?: string;
  classificacaoFiscal?: string;
  origem?: string;

  // Preços
  precoCusto?: string | number;
  substituicaoTributaria?: string | number;
  receitaAliquota?: string | number;
  precoVenda?: string | number;
  margemLucro?: string | number;

  // ICMS
  icmsEstadual?: string | number;
  icmsOutrosUf?: string | number;
  valorIpi?: string | number;
  valorCofins?: string | number;

  // Estoque
  estoqueAtual?: string | number;
  estoqueMinimo?: string | number;
  estoqueCompra?: string | number;
  estoqueFarmacia?: string | number;
  estoqueTester?: string | number;
  localizacao?: string;

  // Comercial
  precoPromocional?: string | number;
  comissao?: string | number;
  marca?: string;
  unidadeModelo?: string;
  fornecedorId?: string;

  // Status
  ativo?: boolean;
}

export type ViewMode = 'list' | 'create' | 'edit';

export type FormTab = 'identificacao' | 'fiscal' | 'precos' | 'impostos' | 'estoque' | 'comercial';

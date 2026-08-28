import type { Fornecedor } from '@/db/schema/fornecedores';

export type TipoPessoa = 'PF' | 'PJ';

export interface FornecedorRow extends Fornecedor {
  // campos auxiliares formatados se necessário
}

export interface FornecedorKPIs {
  total: number;
  ativos: number;
  inativos: number;
  limiteTotal: number;
}

export interface FornecedoresResponse {
  success: boolean;
  data: Fornecedor[];
  kpis: FornecedorKPIs;
  error?: string;
}

export interface FornecedorFormData {
  id?: string;
  tipoPessoa: TipoPessoa;
  nomeRazaoSocial: string;
  nomeFantasia?: string;
  cpfCnpj?: string;
  rgIe?: string;
  inscricaoMunicipal?: string;

  // Endereço
  cep?: string;
  endereco?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  estado?: string;
  ibge?: string;

  // Contato
  telefone?: string;
  celular?: string;
  email?: string;
  site?: string;
  contatoNome?: string;
  contatoCargo?: string;

  // Comercial
  categoria?: string;
  condicaoPagamento?: string;
  prazoEntregaDias?: number;
  freteTipo?: string;
  limiteCredito?: string | number;
  tabelaPreco?: number;

  // Observações e status
  observacoes?: string;
  ativo?: boolean;
}

export type ViewMode = 'list' | 'create' | 'edit';

import type { Cliente } from '@/db/schema/clientes';

export type TipoPessoa = 'PF' | 'PJ';

export interface ClienteRow extends Cliente {
  // campos auxiliares formatados se necessário
}

export interface ClienteKPIs {
  total: number;
  ativos: number;
  inativos: number;
  limiteTotal: number;
}

export interface ClientesResponse {
  success: boolean;
  data: Cliente[];
  kpis: ClienteKPIs;
  error?: string;
}

export interface ClienteFormData {
  id?: string;
  tipoPessoa: TipoPessoa;
  nomeRazaoSocial: string;
  nomeFantasia?: string;
  cpfCnpj?: string;
  rgIe?: string;
  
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
  
  // Comercial / Fiscal
  representanteId?: string;
  suframa?: string;
  contribuinte?: boolean;
  classificacao?: string;
  
  // Financeiro
  limiteCredito?: string | number;
  tabelaPreco?: number;
  
  // Observações e status
  observacoes?: string;
  ativo?: boolean;
}

export type ViewMode = 'list' | 'create' | 'edit';

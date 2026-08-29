import type { FormaPagamento } from '@/db/schema/formas-pagamento';

export interface FormaPagamentoKPIs {
  total: number;
  ativos: number;
  inativos: number;
}

export interface FormasPagamentoResponse {
  success: boolean;
  data: FormaPagamento[];
  kpis: FormaPagamentoKPIs;
  error?: string;
}

export interface FormaPagamentoFormData {
  id?: string;
  nome: string;
  descricao?: string;
  tipo?: string;
  prazo?: number;
  parcelas?: number;
  acrescimoPercentual?: string;
  descontoPercentual?: string;
  ativo?: boolean;
}

export type ViewMode = 'list' | 'create' | 'edit';

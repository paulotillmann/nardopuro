import type { ContaReceber } from '@/db/schema/contas-receber';

export type StatusContaReceber = 'ABERTO' | 'LIQUIDADO' | 'LIQUIDADO_PARCIAL' | 'CANCELADO';

// Status visual derivado (calculado no frontend/backend)
export type StatusVisual = 'A_VENCER' | 'VENCIDO' | StatusContaReceber;

export interface ContaReceberRow extends ContaReceber {
  // Campos auxiliares calculados / originados da venda
  statusVisual?: StatusVisual;
  vendedorId?: string | null;
  vendedorNome?: string | null;
}

export interface ContaReceberKPIs {
  totalReceber: number;       // Soma dos ABERTO do mês
  totalRecebido: number;      // Soma dos LIQUIDADO do mês
  totalAVencer: number;       // Soma dos ABERTO com vencimento futuro
  totalVencido: number;       // Soma dos ABERTO com vencimento passado
  qtdTitulos: number;         // Total de títulos
  qtdVencidos: number;        // Qtd de títulos vencidos
  percentualLiquidado: number; // % liquidado no período
}

export interface ContasReceberResponse {
  success: boolean;
  data: ContaReceberRow[];
  kpis: ContaReceberKPIs;
  error?: string;
}

export interface ContaReceberFormData {
  id?: string;
  documento?: string;
  parcela?: number;
  totalParcelas?: number;
  vendaId?: string;
  vendaNumero?: number;
  clienteId?: string;
  clienteNome?: string;
  formaPagamentoId?: string;
  formaPagamentoNome?: string;
  dataEmissao?: string;
  dataVencimento: string;
  valorOriginal: string | number;
  categoria?: string;
  observacoes?: string;
  condicaoPagamento?: string;
}

export interface ParcelaPreview {
  numero: number;
  total: number;
  documento: string;
  dias: number;
  dataVencimento: string;
  valor: number;
  isVencida?: boolean;
}

export interface LiquidacaoFormData {
  dataLiquidacao: string;
  valorPago: string | number;
  valorJuros?: string | number;
  valorMulta?: string | number;
  valorDesconto?: string | number;
  observacoes?: string;
}

export interface ClienteOption {
  id: string;
  codigo: number | null;
  nomeRazaoSocial: string;
  cpfCnpj: string | null;
}

export interface FormaPagamentoOption {
  id: string;
  codigo: number | null;
  nome: string;
  tipo: string | null;
}

export type ViewMode = 'list' | 'create' | 'edit';

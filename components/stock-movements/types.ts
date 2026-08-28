import type { MovimentacaoEstoque } from '@/db/schema/movimentacoes-estoque';

export type TipoMovimento = 'ENTRADA' | 'SAIDA' | 'AJUSTE_POSITIVO' | 'AJUSTE_NEGATIVO';

export type TipoEntrada = 'Compra' | 'Devolução de Cliente' | 'Ajuste de Inventário' | 'Transferência' | 'Bonificação' | 'Outro';

export interface MovimentacaoRow extends MovimentacaoEstoque {
  produtoDescricao?: string;
  produtoCodigo?: number;
  produtoUnidade?: string;
  fornecedorNome?: string;
}

export interface MovimentacaoKPIs {
  totalEntradas: number;
  valorTotalEntradas: number;
  entradasMes: number;
  ultimaEntrada: string | null;
}

export interface MovimentacoesResponse {
  success: boolean;
  data: MovimentacaoRow[];
  kpis: MovimentacaoKPIs;
  error?: string;
}

export interface EntradaEstoqueFormData {
  produtoId: string;
  fornecedorId?: string;
  tipoEntrada: TipoEntrada;
  quantidade: string | number;
  custoUnitario: string | number;
  numeroNf?: string;
  serieNf?: string;
  dataNf?: string;
  motivo?: string;
}

export type ViewMode = 'list' | 'create';

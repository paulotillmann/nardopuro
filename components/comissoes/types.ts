export interface ComissaoVendaItem {
  id: string;
  produtoId: string;
  produtoDescricao: string;
  produtoUnidade: string;
  quantidade: number;
  precoUnitario: number;
  descontoItemValor: number;
  valorTotalItem: number;
  precoCusto: number;
  custoTotalItem: number;
  lucroItem: number;
  margemPercentual: number;
}

export interface ComissaoItemRow {
  // Identificação do título / recebimento
  contaReceberId: string;
  contaReceberNumero: number;
  documento: string;
  parcela: number;
  totalParcelas: number;
  statusConta: string;
  dataLiquidacao: string | null;
  dataEmissaoConta: string;
  dataVencimento: string;
  
  // Venda associada
  vendaId: string;
  vendaNumero: number;
  tipoVenda: string;
  statusVenda: string;
  dataEmissaoVenda: string;
  condicaoPagamento: string | null;
  formaPagamentoNome: string | null;
  
  // Cliente
  clienteId: string | null;
  clienteNome: string;
  
  // Vendedor
  vendedorId: string | null;
  vendedorNome: string;
  comissaoPercentual: number;
  
  // Valores financeiros do título e da venda
  valorVendaTotal: number;
  valorOriginalTitulo: number;
  valorPagoTitulo: number;
  
  // Custos e Lucro
  custoTotalVenda: number;
  custoProporcionalTitulo: number;
  lucroBrutoTitulo: number;
  margemLucroPercentual: number;
  
  // Comissão calculada
  valorComissao: number;

  // Itens da venda (opcional, pode ser carregado sob demanda ou pré-carregado)
  totalItens?: number;
  itens?: ComissaoVendaItem[];
}

export interface ComissaoResumoVendedor {
  vendedorId: string | null;
  vendedorNome: string;
  comissaoPercentual: number;
  qtdVendasPagas: number;
  totalVendidoPago: number;
  custoTotal: number;
  lucroBruto: number;
  margemMediaPercentual: number;
  totalComissao: number;
  ticketMedio: number;
}

export interface ComissaoKPIs {
  totalFaturadoPago: number;
  custoTotalMercadoria: number;
  lucroBrutoTotal: number;
  totalComissoes: number;
  margemMediaGeral: number;
  qtdTitulosPagos: number;
  qtdVendedoresAtivos: number;
}

export interface VendedorOption {
  id: string;
  nome: string;
  comissaoPercentual: number;
}

export interface ComissoesResponse {
  success: boolean;
  error?: string;
  items: ComissaoItemRow[];
  resumoVendedores: ComissaoResumoVendedor[];
  kpis: ComissaoKPIs;
  vendedoresOptions: VendedorOption[];
}

export interface ComissoesFilterState {
  periodoTipo: 'mes_atual' | 'mes_anterior' | 'ano_atual' | 'tudo' | 'personalizado';
  dataInicio: string;
  dataFim: string;
  vendedorId: string; // 'todos' ou ID
  searchTerm: string;
  formaPagamento: string; // 'todos' ou nome
  viewMode: 'resumo' | 'detalhado';
}

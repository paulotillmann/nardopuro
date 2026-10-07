import type {
  ComissaoItemRow,
  ComissaoResumoVendedor,
} from '@/components/comissoes/types';

function formatDate(dateVal: string | null | undefined): string {
  if (!dateVal) return '';
  try {
    const d = new Date(dateVal);
    return isNaN(d.getTime()) ? String(dateVal) : d.toLocaleDateString('pt-BR');
  } catch {
    return String(dateVal || '');
  }
}

function formatNumBR(val: number): string {
  return val.toFixed(2).replace('.', ',');
}

/**
 * Exporta os dados de comissões em formato CSV compatível nativamente com Microsoft Excel (PT-BR)
 */
export function exportComissoesToExcel({
  items,
  resumoVendedores,
  viewMode,
  filename = 'comissoes_vendas_nardo_puro.csv',
}: {
  items: ComissaoItemRow[];
  resumoVendedores: ComissaoResumoVendedor[];
  viewMode: 'resumo' | 'detalhado' | 'ambos';
  filename?: string;
}) {
  const rows: string[] = [];

  // UTF-8 BOM para garantir acentuação correta no Excel
  const BOM = '\uFEFF';

  if (viewMode === 'resumo' || viewMode === 'ambos') {
    rows.push('--- RESUMO CONSOLIDADO POR VENDEDOR ---');
    rows.push(
      [
        'Vendedor',
        '% Comissão',
        'Qtd Vendas Pagas',
        'Total Vendido Pago (R$)',
        'Custo Total Produtos (R$)',
        'Lucro Bruto (R$)',
        'Margem Média (%)',
        'Total Comissão (R$)',
        'Ticket Médio (R$)',
      ].join(';')
    );

    for (const r of resumoVendedores) {
      rows.push(
        [
          `"${r.vendedorNome}"`,
          formatNumBR(r.comissaoPercentual) + '%',
          r.qtdVendasPagas,
          formatNumBR(r.totalVendidoPago),
          formatNumBR(r.custoTotal),
          formatNumBR(r.lucroBruto),
          formatNumBR(r.margemMediaPercentual) + '%',
          formatNumBR(r.totalComissao),
          formatNumBR(r.ticketMedio),
        ].join(';')
      );
    }
    rows.push('');
  }

  if (viewMode === 'detalhado' || viewMode === 'ambos') {
    rows.push('--- DETALHAMENTO DE TÍTULOS E VENDAS PAGAS ---');
    rows.push(
      [
        'Documento',
        'Nº Venda',
        'Data Liquidação',
        'Vendedor',
        'Cliente',
        'Forma de Pagamento',
        'Valor Total Venda (R$)',
        'Valor Pago Título (R$)',
        'Custo Proporcional (R$)',
        'Lucro Bruto (R$)',
        'Margem (%)',
        '% Comissão',
        'Valor Comissão (R$)',
      ].join(';')
    );

    for (const i of items) {
      rows.push(
        [
          `"${i.documento}"`,
          i.vendaNumero || '',
          formatDate(i.dataLiquidacao),
          `"${i.vendedorNome}"`,
          `"${i.clienteNome.replace(/"/g, '""')}"`,
          `"${i.formaPagamentoNome || ''}"`,
          formatNumBR(i.valorVendaTotal),
          formatNumBR(i.valorPagoTitulo),
          formatNumBR(i.custoProporcionalTitulo),
          formatNumBR(i.lucroBrutoTitulo),
          formatNumBR(i.margemLucroPercentual) + '%',
          formatNumBR(i.comissaoPercentual) + '%',
          formatNumBR(i.valorComissao),
        ].join(';')
      );
    }
  }

  const csvContent = BOM + rows.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

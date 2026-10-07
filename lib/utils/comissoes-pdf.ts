import type {
  ComissaoItemRow,
  ComissaoResumoVendedor,
  ComissaoKPIs,
} from '@/components/comissoes/types';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';

export interface GenerateComissoesPdfOptions {
  items: ComissaoItemRow[];
  resumoVendedores: ComissaoResumoVendedor[];
  kpis: ComissaoKPIs;
  periodoDescricao: string;
  vendedorFilterNome: string;
  usuarioNome?: string;
  viewMode?: 'resumo' | 'detalhado' | 'ambos';
}

function formatDateBR(dateVal: string | Date | null | undefined): string {
  if (!dateVal) return '—';
  try {
    if (dateVal instanceof Date) {
      return dateVal.toLocaleDateString('pt-BR');
    }
    if (typeof dateVal === 'string') {
      if (dateVal.includes('T')) {
        const d = new Date(dateVal);
        return isNaN(d.getTime()) ? dateVal : d.toLocaleDateString('pt-BR');
      }
      const d = new Date(dateVal + 'T12:00:00');
      return isNaN(d.getTime()) ? dateVal : d.toLocaleDateString('pt-BR');
    }
    return '—';
  } catch {
    return '—';
  }
}

/**
 * Gera um relatório executivo profissional em PDF de Comissões de Vendas
 * estruturado com a identidade visual e padrão de design da NARDO PURO.
 */
export function generateComissoesPdf({
  items,
  resumoVendedores,
  kpis,
  periodoDescricao,
  vendedorFilterNome = 'Todos os Vendedores',
  usuarioNome = 'ADMINISTRADOR',
  viewMode = 'ambos',
}: GenerateComissoesPdfOptions) {
  const dataEmissao = new Date();
  const dataEmissaoStr = dataEmissao.toLocaleDateString('pt-BR');
  const horaEmissaoStr = dataEmissao.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  const logoUrl = window.location.origin + '/img/logomarcar_oficial.png';

  // 1. Linhas do Resumo por Vendedor
  const resumoRowsHtml = resumoVendedores
    .map((v, index) => {
      const margemClass = v.margemMediaPercentual >= 30 ? 'text-green' : v.margemMediaPercentual >= 15 ? 'text-gold' : 'text-amber';
      return `
        <tr>
          <td style="text-align: center; color: #666; font-weight: 600;">${index + 1}</td>
          <td style="font-weight: 700; color: #111;">${v.vendedorNome}</td>
          <td style="text-align: center; font-weight: 600; color: #555;">${v.comissaoPercentual.toFixed(2)}%</td>
          <td style="text-align: center; font-weight: 600;">${v.qtdVendasPagas}</td>
          <td style="text-align: right; font-weight: 600;">${formatCurrencyBRL(v.totalVendidoPago)}</td>
          <td style="text-align: right; color: #666;">${formatCurrencyBRL(v.custoTotal)}</td>
          <td style="text-align: right; font-weight: 700; color: #15803d;">${formatCurrencyBRL(v.lucroBruto)}</td>
          <td style="text-align: center; font-weight: 700;" class="${margemClass}">${v.margemMediaPercentual.toFixed(1)}%</td>
          <td style="text-align: right; font-weight: 800; color: #b45309; background-color: #fffbeb;">${formatCurrencyBRL(v.totalComissao)}</td>
        </tr>
      `;
    })
    .join('');

  // 2. Linhas do Detalhamento
  const detalheRowsHtml = items
    .map((row, index) => {
      return `
        <tr>
          <td style="text-align: center; color: #666;">${index + 1}</td>
          <td style="font-weight: 700; color: #111;">
            ${row.documento}
            ${row.vendaNumero ? `<div style="font-size: 8.5px; color: #777;">Venda #${row.vendaNumero}</div>` : ''}
          </td>
          <td style="text-align: center; font-size: 9px; color: #333;">${formatDateBR(row.dataLiquidacao)}</td>
          <td style="font-weight: 600; color: #222;">${row.vendedorNome}</td>
          <td style="color: #444; max-width: 140px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${row.clienteNome}</td>
          <td style="font-size: 9px; color: #555;">${row.formaPagamentoNome || '—'}</td>
          <td style="text-align: right; font-weight: 600; color: #111;">${formatCurrencyBRL(row.valorPagoTitulo)}</td>
          <td style="text-align: right; color: #666;">${formatCurrencyBRL(row.custoProporcionalTitulo)}</td>
          <td style="text-align: right; font-weight: 600; color: #15803d;">${formatCurrencyBRL(row.lucroBrutoTitulo)}</td>
          <td style="text-align: center; font-weight: 600; color: #555;">${row.comissaoPercentual.toFixed(1)}%</td>
          <td style="text-align: right; font-weight: 800; color: #b45309; background-color: #fffbeb;">${formatCurrencyBRL(row.valorComissao)}</td>
        </tr>
      `;
    })
    .join('');

  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8" />
      <title>Relatório Executivo de Comissões — NARDO PURO</title>
      <style>
        @page {
          size: A4 landscape;
          margin: 10mm 10mm 12mm 10mm;
        }
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        body {
          background-color: #ffffff;
          color: #1a1a1a;
          font-size: 10px;
          line-height: 1.35;
          padding: 10px;
        }

        /* Barra de Ação Não Imprimível */
        .no-print-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #090705;
          color: #F8F5EE;
          padding: 12px 20px;
          border-radius: 8px;
          margin-bottom: 16px;
          border: 1px solid #C7A05D;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        .btn-group {
          display: flex;
          gap: 10px;
        }
        .btn-action {
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
          padding: 8px 16px;
          border-radius: 6px;
          border: 1px solid #333;
          background: #1e1e1e;
          color: #fff;
          transition: all 0.2s;
        }
        .btn-action:hover {
          background: #333;
        }
        .btn-print {
          background: #C7A05D;
          color: #090705;
          border-color: #C7A05D;
          font-weight: 700;
        }
        .btn-print:hover {
          background: #eac881;
        }

        /* Cabeçalho da Empresa */
        .header-box {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 2px solid #C7A05D;
          padding-bottom: 12px;
          margin-bottom: 14px;
        }
        .empresa-col {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .logo-box img {
          height: 48px;
          width: auto;
          object-fit: contain;
        }
        .empresa-nome {
          font-size: 16px;
          font-weight: 800;
          color: #090705;
          letter-spacing: 0.5px;
        }
        .empresa-doc {
          font-size: 9px;
          color: #555;
          margin-top: 2px;
        }
        .empresa-end {
          font-size: 8.5px;
          color: #777;
        }
        .titulo-col {
          text-align: center;
        }
        .doc-title {
          font-size: 17px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #090705;
        }
        .doc-sub {
          font-size: 10px;
          color: #C7A05D;
          font-weight: 600;
          margin-top: 2px;
        }
        .meta-col {
          text-align: right;
          font-size: 9px;
          color: #444;
          background: #fdfbf7;
          padding: 8px 12px;
          border-radius: 6px;
          border: 1px solid #ece5d8;
        }
        .meta-row {
          margin-bottom: 3px;
        }
        .meta-row:last-child {
          margin-bottom: 0;
        }
        .meta-lbl {
          font-weight: 600;
          color: #666;
        }
        .meta-val {
          font-weight: 700;
          color: #111;
        }

        /* KPIs em Cards */
        .kpi-container {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 8px;
          margin-bottom: 14px;
        }
        .kpi-card {
          background: #fbfaf8;
          border: 1px solid #e5dfd5;
          border-radius: 6px;
          padding: 8px 10px;
          text-align: center;
        }
        .kpi-card.highlight {
          background: #fdfbf7;
          border-color: #C7A05D;
        }
        .kpi-card.commission {
          background: #fffbeb;
          border-color: #f59e0b;
        }
        .kpi-card.success {
          background: #f0fdf4;
          border-color: #86efac;
        }
        .kpi-lbl {
          font-size: 8px;
          font-weight: 700;
          text-transform: uppercase;
          color: #666;
          letter-spacing: 0.5px;
          margin-bottom: 4px;
        }
        .kpi-val {
          font-size: 13px;
          font-weight: 800;
          color: #111;
          font-variant-numeric: tabular-nums;
        }
        .kpi-val.gold { color: #854d0e; }
        .kpi-val.green { color: #15803d; }
        .kpi-val.amber { color: #b45309; }

        /* Seção Título */
        .section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #f4efe6;
          border-left: 4px solid #C7A05D;
          padding: 6px 10px;
          margin-top: 14px;
          margin-bottom: 8px;
          border-radius: 0 4px 4px 0;
        }
        .section-title {
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
          color: #090705;
          letter-spacing: 0.3px;
        }
        .section-badge {
          font-size: 9px;
          font-weight: 700;
          background: #fff;
          padding: 2px 8px;
          border-radius: 12px;
          border: 1px solid #dcd4c5;
          color: #666;
        }

        /* Tabelas */
        table.tabela-relatorio {
          width: 100%;
          border-collapse: collapse;
          font-size: 9px;
          margin-bottom: 12px;
        }
        table.tabela-relatorio th {
          background-color: #1b1916;
          color: #F8F5EE;
          font-weight: 700;
          font-size: 8px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          padding: 6px 6px;
          border: 1px solid #2a2723;
        }
        table.tabela-relatorio th.th-gold {
          background-color: #7c633d;
          color: #ffffff;
        }
        table.tabela-relatorio td {
          padding: 5px 6px;
          border: 1px solid #e6e2da;
          vertical-align: middle;
          font-variant-numeric: tabular-nums;
        }
        table.tabela-relatorio tbody tr:nth-child(even) {
          background-color: #faf8f5;
        }
        table.tabela-relatorio tfoot td {
          background-color: #f1ede4;
          font-weight: 800;
          border-top: 2px solid #1b1916;
          padding: 6px 6px;
          font-size: 9.5px;
        }

        .text-green { color: #15803d; }
        .text-gold { color: #854d0e; }
        .text-amber { color: #b45309; }

        /* Rodapé */
        .footer-relatorio {
          margin-top: 20px;
          border-top: 1px solid #e0dbd1;
          padding-top: 8px;
          display: flex;
          justify-content: space-between;
          font-size: 8px;
          color: #888;
        }

        @media print {
          .no-print-bar {
            display: none !important;
          }
          body {
            padding: 0;
          }
          .page-break {
            page-break-before: always;
          }
        }
      </style>
    </head>
    <body>
      <!-- Barra Superior Interativa -->
      <div class="no-print-bar">
        <div>
          <strong>Relatório de Comissões de Vendas</strong> — Período: <em>${periodoDescricao}</em> | Filtro: <em>${vendedorFilterNome}</em>
        </div>
        <div class="btn-group">
          <button class="btn-action" onclick="window.close()">Fechar Janela</button>
          <button class="btn-action btn-print" onclick="window.print()">🖨️ Imprimir / Salvar em PDF</button>
        </div>
      </div>

      <!-- Cabeçalho Executivo -->
      <div class="header-box">
        <div class="empresa-col">
          <div class="logo-box">
            <img src="${logoUrl}" alt="NARDO PURO" />
          </div>
          <div>
            <div class="empresa-nome">NARDO PURO</div>
            <div class="empresa-doc">CNPJ: 14.133.397/0001-02 — IE: 001.823347-0090</div>
            <div class="empresa-end">RUA PAULINO ABDALA, 115 — BOSQUE | ARAGUARI - MG</div>
          </div>
        </div>

        <div class="titulo-col">
          <div class="doc-title">Comissões de Vendedores</div>
          <div class="doc-sub">Apuração sobre Lucro Real de Vendas Pagas</div>
        </div>

        <div class="meta-col">
          <div class="meta-row">
            <span class="meta-lbl">Emissão:</span>
            <span class="meta-val">${dataEmissaoStr} às ${horaEmissaoStr}</span>
          </div>
          <div class="meta-row">
            <span class="meta-lbl">Período:</span>
            <span class="meta-val">${periodoDescricao}</span>
          </div>
          <div class="meta-row">
            <span class="meta-lbl">Usuário:</span>
            <span class="meta-val">${usuarioNome}</span>
          </div>
        </div>
      </div>

      <!-- Indicadores de Performance (KPIs) -->
      <div class="kpi-container">
        <div class="kpi-card highlight">
          <div class="kpi-lbl">Total Faturado Pago</div>
          <div class="kpi-val gold">${formatCurrencyBRL(kpis.totalFaturadoPago)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-lbl">Custo Total Produtos</div>
          <div class="kpi-val">${formatCurrencyBRL(kpis.custoTotalMercadoria)}</div>
        </div>
        <div class="kpi-card success">
          <div class="kpi-lbl">Lucro Operacional Bruto</div>
          <div class="kpi-val green">${formatCurrencyBRL(kpis.lucroBrutoTotal)}</div>
        </div>
        <div class="kpi-card commission">
          <div class="kpi-lbl">Total de Comissões a Pagar</div>
          <div class="kpi-val amber">${formatCurrencyBRL(kpis.totalComissoes)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-lbl">Margem / Títulos Pagos</div>
          <div class="kpi-val">${kpis.margemMediaGeral.toFixed(1)}% <span style="font-size: 10px; font-weight: normal; color: #666;">(${kpis.qtdTitulosPagos} títulos)</span></div>
        </div>
      </div>

      <!-- SEÇÃO 1: RESUMO POR VENDEDOR -->
      ${
        viewMode === 'resumo' || viewMode === 'ambos'
          ? `
      <div class="section-header">
        <span class="section-title">1. Resumo Consolidado por Vendedor</span>
        <span class="section-badge">${resumoVendedores.length} vendedor(es) com vendas pagas</span>
      </div>

      <table class="tabela-relatorio">
        <thead>
          <tr>
            <th style="width: 28px; text-align: center;">#</th>
            <th style="text-align: left;">VENDEDOR(A)</th>
            <th style="width: 75px; text-align: center;">% COMISSÃO</th>
            <th style="width: 70px; text-align: center;">QTD VENDAS</th>
            <th style="width: 105px; text-align: right;">TOTAL RECEBIDO</th>
            <th style="width: 100px; text-align: right;">CUSTO TOTAL</th>
            <th style="width: 105px; text-align: right;">LUCRO BRUTO</th>
            <th style="width: 75px; text-align: center;">MARGEM %</th>
            <th class="th-gold" style="width: 110px; text-align: right;">TOTAL COMISSÃO</th>
          </tr>
        </thead>
        <tbody>
          ${
            resumoRowsHtml ||
            `<tr><td colspan="9" style="text-align:center; padding: 18px; color: #888;">Nenhuma comissão apurada no período.</td></tr>`
          }
        </tbody>
        ${
          resumoVendedores.length > 0
            ? `
        <tfoot>
          <tr>
            <td colspan="4" style="text-align: right; text-transform: uppercase;">TOTAIS CONSOLIDADOS:</td>
            <td style="text-align: right;">${formatCurrencyBRL(kpis.totalFaturadoPago)}</td>
            <td style="text-align: right; color: #666;">${formatCurrencyBRL(kpis.custoTotalMercadoria)}</td>
            <td style="text-align: right; color: #15803d;">${formatCurrencyBRL(kpis.lucroBrutoTotal)}</td>
            <td style="text-align: center;">${kpis.margemMediaGeral.toFixed(1)}%</td>
            <td style="text-align: right; color: #b45309; background-color: #fef3c7;">${formatCurrencyBRL(kpis.totalComissoes)}</td>
          </tr>
        </tfoot>
        `
            : ''
        }
      </table>
      `
          : ''
      }

      <!-- SEÇÃO 2: DETALHAMENTO DAS VENDAS PAGAS -->
      ${
        viewMode === 'detalhado' || viewMode === 'ambos'
          ? `
      <div class="section-header ${viewMode === 'ambos' && resumoVendedores.length > 4 ? 'page-break' : ''}">
        <span class="section-title">2. Detalhamento de Vendas e Títulos Liquidados</span>
        <span class="section-badge">${items.length} título(s) pagos apurados</span>
      </div>

      <table class="tabela-relatorio">
        <thead>
          <tr>
            <th style="width: 24px; text-align: center;">#</th>
            <th style="width: 95px; text-align: left;">DOCUMENTO</th>
            <th style="width: 70px; text-align: center;">LIQUIDAÇÃO</th>
            <th style="width: 110px; text-align: left;">VENDEDOR(A)</th>
            <th style="text-align: left;">CLIENTE</th>
            <th style="width: 85px; text-align: left;">FORMA PGTO</th>
            <th style="width: 85px; text-align: right;">VALOR PAGO</th>
            <th style="width: 80px; text-align: right;">CUSTO ITENS</th>
            <th style="width: 85px; text-align: right;">LUCRO BRUTO</th>
            <th style="width: 55px; text-align: center;">% COM.</th>
            <th class="th-gold" style="width: 90px; text-align: right;">COMISSÃO</th>
          </tr>
        </thead>
        <tbody>
          ${
            detalheRowsHtml ||
            `<tr><td colspan="11" style="text-align:center; padding: 20px; color: #888;">Nenhuma venda detalhada encontrada.</td></tr>`
          }
        </tbody>
        ${
          items.length > 0
            ? `
        <tfoot>
          <tr>
            <td colspan="6" style="text-align: right; text-transform: uppercase;">TOTAIS DOS TÍTULOS (${items.length}):</td>
            <td style="text-align: right;">${formatCurrencyBRL(kpis.totalFaturadoPago)}</td>
            <td style="text-align: right; color: #666;">${formatCurrencyBRL(kpis.custoTotalMercadoria)}</td>
            <td style="text-align: right; color: #15803d;">${formatCurrencyBRL(kpis.lucroBrutoTotal)}</td>
            <td style="text-align: center;">—</td>
            <td style="text-align: right; color: #b45309; background-color: #fef3c7;">${formatCurrencyBRL(kpis.totalComissoes)}</td>
          </tr>
        </tfoot>
        `
            : ''
        }
      </table>
      `
          : ''
      }

      <!-- Rodapé do Relatório -->
      <div class="footer-relatorio">
        <div>NARDO PURO ERP — Gestão Empresarial Integrada</div>
        <div>Documento emitido em ${dataEmissaoStr} às ${horaEmissaoStr} por ${usuarioNome}</div>
        <div>Fórmula: Comissão = (Valor Pago - Custo Proporcional dos Produtos) × % Comissão do Vendedor</div>
      </div>

      <script>
        window.onload = function() {
          setTimeout(function() {
            window.print();
          }, 350);
        };
      </script>
    </body>
    </html>
  `;

  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
  }
}

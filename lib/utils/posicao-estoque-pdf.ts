import type { PosicaoEstoqueItem } from '@/app/actions/posicao-estoque';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';

export interface GeneratePosicaoEstoquePdfOptions {
  items: PosicaoEstoqueItem[];
  searchTerm?: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
  usuarioNome?: string;
}

function formatDateBR(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

function formatNumberBR(val: number | null | undefined, minDec = 0, maxDec = 3): string {
  const num = Number(val || 0);
  return num.toLocaleString('pt-BR', {
    minimumFractionDigits: minDec,
    maximumFractionDigits: maxDec,
  });
}

/**
 * Gera um relatório impresso da Posição de Estoque consolidada,
 * idêntico ao grid do sistema, com totalizadores e abertura automática da janela de impressão/PDF.
 */
export function generatePosicaoEstoquePdf({
  items,
  searchTerm = '',
  sortBy = 'descricao',
  sortDirection = 'asc',
  usuarioNome = 'ADMINISTRADOR',
}: GeneratePosicaoEstoquePdfOptions) {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const logoUrl = `${origin}/img/logomarcar_oficial.png`;

  const now = new Date();
  const dataEmissaoStr = now.toLocaleDateString('pt-BR');
  const horaEmissaoStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  // Cálculos consolidados dos totais
  const totalProdutos = items.length;
  let totalEstoqueAtual = 0;
  let totalEstoqueCompra = 0;
  let totalEstoqueFarmacia = 0;
  let totalEstoqueTester = 0;
  let produtosZerados = 0;

  items.forEach((item) => {
    const atual = Number(item.estoqueAtual || 0);
    const compra = Number(item.estoqueCompra || 0);
    const farmacia = Number(item.estoqueFarmacia || 0);
    const tester = Number(item.estoqueTester || 0);

    totalEstoqueAtual += atual;
    totalEstoqueCompra += compra;
    totalEstoqueFarmacia += farmacia;
    totalEstoqueTester += tester;

    if (atual <= 0) {
      produtosZerados += 1;
    }
  });

  const filtroTexto = searchTerm.trim()
    ? `Filtrado por: "${searchTerm.trim()}"`
    : 'Todos os produtos cadastrados';

  // Geração das linhas da tabela
  const rowsHtml = items
    .map((item, idx) => {
      const isZerado = (item.estoqueAtual || 0) <= 0;
      const codigoFormatado = item.codigo ? `#${item.codigo}` : '—';
      const unFormatada = item.unidadeMedida ? item.unidadeMedida.toUpperCase() : 'UND';

      return `
      <tr class="${idx % 2 === 1 ? 'row-alt' : ''}">
        <td style="text-align: center; font-size: 10px; color: #555; width: 35px;">${idx + 1}</td>
        <td style="text-align: center; font-family: monospace; font-size: 10.5px; font-weight: 700; width: 65px; color: #111;">
          ${codigoFormatado}
        </td>
        <td style="text-align: left; font-weight: 600; color: #111;">
          <div class="prod-desc">${item.descricao}</div>
          <div class="prod-sub">
            <span>UN: ${unFormatada}</span>
            ${item.codigoEan ? `<span style="margin-left: 8px;">EAN: ${item.codigoEan}</span>` : ''}
          </div>
        </td>
        <td style="text-align: right; font-weight: 700; width: 90px;">
          <span class="${isZerado ? 'badge-zerado' : 'val-estoque'}">
            ${formatNumberBR(item.estoqueAtual)}
          </span>
        </td>
        <td style="text-align: right; width: 85px; color: #333; font-weight: 600;">
          ${formatNumberBR(item.estoqueCompra)}
        </td>
        <td style="text-align: right; width: 85px; color: #333; font-weight: 600;">
          ${formatNumberBR(item.estoqueFarmacia)}
        </td>
        <td style="text-align: right; width: 85px; color: #333; font-weight: 600;">
          ${formatNumberBR(item.estoqueTester)}
        </td>
        <td style="text-align: right; width: 100px; font-weight: 700; color: #111;">
          ${formatCurrencyBRL(item.precoVenda)}
        </td>
        <td style="text-align: center; width: 90px; color: #444; font-size: 10px;">
          ${formatDateBR(item.dataUltimaCompra)}
        </td>
        <td style="text-align: center; width: 90px; color: #444; font-size: 10px;">
          ${formatDateBR(item.dataUltimaVenda)}
        </td>
      </tr>`;
    })
    .join('');

  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Posição de Estoque — NARDO PURO</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: 'Segoe UI', Arial, Helvetica, sans-serif;
          color: #1b1916;
          background: #fff;
          padding: 14px 18px;
          font-size: 11px;
          line-height: 1.35;
        }

        /* Barra de Ações na Tela (não sai na impressão) */
        .no-print-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 14px;
          padding: 10px 14px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
        }
        .no-print-info {
          font-size: 12px;
          color: #475569;
          font-weight: 500;
        }
        .btn-group {
          display: flex;
          gap: 8px;
        }
        .btn-action {
          padding: 7px 16px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          border: 1px solid #cbd5e1;
          background: #ffffff;
          color: #334155;
          transition: all 0.2s;
        }
        .btn-action:hover {
          background: #f1f5f9;
        }
        .btn-print {
          background: #C7A05D;
          border-color: #A3814C;
          color: #ffffff;
        }
        .btn-print:hover {
          background: #A3814C;
        }

        /* Top Header Principal */
        .header-box {
          border: 2px solid #0D0C0A;
          margin-bottom: 10px;
          display: flex;
          align-items: stretch;
          background: #fff;
        }
        .empresa-col {
          flex: 1.4;
          padding: 8px 12px;
          display: flex;
          align-items: center;
          gap: 14px;
          border-right: 2px solid #0D0C0A;
        }
        .logo-box {
          width: 60px;
          height: 60px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .logo-box img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }
        .empresa-nome {
          font-size: 14px;
          font-weight: 900;
          letter-spacing: 0.5px;
          color: #0D0C0A;
          margin-bottom: 2px;
        }
        .empresa-doc {
          font-size: 9.5px;
          font-weight: 700;
          color: #333;
          margin-bottom: 1px;
        }
        .empresa-end {
          font-size: 9px;
          font-weight: 500;
          color: #555;
        }

        .titulo-col {
          flex: 1.6;
          padding: 8px 12px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          text-align: center;
          border-right: 2px solid #0D0C0A;
        }
        .doc-title {
          font-size: 14px;
          font-weight: 900;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          color: #0D0C0A;
          margin-bottom: 2px;
        }
        .doc-sub {
          font-size: 10px;
          font-weight: 600;
          color: #C7A05D;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }

        .meta-col {
          flex: 1;
          padding: 6px 10px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          font-size: 9.5px;
          background: #faf9f5;
        }
        .meta-row {
          display: flex;
          justify-content: space-between;
          padding: 1.5px 0;
          border-bottom: 1px dotted #e4e0d8;
        }
        .meta-row:last-child {
          border-bottom: none;
        }
        .meta-lbl {
          font-weight: 700;
          color: #555;
          text-transform: uppercase;
        }
        .meta-val {
          font-weight: 800;
          color: #111;
        }

        /* Resumo / Cards de Indicadores */
        .kpi-container {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 6px;
          margin-bottom: 10px;
        }
        .kpi-card {
          border: 1px solid #D3CEC3;
          border-radius: 4px;
          padding: 5px 8px;
          background: #FDFCFB;
          text-align: center;
        }
        .kpi-card.highlight {
          border-color: #C7A05D;
          background: #FBF6EA;
        }
        .kpi-lbl {
          font-size: 8px;
          font-weight: 800;
          text-transform: uppercase;
          color: #625E57;
          margin-bottom: 2px;
          letter-spacing: 0.2px;
        }
        .kpi-val {
          font-size: 12px;
          font-weight: 900;
          color: #0D0C0A;
          font-variant-numeric: tabular-nums;
        }
        .kpi-val.gold {
          color: #A3814C;
        }

        /* Tabela Principal */
        .tabela-relatorio {
          width: 100%;
          border-collapse: collapse;
          border: 1.5px solid #0D0C0A;
          font-size: 10.5px;
        }
        .tabela-relatorio th {
          background: #0D0C0A;
          color: #ffffff;
          padding: 6px 6px;
          font-size: 9px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.4px;
          border: 1px solid #333;
          vertical-align: middle;
        }
        .tabela-relatorio th.th-gold {
          background: #2A2723;
          color: #EAC881;
          border-color: #3B2E1E;
        }
        .tabela-relatorio td {
          padding: 4.5px 6px;
          border: 1px solid #E4E0D8;
          vertical-align: middle;
          font-variant-numeric: tabular-nums;
        }
        .tabela-relatorio tr.row-alt {
          background-color: #FAF9F5;
        }
        .tabela-relatorio tfoot td {
          background: #F1EFEA;
          border-top: 2px solid #0D0C0A;
          border-bottom: 2px solid #0D0C0A;
          font-weight: 900;
          font-size: 11px;
          padding: 6px 6px;
          color: #0D0C0A;
        }

        .prod-desc {
          font-size: 11px;
          font-weight: 700;
          color: #0D0C0A;
          line-height: 1.2;
        }
        .prod-sub {
          font-size: 8.5px;
          color: #625E57;
          font-weight: 500;
          margin-top: 1px;
        }
        .badge-zerado {
          display: inline-block;
          font-size: 9px;
          font-weight: 800;
          color: #b91c1c;
          background: #fee2e2;
          padding: 1px 4px;
          border-radius: 3px;
        }
        .val-estoque {
          color: #0D0C0A;
        }

        /* Rodapé de Página */
        .footer-relatorio {
          margin-top: 12px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 9px;
          color: #625E57;
          border-top: 1px solid #E4E0D8;
          padding-top: 6px;
        }

        @media print {
          @page {
            size: landscape;
            margin: 8mm 10mm;
          }
          body {
            padding: 0;
            background: #fff;
          }
          .no-print-bar {
            display: none !important;
          }
          .tabela-relatorio th {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .kpi-card {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      </style>
    </head>
    <body>
      <!-- Barra Superior de Ações em Tela -->
      <div class="no-print-bar">
        <div class="no-print-info">
          Visualização para Impressão e PDF — <strong>${totalProdutos}</strong> itens listados
        </div>
        <div class="btn-group">
          <button class="btn-action" onclick="window.close()">Fechar</button>
          <button class="btn-action btn-print" onclick="window.print()">🖨️ Imprimir / Salvar PDF</button>
        </div>
      </div>

      <!-- Cabeçalho do Relatório -->
      <div class="header-box">
        <!-- Empresa Info -->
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

        <!-- Título e Subtítulo -->
        <div class="titulo-col">
          <div class="doc-title">Relatório de Posição de Estoque</div>
          <div class="doc-sub">Saldos Físicos, Compras, Farmácia, Testers e Giro</div>
        </div>

        <!-- Metadados de Emissão -->
        <div class="meta-col">
          <div class="meta-row">
            <span class="meta-lbl">Emissão:</span>
            <span class="meta-val">${dataEmissaoStr} às ${horaEmissaoStr}</span>
          </div>
          <div class="meta-row">
            <span class="meta-lbl">Filtro:</span>
            <span class="meta-val" style="font-size: 8.5px; max-width: 140px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
              ${searchTerm.trim() ? searchTerm.trim() : 'Todos os Itens'}
            </span>
          </div>
          <div class="meta-row">
            <span class="meta-lbl">Usuário:</span>
            <span class="meta-val">${usuarioNome}</span>
          </div>
        </div>
      </div>

      <!-- Resumo de Indicadores / Totais em Cards -->
      <div class="kpi-container">
        <div class="kpi-card">
          <div class="kpi-lbl">Total Itens</div>
          <div class="kpi-val">${totalProdutos}</div>
        </div>
        <div class="kpi-card highlight">
          <div class="kpi-lbl">Estoque Físico Total</div>
          <div class="kpi-val gold">${formatNumberBR(totalEstoqueAtual)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-lbl">Estoque Comprado</div>
          <div class="kpi-val">${formatNumberBR(totalEstoqueCompra)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-lbl">Estoque Farmácia</div>
          <div class="kpi-val">${formatNumberBR(totalEstoqueFarmacia)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-lbl">Estoque Tester</div>
          <div class="kpi-val">${formatNumberBR(totalEstoqueTester)}</div>
        </div>
      </div>

      <!-- Tabela Idêntica ao Grid -->
      <table class="tabela-relatorio">
        <thead>
          <tr>
            <th style="width: 35px; text-align: center;">#</th>
            <th style="width: 65px; text-align: center;">CÓDIGO</th>
            <th style="text-align: left;">NOME DO PRODUTO / DESCRIÇÃO</th>
            <th class="th-gold" style="width: 90px; text-align: right;">ESTOQUE ATUAL</th>
            <th style="width: 85px; text-align: right;">EST. COMPRA</th>
            <th style="width: 85px; text-align: right;">EST. FARMÁCIA</th>
            <th style="width: 85px; text-align: right;">EST. TESTER</th>
            <th style="width: 100px; text-align: right;">PREÇO VENDA</th>
            <th style="width: 90px; text-align: center;">ÚLT. COMPRA</th>
            <th style="width: 90px; text-align: center;">ÚLT. VENDA</th>
          </tr>
        </thead>
        <tbody>
          ${
            rowsHtml ||
            `
          <tr>
            <td colspan="10" style="text-align: center; padding: 24px; color: #888; font-size: 12px;">
              Nenhum produto encontrado para a seleção atual.
            </td>
          </tr>`
          }
        </tbody>
        ${
          items.length > 0
            ? `
        <tfoot>
          <tr>
            <td colspan="3" style="text-align: right; text-transform: uppercase; letter-spacing: 0.5px;">
              TOTAIS CONSOLIDADOS (${totalProdutos} PRODUTOS):
            </td>
            <td style="text-align: right; color: #7C633D;">
              ${formatNumberBR(totalEstoqueAtual)}
            </td>
            <td style="text-align: right;">
              ${formatNumberBR(totalEstoqueCompra)}
            </td>
            <td style="text-align: right;">
              ${formatNumberBR(totalEstoqueFarmacia)}
            </td>
            <td style="text-align: right;">
              ${formatNumberBR(totalEstoqueTester)}
            </td>
            <td style="text-align: right; color: #888;">
              —
            </td>
            <td colspan="2" style="text-align: center; font-size: 9px; color: #666; font-weight: normal;">
              ${produtosZerados > 0 ? `${produtosZerados} item(ns) zerado(s)` : 'Todos com saldo'}
            </td>
          </tr>
        </tfoot>`
            : ''
        }
      </table>

      <!-- Rodapé Institucional -->
      <div class="footer-relatorio">
        <div>NARDO PURO ERP — Sistema de Gestão Empresarial</div>
        <div>Documento gerado em ${dataEmissaoStr} às ${horaEmissaoStr} por ${usuarioNome}</div>
        <div>${filtroTexto}</div>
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

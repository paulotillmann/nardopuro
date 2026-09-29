import type { ContaReceberRow } from '@/components/contas-receber/types';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';

export interface GenerateContasReceberPdfOptions {
  items: ContaReceberRow[];
  searchTerm?: string;
  statusFilter?: string;
  vendedorFilter?: string;
  selectedYear?: number;
  selectedMonth?: number | null;
  usuarioNome?: string;
}

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const STATUS_LABELS: Record<string, string> = {
  todos: 'Todos os Status',
  A_VENCER: 'A Vencer',
  VENCIDO: 'Vencidos',
  ABERTO: 'Abertos',
  LIQUIDADO: 'Liquidados',
  LIQUIDADO_PARCIAL: 'Liquidados Parcial',
  CANCELADO: 'Cancelados',
};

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
 * Gera um relatório profissional em PDF de Contas a Receber
 * baseado nos registros atualmente filtrados no grid.
 */
export function generateContasReceberPdf({
  items,
  searchTerm = '',
  statusFilter = 'todos',
  vendedorFilter = 'todos',
  selectedYear,
  selectedMonth,
  usuarioNome = 'ADMINISTRADOR',
}: GenerateContasReceberPdfOptions) {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const logoUrl = `${origin}/img/logomarcar_oficial.png`;

  const now = new Date();
  const dataEmissaoStr = now.toLocaleDateString('pt-BR');
  const horaEmissaoStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  // Cálculos consolidados dos totais
  const totalTitulos = items.length;
  let totalValorOriginal = 0;
  let totalValorPago = 0;
  let totalSaldoDevedor = 0;
  let totalVencido = 0;
  let qtdVencidos = 0;
  let totalAVencer = 0;
  let qtdLiquidados = 0;

  const today = new Date().toISOString().split('T')[0];

  items.forEach((item) => {
    const orig = parseFloat(String(item.valorOriginal || '0'));
    const pago = parseFloat(String(item.valorPago || '0'));
    const saldo = parseFloat(String(item.saldoDevedor || '0'));

    totalValorOriginal += isNaN(orig) ? 0 : orig;
    totalValorPago += isNaN(pago) ? 0 : pago;
    totalSaldoDevedor += isNaN(saldo) ? 0 : saldo;

    const sv = item.statusVisual || item.status;
    if (sv === 'VENCIDO' || (item.status === 'ABERTO' && item.dataVencimento < today)) {
      totalVencido += saldo;
      qtdVencidos++;
    } else if (sv === 'A_VENCER') {
      totalAVencer += saldo;
    }

    if (item.status === 'LIQUIDADO') {
      qtdLiquidados++;
    }
  });

  // Filtros aplicados em texto
  const filtrosList: string[] = [];
  if (selectedYear) {
    if (selectedMonth !== null && selectedMonth !== undefined && selectedMonth >= 0) {
      filtrosList.push(`Mês: ${MONTH_NAMES[selectedMonth]}/${selectedYear}`);
    } else {
      filtrosList.push(`Ano: ${selectedYear}`);
    }
  }
  if (statusFilter && statusFilter !== 'todos') {
    filtrosList.push(`Status: ${STATUS_LABELS[statusFilter] || statusFilter}`);
  }
  if (vendedorFilter && vendedorFilter !== 'todos') {
    filtrosList.push(
      vendedorFilter === '__SEM_VENDEDOR__'
        ? 'Vendedor: Sem Vendedor (Avulso)'
        : `Vendedor: ${vendedorFilter}`
    );
  }
  if (searchTerm.trim()) {
    filtrosList.push(`Busca: "${searchTerm.trim()}"`);
  }

  const filtroTexto = filtrosList.length > 0 ? filtrosList.join(' | ') : 'Todos os títulos do período';

  // Geração das linhas da tabela
  const rowsHtml = items
    .map((item, idx) => {
      const sv = item.statusVisual || item.status;
      const isVencido = sv === 'VENCIDO' || (item.status === 'ABERTO' && item.dataVencimento < today);
      const isLiquidado = item.status === 'LIQUIDADO';
      
      let statusBadgeClass = 'badge-aberto';
      let statusLabel = STATUS_LABELS[sv] || sv;
      if (sv === 'VENCIDO') {
        statusBadgeClass = 'badge-vencido';
        statusLabel = 'Vencido';
      } else if (sv === 'A_VENCER') {
        statusBadgeClass = 'badge-avencer';
        statusLabel = 'A Vencer';
      } else if (isLiquidado) {
        statusBadgeClass = 'badge-liquidado';
        statusLabel = 'Liquidado';
      } else if (item.status === 'LIQUIDADO_PARCIAL') {
        statusBadgeClass = 'badge-parcial';
        statusLabel = 'Parcial';
      } else if (item.status === 'CANCELADO') {
        statusBadgeClass = 'badge-cancelado';
        statusLabel = 'Cancelado';
      }

      const parcelaTexto = item.totalParcelas > 1 ? ` (${item.parcela}/${item.totalParcelas})` : '';

      return `
      <tr class="${idx % 2 === 1 ? 'row-alt' : ''}">
        <td style="text-align: center; font-size: 10px; color: #555; width: 30px;">${idx + 1}</td>
        <td style="text-align: left; font-family: monospace; font-size: 10px; font-weight: 700; width: 105px; color: #111;">
          ${item.documento}
          ${parcelaTexto ? `<span style="font-size: 9px; color: #625E57; font-weight: 500;">${parcelaTexto}</span>` : ''}
        </td>
        <td style="text-align: left; font-weight: 700; color: #111; text-transform: uppercase;">
          ${item.clienteNome || '<span style="color:#999; font-style:italic;">Não informado</span>'}
        </td>
        <td style="text-align: left; font-size: 10px; color: #333; text-transform: uppercase; width: 120px;">
          ${item.vendedorNome || '<span style="color:#888;">—</span>'}
        </td>
        <td style="text-align: center; width: 75px; color: #444; font-size: 10px;">
          ${formatDateBR(item.dataEmissao)}
        </td>
        <td style="text-align: center; width: 75px; font-size: 10px; font-weight: 700; color: ${isVencido ? '#b91c1c' : '#111'};">
          ${formatDateBR(item.dataVencimento)}
        </td>
        <td style="text-align: left; width: 95px; font-size: 9.5px; color: #444; text-transform: uppercase;">
          ${item.formaPagamentoNome || '—'}
        </td>
        <td style="text-align: right; width: 85px; font-weight: 600; color: #111;">
          ${formatCurrencyBRL(item.valorOriginal)}
        </td>
        <td style="text-align: right; width: 85px; font-weight: 600; color: #2E7D5B;">
          ${formatCurrencyBRL(item.valorPago)}
        </td>
        <td style="text-align: right; width: 90px; font-weight: 800; color: ${parseFloat(String(item.saldoDevedor || '0')) > 0 ? '#b91c1c' : '#2E7D5B'};">
          ${formatCurrencyBRL(item.saldoDevedor)}
        </td>
        <td style="text-align: center; width: 80px;">
          <span class="badge ${statusBadgeClass}">${statusLabel}</span>
        </td>
      </tr>`;
    })
    .join('');

  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Contas a Receber — NARDO PURO</title>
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
          flex: 1.3;
          padding: 8px 12px;
          display: flex;
          align-items: center;
          gap: 14px;
          border-right: 2px solid #0D0C0A;
        }
        .logo-box {
          width: 58px;
          height: 58px;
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
          flex: 1.5;
          padding: 8px 12px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          text-align: center;
          border-right: 2px solid #0D0C0A;
        }
        .doc-title {
          font-size: 15px;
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
          flex: 1.1;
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
        .kpi-card.danger {
          border-color: #fca5a5;
          background: #fef2f2;
        }
        .kpi-card.success {
          border-color: #86efac;
          background: #f0fdf4;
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
        .kpi-val.gold { color: #A3814C; }
        .kpi-val.danger { color: #b91c1c; }
        .kpi-val.success { color: #15803d; }

        /* Tabela Principal */
        .tabela-relatorio {
          width: 100%;
          border-collapse: collapse;
          border: 1.5px solid #0D0C0A;
          font-size: 10px;
        }
        .tabela-relatorio th {
          background: #0D0C0A;
          color: #ffffff;
          padding: 5.5px 5px;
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
          padding: 4px 5px;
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
          font-size: 10.5px;
          padding: 6px 5px;
          color: #0D0C0A;
        }

        /* Badges de Status */
        .badge {
          display: inline-block;
          font-size: 8px;
          font-weight: 800;
          padding: 1px 5px;
          border-radius: 3px;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }
        .badge-avencer { background: #e0f2fe; color: #0284c7; }
        .badge-vencido { background: #fee2e2; color: #b91c1c; }
        .badge-aberto { background: #fef3c7; color: #d97706; }
        .badge-liquidado { background: #dcfce7; color: #15803d; }
        .badge-parcial { background: #ede9fe; color: #7c3aed; }
        .badge-cancelado { background: #f3f4f6; color: #6b7280; }

        /* Rodapé de Página */
        .footer-relatorio {
          margin-top: 10px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 8.5px;
          color: #625E57;
          border-top: 1px solid #E4E0D8;
          padding-top: 5px;
        }

        @media print {
          @page {
            size: landscape;
            margin: 8mm 8mm;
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
          .badge {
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
          Relatório de Contas a Receber — <strong>${totalTitulos}</strong> títulos filtrados
        </div>
        <div class="btn-group">
          <button class="btn-action" onclick="window.close()">Fechar</button>
          <button class="btn-action btn-print" onclick="window.print()">🖨️ Salvar como PDF / Imprimir</button>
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
          <div class="doc-title">Contas a Receber</div>
          <div class="doc-sub">Relatório de Títulos, Parcelamentos e Posição Financeira</div>
        </div>

        <!-- Metadados de Emissão -->
        <div class="meta-col">
          <div class="meta-row">
            <span class="meta-lbl">Emissão:</span>
            <span class="meta-val">${dataEmissaoStr} às ${horaEmissaoStr}</span>
          </div>
          <div class="meta-row">
            <span class="meta-lbl">Filtros:</span>
            <span class="meta-val" style="font-size: 8px; max-width: 170px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${filtroTexto}">
              ${filtroTexto}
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
          <div class="kpi-lbl">Qtd Títulos</div>
          <div class="kpi-val">${totalTitulos}</div>
        </div>
        <div class="kpi-card highlight">
          <div class="kpi-lbl">Valor Total Original</div>
          <div class="kpi-val gold">${formatCurrencyBRL(totalValorOriginal)}</div>
        </div>
        <div class="kpi-card success">
          <div class="kpi-lbl">Total Recebido (Pago)</div>
          <div class="kpi-val success">${formatCurrencyBRL(totalValorPago)}</div>
        </div>
        <div class="kpi-card ${totalSaldoDevedor > 0 ? 'danger' : ''}">
          <div class="kpi-lbl">Saldo Devedor em Aberto</div>
          <div class="kpi-val ${totalSaldoDevedor > 0 ? 'danger' : ''}">${formatCurrencyBRL(totalSaldoDevedor)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-lbl">Títulos Vencidos</div>
          <div class="kpi-val ${qtdVencidos > 0 ? 'danger' : ''}">${qtdVencidos} (${formatCurrencyBRL(totalVencido)})</div>
        </div>
      </div>

      <!-- Tabela Principal do Relatório -->
      <table class="tabela-relatorio">
        <thead>
          <tr>
            <th style="width: 30px; text-align: center;">#</th>
            <th style="width: 105px; text-align: left;">DOCUMENTO</th>
            <th style="text-align: left;">CLIENTE / DEVEDOR</th>
            <th style="width: 120px; text-align: left;">VENDEDOR(A)</th>
            <th style="width: 75px; text-align: center;">EMISSÃO</th>
            <th style="width: 75px; text-align: center;">VENCIMENTO</th>
            <th style="width: 95px; text-align: left;">FORMA PGTO</th>
            <th style="width: 85px; text-align: right;">VALOR ORIG.</th>
            <th style="width: 85px; text-align: right;">VALOR PAGO</th>
            <th class="th-gold" style="width: 90px; text-align: right;">SALDO DEV.</th>
            <th style="width: 80px; text-align: center;">STATUS</th>
          </tr>
        </thead>
        <tbody>
          ${
            rowsHtml ||
            `
          <tr>
            <td colspan="11" style="text-align: center; padding: 24px; color: #888; font-size: 11px;">
              Nenhum título encontrado para os filtros selecionados.
            </td>
          </tr>`
          }
        </tbody>
        ${
          items.length > 0
            ? `
        <tfoot>
          <tr>
            <td colspan="7" style="text-align: right; text-transform: uppercase; letter-spacing: 0.5px;">
              TOTAIS CONSOLIDADOS (${totalTitulos} TÍTULOS):
            </td>
            <td style="text-align: right;">
              ${formatCurrencyBRL(totalValorOriginal)}
            </td>
            <td style="text-align: right; color: #15803d;">
              ${formatCurrencyBRL(totalValorPago)}
            </td>
            <td style="text-align: right; color: ${totalSaldoDevedor > 0 ? '#b91c1c' : '#15803d'};">
              ${formatCurrencyBRL(totalSaldoDevedor)}
            </td>
            <td style="text-align: center; font-size: 8.5px; color: #555;">
              ${qtdLiquidados} liq. / ${qtdVencidos} venc.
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

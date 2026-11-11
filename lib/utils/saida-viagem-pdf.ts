import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';

export interface ItemSaidaViagem {
  id: string;
  codigo: number | null;
  codigoEan: string | null;
  descricao: string;
  unidadeMedida?: string;
  estoqueAtual: number;
  precoVenda: number;
  quantidadeSaida: number;
}

export interface GenerateSaidaViagemPdfOptions {
  items: ItemSaidaViagem[];
  vendedorNome?: string;
  destinoViagem?: string;
  dataSaida?: string;
  usuarioEmissao?: string;
}

function formatDateBR(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('pt-BR');
  } catch {
    return dateStr || '—';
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
 * Gera documento para impressão e romaneio de "Saída de Produto para Venda / Viagem",
 * abrindo a janela de impressão diretamente com padrão visual oficial da NARDO PURO.
 */
export function generateSaidaViagemPdf({
  items,
  vendedorNome = '',
  destinoViagem = '',
  dataSaida = '',
  usuarioEmissao = 'ADMINISTRADOR',
}: GenerateSaidaViagemPdfOptions) {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const logoUrl = `${origin}/img/logomarcar_oficial.png`;

  const now = new Date();
  const dataEmissaoStr = now.toLocaleDateString('pt-BR');
  const horaEmissaoStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  // Totais consolidados
  const totalItensDistintos = items.length;
  let totalPecasSaida = 0;
  let valorTotalVenda = 0;

  for (const item of items) {
    const qtd = Number(item.quantidadeSaida || 0);
    const preco = Number(item.precoVenda || 0);
    totalPecasSaida += qtd;
    valorTotalVenda += qtd * preco;
  }

  const html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Saída de Produto para Venda - Romaneio de Viagem</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 12mm 10mm 15mm 10mm;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #1a1a1a;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    body {
      background-color: #ffffff;
      font-size: 8.5pt;
      line-height: 1.3;
      padding: 0;
    }
    .header-container {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #C7A05D;
      padding-bottom: 8px;
      margin-bottom: 12px;
    }
    .header-logo {
      height: 48px;
      max-width: 170px;
      object-fit: contain;
    }
    .header-titles {
      text-align: right;
    }
    .company-title {
      font-size: 15pt;
      font-weight: 700;
      letter-spacing: 1.5px;
      color: #1a1a1a;
      text-transform: uppercase;
    }
    .doc-subtitle {
      font-size: 10pt;
      font-weight: 600;
      color: #C7A05D;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      margin-top: 2px;
    }

    /* Informações do Romaneio */
    .info-card {
      background-color: #faf8f5;
      border: 1px solid #ebd9b8;
      border-radius: 6px;
      padding: 8px 12px;
      margin-bottom: 12px;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
    }
    .info-col {
      display: flex;
      flex-direction: column;
    }
    .info-label {
      font-size: 7pt;
      font-weight: 700;
      text-transform: uppercase;
      color: #8a7356;
      margin-bottom: 2px;
    }
    .info-value {
      font-size: 9pt;
      font-weight: 600;
      color: #2a2a2a;
    }

    /* Cards de Resumo */
    .summary-bar {
      display: flex;
      gap: 12px;
      margin-bottom: 12px;
    }
    .summary-box {
      flex: 1;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 6px 10px;
      background-color: #f8fafc;
      text-align: center;
    }
    .summary-box.highlight {
      background-color: #fdfbf7;
      border-color: #C7A05D;
    }
    .summary-box-label {
      font-size: 7pt;
      font-weight: 700;
      text-transform: uppercase;
      color: #64748b;
    }
    .summary-box-value {
      font-size: 11pt;
      font-weight: 700;
      color: #0f172a;
      margin-top: 2px;
    }
    .summary-box.highlight .summary-box-value {
      color: #936b28;
    }

    /* Tabela de Produtos */
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 16px;
    }
    th {
      background-color: #f1f5f9;
      color: #334155;
      font-size: 7.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      padding: 6px 6px;
      border-top: 1px solid #cbd5e1;
      border-bottom: 2px solid #94a3b8;
      text-align: left;
    }
    td {
      padding: 5px 6px;
      border-bottom: 1px solid #e2e8f0;
      font-size: 8pt;
      vertical-align: middle;
    }
    tr:nth-child(even) td {
      background-color: #fafafa;
    }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .font-semibold { font-weight: 600; }
    .font-bold { font-weight: 700; }

    .qtd-badge {
      display: inline-block;
      padding: 2px 8px;
      background-color: #fef3c7;
      border: 1px solid #fde68a;
      border-radius: 4px;
      font-weight: 700;
      color: #92400e;
      font-size: 8.5pt;
    }

    /* Totais no rodapé da tabela */
    .totals-row td {
      background-color: #f8fafc !important;
      border-top: 2px solid #cbd5e1;
      border-bottom: 2px solid #64748b;
      font-weight: 700;
      font-size: 8.5pt;
      padding: 8px 6px;
    }

    /* Bloco de Assinaturas */
    .signatures-container {
      margin-top: 36px;
      display: flex;
      justify-content: space-between;
      gap: 30px;
      page-break-inside: avoid;
    }
    .sig-box {
      flex: 1;
      text-align: center;
      padding-top: 30px;
      border-top: 1px solid #64748b;
    }
    .sig-name {
      font-size: 8.5pt;
      font-weight: 700;
      color: #1e293b;
    }
    .sig-role {
      font-size: 7.5pt;
      color: #64748b;
      margin-top: 2px;
    }

    /* Rodapé da Página */
    .page-footer {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 7pt;
      color: #94a3b8;
      border-top: 1px solid #e2e8f0;
      padding-top: 4px;
      background: #fff;
    }
  </style>
</head>
<body>

  <!-- Cabeçalho -->
  <div class="header-container">
    <img src="${logoUrl}" alt="Nardo Puro" class="header-logo" onerror="this.style.display='none'" />
    <div class="header-titles">
      <div class="company-title">NARDO PURO</div>
      <div class="doc-subtitle">Saída de Produto para Venda • Viagem</div>
    </div>
  </div>

  <!-- Informações do Romaneio -->
  <div class="info-card">
    <div class="info-col">
      <span class="info-label">Vendedor / Responsável</span>
      <span class="info-value">${vendedorNome ? vendedorNome.toUpperCase() : 'NÃO INFORMADO'}</span>
    </div>
    <div class="info-col">
      <span class="info-label">Data da Saída</span>
      <span class="info-value">${dataSaida ? formatDateBR(dataSaida) : dataEmissaoStr}</span>
    </div>
    <div class="info-col">
      <span class="info-label">Destino / Rota</span>
      <span class="info-value">${destinoViagem ? destinoViagem.toUpperCase() : 'VIAGEM DE VENDAS'}</span>
    </div>
    <div class="info-col">
      <span class="info-label">Emissão por</span>
      <span class="info-value">${usuarioEmissao} às ${horaEmissaoStr}</span>
    </div>
  </div>

  <!-- Cards de Resumo -->
  <div class="summary-bar">
    <div class="summary-box">
      <div class="summary-box-label">Produtos Distintos</div>
      <div class="summary-box-value">${totalItensDistintos} itens</div>
    </div>
    <div class="summary-box highlight">
      <div class="summary-box-label">Total de Peças Saindo</div>
      <div class="summary-box-value">${formatNumberBR(totalPecasSaida)} un</div>
    </div>
    <div class="summary-box highlight">
      <div class="summary-box-label">Valor Total Estimado de Venda</div>
      <div class="summary-box-value">${formatCurrencyBRL(valorTotalVenda)}</div>
    </div>
  </div>

  <!-- Tabela de Itens -->
  <table>
    <thead>
      <tr>
        <th style="width: 35px;" class="text-center">Item</th>
        <th style="width: 55px;" class="text-center">Código</th>
        <th>Descrição do Produto</th>
        <th style="width: 45px;" class="text-center">UN</th>
        <th style="width: 75px;" class="text-right">Estoque Disp.</th>
        <th style="width: 85px;" class="text-center">Qtd. Viagem</th>
        <th style="width: 85px;" class="text-right">Preço Unit.</th>
        <th style="width: 95px;" class="text-right">Subtotal</th>
        <th style="width: 50px;" class="text-center">Conf.</th>
      </tr>
    </thead>
    <tbody>
      ${items
        .map((item, index) => {
          const qtd = Number(item.quantidadeSaida || 0);
          const preco = Number(item.precoVenda || 0);
          const subtotal = qtd * preco;

          return `
            <tr>
              <td class="text-center font-mono text-muted">${index + 1}</td>
              <td class="text-center font-mono font-semibold">${item.codigo ?? '—'}</td>
              <td class="font-semibold">${item.descricao}</td>
              <td class="text-center font-mono">${item.unidadeMedida || 'UN'}</td>
              <td class="text-right font-mono">${formatNumberBR(item.estoqueAtual)}</td>
              <td class="text-center">
                <span class="qtd-badge font-mono">${formatNumberBR(qtd)}</span>
              </td>
              <td class="text-right font-mono">${formatCurrencyBRL(preco)}</td>
              <td class="text-right font-mono font-bold">${formatCurrencyBRL(subtotal)}</td>
              <td class="text-center" style="color: #cbd5e1; font-size: 11pt;">[ &nbsp; ]</td>
            </tr>
          `;
        })
        .join('')}
    </tbody>
    <tfoot>
      <tr class="totals-row">
        <td colspan="4" class="text-right">TOTAIS CONSOLIDADOS:</td>
        <td class="text-right font-mono">
          ${formatNumberBR(items.reduce((acc, it) => acc + Number(it.estoqueAtual || 0), 0))}
        </td>
        <td class="text-center font-mono font-bold" style="color: #92400e;">
          ${formatNumberBR(totalPecasSaida)}
        </td>
        <td></td>
        <td class="text-right font-mono font-bold" style="color: #936b28;">
          ${formatCurrencyBRL(valorTotalVenda)}
        </td>
        <td></td>
      </tr>
    </tfoot>
  </table>

  <!-- Assinaturas -->
  <div class="signatures-container">
    <div class="sig-box">
      <div class="sig-name">${vendedorNome || 'Responsável pela Viagem / Vendedor'}</div>
      <div class="sig-role">Assinatura de Recebimento de Produtos</div>
    </div>
    <div class="sig-box">
      <div class="sig-name">Almoxarifado / Expedição de Estoque</div>
      <div class="sig-role">Assinatura de Liberação dos Produtos</div>
    </div>
  </div>

  <!-- Rodapé -->
  <div class="page-footer">
    <span>NARDO PURO • Documento de Conferência de Saída para Venda</span>
    <span>Impresso em ${dataEmissaoStr} ${horaEmissaoStr} por ${usuarioEmissao}</span>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 400);
    };
  </script>
</body>
</html>
  `;

  // Cria iframe invisível ou abre janela para impressão direta
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  } else {
    // Fallback: iframe oculto se popup for bloqueado
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => document.body.removeChild(iframe), 1500);
      }, 500);
    }
  }
}

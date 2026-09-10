import type { VendaComItens } from '@/components/vendas/types';

/**
 * Gera um comprovante/recibo impresso da venda / pré-venda em uma nova aba do navegador
 */
export function generateVendaPdf(venda: VendaComItens) {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const logoUrl = `${origin}/img/logo_tiinformatica.png`;

  const formatCurrency = (val: string | number | null | undefined) => {
    const num = parseFloat(String(val || '0'));
    return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const numeroPadded = String(venda.numero || 1).padStart(10, '0');

  // Vendedor
  const vendedorNome = (venda.vendedorNome || 'OTAVIO').toUpperCase();

  // Datas e Horas
  let dataEmissaoStr = '—';
  let horaEmissaoStr = '—';
  if (venda.dataEmissao) {
    const d = new Date(venda.dataEmissao);
    if (!isNaN(d.getTime())) {
      dataEmissaoStr = d.toLocaleDateString('pt-BR');
      horaEmissaoStr = d.toLocaleTimeString('pt-BR');
    }
  } else {
    const now = new Date();
    dataEmissaoStr = now.toLocaleDateString('pt-BR');
    horaEmissaoStr = now.toLocaleTimeString('pt-BR');
  }

  // Dados do Cliente
  const clienteNome = (venda.clienteRazaoSocial || venda.clienteNome || 'CONSUMIDOR FINAL').toUpperCase();
  const clienteDisplay = venda.clienteCodigo ? `${venda.clienteCodigo} ${clienteNome}` : clienteNome;

  const enderecoParts: string[] = [];
  if (venda.clienteEndereco) {
    let endStr = venda.clienteEndereco.toUpperCase();
    if (venda.clienteNumero) endStr += `,${venda.clienteNumero}`;
    if (venda.clienteBairro) endStr += `  ${venda.clienteBairro.toUpperCase()}`;
    if (venda.clienteComplemento) endStr += ` - ${venda.clienteComplemento.toUpperCase()}`;
    enderecoParts.push(endStr);
  }
  const enderecoCompleto = enderecoParts.length > 0 ? enderecoParts.join(' ') : '—';

  const cidParts: string[] = [];
  if (venda.clienteCidade) cidParts.push(venda.clienteCidade.toUpperCase());
  if (venda.clienteEstado) cidParts.push(venda.clienteEstado.toUpperCase());
  let cidadeCompleto = cidParts.join(' - ');
  if (venda.clienteCep) {
    cidadeCompleto = cidadeCompleto ? `${cidadeCompleto} - CEP: ${venda.clienteCep}` : `CEP: ${venda.clienteCep}`;
  }
  if (!cidadeCompleto) cidadeCompleto = '—';

  const cpfCnpj = venda.clienteCpfCnpj || '—';
  const telefone = venda.clienteTelefone || venda.clienteCelular || '—';
  const rgIe = venda.clienteRgIe || '—';

  // Valores
  const subtotal = parseFloat(String(venda.subtotal || '0'));
  const descontoValor = parseFloat(String(venda.descontoValor || '0'));
  const descontoPercentual = parseFloat(String(venda.descontoPercentual || '0'));
  const acrescimo = parseFloat(String(venda.acrescimo || '0'));
  const frete = parseFloat(String(venda.valorFrete || '0'));
  const total = parseFloat(String(venda.valorTotal || '0'));

  // Desconto global da venda em porcentagem
  const globalDescPct = descontoPercentual > 0
    ? descontoPercentual
    : (subtotal > 0 && descontoValor > 0 ? (descontoValor / subtotal) * 100 : 0);

  // Itens da Venda
  const itensRows = (venda.itens || [])
    .map((item, idx) => {
      const cod = item.produtoCodigo
        ? String(item.produtoCodigo).padStart(6, '0')
        : String(idx + 1).padStart(4, '0');
      const qtd = parseFloat(String(item.quantidade || '0')).toFixed(3);
      const precoUnit = parseFloat(String(item.precoUnitario || '0'));
      const vUnit = formatCurrency(precoUnit);

      // Desconto do item: usa o individual do item se informado (> 0), senão herda o desconto global da venda
      const itemDescPct = parseFloat(String(item.descontoItemPercentual || '0'));
      const effectiveDescPct = itemDescPct > 0 ? itemDescPct : globalDescPct;
      const descPercStr = effectiveDescPct > 0 ? `${effectiveDescPct.toFixed(2)}%` : '0.00%';

      // Total do item com desconto
      const totalBruto = parseFloat(qtd) * precoUnit;
      let totalItemFinal = totalBruto;
      if (effectiveDescPct > 0) {
        totalItemFinal = totalBruto * (1 - effectiveDescPct / 100);
      } else if (item.valorTotalItem) {
        totalItemFinal = parseFloat(String(item.valorTotalItem));
      }
      const vTotal = formatCurrency(totalItemFinal);

      return `
      <tr>
        <td style="text-align: center; padding: 4px 6px; border: 1px solid #000;">${idx + 1}</td>
        <td style="text-align: center; padding: 4px 6px; border: 1px solid #000;">${cod}</td>
        <td style="text-align: left; padding: 4px 6px; border: 1px solid #000; font-weight: 600;">
          ${item.produtoDescricao}
          ${item.observacoes ? `<br/><span style="font-size: 8.5px; color: #555; font-weight: normal;">Obs: ${item.observacoes}</span>` : ''}
        </td>
        <td style="text-align: center; padding: 4px 6px; border: 1px solid #000;">${item.produtoUnidade || 'UN'}</td>
        <td style="text-align: right; padding: 4px 6px; border: 1px solid #000;">${qtd}</td>
        <td style="text-align: right; padding: 4px 6px; border: 1px solid #000;">${vUnit}</td>
        <td style="text-align: right; padding: 4px 6px; border: 1px solid #000;">${descPercStr}</td>
        <td style="text-align: right; padding: 4px 6px; border: 1px solid #000; font-weight: 700;">${vTotal}</td>
      </tr>`;
    })
    .join('');

  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Pedido #${numeroPadded} — T.I INFORMÁTICA</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: Arial, Helvetica, sans-serif;
          color: #000;
          background: #fff;
          padding: 16px 20px;
          font-size: 11px;
          line-height: 1.3;
        }

        /* Top Actions (No Print) */
        .no-print-bar {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-bottom: 12px;
          padding-bottom: 8px;
          border-bottom: 1px solid #ddd;
        }
        .btn-action {
          padding: 6px 14px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: bold;
          cursor: pointer;
          border: 1px solid #ccc;
          background: #f8fafc;
          color: #333;
        }
        .btn-print {
          background: #0284c7;
          border-color: #0284c7;
          color: #fff;
        }

        /* Top Header Container (Box 1) */
        .header-table {
          width: 100%;
          border: 2px solid #000;
          border-collapse: collapse;
        }
        .header-table td {
          vertical-align: top;
          padding: 0;
        }

        /* Empresa Info (Col 1) */
        .empresa-td {
          width: 53%;
          padding: 6px 10px !important;
        }
        .empresa-flex {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .logo-box {
          width: 62px;
          height: 62px;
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
        .empresa-text {
          flex: 1;
        }
        .empresa-nome {
          font-size: 14px;
          font-weight: 900;
          letter-spacing: 0.5px;
          margin-bottom: 2px;
        }
        .empresa-doc {
          font-size: 9.5px;
          font-weight: 700;
          color: #111;
          margin-bottom: 1px;
        }
        .empresa-end {
          font-size: 9.5px;
          font-weight: 600;
          color: #222;
          line-height: 1.25;
        }

        /* Colaborador & Data/Hora (Col 2) */
        .colaborador-td {
          width: 25%;
          border-left: 2px solid #000;
        }
        .colab-inner {
          display: flex;
          flex-direction: column;
          height: 100%;
        }
        .colab-cell-top {
          padding: 3px 6px;
        }
        .colab-cell-mid {
          border-top: 1px solid #000;
          padding: 3px 6px;
          font-size: 9.5px;
          font-weight: 600;
        }
        .colab-cell-bot {
          border-top: 1px solid #000;
          display: flex;
          flex: 1;
        }
        .colab-sub {
          flex: 1;
          padding: 2px 6px;
        }
        .colab-sub:first-child {
          border-right: 1px solid #000;
        }
        .mini-label {
          font-size: 7.5px;
          font-weight: 700;
          text-transform: uppercase;
          color: #333;
          margin-bottom: 1px;
        }
        .mini-val {
          font-size: 10px;
          font-weight: 700;
          color: #000;
        }

        /* Pedido Nº (Col 3) */
        .pedido-td {
          width: 22%;
          border-left: 2px solid #000;
        }
        .pedido-inner {
          display: flex;
          flex-direction: column;
          height: 100%;
          text-align: center;
        }
        .pedido-header {
          padding: 4px 6px;
          font-size: 11px;
          font-weight: 900;
          text-transform: uppercase;
          border-bottom: 1px solid #000;
          letter-spacing: 0.5px;
        }
        .pedido-num-box {
          padding: 6px 4px;
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .pedido-num {
          font-size: 16px;
          font-weight: 900;
          color: #c00;
          font-family: Arial, Helvetica, sans-serif;
          letter-spacing: 0.5px;
        }
        .pedido-extra {
          border-top: 1px solid #000;
          height: 12px;
        }

        /* Cliente Box (Box 2) */
        .cliente-card {
          border: 2px solid #000;
          margin-top: 6px;
          padding: 6px 10px;
          font-size: 11px;
        }
        .c-line {
          display: flex;
          margin-bottom: 3px;
        }
        .c-line:last-child {
          margin-bottom: 0;
        }
        .c-lbl {
          font-weight: 700;
          color: #000;
          width: 85px;
          flex-shrink: 0;
        }
        .c-txt {
          font-weight: 700;
          color: #000;
          flex: 1;
        }
        .c-grid-2 {
          display: flex;
          justify-content: space-between;
          margin-bottom: 3px;
        }
        .c-col-left {
          display: flex;
          flex: 1;
          padding-right: 12px;
        }
        .c-col-right {
          display: flex;
          width: 290px;
          flex-shrink: 0;
        }
        .c-lbl-right {
          font-weight: 700;
          color: #000;
          width: 95px;
          flex-shrink: 0;
        }

        /* Tabela de Itens */
        .itens-table {
          width: 100%;
          border: 1.5px solid #000;
          border-collapse: collapse;
          margin-top: 8px;
          font-size: 10px;
        }
        .itens-table th {
          background: #f1f5f9;
          border: 1px solid #000;
          padding: 5px 6px;
          font-size: 9.5px;
          font-weight: 800;
          text-transform: uppercase;
        }

        /* Pagamento e Totais */
        .bottom-section {
          display: flex;
          margin-top: 8px;
          gap: 8px;
        }
        .pagto-box {
          flex: 1;
          border: 1.5px solid #000;
          padding: 6px 10px;
          font-size: 10.5px;
        }
        .box-title {
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          border-bottom: 1px solid #ddd;
          padding-bottom: 3px;
          margin-bottom: 6px;
        }
        .pagto-row {
          display: flex;
          margin-bottom: 3px;
        }
        .pagto-lbl {
          font-weight: 700;
          width: 155px;
          flex-shrink: 0;
        }
        .pagto-val {
          font-weight: 600;
          color: #111;
        }

        .totais-card {
          width: 270px;
          border: 1.5px solid #000;
          padding: 6px 10px;
          font-size: 11px;
        }
        .tot-row {
          display: flex;
          justify-content: space-between;
          padding: 2px 0;
        }
        .tot-row.tot-final {
          border-top: 2px solid #000;
          margin-top: 4px;
          padding-top: 5px;
          font-size: 13px;
          font-weight: 900;
          color: #000;
        }

        /* Observações */
        .obs-box {
          border: 1.5px solid #000;
          margin-top: 8px;
          padding: 6px 10px;
          font-size: 10px;
        }
        .obs-title {
          font-weight: 800;
          margin-bottom: 2px;
          text-transform: uppercase;
        }

        /* Assinaturas */
        .assinaturas-row {
          display: flex;
          justify-content: space-around;
          margin-top: 45px;
          padding-top: 10px;
        }
        .ass-block {
          width: 260px;
          text-align: center;
        }
        .ass-line {
          border-top: 1px solid #000;
          margin-bottom: 4px;
        }
        .ass-lbl {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
        }

        @media print {
          body {
            padding: 0;
          }
          .no-print-bar {
            display: none !important;
          }
          @page {
            margin: 10mm;
            size: portrait;
          }
        }
      </style>
    </head>
    <body>
      <div class="no-print-bar">
        <button class="btn-action" onclick="window.close()">Fechar</button>
        <button class="btn-action btn-print" onclick="window.print()">Imprimir Comprovante</button>
      </div>

      <!-- Top Header Table -->
      <table class="header-table">
        <tr>
          <!-- Empresa Info -->
          <td class="empresa-td">
            <div class="empresa-flex">
              <div class="logo-box">
                <img src="${logoUrl}" alt="TI Informática" />
              </div>
              <div class="empresa-text">
                <div class="empresa-nome">T.I INFORMATICA</div>
                <div class="empresa-doc">CNPJ: 14.133.397/0001-02 - INSC.ESTADUAL: 001.823347-0090</div>
                <div class="empresa-end">RUA PAULINO ABDALA115 - BOSQUE</div>
                <div class="empresa-end">ARAGUARI-MG - Cep 38440-000</div>
              </div>
            </div>
          </td>

          <!-- Colaborador / Data / Hora -->
          <td class="colaborador-td">
            <div class="colab-inner">
              <div class="colab-cell-top">
                <div class="mini-label">COLABORADOR RESPONSÁVEL</div>
                <div class="mini-val" style="text-transform: uppercase;">${vendedorNome}</div>
              </div>
              <div class="colab-cell-mid">
                Folha: 1 de 1
              </div>
              <div class="colab-cell-bot">
                <div class="colab-sub">
                  <div class="mini-label">DATA</div>
                  <div class="mini-val">${dataEmissaoStr}</div>
                </div>
                <div class="colab-sub">
                  <div class="mini-label">HORA</div>
                  <div class="mini-val">${horaEmissaoStr}</div>
                </div>
              </div>
            </div>
          </td>

          <!-- Pedido Nº -->
          <td class="pedido-td">
            <div class="pedido-inner">
              <div class="pedido-header">PEDIDO Nº</div>
              <div class="pedido-num-box">
                <span class="pedido-num">${numeroPadded}</span>
              </div>
              <div class="pedido-extra"></div>
            </div>
          </td>
        </tr>
      </table>

      <!-- Cliente Box -->
      <div class="cliente-card">
        <div class="c-line">
          <span class="c-lbl">CLIENTE:</span>
          <span class="c-txt">${clienteDisplay}</span>
        </div>
        <div class="c-line">
          <span class="c-lbl">ENDEREÇO:</span>
          <span class="c-txt">${enderecoCompleto}</span>
        </div>
        <div class="c-grid-2">
          <div class="c-col-left">
            <span class="c-lbl">CIDADE:</span>
            <span class="c-txt">${cidadeCompleto}</span>
          </div>
          <div class="c-col-right">
            <span class="c-lbl-right">CPF / CNPJ:</span>
            <span class="c-txt">${cpfCnpj}</span>
          </div>
        </div>
        <div class="c-grid-2">
          <div class="c-col-left">
            <span class="c-lbl">FONE:</span>
            <span class="c-txt">${telefone}</span>
          </div>
          <div class="c-col-right">
            <span class="c-lbl-right">RG / INSC:</span>
            <span class="c-txt">${rgIe}</span>
          </div>
        </div>
      </div>

      <!-- Tabela de Itens -->
      <table class="itens-table">
        <thead>
          <tr>
            <th style="width: 32px; text-align: center;">ITEM</th>
            <th style="width: 55px; text-align: center;">CÓDIGO</th>
            <th style="text-align: left;">DESCRIÇÃO DOS PRODUTOS / SERVIÇOS</th>
            <th style="width: 35px; text-align: center;">UN</th>
            <th style="width: 55px; text-align: right;">QUANT.</th>
            <th style="width: 80px; text-align: right;">UNITÁRIO</th>
            <th style="width: 55px; text-align: right;">DESC. %</th>
            <th style="width: 90px; text-align: right;">TOTAL</th>
          </tr>
        </thead>
        <tbody>
          ${itensRows || `
          <tr>
            <td colspan="8" style="text-align: center; padding: 12px; color: #666;">Nenhum item adicionado nesta venda.</td>
          </tr>`}
        </tbody>
      </table>

      <!-- Pagamento e Totais -->
      <div class="bottom-section">
        <div class="pagto-box">
          <div class="box-title">CONDIÇÃO DE PAGAMENTO</div>
          <div class="pagto-row">
            <span class="pagto-lbl">FORMA DE PAGAMENTO:</span>
            <span class="pagto-val">${venda.formaPagamentoNome || 'NÃO INFORMADA'}</span>
          </div>
          ${venda.condicaoPagamento ? `
          <div class="pagto-row">
            <span class="pagto-lbl">CONDIÇÃO:</span>
            <span class="pagto-val">${venda.condicaoPagamento}</span>
          </div>` : ''}
        </div>

        <div class="totais-card">
          <div class="tot-row">
            <span>SUBTOTAL:</span>
            <span>${formatCurrency(subtotal)}</span>
          </div>
          ${descontoValor > 0 || globalDescPct > 0 ? `
          <div class="tot-row" style="color: #dc2626;">
            <span>DESCONTO${globalDescPct > 0 ? ` (${globalDescPct.toFixed(2).replace('.', ',')}%)` : ''}:</span>
            <span>- ${formatCurrency(descontoValor > 0 ? descontoValor : (subtotal * globalDescPct / 100))}</span>
          </div>` : ''}
          ${acrescimo > 0 ? `
          <div class="tot-row">
            <span>ACRÉSCIMO:</span>
            <span>+ ${formatCurrency(acrescimo)}</span>
          </div>` : ''}
          ${frete > 0 ? `
          <div class="tot-row">
            <span>FRETE:</span>
            <span>+ ${formatCurrency(frete)}</span>
          </div>` : ''}
          <div class="tot-row tot-final">
            <span>TOTAL GERAL:</span>
            <span>${formatCurrency(total)}</span>
          </div>
        </div>
      </div>

      <!-- Observações se houver -->
      ${venda.observacoes ? `
      <div class="obs-box">
        <div class="obs-title">OBSERVAÇÕES</div>
        <div>${venda.observacoes}</div>
      </div>` : ''}

      <!-- Assinaturas -->
      <div class="assinaturas-row">
        <div class="ass-block">
          <div class="ass-line"></div>
          <div class="ass-lbl">ASSINATURA DO CLIENTE</div>
        </div>
        <div class="ass-block">
          <div class="ass-line"></div>
          <div class="ass-lbl">T.I INFORMÁTICA</div>
        </div>
      </div>

      <script>
        window.onload = function() {
          setTimeout(function() {
            window.print();
          }, 300);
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

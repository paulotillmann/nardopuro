import type { VendaComItens } from '@/components/vendas/types';

const TIPO_LABELS: Record<string, string> = {
  ORCAMENTO: 'ORÇAMENTO',
  PRE_VENDA: 'PRÉ-VENDA',
  VENDA: 'VENDA',
};

const STATUS_LABELS: Record<string, string> = {
  RASCUNHO: 'Rascunho',
  AGUARDANDO_APROVACAO: 'Aguardando Aprovação',
  APROVADA: 'Aprovada',
  FATURADA: 'Faturada',
  CANCELADA: 'Cancelada',
};

/**
 * Gera um PDF da venda/orçamento/pré-venda em uma nova aba do navegador
 */
export function generateVendaPdf(venda: VendaComItens) {
  const tipoLabel = TIPO_LABELS[venda.tipo] || venda.tipo;
  const statusLabel = STATUS_LABELS[venda.status] || venda.status;
  const numero = String(venda.numero).padStart(4, '0');

  const formatCurrency = (val: string | number | null) => {
    const num = parseFloat(String(val || '0'));
    return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('pt-BR');
  };

  const subtotal = parseFloat(String(venda.subtotal || '0'));
  const descontoValor = parseFloat(String(venda.descontoValor || '0'));
  const acrescimo = parseFloat(String(venda.acrescimo || '0'));
  const frete = parseFloat(String(venda.valorFrete || '0'));
  const total = parseFloat(String(venda.valorTotal || '0'));

  const itensRows = venda.itens
    .map(
      (item, idx) => `
      <tr>
        <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:center;font-size:11px;">${idx + 1}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #eee;font-size:11px;">
          <strong>${item.produtoDescricao}</strong>
          <br/><span style="color:#666;font-size:10px;">${item.produtoUnidade}</span>
        </td>
        <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:center;font-size:11px;">${parseFloat(String(item.quantidade)).toFixed(3)}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:right;font-size:11px;">${formatCurrency(item.precoUnitario)}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:center;font-size:11px;">${parseFloat(String(item.descontoItemPercentual || '0')).toFixed(2)}%</td>
        <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:right;font-size:11px;font-weight:bold;">${formatCurrency(item.valorTotalItem)}</td>
      </tr>`,
    )
    .join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${tipoLabel} #${numero} — TI Informática</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #222; background: #fff; padding: 24px 32px; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #1a56db; padding-bottom: 16px; margin-bottom: 20px; }
        .header-left { display: flex; align-items: center; gap: 14px; }
        .header-left img { width: 52px; height: 52px; object-fit: contain; }
        .header-left .brand-text h1 { font-size: 20px; color: #1a56db; margin-bottom: 4px; }
        .header-left .brand-text p { font-size: 11px; color: #666; }
        .header-right { text-align: right; }
        .header-right .doc-type { font-size: 18px; font-weight: 800; color: #1a56db; letter-spacing: 1px; }
        .header-right .doc-number { font-size: 14px; font-weight: 700; color: #333; margin-top: 2px; }
        .header-right .doc-status { font-size: 10px; font-weight: 700; color: #fff; background: #1a56db; padding: 2px 8px; border-radius: 4px; display: inline-block; margin-top: 4px; }
        .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 20px; }
        .info-box { background: #f8f9fa; border: 1px solid #e5e7eb; border-radius: 6px; padding: 10px 14px; }
        .info-box label { font-size: 9px; font-weight: 700; text-transform: uppercase; color: #666; letter-spacing: 0.5px; }
        .info-box p { font-size: 12px; font-weight: 600; color: #222; margin-top: 2px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
        thead th { background: #1a56db; color: white; font-size: 10px; font-weight: 700; text-transform: uppercase; padding: 8px; letter-spacing: 0.5px; }
        .totals { display: flex; justify-content: flex-end; margin-bottom: 20px; }
        .totals-box { width: 280px; }
        .totals-row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 12px; }
        .totals-row.total { border-top: 2px solid #1a56db; padding-top: 8px; margin-top: 4px; font-size: 16px; font-weight: 800; color: #1a56db; }
        .footer { border-top: 1px solid #e5e7eb; padding-top: 12px; margin-top: 24px; display: flex; justify-content: space-between; }
        .footer-sign { border-top: 1px solid #999; width: 200px; text-align: center; padding-top: 6px; font-size: 10px; color: #666; margin-top: 50px; }
        .obs { background: #fffbeb; border: 1px solid #f59e0b33; border-radius: 6px; padding: 10px 14px; margin-bottom: 16px; }
        .obs label { font-size: 9px; font-weight: 700; text-transform: uppercase; color: #92400e; }
        .obs p { font-size: 11px; color: #333; margin-top: 4px; }
        @media print {
          body { padding: 12px; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="header-left">
          <img src="${typeof window !== 'undefined' ? window.location.origin : ''}/img/logo_tiinformatica.png" alt="Logo TI Informática" />
          <div class="brand-text">
            <h1>TI Informática</h1>
            <p>Soluções em Tecnologia &amp; Informática</p>
          </div>
        </div>
        <div class="header-right">
          <div class="doc-type">${tipoLabel}</div>
          <div class="doc-number">#${numero}</div>
          <div class="doc-status">${statusLabel}</div>
        </div>
      </div>

      <div class="info-grid">
        <div class="info-box">
          <label>Cliente</label>
          <p>${venda.clienteNome || 'Não informado'}</p>
        </div>
        <div class="info-box">
          <label>Data de Emissão</label>
          <p>${formatDate(venda.dataEmissao)}</p>
        </div>
        <div class="info-box">
          <label>Vendedor</label>
          <p>${venda.vendedorNome || 'Não informado'}</p>
        </div>
        <div class="info-box">
          <label>Validade</label>
          <p>${venda.dataValidade ? formatDate(venda.dataValidade) : 'Não informada'}</p>
        </div>
        ${venda.formaPagamentoNome ? `
        <div class="info-box">
          <label>Forma de Pagamento</label>
          <p>${venda.formaPagamentoNome}</p>
        </div>` : ''}
        ${venda.condicaoPagamento ? `
        <div class="info-box">
          <label>Condição de Pagamento</label>
          <p>${venda.condicaoPagamento}</p>
        </div>` : ''}
      </div>

      <table>
        <thead>
          <tr>
            <th style="text-align:center;width:30px;">#</th>
            <th style="text-align:left;">Produto</th>
            <th style="text-align:center;width:60px;">Qtd</th>
            <th style="text-align:right;width:90px;">Preço Unit.</th>
            <th style="text-align:center;width:60px;">Desc %</th>
            <th style="text-align:right;width:100px;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${itensRows}
        </tbody>
      </table>

      <div class="totals">
        <div class="totals-box">
          <div class="totals-row">
            <span>Subtotal</span>
            <span>${formatCurrency(subtotal)}</span>
          </div>
          ${descontoValor > 0 ? `
          <div class="totals-row" style="color:#dc2626;">
            <span>Desconto</span>
            <span>- ${formatCurrency(descontoValor)}</span>
          </div>` : ''}
          ${acrescimo > 0 ? `
          <div class="totals-row">
            <span>Acréscimo</span>
            <span>+ ${formatCurrency(acrescimo)}</span>
          </div>` : ''}
          ${frete > 0 ? `
          <div class="totals-row">
            <span>Frete</span>
            <span>+ ${formatCurrency(frete)}</span>
          </div>` : ''}
          <div class="totals-row total">
            <span>TOTAL GERAL</span>
            <span>${formatCurrency(total)}</span>
          </div>
        </div>
      </div>

      ${venda.observacoes ? `
      <div class="obs">
        <label>Observações</label>
        <p>${venda.observacoes}</p>
      </div>` : ''}

      <div class="footer">
        <div class="footer-sign">Assinatura do Cliente</div>
        <div class="footer-sign">Assinatura do Vendedor</div>
      </div>

      <script>
        window.onload = function() { window.print(); };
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

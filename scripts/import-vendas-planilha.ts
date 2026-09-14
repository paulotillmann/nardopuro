/**
 * Carga inicial das vendas da planilha de controle de estoque.
 *
 * Uso:
 *   npx tsx scripts/import-vendas-planilha.ts --dry-run   (só relatório)
 *   npx tsx scripts/import-vendas-planilha.ts             (grava no banco)
 *
 * Entrada: scripts/data/vendas-planilha.json, gerado por
 *          python scripts/extract-vendas-planilha.py
 *
 * O script é idempotente por recusa: aborta se a tabela `vendas` já tiver
 * registros. Cadastros de apoio (vendedores, clientes, formas de pagamento,
 * produtos novos) são criados só se ainda não existirem.
 *
 * Decisões da carga estão documentadas em
 * docs/superpowers/specs/2026-09-13-import-vendas-planilha-design.md
 */
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Carrega .env.local manualmente ANTES de qualquer import do projeto
const envPath = resolve(import.meta.dirname ?? '.', '..', '.env.local');
const envContent = readFileSync(envPath, 'utf-8');
for (const line of envContent.split('\n')) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  const eqIdx = trimmed.indexOf('=');
  if (eqIdx === -1) continue;
  const key = trimmed.slice(0, eqIdx).trim();
  let val = trimmed.slice(eqIdx + 1).trim();
  if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
    val = val.slice(1, -1);
  }
  if (!process.env[key]) process.env[key] = val;
}

const { db } = await import('../lib/db/client');
const { vendedores } = await import('../db/schema/vendedores');
const { clientes } = await import('../db/schema/clientes');
const { produtos } = await import('../db/schema/produtos');
const { formasPagamento } = await import('../db/schema/formas-pagamento');
const { vendas, vendaItens } = await import('../db/schema/vendas');
const { contasReceber } = await import('../db/schema/contas-receber');
const { sql, eq } = await import('drizzle-orm');

// ── Constantes da carga ──────────────────────────────────────────────────────

/** A planilha não tem coluna de data. Decisão: 01/09/2026 para toda a carga. */
const DATA_EMISSAO = new Date('2026-09-01T12:00:00-03:00');
/**
 * Vencimento único de todo título em aberto: último dia de setembro.
 * As datas soltas da planilha ("pix 05/09", "entrada dia 05") são anteriores
 * à carga e já estariam vencidas, então foram consolidadas nesta data.
 */
const DATA_VENCIMENTO_ABERTO = '2026-09-30';

const DRY_RUN = process.argv.includes('--dry-run');

// ── Tipos da planilha ────────────────────────────────────────────────────────

interface LinhaPlanilha {
  linhaPlanilha: number;
  vendedora: string | null;
  codigoProduto: string | null;
  descricaoProduto: string | null;
  cliente: string | null;
  quantidade: number | null;
  formaPagamento: string | null;
  valorPago: number | null;
  valorAPagar: number | null;
  precoUnitario: number | null;
  desconto: number | null;
  custoItem: number | null;
  lucroItem: number | null;
  statusPagamento: string | null;
}

// ── Normalização ─────────────────────────────────────────────────────────────

/** Chave de comparação: sem acento, minúsculo, espaços colapsados. */
function chave(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function tituloDeNome(texto: string): string {
  return texto
    .toLowerCase()
    .split(/\s+/)
    .map((p) => (p.length ? p[0].toUpperCase() + p.slice(1) : p))
    .join(' ');
}

function real(valor: number): string {
  return valor.toFixed(2);
}

// ── Vendedores ───────────────────────────────────────────────────────────────

/** Grafias da planilha que são a mesma vendedora (ex.: "ADRIANA" e "Adriana"). */
const NOME_VENDEDOR: Record<string, string> = {
  'maria gabriella': 'Maria Gabriella',
  grazi: 'Grazi',
  adriana: 'Adriana',
};

function normalizarVendedor(bruto: string): string {
  const k = chave(bruto);
  return NOME_VENDEDOR[k] ?? tituloDeNome(bruto);
}

// ── Clientes ─────────────────────────────────────────────────────────────────

/**
 * Grafias diferentes da mesma pessoa. "Mae da Luana" e "Mãe Luana" só diferem
 * por acento e preposição. "Alline" e "Alline Damasceno" ficam separadas de
 * propósito — são nomes distintos demais para unir sem confirmação.
 */
const ALIAS_CLIENTE: Record<string, string> = {
  'mae da luana': 'Mãe Luana',
  'mae luana': 'Mãe Luana',
};

/** Marcadores que não são pessoa, mas viram cliente para preservar o rastro. */
const CLIENTES_MARCADOR = new Set(['retirada']);

interface ClienteParseado {
  nome: string;
  intermediaria: string | null;
}

/**
 * "Lena (Renata)" → cliente Renata, intermediária Lena.
 * A decisão de design é que quem compra é o nome entre parênteses; a Lena é
 * quem levou a venda.
 */
function parsearCliente(bruto: string): ClienteParseado {
  const m = bruto.match(/^(.+?)\s*\((.+?)\)\s*$/);
  const nomeCru = m ? m[2].trim() : bruto.trim();
  const intermediaria = m ? tituloDeNome(m[1].trim()) : null;

  const k = chave(nomeCru);
  if (CLIENTES_MARCADOR.has(k)) return { nome: nomeCru.toUpperCase(), intermediaria };
  return { nome: ALIAS_CLIENTE[k] ?? tituloDeNome(nomeCru), intermediaria };
}

// ── Formas de pagamento ──────────────────────────────────────────────────────

interface FormaParseada {
  /** Nome canônico da forma, ou null quando a planilha não informa. */
  nome: string | null;
  tipo: string | null;
  /** Texto original, quando carrega informação além do nome (parcelas, datas). */
  condicao: string | null;
}

function parsearFormaPagamento(bruto: string | null): FormaParseada {
  const vazio: FormaParseada = { nome: null, tipo: null, condicao: null };
  if (!bruto) return vazio;
  const original = bruto.trim();
  const k = chave(original);
  // A planilha usa "*" para "não informado".
  if (!k || k === '*') return vazio;

  const detalhe = (canonico: string) => (k === canonico ? null : original);

  if (k.includes('pix e cart')) return { nome: 'PIX e Cartão', tipo: 'Misto', condicao: detalhe('pix e cartao') };
  if (k.startsWith('entrada')) return { nome: 'Entrada + Parcelado', tipo: 'Crediário', condicao: original };
  if (k.includes('link')) return { nome: 'Link de Pagamento', tipo: 'Outros', condicao: detalhe('link de pagamento') };
  if (k.startsWith('pix')) return { nome: 'PIX', tipo: 'PIX', condicao: detalhe('pix') };
  if (k.startsWith('cart')) return { nome: 'Cartão de Crédito', tipo: 'Cartão Crédito', condicao: detalhe('cartao') };
  if (k.startsWith('dinheiro')) return { nome: 'Dinheiro', tipo: 'Dinheiro', condicao: detalhe('dinheiro') };

  return { nome: original, tipo: 'Outros', condicao: null };
}

function somarDias(base: Date, dias: number): string {
  const d = new Date(base);
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
}

// ── Produtos sem código na planilha ──────────────────────────────────────────

/**
 * As 8 linhas sem código de barras. `venda_itens.produto_id` é NOT NULL, então
 * cada um vira produto de verdade. O preço vem da planilha; CREME SABAH não
 * tem preço unitário e usa o valor efetivamente pago na linha 22.
 */
const PRODUTOS_SEM_CODIGO: { descricao: string; precoVenda: number }[] = [
  { descricao: 'DECANTE YARA TOUS', precoVenda: 34 },
  { descricao: 'BODY SPLASH ATHEERI', precoVenda: 130 },
  { descricao: 'BODY SPLASH AFEEF', precoVenda: 140 },
  { descricao: 'CREME AFEEF', precoVenda: 160 },
  { descricao: 'CREME SABAH', precoVenda: 160 },
  { descricao: 'BLOODY MARY', precoVenda: 250 },
  { descricao: 'BODY SPLASH', precoVenda: 140 },
  { descricao: 'FELICITA IS BELLE', precoVenda: 350 },
];

const ORIGEM = 'Importado da planilha de controle de estoque (aba Vendas)';

// ── Execução ─────────────────────────────────────────────────────────────────

const avisos: string[] = [];

async function main() {
  const jsonPath = resolve(import.meta.dirname ?? '.', 'data', 'vendas-planilha.json');
  const linhas: LinhaPlanilha[] = JSON.parse(readFileSync(jsonPath, 'utf-8'));
  console.log(`\n📄 ${linhas.length} linhas lidas de ${jsonPath}`);

  const [{ total: vendasExistentes }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(vendas);
  if (vendasExistentes > 0) {
    throw new Error(
      `A tabela 'vendas' já tem ${vendasExistentes} registro(s). ` +
        `Esta carga é destinada a um banco sem vendas. Para refazer, limpe nesta ordem:\n` +
        `  delete from contas_receber; delete from venda_itens; delete from vendas;\n` +
        `Os cadastros (vendedores, clientes, formas de pagamento, produtos) são ` +
        `reaproveitados se já existirem — não precisam ser limpos.`
    );
  }

  // ── 1. Vendedores ──────────────────────────────────────────────────────────
  const nomesVendedores = [...new Set(linhas.map((l) => normalizarVendedor(l.vendedora ?? '')))]
    .filter(Boolean)
    .sort();

  // ── 2. Clientes ────────────────────────────────────────────────────────────
  const clientesPorNome = new Map<string, { nome: string; intermediarias: Set<string> }>();
  for (const l of linhas) {
    if (!l.cliente) continue;
    const { nome, intermediaria } = parsearCliente(l.cliente);
    const entry = clientesPorNome.get(nome) ?? { nome, intermediarias: new Set<string>() };
    if (intermediaria) entry.intermediarias.add(intermediaria);
    clientesPorNome.set(nome, entry);
  }

  // ── 3. Formas de pagamento ─────────────────────────────────────────────────
  const formasPorNome = new Map<string, string | null>();
  for (const l of linhas) {
    const f = parsearFormaPagamento(l.formaPagamento);
    if (f.nome) formasPorNome.set(f.nome, f.tipo);
  }

  console.log(`\n📋 Cadastros a garantir:`);
  console.log(`   vendedores:         ${nomesVendedores.length}  (${nomesVendedores.join(', ')})`);
  console.log(`   clientes:           ${clientesPorNome.size}`);
  console.log(`   formas de pagamento:${formasPorNome.size}  (${[...formasPorNome.keys()].join(', ')})`);
  console.log(`   produtos novos:     ${PRODUTOS_SEM_CODIGO.length}`);

  if (DRY_RUN) {
    await relatorioDryRun(linhas, clientesPorNome);
    return;
  }

  await db.transaction(async (tx) => {
    // ── Vendedores ───────────────────────────────────────────────────────────
    const idVendedor = new Map<string, string>();
    for (const nome of nomesVendedores) {
      const [existente] = await tx
        .select({ id: vendedores.id })
        .from(vendedores)
        .where(eq(vendedores.nome, nome))
        .limit(1);
      if (existente) {
        idVendedor.set(nome, existente.id);
        continue;
      }
      const [row] = await tx
        .insert(vendedores)
        .values({ nome, observacoes: ORIGEM })
        .returning({ id: vendedores.id });
      idVendedor.set(nome, row.id);
    }

    // ── Clientes ─────────────────────────────────────────────────────────────
    const idCliente = new Map<string, string>();
    for (const { nome, intermediarias } of [...clientesPorNome.values()].sort((a, b) =>
      a.nome.localeCompare(b.nome, 'pt-BR')
    )) {
      const [existente] = await tx
        .select({ id: clientes.id })
        .from(clientes)
        .where(eq(clientes.nomeRazaoSocial, nome))
        .limit(1);
      if (existente) {
        idCliente.set(nome, existente.id);
        continue;
      }
      const obs = [ORIGEM];
      if (intermediarias.size > 0) {
        obs.push(`Indicação/intermediária: ${[...intermediarias].join(', ')}`);
      }
      const [row] = await tx
        .insert(clientes)
        .values({ tipoPessoa: 'PF', nomeRazaoSocial: nome, observacoes: obs.join('. ') + '.' })
        .returning({ id: clientes.id });
      idCliente.set(nome, row.id);
    }

    // ── Formas de pagamento ──────────────────────────────────────────────────
    const idForma = new Map<string, string>();
    for (const [nome, tipo] of formasPorNome) {
      const [existente] = await tx
        .select({ id: formasPagamento.id })
        .from(formasPagamento)
        .where(eq(formasPagamento.nome, nome))
        .limit(1);
      if (existente) {
        idForma.set(nome, existente.id);
        continue;
      }
      const [row] = await tx
        .insert(formasPagamento)
        .values({ nome, tipo, descricao: ORIGEM })
        .returning({ id: formasPagamento.id });
      idForma.set(nome, row.id);
    }

    // ── Produtos ─────────────────────────────────────────────────────────────
    const existentes = await tx
      .select({ id: produtos.id, ean: produtos.codigoEan, descricao: produtos.descricao })
      .from(produtos);

    const idProdutoPorEan = new Map<string, string>();
    const idProdutoPorDescricao = new Map<string, string>();
    for (const p of existentes) {
      if (p.ean) idProdutoPorEan.set(p.ean.trim(), p.id);
      idProdutoPorDescricao.set(chave(p.descricao), p.id);
    }

    for (const novo of PRODUTOS_SEM_CODIGO) {
      const k = chave(novo.descricao);
      if (idProdutoPorDescricao.has(k)) continue;
      const [row] = await tx
        .insert(produtos)
        .values({
          descricao: novo.descricao,
          unidadeMedida: 'UND',
          precoVenda: real(novo.precoVenda),
          precoCusto: '0',
          estoqueAtual: '0',
        })
        .returning({ id: produtos.id });
      idProdutoPorDescricao.set(k, row.id);
    }

    // ── Vendas, itens e contas a receber ─────────────────────────────────────
    let nVendas = 0;
    let nItens = 0;
    let nContas = 0;

    for (const l of linhas) {
      const calc = calcularLinha(l);

      const nomeVendedor = normalizarVendedor(l.vendedora ?? '');
      const vendedorId = idVendedor.get(nomeVendedor) ?? null;

      const { nome: nomeCliente } = parsearCliente(l.cliente ?? '');
      const clienteId = idCliente.get(nomeCliente) ?? null;

      const forma = parsearFormaPagamento(l.formaPagamento);
      const formaId = forma.nome ? (idForma.get(forma.nome) ?? null) : null;

      // Produto: casa por EAN; sem EAN, casa pela descrição da planilha.
      const ean = l.codigoProduto?.trim() ?? '';
      const descricao = l.descricaoProduto?.trim() ?? '';
      const produtoId =
        (/^\d+$/.test(ean) ? idProdutoPorEan.get(ean) : undefined) ??
        idProdutoPorDescricao.get(chave(descricao));

      if (!produtoId) {
        throw new Error(
          `Linha ${l.linhaPlanilha}: produto não encontrado (EAN "${ean}", descrição "${descricao}")`
        );
      }

      const [venda] = await tx
        .insert(vendas)
        .values({
          tipo: 'VENDA',
          status: calc.status,
          clienteId,
          clienteNome: nomeCliente,
          vendedorId,
          vendedorNome: nomeVendedor,
          dataEmissao: DATA_EMISSAO,
          dataAprovacao: calc.status === 'APROVADA' ? DATA_EMISSAO : null,
          dataFaturamento: calc.status === 'FATURADA' ? DATA_EMISSAO : null,
          formaPagamentoId: formaId,
          condicaoPagamento: forma.condicao,
          subtotal: real(calc.subtotal),
          descontoPercentual: calc.descontoPercentual.toFixed(4),
          descontoValor: real(calc.descontoValor),
          acrescimo: real(calc.acrescimo),
          valorFrete: '0',
          valorTotal: real(calc.valorTotal),
          observacoes: montarObservacoes(l, calc),
        })
        .returning({ id: vendas.id, numero: vendas.numero });
      nVendas++;

      await tx.insert(vendaItens).values({
        vendaId: venda.id,
        produtoId,
        produtoDescricao: descricao || nomeCliente,
        produtoUnidade: 'UND',
        quantidade: calc.quantidade.toFixed(3),
        precoUnitario: real(calc.precoUnitarioItem),
        descontoItemPercentual: '0',
        descontoItemValor: '0',
        valorTotalItem: real(calc.subtotal),
        ordem: 0,
      });
      nItens++;

      // Toda venda com valor gera título, como no fluxo nativo do app
      // (gerarContasReceberVendaAction). O título cobre o valor TOTAL e
      // carrega o quanto já foi pago — é assim que a tela de vendas sabe
      // que uma venda está quitada. Título só do saldo em aberto faria as
      // vendas à vista aparecerem como "A Receber".
      if (calc.valorTotal > 0) {
        const tit = statusDoTitulo(calc);
        // Título quitado vence na própria emissão (à vista); o que sobrou em
        // aberto vence todo no último dia de setembro.
        const vencimento = tit.liquidado ? somarDias(DATA_EMISSAO, 0) : DATA_VENCIMENTO_ABERTO;

        await tx.insert(contasReceber).values({
          documento: `VDA-${venda.numero}/01`,
          parcela: 1,
          totalParcelas: 1,
          vendaId: venda.id,
          vendaNumero: venda.numero,
          clienteId,
          clienteNome: nomeCliente,
          formaPagamentoId: formaId,
          formaPagamentoNome: forma.nome,
          dataEmissao: DATA_EMISSAO,
          dataVencimento: vencimento,
          dataLiquidacao: tit.liquidado ? DATA_EMISSAO : null,
          valorOriginal: real(calc.valorTotal),
          valorPago: real(calc.valorPago),
          saldoDevedor: real(calc.valorAPagar),
          status: tit.status,
          categoria: 'Venda',
          observacoes: `${ORIGEM}, linha ${l.linhaPlanilha}.`,
        });
        nContas++;
      }
    }

    console.log(`\n✅ Gravado dentro da transação:`);
    console.log(`   vendedores:          ${idVendedor.size}`);
    console.log(`   clientes:            ${idCliente.size}`);
    console.log(`   formas de pagamento: ${idForma.size}`);
    console.log(`   vendas:              ${nVendas}`);
    console.log(`   venda_itens:         ${nItens}`);
    console.log(`   contas_receber:      ${nContas}`);
  });

  if (avisos.length) {
    console.log(`\n⚠️  Linhas com tratamento especial (${avisos.length}):`);
    for (const a of avisos) console.log(`   ${a}`);
  }
}

// ── Cálculo por linha ────────────────────────────────────────────────────────

interface CalculoLinha {
  quantidade: number;
  valorPago: number;
  valorAPagar: number;
  valorTotal: number;
  subtotal: number;
  precoUnitarioItem: number;
  descontoValor: number;
  descontoPercentual: number;
  acrescimo: number;
  status: 'FATURADA' | 'APROVADA';
  divergente: boolean;
}

/**
 * Decisão de design: o dinheiro manda. valor_total = VALOR PAGO + VALOR A PAGAR.
 * O PREÇO UNITÁRIO da planilha vira o subtotal do item e a diferença entre os
 * dois vira desconto (subtotal maior) ou acréscimo (subtotal menor), de modo
 * que o cabeçalho sempre feche com o item.
 *
 * A coluna DESCONTO da planilha não entra na conta: ela mistura fração (0,1 =
 * 10%) com valor absoluto (43 = R$ 43), e o desconto efetivo já está implícito
 * na diferença acima. Ela é preservada em observações.
 */
function calcularLinha(l: LinhaPlanilha): CalculoLinha {
  const quantidade = l.quantidade ?? 0;
  const valorPago = l.valorPago ?? 0;
  const valorAPagar = l.valorAPagar ?? 0;
  const valorTotal = valorPago + valorAPagar;

  const temPrecoUnitario = l.precoUnitario !== null && quantidade > 0;
  const subtotal = temPrecoUnitario ? l.precoUnitario! * quantidade : valorTotal;
  const precoUnitarioItem = quantidade > 0 ? subtotal / quantidade : 0;

  const diferenca = +(subtotal - valorTotal).toFixed(2);
  const descontoValor = diferenca > 0 ? diferenca : 0;
  const acrescimo = diferenca < 0 ? -diferenca : 0;
  const descontoPercentual = subtotal > 0 ? (descontoValor / subtotal) * 100 : 0;

  const statusPg = chave(l.statusPagamento ?? '');
  const status = statusPg === 'a receber' || statusPg === 'pago parcialmente' ? 'APROVADA' : 'FATURADA';

  return {
    quantidade,
    valorPago,
    valorAPagar,
    valorTotal,
    subtotal,
    precoUnitarioItem,
    descontoValor,
    descontoPercentual,
    acrescimo,
    status,
    divergente: diferenca !== 0,
  };
}

/**
 * Situação do título a partir do que a planilha registra de pago/em aberto:
 *   pagou tudo        → LIQUIDADO         (a tela mostra a venda como PAGO)
 *   pagou parte       → LIQUIDADO_PARCIAL (a tela mostra PARCIAL)
 *   não pagou nada    → ABERTO            (a tela mostra A RECEBER)
 */
function statusDoTitulo(calc: CalculoLinha): {
  status: 'LIQUIDADO' | 'LIQUIDADO_PARCIAL' | 'ABERTO';
  liquidado: boolean;
} {
  if (calc.valorAPagar <= 0) return { status: 'LIQUIDADO', liquidado: true };
  if (calc.valorPago > 0) return { status: 'LIQUIDADO_PARCIAL', liquidado: false };
  return { status: 'ABERTO', liquidado: false };
}

function montarObservacoes(l: LinhaPlanilha, calc: CalculoLinha): string {
  const partes = [`${ORIGEM}, linha ${l.linhaPlanilha}.`];

  if (l.cliente) {
    const { intermediaria } = parsearCliente(l.cliente);
    if (intermediaria) partes.push(`Compra intermediada por ${intermediaria}.`);
  }

  if (calc.valorTotal === 0) {
    const k = chave(l.cliente ?? '');
    if (k === 'retirada') {
      partes.push('Retirada de estoque — a planilha não registra valor nem quantidade.');
      avisos.push(`linha ${l.linhaPlanilha}: retirada de estoque (${l.descricaoProduto})`);
    } else {
      partes.push('Sem valor e sem forma de pagamento na planilha — uso próprio/brinde.');
      avisos.push(`linha ${l.linhaPlanilha}: venda de valor zero (${l.cliente})`);
    }
  }

  if (l.desconto !== null && l.desconto !== 0) {
    partes.push(`Coluna DESCONTO da planilha: ${String(l.desconto).replace('.', ',')}.`);
  }

  if (calc.divergente && calc.valorTotal > 0) {
    partes.push(
      `Divergência na planilha: pago + a pagar = R$ ${real(calc.valorTotal)}, ` +
        `mas preço unitário × qtd = R$ ${real(calc.subtotal)}. Prevaleceu o valor pago/a pagar.`
    );
    avisos.push(
      `linha ${l.linhaPlanilha}: divergência R$ ${real(calc.subtotal)} → R$ ${real(calc.valorTotal)} (${l.cliente})`
    );
  }

  if (l.precoUnitario === null && calc.valorTotal > 0) {
    partes.push('Preço unitário ausente na planilha — derivado do valor pago.');
  }

  if (!parsearFormaPagamento(l.formaPagamento).nome && calc.valorTotal > 0) {
    partes.push('Forma de pagamento não informada na planilha.');
  }

  return partes.join(' ');
}

// ── Relatório de dry-run ─────────────────────────────────────────────────────

async function relatorioDryRun(
  linhas: LinhaPlanilha[],
  clientesPorNome: Map<string, { nome: string; intermediarias: Set<string> }>
) {
  console.log(`\n🔎 DRY RUN — nada será gravado.\n`);

  console.log(`Clientes (${clientesPorNome.size}):`);
  for (const c of [...clientesPorNome.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))) {
    const via = c.intermediarias.size ? `  [via ${[...c.intermediarias].join(', ')}]` : '';
    console.log(`   ${c.nome}${via}`);
  }

  let totPago = 0;
  let totAPagar = 0;
  let nContas = 0;
  const porStatus: Record<string, number> = {};
  const porStatusTitulo: Record<string, number> = {};

  console.log(`\nVendas:`);
  for (const l of linhas) {
    const calc = calcularLinha(l);
    montarObservacoes(l, calc); // popula `avisos` com as linhas de tratamento especial
    totPago += calc.valorPago;
    totAPagar += calc.valorAPagar;
    porStatus[calc.status] = (porStatus[calc.status] ?? 0) + 1;

    const tit = calc.valorTotal > 0 ? statusDoTitulo(calc) : null;
    if (tit) {
      nContas++;
      porStatusTitulo[tit.status] = (porStatusTitulo[tit.status] ?? 0) + 1;
    }

    const forma = parsearFormaPagamento(l.formaPagamento);
    const venc = !tit ? '—' : tit.liquidado ? somarDias(DATA_EMISSAO, 0) : DATA_VENCIMENTO_ABERTO;
    const flag = calc.divergente && calc.valorTotal > 0 ? ' ⚠' : '  ';

    console.log(
      `  L${String(l.linhaPlanilha).padStart(2)}${flag} ` +
        `${normalizarVendedor(l.vendedora ?? '').padEnd(16)} ` +
        `${parsearCliente(l.cliente ?? '').nome.padEnd(18)} ` +
        `${(forma.nome ?? '—').padEnd(20)} ` +
        `tot ${real(calc.valorTotal).padStart(8)}  ` +
        `sub ${real(calc.subtotal).padStart(8)}  ` +
        `desc ${real(calc.descontoValor).padStart(7)}  ` +
        `acr ${real(calc.acrescimo).padStart(7)}  ` +
        `${calc.status.padEnd(9)} ` +
        `${(tit?.status ?? '—').padEnd(18)} venc ${venc}`
    );
  }

  console.log(`\nTotais:`);
  console.log(`   vendas:          ${linhas.length}  (${JSON.stringify(porStatus)})`);
  console.log(`   venda_itens:     ${linhas.length}`);
  console.log(`   contas_receber:  ${nContas}  (${JSON.stringify(porStatusTitulo)})`);
  console.log(`   valor pago:      R$ ${real(totPago)}`);
  console.log(`   valor a receber: R$ ${real(totAPagar)}`);
  console.log(`   valor total:     R$ ${real(totPago + totAPagar)}`);

  if (avisos.length) {
    console.log(`\n⚠️  Linhas com tratamento especial (${avisos.length}):`);
    for (const a of avisos) console.log(`   ${a}`);
  }
}

await main();
process.exit(0);

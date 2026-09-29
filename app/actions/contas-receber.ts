'use server';

import { db, type DB } from '@/lib/db/client';
import { contasReceber, type ContaReceber } from '@/db/schema/contas-receber';
import { clientes } from '@/db/schema/clientes';
import { vendas } from '@/db/schema/vendas';
import { formasPagamento } from '@/db/schema/formas-pagamento';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TxOrDb = any; // Aceita tanto db quanto PgTransaction
import { auditLogs } from '@/db/schema/audit-logs';
import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';
import { eq, desc, sql, and, ne } from 'drizzle-orm';
import type {
  ContaReceberFormData,
  ContasReceberResponse,
  ContaReceberRow,
  ContaReceberKPIs,
  LiquidacaoFormData,
  ClienteOption,
  FormaPagamentoOption,
} from '@/components/contas-receber/types';

import { parseCondicaoPagamento } from '@/lib/utils/masks-and-validators';

// ── Helpers ──────────────────────────────────────────────────────────────────

async function getAuditActor() {
  const reqHeaders = await headers();
  let currentUserId: string | null = null;
  let currentUserName: string = 'Sistema / Usuário';
  let currentUserEmail: string = 'usuario@nardopuro.com.br';

  try {
    const session = await auth.api.getSession({ headers: reqHeaders });
    if (session?.user) {
      currentUserId = session.user.id;
      currentUserName = session.user.name || session.user.email;
      currentUserEmail = session.user.email;
    }
  } catch {
    // continua com fallback
  }

  const ipAddress =
    reqHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    reqHeaders.get('x-real-ip') ||
    '::1';
  const userAgent = reqHeaders.get('user-agent') || 'Browser';

  return { currentUserId, currentUserName, currentUserEmail, ipAddress, userAgent };
}

function normalizeNumeric(val: string | number | null | undefined, scale: number = 2): string {
  if (val === undefined || val === null || val === '') return '0';
  if (typeof val === 'number') return isNaN(val) ? '0' : val.toFixed(scale);
  const str = String(val).trim();
  let parsed: number;
  if (str.includes(',')) {
    parsed = parseFloat(str.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.'));
  } else {
    parsed = parseFloat(str.replace(/[^\d.-]/g, ''));
  }
  return isNaN(parsed) ? '0' : parsed.toFixed(scale);
}

// ── Queries ──────────────────────────────────────────────────────────────────

/**
 * Lista todas as contas a receber com KPIs
 */
export async function getContasReceberAction(): Promise<ContasReceberResponse> {
  try {
    const rows = await db
      .select({
        id: contasReceber.id,
        numero: contasReceber.numero,
        documento: contasReceber.documento,
        parcela: contasReceber.parcela,
        totalParcelas: contasReceber.totalParcelas,
        vendaId: contasReceber.vendaId,
        vendaNumero: contasReceber.vendaNumero,
        clienteId: contasReceber.clienteId,
        clienteNome: contasReceber.clienteNome,
        formaPagamentoId: contasReceber.formaPagamentoId,
        formaPagamentoNome: contasReceber.formaPagamentoNome,
        dataEmissao: contasReceber.dataEmissao,
        dataVencimento: contasReceber.dataVencimento,
        dataLiquidacao: contasReceber.dataLiquidacao,
        dataCancelamento: contasReceber.dataCancelamento,
        valorOriginal: contasReceber.valorOriginal,
        valorJuros: contasReceber.valorJuros,
        valorMulta: contasReceber.valorMulta,
        valorDesconto: contasReceber.valorDesconto,
        valorPago: contasReceber.valorPago,
        saldoDevedor: contasReceber.saldoDevedor,
        status: contasReceber.status,
        categoria: contasReceber.categoria,
        observacoes: contasReceber.observacoes,
        motivoCancelamento: contasReceber.motivoCancelamento,
        ativo: contasReceber.ativo,
        createdAt: contasReceber.createdAt,
        updatedAt: contasReceber.updatedAt,
        vendedorId: vendas.vendedorId,
        vendedorNome: vendas.vendedorNome,
      })
      .from(contasReceber)
      .leftJoin(vendas, eq(contasReceber.vendaId, vendas.id))
      .where(eq(contasReceber.ativo, true))
      .orderBy(desc(contasReceber.createdAt));

    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

    let totalReceber = 0;
    let totalRecebido = 0;
    let totalAVencer = 0;
    let totalVencido = 0;
    let qtdTitulos = 0;
    let qtdVencidos = 0;

    const data: ContaReceberRow[] = rows.map((r) => {
      qtdTitulos++;
      const valorOrig = parseFloat(String(r.valorOriginal || '0'));
      const valorPg = parseFloat(String(r.valorPago || '0'));
      const saldo = parseFloat(String(r.saldoDevedor || '0'));

      // Calcular status visual
      let statusVisual = r.status as string;
      if (r.status === 'ABERTO') {
        if (r.dataVencimento < today) {
          statusVisual = 'VENCIDO';
          totalVencido += saldo;
          qtdVencidos++;
        } else {
          statusVisual = 'A_VENCER';
          totalAVencer += saldo;
        }
        totalReceber += saldo;
      }

      if (r.status === 'LIQUIDADO' || r.status === 'LIQUIDADO_PARCIAL') {
        // Verificar se foi liquidado no mês corrente
        if (r.dataLiquidacao) {
          const dataLiq = r.dataLiquidacao.toISOString().split('T')[0];
          if (dataLiq >= startOfMonth && dataLiq <= endOfMonth) {
            totalRecebido += valorPg;
          }
        }
      }

      if (r.status === 'LIQUIDADO_PARCIAL') {
        totalReceber += saldo;
        if (r.dataVencimento < today) {
          totalVencido += saldo;
          qtdVencidos++;
        } else {
          totalAVencer += saldo;
        }
      }

      return {
        ...r,
        statusVisual: statusVisual as ContaReceberRow['statusVisual'],
      };
    });

    const percentualLiquidado = totalReceber + totalRecebido > 0
      ? (totalRecebido / (totalReceber + totalRecebido)) * 100
      : 0;

    return {
      success: true,
      data,
      kpis: {
        totalReceber,
        totalRecebido,
        totalAVencer,
        totalVencido,
        qtdTitulos,
        qtdVencidos,
        percentualLiquidado,
      },
    };
  } catch (err: unknown) {
    console.error('[getContasReceberAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar contas a receber.';
    return {
      success: false,
      data: [],
      kpis: { totalReceber: 0, totalRecebido: 0, totalAVencer: 0, totalVencido: 0, qtdTitulos: 0, qtdVencidos: 0, percentualLiquidado: 0 },
      error: errorMsg,
    };
  }
}

/**
 * Busca conta a receber por ID
 */
export async function getContaReceberByIdAction(id: string): Promise<{ success: boolean; data?: ContaReceber; error?: string }> {
  try {
    const [conta] = await db
      .select()
      .from(contasReceber)
      .where(eq(contasReceber.id, id))
      .limit(1);

    if (!conta) {
      return { success: false, error: 'Título não encontrado.' };
    }

    return { success: true, data: conta };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar título.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Lista clientes ativos para select do formulário
 */
export async function getClientesForContasAction(): Promise<{ success: boolean; data: ClienteOption[]; error?: string }> {
  try {
    const data = await db
      .select({
        id: clientes.id,
        codigo: clientes.codigo,
        nomeRazaoSocial: clientes.nomeRazaoSocial,
        cpfCnpj: clientes.cpfCnpj,
      })
      .from(clientes)
      .where(eq(clientes.ativo, true))
      .orderBy(clientes.nomeRazaoSocial);

    return { success: true, data };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar clientes.';
    return { success: false, data: [], error: errorMsg };
  }
}

/**
 * Lista formas de pagamento ativas para select do formulário
 */
export async function getFormasPagamentoForContasAction(): Promise<{ success: boolean; data: FormaPagamentoOption[]; error?: string }> {
  try {
    const data = await db
      .select({
        id: formasPagamento.id,
        codigo: formasPagamento.codigo,
        nome: formasPagamento.nome,
        tipo: formasPagamento.tipo,
      })
      .from(formasPagamento)
      .where(eq(formasPagamento.ativo, true))
      .orderBy(formasPagamento.nome);

    return { success: true, data };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar formas de pagamento.';
    return { success: false, data: [], error: errorMsg };
  }
}

// ── Mutations ────────────────────────────────────────────────────────────────

/**
 * Cria um título manual no contas a receber
 */
export async function createContaReceberAction(
  formData: ContaReceberFormData,
): Promise<{ success: boolean; data?: ContaReceber; count?: number; error?: string }> {
  try {
    if (!formData.dataVencimento) {
      return { success: false, error: 'Data de vencimento é obrigatória.' };
    }

    const actor = await getAuditActor();
    const valorOriginal = parseFloat(normalizeNumeric(formData.valorOriginal));

    if (valorOriginal <= 0) {
      return { success: false, error: 'O valor original deve ser maior que zero.' };
    }

    // Parse condição de pagamento se informada
    const parcelasDias = parseCondicaoPagamento(formData.condicaoPagamento);

    // Se a condição de pagamento gerar múltiplas parcelas (> 1)
    if (parcelasDias && parcelasDias.length > 1) {
      const totalParcelas = parcelasDias.length;
      const valorParcela = parseFloat((valorOriginal / totalParcelas).toFixed(2));
      const valorUltimaParcela = parseFloat((valorOriginal - (valorParcela * (totalParcelas - 1))).toFixed(2));
      const docBase = formData.documento?.trim() || `MAN-${Date.now().toString(36).toUpperCase()}`;

      // Data de emissão ou data base para o cálculo dos vencimentos
      const dataBase = formData.dataEmissao ? new Date(formData.dataEmissao + 'T12:00:00') : new Date();

      const createdList: ContaReceber[] = [];

      await db.transaction(async (tx) => {
        for (let i = 0; i < totalParcelas; i++) {
          const dias = parcelasDias[i];
          const numParcela = i + 1;
          const isUltima = numParcela === totalParcelas;
          const valParcela = isUltima ? valorUltimaParcela : valorParcela;

          const dataVenc = new Date(dataBase);
          dataVenc.setDate(dataVenc.getDate() + dias);
          const dataVencStr = dataVenc.toISOString().split('T')[0];

          const documentoParcela = `${docBase}/${String(numParcela).padStart(2, '0')}`;

          const [inserted] = await tx
            .insert(contasReceber)
            .values({
              documento: documentoParcela,
              parcela: numParcela,
              totalParcelas,
              vendaId: formData.vendaId || null,
              vendaNumero: formData.vendaNumero || null,
              clienteId: formData.clienteId || null,
              clienteNome: formData.clienteNome?.trim() || null,
              formaPagamentoId: formData.formaPagamentoId || null,
              formaPagamentoNome: formData.formaPagamentoNome?.trim() || null,
              dataEmissao: dataBase,
              dataVencimento: dataVencStr,
              valorOriginal: valParcela.toFixed(2),
              saldoDevedor: valParcela.toFixed(2),
              categoria: formData.categoria?.trim() || 'Outros',
              observacoes: formData.observacoes?.trim()
                ? `${formData.observacoes.trim()} (Parcela ${numParcela}/${totalParcelas} - ${dias} dias)`
                : `Parcela ${numParcela}/${totalParcelas} (${dias} dias)`,
            })
            .returning();

          createdList.push(inserted);

          await tx.insert(auditLogs).values({
            tabela: 'contas_receber',
            registroId: inserted.id,
            acao: 'INSERT',
            dadosNovos: inserted,
            userId: actor.currentUserId,
            userName: actor.currentUserName,
            userEmail: actor.currentUserEmail,
            ipAddress: actor.ipAddress,
            userAgent: actor.userAgent,
          });
        }
      });

      return { success: true, data: createdList[0], count: createdList.length };
    }

    // Parcela única (ou vencimento manual)
    const dataVencStr = formData.dataVencimento;
    const dataBase = formData.dataEmissao ? new Date(formData.dataEmissao + 'T12:00:00') : new Date();
    const documento = formData.documento?.trim() || `MAN-${Date.now().toString(36).toUpperCase()}`;

    const [inserted] = await db
      .insert(contasReceber)
      .values({
        documento,
        parcela: formData.parcela || 1,
        totalParcelas: formData.totalParcelas || 1,
        vendaId: formData.vendaId || null,
        vendaNumero: formData.vendaNumero || null,
        clienteId: formData.clienteId || null,
        clienteNome: formData.clienteNome?.trim() || null,
        formaPagamentoId: formData.formaPagamentoId || null,
        formaPagamentoNome: formData.formaPagamentoNome?.trim() || null,
        dataEmissao: dataBase,
        dataVencimento: dataVencStr,
        valorOriginal: valorOriginal.toFixed(2),
        saldoDevedor: valorOriginal.toFixed(2),
        categoria: formData.categoria?.trim() || 'Outros',
        observacoes: formData.observacoes?.trim() || null,
      })
      .returning();

    // Audit log
    await db.insert(auditLogs).values({
      tabela: 'contas_receber',
      registroId: inserted.id,
      acao: 'INSERT',
      dadosNovos: inserted,
      userId: actor.currentUserId,
      userName: actor.currentUserName,
      userEmail: actor.currentUserEmail,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    return { success: true, data: inserted, count: 1 };
  } catch (err: unknown) {
    console.error('[createContaReceberAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao criar título.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Atualiza um título existente (apenas se ABERTO)
 */
export async function updateContaReceberAction(
  id: string,
  formData: ContaReceberFormData,
): Promise<{ success: boolean; error?: string }> {
  try {
    const actor = await getAuditActor();

    const [existing] = await db
      .select()
      .from(contasReceber)
      .where(eq(contasReceber.id, id))
      .limit(1);

    if (!existing) {
      return { success: false, error: 'Título não encontrado.' };
    }

    if (existing.status !== 'ABERTO') {
      return { success: false, error: 'Apenas títulos com status ABERTO podem ser editados.' };
    }

    const valorOriginal = parseFloat(normalizeNumeric(formData.valorOriginal));
    const valorPago = parseFloat(String(existing.valorPago || '0'));
    const saldoDevedor = valorOriginal - valorPago;
    const dataEmissaoBase = formData.dataEmissao ? new Date(formData.dataEmissao + 'T12:00:00') : existing.dataEmissao;

    await db
      .update(contasReceber)
      .set({
        documento: formData.documento?.trim() || existing.documento,
        clienteId: formData.clienteId || existing.clienteId,
        clienteNome: formData.clienteNome?.trim() || existing.clienteNome,
        formaPagamentoId: formData.formaPagamentoId || existing.formaPagamentoId,
        formaPagamentoNome: formData.formaPagamentoNome?.trim() || existing.formaPagamentoNome,
        dataEmissao: dataEmissaoBase,
        dataVencimento: formData.dataVencimento || existing.dataVencimento,
        valorOriginal: valorOriginal.toFixed(2),
        saldoDevedor: saldoDevedor.toFixed(2),
        categoria: formData.categoria?.trim() || existing.categoria,
        observacoes: formData.observacoes?.trim() || null,
        updatedAt: new Date(),
      })
      .where(eq(contasReceber.id, id));

    // Audit log
    await db.insert(auditLogs).values({
      tabela: 'contas_receber',
      registroId: id,
      acao: 'UPDATE',
      dadosAntigos: existing,
      dadosNovos: { valorOriginal: valorOriginal.toFixed(2), dataVencimento: formData.dataVencimento },
      userId: actor.currentUserId,
      userName: actor.currentUserName,
      userEmail: actor.currentUserEmail,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    return { success: true };
  } catch (err: unknown) {
    console.error('[updateContaReceberAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao atualizar título.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Liquida (paga) um título. Suporta baixa parcial.
 */
export async function liquidarContaReceberAction(
  id: string,
  dados: LiquidacaoFormData,
): Promise<{ success: boolean; error?: string }> {
  try {
    const actor = await getAuditActor();

    const [conta] = await db
      .select()
      .from(contasReceber)
      .where(eq(contasReceber.id, id))
      .limit(1);

    if (!conta) {
      return { success: false, error: 'Título não encontrado.' };
    }

    if (conta.status === 'LIQUIDADO') {
      return { success: false, error: 'Este título já está totalmente liquidado.' };
    }

    if (conta.status === 'CANCELADO') {
      return { success: false, error: 'Título cancelado não pode ser liquidado.' };
    }

    const valorOriginal = parseFloat(String(conta.valorOriginal || '0'));
    const valorJaPago = parseFloat(String(conta.valorPago || '0'));
    const novoPagamento = parseFloat(normalizeNumeric(dados.valorPago));
    const juros = parseFloat(normalizeNumeric(dados.valorJuros));
    const multa = parseFloat(normalizeNumeric(dados.valorMulta));
    const desconto = parseFloat(normalizeNumeric(dados.valorDesconto));

    if (novoPagamento <= 0) {
      return { success: false, error: 'O valor pago deve ser maior que zero.' };
    }

    const totalPago = valorJaPago + novoPagamento;
    const valorComAcrescimos = valorOriginal + juros + multa - desconto;
    const novoSaldo = valorComAcrescimos - totalPago;

    // Determinar o novo status
    let novoStatus: 'LIQUIDADO' | 'LIQUIDADO_PARCIAL';
    if (novoSaldo <= 0.01) {
      novoStatus = 'LIQUIDADO';
    } else {
      novoStatus = 'LIQUIDADO_PARCIAL';
    }

    await db
      .update(contasReceber)
      .set({
        valorPago: totalPago.toFixed(2),
        valorJuros: (parseFloat(String(conta.valorJuros || '0')) + juros).toFixed(2),
        valorMulta: (parseFloat(String(conta.valorMulta || '0')) + multa).toFixed(2),
        valorDesconto: (parseFloat(String(conta.valorDesconto || '0')) + desconto).toFixed(2),
        saldoDevedor: Math.max(0, novoSaldo).toFixed(2),
        dataLiquidacao: new Date(dados.dataLiquidacao),
        status: novoStatus,
        observacoes: dados.observacoes?.trim()
          ? `${conta.observacoes ? conta.observacoes + '\n' : ''}[Liquidação] ${dados.observacoes.trim()}`
          : conta.observacoes,
        updatedAt: new Date(),
      })
      .where(eq(contasReceber.id, id));

    // Audit log
    await db.insert(auditLogs).values({
      tabela: 'contas_receber',
      registroId: id,
      acao: 'UPDATE',
      dadosAntigos: { status: conta.status, valorPago: conta.valorPago, saldoDevedor: conta.saldoDevedor },
      dadosNovos: { status: novoStatus, valorPago: totalPago.toFixed(2), saldoDevedor: Math.max(0, novoSaldo).toFixed(2) },
      camposAlterados: ['status', 'valor_pago', 'saldo_devedor', 'data_liquidacao'],
      userId: actor.currentUserId,
      userName: actor.currentUserName,
      userEmail: actor.currentUserEmail,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    return { success: true };
  } catch (err: unknown) {
    console.error('[liquidarContaReceberAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao liquidar título.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Cancela um título
 */
export async function cancelarContaReceberAction(
  id: string,
  motivo: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!motivo.trim()) {
      return { success: false, error: 'O motivo do cancelamento é obrigatório.' };
    }

    const actor = await getAuditActor();

    const [conta] = await db
      .select()
      .from(contasReceber)
      .where(eq(contasReceber.id, id))
      .limit(1);

    if (!conta) {
      return { success: false, error: 'Título não encontrado.' };
    }

    if (conta.status === 'LIQUIDADO') {
      return { success: false, error: 'Título já liquidado não pode ser cancelado.' };
    }

    if (conta.status === 'CANCELADO') {
      return { success: false, error: 'Título já está cancelado.' };
    }

    await db
      .update(contasReceber)
      .set({
        status: 'CANCELADO',
        dataCancelamento: new Date(),
        motivoCancelamento: motivo.trim(),
        updatedAt: new Date(),
      })
      .where(eq(contasReceber.id, id));

    // Audit log
    await db.insert(auditLogs).values({
      tabela: 'contas_receber',
      registroId: id,
      acao: 'UPDATE',
      dadosAntigos: { status: conta.status },
      dadosNovos: { status: 'CANCELADO', motivoCancelamento: motivo.trim() },
      camposAlterados: ['status', 'motivo_cancelamento', 'data_cancelamento'],
      userId: actor.currentUserId,
      userName: actor.currentUserName,
      userEmail: actor.currentUserEmail,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    return { success: true };
  } catch (err: unknown) {
    console.error('[cancelarContaReceberAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao cancelar título.';
    return { success: false, error: errorMsg };
  }
}

// ── Geração Automática via Venda ─────────────────────────────────────────────

/**
 * Gera títulos no contas a receber a partir de uma venda aprovada.
 * Pode ser chamada dentro de uma transação existente.
 * 
 * Lógica de parcelamento:
 * 1. Se condicaoPagamento tem "30/60/90" → N parcelas com vencimentos
 * 2. Senão, usa formasPagamento.parcelas e .prazo
 * 3. Se parcelas=1 e prazo=0 → À vista (vencimento = emissão)
 */
export async function gerarContasReceberVendaAction(
  vendaId: string,
  txOrDb?: TxOrDb,
): Promise<{ success: boolean; count?: number; error?: string }> {
  const database = txOrDb || db;

  try {
    // 1. Verificar se já existem títulos ativos não-cancelados para esta venda (idempotência)
    const titulosExistentes = await database
      .select({ id: contasReceber.id })
      .from(contasReceber)
      .where(and(
        eq(contasReceber.vendaId, vendaId),
        eq(contasReceber.ativo, true),
        ne(contasReceber.status, 'CANCELADO'),
      ));

    if (titulosExistentes.length > 0) {
      return { success: true, count: titulosExistentes.length };
    }

    // 2. Buscar venda com dados de faturamento e forma de pagamento
    const [venda] = await database
      .select({
        id: vendas.id,
        numero: vendas.numero,
        clienteId: vendas.clienteId,
        clienteNome: vendas.clienteNome,
        formaPagamentoId: vendas.formaPagamentoId,
        condicaoPagamento: vendas.condicaoPagamento,
        valorTotal: vendas.valorTotal,
        dataEmissao: vendas.dataEmissao,
        dataFaturamento: vendas.dataFaturamento,
      })
      .from(vendas)
      .where(eq(vendas.id, vendaId))
      .limit(1);

    if (!venda) {
      return { success: false, error: 'Venda não encontrada.' };
    }

    const valorTotal = parseFloat(String(venda.valorTotal || '0'));
    if (valorTotal <= 0) {
      return { success: true, count: 0 }; // Sem valor, sem títulos
    }

    // 3. Buscar forma de pagamento vinculada
    let fpNome: string | null = null;
    let fpPrazo = 0;
    let fpParcelas = 1;

    if (venda.formaPagamentoId) {
      const [fp] = await database
        .select({
          id: formasPagamento.id,
          nome: formasPagamento.nome,
          prazo: formasPagamento.prazo,
          parcelas: formasPagamento.parcelas,
        })
        .from(formasPagamento)
        .where(eq(formasPagamento.id, venda.formaPagamentoId))
        .limit(1);

      if (fp) {
        fpNome = fp.nome;
        fpPrazo = fp.prazo || 0;
        fpParcelas = fp.parcelas || 1;
      }
    }

    // 4. Determinar parcelas e vencimentos
    const dataBase = venda.dataFaturamento || venda.dataEmissao || new Date();
    let parcelasConfig: { parcela: number; dias: number }[] = [];

    // Tentar parse da condição de pagamento informada (ex: "30/60/90")
    const diasParsed = parseCondicaoPagamento(venda.condicaoPagamento);

    if (diasParsed && diasParsed.length > 0) {
      parcelasConfig = diasParsed.map((dias, idx) => ({
        parcela: idx + 1,
        dias,
      }));
    } else if (fpParcelas > 1) {
      // Usar parcelas e prazo da forma de pagamento
      for (let i = 1; i <= fpParcelas; i++) {
        parcelasConfig.push({
          parcela: i,
          dias: fpPrazo * i,
        });
      }
    } else {
      // Parcela única
      parcelasConfig = [{ parcela: 1, dias: fpPrazo }];
    }

    const totalParcelas = parcelasConfig.length;
    const valorParcela = valorTotal / totalParcelas;
    // Ajustar a última parcela para fechar centavos
    const valorUltimaParcela = valorTotal - (valorParcela * (totalParcelas - 1));

    let count = 0;

    for (const pc of parcelasConfig) {
      const dataVencimento = new Date(dataBase);
      dataVencimento.setDate(dataVencimento.getDate() + pc.dias);
      const dataVencStr = dataVencimento.toISOString().split('T')[0];

      const isUltima = pc.parcela === totalParcelas;
      const valor = isUltima && totalParcelas > 1 ? valorUltimaParcela : valorParcela;

      const docNum = String(venda.numero).padStart(6, '0');
      const documento = `DUP-${docNum}/${String(pc.parcela).padStart(2, '0')}`;

      await database
        .insert(contasReceber)
        .values({
          documento,
          parcela: pc.parcela,
          totalParcelas,
          vendaId: venda.id,
          vendaNumero: venda.numero,
          clienteId: venda.clienteId || null,
          clienteNome: venda.clienteNome || null,
          formaPagamentoId: venda.formaPagamentoId || null,
          formaPagamentoNome: fpNome,
          dataEmissao: dataBase,
          dataVencimento: dataVencStr,
          valorOriginal: valor.toFixed(2),
          saldoDevedor: valor.toFixed(2),
          status: 'ABERTO',
          categoria: 'Venda',
          observacoes: `Gerado automaticamente - Venda #${venda.numero}${totalParcelas > 1 ? ` (Parcela ${pc.parcela}/${totalParcelas})` : ''}`,
        });

      count++;
    }

    return { success: true, count };
  } catch (err: unknown) {
    console.error('[gerarContasReceberVendaAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao gerar contas a receber.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Cancela todos os títulos ABERTO vinculados a uma venda.
 * Chamada internamente ao cancelar uma venda.
 */
export async function cancelarContasReceberVendaAction(
  vendaId: string,
  motivo: string,
  txOrDb?: TxOrDb,
): Promise<{ success: boolean; count?: number; error?: string }> {
  const database = txOrDb || db;

  try {
    const titulos = await database
      .select({ id: contasReceber.id, status: contasReceber.status })
      .from(contasReceber)
      .where(and(
        eq(contasReceber.vendaId, vendaId),
        eq(contasReceber.ativo, true),
      ));

    let count = 0;

    for (const titulo of titulos) {
      // Apenas cancelar títulos que ainda estão ABERTO ou LIQUIDADO_PARCIAL
      if (titulo.status === 'ABERTO' || titulo.status === 'LIQUIDADO_PARCIAL') {
        await database
          .update(contasReceber)
          .set({
            status: 'CANCELADO',
            dataCancelamento: new Date(),
            motivoCancelamento: motivo,
            updatedAt: new Date(),
          })
          .where(eq(contasReceber.id, titulo.id));
        count++;
      }
    }

    return { success: true, count };
  } catch (err: unknown) {
    console.error('[cancelarContasReceberVendaAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao cancelar títulos da venda.';
    return { success: false, error: errorMsg };
  }
}

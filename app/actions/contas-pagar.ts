'use server';

import { db } from '@/lib/db/client';
import { contasPagar, type ContaPagar } from '@/db/schema/contas-pagar';
import { fornecedores } from '@/db/schema/fornecedores';
import { formasPagamento } from '@/db/schema/formas-pagamento';
import { auditLogs } from '@/db/schema/audit-logs';
import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';
import { eq, desc } from 'drizzle-orm';
import type {
  ContaPagarFormData,
  ContasPagarResponse,
  ContaPagarRow,
  LiquidacaoPagarFormData,
  FornecedorOption,
  FormaPagamentoOption,
} from '@/components/contas-pagar/types';
import { parseCondicaoPagamento } from '@/lib/utils/masks-and-validators';

// ── Helpers ──────────────────────────────────────────────────────────────────

async function getAuditActor() {
  const reqHeaders = await headers();
  let currentUserId: string | null = null;
  let currentUserName: string = 'Sistema / Usuário';
  let currentUserEmail: string = 'usuario@tiinformatica.com.br';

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
 * Lista todas as contas a pagar com cálculo de KPIs consolidados
 */
export async function getContasPagarAction(): Promise<ContasPagarResponse> {
  try {
    const rows = await db
      .select({
        id: contasPagar.id,
        numero: contasPagar.numero,
        documento: contasPagar.documento,
        parcela: contasPagar.parcela,
        totalParcelas: contasPagar.totalParcelas,
        fornecedorId: contasPagar.fornecedorId,
        fornecedorNome: contasPagar.fornecedorNome,
        formaPagamentoId: contasPagar.formaPagamentoId,
        formaPagamentoNome: contasPagar.formaPagamentoNome,
        dataEmissao: contasPagar.dataEmissao,
        dataVencimento: contasPagar.dataVencimento,
        dataLiquidacao: contasPagar.dataLiquidacao,
        dataCancelamento: contasPagar.dataCancelamento,
        valorOriginal: contasPagar.valorOriginal,
        valorJuros: contasPagar.valorJuros,
        valorMulta: contasPagar.valorMulta,
        valorDesconto: contasPagar.valorDesconto,
        valorPago: contasPagar.valorPago,
        saldoDevedor: contasPagar.saldoDevedor,
        categoria: contasPagar.categoria,
        centroCusto: contasPagar.centroCusto,
        codigoBarras: contasPagar.codigoBarras,
        chavePix: contasPagar.chavePix,
        comprovanteUrl: contasPagar.comprovanteUrl,
        status: contasPagar.status,
        observacoes: contasPagar.observacoes,
        motivoCancelamento: contasPagar.motivoCancelamento,
        ativo: contasPagar.ativo,
        createdAt: contasPagar.createdAt,
        updatedAt: contasPagar.updatedAt,
      })
      .from(contasPagar)
      .where(eq(contasPagar.ativo, true))
      .orderBy(desc(contasPagar.createdAt));

    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

    let totalPagar = 0;
    let totalPago = 0;
    let totalAVencer = 0;
    let totalVencido = 0;
    let qtdTitulos = 0;
    let qtdVencidos = 0;

    const data: ContaPagarRow[] = rows.map((r) => {
      qtdTitulos++;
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
        totalPagar += saldo;
      }

      if (r.status === 'LIQUIDADO' || r.status === 'LIQUIDADO_PARCIAL') {
        // Verificar se foi liquidado no mês corrente
        if (r.dataLiquidacao) {
          const dataLiq = r.dataLiquidacao.toISOString().split('T')[0];
          if (dataLiq >= startOfMonth && dataLiq <= endOfMonth) {
            totalPago += valorPg;
          }
        }
      }

      if (r.status === 'LIQUIDADO_PARCIAL') {
        totalPagar += saldo;
        if (r.dataVencimento < today) {
          totalVencido += saldo;
          qtdVencidos++;
        } else {
          totalAVencer += saldo;
        }
      }

      return {
        ...r,
        statusVisual: statusVisual as ContaPagarRow['statusVisual'],
      };
    });

    const percentualLiquidado = totalPagar + totalPago > 0
      ? (totalPago / (totalPagar + totalPago)) * 100
      : 0;

    return {
      success: true,
      data,
      kpis: {
        totalPagar,
        totalPago,
        totalAVencer,
        totalVencido,
        qtdTitulos,
        qtdVencidos,
        percentualLiquidado,
      },
    };
  } catch (err: unknown) {
    console.error('[getContasPagarAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar contas a pagar.';
    return {
      success: false,
      data: [],
      kpis: { totalPagar: 0, totalPago: 0, totalAVencer: 0, totalVencido: 0, qtdTitulos: 0, qtdVencidos: 0, percentualLiquidado: 0 },
      error: errorMsg,
    };
  }
}

/**
 * Busca conta a pagar por ID
 */
export async function getContaPagarByIdAction(id: string): Promise<{ success: boolean; data?: ContaPagar; error?: string }> {
  try {
    const [conta] = await db
      .select()
      .from(contasPagar)
      .where(eq(contasPagar.id, id))
      .limit(1);

    if (!conta) {
      return { success: false, error: 'Título a pagar não encontrado.' };
    }

    return { success: true, data: conta };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar título a pagar.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Lista fornecedores ativos para select do formulário
 */
export async function getFornecedoresForContasAction(): Promise<{ success: boolean; data: FornecedorOption[]; error?: string }> {
  try {
    const data = await db
      .select({
        id: fornecedores.id,
        codigo: fornecedores.codigo,
        nomeRazaoSocial: fornecedores.nomeRazaoSocial,
        cpfCnpj: fornecedores.cpfCnpj,
      })
      .from(fornecedores)
      .where(eq(fornecedores.ativo, true))
      .orderBy(fornecedores.nomeRazaoSocial);

    return { success: true, data };
  } catch (err: unknown) {
    console.error('[getFornecedoresForContasAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar fornecedores.';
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
    console.error('[getFormasPagamentoForContasAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao consultar formas de pagamento.';
    return { success: false, data: [], error: errorMsg };
  }
}

// ── Mutations ────────────────────────────────────────────────────────────────

/**
 * Cria título(s) no contas a pagar (com suporte a parcelamento automático atômico)
 */
export async function createContaPagarAction(
  formData: ContaPagarFormData,
): Promise<{ success: boolean; data?: ContaPagar; count?: number; error?: string }> {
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
      const docBase = formData.documento?.trim() || `PAG-${Date.now().toString(36).toUpperCase()}`;

      // Data de emissão ou base para cálculo dos vencimentos
      const dataBase = formData.dataEmissao ? new Date(formData.dataEmissao + 'T12:00:00') : new Date();

      const createdList: ContaPagar[] = [];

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
            .insert(contasPagar)
            .values({
              documento: documentoParcela,
              parcela: numParcela,
              totalParcelas,
              fornecedorId: formData.fornecedorId || null,
              fornecedorNome: formData.fornecedorNome?.trim() || null,
              formaPagamentoId: formData.formaPagamentoId || null,
              formaPagamentoNome: formData.formaPagamentoNome?.trim() || null,
              dataEmissao: dataBase,
              dataVencimento: dataVencStr,
              valorOriginal: valParcela.toFixed(2),
              saldoDevedor: valParcela.toFixed(2),
              categoria: formData.categoria?.trim() || 'Fornecedor',
              centroCusto: formData.centroCusto?.trim() || 'Geral',
              codigoBarras: formData.codigoBarras?.trim() || null,
              chavePix: formData.chavePix?.trim() || null,
              observacoes: formData.observacoes?.trim()
                ? `${formData.observacoes.trim()} (Parcela ${numParcela}/${totalParcelas} - ${dias} dias)`
                : `Parcela ${numParcela}/${totalParcelas} (${dias} dias)`,
            })
            .returning();

          createdList.push(inserted);

          await tx.insert(auditLogs).values({
            tabela: 'contas_pagar',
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

    // Parcela única
    const dataVencStr = formData.dataVencimento;
    const dataBase = formData.dataEmissao ? new Date(formData.dataEmissao + 'T12:00:00') : new Date();
    const documento = formData.documento?.trim() || `PAG-${Date.now().toString(36).toUpperCase()}`;

    const [inserted] = await db
      .insert(contasPagar)
      .values({
        documento,
        parcela: formData.parcela || 1,
        totalParcelas: formData.totalParcelas || 1,
        fornecedorId: formData.fornecedorId || null,
        fornecedorNome: formData.fornecedorNome?.trim() || null,
        formaPagamentoId: formData.formaPagamentoId || null,
        formaPagamentoNome: formData.formaPagamentoNome?.trim() || null,
        dataEmissao: dataBase,
        dataVencimento: dataVencStr,
        valorOriginal: valorOriginal.toFixed(2),
        saldoDevedor: valorOriginal.toFixed(2),
        categoria: formData.categoria?.trim() || 'Fornecedor',
        centroCusto: formData.centroCusto?.trim() || 'Geral',
        codigoBarras: formData.codigoBarras?.trim() || null,
        chavePix: formData.chavePix?.trim() || null,
        observacoes: formData.observacoes?.trim() || null,
      })
      .returning();

    // Audit log
    await db.insert(auditLogs).values({
      tabela: 'contas_pagar',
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
    console.error('[createContaPagarAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao criar título a pagar.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Atualiza um título existente a pagar (apenas se status for ABERTO)
 */
export async function updateContaPagarAction(
  id: string,
  formData: ContaPagarFormData,
): Promise<{ success: boolean; error?: string }> {
  try {
    const actor = await getAuditActor();

    const [existing] = await db
      .select()
      .from(contasPagar)
      .where(eq(contasPagar.id, id))
      .limit(1);

    if (!existing) {
      return { success: false, error: 'Título a pagar não encontrado.' };
    }

    if (existing.status !== 'ABERTO') {
      return { success: false, error: 'Apenas títulos com status ABERTO podem ser editados.' };
    }

    const valorOriginal = parseFloat(normalizeNumeric(formData.valorOriginal));
    const valorPago = parseFloat(String(existing.valorPago || '0'));
    const saldoDevedor = valorOriginal - valorPago;
    const dataEmissaoBase = formData.dataEmissao ? new Date(formData.dataEmissao + 'T12:00:00') : existing.dataEmissao;

    await db
      .update(contasPagar)
      .set({
        documento: formData.documento?.trim() || existing.documento,
        fornecedorId: formData.fornecedorId !== undefined ? formData.fornecedorId : existing.fornecedorId,
        fornecedorNome: formData.fornecedorNome?.trim() || existing.fornecedorNome,
        formaPagamentoId: formData.formaPagamentoId !== undefined ? formData.formaPagamentoId : existing.formaPagamentoId,
        formaPagamentoNome: formData.formaPagamentoNome?.trim() || existing.formaPagamentoNome,
        dataEmissao: dataEmissaoBase,
        dataVencimento: formData.dataVencimento || existing.dataVencimento,
        valorOriginal: valorOriginal.toFixed(2),
        saldoDevedor: saldoDevedor.toFixed(2),
        categoria: formData.categoria?.trim() || existing.categoria,
        centroCusto: formData.centroCusto?.trim() || existing.centroCusto,
        codigoBarras: formData.codigoBarras?.trim() || null,
        chavePix: formData.chavePix?.trim() || null,
        observacoes: formData.observacoes?.trim() || null,
        updatedAt: new Date(),
      })
      .where(eq(contasPagar.id, id));

    // Audit log
    await db.insert(auditLogs).values({
      tabela: 'contas_pagar',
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
    console.error('[updateContaPagarAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao atualizar título a pagar.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Liquida (paga) um título a pagar. Suporta baixa parcial ou total com juros, multa e desconto.
 */
export async function liquidarContaPagarAction(
  id: string,
  dados: LiquidacaoPagarFormData,
): Promise<{ success: boolean; error?: string }> {
  try {
    const actor = await getAuditActor();

    const [conta] = await db
      .select()
      .from(contasPagar)
      .where(eq(contasPagar.id, id))
      .limit(1);

    if (!conta) {
      return { success: false, error: 'Título a pagar não encontrado.' };
    }

    if (conta.status === 'LIQUIDADO') {
      return { success: false, error: 'Este título já está totalmente quitado/liquidado.' };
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
      .update(contasPagar)
      .set({
        valorPago: totalPago.toFixed(2),
        valorJuros: (parseFloat(String(conta.valorJuros || '0')) + juros).toFixed(2),
        valorMulta: (parseFloat(String(conta.valorMulta || '0')) + multa).toFixed(2),
        valorDesconto: (parseFloat(String(conta.valorDesconto || '0')) + desconto).toFixed(2),
        saldoDevedor: Math.max(0, novoSaldo).toFixed(2),
        dataLiquidacao: new Date(dados.dataLiquidacao),
        status: novoStatus,
        observacoes: dados.observacoes?.trim()
          ? `${conta.observacoes ? conta.observacoes + '\n' : ''}[Pagamento] ${dados.observacoes.trim()}`
          : conta.observacoes,
        updatedAt: new Date(),
      })
      .where(eq(contasPagar.id, id));

    // Audit log
    await db.insert(auditLogs).values({
      tabela: 'contas_pagar',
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
    console.error('[liquidarContaPagarAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao liquidar título a pagar.';
    return { success: false, error: errorMsg };
  }
}

/**
 * Cancela um título a pagar
 */
export async function cancelarContaPagarAction(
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
      .from(contasPagar)
      .where(eq(contasPagar.id, id))
      .limit(1);

    if (!conta) {
      return { success: false, error: 'Título a pagar não encontrado.' };
    }

    if (conta.status === 'LIQUIDADO') {
      return { success: false, error: 'Título já quitado/liquidado não pode ser cancelado.' };
    }

    if (conta.status === 'CANCELADO') {
      return { success: false, error: 'Título já se encontra cancelado.' };
    }

    await db
      .update(contasPagar)
      .set({
        status: 'CANCELADO',
        dataCancelamento: new Date(),
        motivoCancelamento: motivo.trim(),
        updatedAt: new Date(),
      })
      .where(eq(contasPagar.id, id));

    // Audit log
    await db.insert(auditLogs).values({
      tabela: 'contas_pagar',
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
    console.error('[cancelarContaPagarAction] Erro:', err);
    const errorMsg = err instanceof Error ? err.message : 'Erro ao cancelar título a pagar.';
    return { success: false, error: errorMsg };
  }
}

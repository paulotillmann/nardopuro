import { MONTH_NAMES_SHORT } from '@/lib/constants/date';

export interface FinancialFlowRecord {
  status: string;
  valorOriginal: string | number | null;
  valorPago: string | number | null;
  saldoDevedor: string | number | null;
  dataVencimento: Date | string | null;
  dataLiquidacao: Date | string | null;
}

export interface MonthlyFlowPoint {
  period: string;
  monthIndex: number;
  inflow: number;
  outflow: number;
  inflowRealized: number;
  inflowPending: number;
  outflowRealized: number;
  outflowPending: number;
}

export interface MonthlyFinancialFlowSummary {
  points: MonthlyFlowPoint[];
  totalInflow: number;
  totalOutflow: number;
  netBalance: number;
  totalInflowRealized: number;
  totalInflowPending: number;
  totalOutflowRealized: number;
  totalOutflowPending: number;
  netRealizedBalance: number;
}

function toSafeNumber(value: string | number | null | undefined): number {
  if (value === null || value === undefined || value === '') return 0;
  const num = typeof value === 'number' ? value : parseFloat(String(value));
  return Number.isFinite(num) ? num : 0;
}

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Extrai ano e mês (0..11) de um Date ou string YYYY-MM-DD / ISO sem sofrer
 * deslocamento de fuso horário (ex: '2026-10-01' ou '2026-10-01T00:00:00.000Z'
 * permanecem em Outubro mesmo em UTC-3).
 */
export function extractYearMonthUTC(
  value: Date | string | null | undefined,
): { year: number; monthIndex: number } | null {
  if (!value) return null;

  const isoPart =
    value instanceof Date
      ? Number.isNaN(value.getTime())
        ? ''
        : value.toISOString().slice(0, 10)
      : String(value).trim().slice(0, 10);

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoPart);
  if (match) {
    const year = Number(match[1]);
    const monthIndex = Number(match[2]) - 1;
    if (monthIndex >= 0 && monthIndex <= 11) {
      return { year, monthIndex };
    }
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return {
    year: parsed.getUTCFullYear(),
    monthIndex: parsed.getUTCMonth(),
  };
}

function accumulateRecords(
  records: FinancialFlowRecord[],
  year: number,
  buckets: MonthlyFlowPoint[],
  side: 'inflow' | 'outflow',
): void {
  for (const record of records) {
    if (record.status === 'CANCELADO') continue;

    const valorOriginal = toSafeNumber(record.valorOriginal);
    const valorPago = toSafeNumber(record.valorPago);
    const saldoDevedor = toSafeNumber(record.saldoDevedor);

    let realizedAmount = 0;
    let pendingAmount = 0;

    if (record.status === 'LIQUIDADO') {
      realizedAmount = valorPago > 0 ? valorPago : valorOriginal;
    } else if (record.status === 'LIQUIDADO_PARCIAL') {
      realizedAmount = Math.max(0, valorPago);
      pendingAmount = Math.max(0, saldoDevedor);
    } else {
      pendingAmount = saldoDevedor > 0 ? saldoDevedor : valorOriginal;
    }

    if (realizedAmount > 0) {
      const realizedYm = extractYearMonthUTC(record.dataLiquidacao ?? record.dataVencimento);
      if (realizedYm && realizedYm.year === year) {
        const bucket = buckets[realizedYm.monthIndex];
        if (side === 'inflow') {
          bucket.inflowRealized += realizedAmount;
        } else {
          bucket.outflowRealized += realizedAmount;
        }
      }
    }

    if (pendingAmount > 0) {
      const pendingYm = extractYearMonthUTC(record.dataVencimento ?? record.dataLiquidacao);
      if (pendingYm && pendingYm.year === year) {
        const bucket = buckets[pendingYm.monthIndex];
        if (side === 'inflow') {
          bucket.inflowPending += pendingAmount;
        } else {
          bucket.outflowPending += pendingAmount;
        }
      }
    }
  }
}

/**
 * Agrupa Contas a Receber (entradas) e Contas a Pagar (saídas) nos 12 meses
 * do ano selecionado, separando valores realizados (liquidados) e em aberto.
 */
export function buildMonthlyFinancialFlow(
  receivables: FinancialFlowRecord[],
  payables: FinancialFlowRecord[],
  year: number,
): MonthlyFinancialFlowSummary {
  const yearSuffix = String(year).slice(-2);

  const buckets: MonthlyFlowPoint[] = MONTH_NAMES_SHORT.map((mName, monthIndex) => ({
    period: `${mName}/${yearSuffix}`,
    monthIndex,
    inflow: 0,
    outflow: 0,
    inflowRealized: 0,
    inflowPending: 0,
    outflowRealized: 0,
    outflowPending: 0,
  }));

  accumulateRecords(receivables, year, buckets, 'inflow');
  accumulateRecords(payables, year, buckets, 'outflow');

  let totalInflowRealized = 0;
  let totalInflowPending = 0;
  let totalOutflowRealized = 0;
  let totalOutflowPending = 0;

  const points: MonthlyFlowPoint[] = buckets.map((b) => {
    const inflowRealized = roundCurrency(b.inflowRealized);
    const inflowPending = roundCurrency(b.inflowPending);
    const outflowRealized = roundCurrency(b.outflowRealized);
    const outflowPending = roundCurrency(b.outflowPending);
    const inflow = roundCurrency(inflowRealized + inflowPending);
    const outflow = roundCurrency(outflowRealized + outflowPending);

    totalInflowRealized += inflowRealized;
    totalInflowPending += inflowPending;
    totalOutflowRealized += outflowRealized;
    totalOutflowPending += outflowPending;

    return {
      period: b.period,
      monthIndex: b.monthIndex,
      inflow,
      outflow,
      inflowRealized,
      inflowPending,
      outflowRealized,
      outflowPending,
    };
  });

  totalInflowRealized = roundCurrency(totalInflowRealized);
  totalInflowPending = roundCurrency(totalInflowPending);
  totalOutflowRealized = roundCurrency(totalOutflowRealized);
  totalOutflowPending = roundCurrency(totalOutflowPending);

  const totalInflow = roundCurrency(totalInflowRealized + totalInflowPending);
  const totalOutflow = roundCurrency(totalOutflowRealized + totalOutflowPending);
  const netBalance = roundCurrency(totalInflow - totalOutflow);
  const netRealizedBalance = roundCurrency(totalInflowRealized - totalOutflowRealized);

  return {
    points,
    totalInflow,
    totalOutflow,
    netBalance,
    totalInflowRealized,
    totalInflowPending,
    totalOutflowRealized,
    totalOutflowPending,
    netRealizedBalance,
  };
}

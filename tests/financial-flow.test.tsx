import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  buildMonthlyFinancialFlow,
  extractYearMonthUTC,
  type FinancialFlowRecord,
} from '@/lib/utils/financial-flow';
import { FinancialFlowChart } from '@/components/dashboard/financial-flow-chart';

describe('Fluxo Financeiro Mensal — agregação e exibição', () => {
  describe('extractYearMonthUTC', () => {
    it('mantém o mês correto para datas YYYY-MM-DD e ISO UTC à meia-noite sem recuar pelo fuso horário', () => {
      expect(extractYearMonthUTC('2026-01-01')).toEqual({ year: 2026, monthIndex: 0 });
      expect(extractYearMonthUTC('2026-10-01')).toEqual({ year: 2026, monthIndex: 9 });
      expect(extractYearMonthUTC(new Date('2026-10-01T00:00:00.000Z'))).toEqual({
        year: 2026,
        monthIndex: 9,
      });
      expect(extractYearMonthUTC(new Date('2026-12-10T00:00:00.000Z'))).toEqual({
        year: 2026,
        monthIndex: 11,
      });
    });

    it('retorna null para valores vazios ou inválidos', () => {
      expect(extractYearMonthUTC(null)).toBeNull();
      expect(extractYearMonthUTC(undefined)).toBeNull();
      expect(extractYearMonthUTC('invalid-date')).toBeNull();
    });
  });

  describe('buildMonthlyFinancialFlow', () => {
    it('exibe todos os 12 meses do ano (Jan a Dez), incluindo Set a Dez', () => {
      const receivables: FinancialFlowRecord[] = [
        {
          status: 'LIQUIDADO',
          valorOriginal: '1500.00',
          valorPago: '1500.00',
          saldoDevedor: '0.00',
          dataVencimento: '2026-09-15',
          dataLiquidacao: new Date('2026-09-20T00:00:00.000Z'),
        },
        {
          status: 'ABERTO',
          valorOriginal: '2200.50',
          valorPago: '0.00',
          saldoDevedor: '2200.50',
          dataVencimento: '2026-12-05',
          dataLiquidacao: null,
        },
        {
          // Baixa parcial: parte paga entra em Out (dataLiquidacao) e saldo aberto em Nov (dataVencimento)
          status: 'LIQUIDADO_PARCIAL',
          valorOriginal: '1000.00',
          valorPago: '400.00',
          saldoDevedor: '600.00',
          dataVencimento: '2026-11-10',
          dataLiquidacao: new Date('2026-10-01T00:00:00.000Z'),
        },
        {
          // Cancelado deve ser ignorado
          status: 'CANCELADO',
          valorOriginal: '9999.00',
          valorPago: '0.00',
          saldoDevedor: '9999.00',
          dataVencimento: '2026-10-10',
          dataLiquidacao: null,
        },
      ];

      const payables: FinancialFlowRecord[] = [
        {
          status: 'LIQUIDADO',
          valorOriginal: '800.00',
          valorPago: '800.00',
          saldoDevedor: '0.00',
          dataVencimento: '2026-10-05',
          dataLiquidacao: new Date('2026-10-05T00:00:00.000Z'),
        },
        {
          status: 'ABERTO',
          valorOriginal: '500.00',
          valorPago: '0.00',
          saldoDevedor: '500.00',
          dataVencimento: '2026-12-20',
          dataLiquidacao: null,
        },
      ];

      const summary = buildMonthlyFinancialFlow(receivables, payables, 2026);

      expect(summary.points).toHaveLength(12);
      expect(summary.points[0].period).toBe('Jan/26');
      expect(summary.points[8].period).toBe('Set/26');
      expect(summary.points[9].period).toBe('Out/26');
      expect(summary.points[10].period).toBe('Nov/26');
      expect(summary.points[11].period).toBe('Dez/26');

      expect(summary.points[8]).toMatchObject({
        inflow: 1500,
        inflowRealized: 1500,
        inflowPending: 0,
        outflow: 0,
      });

      expect(summary.points[9]).toMatchObject({
        inflow: 400,
        inflowRealized: 400,
        inflowPending: 0,
        outflow: 800,
        outflowRealized: 800,
        outflowPending: 0,
      });

      expect(summary.points[10]).toMatchObject({
        inflow: 600,
        inflowRealized: 0,
        inflowPending: 600,
        outflow: 0,
      });

      expect(summary.points[11]).toMatchObject({
        inflow: 2200.5,
        inflowRealized: 0,
        inflowPending: 2200.5,
        outflow: 500,
        outflowRealized: 0,
        outflowPending: 500,
      });

      expect(summary.totalInflow).toBe(4700.5);
      expect(summary.totalInflowRealized).toBe(1900);
      expect(summary.totalInflowPending).toBe(2800.5);
      expect(summary.totalOutflow).toBe(1300);
      expect(summary.totalOutflowRealized).toBe(800);
      expect(summary.totalOutflowPending).toBe(500);
      expect(summary.netBalance).toBe(3400.5);
      expect(summary.netRealizedBalance).toBe(1100);
    });
  });

  describe('FinancialFlowChart component', () => {
    it('renderiza todos os 12 meses e alterna entre Consolidado e Realizado', () => {
      const summary = buildMonthlyFinancialFlow(
        [
          {
            status: 'LIQUIDADO',
            valorOriginal: '11834.00',
            valorPago: '11834.00',
            saldoDevedor: '0.00',
            dataVencimento: '2026-09-10',
            dataLiquidacao: '2026-09-10',
          },
          {
            status: 'ABERTO',
            valorOriginal: '5212.75',
            valorPago: '0.00',
            saldoDevedor: '5212.75',
            dataVencimento: '2026-09-25',
            dataLiquidacao: null,
          },
        ],
        [
          {
            status: 'LIQUIDADO',
            valorOriginal: '3000.00',
            valorPago: '3000.00',
            saldoDevedor: '0.00',
            dataVencimento: '2026-10-05',
            dataLiquidacao: '2026-10-05',
          },
        ],
        2026,
      );

      render(
        <FinancialFlowChart
          flowData={summary.points}
          totalInflow={summary.totalInflow}
          totalOutflow={summary.totalOutflow}
          netBalance={summary.netBalance}
          year={2026}
        />,
      );

      expect(screen.getByText('Fluxo Financeiro Mensal')).toBeInTheDocument();
      expect(screen.getByText('Superavitário')).toBeInTheDocument();
      expect(screen.getByText('Jan/26')).toBeInTheDocument();
      expect(screen.getByText('Set/26')).toBeInTheDocument();
      expect(screen.getByText('Dez/26')).toBeInTheDocument();

      // Modo Consolidado padrão
      expect(screen.getByText('Total Entradas')).toBeInTheDocument();
      expect(screen.getByText('R$ 17.046,75')).toBeInTheDocument();

      // Alterna para Realizado
      fireEvent.click(screen.getByRole('tab', { name: /Realizado/i }));
      expect(screen.getByText('Total Recebido')).toBeInTheDocument();
      expect(screen.getByText('R$ 11.834,00')).toBeInTheDocument();
    });
  });
});

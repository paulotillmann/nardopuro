import { describe, it, expect } from 'vitest';
import { parseCondicaoPagamento } from '@/lib/utils/masks-and-validators';

describe('Regras de Faturamento e Lançamento de Contas a Receber', () => {
  describe('parseCondicaoPagamento', () => {
    it('deve interpretar corretamente condições com barras como 30/60/90', () => {
      const result = parseCondicaoPagamento('30/60/90');
      expect(result).toEqual([30, 60, 90]);
    });

    it('deve interpretar corretamente 15/30/45/60', () => {
      const result = parseCondicaoPagamento('15/30/45/60');
      expect(result).toEqual([15, 30, 45, 60]);
    });

    it('deve interpretar formato Nx como 3x ou 4x', () => {
      expect(parseCondicaoPagamento('3x')).toEqual([30, 60, 90]);
      expect(parseCondicaoPagamento('2x')).toEqual([30, 60]);
    });

    it('deve interpretar "à vista" ou "a vista" como 0 dias', () => {
      expect(parseCondicaoPagamento('à vista')).toEqual([0]);
      expect(parseCondicaoPagamento('A Vista')).toEqual([0]);
    });

    it('deve retornar null para valores vazios ou indefinidos', () => {
      expect(parseCondicaoPagamento(null)).toBeNull();
      expect(parseCondicaoPagamento('')).toBeNull();
      expect(parseCondicaoPagamento(undefined)).toBeNull();
    });
  });

  describe('Cálculo de Parcelamento e Centavos', () => {
    it('deve dividir o valor total igualmente e ajustar os centavos na última parcela', () => {
      const valorTotal = 100.00;
      const totalParcelas = 3;
      const valorParcela = valorTotal / totalParcelas;
      const valorUltimaParcela = valorTotal - (valorParcela * (totalParcelas - 1));

      const p1 = Number(valorParcela.toFixed(2));
      const p2 = Number(valorParcela.toFixed(2));
      const p3 = Number((valorTotal - (p1 + p2)).toFixed(2));

      expect(p1).toBe(33.33);
      expect(p2).toBe(33.33);
      expect(p3).toBe(33.34);
      expect(p1 + p2 + p3).toBe(100.00);
    });

    it('deve gerar 1 parcela única com valor total para pagamentos à vista', () => {
      const valorTotal = 250.75;
      const totalParcelas = 1;
      const valorParcela = valorTotal / totalParcelas;

      expect(valorParcela).toBe(250.75);
    });
  });
});

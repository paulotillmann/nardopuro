import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { formatCPF, formatCNPJ, formatCEP } from '@brazilian-utils/brazilian-utils';

export const brl = (value: number, includeCents = true) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: includeCents ? 2 : 0,
    maximumFractionDigits: includeCents ? 2 : 0,
  }).format(value);

export const dateBR = (date: Date | string) =>
  format(new Date(date), 'dd/MM/yyyy', { locale: ptBR });

export const dateTimeBR = (date: Date | string) =>
  format(new Date(date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });

export const cpf = (value: string) => formatCPF(value);
export const cnpj = (value: string) => formatCNPJ(value);
export const cep = (value: string) => formatCEP(value);

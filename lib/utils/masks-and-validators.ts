/**
 * Utilitários para validação e máscaras de documentos e formatos brasileiros (CPF, CNPJ, CEP, Telefone, Moeda)
 */

/** Remove todos os caracteres não numéricos */
export function onlyDigits(val: string | null | undefined): string {
  if (!val) return '';
  return val.replace(/\D/g, '');
}

/** Formata CPF: 000.000.000-00 */
export function maskCPF(value: string): string {
  const digits = onlyDigits(value).slice(0, 11);
  return digits
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/^(\d{3})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3-$4');
}

/** Formata CNPJ: 00.000.000/0000-00 */
export function maskCNPJ(value: string): string {
  const digits = onlyDigits(value).slice(0, 14);
  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/^(\d{2})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3/$4')
    .replace(/^(\d{2})\.(\d{3})\.(\d{3})\/(\d{4})(\d)/, '$1.$2.$3/$4-$5');
}

/** Formata CPF ou CNPJ conforme o tipo de pessoa ou tamanho */
export function maskCpfCnpj(value: string, tipo?: 'PF' | 'PJ'): string {
  const digits = onlyDigits(value);
  if (tipo === 'PF') return maskCPF(digits);
  if (tipo === 'PJ') return maskCNPJ(digits);
  return digits.length > 11 ? maskCNPJ(digits) : maskCPF(digits);
}

/** Validação estrita de algoritmo de CPF */
export function isValidCPF(cpf: string): boolean {
  const clean = onlyDigits(cpf);
  if (clean.length !== 11) return false;

  // Rejeita sequências repetidas (ex: 111.111.111-11)
  if (/^(\d)\1{10}$/.test(clean)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(clean.charAt(i), 10) * (10 - i);
  }
  let rev = 11 - (sum % 11);
  if (rev === 10 || rev === 11) rev = 0;
  if (rev !== parseInt(clean.charAt(9), 10)) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(clean.charAt(i), 10) * (11 - i);
  }
  rev = 11 - (sum % 11);
  if (rev === 10 || rev === 11) rev = 0;
  return rev === parseInt(clean.charAt(10), 10);
}

/** Validação estrita de algoritmo de CNPJ */
export function isValidCNPJ(cnpj: string): boolean {
  const clean = onlyDigits(cnpj);
  if (clean.length !== 14) return false;

  // Rejeita sequências repetidas
  if (/^(\d)\1{13}$/.test(clean)) return false;

  const weightsFirst = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const weightsSecond = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += parseInt(clean.charAt(i), 10) * weightsFirst[i];
  }
  let rest = sum % 11;
  const digit1 = rest < 2 ? 0 : 11 - rest;
  if (digit1 !== parseInt(clean.charAt(12), 10)) return false;

  sum = 0;
  for (let i = 0; i < 13; i++) {
    sum += parseInt(clean.charAt(i), 10) * weightsSecond[i];
  }
  rest = sum % 11;
  const digit2 = rest < 2 ? 0 : 11 - rest;
  return digit2 === parseInt(clean.charAt(13), 10);
}

/** Formata CEP: 00000-000 */
export function maskCEP(value: string): string {
  const digits = onlyDigits(value).slice(0, 8);
  return digits.replace(/^(\d{5})(\d)/, '$1-$2');
}

/** Formata Telefone ou Celular: (00) 0000-0000 ou (00) 00000-0000 */
export function maskPhone(value: string): string {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length <= 10) {
    return digits
      .replace(/^(\d{2})(\d)/, '($1) $2')
      .replace(/^(\(\d{2}\)\s\d{4})(\d)/, '$1-$2');
  }
  return digits
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/^(\(\d{2}\)\s\d{5})(\d)/, '$1-$2');
}

/** Formata valor monetário BRL: R$ 1.250,00 */
export function formatCurrencyBRL(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === '') return 'R$ 0,00';
  const num = typeof value === 'number' ? value : parseFloat(String(value).replace(',', '.'));
  if (isNaN(num)) return 'R$ 0,00';
  return num.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** Converte texto formatado de moeda (ex: R$ 1.250,50 ou 1250,50) para número float */
export function parseCurrencyInput(value: string | number | null | undefined): number {
  if (value === null || value === undefined || value === '') return 0;
  if (typeof value === 'number') return isNaN(value) ? 0 : value;
  const str = String(value).trim();
  if (!str) return 0;
  if (str.includes(',')) {
    const clean = str.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.');
    const num = parseFloat(clean);
    return isNaN(num) ? 0 : num;
  }
  const clean = str.replace(/[^\d.-]/g, '');
  const num = parseFloat(clean);
  return isNaN(num) ? 0 : num;
}

/**
 * Converte qualquer valor numérico ou string (mesmo em formato US/banco como '10000.00' ou '10000')
 * para o formato numérico brasileiro PT-BR (ex: '10.000,00' ou '1.234,5678')
 */
export function formatNumberPtBr(
  value: number | string | null | undefined,
  decimals: number = 2,
): string {
  if (value === null || value === undefined || value === '') return '';

  let num: number;
  if (typeof value === 'number') {
    num = value;
  } else {
    const str = String(value).trim();
    if (!str) return '';
    if (str.includes(',')) {
      // Já está em formato PT-BR com vírgula decimal
      num = parseFloat(str.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.'));
    } else {
      // Formato padrão decimal com ponto ou inteiro simples
      num = parseFloat(str.replace(/[^\d.-]/g, ''));
    }
  }

  if (isNaN(num)) return '';

  return num.toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Máscara para campos decimais / porcentagem em PT-BR (permite dígitos e até uma vírgula decimal até N casas)
 * Permite limpar completamente o campo (retorna '' se o valor for vazio).
 */
export function maskDecimal(value: string | null | undefined, maxDecimals: number = 4): string {
  if (value === null || value === undefined || value === '') return '';

  const str = String(value).trim();
  const isNegative = str.startsWith('-');

  // Converte pontos em vírgulas e remove caracteres inválidos
  const clean = str.replace(/\./g, ',').replace(/[^\d,]/g, '');
  if (!clean) return isNegative ? '-' : '';

  // Permite apenas uma vírgula
  const firstComma = clean.indexOf(',');
  let result = clean;
  if (firstComma !== -1) {
    const intPart = clean.slice(0, firstComma);
    const decPart = clean.slice(firstComma + 1).replace(/,/g, '').slice(0, maxDecimals);
    result = `${intPart},${decPart}`;
  }

  return isNegative ? `-${result}` : result;
}

/**
 * Máscara de input para moeda PT-BR (ao digitar dígitos, formata da direita para a esquerda: '1' → '0,01', '12' → '0,12', '123' → '1,23')
 * Permite limpar completamente o campo (retorna '' se o valor for zerado ou apagado).
 */
export function maskCurrency(value: string | null | undefined): string {
  if (!value) return '';

  // Remove tudo que não for dígito
  const digits = String(value).replace(/\D/g, '');
  if (!digits) return '';

  // Converte para número inteiro (em centavos)
  const cents = parseInt(digits, 10);
  if (isNaN(cents) || cents === 0) {
    // Se o usuário apagou até ficar só zero(s)
    return '';
  }

  // Formata com 2 casas decimais e separador de milhar
  const centsStr = String(cents).padStart(3, '0');
  const intPart = centsStr.slice(0, -2);
  const decPart = centsStr.slice(-2);

  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formattedInt},${decPart}`;
}

/**
 * Faz parse da condição de pagamento em formatos como "30/60/90", "15/45", "30 dias", "30", "0/30/60", "3x" e retorna array de dias.
 * Se não for um formato válido, retorna null.
 */
export function parseCondicaoPagamento(condicao: string | null | undefined): number[] | null {
  if (!condicao) return null;
  const str = condicao.trim();
  if (!str) return null;

  // Formato "3x", "4x", etc.
  const matchX = str.match(/^(\d+)\s*x$/i);
  if (matchX) {
    const qtd = parseInt(matchX[1], 10);
    if (qtd > 0 && qtd <= 60) {
      return Array.from({ length: qtd }, (_, i) => (i + 1) * 30);
    }
  }

  // Formato "à vista" ou "a vista"
  if (/^a\s*vista|à\s*vista$/i.test(str)) {
    return [0];
  }

  // Se tiver barras "30/60/90", "15/45", "0/30/60"
  if (str.includes('/')) {
    const parts = str
      .split('/')
      .map((p) => parseInt(p.replace(/[^\d]/g, ''), 10))
      .filter((n) => !isNaN(n) && n >= 0);
    return parts.length > 0 ? parts : null;
  }

  // Se tiver vírgulas "30, 60, 90"
  if (str.includes(',')) {
    const parts = str
      .split(',')
      .map((p) => parseInt(p.replace(/[^\d]/g, ''), 10))
      .filter((n) => !isNaN(n) && n >= 0);
    return parts.length > 0 ? parts : null;
  }

  // Se tiver hífens "30-60-90"
  if (str.includes('-') && !str.startsWith('-')) {
    const parts = str
      .split('-')
      .map((p) => parseInt(p.replace(/[^\d]/g, ''), 10))
      .filter((n) => !isNaN(n) && n >= 0);
    return parts.length > 0 ? parts : null;
  }

  // Formato "30 dias" ou apenas número "30"
  const digitsOnly = str.replace(/[^\d]/g, '');
  if (digitsOnly) {
    const num = parseInt(digitsOnly, 10);
    if (!isNaN(num) && num >= 0) {
      return [num];
    }
  }

  return null;
}



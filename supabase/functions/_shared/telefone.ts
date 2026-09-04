/**
 * Converte um telefone brasileiro em qualquer formato para os dígitos com DDI
 * que o Evolution espera: 55 + DDD + número.
 *
 * O 55 inicial só é removido quando o total tem 12 ou 13 dígitos — do contrário
 * um celular do DDD 55 (Rio Grande do Sul) seria mutilado.
 *
 * Retorna null quando o que sobra não é um celular brasileiro válido.
 */
export function normalizaTelefone(bruto: string | null): string | null {
  let d = (bruto ?? '').replace(/\D/g, '');
  if (!d) return null;

  if (d.length >= 12 && d.startsWith('55')) d = d.slice(2);

  // Fixo/celular antigo sem o nono dígito
  if (d.length === 10) d = d.slice(0, 2) + '9' + d.slice(2);

  if (d.length !== 11) return null;
  return `55${d}`;
}

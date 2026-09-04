// Formatação das mensagens de WhatsApp, no fuso de Brasília.

export const VAZIO = '—';
export const REGUA = '━━━━━━━━━━━━━━━━━━';

const FUSO = 'America/Sao_Paulo';

function partes(iso: string | null, opcoes: Intl.DateTimeFormatOptions) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;

  const lista = new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, ...opcoes }).formatToParts(d);
  return (tipo: string) => lista.find((x) => x.type === tipo)?.value ?? '';
}

/** Timestamp ISO → `dd/mm/aaaa às hh:mm` no fuso de Brasília. */
export function formataData(iso: string | null): string {
  const p = partes(iso, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  if (!p) return VAZIO;
  return `${p('day')}/${p('month')}/${p('year')} às ${p('hour')}:${p('minute')}`;
}

/** Timestamp ISO → `hh:mm` no fuso de Brasília. */
export function formataHora(iso: string | null): string {
  const p = partes(iso, { hour: '2-digit', minute: '2-digit' });
  if (!p) return VAZIO;
  return `${p('hour')}:${p('minute')}`;
}

/** Timestamp ISO → `sexta-feira, 05/09` no fuso de Brasília. */
export function formataDiaPorExtenso(iso: string | null): string {
  const p = partes(iso, { weekday: 'long', day: '2-digit', month: '2-digit' });
  if (!p) return VAZIO;
  return `${p('weekday')}, ${p('day')}/${p('month')}`;
}

/** Texto vazio ou só com espaços vira o travessão, para não deixar buraco. */
export function texto(valor: string | null): string {
  const v = (valor ?? '').trim();
  return v.length > 0 ? v : VAZIO;
}

/** Enum sem tradução cadastrada vira `PRIMEIRA_LETRA maiúscula` legível. */
export function rotulaEnum(mapa: Record<string, string>, valor: string | null): string {
  if (!valor) return VAZIO;
  return mapa[valor] ?? valor.replaceAll('_', ' ');
}

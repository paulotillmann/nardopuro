// Cliente mínimo do Evolution API compartilhado pelas Edge Functions que
// mandam WhatsApp. A instância padrão é `ti informatica` — é a única do
// projeto, e trocá-la por engano manda a mensagem por um número que o
// destinatário não reconhece.

export const EVOLUTION_API_URL = (Deno.env.get('EVOLUTION_API_URL') ?? '').replace(/\/+$/, '');
export const EVOLUTION_APIKEY = Deno.env.get('EVOLUTION_APIKEY') ?? '';
export const EVOLUTION_INSTANCE = Deno.env.get('EVOLUTION_INSTANCE') ?? 'ti informatica';

/** true quando dá para chamar a API; usado para falhar cedo com erro claro. */
export function evolutionConfigurado(): boolean {
  return Boolean(EVOLUTION_API_URL && EVOLUTION_APIKEY);
}

/**
 * Envia uma mensagem de texto e devolve o id da mensagem no provedor, quando o
 * Evolution informa um. Lança em qualquer resposta que não seja 2xx.
 */
export async function enviaWhatsapp(numero: string, texto: string): Promise<string | null> {
  const url = `${EVOLUTION_API_URL}/message/sendText/${encodeURIComponent(EVOLUTION_INSTANCE)}`;

  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: EVOLUTION_APIKEY,
    },
    body: JSON.stringify({ number: numero, text: texto, delay: 1200 }),
  });

  const corpo = await resp.text();
  if (!resp.ok) {
    throw new Error(`Evolution respondeu ${resp.status}: ${corpo.slice(0, 400)}`);
  }

  try {
    return JSON.parse(corpo)?.key?.id ?? null;
  } catch {
    // resposta sem JSON utilizável; segue sem o id
    return null;
  }
}

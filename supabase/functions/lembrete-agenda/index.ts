// Edge Function: lembrete-agenda
//
// Acionada pelo job `lembrete-agenda` do pg_cron, de minuto em minuto, através
// da função `public.fn_lembrete_agenda_tick()` e do pg_net. Procura eventos da
// agenda que começam nos próximos 30 minutos e ainda não foram avisados, manda
// um WhatsApp para o dono de cada um e registra o resultado.
//
// Autenticação: header `x-webhook-secret`, cujo valor vive no Vault do Postgres
// (segredo `edge_lembrete_agenda_secret`) e no secret LEMBRETE_AGENDA_SECRET do
// projeto. O nome é próprio de propósito: secrets de Edge Function no Supabase
// são por projeto, então reaproveitar WEBHOOK_SECRET faria esta função e a
// notifica-nova-os compartilharem o mesmo segredo.

import { createClient } from 'jsr:@supabase/supabase-js@2';
import { normalizaTelefone } from '../_shared/telefone.ts';
import { enviaWhatsapp, evolutionConfigurado } from '../_shared/evolution.ts';
import {
  REGUA,
  formataDiaPorExtenso,
  formataHora,
  rotulaEnum,
  texto,
} from '../_shared/formato.ts';

const WEBHOOK_SECRET = Deno.env.get('LEMBRETE_AGENDA_SECRET') ?? '';

/** Quantos minutos antes do início o aviso sai. Decisão de produto, fixa. */
const ANTECEDENCIA_MIN = 30;

interface Evento {
  id: string;
  titulo: string;
  detalhes: string | null;
  tipo: string;
  local: string | null;
  pessoa: string | null;
  data_inicio: string;
  data_fim: string;
  usuario_id: string;
}

interface Usuario {
  id: string;
  name: string;
  whatsapp: string | null;
}

const TIPO: Record<string, string> = {
  COMPROMISSO: '📅 Compromisso',
  REUNIAO: '👥 Reunião',
  ANOTACAO: '📝 Anotação',
  TAREFA: '✅ Tarefa',
};

function montaMensagem(ev: Evento, minutosRestantes: number): string {
  const l: string[] = [];

  l.push(`⏰ *LEMBRETE — em ${minutosRestantes} min*`);
  l.push(REGUA);
  l.push(`📌 *${texto(ev.titulo)}*`);
  l.push(`${rotulaEnum(TIPO, ev.tipo)}`);
  l.push('');
  l.push(`🗓️ ${formataDiaPorExtenso(ev.data_inicio)}`);
  l.push(`🕐 ${formataHora(ev.data_inicio)} às ${formataHora(ev.data_fim)}`);

  if (ev.local?.trim()) l.push(`📍 ${ev.local.trim()}`);
  if (ev.pessoa?.trim()) l.push(`🙋 ${ev.pessoa.trim()}`);

  if (ev.detalhes?.trim()) {
    l.push('');
    l.push('📝 *DETALHES*');
    l.push(ev.detalhes.trim());
  }

  l.push('');
  l.push(REGUA);
  l.push('🤖 _TIinformatica — lembrete automático da agenda_');

  return l.join('\n');
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  if (!WEBHOOK_SECRET || req.headers.get('x-webhook-secret') !== WEBHOOK_SECRET) {
    return new Response('Unauthorized', { status: 401 });
  }

  if (!evolutionConfigurado()) {
    console.error('EVOLUTION_API_URL ou EVOLUTION_APIKEY nao configurados');
    return new Response(
      JSON.stringify({ error: 'Evolution nao configurado nesta funcao' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const agora = new Date();
  const limite = new Date(agora.getTime() + ANTECEDENCIA_MIN * 60_000);

  // Janela aberta em vez de faixa estreita de 29 a 31 minutos: um evento criado
  // dez minutos antes da própria hora ainda recebe aviso na hora seguinte do
  // cron, em vez de cair no vão entre duas execuções.
  const { data: eventos, error: erroBusca } = await supabase
    .from('agenda_eventos')
    .select('id, titulo, detalhes, tipo, local, pessoa, data_inicio, data_fim, usuario_id')
    .eq('ativo', true)
    .is('lembrete_enviado_em', null)
    .gt('data_inicio', agora.toISOString())
    .lte('data_inicio', limite.toISOString())
    .order('data_inicio', { ascending: true });

  if (erroBusca) {
    console.error('Falha ao buscar eventos:', erroBusca.message);
    return new Response(
      JSON.stringify({ error: erroBusca.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }

  const lista = (eventos ?? []) as Evento[];
  if (lista.length === 0) {
    return new Response(
      JSON.stringify({ eventos: 0, enviados: 0 }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  }

  // Uma consulta só para todos os donos envolvidos, em vez de uma por evento.
  const idsDonos = [...new Set(lista.map((ev) => ev.usuario_id))];
  const { data: usuarios, error: erroUsuarios } = await supabase
    .from('users')
    .select('id, name, whatsapp')
    .in('id', idsDonos);

  if (erroUsuarios) {
    console.error('Falha ao buscar usuarios:', erroUsuarios.message);
    return new Response(
      JSON.stringify({ error: erroUsuarios.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }

  const porId = new Map<string, Usuario>(
    ((usuarios ?? []) as Usuario[]).map((u) => [u.id, u]),
  );

  const registros: Record<string, unknown>[] = [];
  const avisados: string[] = [];
  let enviados = 0;

  for (const ev of lista) {
    const dono = porId.get(ev.usuario_id);
    const base = {
      evento_id: ev.id,
      evento_titulo: ev.titulo,
      evento_inicio: ev.data_inicio,
      usuario_id: ev.usuario_id,
      usuario_nome: dono?.name ?? null,
      telefone: dono?.whatsapp ?? null,
    };

    const numero = normalizaTelefone(dono?.whatsapp ?? null);
    if (!numero) {
      registros.push({
        ...base,
        status: 'SEM_TELEFONE',
        erro: dono
          ? (dono.whatsapp ? 'Numero em formato invalido' : 'Usuario sem WhatsApp cadastrado')
          : 'Dono do evento nao encontrado',
      });
      // Sem telefone não melhora sozinho: marca como avisado para não tentar de
      // novo a cada minuto até a hora do evento.
      avisados.push(ev.id);
      continue;
    }

    const minutosRestantes = Math.max(
      1,
      Math.round((new Date(ev.data_inicio).getTime() - agora.getTime()) / 60_000),
    );

    try {
      const providerId = await enviaWhatsapp(numero, montaMensagem(ev, minutosRestantes));
      registros.push({ ...base, status: 'ENVIADO', provider_id: providerId });
      avisados.push(ev.id);
      enviados++;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`Falha ao enviar lembrete do evento ${ev.id}:`, msg);
      registros.push({ ...base, status: 'ERRO', erro: msg.slice(0, 1000) });
      // Erro fica sem carimbo de propósito: a próxima execução tenta de novo.
      // A repetição é limitada sozinha — quando data_inicio passa, o evento sai
      // da janela da consulta.
    }
  }

  if (avisados.length > 0) {
    const { error: erroCarimbo } = await supabase
      .from('agenda_eventos')
      .update({ lembrete_enviado_em: agora.toISOString() })
      .in('id', avisados);
    if (erroCarimbo) console.error('Falha ao carimbar lembrete_enviado_em:', erroCarimbo.message);
  }

  if (registros.length > 0) {
    const { error: erroLog } = await supabase.from('agenda_notificacoes').insert(registros);
    if (erroLog) console.error('Falha ao gravar agenda_notificacoes:', erroLog.message);
  }

  return new Response(
    JSON.stringify({ eventos: lista.length, enviados, avisados: avisados.length }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  );
});

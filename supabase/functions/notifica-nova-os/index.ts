// Edge Function: notifica-nova-os
//
// Disparada pelo trigger `trg_nova_os_notifica` em `ordens_servico`, através do
// pg_net. Busca todos os usuários com `recebe_whatsapp_os = true`, envia o aviso
// pelo Evolution API e registra cada tentativa em `os_notificacoes`.
//
// Autenticação: header `x-webhook-secret`, cujo valor vive no Vault do Postgres
// (segredo `edge_notifica_nova_os_secret`) e nos secrets desta função.

import { createClient } from 'jsr:@supabase/supabase-js@2';

// A trigger envia `to_jsonb(NEW)` inteiro, então o payload espelha a linha de
// `ordens_servico` — qualquer coluna nova aparece aqui sem alterar o SQL.
interface OsPayload {
  os_id: string;
  id?: string;
  numero: number | null;
  titulo: string | null;
  descricao: string | null;
  tipo_servico: string | null;
  status: string | null;
  prioridade: string | null;
  cliente_id: string | null;
  cliente_nome: string | null;
  tecnico_id: string | null;
  tecnico_nome: string | null;
  contato_nome: string | null;
  contato_telefone: string | null;
  data_abertura: string | null;
  data_inicio_atendimento: string | null;
  data_conclusao: string | null;
  data_fechamento: string | null;
  data_cancelamento: string | null;
  solucao_aplicada: string | null;
  observacoes_internas: string | null;
  motivo_cancelamento: string | null;
  ativo: boolean | null;
  created_at: string | null;
  updated_at: string | null;
}

interface Destinatario {
  id: string;
  name: string;
  whatsapp: string | null;
}

const WEBHOOK_SECRET = Deno.env.get('WEBHOOK_SECRET') ?? '';
const EVOLUTION_API_URL = (Deno.env.get('EVOLUTION_API_URL') ?? '').replace(/\/+$/, '');
const EVOLUTION_APIKEY = Deno.env.get('EVOLUTION_APIKEY') ?? '';
const EVOLUTION_INSTANCE = Deno.env.get('EVOLUTION_INSTANCE') ?? 'ti informatica';

/**
 * Converte um telefone brasileiro em qualquer formato para os dígitos com DDI
 * que o Evolution espera: 55 + DDD + número.
 *
 * O 55 inicial só é removido quando o total tem 12 ou 13 dígitos — do contrário
 * um celular do DDD 55 (Rio Grande do Sul) seria mutilado.
 */
function normalizaTelefone(bruto: string | null): string | null {
  let d = (bruto ?? '').replace(/\D/g, '');
  if (!d) return null;

  if (d.length >= 12 && d.startsWith('55')) d = d.slice(2);

  // Fixo/celular antigo sem o nono dígito
  if (d.length === 10) d = d.slice(0, 2) + '9' + d.slice(2);

  if (d.length !== 11) return null;
  return `55${d}`;
}

// ── Formatação da mensagem ───────────────────────────────────────────────────

const VAZIO = '—';
const REGUA = '━━━━━━━━━━━━━━━━━━';

const TIPO_SERVICO: Record<string, string> = {
  SUPORTE_TECNICO: '🖥️ Suporte Técnico',
  MANUTENCAO_PREVENTIVA: '🧹 Manutenção Preventiva',
  INSTALACAO_REDE: '🌐 Instalação de Rede',
  MONTAGEM_UPGRADE: '🔩 Montagem / Upgrade',
  DESENVOLVIMENTO: '💻 Desenvolvimento',
  CABEAMENTO: '🔌 Cabeamento',
  CONSULTORIA: '🎓 Consultoria',
  ORCAMENTO: '🧮 Orçamento',
  VENDA_EQUIPAMENTO: '🛒 Venda de Equipamento',
  LOCACAO: '📦 Locação',
  FINANCEIRO_BOLETO: '🧾 2ª Via de Boleto',
  FINANCEIRO_NOTA_FISCAL: '📄 Nota Fiscal',
  FINANCEIRO_PAGAMENTO: '💰 Pagamento / Financeiro',
};

const STATUS: Record<string, string> = {
  ABERTO: '🆕 Aberto',
  EM_ANDAMENTO: '⚙️ Em Andamento',
  AGUARDANDO_CLIENTE: '⏳ Aguardando Cliente',
  CONCLUIDO: '✅ Concluído',
  FECHADO: '🔒 Fechado',
  CANCELADO: '❌ Cancelado',
};

const PRIORIDADE: Record<string, string> = {
  BAIXA: '🟢 Baixa',
  MEDIA: '🟡 Média',
  ALTA: '🟠 Alta',
  URGENTE: '🔴 Urgente',
};

/** Enum sem tradução cadastrada vira `PRIMEIRA_LETRA maiúscula` legível. */
function rotulaEnum(mapa: Record<string, string>, valor: string | null): string {
  if (!valor) return VAZIO;
  return mapa[valor] ?? valor.replaceAll('_', ' ');
}

/** Timestamp ISO → `dd/mm/aaaa às hh:mm` no fuso de Brasília. */
function formataData(iso: string | null): string {
  if (!iso) return VAZIO;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return VAZIO;

  const partes = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(d);

  const p = (t: string) => partes.find((x) => x.type === t)?.value ?? '';
  return `${p('day')}/${p('month')}/${p('year')} às ${p('hour')}:${p('minute')}`;
}

function texto(valor: string | null): string {
  const v = (valor ?? '').trim();
  return v.length > 0 ? v : VAZIO;
}

function montaMensagem(os: OsPayload): string {
  const l: string[] = [];

  l.push('🔔 *NOVA ORDEM DE SERVIÇO*');
  l.push(REGUA);

  // Identificação
  l.push(`🔢 *OS Nº:* ${os.numero ?? VAZIO}`);
  l.push(`📌 *Título:* ${texto(os.titulo)}`);
  l.push(`🛠️ *Tipo de Serviço:* ${rotulaEnum(TIPO_SERVICO, os.tipo_servico)}`);
  l.push(`🚦 *Status:* ${rotulaEnum(STATUS, os.status)}`);
  l.push(`❗ *Prioridade:* ${rotulaEnum(PRIORIDADE, os.prioridade)}`);
  l.push('');

  l.push(`📅 *Abertura:* ${formataData(os.data_abertura)}`);
  l.push('');

  // Cliente e contato
  l.push('👥 *CLIENTE E CONTATO*');
  l.push(`🏢 *Cliente:* ${texto(os.cliente_nome)}`);
  l.push(`🙋 *Contato:* ${texto(os.contato_nome)}`);
  l.push(`📞 *Telefone:* ${texto(os.contato_telefone)}`);
  l.push('');

  // Textos longos
  l.push('📝 *DESCRIÇÃO*');
  l.push(texto(os.descricao));
  l.push('');

  l.push('🗒️ *OBSERVAÇÕES INTERNAS*');
  l.push(texto(os.observacoes_internas));
  l.push('');

  l.push(REGUA);
  l.push(`🕒 _Registrada em ${formataData(os.created_at)}_`);
  l.push('🤖 _TIinformatica — aviso automático_');

  return l.join('\n');
}

async function enviaWhatsapp(numero: string, texto: string) {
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

  let providerId: string | null = null;
  try {
    providerId = JSON.parse(corpo)?.key?.id ?? null;
  } catch {
    // resposta sem JSON utilizável; segue sem o id
  }
  return providerId;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  if (!WEBHOOK_SECRET || req.headers.get('x-webhook-secret') !== WEBHOOK_SECRET) {
    return new Response('Unauthorized', { status: 401 });
  }

  if (!EVOLUTION_API_URL || !EVOLUTION_APIKEY) {
    console.error('EVOLUTION_API_URL ou EVOLUTION_APIKEY nao configurados');
    return new Response(
      JSON.stringify({ error: 'Evolution nao configurado nesta funcao' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }

  let os: OsPayload;
  try {
    os = await req.json();
  } catch {
    return new Response('Body invalido', { status: 400 });
  }

  if (!os?.os_id) {
    return new Response('os_id ausente', { status: 400 });
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const { data: destinatarios, error: erroBusca } = await supabase
    .from('users')
    .select('id, name, whatsapp')
    .eq('recebe_whatsapp_os', true);

  if (erroBusca) {
    console.error('Falha ao buscar destinatarios:', erroBusca.message);
    return new Response(
      JSON.stringify({ error: erroBusca.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }

  const texto = montaMensagem(os);
  const registros: Record<string, unknown>[] = [];
  let enviados = 0;

  for (const u of (destinatarios ?? []) as Destinatario[]) {
    const base = {
      os_id: os.os_id,
      os_numero: os.numero,
      user_id: u.id,
      user_nome: u.name,
      telefone: u.whatsapp,
    };

    const numero = normalizaTelefone(u.whatsapp);
    if (!numero) {
      registros.push({
        ...base,
        status: 'SEM_TELEFONE',
        erro: u.whatsapp ? 'Numero em formato invalido' : 'Usuario sem WhatsApp cadastrado',
      });
      continue;
    }

    try {
      const providerId = await enviaWhatsapp(numero, texto);
      registros.push({ ...base, status: 'ENVIADO', provider_id: providerId });
      enviados++;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`Falha ao enviar para ${u.name}:`, msg);
      registros.push({ ...base, status: 'ERRO', erro: msg.slice(0, 1000) });
    }
  }

  if (registros.length > 0) {
    const { error: erroLog } = await supabase.from('os_notificacoes').insert(registros);
    if (erroLog) console.error('Falha ao gravar os_notificacoes:', erroLog.message);
  }

  return new Response(
    JSON.stringify({
      os_id: os.os_id,
      numero: os.numero,
      destinatarios: registros.length,
      enviados,
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  );
});

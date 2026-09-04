-- Lembrete de 30 minutos dos eventos da agenda.
--
-- Parte gerada pelo drizzle-kit: a tabela de log e a coluna de idempotencia.
-- Parte manual (a partir do separador la embaixo): extensao pg_cron, indice
-- parcial, CHECK, RLS, a funcao que chama a Edge Function e o agendamento de
-- minuto em minuto.
--
-- PRE-REQUISITO POR AMBIENTE (nao versionavel aqui, contem segredo):
--   select vault.create_secret('https://<ref>.supabase.co/functions/v1/lembrete-agenda',
--          'edge_lembrete_agenda_url',
--          'URL da Edge Function que envia o lembrete da agenda no WhatsApp');
--   select vault.create_secret('<64 hex aleatorios>',
--          'edge_lembrete_agenda_secret',
--          'Header x-webhook-secret exigido pela Edge Function lembrete-agenda');
-- O mesmo valor do segundo segredo vai no secret LEMBRETE_AGENDA_SECRET do
-- projeto (nome proprio, e nao WEBHOOK_SECRET: secrets de Edge Function no
-- Supabase sao por projeto, entao reaproveitar o nome faria esta funcao e a
-- notifica-nova-os dividirem o mesmo segredo). Sem os dois, a funcao abaixo
-- apenas registra um WARNING e o cron segue rodando sem efeito.

CREATE TABLE IF NOT EXISTS "agenda_notificacoes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"evento_id" uuid NOT NULL,
	"evento_titulo" text,
	"evento_inicio" timestamp with time zone,
	"usuario_id" text,
	"usuario_nome" text,
	"telefone" text,
	"status" text NOT NULL,
	"erro" text,
	"provider_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "agenda_eventos" ADD COLUMN IF NOT EXISTS "lembrete_enviado_em" timestamp with time zone;
--> statement-breakpoint
DO $$ BEGIN
	ALTER TABLE "agenda_notificacoes" ADD CONSTRAINT "agenda_notificacoes_evento_id_agenda_eventos_id_fk" FOREIGN KEY ("evento_id") REFERENCES "public"."agenda_eventos"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
	WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
DO $$ BEGIN
	ALTER TABLE "agenda_notificacoes" ADD CONSTRAINT "agenda_notificacoes_usuario_id_users_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
	WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint

-- ─── A partir daqui e SQL escrito a mao ─────────────────────────────────────

ALTER TABLE "agenda_notificacoes" DROP CONSTRAINT IF EXISTS "agenda_notificacoes_status_check";
--> statement-breakpoint
ALTER TABLE "agenda_notificacoes" ADD CONSTRAINT "agenda_notificacoes_status_check"
  CHECK ("status" IN ('ENVIADO', 'ERRO', 'SEM_TELEFONE'));
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_agenda_notificacoes_evento_id"
  ON "agenda_notificacoes" ("evento_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_agenda_notificacoes_created_at"
  ON "agenda_notificacoes" ("created_at" DESC);
--> statement-breakpoint
ALTER TABLE "agenda_notificacoes" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
DROP POLICY IF EXISTS "service_role_all" ON "agenda_notificacoes";
--> statement-breakpoint
CREATE POLICY "service_role_all" ON "agenda_notificacoes"
  FOR ALL
  USING (current_setting('role') = 'service_role')
  WITH CHECK (current_setting('role') = 'service_role');
--> statement-breakpoint

-- Indice parcial: a consulta do lembrete roda a cada minuto e so olha eventos
-- ativos ainda nao avisados. Sem o WHERE, o indice cresceria com o historico
-- inteiro da agenda para servir uma janela de 30 minutos.
CREATE INDEX IF NOT EXISTS "idx_agenda_eventos_lembrete_pendente"
  ON "agenda_eventos" ("data_inicio")
  WHERE "lembrete_enviado_em" IS NULL AND "ativo" = true;
--> statement-breakpoint

CREATE EXTENSION IF NOT EXISTS pg_cron;
--> statement-breakpoint

-- A chamada fica numa funcao em vez de inline no cron.schedule por dois
-- motivos: o corpo do job vira uma linha so, e a ausencia de segredo vira
-- WARNING em vez de um job que falha a cada minuto.
CREATE OR REPLACE FUNCTION public.fn_lembrete_agenda_tick()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, net, vault
AS $fn$
DECLARE
  v_url    text;
  v_secret text;
BEGIN
  SELECT decrypted_secret INTO v_url
    FROM vault.decrypted_secrets
   WHERE name = 'edge_lembrete_agenda_url';

  SELECT decrypted_secret INTO v_secret
    FROM vault.decrypted_secrets
   WHERE name = 'edge_lembrete_agenda_secret';

  IF v_url IS NULL OR v_secret IS NULL THEN
    RAISE WARNING 'fn_lembrete_agenda_tick: segredos ausentes no Vault; lembretes nao enviados';
    RETURN;
  END IF;

  -- A funcao nao recebe payload: ela mesma consulta os eventos vencendo. O
  -- corpo carrega so o instante da chamada, util para rastrear no log.
  PERFORM net.http_post(
    url := v_url,
    headers := jsonb_build_object(
      'Content-Type',      'application/json',
      'x-webhook-secret',  v_secret
    ),
    body := jsonb_build_object('disparado_em', now()),
    timeout_milliseconds := 10000
  );
END;
$fn$;
--> statement-breakpoint

-- cron.schedule e idempotente por nome: reagendar substitui o job existente.
SELECT cron.schedule(
  'lembrete-agenda',
  '* * * * *',
  $$ SELECT public.fn_lembrete_agenda_tick(); $$
);

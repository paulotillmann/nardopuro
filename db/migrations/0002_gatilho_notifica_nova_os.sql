-- Objetos do banco que o schema do Drizzle nao expressa: extensao, indices,
-- CHECK, RLS e o par funcao + trigger que dispara a Edge Function
-- `notifica-nova-os` a cada OS aberta.
--
-- PRE-REQUISITO POR AMBIENTE (nao versionavel aqui, contem segredo):
--   select vault.create_secret('https://<ref>.supabase.co/functions/v1/notifica-nova-os',
--          'edge_notifica_nova_os_url',
--          'URL da Edge Function que envia o aviso de nova OS no WhatsApp');
--   select vault.create_secret('<64 hex aleatorios>',
--          'edge_notifica_nova_os_secret',
--          'Header x-webhook-secret exigido pela Edge Function notifica-nova-os');
-- O mesmo valor do segundo segredo vai no secret WEBHOOK_SECRET da Edge
-- Function. Sem os dois, a funcao abaixo apenas registra um WARNING e a OS
-- e criada normalmente.

CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;
--> statement-breakpoint
ALTER TABLE "os_notificacoes" DROP CONSTRAINT IF EXISTS "os_notificacoes_status_check";
--> statement-breakpoint
ALTER TABLE "os_notificacoes" ADD CONSTRAINT "os_notificacoes_status_check"
  CHECK ("status" IN ('ENVIADO', 'ERRO', 'SEM_TELEFONE'));
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_os_notificacoes_os_id"
  ON "os_notificacoes" ("os_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_os_notificacoes_created_at"
  ON "os_notificacoes" ("created_at" DESC);
--> statement-breakpoint
ALTER TABLE "os_notificacoes" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
DROP POLICY IF EXISTS "service_role_all" ON "os_notificacoes";
--> statement-breakpoint
CREATE POLICY "service_role_all" ON "os_notificacoes"
  FOR ALL
  USING (current_setting('role') = 'service_role')
  WITH CHECK (current_setting('role') = 'service_role');
--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.fn_notifica_nova_os()
RETURNS trigger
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
   WHERE name = 'edge_notifica_nova_os_url';

  SELECT decrypted_secret INTO v_secret
    FROM vault.decrypted_secrets
   WHERE name = 'edge_notifica_nova_os_secret';

  IF v_url IS NULL OR v_secret IS NULL THEN
    RAISE WARNING 'fn_notifica_nova_os: segredos ausentes no Vault; OS % nao notificada', NEW.numero;
    RETURN NEW;
  END IF;

  -- Envia a linha inteira: assim qualquer coluna nova em ordens_servico chega
  -- na Edge Function sem precisar mexer neste SQL. os_id fica duplicado de
  -- proposito, e o campo que a funcao usa para gravar em os_notificacoes.
  PERFORM net.http_post(
    url := v_url,
    headers := jsonb_build_object(
      'Content-Type',      'application/json',
      'x-webhook-secret',  v_secret
    ),
    body := to_jsonb(NEW) || jsonb_build_object('os_id', NEW.id),
    timeout_milliseconds := 5000
  );

  RETURN NEW;
END;
$fn$;
--> statement-breakpoint
DROP TRIGGER IF EXISTS "trg_nova_os_notifica" ON "ordens_servico";
--> statement-breakpoint
CREATE TRIGGER "trg_nova_os_notifica"
AFTER INSERT ON "ordens_servico"
FOR EACH ROW
WHEN (NEW."ativo" = true)
EXECUTE FUNCTION public.fn_notifica_nova_os();

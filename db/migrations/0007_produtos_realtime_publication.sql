-- Habilita REPLICA IDENTITY FULL e adiciona tabelas do catalogo e movimentacoes na publicacao supabase_realtime
ALTER TABLE "produtos" REPLICA IDENTITY FULL;
--> statement-breakpoint
ALTER TABLE "categorias_produto" REPLICA IDENTITY FULL;
--> statement-breakpoint
ALTER TABLE "fornecedores" REPLICA IDENTITY FULL;
--> statement-breakpoint
ALTER TABLE "movimentacoes_estoque" REPLICA IDENTITY FULL;
--> statement-breakpoint
DO $$
BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE "produtos";
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE "categorias_produto";
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE "fornecedores";
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE "movimentacoes_estoque";
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;
END $$;

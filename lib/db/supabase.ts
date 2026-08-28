import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY devem estar definidos no .env',
  );
}

/**
 * Client Supabase para uso client-side.
 * Utiliza a anon/publishable key — respeita RLS policies.
 * Para acesso administrativo (server-side), use `supabaseAdmin`.
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

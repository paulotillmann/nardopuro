import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';

/**
 * Client Supabase para uso client-side.
 * Utiliza a anon/publishable key — respeita RLS policies.
 * Para acesso administrativo (server-side), use `supabaseAdmin`.
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);


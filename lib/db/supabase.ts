import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  'https://ylisckglhigwbswmomvl.supabase.co';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlsaXNja2dsaGlnd2Jzd21vbXZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkwODIxODksImV4cCI6MjEwNDY1ODE4OX0.6w9Rd_yoDi47r29Uh_aQzJ7HNSAs8Uz2aQAH-lmi_Vs';

/**
 * Client Supabase para uso client-side.
 * Utiliza a anon/publishable key — respeita RLS policies.
 * Para acesso administrativo (server-side), use `supabaseAdmin`.
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);


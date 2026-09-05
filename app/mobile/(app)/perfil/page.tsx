'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useSession, signOut } from '@/lib/auth/client';
import { useTheme } from '@/components/providers/theme-provider';
import { MobileHeader } from '@/components/mobile/mobile-header';
import {
  User,
  Mail,
  Shield,
  Smartphone,
  LogOut,
  Loader2,
  Sparkles,
  Info,
  CheckCircle2,
  Sun,
  Moon,
  Palette,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils/cn';

export default function MobilePerfilPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { theme, setTheme, toggle } = useTheme();
  const [loggingOut, setLoggingOut] = useState(false);

  const userName = session?.user?.name || 'Técnico';
  const userEmail = session?.user?.email || 'usuario@tiinformatica.com.br';
  const initial = (userName[0] || 'T').toUpperCase();

  async function handleSignOut() {
    setLoggingOut(true);
    try {
      await signOut({
        fetchOptions: {
          onSuccess: () => {
            toast.success('Desconectado com sucesso!');
            window.location.href = '/mobile';
          },
        },
      });
    } catch (err) {
      toast.error('Erro ao sair da conta.');
      setLoggingOut(false);
    }
  }

  return (
    <div className="flex-1 flex flex-col">
      <MobileHeader />

      <div className="px-4 py-4 space-y-4">
        {/* User Card */}
        <div className="rounded-2xl border border-slate-200/90 dark:border-sky-500/25 bg-white dark:bg-[#0a0f1d] p-5 shadow-sm dark:shadow-xl flex flex-col items-center text-center relative overflow-hidden transition-colors">
          <div className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-sky-400/10 dark:bg-[#00e5ff]/15 blur-[50px]" />

          <div className="relative mb-3">
            <div className="h-20 w-20 rounded-full bg-gradient-to-tr from-[#00e5ff] via-[#38bdf8] to-[#0284c7] p-1 shadow-[0_0_20px_rgba(0,229,255,0.4)]">
              <div className="h-full w-full rounded-full bg-slate-50 dark:bg-[#050811] flex items-center justify-center">
                <span className="font-display text-2xl font-bold text-sky-600 dark:text-[#00e5ff]">
                  {initial}
                </span>
              </div>
            </div>
            <div className="absolute bottom-0 right-0 h-5 w-5 rounded-full bg-emerald-500 border-2 border-white dark:border-[#0a0f1d] flex items-center justify-center">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping" />
            </div>
          </div>

          <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">{userName}</h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">{userEmail}</p>

          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/25 px-3 py-1 text-[11px] font-semibold text-sky-800 dark:text-sky-300">
            <Shield className="h-3 w-3 text-sky-600 dark:text-[#00e5ff]" />
            <span>Acesso Autorizado • Técnico</span>
          </div>
        </div>

        {/* Theme Selector Box */}
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0a0f1d] p-4 space-y-3 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
            <Palette className="h-3.5 w-3.5 text-sky-600 dark:text-[#00e5ff]" />
            Aparência / Tema
          </h3>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={cn(
                'flex items-center justify-center gap-2 py-3 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer shadow-xs',
                theme === 'light'
                  ? 'bg-sky-50 border-sky-400 text-sky-700 shadow-sm ring-2 ring-sky-400/20'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:bg-[#050811] dark:border-zinc-800 dark:text-zinc-400'
              )}
            >
              <Sun className={cn('h-4 w-4', theme === 'light' ? 'text-amber-500' : 'text-slate-400')} />
              <span>Modo Claro</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={cn(
                'flex items-center justify-center gap-2 py-3 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer shadow-xs',
                theme === 'dark'
                  ? 'bg-sky-950/60 border-[#00e5ff] text-[#00e5ff] shadow-[0_0_12px_rgba(0,229,255,0.25)] ring-2 ring-[#00e5ff]/20'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:bg-[#050811] dark:border-zinc-800 dark:text-zinc-400'
              )}
            >
              <Moon className={cn('h-4 w-4', theme === 'dark' ? 'text-[#00e5ff]' : 'text-slate-400')} />
              <span>Modo Escuro</span>
            </button>
          </div>
        </div>

        {/* System Info Box */}
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0a0f1d] p-4 space-y-3 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
            <Smartphone className="h-3.5 w-3.5 text-sky-600 dark:text-[#00e5ff]" />
            Informações do Aplicativo
          </h3>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-zinc-800/80">
              <span className="text-slate-500 dark:text-zinc-400">Versão:</span>
              <span className="font-semibold text-slate-900 dark:text-white">ERP Mobile v1.0.0</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-zinc-800/80">
              <span className="text-slate-500 dark:text-zinc-400">Ambiente:</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Cloud Production
              </span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500 dark:text-zinc-400">PWA / Atalho de Tela:</span>
              <span className="font-semibold text-sky-600 dark:text-sky-300">Disponível</span>
            </div>
          </div>
        </div>

        {/* Logout Box */}
        <div className="pt-2">
          <button
            onClick={handleSignOut}
            disabled={loggingOut}
            className="w-full flex h-12 items-center justify-center gap-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/15 dark:border-rose-500/30 dark:text-rose-400 font-bold text-xs shadow-sm active:scale-95 disabled:opacity-50 transition-all cursor-pointer dark:hover:bg-rose-500/25"
          >
            {loggingOut ? (
              <Loader2 className="h-4 w-4 animate-spin text-rose-600 dark:text-rose-400" />
            ) : (
              <>
                <LogOut className="h-4 w-4" />
                <span>Encerrar Sessão (Sair)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

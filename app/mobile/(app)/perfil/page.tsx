'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useSession, signOut } from '@/lib/auth/client';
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
} from 'lucide-react';
import { toast } from 'sonner';

export default function MobilePerfilPage() {
  const router = useRouter();
  const { data: session } = useSession();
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
        <div className="rounded-2xl border border-sky-500/25 bg-[#0a0f1d] p-5 shadow-xl flex flex-col items-center text-center relative overflow-hidden">
          <div className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-[#00e5ff]/15 blur-[50px]" />

          <div className="relative mb-3">
            <div className="h-20 w-20 rounded-full bg-gradient-to-tr from-[#00e5ff] via-[#38bdf8] to-[#0284c7] p-1 shadow-[0_0_20px_rgba(0,229,255,0.4)]">
              <div className="h-full w-full rounded-full bg-[#050811] flex items-center justify-center">
                <span className="font-display text-2xl font-bold text-[#00e5ff]">
                  {initial}
                </span>
              </div>
            </div>
            <div className="absolute bottom-0 right-0 h-5 w-5 rounded-full bg-emerald-500 border-2 border-[#0a0f1d] flex items-center justify-center">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping" />
            </div>
          </div>

          <h2 className="text-lg font-bold text-white tracking-tight">{userName}</h2>
          <p className="text-xs text-zinc-400 mt-0.5">{userEmail}</p>

          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-sky-500/10 border border-sky-500/25 px-3 py-1 text-[11px] font-semibold text-sky-300">
            <Shield className="h-3 w-3 text-[#00e5ff]" />
            <span>Acesso Autorizado • Técnico</span>
          </div>
        </div>

        {/* System Info Box */}
        <div className="rounded-2xl border border-zinc-800 bg-[#0a0f1d] p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Smartphone className="h-3.5 w-3.5 text-[#00e5ff]" />
            Informações do Aplicativo
          </h3>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1.5 border-b border-zinc-800/80">
              <span className="text-zinc-400">Versão:</span>
              <span className="font-semibold text-white">ERP Mobile v1.0.0</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-zinc-800/80">
              <span className="text-zinc-400">Ambiente:</span>
              <span className="font-semibold text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Cloud Production
              </span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-zinc-400">PWA / Atalho de Tela:</span>
              <span className="font-semibold text-sky-300">Disponível</span>
            </div>
          </div>
        </div>

        {/* Logout Box */}
        <div className="pt-2">
          <button
            onClick={handleSignOut}
            disabled={loggingOut}
            className="w-full flex h-12 items-center justify-center gap-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 font-bold text-xs shadow-md active:scale-95 disabled:opacity-50 transition-all cursor-pointer hover:bg-rose-500/25"
          >
            {loggingOut ? (
              <Loader2 className="h-4 w-4 animate-spin text-rose-400" />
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

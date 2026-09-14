'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useSession, signOut } from '@/lib/auth/client';
import { useTheme } from '@/components/providers/theme-provider';
import { MobileHeader } from '@/components/mobile/mobile-header';
import {
  User,
  Shield,
  Smartphone,
  LogOut,
  Loader2,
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
  const { theme, setTheme } = useTheme();
  const [loggingOut, setLoggingOut] = useState(false);

  const userName = session?.user?.name || 'Usuário';
  const userEmail = session?.user?.email || 'usuario@nardopuro.com.br';
  const initial = (userName[0] || 'N').toUpperCase();

  async function handleSignOut() {
    setLoggingOut(true);
    try {
      await signOut({
        fetchOptions: {
          onSuccess: () => {
            toast.success('Sessão encerrada com sucesso!');
            window.location.href = '/mobile';
          },
        },
      });
    } catch {
      toast.error('Erro ao sair da conta.');
      setLoggingOut(false);
    }
  }

  return (
    <div className="flex-1 flex flex-col">
      <MobileHeader />

      <div className="px-4 py-4 space-y-4">
        {/* User Card */}
        <div className="rounded-3xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#141210] p-6 shadow-xs dark:shadow-xl flex flex-col items-center text-center relative overflow-hidden transition-colors">
          <div className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-[#C7A05D]/15 dark:bg-[#C7A05D]/20 blur-[50px]" />

          <div className="relative mb-3">
            <div className="h-20 w-20 rounded-full bg-gradient-to-tr from-[#C7A05D] to-[#EAC881] p-1 shadow-md">
              <div className="h-full w-full rounded-full bg-[#090705] flex items-center justify-center">
                <span className="font-serif text-2xl font-bold text-[#EAC881]">
                  {initial}
                </span>
              </div>
            </div>
            <div className="absolute bottom-0 right-0 h-5 w-5 rounded-full bg-[#2E7D5B] border-2 border-white dark:border-[#141210] flex items-center justify-center">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
            </div>
          </div>

          <h2 className="text-lg font-bold text-[#1B1916] dark:text-[#F8F5EE] tracking-tight">{userName}</h2>
          <p className="text-xs text-[#625E57] dark:text-[#AAA59B] mt-0.5">{userEmail}</p>

          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#FBF6EA] dark:bg-[#C7A05D]/15 border border-[#C7A05D]/30 px-3 py-1 text-[11px] font-bold text-[#7C633D] dark:text-[#EAC881]">
            <Shield className="h-3 w-3 text-[#C7A05D]" />
            <span>Acesso Autorizado • NARDO PURO</span>
          </div>
        </div>

        {/* Theme Selector Box */}
        <div className="rounded-2xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] p-4 space-y-3 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#625E57] dark:text-[#AAA59B] flex items-center gap-1.5">
            <Palette className="h-3.5 w-3.5 text-[#C7A05D]" />
            Aparência / Tema
          </h3>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={cn(
                'flex items-center justify-center gap-2 py-3 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer',
                theme === 'light'
                  ? 'bg-[#FBF6EA] border-[#C7A05D] text-[#7C633D] shadow-xs'
                  : 'bg-[#F7F6F2] border-[#E4E0D8] text-[#625E57] hover:bg-[#ECE9E2] dark:bg-[#090705] dark:border-[#312B23] dark:text-[#AAA59B]'
              )}
            >
              <Sun className={cn('h-4 w-4', theme === 'light' ? 'text-[#C7A05D]' : 'text-[#8A857C]')} />
              <span>Modo Claro</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={cn(
                'flex items-center justify-center gap-2 py-3 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer',
                theme === 'dark'
                  ? 'bg-[#C7A05D]/15 border-[#EAC881] text-[#EAC881] shadow-xs'
                  : 'bg-[#F7F6F2] border-[#E4E0D8] text-[#625E57] hover:bg-[#ECE9E2] dark:bg-[#090705] dark:border-[#312B23] dark:text-[#AAA59B]'
              )}
            >
              <Moon className={cn('h-4 w-4', theme === 'dark' ? 'text-[#EAC881]' : 'text-[#8A857C]')} />
              <span>Modo Escuro</span>
            </button>
          </div>
        </div>

        {/* System Info Box */}
        <div className="rounded-2xl border border-[#E4E0D8] dark:border-[#312B23] bg-white dark:bg-[#1D1914] p-4 space-y-3 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#625E57] dark:text-[#AAA59B] flex items-center gap-1.5">
            <Smartphone className="h-3.5 w-3.5 text-[#C7A05D]" />
            Informações do Aplicativo
          </h3>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1.5 border-b border-[#F1EFEA] dark:border-[#312B23]">
              <span className="text-[#625E57] dark:text-[#AAA59B]">Versão:</span>
              <span className="font-semibold text-[#1B1916] dark:text-[#F8F5EE]">NARDO PURO Mobile v2.0</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#F1EFEA] dark:border-[#312B23]">
              <span className="text-[#625E57] dark:text-[#AAA59B]">Ambiente:</span>
              <span className="font-semibold text-[#2E7D5B] dark:text-[#4ADE80] flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Cloud Production
              </span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-[#625E57] dark:text-[#AAA59B]">PWA / Atalho de Tela:</span>
              <span className="font-semibold text-[#7C633D] dark:text-[#EAC881]">Disponível</span>
            </div>
          </div>
        </div>

        {/* Logout Box */}
        <div className="pt-2">
          <button
            type="button"
            onClick={handleSignOut}
            disabled={loggingOut}
            className="w-full flex h-12 items-center justify-center gap-2 rounded-xl bg-[#FCECEC] border border-[#B44242]/30 text-[#B44242] dark:bg-[#B44242]/15 dark:border-[#B44242]/40 dark:text-[#F87171] font-bold text-xs shadow-xs active:scale-98 disabled:opacity-50 transition-all cursor-pointer"
          >
            {loggingOut ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#B44242]" />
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

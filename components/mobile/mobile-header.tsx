'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSession } from '@/lib/auth/client';
import { useTheme } from '@/components/providers/theme-provider';
import { Sun, Moon } from 'lucide-react';

interface MobileHeaderProps {
  title?: string;
  subtitle?: string;
}

export function MobileHeader({ title, subtitle }: MobileHeaderProps) {
  const { data: session } = useSession();
  const { theme, toggle } = useTheme();
  const userName = session?.user?.name || 'Técnico';
  const initial = (userName[0] || 'T').toUpperCase();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 dark:bg-[#050811]/90 backdrop-blur-xl border-b border-slate-200/80 dark:border-sky-500/15 px-4 pt-3 pb-3 transition-colors">
      <div className="max-w-md mx-auto flex items-center justify-between">
        {/* Brand Logo & App Name */}
        <Link href="/mobile/dashboard" className="flex items-center gap-2.5 group">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 dark:bg-[#0a0f1d] border border-slate-200 dark:border-sky-500/30 shadow-sm p-1 transition-colors">
            <Image
              src="/img/logo_tiinformatica.png"
              alt="Logo TIinformatica"
              width={28}
              height={28}
              priority
              className="h-full w-full object-contain drop-shadow-[0_0_8px_rgba(0,229,255,0.4)]"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              TI<span className="text-[#0284c7] dark:text-[#00e5ff]">informatica</span>
            </span>
            <span className="text-[9px] uppercase font-bold tracking-wider text-sky-600 dark:text-sky-400/80 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0284c7] dark:bg-[#00e5ff] animate-pulse" />
              ERP Mobile
            </span>
          </div>
        </Link>

        {/* Right side: Theme Toggle + User avatar / quick profile link */}
        <div className="flex items-center gap-2">
          {/* Botão de Alternar Modo Claro / Escuro */}
          <button
            type="button"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Alternar para Modo Claro' : 'Alternar para Modo Escuro'}
            title={theme === 'dark' ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-[#0a0f1d] border border-slate-200 dark:border-sky-500/25 text-slate-700 dark:text-sky-300 hover:text-[#0284c7] dark:hover:text-[#00e5ff] transition-all active:scale-95 cursor-pointer shadow-sm"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.5)]" />
            ) : (
              <Moon className="h-4 w-4 text-sky-600 drop-shadow-[0_0_6px_rgba(2,132,199,0.3)]" />
            )}
          </button>

          <Link
            href="/mobile/perfil"
            className="flex items-center gap-2 p-1 pl-2.5 rounded-full bg-slate-100 dark:bg-[#0a0f1d] border border-slate-200 dark:border-sky-500/25 hover:border-[#0284c7]/50 dark:hover:border-[#00e5ff]/50 transition-colors shadow-sm"
          >
            <span className="text-xs font-medium text-slate-700 dark:text-zinc-300 max-w-[90px] truncate hidden xs:inline">
              {userName.split(' ')[0]}
            </span>
            <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-[#00e5ff] to-[#0284c7] flex items-center justify-center text-xs font-bold text-black shadow-[0_0_8px_rgba(0,229,255,0.3)]">
              {initial}
            </div>
          </Link>
        </div>
      </div>

      {title && (
        <div className="max-w-md mx-auto mt-2 pt-2 border-t border-slate-200/80 dark:border-sky-500/10">
          <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">{title}</h1>
          {subtitle && <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">{subtitle}</p>}
        </div>
      )}
    </header>
  );
}

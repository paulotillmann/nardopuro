'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSession } from '@/lib/auth/client';
import { useTheme } from '@/components/providers/theme-provider';
import { Sun, Moon } from 'lucide-react';

interface MobileHeaderProps {
  title?: string;
  subtitle?: string;
  userRole?: 'ADMINISTRADOR' | 'VENDEDOR';
}

export function MobileHeader({ title, subtitle, userRole }: MobileHeaderProps) {
  const { data: session } = useSession();
  const { theme, toggle } = useTheme();
  const userName = session?.user?.name || 'Usuário';
  const firstName = userName.split(' ')[0];
  const initial = (firstName[0] || 'N').toUpperCase();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#0D0C0A]/95 backdrop-blur-xl border-b border-[#E4E0D8] dark:border-[#312B23] px-4 pt-3 pb-3 transition-colors">
      <div className="max-w-md mx-auto flex items-center justify-between">
        {/* Brand Logo & App Name */}
        <Link href="/mobile/dashboard" className="flex items-center gap-2.5 group">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#090705] border border-[#C7A05D]/40 shadow-xs p-1 transition-transform group-active:scale-95">
            <Image
              src="/img/logomarcar_oficial.png"
              alt="Logo NARDO PURO"
              width={28}
              height={28}
              priority
              className="h-full w-full object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-base font-bold tracking-wide text-[#1B1916] dark:text-[#F8F5EE] leading-tight">
              NARDO <span className="text-[#C7A05D] dark:text-[#EAC881]">PURO</span>
            </span>
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#A3814C] dark:text-[#EAC881]/80 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C7A05D] dark:bg-[#EAC881]" />
              {userRole || 'Comercial Mobile'}
            </span>
          </div>
        </Link>

        {/* Right side: Theme Toggle + User Avatar */}
        <div className="flex items-center gap-2">
          {/* Botão de Alternar Modo Claro / Escuro */}
          <button
            type="button"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Alternar para Modo Claro' : 'Alternar para Modo Escuro'}
            title={theme === 'dark' ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F7F6F2] dark:bg-[#1D1914] border border-[#E4E0D8] dark:border-[#312B23] text-[#625E57] dark:text-[#AAA59B] hover:text-[#C7A05D] dark:hover:text-[#EAC881] transition-all active:scale-95 cursor-pointer shadow-xs"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[#EAC881]" />
            ) : (
              <Moon className="h-4 w-4 text-[#C7A05D]" />
            )}
          </button>

          {/* User Badge / Avatar */}
          <div className="flex items-center gap-1.5 py-1 px-2 rounded-full bg-[#F7F6F2] dark:bg-[#1D1914] border border-[#E4E0D8] dark:border-[#312B23]">
            <span className="text-xs font-semibold text-[#1B1916] dark:text-[#F8F5EE] max-w-[80px] truncate">
              {firstName}
            </span>
            <div className="h-6 w-6 rounded-full bg-gradient-to-tr from-[#C7A05D] to-[#EAC881] flex items-center justify-center text-[11px] font-bold text-[#090705] shadow-xs">
              {initial}
            </div>
          </div>
        </div>
      </div>

      {title && (
        <div className="max-w-md mx-auto mt-2 pt-2 border-t border-[#E4E0D8] dark:border-[#312B23]">
          <h1 className="text-lg font-bold text-[#1B1916] dark:text-[#F8F5EE] tracking-tight">{title}</h1>
          {subtitle && <p className="text-xs text-[#625E57] dark:text-[#AAA59B] mt-0.5">{subtitle}</p>}
        </div>
      )}
    </header>
  );
}

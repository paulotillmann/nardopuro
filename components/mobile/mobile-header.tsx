'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSession } from '@/lib/auth/client';
import { Sparkles, Shield, Bell } from 'lucide-react';

interface MobileHeaderProps {
  title?: string;
  subtitle?: string;
}

export function MobileHeader({ title, subtitle }: MobileHeaderProps) {
  const { data: session } = useSession();
  const userName = session?.user?.name || 'Técnico';
  const initial = (userName[0] || 'T').toUpperCase();

  return (
    <header className="sticky top-0 z-40 w-full bg-[#050811]/90 backdrop-blur-xl border-b border-sky-500/15 px-4 pt-3 pb-3">
      <div className="max-w-md mx-auto flex items-center justify-between">
        {/* Brand Logo & App Name */}
        <Link href="/mobile/dashboard" className="flex items-center gap-2.5 group">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#0a0f1d] border border-sky-500/30 shadow-md p-1">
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
            <span className="font-display text-base font-bold tracking-tight text-white leading-tight">
              TI<span className="text-[#00e5ff]">informatica</span>
            </span>
            <span className="text-[9px] uppercase font-bold tracking-wider text-sky-400/80 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00e5ff] animate-pulse" />
              ERP Mobile
            </span>
          </div>
        </Link>

        {/* Right side: User avatar / quick profile link */}
        <div className="flex items-center gap-2">
          <Link
            href="/mobile/perfil"
            className="flex items-center gap-2 p-1 pl-2.5 rounded-full bg-[#0a0f1d] border border-sky-500/25 hover:border-[#00e5ff]/50 transition-colors"
          >
            <span className="text-xs font-medium text-zinc-300 max-w-[90px] truncate hidden xs:inline">
              {userName.split(' ')[0]}
            </span>
            <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-[#00e5ff] to-[#0284c7] flex items-center justify-center text-xs font-bold text-black shadow-[0_0_8px_rgba(0,229,255,0.3)]">
              {initial}
            </div>
          </Link>
        </div>
      </div>

      {title && (
        <div className="max-w-md mx-auto mt-2 pt-2 border-t border-sky-500/10">
          <h1 className="text-lg font-bold text-white tracking-tight">{title}</h1>
          {subtitle && <p className="text-xs text-zinc-400 mt-0.5">{subtitle}</p>}
        </div>
      )}
    </header>
  );
}

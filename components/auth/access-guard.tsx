'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldAlert, ArrowLeft, Lock } from 'lucide-react';
import { usePermissions } from '@/components/providers/permissions-provider';

export function AccessGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { canAccessRoute, perfilNome, isLoading } = usePermissions();

  // Rotas raiz / dashboard nunca sofrem bloqueio
  const isRootOrDashboard =
    pathname === '/dashboard' ||
    pathname === '/' ||
    pathname === '/mobile/dashboard' ||
    pathname === '/mobile';

  if (isLoading || isRootOrDashboard) {
    return <>{children}</>;
  }

  const isAllowed = canAccessRoute(pathname);

  if (!isAllowed) {
    const isMobile = pathname.startsWith('/mobile');

    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in-95 duration-200">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#B44242]/10 text-[#B44242] dark:text-[#F87171] border border-[#B44242]/20 shadow-lg mb-5">
          <ShieldAlert size={32} />
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#B44242]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#B44242] dark:text-[#F87171] border border-[#B44242]/20 mb-3">
          <Lock size={12} />
          Acesso Restrito
        </div>

        <h2 className="font-serif text-2xl font-bold text-[#1B1916] dark:text-[#F8F5EE] tracking-tight mb-2">
          Módulo não liberado para seu perfil
        </h2>

        <p className="max-w-md text-sm text-[#625E57] dark:text-[#AAA59B] leading-relaxed mb-6">
          Seu perfil de acesso atual (<strong className="text-[#1B1916] dark:text-[#F8F5EE] font-bold">{perfilNome || 'Sem Perfil'}</strong>) não possui permissão para visualizar ou operar nesta tela (<code className="font-mono text-xs text-[#B44242] font-semibold">{pathname}</code>).
        </p>

        <Link
          href={isMobile ? '/mobile/dashboard' : '/dashboard'}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#C7A05D] via-[#D9B36D] to-[#EAC881] py-3 px-5 text-xs font-bold text-[#090705] shadow-md active:scale-[0.99] transition-all cursor-pointer"
        >
          <ArrowLeft size={15} />
          <span>Voltar ao {isMobile ? 'Início Mobile' : 'Dashboard'}</span>
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}

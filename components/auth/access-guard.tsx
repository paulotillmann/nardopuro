'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldAlert, ArrowLeft, Lock } from 'lucide-react';
import { usePermissions } from '@/components/providers/permissions-provider';

export function AccessGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { canAccessRoute, perfilNome, isLoading } = usePermissions();

  // Rotas raiz/dashboard nunca sofrem bloqueio
  const isRootOrDashboard = pathname === '/dashboard' || pathname === '/';

  if (isLoading || isRootOrDashboard) {
    return <>{children}</>;
  }

  const isAllowed = canAccessRoute(pathname);

  if (!isAllowed) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in-95 duration-200">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-4 bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 shadow-lg shadow-rose-950/10 mb-5">
          <ShieldAlert size={32} />
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 border border-rose-500/20 mb-3">
          <Lock size={12} />
          Acesso Restrito
        </div>

        <h2 className="font-display text-2xl font-bold text-fg-primary tracking-tight mb-2">
          Módulo não liberado para seu perfil
        </h2>

        <p className="max-w-md text-sm text-fg-muted leading-relaxed mb-6">
          Seu perfil de acesso atual (<strong className="text-fg-primary font-semibold">{perfilNome || 'FINANCEIRO'}</strong>) não possui permissão para visualizar ou operar nesta tela (<code className="font-mono text-xs text-rose-500 font-semibold">{pathname}</code>).
        </p>

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-3 bg-gradient-to-r from-[#0a0f1d] via-[#111827] to-[#0a0f1d] py-2.5 px-5 text-xs font-bold text-white border border-slate-800 shadow-md hover:border-sky-500/50 hover:shadow-[0_0_20px_rgba(0,229,255,0.2)] active:scale-[0.99] transition-all cursor-pointer"
        >
          <ArrowLeft size={15} />
          <span>Voltar ao Dashboard</span>
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}

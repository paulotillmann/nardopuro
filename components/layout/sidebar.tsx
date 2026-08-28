'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Package,
  Truck,
  FileText,
  Receipt,
  ArrowDownCircle,
  ArrowUpCircle,
  Boxes,
  UserCog,
  Car,
  LogOut,
} from 'lucide-react';
import { useSession, signOut } from '@/lib/auth/client';
import { usePermissions } from '@/components/providers/permissions-provider';
import { cn } from '@/lib/utils/cn';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Pré-venda', href: '/pre-venda', icon: FileText },
  { label: 'Clientes', href: '/clientes', icon: Users },
  { label: 'Produtos', href: '/produtos', icon: Package },
  { label: 'Estoque', href: '/estoque', icon: Boxes },
  { label: 'Fornecedores', href: '/fornecedores', icon: Truck },
  { label: 'NFe', href: '/nfe', icon: Receipt },
  { label: 'Contas a Receber', href: '/contas-receber', icon: ArrowDownCircle },
  { label: 'Contas a Pagar', href: '/contas-pagar', icon: ArrowUpCircle },
  { label: 'Representantes', href: '/representantes', icon: UserCog },
  { label: 'Frota', href: '/frota', icon: Car },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { canAccessRoute } = usePermissions();
  const user = session?.user;
  const userName = user?.name || (user?.email ? user.email.split('@')[0] : 'Usuário');

  const userInitials = React.useMemo(() => {
    if (!userName) return 'TI';
    const parts = userName.trim().split(/\s+/);
    if (parts.length >= 2 && parts[0] && parts[parts.length - 1]) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return userName.slice(0, 2).toUpperCase();
  }, [userName]);

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (err) {
      console.error('[Auth] Erro ao deslogar:', err);
    } finally {
      window.location.href = '/login';
    }
  };

  const allowedNavItems = React.useMemo(() => {
    return NAV_ITEMS.filter((item) => canAccessRoute(item.href));
  }, [canAccessRoute]);

  return (
    <aside className="flex h-screen w-72 flex-col border-r border-border bg-surface">
      <div className="flex h-16 items-center gap-3 px-6 border-b border-border/60">
        <Image
          src="/img/logo_tiinformatica.png"
          alt="Logo TIinformatica"
          width={48}
          height={48}
          priority
          className="h-11 w-11 object-contain drop-shadow-[0_0_14px_rgba(0,229,255,0.6)]"
        />
        <span className="font-display text-tgph-4 font-bold text-fg-primary">
          TI<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0284c7] via-[#00e5ff] to-[#38bdf8] dark:from-[#00e5ff] dark:via-[#38bdf8] dark:to-[#60a5fa]">informática</span>
        </span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {allowedNavItems.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-3 px-3 py-2 text-tgph-3 transition-colors',
                active
                  ? 'bg-[#dfdfdf] text-[#0f172a] font-semibold dark:bg-[#0f172a] dark:text-[#f8fafc]'
                  : 'text-fg-secondary hover:bg-brand-100',
              )}
            >
              <Icon size={20} strokeWidth={active ? 2.2 : 1.75} className={active ? 'text-[#0f172a] dark:text-[#f8fafc]' : ''} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-purple-600 via-indigo-600 to-accent-9 text-white font-extrabold text-xs shadow-sm">
            {userInitials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-tgph-2 font-bold text-fg-primary truncate">{userName}</p>
            <p className="text-tgph-1 text-fg-muted truncate">{user?.email || 'Conectado'}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="rounded-2 p-1.5 text-fg-muted hover:text-rose-600 hover:bg-rose-500/10 transition-colors cursor-pointer"
          title="Sair do sistema"
        >
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}

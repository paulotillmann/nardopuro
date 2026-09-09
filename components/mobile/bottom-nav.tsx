'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ClipboardList, CalendarDays, LogOut, Loader2 } from 'lucide-react';
import { signOut } from '@/lib/auth/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils/cn';

interface BottomNavProps {
  osCount?: number;
}

export function BottomNav({ osCount }: BottomNavProps) {
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await signOut({
        fetchOptions: {
          onSuccess: () => {
            toast.success('Sessão encerrada!');
            window.location.href = '/mobile';
          },
        },
      });
    } catch {
      toast.error('Erro ao sair.');
      setLoggingOut(false);
    }
  }

  const navItems = [
    {
      href: '/mobile/dashboard',
      label: 'Início',
      icon: LayoutDashboard,
      isActive: pathname === '/mobile/dashboard' || pathname === '/mobile',
    },
    {
      href: '/mobile/crm',
      label: 'OS & CRM',
      icon: ClipboardList,
      isActive: pathname.startsWith('/mobile/crm'),
      badge: osCount && osCount > 0 ? osCount : undefined,
    },
    {
      href: '/mobile/agenda',
      label: 'Agenda',
      icon: CalendarDays,
      isActive: pathname.startsWith('/mobile/agenda'),
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#0a0f1d]/95 backdrop-blur-xl border-t border-slate-200/80 dark:border-sky-500/20 pb-[max(env(safe-area-inset-bottom),8px)] shadow-[0_-4px_25px_rgba(0,0,0,0.06)] dark:shadow-[0_-8px_30px_rgba(0,0,0,0.6)] transition-colors">
      <div className="max-w-md mx-auto flex items-center justify-around px-3 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative flex flex-col items-center justify-center min-w-[68px] py-1.5 px-3 rounded-2xl transition-all duration-200 active:scale-95 select-none focus:outline-none',
                item.isActive
                  ? 'bg-sky-500/10 text-sky-600 dark:bg-[#00e5ff]/10 dark:text-[#00e5ff] border border-sky-500/20 dark:border-[#00e5ff]/25 shadow-sm dark:shadow-[0_0_15px_rgba(0,229,255,0.15)]'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 hover:bg-slate-100/60 dark:hover:bg-white/5 border border-transparent'
              )}
            >
              <div className="relative">
                <Icon
                  className={cn(
                    'h-5 w-5 transition-all duration-200',
                    item.isActive && 'scale-110 drop-shadow-[0_0_8px_rgba(2,132,199,0.3)] dark:drop-shadow-[0_0_10px_rgba(0,229,255,0.7)] text-sky-600 dark:text-[#00e5ff]'
                  )}
                />
                {item.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white shadow-[0_0_8px_rgba(239,68,68,0.6)]">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span
                className={cn(
                  'text-[10px] mt-1 tracking-tight transition-colors duration-200',
                  item.isActive ? 'font-bold text-sky-600 dark:text-[#00e5ff]' : 'font-medium text-slate-500 dark:text-zinc-400'
                )}
              >
                {item.label}
              </span>
              {item.isActive && (
                <div className="absolute -bottom-1 h-0.5 w-6 rounded-full bg-sky-600 dark:bg-[#00e5ff] shadow-sm dark:shadow-[0_0_8px_#00e5ff]" />
              )}
            </Link>
          );
        })}

        {/* Botão de Encerrar Sessão (Sair) */}
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="relative flex flex-col items-center justify-center min-w-[68px] py-1.5 px-3 rounded-2xl text-slate-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 border border-transparent active:scale-95 transition-all select-none focus:outline-none cursor-pointer disabled:opacity-50"
        >
          {loggingOut ? (
            <Loader2 className="h-5 w-5 animate-spin text-rose-500 dark:text-rose-400" />
          ) : (
            <LogOut className="h-5 w-5 hover:rotate-12 transition-transform" />
          )}
          <span className="text-[10px] mt-1 font-medium tracking-tight hover:text-rose-600 dark:hover:text-rose-400">
            Sair
          </span>
        </button>
      </div>
    </nav>
  );
}


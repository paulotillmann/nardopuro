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
      isActive: pathname === '/mobile/dashboard',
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
      isPrimary: true,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#0a0f1d]/95 backdrop-blur-xl border-t border-sky-500/20 pb-[max(env(safe-area-inset-bottom),8px)] shadow-[0_-8px_30px_rgba(0,0,0,0.6)]">
      <div className="max-w-md mx-auto flex items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;

          if (item.isPrimary) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative -top-4 flex flex-col items-center group focus:outline-none"
              >
                <div
                  className={cn(
                    'h-13 w-13 rounded-full flex items-center justify-center transition-all duration-300 shadow-[0_0_20px_rgba(0,229,255,0.4)]',
                    item.isActive
                      ? 'bg-gradient-to-tr from-[#00e5ff] via-[#38bdf8] to-[#0284c7] scale-105 ring-4 ring-[#00e5ff]/20'
                      : 'bg-gradient-to-tr from-[#00e5ff] to-[#0284c7] hover:scale-105 active:scale-95'
                  )}
                >
                  <Icon className="h-6 w-6 text-black stroke-[2.5]" />
                </div>
                <span className="text-[10px] font-bold text-sky-300 mt-1 tracking-tight">
                  {item.label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative flex flex-col items-center justify-center min-w-[64px] py-1 px-2 rounded-xl transition-all duration-200 active:scale-95 select-none focus:outline-none',
                item.isActive
                  ? 'text-[#00e5ff]'
                  : 'text-zinc-400 hover:text-zinc-200'
              )}
            >
              <div className="relative">
                <Icon
                  className={cn(
                    'h-5 w-5 transition-transform',
                    item.isActive && 'scale-110 drop-shadow-[0_0_8px_rgba(0,229,255,0.6)]'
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
                  'text-[10px] mt-1 font-medium tracking-tight',
                  item.isActive ? 'font-bold text-[#00e5ff]' : 'text-zinc-400'
                )}
              >
                {item.label}
              </span>
              {item.isActive && (
                <div className="absolute -bottom-1 h-0.5 w-6 rounded-full bg-[#00e5ff] shadow-[0_0_8px_#00e5ff]" />
              )}
            </Link>
          );
        })}

        {/* Botão de Encerrar Sessão (Sair) */}
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="relative flex flex-col items-center justify-center min-w-[64px] py-1 px-2 rounded-xl text-zinc-400 hover:text-rose-400 active:scale-95 transition-all select-none focus:outline-none cursor-pointer disabled:opacity-50"
        >
          {loggingOut ? (
            <Loader2 className="h-5 w-5 animate-spin text-rose-400" />
          ) : (
            <LogOut className="h-5 w-5 hover:rotate-12 transition-transform" />
          )}
          <span className="text-[10px] mt-1 font-medium tracking-tight hover:text-rose-400">
            Sair
          </span>
        </button>
      </div>
    </nav>
  );
}


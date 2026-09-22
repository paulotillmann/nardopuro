'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ShoppingBag, Boxes, LogOut, Loader2 } from 'lucide-react';
import { signOut } from '@/lib/auth/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils/cn';

export function BottomNav() {
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await signOut({
        fetchOptions: {
          onSuccess: () => {
            toast.success('Sessão encerrada com sucesso.');
            window.location.href = '/mobile';
          },
        },
      });
    } catch {
      toast.error('Erro ao encerrar sessão.');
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
      href: '/mobile/vendas',
      label: 'Vendas',
      icon: ShoppingBag,
      isActive: pathname.startsWith('/mobile/vendas'),
    },
    {
      href: '/mobile/posicao-estoque',
      label: 'Estoque',
      icon: Boxes,
      isActive: pathname.startsWith('/mobile/posicao-estoque'),
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#0D0C0A]/95 backdrop-blur-xl border-t border-[#E4E0D8] dark:border-[#312B23] pb-[max(env(safe-area-inset-bottom),8px)] shadow-[0_-4px_20px_rgba(20,18,16,0.06)] dark:shadow-[0_-8px_30px_rgba(0,0,0,0.6)] transition-colors">
      <div className="max-w-md mx-auto flex items-center justify-around px-4 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative flex flex-col items-center justify-center min-w-[76px] py-1.5 px-3 rounded-xl transition-all duration-200 active:scale-95 select-none focus:outline-none',
                item.isActive
                  ? 'bg-[#FBF6EA] dark:bg-[#C7A05D]/15 text-[#A3814C] dark:text-[#EAC881] border border-[#C7A05D]/30 dark:border-[#C7A05D]/40 shadow-xs'
                  : 'text-[#625E57] dark:text-[#AAA59B] hover:text-[#1B1916] dark:hover:text-[#F8F5EE] hover:bg-[#F1EFEA] dark:hover:bg-[#1D1914] border border-transparent'
              )}
            >
              <div className="relative">
                <Icon
                  className={cn(
                    'h-5 w-5 transition-transform duration-200',
                    item.isActive
                      ? 'scale-110 text-[#C7A05D] dark:text-[#EAC881]'
                      : 'text-[#625E57] dark:text-[#AAA59B]'
                  )}
                />
              </div>
              <span
                className={cn(
                  'text-[11px] mt-1 tracking-tight transition-colors duration-200',
                  item.isActive
                    ? 'font-bold text-[#7C633D] dark:text-[#EAC881]'
                    : 'font-medium text-[#625E57] dark:text-[#AAA59B]'
                )}
              >
                {item.label}
              </span>
              {item.isActive && (
                <div className="absolute -bottom-1 h-0.5 w-6 rounded-full bg-[#C7A05D] dark:bg-[#EAC881] shadow-xs" />
              )}
            </Link>
          );
        })}

        {/* Botão Sair */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          aria-label="Encerrar sessão"
          className="relative flex flex-col items-center justify-center min-w-[76px] py-1.5 px-3 rounded-xl text-[#625E57] dark:text-[#AAA59B] hover:text-[#B44242] dark:hover:text-[#F87171] hover:bg-[#FCECEC] dark:hover:bg-[#B44242]/10 border border-transparent active:scale-95 transition-all select-none focus:outline-none cursor-pointer disabled:opacity-50"
        >
          {loggingOut ? (
            <Loader2 className="h-5 w-5 animate-spin text-[#B44242]" />
          ) : (
            <LogOut className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
          )}
          <span className="text-[11px] mt-1 font-medium tracking-tight">
            Sair
          </span>
        </button>
      </div>
    </nav>
  );
}

import { PermissionsProvider } from '@/components/providers/permissions-provider';
import { AccessGuard } from '@/components/auth/access-guard';
import { BottomNav } from '@/components/mobile/bottom-nav';

export default function MobileAppLayout({ children }: { children: React.ReactNode }) {
  return (
    <PermissionsProvider>
      <div className="min-h-[100dvh] flex flex-col bg-slate-50 dark:bg-[#050811] text-slate-900 dark:text-white selection:bg-[#00e5ff] selection:text-black antialiased relative transition-colors duration-200">
        {/* Glows de fundo discretos */}
        <div className="pointer-events-none fixed -top-32 -left-32 h-64 w-64 rounded-full bg-sky-400/10 dark:bg-[#00e5ff]/10 blur-[90px]" />
        <div className="pointer-events-none fixed -bottom-32 -right-32 h-64 w-64 rounded-full bg-blue-500/10 dark:bg-[#0284c7]/15 blur-[90px]" />

        {/* Conteúdo Principal com scroll vertical natural e espaçamento para o BottomNav */}
        <main className="flex-1 w-full max-w-md mx-auto flex flex-col pb-28">
          <AccessGuard>{children}</AccessGuard>
        </main>

        {/* Barra de Navegação Inferior Fixa */}
        <BottomNav />
      </div>
    </PermissionsProvider>
  );
}

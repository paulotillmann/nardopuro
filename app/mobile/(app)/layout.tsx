import { PermissionsProvider } from '@/components/providers/permissions-provider';
import { AccessGuard } from '@/components/auth/access-guard';
import { BottomNav } from '@/components/mobile/bottom-nav';

export default function MobileAppLayout({ children }: { children: React.ReactNode }) {
  return (
    <PermissionsProvider>
      <div className="min-h-[100dvh] flex flex-col bg-[#F7F6F2] dark:bg-[#0D0C0A] text-[#1B1916] dark:text-[#F8F5EE] selection:bg-[#C7A05D] selection:text-[#090705] antialiased relative transition-colors duration-200">
        {/* Glows dourados de fundo discretos */}
        <div className="pointer-events-none fixed -top-32 -left-32 h-64 w-64 rounded-full bg-[#C7A05D]/10 dark:bg-[#C7A05D]/15 blur-[90px]" />
        <div className="pointer-events-none fixed -bottom-32 -right-32 h-64 w-64 rounded-full bg-[#EAC881]/10 dark:bg-[#EAC881]/10 blur-[90px]" />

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

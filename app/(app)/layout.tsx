import { TopNavigationMenu } from '@/components/layout/top-navigation-menu';
import { PermissionsProvider } from '@/components/providers/permissions-provider';
import { AccessGuard } from '@/components/auth/access-guard';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <PermissionsProvider>
      <div className="min-h-screen flex flex-col bg-surface-subtle selection:bg-[#C7A05D] selection:text-[#17130D]">
        <TopNavigationMenu />
        <main className="flex-1 flex flex-col w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <AccessGuard>{children}</AccessGuard>
        </main>
      </div>
    </PermissionsProvider>
  );
}

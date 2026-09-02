import { TopNavigationMenu } from '@/components/layout/top-navigation-menu';
import { PermissionsProvider } from '@/components/providers/permissions-provider';
import { AccessGuard } from '@/components/auth/access-guard';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <PermissionsProvider>
      <div className="min-h-screen flex flex-col bg-surface-subtle selection:bg-[#00e5ff] selection:text-black">
        <TopNavigationMenu />
        <main className="flex-1 flex flex-col w-full px-[3%] py-4 sm:py-5">
          <AccessGuard>{children}</AccessGuard>
        </main>
      </div>
    </PermissionsProvider>
  );
}

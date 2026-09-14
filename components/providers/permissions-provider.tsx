'use client';

import * as React from 'react';
import { getCurrentUserPermissionsAction } from '@/app/actions/permissions';

interface PermissionsContextType {
  canAccessRoute: (route: string) => boolean;
  canAccessExecutiveDashboard: boolean;
  allowedRoutes: string[];
  isAdmin: boolean;
  perfilNome: string;
  isLoading: boolean;
  refetchPermissions: () => Promise<void>;
}

const PermissionsContext = React.createContext<PermissionsContextType>({
  canAccessRoute: () => true,
  canAccessExecutiveDashboard: true,
  allowedRoutes: [],
  isAdmin: false,
  perfilNome: '',
  isLoading: true,
  refetchPermissions: async () => {},
});

export function PermissionsProvider({ children }: { children: React.ReactNode }) {
  const [allowedRoutes, setAllowedRoutes] = React.useState<string[]>([]);
  const [isAdmin, setIsAdmin] = React.useState(false);
  const [perfilNome, setPerfilNome] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);

  const fetchPermissions = React.useCallback(async () => {
    try {
      // Chama a Server Action diretamente (ela lê os cookies de sessão de forma síncrona no servidor)
      const res = await getCurrentUserPermissionsAction();
      if (res.success && res.permissions) {
        setIsAdmin(res.permissions.isAdmin);
        setPerfilNome(res.permissions.perfilNome);
        setAllowedRoutes(res.permissions.allowedRoutes || []);
      }
    } catch (err) {
      console.error('[PermissionsProvider] Erro ao buscar permissões:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchPermissions();
  }, [fetchPermissions]);

  const canAccessExecutiveDashboard = React.useMemo(() => {
    if (isLoading) return true; // evita flash antes do carregamento
    if (isAdmin) return true;
    return allowedRoutes.includes('/dashboard');
  }, [isAdmin, allowedRoutes, isLoading]);

  const canAccessRoute = React.useCallback(
    (route: string): boolean => {
      // Durante o carregamento inicial, não bloqueia para evitar flash
      if (isLoading) return true;
      if (isAdmin) return true;

      const target = route.toLowerCase().trim();

      // Caso especial: rotas Mobile
      if (target.startsWith('/mobile')) {
        if (isAdmin || perfilNome.toUpperCase().includes('VENDEDOR')) {
          return true;
        }
        return allowedRoutes.some(
          (r) => target === r || target.startsWith(`${r}/`) || target.split('?')[0] === r
        );
      }

      // Caso especial: /dashboard
      if (target === '/dashboard' || target === '/') {
        return allowedRoutes.includes('/dashboard');
      }

      // Caso especial: /configuracoes
      if (target === '/configuracoes' || target.startsWith('/configuracoes/')) {
        return (
          allowedRoutes.includes('/configuracoes') ||
          allowedRoutes.includes('/admin/usuarios') ||
          allowedRoutes.includes('/admin/perfis') ||
          allowedRoutes.includes('/admin/logs')
        );
      }

      // Verificação de rota exata ou prefixo
      return allowedRoutes.some((r) => {
        const cleanR = r.toLowerCase().trim();
        return target === cleanR || target.startsWith(`${cleanR}/`) || target.split('?')[0] === cleanR;
      });
    },
    [isAdmin, allowedRoutes, perfilNome, isLoading]
  );

  return (
    <PermissionsContext.Provider
      value={{
        canAccessRoute,
        canAccessExecutiveDashboard,
        allowedRoutes,
        isAdmin,
        perfilNome,
        isLoading,
        refetchPermissions: fetchPermissions,
      }}
    >
      {children}
    </PermissionsContext.Provider>
  );
}

export function usePermissions() {
  return React.useContext(PermissionsContext);
}

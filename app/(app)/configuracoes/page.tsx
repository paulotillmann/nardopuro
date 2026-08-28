'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Settings,
  Users,
  ShieldCheck,
  Activity,
  ArrowLeft,
  Sparkles,
  Lock,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { PageHeader } from '@/components/layout/page-header';
import { UsersTab } from '@/components/settings/users-tab';
import { ProfilesTab } from '@/components/settings/profiles-tab';
import { LogsTab } from '@/components/settings/logs-tab';

import { usePermissions } from '@/components/providers/permissions-provider';

export type SettingsTabId = 'users' | 'profiles' | 'logs';

export default function SettingsPage() {
  const { canAccessRoute, isAdmin } = usePermissions();

  const canAccessUsers = isAdmin || canAccessRoute('/admin/usuarios');
  const canAccessProfiles = isAdmin || canAccessRoute('/admin/perfis');
  const canAccessLogs = isAdmin || canAccessRoute('/admin/logs');

  const ALL_TABS = [
    {
      id: 'users' as const,
      label: 'Usuários do Sistema',
      description: 'Gestão de contas e atribuição de perfis',
      icon: Users,
      badge: 'Admin',
      allowed: canAccessUsers,
    },
    {
      id: 'profiles' as const,
      label: 'Perfis de Acesso',
      description: 'Matriz de permissões e módulos',
      icon: ShieldCheck,
      allowed: canAccessProfiles,
    },
    {
      id: 'logs' as const,
      label: 'Logs de Processos',
      description: 'Trilha de auditoria e operações',
      icon: Activity,
      allowed: canAccessLogs,
    },
  ];

  const TABS = ALL_TABS.filter((t) => t.allowed);

  const [activeTab, setActiveTab] = React.useState<SettingsTabId>(() => {
    if (canAccessUsers) return 'users';
    if (canAccessProfiles) return 'profiles';
    if (canAccessLogs) return 'logs';
    return 'users';
  });

  React.useEffect(() => {
    if (!TABS.some((t) => t.id === activeTab) && TABS.length > 0) {
      setActiveTab(TABS[0].id);
    }
  }, [TABS, activeTab]);

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300">
      
      {/* 1. Header with Breadcrumb, Title & Badges */}
      <PageHeader
        title="Configurações do Sistema"
        subtitle="Gerencie contas de acesso, parametrização de permissões e trilha de auditoria"
        icon={Settings}
        badge="Área Administrativa"
        badgeIcon={Lock}
        badgeVariant="purple"
        breadcrumbs={[
          { label: 'Início', href: '/dashboard' },
          { label: 'Configurações' },
        ]}
      />

      {/* 2. Curved Navigation Tabs Bar */}
      <div className="flex items-center gap-2 rounded-4 bg-brand-100/90 p-1.5 border border-border/60 max-w-fit overflow-x-auto">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-2.5 rounded-3 px-4 py-2.5 text-xs font-semibold transition-all duration-150 shrink-0 cursor-pointer',
                isActive
                  ? 'bg-surface text-fg-primary shadow-1 font-bold ring-1 ring-border/50'
                  : 'text-fg-muted hover:text-fg-primary hover:bg-surface/50',
              )}
            >
              <Icon
                size={16}
                className={cn(
                  isActive ? 'text-accent-9' : 'text-fg-muted',
                )}
              />
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={cn(
                    'rounded px-1.5 py-0.2 text-[10px] font-black uppercase',
                    isActive
                      ? 'bg-purple-500/15 text-purple-600 dark:text-purple-400'
                      : 'bg-brand-200 text-fg-muted',
                  )}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 3. Tab Content Section in Standard App Card */}
      <div className="rounded-5 border border-border/80 bg-surface p-5 sm:p-7 shadow-1 min-h-[600px]">
        {activeTab === 'users' && <UsersTab />}
        {activeTab === 'profiles' && <ProfilesTab />}
        {activeTab === 'logs' && <LogsTab />}
      </div>

    </div>
  );
}

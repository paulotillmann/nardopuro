'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import {
  Settings,
  Users,
  ShieldCheck,
  Activity,
  X,
  Lock,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { UsersTab } from '@/components/settings/users-tab';
import { ProfilesTab } from '@/components/settings/profiles-tab';
import { LogsTab } from '@/components/settings/logs-tab';

export type SettingsTabId = 'users' | 'profiles' | 'logs';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: SettingsTabId;
}

export function SettingsModal({
  isOpen,
  onClose,
  initialTab = 'users',
}: SettingsModalProps) {
  const [mounted, setMounted] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<SettingsTabId>(initialTab);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Handle ESC key to close
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  const TABS = [
    {
      id: 'users' as const,
      label: 'Usuários do Sistema',
      icon: Users,
      badge: 'Admin',
    },
    {
      id: 'profiles' as const,
      label: 'Perfis de Acesso',
      icon: ShieldCheck,
    },
    {
      id: 'logs' as const,
      label: 'Logs de Processos',
      icon: Activity,
    },
  ];

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-3 sm:p-6 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full max-h-[90vh] w-full max-w-6xl flex-col rounded-5 border border-border bg-surface shadow-3 animate-in zoom-in-95 duration-150 overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4 bg-surface-subtle shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-3 bg-accent-9/10 text-accent-9">
              <Settings size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-tgph-4 font-bold text-fg-primary">
                  Configurações do Sistema
                </h2>
                <span className="rounded-full bg-brand-200 px-2 py-0.5 text-[10px] font-extrabold uppercase text-fg-secondary">
                  Painel de Controle
                </span>
              </div>
              <p className="text-tgph-1 text-fg-muted mt-0.5">
                Gestão de contas, atribuição de perfis administrativos e auditoria de processos
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-2 text-fg-muted hover:bg-brand-200 hover:text-fg-primary transition-colors cursor-pointer"
            title="Fechar configurações (Esc)"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Navigation Bar */}
        <div className="flex items-center gap-2 border-b border-border px-5 py-2.5 bg-surface shrink-0 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-2 rounded-3 px-3.5 py-2 text-xs font-semibold transition-all shrink-0 cursor-pointer',
                  isActive
                    ? 'bg-accent-9 text-white dark:text-slate-950 font-bold shadow-1'
                    : 'text-fg-secondary hover:bg-brand-100 hover:text-fg-primary',
                )}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={cn(
                      'rounded px-1.5 py-0.2 text-[10px] font-black uppercase',
                      isActive ? 'bg-white/20 text-white' : 'bg-purple-500/15 text-purple-600 dark:text-purple-400',
                    )}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Modal Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 bg-surface">
          {activeTab === 'users' && <UsersTab />}
          {activeTab === 'profiles' && <ProfilesTab />}
          {activeTab === 'logs' && <LogsTab />}
        </div>
      </div>
    </div>,
    document.body,
  );
}

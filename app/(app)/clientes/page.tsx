'use client';

import * as React from 'react';
import {
  Users,
  UserPlus,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  CreditCard,
  ShieldCheck,
  Building2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { ClientTable } from '@/components/clients/client-table';
import { ClientForm } from '@/components/clients/client-form';
import { InactivateClientModal } from '@/components/clients/inactivate-client-modal';
import type { Cliente } from '@/db/schema/clientes';
import type { ViewMode, ClienteFormData, ClienteKPIs } from '@/components/clients/types';
import {
  getClientesAction,
  createClienteAction,
  updateClienteAction,
  toggleStatusClienteAction,
} from '@/app/actions/clientes';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';

export default function ClientesPage() {
  const [viewMode, setViewMode] = React.useState<ViewMode>('list');
  const [clients, setClients] = React.useState<Cliente[]>([]);
  const [kpis, setKpis] = React.useState<ClienteKPIs>({
    total: 0,
    ativos: 0,
    inativos: 0,
    limiteTotal: 0,
  });
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Cliente selecionado para edição
  const [editingClient, setEditingClient] = React.useState<Cliente | null>(null);

  // Modal de Inativação
  const [inactivatingClient, setInactivatingClient] = React.useState<Cliente | null>(null);
  const [isInactivateModalOpen, setIsInactivateModalOpen] = React.useState(false);

  // Carregamento de clientes
  const loadClients = React.useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const res = await getClientesAction();
      if (res.success) {
        setClients(res.data);
        setKpis(res.kpis);
      } else {
        setFeedback({ type: 'error', message: res.error || 'Falha ao carregar clientes do banco.' });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro inesperado ao consultar clientes.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    loadClients();
  }, [loadClients]);

  // Ação: Abrir Formulário de Novo Cliente
  const handleOpenCreate = () => {
    setEditingClient(null);
    setViewMode('create');
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Ação: Abrir Formulário de Edição
  const handleOpenEdit = (client: Cliente) => {
    setEditingClient(client);
    setViewMode('edit');
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Ação: Salvar formulário (Inclusão ou Edição)
  const handleSaveClient = async (formData: ClienteFormData) => {
    let result: { success: boolean; error?: string };

    if (viewMode === 'edit' && editingClient) {
      result = await updateClienteAction(editingClient.id, formData);
    } else {
      result = await createClienteAction(formData);
    }

    if (result.success) {
      setFeedback({
        type: 'success',
        message: viewMode === 'edit' ? 'Cadastro do cliente atualizado com sucesso!' : 'Novo cliente cadastrado com sucesso!',
      });
      setViewMode('list');
      setEditingClient(null);
      await loadClients(true);
      return { success: true };
    } else {
      return { success: false, error: result.error };
    }
  };

  // Ação: Abrir Modal de Inativação / Reativação
  const handleOpenInactivate = (client: Cliente) => {
    setInactivatingClient(client);
    setIsInactivateModalOpen(true);
  };

  // Confirmação no Modal de Inativação
  const handleConfirmInactivate = async (clienteId: string, novoStatus: boolean, motivo?: string) => {
    const res = await toggleStatusClienteAction(clienteId, novoStatus, motivo);
    if (res.success) {
      setFeedback({
        type: 'success',
        message: novoStatus
          ? 'Cliente reativado com sucesso e disponível no sistema.'
          : 'Cliente inativado com sucesso. Ele não será mais exibido para consultas.',
      });
      await loadClients(true);
    } else {
      setFeedback({
        type: 'error',
        message: res.error || 'Erro ao alterar status do cliente.',
      });
    }
  };

  const activePercent = kpis.total > 0 ? ((kpis.ativos / kpis.total) * 100).toFixed(1) : '100.0';

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300">
      
      {/* 1. Page Header com adaptação dinâmica */}
      <PageHeader
        title={
          viewMode === 'create'
            ? 'Novo Cliente'
            : viewMode === 'edit'
            ? 'Editar Cadastro de Cliente'
            : 'Clientes'
        }
        subtitle={
          viewMode === 'create'
            ? 'Cadastramento completo de novo cliente (Pessoa Física ou Jurídica)'
            : viewMode === 'edit'
            ? `Edição das informações cadastrais, contatos e limites de ${editingClient?.nomeRazaoSocial}`
            : 'Gestão da carteira de clientes, limites de crédito e dados fiscais'
        }
        icon={Users}
        badge={
          viewMode === 'create'
            ? 'Inclusão Cadastral'
            : viewMode === 'edit'
            ? 'Edição Cadastral'
            : 'Base de Clientes'
        }
        badgeVariant="accent"
        breadcrumbs={
          viewMode === 'list'
            ? [
                { label: 'Início', href: '/dashboard' },
                { label: 'Cadastros' },
                { label: 'Clientes' },
              ]
            : [
                { label: 'Início', href: '/dashboard' },
                { label: 'Cadastros' },
                { label: 'Clientes', href: '#' },
                { label: viewMode === 'create' ? 'Novo Cliente' : 'Editar Cliente' },
              ]
        }
        actions={
          viewMode === 'list' ? (
            <Button onClick={handleOpenCreate} className="gap-2 cursor-pointer">
              <UserPlus size={16} />
              <span>Novo Cliente</span>
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => {
                setViewMode('list');
                setEditingClient(null);
              }}
              className="gap-2 cursor-pointer text-fg-secondary"
            >
              <ArrowLeft size={16} />
              <span>Voltar à Lista</span>
            </Button>
          )
        }
      />

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`rounded-3 border p-3.5 text-xs flex items-center justify-between animate-in slide-in-from-top-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertCircle size={16} className="shrink-0 text-rose-600 dark:text-rose-400" />
            )}
            <span className="font-semibold">{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-bold underline opacity-80 hover:opacity-100 cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      {/* 2. Summary KPI Cards (Exibidos em todos os modos) */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        {/* Total de Clientes */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Total de Clientes</span>
            <Users size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading ? '...' : kpis.total}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              {kpis.ativos} ativos
            </span>
          </div>
        </div>

        {/* Limite Global Concedido */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Limite Global Concedido</span>
            <CreditCard size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading ? '...' : formatCurrencyBRL(kpis.limiteTotal)}
            </span>
            <span className="text-[11px] font-semibold text-fg-muted">
              em crédito ativo
            </span>
          </div>
        </div>

        {/* Clientes Ativos / Faturando */}
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <div className="flex items-center justify-between">
            <span className="text-tgph-1 text-fg-muted font-medium">Clientes Ativos</span>
            <ShieldCheck size={16} className="text-fg-muted" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading ? '...' : `${activePercent}%`}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              {kpis.inativos === 0 ? '100% Saudável' : `${kpis.inativos} inativo(s)`}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Área Principal de Conteúdo: Grid ou Formulário */}
      {viewMode === 'list' ? (
        <div className="rounded-5 border border-border/80 bg-surface p-5 sm:p-7 shadow-1 min-h-[500px]">
          <ClientTable
            clients={clients}
            isLoading={isLoading}
            isRefreshing={isRefreshing}
            onRefresh={() => loadClients(true)}
            onNewClient={handleOpenCreate}
            onEditClient={handleOpenEdit}
            onInactivateClient={handleOpenInactivate}
          />
        </div>
      ) : (
        <div className="rounded-5 border border-border/80 bg-surface p-5 sm:p-7 shadow-1">
          <ClientForm
            initialData={editingClient}
            onSave={handleSaveClient}
            onCancel={() => {
              setViewMode('list');
              setEditingClient(null);
            }}
          />
        </div>
      )}

      {/* 4. Modal de Confirmação de Inativação / Reativação */}
      <InactivateClientModal
        isOpen={isInactivateModalOpen}
        cliente={inactivatingClient}
        onClose={() => {
          setIsInactivateModalOpen(false);
          setInactivatingClient(null);
        }}
        onConfirm={handleConfirmInactivate}
      />

    </div>
  );
}

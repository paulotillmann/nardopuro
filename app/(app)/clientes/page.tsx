'use client';

import * as React from 'react';
import {
  Users,
  UserPlus,
  ArrowLeft,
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
import { toast } from '@/lib/toast';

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
        toast.error(res.error || 'Falha ao carregar clientes do banco.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro inesperado ao consultar clientes.';
      toast.error(msg);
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Ação: Abrir Formulário de Edição
  const handleOpenEdit = (client: Cliente) => {
    setEditingClient(client);
    setViewMode('edit');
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
      toast.success(viewMode === 'edit' ? 'Cadastro do cliente atualizado com sucesso!' : 'Novo cliente cadastrado com sucesso!');
      setViewMode('list');
      setEditingClient(null);
      await loadClients(true);
      return { success: true };
    } else {
      toast.error(result.error || 'Erro ao salvar cliente.');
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
      toast.success(
        novoStatus
          ? 'Cliente reativado com sucesso e disponível no sistema.'
          : 'Cliente inativado com sucesso. Ele não será mais exibido para consultas.',
      );
      await loadClients(true);
    } else {
      toast.error(res.error || 'Erro ao alterar status do cliente.');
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

      {/* 2. Summary KPI Cards (Exibidos em todos os modos) */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        {/* Total de Clientes */}
        <div className="rounded-xl border border-border bg-surface py-3 px-4 sm:py-3.5 sm:px-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-fg-muted uppercase tracking-wider leading-none">Total de Clientes</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
              <Users size={14} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-sans text-2xl font-bold text-fg-primary tabular-nums leading-none">
              {isLoading ? '...' : kpis.total}
            </span>
            <span className="text-[11px] font-semibold text-[#2E7D5B] bg-[#2E7D5B]/10 border border-[#2E7D5B]/20 px-2 py-0.5 rounded-full leading-none">
              {kpis.ativos} ativos
            </span>
          </div>
        </div>

        {/* Limite Global Concedido */}
        <div className="rounded-xl border border-border bg-surface py-3 px-4 sm:py-3.5 sm:px-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-fg-muted uppercase tracking-wider leading-none">Limite Global Concedido</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
              <CreditCard size={14} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-sans text-2xl font-bold text-fg-primary tabular-nums leading-none">
              {isLoading ? '...' : formatCurrencyBRL(kpis.limiteTotal)}
            </span>
            <span className="text-[11px] font-medium text-fg-muted leading-none">
              crédito ativo
            </span>
          </div>
        </div>

        {/* Clientes Ativos / Faturando */}
        <div className="rounded-xl border border-border bg-surface py-3 px-4 sm:py-3.5 sm:px-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-fg-muted uppercase tracking-wider leading-none">Taxa de Atividade</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2E7D5B]/10 text-[#2E7D5B] border border-[#2E7D5B]/20">
              <ShieldCheck size={14} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-sans text-2xl font-bold text-fg-primary tabular-nums leading-none">
              {isLoading ? '...' : `${activePercent}%`}
            </span>
            <span className="text-[11px] font-semibold text-[#2E7D5B] bg-[#2E7D5B]/10 border border-[#2E7D5B]/20 px-2 py-0.5 rounded-full leading-none">
              {kpis.inativos === 0 ? '100% Saudável' : `${kpis.inativos} inativo(s)`}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Área Principal de Conteúdo: Grid ou Formulário */}
      {viewMode === 'list' ? (
        <div className="rounded-xl border border-border bg-surface p-4 sm:p-6 shadow-xs min-h-[500px]">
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
        <div className="rounded-xl border border-border bg-surface p-4 sm:p-6 shadow-xs">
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

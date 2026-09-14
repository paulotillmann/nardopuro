'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  FileText,
  Users,
  Package,
  Boxes,
  Truck,
  Receipt,
  ArrowDownCircle,
  ArrowUpCircle,
  BarChart3,
  UserCog,
  Settings,
  ShieldCheck,
  Lock,
  ArrowRight,
  Plus,
  Clock,
  HelpCircle,
  Layers,
  Building2,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  Search,
} from 'lucide-react';
import { useSession } from '@/lib/auth/client';
import { usePermissions } from '@/components/providers/permissions-provider';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

interface OperationalModule {
  title: string;
  category: 'Comercial' | 'Cadastros' | 'Operações' | 'Financeiro' | 'Fiscal' | 'Administração';
  route: string;
  description: string;
  icon: React.ElementType;
  quickAction?: {
    label: string;
    href: string;
    icon: React.ElementType;
  };
}

const AVAILABLE_MODULES: OperationalModule[] = [
  {
    title: 'Vendas & Pedidos',
    category: 'Comercial',
    route: '/pre-venda',
    description: 'Emissão de orçamentos, pedidos de venda e acompanhamento de status.',
    icon: FileText,
    quickAction: {
      label: 'Nova Venda',
      href: '/pre-venda',
      icon: Plus,
    },
  },
  {
    title: 'Gestão de Clientes',
    category: 'Cadastros',
    route: '/clientes',
    description: 'Base de clientes cadastrados, contatos comerciais e limites de crédito.',
    icon: Users,
    quickAction: {
      label: 'Novo Cliente',
      href: '/clientes',
      icon: Plus,
    },
  },
  {
    title: 'Catálogo de Produtos',
    category: 'Cadastros',
    route: '/produtos',
    description: 'Consulta de produtos, tabela de preços, códigos de barras e unidades.',
    icon: Package,
    quickAction: {
      label: 'Consultar',
      href: '/produtos',
      icon: Search,
    },
  },
  {
    title: 'Controle de Estoque',
    category: 'Operações',
    route: '/estoque',
    description: 'Saldos de estoque, movimentações de entrada/saída e conferências.',
    icon: Boxes,
    quickAction: {
      label: 'Movimentações',
      href: '/estoque',
      icon: Boxes,
    },
  },
  {
    title: 'Nota Fiscal Eletrônica (NF-e)',
    category: 'Fiscal',
    route: '/nfe',
    description: 'Emissão, consulta de DANFE, cancelamento e transmissão fiscal.',
    icon: Receipt,
    quickAction: {
      label: 'Emitir NF-e',
      href: '/nfe',
      icon: Plus,
    },
  },
  {
    title: 'Contas a Receber',
    category: 'Financeiro',
    route: '/contas-receber',
    description: 'Títulos de clientes, baixas de recebimento e controle de cobranças.',
    icon: ArrowDownCircle,
    quickAction: {
      label: 'Ver Títulos',
      href: '/contas-receber',
      icon: ArrowDownCircle,
    },
  },
  {
    title: 'Contas a Pagar',
    category: 'Financeiro',
    route: '/contas-pagar',
    description: 'Despesas corporativas, compromissos com fornecedores e pagamentos.',
    icon: ArrowUpCircle,
    quickAction: {
      label: 'Ver Despesas',
      href: '/contas-pagar',
      icon: ArrowUpCircle,
    },
  },
  {
    title: 'CRM & Atendimentos',
    category: 'Comercial',
    route: '/crm',
    description: 'Pipeline comercial de vendas, ordens de serviço e histórico de clientes.',
    icon: BarChart3,
    quickAction: {
      label: 'Ver Pipeline',
      href: '/crm',
      icon: BarChart3,
    },
  },
  {
    title: 'Fornecedores',
    category: 'Cadastros',
    route: '/fornecedores',
    description: 'Cadastro de fornecedores parceiros, dados fiscais e contatos comerciais.',
    icon: Truck,
  },
  {
    title: 'Representantes',
    category: 'Comercial',
    route: '/representantes',
    description: 'Gestão de representantes externos e comissionamentos comerciais.',
    icon: UserCog,
  },
  {
    title: 'Formas de Pagamento',
    category: 'Cadastros',
    route: '/formas-pagamento',
    description: 'Condições comerciais, parcelamentos e formas de pagamento.',
    icon: Receipt,
  },
  {
    title: 'Equipe de Vendas',
    category: 'Comercial',
    route: '/vendedores',
    description: 'Cadastro e acompanhamento de metas da equipe comercial interna.',
    icon: Users,
  },
  {
    title: 'Configurações do Sistema',
    category: 'Administração',
    route: '/configuracoes',
    description: 'Gerenciamento de usuários, perfis de acesso e logs de auditoria.',
    icon: Settings,
  },
];

export function OperationalDashboard() {
  const { data: session } = useSession();
  const { canAccessRoute, perfilNome } = usePermissions();

  const user = session?.user;
  const userName = user?.name || (user?.email ? user.email.split('@')[0] : 'Usuário');

  // Saudação de acordo com o horário
  const greeting = React.useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  }, []);

  // Data formatada em português
  const formattedDate = React.useMemo(() => {
    const date = new Date();
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }, []);

  const formattedWeekday = React.useMemo(() => {
    const date = new Date();
    const weekday = date.toLocaleDateString('pt-BR', {
      weekday: 'long',
    });
    return weekday.charAt(0).toUpperCase() + weekday.slice(1);
  }, []);

  // Filtrar apenas os módulos liberados para o perfil do usuário
  const authorizedModules = React.useMemo(() => {
    return AVAILABLE_MODULES.filter((mod) => canAccessRoute(mod.route));
  }, [canAccessRoute]);

  const canAccessVendas = canAccessRoute('/pre-venda');
  const canAccessClientes = canAccessRoute('/clientes');

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300 pb-8">
      {/* 1. Header Oficial NARDO PURO */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-0">
        <div>
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-fg-muted mb-1.5">
            <span className="text-fg-primary font-semibold">Início</span>
            <span className="text-fg-muted/60">/</span>
            <span className="text-fg-muted">Painel Operacional</span>
          </div>

          {/* Título & Badges */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex h-9.5 w-9.5 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20 shrink-0 shadow-xs">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="font-sans text-xl sm:text-2xl font-bold tracking-tight text-fg-primary">
                  Painel de Operações
                </h1>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-gold-500/10 border border-brand-gold-500/25 px-2.5 py-0.5 text-xs font-semibold text-brand-primary">
                  <ShieldCheck size={13} className="text-brand-primary" />
                  Perfil: {perfilNome || 'Operacional'}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Sessão Ativa
                </span>
              </div>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-fg-muted mt-1">
            {greeting}, <strong className="text-fg-primary font-semibold">{userName}</strong>! Acesse os módulos e ferramentas autorizados para a sua rotina de trabalho.
          </p>
        </div>

        {/* Ações Rápidas no Topo */}
        <div className="flex flex-wrap items-center gap-2.5">
          {canAccessVendas && (
            <Link href="/pre-venda">
              <Button size="sm" variant="primary" className="h-9 gap-1.5">
                <Plus size={16} strokeWidth={2.5} />
                <span>Nova Venda / Orçamento</span>
              </Button>
            </Link>
          )}
          {canAccessClientes && (
            <Link href="/clientes">
              <Button size="sm" variant="secondary" className="h-9 gap-1.5">
                <Users size={15} />
                <span>Base de Clientes</span>
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* 2. Grid de 4 Cards de Resumo Operacional */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Perfil (Accent Dark & Gold Luxury) */}
        <div className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-brand-gold-500/40 bg-gradient-to-b from-[#141210] via-[#0D0C0A] to-[#090705] p-4 sm:p-5 shadow-lg shadow-black/25 text-white transition-all duration-200 min-w-0 hover:border-brand-gold-400/70">
          <div>
            <div className="flex items-center justify-between gap-2.5">
              <p className="text-xs sm:text-sm font-medium text-[#D3CEC3] truncate leading-tight">
                Perfil de Acesso
              </p>
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-gold-400/25 via-brand-gold-500/20 to-brand-gold-800/35 text-brand-gold-300 border border-brand-gold-400/40 shadow-xs">
                <ShieldCheck size={18} strokeWidth={2} />
              </div>
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5 overflow-hidden">
              <span className="font-sans text-xl sm:text-2xl font-bold tracking-tight text-[#F8F5EE] truncate leading-none">
                {perfilNome || 'Operacional'}
              </span>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between pt-2.5 border-t border-brand-gold-500/20 text-xs text-[#AAA399]">
            <span>Permissões ativas</span>
            <span className="text-brand-gold-300 font-semibold">Liberado</span>
          </div>
        </div>

        {/* Card 2: Módulos Autorizados */}
        <div className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-border bg-surface p-4 sm:p-5 shadow-xs hover:border-border-strong transition-all duration-200 min-w-0">
          <div>
            <div className="flex items-center justify-between gap-2.5">
              <p className="text-xs sm:text-sm font-medium text-fg-secondary truncate leading-tight">
                Módulos de Trabalho
              </p>
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
                <Layers size={18} strokeWidth={2} />
              </div>
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5 overflow-hidden">
              <span className="font-sans text-xl sm:text-2xl font-bold tracking-tight text-fg-primary leading-none">
                {authorizedModules.length}
              </span>
              <span className="text-xs font-semibold text-fg-muted pb-0.5 leading-none">
                {authorizedModules.length === 1 ? 'módulo ativo' : 'módulos ativos'}
              </span>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between pt-2.5 border-t border-border/50 text-xs text-fg-muted">
            <span>Rotas de rotina</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Autorizadas</span>
          </div>
        </div>

        {/* Card 3: Status do Dashboard Executivo */}
        <div className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-border bg-surface p-4 sm:p-5 shadow-xs hover:border-border-strong transition-all duration-200 min-w-0">
          <div>
            <div className="flex items-center justify-between gap-2.5">
              <p className="text-xs sm:text-sm font-medium text-fg-secondary truncate leading-tight">
                Dashboard Executivo
              </p>
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                <Lock size={18} strokeWidth={2} />
              </div>
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5 overflow-hidden">
              <span className="font-sans text-xl sm:text-2xl font-bold tracking-tight text-fg-primary leading-none">
                Restrito
              </span>
              <span className="text-xs font-semibold text-fg-muted pb-0.5 leading-none">
                à gestão
              </span>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between pt-2.5 border-t border-border/50 text-xs text-fg-muted">
            <span>Faturamento global</span>
            <span className="text-amber-600 dark:text-amber-400 font-semibold">Diretoria</span>
          </div>
        </div>

        {/* Card 4: Data & Sessão */}
        <div className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-border bg-surface p-4 sm:p-5 shadow-xs hover:border-border-strong transition-all duration-200 min-w-0">
          <div>
            <div className="flex items-center justify-between gap-2.5">
              <p className="text-xs sm:text-sm font-medium text-fg-secondary truncate leading-tight">
                Data do Sistema
              </p>
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-fg-secondary border border-border/60">
                <Clock size={18} strokeWidth={2} />
              </div>
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5 overflow-hidden">
              <span className="font-sans text-xl sm:text-2xl font-bold tracking-tight text-fg-primary leading-none">
                {formattedDate}
              </span>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between pt-2.5 border-t border-border/50 text-xs text-fg-muted">
            <span>{formattedWeekday}</span>
            <span className="text-brand-primary font-semibold">Online</span>
          </div>
        </div>
      </div>

      {/* 3. Banner Elegante de Informação sobre o Acesso */}
      <div className="rounded-xl border border-border bg-surface p-4 sm:p-4.5 shadow-xs">
        <div className="flex items-start gap-3.5">
          <div className="flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20 mt-0.5">
            <Lock size={17} />
          </div>
          <div className="space-y-0.5 text-xs sm:text-sm">
            <h2 className="font-semibold text-fg-primary">
              Acesso Operacional Autorizado
            </h2>
            <p className="text-fg-muted leading-relaxed">
              Os relatórios consolidados de fluxo de caixa, rentabilidade e faturamento executivo são reservados à diretoria e gestão financeira. Utilize os atalhos abaixo para operar nas ferramentas liberadas para o seu perfil.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Grade de Módulos e Ferramentas Autorizadas */}
      <div className="space-y-3 sm:space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
              <Layers size={14} />
            </div>
            <h2 className="font-sans text-base sm:text-lg font-bold text-fg-primary">
              Módulos e Ferramentas Liberadas ({authorizedModules.length})
            </h2>
          </div>
          <span className="text-xs text-fg-muted hidden sm:inline">
            Clique no módulo desejado para iniciar
          </span>
        </div>

        {authorizedModules.length > 0 ? (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {authorizedModules.map((module) => {
              const Icon = module.icon;
              return (
                <div
                  key={module.route}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-border bg-surface p-5 transition-all duration-200 hover:border-[#C7A05D]/60 hover:shadow-md"
                >
                  <div className="space-y-3">
                    {/* Top Row: Icon + Category Badge */}
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20 transition-transform group-hover:scale-105">
                        <Icon size={20} strokeWidth={2} />
                      </div>
                      <span className="rounded-full bg-surface-subtle px-2.5 py-0.5 text-[11px] font-semibold text-fg-secondary border border-border">
                        {module.category}
                      </span>
                    </div>

                    {/* Title & Description */}
                    <div>
                      <h3 className="font-sans text-base font-bold text-fg-primary group-hover:text-brand-primary transition-colors">
                        {module.title}
                      </h3>
                      <p className="mt-1 text-xs text-fg-muted leading-relaxed">
                        {module.description}
                      </p>
                    </div>
                  </div>

                  {/* Bottom Action Area */}
                  <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between">
                    <Link
                      href={module.route}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:text-brand-primary-dark transition-colors"
                    >
                      <span>Acessar Módulo</span>
                      <ArrowRight
                        size={13}
                        className="transition-transform duration-200 group-hover:translate-x-1"
                      />
                    </Link>

                    {module.quickAction && (
                      <Link
                        href={module.quickAction.href}
                        className="inline-flex items-center gap-1 rounded-md bg-brand-100 hover:bg-surface-hover px-2 py-1 text-[11px] font-semibold text-fg-secondary hover:text-fg-primary border border-border transition-colors"
                        title={module.quickAction.label}
                      >
                        <module.quickAction.icon size={11} className="text-brand-primary" />
                        <span>{module.quickAction.label}</span>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Estado Vazio: perfil sem telas vinculadas */
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface p-10 text-center shadow-xs">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 mb-3.5">
              <HelpCircle size={26} />
            </div>
            <h3 className="font-sans text-base sm:text-lg font-bold text-fg-primary mb-1">
              Nenhum módulo operacional atribuído
            </h3>
            <p className="max-w-md text-xs sm:text-sm text-fg-muted leading-relaxed">
              Sua conta está ativa com o perfil <strong className="text-fg-primary font-semibold">{perfilNome || 'Sem Perfil'}</strong>, mas ainda não possui telas cadastradas. Solicite a um administrador para liberar seus módulos de trabalho em <code className="text-xs bg-surface-subtle px-1.5 py-0.5 rounded border border-border text-brand-primary">Configurações &gt; Usuários</code>.
            </p>
          </div>
        )}
      </div>

      {/* 5. Rodapé Corporativo */}
      <div className="rounded-xl border border-border bg-surface-subtle p-3.5 px-4.5 text-xs text-fg-muted flex flex-col sm:flex-row items-center justify-between gap-2.5 shadow-xs">
        <div className="flex items-center gap-2">
          <Building2 size={14} className="text-brand-primary shrink-0" />
          <span>
            <strong className="text-fg-primary font-semibold">NARDO PURO ERP</strong> — Sistema Integrado de Gestão Empresarial.
          </span>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-fg-secondary">
          <span>Ambiente Corporativo Seguro</span>
          <span>•</span>
          <span>Suporte Interno</span>
        </div>
      </div>
    </div>
  );
}

'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Package,
  Truck,
  FileText,
  Receipt,
  ArrowDownCircle,
  ArrowUpCircle,
  Boxes,
  UserCog,
  Headphones,
  TrendingUp,
  CalendarCheck,
  Bell,
  Sparkles,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
  Clock,
  CircleDot,
  CheckCircle2,
  AlertTriangle,
  Moon,
  Sun,
  Settings,
  LogOut,
} from 'lucide-react';
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
} from '@/components/ui/navigation-menu';
import { useTheme } from '@/components/providers/theme-provider';
import { usePermissions } from '@/components/providers/permissions-provider';
import { useSession, signOut } from '@/lib/auth/client';
import { cn } from '@/lib/utils/cn';

interface NavItemCardProps {
  href: string;
  icon: React.ElementType;
  title: string;
  description: string;
  badge?: string;
  badgeVariant?: 'default' | 'accent' | 'warning' | 'success';
}

function NavItemCard({
  href,
  icon: Icon,
  title,
  description,
  badge,
  badgeVariant = 'default',
}: NavItemCardProps) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      className={cn(
        'group flex items-start gap-3 rounded-4 p-3 transition-all duration-150',
        isActive
          ? 'bg-[#dfdfdf] text-[#0f172a] dark:bg-[#0f172a] dark:text-[#f8fafc] ring-1 ring-border/80'
          : 'hover:bg-brand-100 text-fg-primary',
      )}
    >
      <div
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-3 transition-colors',
          isActive
            ? 'bg-[#0f172a] text-[#f8fafc] dark:bg-[#00e5ff] dark:text-black shadow-sm'
            : 'bg-brand-200 text-fg-secondary group-hover:bg-brand-300 group-hover:text-fg-primary',
        )}
      >
        <Icon size={18} strokeWidth={2} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-tgph-2 font-semibold tracking-tight">{title}</span>
          {badge && (
            <span
              className={cn(
                'rounded-full px-1.5 py-0.2 text-[10px] font-bold uppercase tracking-wider',
                badgeVariant === 'accent' && 'bg-accent-9/10 text-accent-9',
                badgeVariant === 'warning' && 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
                badgeVariant === 'success' && 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
                badgeVariant === 'default' && 'bg-brand-200 text-fg-muted',
              )}
            >
              {badge}
            </span>
          )}
        </div>
        <p className="text-tgph-1 text-fg-muted line-clamp-1 mt-0.5 leading-normal">
          {description}
        </p>
      </div>
    </Link>
  );
}

export function TopNavigationMenu() {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [notificationsOpen, setNotificationsOpen] = React.useState(false);

  // Sessão do usuário autenticado (Better Auth)
  const { data: session } = useSession();
  const user = session?.user;
  const userName = user?.name || (user?.email ? user.email.split('@')[0] : 'Usuário');
  const firstName = userName.trim().split(' ')[0];

  const userInitials = React.useMemo(() => {
    if (!userName) return 'TI';
    const parts = userName.trim().split(/\s+/);
    if (parts.length >= 2 && parts[0] && parts[parts.length - 1]) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return userName.slice(0, 2).toUpperCase();
  }, [userName]);

  const userAvatarBg = React.useMemo(() => {
    const key = user?.id || user?.email || userName;
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
      hash = key.charCodeAt(i) + ((hash << 5) - hash);
    }
    const gradients = [
      'from-purple-600 via-indigo-600 to-accent-9',
      'from-cyan-600 via-blue-600 to-indigo-600',
      'from-emerald-600 via-teal-600 to-cyan-600',
      'from-rose-600 via-pink-600 to-purple-600',
      'from-amber-600 via-orange-600 to-rose-600',
    ];
    return gradients[Math.abs(hash) % gradients.length];
  }, [user?.id, user?.email, userName]);

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (err) {
      console.error('[Auth] Erro ao deslogar:', err);
    } finally {
      window.location.href = '/login';
    }
  };

  // Close mobile menu on route change
  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isDashboardActive = pathname === '/dashboard' || pathname === '/';
  const isCadastrosActive = pathname.startsWith('/clientes') || pathname.startsWith('/produtos') || pathname.startsWith('/fornecedores') || pathname.startsWith('/representantes') || pathname.startsWith('/formas-pagamento');
  const isVendasActive = pathname.startsWith('/pre-venda') || pathname.startsWith('/nfe');
  const isEstoqueActive = pathname.startsWith('/estoque');
  const isFinanceiroActive = pathname.startsWith('/contas-receber') || pathname.startsWith('/contas-pagar');
  const isCrmActive = pathname.startsWith('/crm');
  const isConfigActive = pathname === '/configuracoes' || pathname.startsWith('/configuracoes/');

  // Permissões do perfil autenticado
  const { canAccessRoute, isAdmin } = usePermissions();

  const showDashboard = canAccessRoute('/dashboard');
  const showClientes = canAccessRoute('/clientes');
  const showProdutos = canAccessRoute('/produtos');
  const showFornecedores = canAccessRoute('/fornecedores');
  const showRepresentantes = canAccessRoute('/representantes');
  const showFormasPagamento = canAccessRoute('/formas-pagamento') || isAdmin;
  const showCadastros = showClientes || showProdutos || showFornecedores || showRepresentantes || showFormasPagamento;

  const showPreVenda = canAccessRoute('/pre-venda');
  const showNfe = canAccessRoute('/nfe');
  const showVendas = showPreVenda || showNfe;

  const showEstoque = canAccessRoute('/estoque');

  const showContasReceber = canAccessRoute('/contas-receber');
  const showContasPagar = canAccessRoute('/contas-pagar');
  const showFinanceiro = showContasReceber || showContasPagar;

  const showCrm = canAccessRoute('/crm') || isAdmin;
  const showConfig = isAdmin || canAccessRoute('/configuracoes') || canAccessRoute('/admin/usuarios') || canAccessRoute('/admin/perfis') || canAccessRoute('/admin/logs');

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-surface/95 backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-16 w-full items-center justify-between px-[3%]">
        
        {/* Brand & Main Navigation (Desktop) */}
        <div className="flex items-center gap-6 lg:gap-8">
          {/* Logo Oficial com Glow Neon */}
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 sm:gap-3 outline-none group focus-visible:ring-2 focus-visible:ring-sky-500 rounded-3 shrink-0"
          >
            <div className="relative flex items-center justify-center transition-all duration-300 group-hover:scale-105 shrink-0">
              <Image
                src="/img/logo_tiinformatica.png"
                alt="Logo TIinformatica"
                width={48}
                height={48}
                priority
                className="h-10 w-10 sm:h-11 sm:w-11 object-contain drop-shadow-[0_0_14px_rgba(0,229,255,0.6)]"
              />
            </div>
            <div className="flex flex-col min-w-0 shrink-0">
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-fg-primary leading-tight">
                  TIinformática
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/10 dark:bg-sky-950/40 border border-sky-500/20 px-2 py-0.5 text-[10px] font-bold text-sky-600 dark:text-[#38bdf8]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00e5ff]" />
                  ERP
                </span>
              </div>
              <span className="text-[8.5pt] sm:text-[9.5pt] md:text-[10pt] text-fg-muted font-medium tracking-wide whitespace-nowrap leading-tight">
                Gestão Empresarial Cloud
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Menu (Radix UI) */}
          <nav className="hidden lg:flex items-center">
            <NavigationMenu>
              <NavigationMenuList className="gap-1">
                
                {/* 1. Dashboard */}
                {showDashboard && (
                  <NavigationMenuItem>
                    <Link
                      href="/dashboard"
                      className={cn(
                        'inline-flex h-9 items-center justify-center gap-2 rounded-3 px-3.5 py-1.5 text-tgph-2 font-medium transition-all duration-150',
                        isDashboardActive
                          ? 'bg-[#dfdfdf] text-[#0f172a] font-semibold dark:bg-[#0f172a] dark:text-[#f8fafc]'
                          : 'text-fg-secondary hover:bg-brand-100 hover:text-fg-primary',
                      )}
                    >
                      <LayoutDashboard size={16} strokeWidth={isDashboardActive ? 2.2 : 1.8} className={isDashboardActive ? 'text-[#0f172a] dark:text-[#f8fafc]' : ''} />
                      <span>Dashboard</span>
                    </Link>
                  </NavigationMenuItem>
                )}

                {/* 2. Cadastros */}
                {showCadastros && (
                  <NavigationMenuItem>
                    <NavigationMenuTrigger className={cn(
                      isCadastrosActive && 'bg-[#dfdfdf] text-[#0f172a] font-semibold dark:bg-[#0f172a] dark:text-[#f8fafc]'
                    )}>
                      <Users size={16} className={isCadastrosActive ? 'text-[#0f172a] dark:text-[#f8fafc]' : 'text-fg-muted'} />
                      <span>Cadastros</span>
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <div className="grid w-[500px] grid-cols-2 gap-2 p-3">
                        {showClientes && (
                          <NavItemCard
                            href="/clientes"
                            icon={Users}
                            title="Clientes"
                            description="Carteira, CNPJ/CPF, limites e dados fiscais"
                            badge="Base Ativa"
                          />
                        )}
                        {showProdutos && (
                          <NavItemCard
                            href="/produtos"
                            icon={Package}
                            title="Produtos"
                            description="Catálogo de peças, desktops e precificação"
                          />
                        )}
                        {showFornecedores && (
                          <NavItemCard
                            href="/fornecedores"
                            icon={Truck}
                            title="Fornecedores"
                            description="Distribuidores e parceiros de hardware"
                          />
                        )}
                        {showRepresentantes && (
                          <NavItemCard
                            href="/representantes"
                            icon={UserCog}
                            title="Representantes"
                            description="Vendedores, metas e comissões"
                          />
                        )}
                        {showFormasPagamento && (
                          <NavItemCard
                            href="/formas-pagamento"
                            icon={Receipt}
                            title="Formas de Pagamento"
                            description="PIX, cartão, boleto, crediário e outras"
                          />
                        )}
                      </div>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                )}

                {/* 3. Vendas */}
                {showVendas && (
                  <NavigationMenuItem>
                    <NavigationMenuTrigger className={cn(
                      isVendasActive && 'bg-[#dfdfdf] text-[#0f172a] font-semibold dark:bg-[#0f172a] dark:text-[#f8fafc]'
                    )}>
                      <FileText size={16} className={isVendasActive ? 'text-[#0f172a] dark:text-[#f8fafc]' : 'text-fg-muted'} />
                      <span>Vendas</span>
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <div className="grid w-[520px] grid-cols-2 gap-2 p-3">
                        {showPreVenda && (
                          <NavItemCard
                            href="/pre-venda"
                            icon={FileText}
                            title="Pré-venda & Orçamentos"
                            description="Emissão rápida de propostas e pedidos balcão"
                            badge="Balcão"
                            badgeVariant="accent"
                          />
                        )}
                        {showNfe && (
                          <NavItemCard
                            href="/nfe"
                            icon={Receipt}
                            title="Emissão NFe & Fiscal"
                            description="Notas eletrônicas, cupons e MDF-e"
                          />
                        )}
                        {showPreVenda && (
                          <NavItemCard
                            href="/pre-venda"
                            icon={ShieldCheck}
                            title="Histórico de Pedidos"
                            description="Acompanhamento de entregas e status"
                          />
                        )}
                        {showPreVenda && (
                          <div className="flex flex-col justify-between rounded-4 bg-gradient-to-br from-brand-100 to-brand-200/60 p-3 border border-border/60">
                            <div>
                              <div className="flex items-center gap-1.5 text-accent-9 font-semibold text-tgph-2">
                                <Sparkles size={14} />
                                <span>Venda Rápida F9</span>
                              </div>
                              <p className="text-tgph-1 text-fg-muted mt-1">
                                Abra um novo orçamento em menos de 10 segundos
                              </p>
                            </div>
                            <Link
                              href="/pre-venda"
                              className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-accent-9 hover:underline"
                            >
                              Emitir agora <ChevronRight size={12} />
                            </Link>
                          </div>
                        )}
                      </div>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                )}

                {/* 4. Estoque */}
                {showEstoque && (
                  <NavigationMenuItem>
                    <NavigationMenuTrigger className={cn(
                      isEstoqueActive && 'bg-[#dfdfdf] text-[#0f172a] font-semibold dark:bg-[#0f172a] dark:text-[#f8fafc]'
                    )}>
                      <Boxes size={16} className={isEstoqueActive ? 'text-[#0f172a] dark:text-[#f8fafc]' : 'text-fg-muted'} />
                      <span>Estoque</span>
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <div className="grid w-[480px] grid-cols-2 gap-2 p-3">
                        <NavItemCard
                          href="/estoque"
                          icon={TrendingUp}
                          title="Movimentações de Entrada"
                          description="Rastreabilidade de entradas e histórico de estoque"
                        />
                        <NavItemCard
                          href="/estoque"
                          icon={AlertTriangle}
                          title="Alertas de Reposição"
                          description="Itens abaixo do estoque mínimo"
                          badge="8 Críticos"
                          badgeVariant="warning"
                        />
                        {showProdutos && (
                          <NavItemCard
                            href="/produtos"
                            icon={Package}
                            title="Entrada de NF-e"
                            description="Importação automática via XML"
                            badge="XML"
                            badgeVariant="success"
                          />
                        )}
                      </div>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                )}

                {/* 5. Financeiro */}
                {showFinanceiro && (
                  <NavigationMenuItem>
                    <NavigationMenuTrigger className={cn(
                      isFinanceiroActive && 'bg-[#dfdfdf] text-[#0f172a] font-semibold dark:bg-[#0f172a] dark:text-[#f8fafc]'
                    )}>
                      <ArrowDownCircle size={16} className={isFinanceiroActive ? 'text-[#0f172a] dark:text-[#f8fafc]' : 'text-fg-muted'} />
                      <span>Financeiro</span>
                    </NavigationMenuTrigger>
                    <NavigationMenuContent className="left-auto right-0">
                      <div className="grid w-[500px] grid-cols-2 gap-2 p-3">
                        {showContasReceber && (
                          <NavItemCard
                            href="/contas-receber"
                            icon={ArrowDownCircle}
                            title="Contas a Receber"
                            description="Títulos de clientes, boletos e liquidações"
                            badge="R$ 106k"
                            badgeVariant="success"
                          />
                        )}
                        {showContasPagar && (
                          <NavItemCard
                            href="/contas-pagar"
                            icon={ArrowUpCircle}
                            title="Contas a Pagar"
                            description="Fornecedores, despesas fixas e tributos"
                          />
                        )}
                        <NavItemCard
                          href="/dashboard"
                          icon={TrendingUp}
                          title="Fluxo de Caixa"
                          description="Projeções diárias, semanais e DRE"
                        />
                        {showContasReceber && (
                          <NavItemCard
                            href="/contas-receber"
                            icon={Clock}
                            title="Cobrança & Inadimplência"
                            description="Relatórios de atrasos e renegociações"
                          />
                        )}
                      </div>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                )}

                {/* 6. CRM */}
                {showCrm && (
                  <NavigationMenuItem>
                    <NavigationMenuTrigger className={cn(
                      isCrmActive && 'bg-[#dfdfdf] text-[#0f172a] font-semibold dark:bg-[#0f172a] dark:text-[#f8fafc]'
                    )}>
                      <Headphones size={16} className={isCrmActive ? 'text-[#0f172a] dark:text-[#f8fafc]' : 'text-fg-muted'} />
                      <span>CRM</span>
                    </NavigationMenuTrigger>
                    <NavigationMenuContent className="left-auto right-0">
                      <div className="grid w-[480px] grid-cols-2 gap-2 p-3">
                        <NavItemCard
                          href="/clientes"
                          icon={Headphones}
                          title="Atendimentos & OS"
                          description="Chamados técnicos e ordens de serviço"
                          badge="4 Abertos"
                          badgeVariant="accent"
                        />
                        <NavItemCard
                          href="/pre-venda"
                          icon={TrendingUp}
                          title="Pipeline & Oportunidades"
                          description="Funil de cotações e follow-up comercial"
                        />
                        <NavItemCard
                          href="/clientes"
                          icon={CalendarCheck}
                          title="Agenda & Visitas"
                          description="Registro de contatos e retornos agendados"
                        />
                        <NavItemCard
                          href="/clientes"
                          icon={Users}
                          title="Contratos de TI"
                          description="Manutenção mensal e suporte contínuo"
                        />
                      </div>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                )}

              </NavigationMenuList>
            </NavigationMenu>
          </nav>
        </div>

        {/* Right Section: Modo Escuro, Notificações, Configurações, Perfil, Sair */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          
          {/* 1. Modo Escuro / Claro */}
          <button
            type="button"
            onClick={toggle}
            className="flex h-9 w-9 items-center justify-center rounded-3 text-fg-secondary transition-colors hover:bg-brand-100 hover:text-fg-primary focus-visible:ring-2 focus-visible:ring-accent-9 cursor-pointer"
            title={theme === 'dark' ? 'Alternar para Modo Claro' : 'Alternar para Modo Escuro'}
            aria-label="Alternar modo escuro"
          >
            {theme === 'dark' ? (
              <Sun size={18} className="text-amber-400 hover:rotate-45 transition-transform" />
            ) : (
              <Moon size={18} />
            )}
          </button>

          {/* 2. Notificações Trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="relative flex h-9 w-9 items-center justify-center rounded-3 text-fg-secondary transition-colors hover:bg-brand-100 hover:text-fg-primary focus-visible:ring-2 focus-visible:ring-accent-9 cursor-pointer"
              aria-label="Notificações"
              title="Notificações"
            >
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500" />
            </button>

            {/* Notifications Dropdown Modal */}
            {notificationsOpen && (
              <div className="absolute right-0 top-11 z-50 w-80 sm:w-96 rounded-4 border border-border bg-surface p-4 shadow-3 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between border-b border-border pb-2.5 mb-3">
                  <div className="flex items-center gap-2">
                    <Bell size={16} className="text-accent-9" />
                    <h4 className="text-tgph-2 font-bold text-fg-primary">Notificações</h4>
                  </div>
                  <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-400">
                    2 Novas
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex items-start gap-2.5 rounded-3 p-2 hover:bg-brand-100 transition-colors">
                    <div className="rounded-full bg-amber-500/15 p-1.5 text-amber-600 shrink-0">
                      <AlertTriangle size={14} />
                    </div>
                    <div className="flex-1">
                      <p className="text-tgph-1 font-semibold text-fg-primary">
                        Estoque Baixo: SSD NVMe 1TB Kingston
                      </p>
                      <p className="text-[11px] text-fg-muted">
                        Restam apenas 2 unidades no almoxarifado
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 rounded-3 p-2 hover:bg-brand-100 transition-colors">
                    <div className="rounded-full bg-blue-500/15 p-1.5 text-blue-600 shrink-0">
                      <CircleDot size={14} />
                    </div>
                    <div className="flex-1">
                      <p className="text-tgph-1 font-semibold text-fg-primary">
                        Nova Pré-venda #0000000144
                      </p>
                      <p className="text-[11px] text-fg-muted">
                        Vendedor Otávio emitiu pedido de R$ 90,00
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 3. Configurações Link (Navega para a tela /configuracoes se tiver permissão) */}
          {showConfig && (
            <Link
              href="/configuracoes"
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-3 transition-colors focus-visible:ring-2 focus-visible:ring-accent-9',
                isConfigActive
                  ? 'bg-[#dfdfdf] text-[#0f172a] font-bold dark:bg-[#0f172a] dark:text-[#f8fafc]'
                  : 'text-fg-secondary hover:bg-brand-100 hover:text-fg-primary',
              )}
              title="Configurações do Sistema"
              aria-label="Configurações"
            >
              <Settings size={18} />
            </Link>
          )}

          <div className="h-5 w-px bg-border/60 mx-1 hidden sm:block" />

          {/* 4. User Profile: Foto de perfil e Primeiro Nome dinâmicos */}
          <div
            className="flex items-center gap-2.5 pl-0.5"
            title={user ? user.name : 'Usuário conectado'}
          >
            <div className="relative">
              {user?.image ? (
                <Image
                  src={user.image}
                  alt={userName}
                  width={36}
                  height={36}
                  className="h-9 w-9 rounded-full object-cover shadow-sm ring-2 ring-purple-500/30"
                />
              ) : (
                <div
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr text-white font-extrabold text-xs shadow-sm ring-2 ring-purple-500/30',
                    userAvatarBg,
                  )}
                >
                  {userInitials}
                </div>
              )}
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-surface" />
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-[10pt] font-bold text-fg-primary tracking-tight leading-tight">
                {firstName}
              </span>
            </div>
          </div>

          {/* 5. Sair / Logout */}
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-fg-muted transition-colors hover:bg-rose-500/10 hover:text-rose-600 focus-visible:ring-2 focus-visible:ring-rose-500 ml-1 cursor-pointer"
            title="Sair do sistema (Logout)"
            aria-label="Sair"
          >
            <LogOut size={18} />
          </button>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            className="flex lg:hidden h-9 w-9 items-center justify-center rounded-3 text-fg-secondary hover:bg-brand-100 hover:text-fg-primary ml-1 cursor-pointer"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Abrir Menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileOpen && (
        <div className="border-t border-border bg-surface lg:hidden max-h-[calc(100vh-4rem)] overflow-y-auto p-4 space-y-4 shadow-3">
          <div className="space-y-1">
            {showDashboard && (
              <Link
                href="/dashboard"
                className={cn(
                  'flex items-center gap-3 rounded-3 px-3 py-2.5 text-tgph-2 font-semibold',
                  isDashboardActive ? 'bg-[#dfdfdf] text-[#0f172a] dark:bg-[#0f172a] dark:text-[#f8fafc]' : 'text-fg-primary hover:bg-brand-100',
                )}
              >
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </Link>
            )}

            {showCadastros && (
              <div className="pt-2">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-fg-muted">
                  Cadastros
                </p>
                <div className="mt-1 space-y-0.5">
                  {showClientes && (
                    <Link href="/clientes" className={cn('flex items-center gap-3 rounded-3 px-3 py-2 text-tgph-2 transition-colors', pathname.startsWith('/clientes') ? 'bg-[#dfdfdf] text-[#0f172a] font-semibold dark:bg-[#0f172a] dark:text-[#f8fafc]' : 'text-fg-secondary hover:bg-brand-100')}>
                      <Users size={16} /> Clientes
                    </Link>
                  )}
                  {showProdutos && (
                    <Link href="/produtos" className={cn('flex items-center gap-3 rounded-3 px-3 py-2 text-tgph-2 transition-colors', pathname.startsWith('/produtos') ? 'bg-[#dfdfdf] text-[#0f172a] font-semibold dark:bg-[#0f172a] dark:text-[#f8fafc]' : 'text-fg-secondary hover:bg-brand-100')}>
                      <Package size={16} /> Produtos & Peças
                    </Link>
                  )}
                  {showFornecedores && (
                    <Link href="/fornecedores" className={cn('flex items-center gap-3 rounded-3 px-3 py-2 text-tgph-2 transition-colors', pathname.startsWith('/fornecedores') ? 'bg-[#dfdfdf] text-[#0f172a] font-semibold dark:bg-[#0f172a] dark:text-[#f8fafc]' : 'text-fg-secondary hover:bg-brand-100')}>
                      <Truck size={16} /> Fornecedores
                    </Link>
                  )}
                  {showRepresentantes && (
                    <Link href="/representantes" className={cn('flex items-center gap-3 rounded-3 px-3 py-2 text-tgph-2 transition-colors', pathname.startsWith('/representantes') ? 'bg-[#dfdfdf] text-[#0f172a] font-semibold dark:bg-[#0f172a] dark:text-[#f8fafc]' : 'text-fg-secondary hover:bg-brand-100')}>
                      <UserCog size={16} /> Representantes
                    </Link>
                  )}
                  {showFormasPagamento && (
                    <Link href="/formas-pagamento" className={cn('flex items-center gap-3 rounded-3 px-3 py-2 text-tgph-2 transition-colors', pathname.startsWith('/formas-pagamento') ? 'bg-[#dfdfdf] text-[#0f172a] font-semibold dark:bg-[#0f172a] dark:text-[#f8fafc]' : 'text-fg-secondary hover:bg-brand-100')}>
                      <Receipt size={16} /> Formas de Pagamento
                    </Link>
                  )}
                </div>
              </div>
            )}

            {showVendas && (
              <div className="pt-2">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-fg-muted">
                  Vendas
                </p>
                <div className="mt-1 space-y-0.5">
                  {showPreVenda && (
                    <Link href="/pre-venda" className={cn('flex items-center gap-3 rounded-3 px-3 py-2 text-tgph-2 transition-colors', pathname.startsWith('/pre-venda') ? 'bg-[#dfdfdf] text-[#0f172a] font-semibold dark:bg-[#0f172a] dark:text-[#f8fafc]' : 'text-fg-secondary hover:bg-brand-100')}>
                      <FileText size={16} /> Pré-venda & Orçamentos
                    </Link>
                  )}
                  {showNfe && (
                    <Link href="/nfe" className={cn('flex items-center gap-3 rounded-3 px-3 py-2 text-tgph-2 transition-colors', pathname.startsWith('/nfe') ? 'bg-[#dfdfdf] text-[#0f172a] font-semibold dark:bg-[#0f172a] dark:text-[#f8fafc]' : 'text-fg-secondary hover:bg-brand-100')}>
                      <Receipt size={16} /> Emissão NF-e
                    </Link>
                  )}
                </div>
              </div>
            )}

            {showEstoque && (
              <div className="pt-2">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-fg-muted">
                  Estoque
                </p>
                <div className="mt-1 space-y-0.5">
                  <Link href="/estoque" className={cn('flex items-center gap-3 rounded-3 px-3 py-2 text-tgph-2 transition-colors', pathname.startsWith('/estoque') ? 'bg-[#dfdfdf] text-[#0f172a] font-semibold dark:bg-[#0f172a] dark:text-[#f8fafc]' : 'text-fg-secondary hover:bg-brand-100')}>
                    <TrendingUp size={16} /> Movimentações de Entrada
                  </Link>
                </div>
              </div>
            )}

            {showFinanceiro && (
              <div className="pt-2">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-fg-muted">
                  Financeiro
                </p>
                <div className="mt-1 space-y-0.5">
                  {showContasReceber && (
                    <Link href="/contas-receber" className={cn('flex items-center gap-3 rounded-3 px-3 py-2 text-tgph-2 transition-colors', pathname.startsWith('/contas-receber') ? 'bg-[#dfdfdf] text-[#0f172a] font-semibold dark:bg-[#0f172a] dark:text-[#f8fafc]' : 'text-fg-secondary hover:bg-brand-100')}>
                      <ArrowDownCircle size={16} /> Contas a Receber
                    </Link>
                  )}
                  {showContasPagar && (
                    <Link href="/contas-pagar" className={cn('flex items-center gap-3 rounded-3 px-3 py-2 text-tgph-2 transition-colors', pathname.startsWith('/contas-pagar') ? 'bg-[#dfdfdf] text-[#0f172a] font-semibold dark:bg-[#0f172a] dark:text-[#f8fafc]' : 'text-fg-secondary hover:bg-brand-100')}>
                      <ArrowUpCircle size={16} /> Contas a Pagar
                    </Link>
                  )}
                </div>
              </div>
            )}

            {showCrm && (
              <div className="pt-2">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-fg-muted">
                  CRM
                </p>
                <div className="mt-1 space-y-0.5">
                  <Link href="/crm" className={cn('flex items-center gap-3 rounded-3 px-3 py-2 text-tgph-2 transition-colors', pathname.startsWith('/crm') ? 'bg-[#dfdfdf] text-[#0f172a] font-semibold dark:bg-[#0f172a] dark:text-[#f8fafc]' : 'text-fg-secondary hover:bg-brand-100')}>
                    <Headphones size={16} /> Atendimentos & Suporte
                  </Link>
                </div>
              </div>
            )}

            {showConfig && (
              <div className="pt-2">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-fg-muted">
                  Administração
                </p>
                <div className="mt-1 space-y-0.5">
                  <Link href="/configuracoes" className={cn('flex items-center gap-3 rounded-3 px-3 py-2 text-tgph-2 transition-colors', pathname.startsWith('/configuracoes') ? 'bg-[#dfdfdf] text-[#0f172a] font-semibold dark:bg-[#0f172a] dark:text-[#f8fafc]' : 'text-fg-secondary hover:bg-brand-100')}>
                    <Settings size={16} /> Configurações do Sistema
                  </Link>
                </div>
              </div>
            )}

            {/* Informações do Usuário e Logout no Menu Mobile */}
            <div className="pt-4 mt-3 border-t border-border flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr text-white font-extrabold text-xs shadow-sm',
                    userAvatarBg,
                  )}
                >
                  {userInitials}
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-fg-primary">{userName}</span>
                  <span className="text-[10px] text-fg-muted truncate max-w-[150px]">
                    {user?.email || 'Conectado'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-3 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition-colors cursor-pointer"
              >
                <LogOut size={14} />
                <span>Sair</span>
              </button>
            </div>

          </div>
        </div>
      )}
    </header>
  );
}

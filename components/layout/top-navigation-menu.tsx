'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  UserCog,
  Package,
  Truck,
  FileText,
  Receipt,
  ArrowDownCircle,
  ArrowUpCircle,
  Boxes,
  Headphones,
  TrendingUp,
  CalendarCheck,
  Bell,
  BellOff,
  AlertTriangle,
  Sparkles,
  Award,
  Menu,
  X,
  ChevronRight,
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
  disabled?: boolean;
}

function NavItemCard({
  href,
  icon: Icon,
  title,
  description,
  badge,
  badgeVariant = 'default',
  disabled = false,
}: NavItemCardProps) {
  const pathname = usePathname();
  const isActive = !disabled && (pathname === href || pathname.startsWith(`${href}/`));

  if (disabled) {
    return (
      <div
        className="group flex items-start gap-3 rounded-lg p-2.5 opacity-40 cursor-not-allowed select-none bg-[#141210]/40 border border-dashed border-[#2A2723]"
        title="Funcionalidade desativada"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#141210] text-[#625E57] border border-[#2A2723]">
          <Icon size={18} strokeWidth={2} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold tracking-tight text-[#625E57]">{title}</span>
            {badge && (
              <span className="rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-[#1E1710] text-[#625E57] border border-[#2A2723]">
                {badge}
              </span>
            )}
          </div>
          <p className="text-xs text-[#625E57] line-clamp-1 mt-0.5 leading-normal">
            {description}
          </p>
        </div>
      </div>
    );
  }

  return (
    <Link
      href={href}
      className={cn(
        'group flex items-start gap-3 rounded-lg p-2.5 transition-all duration-150',
        isActive
          ? 'bg-brand-gold-500/15 text-white ring-1 ring-brand-gold-500/50 shadow-xs'
          : 'hover:bg-[#1A1612] text-[#F8F5EE]',
      )}
    >
      <div
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors border',
          isActive
            ? 'bg-brand-primary text-[#090705] border-brand-primary font-bold shadow-xs'
            : 'bg-[#141210] border-[#2A2723] text-brand-gold-400 group-hover:bg-[#221D17] group-hover:text-brand-gold-300 group-hover:border-brand-gold-500/40',
        )}
      >
        <Icon size={18} strokeWidth={2} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold tracking-tight text-[#F8F5EE] group-hover:text-white transition-colors">
            {title}
          </span>
          {badge && (
            <span
              className={cn(
                'rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                badgeVariant === 'accent' && 'bg-brand-gold-900/70 text-brand-gold-300 border border-brand-gold-500/30',
                badgeVariant === 'warning' && 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
                badgeVariant === 'success' && 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
                badgeVariant === 'default' && 'bg-[#1E1710] text-[#AAA399] border border-[#2A2723]',
              )}
            >
              {badge}
            </span>
          )}
        </div>
        <p className="text-xs text-[#AAA399] group-hover:text-[#D3CEC3] line-clamp-1 mt-0.5 leading-normal transition-colors">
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
  const notificationsRef = React.useRef<HTMLDivElement>(null);

  // Close notifications on click outside
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
    }
    if (notificationsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [notificationsOpen]);

  // Sessão do usuário autenticado (Better Auth)
  const { data: session } = useSession();
  const user = session?.user;
  const userName = user?.name || (user?.email ? user.email.split('@')[0] : 'Usuário');
  const firstName = userName.trim().split(' ')[0];

  const userInitials = React.useMemo(() => {
    if (!userName) return 'NP';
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
      'from-purple-600 via-indigo-600 to-amber-600',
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
  const isCadastrosActive = pathname.startsWith('/clientes') || pathname.startsWith('/produtos') || pathname.startsWith('/fornecedores') || pathname.startsWith('/representantes') || pathname.startsWith('/vendedores') || pathname.startsWith('/formas-pagamento');
  const isVendasActive = pathname.startsWith('/pre-venda') || pathname.startsWith('/nfe');
  const isEstoqueActive = pathname.startsWith('/estoque');
  const isFinanceiroActive = pathname.startsWith('/contas-receber') || pathname.startsWith('/contas-pagar') || pathname.startsWith('/comissoes');
  const isCrmActive = pathname.startsWith('/crm');
  const isConfigActive = pathname === '/configuracoes' || pathname.startsWith('/configuracoes/');

  // Permissões do perfil autenticado
  const { canAccessRoute, isAdmin } = usePermissions();

  const showDashboard = true;
  const showClientes = canAccessRoute('/clientes');
  const showProdutos = canAccessRoute('/produtos');
  const showFornecedores = canAccessRoute('/fornecedores');
  const showRepresentantes = canAccessRoute('/representantes');
  const showFormasPagamento = canAccessRoute('/formas-pagamento') || isAdmin;
  const showVendedores = canAccessRoute('/vendedores') || isAdmin;
  const showCadastros = showClientes || showProdutos || showFornecedores || showFormasPagamento || showVendedores;

  const showPreVenda = canAccessRoute('/pre-venda');
  const showNfe = canAccessRoute('/nfe');
  const showVendas = showPreVenda || showNfe;

  const showEstoque = canAccessRoute('/estoque');

  const showContasReceber = canAccessRoute('/contas-receber');
  const showContasPagar = canAccessRoute('/contas-pagar');
  const showComissoes = canAccessRoute('/comissoes') || isAdmin;
  const showFinanceiro = showContasReceber || showContasPagar || showComissoes;

  const showCrm = canAccessRoute('/crm') || isAdmin;
  const showConfig = isAdmin || canAccessRoute('/configuracoes') || canAccessRoute('/admin/usuarios') || canAccessRoute('/admin/perfis') || canAccessRoute('/admin/logs');

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#2A2723] bg-[#090705]/95 backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-16 w-full items-center justify-between px-[3%]">
        
        {/* Brand & Main Navigation (Desktop) */}
        <div className="flex items-center gap-6 lg:gap-8">
          {/* Logo Oficial NARDO PURO */}
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 sm:gap-3 outline-none group focus-visible:ring-2 focus-visible:ring-brand-primary rounded-lg shrink-0"
          >
            <div className="relative flex items-center justify-center transition-all duration-300 group-hover:scale-105 shrink-0">
              <Image
                src="/img/logomarcar_oficial.png"
                alt="Logo NARDO PURO"
                width={48}
                height={48}
                priority
                className="h-10 w-10 sm:h-11 sm:w-11 object-contain drop-shadow-sm"
              />
            </div>
            <div className="flex flex-col min-w-0 shrink-0">
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="font-sans text-base sm:text-lg font-extrabold tracking-tight text-[#F8F5EE] leading-tight">
                  NARDO PURO
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-gold-900/60 border border-brand-gold-500/30 px-2 py-0.5 text-[10px] font-bold text-brand-gold-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-primary" />
                  ERP
                </span>
              </div>
              <span className="text-xs text-[#AAA399] font-medium tracking-wide whitespace-nowrap leading-tight">
                Gestão Empresarial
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
                        'inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all duration-150',
                        isDashboardActive
                          ? 'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40 shadow-xs'
                          : 'text-[#D3CEC3] hover:bg-[#1A1612] hover:text-[#F8F5EE]',
                      )}
                    >
                      <LayoutDashboard
                        size={16}
                        strokeWidth={isDashboardActive ? 2.2 : 1.8}
                        className={isDashboardActive ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                      />
                      <span>Dashboard</span>
                    </Link>
                  </NavigationMenuItem>
                )}

                {/* 2. Cadastros */}
                {showCadastros && (
                  <NavigationMenuItem>
                    <NavigationMenuTrigger
                      className={cn(
                        isCadastrosActive &&
                          'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40 shadow-xs',
                      )}
                    >
                      <Users
                        size={16}
                        className={isCadastrosActive ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                      />
                      <span>Cadastros</span>
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <div className="grid w-[560px] grid-cols-2 gap-2 p-3">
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
                        {showFormasPagamento && (
                          <NavItemCard
                            href="/formas-pagamento"
                            icon={Receipt}
                            title="Formas de Pagamento"
                            description="PIX, cartão, boleto, crediário e outras"
                          />
                        )}
                        {showVendedores && (
                          <NavItemCard
                            href="/vendedores"
                            icon={UserCog}
                            title="Vendedores"
                            description="Equipe de vendas, comissão e vínculo de login"
                          />
                        )}
                      </div>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                )}

                {/* 3. Vendas */}
                {showVendas && (
                  <NavigationMenuItem>
                    <NavigationMenuTrigger
                      className={cn(
                        isVendasActive &&
                          'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40 shadow-xs',
                      )}
                    >
                      <FileText
                        size={16}
                        className={isVendasActive ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                      />
                      <span>Vendas</span>
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <div className="grid w-[520px] grid-cols-2 gap-2 p-3">
                        {showPreVenda && (
                          <NavItemCard
                            href="/pre-venda"
                            icon={FileText}
                            title="Vendas"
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
                          <div className="col-span-2 flex items-center justify-between rounded-lg bg-gradient-to-r from-[#171410] via-[#1D1914] to-[#141210] p-3 border border-brand-gold-500/30">
                            <div>
                              <div className="flex items-center gap-1.5 text-brand-gold-300 font-semibold text-sm">
                                <Sparkles size={14} className="text-brand-gold-400" />
                                <span>Venda Rápida F9</span>
                              </div>
                              <p className="text-xs text-[#AAA399] mt-0.5">
                                Abra um novo orçamento em menos de 10 segundos
                              </p>
                            </div>
                            <Link
                              href="/pre-venda"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-gold-300 hover:text-brand-gold-200 hover:underline whitespace-nowrap"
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
                    <NavigationMenuTrigger
                      className={cn(
                        isEstoqueActive &&
                          'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40 shadow-xs',
                      )}
                    >
                      <Boxes
                        size={16}
                        className={isEstoqueActive ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                      />
                      <span>Estoque</span>
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <div className="grid w-[480px] grid-cols-2 gap-2 p-3">
                        <NavItemCard
                          href="/estoque/posicao"
                          icon={Boxes}
                          title="Posição de Estoque"
                          description="Consulta consolidada de saldos, compras e giro"
                          badge="Novo"
                          badgeVariant="accent"
                        />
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
                        />
                        {showProdutos && (
                          <NavItemCard
                            href="/produtos"
                            icon={Package}
                            title="Entrada de NF-e"
                            description="Importação automática via XML"
                            badge="Desativado"
                            badgeVariant="default"
                            disabled
                          />
                        )}
                      </div>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                )}

                {/* 5. Financeiro */}
                {showFinanceiro && (
                  <NavigationMenuItem>
                    <NavigationMenuTrigger
                      className={cn(
                        isFinanceiroActive &&
                          'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40 shadow-xs',
                      )}
                    >
                      <ArrowDownCircle
                        size={16}
                        className={isFinanceiroActive ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                      />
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
                        {showComissoes && (
                          <NavItemCard
                            href="/comissoes"
                            icon={Award}
                            title="Comissões de Vendas"
                            description="Apuração de comissões por vendedor sobre vendas pagas"
                            badge="Lucro Real"
                            badgeVariant="accent"
                          />
                        )}
                        <NavItemCard
                          href="/dashboard"
                          icon={TrendingUp}
                          title="Fluxo de Caixa"
                          description="Projeções diárias, semanais e DRE"
                        />
                      </div>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                )}

                {/* 6. CRM */}
                {showCrm && (
                  <NavigationMenuItem>
                    <NavigationMenuTrigger
                      className={cn(
                        isCrmActive &&
                          'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40 shadow-xs',
                      )}
                    >
                      <Headphones
                        size={16}
                        className={isCrmActive ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                      />
                      <span>CRM</span>
                    </NavigationMenuTrigger>
                    <NavigationMenuContent className="left-auto right-0">
                      <div className="grid w-[480px] grid-cols-2 gap-2 p-3">
                        <NavItemCard
                          href="/crm"
                          icon={Headphones}
                          title="Atendimentos & OS"
                          description="Chamados técnicos e ordens de serviço"
                          badge="Kanban"
                          badgeVariant="accent"
                        />
                        <NavItemCard
                          href="/crm/agenda"
                          icon={CalendarCheck}
                          title="Agenda"
                          description="Compromissos, reuniões, anotações e tarefas"
                          badge="Pessoal"
                          badgeVariant="accent"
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
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#D3CEC3] transition-colors hover:bg-[#1A1612] hover:text-[#F8F5EE] focus-visible:ring-2 focus-visible:ring-brand-primary cursor-pointer"
            title={theme === 'dark' ? 'Alternar para Modo Claro' : 'Alternar para Modo Escuro'}
            aria-label="Alternar modo escuro"
          >
            {theme === 'dark' ? (
              <Sun size={18} className="text-brand-gold-300 hover:rotate-45 transition-transform" />
            ) : (
              <Moon size={18} className="text-[#D3CEC3]" />
            )}
          </button>

          {/* 2. Notificações Trigger */}
          <div className="relative" ref={notificationsRef}>
            <button
              type="button"
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className={cn(
                'relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-brand-primary cursor-pointer',
                notificationsOpen
                  ? 'bg-brand-gold-500/15 text-brand-gold-300 font-bold border border-brand-gold-500/40 shadow-xs'
                  : 'text-[#D3CEC3] hover:bg-[#1A1612] hover:text-[#F8F5EE]',
              )}
              aria-label="Notificações"
              title="Notificações"
            >
              <Bell size={18} />
            </button>

            {/* Notifications Dropdown Modal */}
            {notificationsOpen && (
              <div className="absolute right-0 top-11 z-50 w-80 sm:w-96 rounded-xl border border-[#2A2723] bg-[#0D0C0A] p-4 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between border-b border-[#2A2723] pb-2.5 mb-3">
                  <div className="flex items-center gap-2">
                    <Bell size={16} className="text-brand-primary" />
                    <h4 className="text-sm font-bold text-[#F8F5EE]">Notificações</h4>
                  </div>
                </div>
                <div className="flex flex-col items-center justify-center py-6 px-4 text-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#141210] border border-[#2A2723] text-[#AAA399] mb-2.5">
                    <BellOff size={18} className="text-[#8A857C]" />
                  </div>
                  <p className="text-xs font-semibold text-[#F8F5EE]">Nenhuma notificação no momento</p>
                  <p className="text-[11px] text-[#8A857C] mt-1 max-w-[240px]">
                    Você está em dia com todas as atualizações e alertas do sistema.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* 3. Configurações Link (Navega para a tela /configuracoes se tiver permissão) */}
          {showConfig && (
            <Link
              href="/configuracoes"
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-brand-primary',
                isConfigActive
                  ? 'bg-brand-gold-500/15 text-brand-gold-300 font-bold border border-brand-gold-500/40 shadow-xs'
                  : 'text-[#D3CEC3] hover:bg-[#1A1612] hover:text-[#F8F5EE]',
              )}
              title="Configurações do Sistema"
              aria-label="Configurações"
            >
              <Settings size={18} />
            </Link>
          )}

          <div className="h-5 w-px bg-[#2A2723] mx-1 hidden sm:block" />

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
                  className="h-9 w-9 rounded-full object-cover shadow-sm ring-2 ring-brand-gold-500/30"
                />
              ) : (
                <div
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr text-white font-extrabold text-xs shadow-sm ring-2 ring-brand-gold-500/30',
                    userAvatarBg,
                  )}
                >
                  {userInitials}
                </div>
              )}
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-[#090705]" />
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-semibold text-[#F8F5EE] tracking-tight leading-tight">
                {firstName}
              </span>
            </div>
          </div>

          {/* 5. Sair / Logout */}
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#AAA399] transition-colors hover:bg-rose-500/15 hover:text-rose-400 focus-visible:ring-2 focus-visible:ring-rose-500 ml-1 cursor-pointer"
            title="Sair do sistema (Logout)"
            aria-label="Sair"
          >
            <LogOut size={18} />
          </button>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            className="flex lg:hidden h-9 w-9 items-center justify-center rounded-lg text-[#D3CEC3] hover:bg-[#1A1612] hover:text-[#F8F5EE] ml-1 cursor-pointer"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Abrir Menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileOpen && (
        <div className="border-t border-[#2A2723] bg-[#090705] lg:hidden max-h-[calc(100vh-4rem)] overflow-y-auto p-4 space-y-4 shadow-2xl">
          <div className="space-y-1">
            {showDashboard && (
              <Link
                href="/dashboard"
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors',
                  isDashboardActive
                    ? 'bg-brand-gold-500/15 text-brand-gold-300 border border-brand-gold-500/40'
                    : 'text-[#D3CEC3] hover:bg-[#1A1612] hover:text-white',
                )}
              >
                <LayoutDashboard
                  size={18}
                  className={isDashboardActive ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                />
                <span>Dashboard</span>
              </Link>
            )}

            {showCadastros && (
              <div className="pt-2">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-brand-gold-400/90">
                  Cadastros
                </p>
                <div className="mt-1 space-y-0.5">
                  {showClientes && (
                    <Link
                      href="/clientes"
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                        pathname.startsWith('/clientes')
                          ? 'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40'
                          : 'text-[#D3CEC3] hover:bg-[#1A1612] hover:text-white',
                      )}
                    >
                      <Users
                        size={16}
                        className={pathname.startsWith('/clientes') ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                      />
                      <span>Clientes</span>
                    </Link>
                  )}
                  {showProdutos && (
                    <Link
                      href="/produtos"
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                        pathname.startsWith('/produtos')
                          ? 'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40'
                          : 'text-[#D3CEC3] hover:bg-[#1A1612] hover:text-white',
                      )}
                    >
                      <Package
                        size={16}
                        className={pathname.startsWith('/produtos') ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                      />
                      <span>Produtos & Peças</span>
                    </Link>
                  )}
                  {showFornecedores && (
                    <Link
                      href="/fornecedores"
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                        pathname.startsWith('/fornecedores')
                          ? 'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40'
                          : 'text-[#D3CEC3] hover:bg-[#1A1612] hover:text-white',
                      )}
                    >
                      <Truck
                        size={16}
                        className={pathname.startsWith('/fornecedores') ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                      />
                      <span>Fornecedores</span>
                    </Link>
                  )}
                  {showFormasPagamento && (
                    <Link
                      href="/formas-pagamento"
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                        pathname.startsWith('/formas-pagamento')
                          ? 'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40'
                          : 'text-[#D3CEC3] hover:bg-[#1A1612] hover:text-white',
                      )}
                    >
                      <Receipt
                        size={16}
                        className={pathname.startsWith('/formas-pagamento') ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                      />
                      <span>Formas de Pagamento</span>
                    </Link>
                  )}
                  {showVendedores && (
                    <Link
                      href="/vendedores"
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                        pathname.startsWith('/vendedores')
                          ? 'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40'
                          : 'text-[#D3CEC3] hover:bg-[#1A1612] hover:text-white',
                      )}
                    >
                      <UserCog
                        size={16}
                        className={pathname.startsWith('/vendedores') ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                      />
                      <span>Vendedores</span>
                    </Link>
                  )}
                </div>
              </div>
            )}

            {showVendas && (
              <div className="pt-2">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-brand-gold-400/90">
                  Vendas
                </p>
                <div className="mt-1 space-y-0.5">
                  {showPreVenda && (
                    <Link
                      href="/pre-venda"
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                        pathname.startsWith('/pre-venda')
                          ? 'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40'
                          : 'text-[#D3CEC3] hover:bg-[#1A1612] hover:text-white',
                      )}
                    >
                      <FileText
                        size={16}
                        className={pathname.startsWith('/pre-venda') ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                      />
                      <span>Vendas</span>
                    </Link>
                  )}
                  {showNfe && (
                    <Link
                      href="/nfe"
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                        pathname.startsWith('/nfe')
                          ? 'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40'
                          : 'text-[#D3CEC3] hover:bg-[#1A1612] hover:text-white',
                      )}
                    >
                      <Receipt
                        size={16}
                        className={pathname.startsWith('/nfe') ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                      />
                      <span>Emissão NF-e</span>
                    </Link>
                  )}
                </div>
              </div>
            )}

            {showEstoque && (
              <div className="pt-2">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-brand-gold-400/90">
                  Estoque
                </p>
                <div className="mt-1 space-y-0.5">
                  <Link
                    href="/estoque/posicao"
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                      pathname === '/estoque/posicao'
                        ? 'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40'
                        : 'text-[#D3CEC3] hover:bg-[#1A1612] hover:text-white',
                    )}
                  >
                    <Boxes
                      size={16}
                      className={pathname === '/estoque/posicao' ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                    />
                    <span>Posição de Estoque</span>
                  </Link>
                  <Link
                    href="/estoque"
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                      pathname === '/estoque'
                        ? 'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40'
                        : 'text-[#D3CEC3] hover:bg-[#1A1612] hover:text-white',
                    )}
                  >
                    <TrendingUp
                      size={16}
                      className={pathname === '/estoque' ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                    />
                    <span>Movimentações de Entrada</span>
                  </Link>
                </div>
              </div>
            )}

            {showFinanceiro && (
              <div className="pt-2">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-brand-gold-400/90">
                  Financeiro
                </p>
                <div className="mt-1 space-y-0.5">
                  {showContasReceber && (
                    <Link
                      href="/contas-receber"
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                        pathname.startsWith('/contas-receber')
                          ? 'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40'
                          : 'text-[#D3CEC3] hover:bg-[#1A1612] hover:text-white',
                      )}
                    >
                      <ArrowDownCircle
                        size={16}
                        className={pathname.startsWith('/contas-receber') ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                      />
                      <span>Contas a Receber</span>
                    </Link>
                  )}
                  {showContasPagar && (
                    <Link
                      href="/contas-pagar"
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                        pathname.startsWith('/contas-pagar')
                          ? 'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40'
                          : 'text-[#D3CEC3] hover:bg-[#1A1612] hover:text-white',
                      )}
                    >
                      <ArrowUpCircle
                        size={16}
                        className={pathname.startsWith('/contas-pagar') ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                      />
                      <span>Contas a Pagar</span>
                    </Link>
                  )}
                  {showComissoes && (
                    <Link
                      href="/comissoes"
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                        pathname.startsWith('/comissoes')
                          ? 'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40'
                          : 'text-[#D3CEC3] hover:bg-[#1A1612] hover:text-white',
                      )}
                    >
                      <Award
                        size={16}
                        className={pathname.startsWith('/comissoes') ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                      />
                      <span>Comissões de Vendas</span>
                    </Link>
                  )}
                </div>
              </div>
            )}

            {showCrm && (
              <div className="pt-2">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-brand-gold-400/90">
                  CRM
                </p>
                <div className="mt-1 space-y-0.5">
                  <Link
                    href="/crm"
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                      pathname === '/crm'
                        ? 'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40'
                        : 'text-[#D3CEC3] hover:bg-[#1A1612] hover:text-white',
                    )}
                  >
                    <Headphones
                      size={16}
                      className={pathname === '/crm' ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                    />
                    <span>Atendimentos & Suporte</span>
                  </Link>
                  <Link
                    href="/crm/agenda"
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                      pathname.startsWith('/crm/agenda')
                        ? 'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40'
                        : 'text-[#D3CEC3] hover:bg-[#1A1612] hover:text-white',
                    )}
                  >
                    <CalendarCheck
                      size={16}
                      className={pathname.startsWith('/crm/agenda') ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                    />
                    <span>Agenda</span>
                  </Link>
                </div>
              </div>
            )}

            {showConfig && (
              <div className="pt-2">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-brand-gold-400/90">
                  Administração
                </p>
                <div className="mt-1 space-y-0.5">
                  <Link
                    href="/configuracoes"
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                      pathname.startsWith('/configuracoes')
                        ? 'bg-brand-gold-500/15 text-brand-gold-300 font-semibold border border-brand-gold-500/40'
                        : 'text-[#D3CEC3] hover:bg-[#1A1612] hover:text-white',
                    )}
                  >
                    <Settings
                      size={16}
                      className={pathname.startsWith('/configuracoes') ? 'text-brand-primary' : 'text-brand-gold-400/80'}
                    />
                    <span>Configurações do Sistema</span>
                  </Link>
                </div>
              </div>
            )}

            {/* Informações do Usuário e Logout no Menu Mobile */}
            <div className="pt-4 mt-3 border-t border-[#2A2723] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr text-white font-extrabold text-xs shadow-sm ring-1 ring-brand-gold-500/30',
                    userAvatarBg,
                  )}
                >
                  {userInitials}
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-[#F8F5EE]">{userName}</span>
                  <span className="text-[10px] text-[#AAA399] truncate max-w-[150px]">
                    {user?.email || 'Conectado'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-lg bg-rose-500/15 border border-rose-500/30 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/25 transition-colors cursor-pointer"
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

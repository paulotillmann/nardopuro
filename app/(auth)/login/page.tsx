'use client';

import { useState, Suspense, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { authClient } from '@/lib/auth/client';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  Zap,
  TrendingUp,
  Sparkles,
  Loader2,
  Crown,
  MessageSquare,
  Building2,
  Clock,
  AlertCircle,
} from 'lucide-react';

const MONTH_DATA = [
  { month: 'Jan', height: 32, highlight: false },
  { month: 'Fev', height: 38, highlight: false },
  { month: 'Mar', height: 45, highlight: false },
  { month: 'Abr', height: 52, highlight: false },
  { month: 'Mai', height: 48, highlight: false },
  { month: 'Jun', height: 62, highlight: false },
  { month: 'Jul', height: 70, highlight: false },
  { month: 'Ago', height: 78, highlight: false },
  { month: 'Set', height: 85, highlight: true },
  { month: 'Out', height: 90, highlight: true },
  { month: 'Nov', height: 96, highlight: true },
  { month: 'Dez', height: 100, highlight: true },
];

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#090705]" />}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = searchParams.get('registered') === 'true';

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = e.currentTarget;
    const formData = new FormData(form);
    const email = String(formData.get('email') || '').trim();
    const password = String(formData.get('password') || '');

    try {
      const { error } = await authClient.signIn.email({
        email,
        password,
        rememberMe,
      });

      if (error) {
        toast.error(error.message || 'Credenciais inválidas. Verifique seu e-mail e senha.');
        setLoading(false);
        return;
      }

      toast.success('Login realizado com sucesso! Redirecionando...');
      window.location.href = '/dashboard';
    } catch (err: any) {
      toast.error(err?.message || 'Ocorreu um erro ao tentar entrar. Tente novamente.');
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setGoogleLoading(true);
    try {
      await authClient.signIn.social({
        provider: 'google',
        callbackURL: '/dashboard',
      });
    } catch (err: any) {
      toast.error('Não foi possível iniciar o login com o Google.');
      setGoogleLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col lg:flex-row bg-[#090705] text-[#1B1916] antialiased selection:bg-[#C7A05D] selection:text-[#090705]">
      {/* ─────────────────────────────────────────────────────────────
          PAINEL ESQUERDO (NARDO PURO — Executive Dark & Gold Branding)
          ───────────────────────────────────────────────────────────── */}
      <div className="relative hidden w-full lg:flex lg:w-[50%] xl:w-[48%] flex-col justify-between overflow-hidden bg-[#090705] p-10 xl:p-14 text-[#F8F5EE] border-r border-[#2A2723]">
        {/* Glows Dourados e Luxuosos com as cores oficiais de NARDO PURO */}
        <div className="pointer-events-none absolute -top-32 -left-32 h-[520px] w-[520px] rounded-full bg-[#C7A05D]/12 blur-[150px]" />
        <div className="pointer-events-none absolute top-1/3 -right-32 h-[450px] w-[450px] rounded-full bg-[#EAC881]/10 blur-[150px]" />
        <div className="pointer-events-none absolute -bottom-32 left-1/4 h-[380px] w-[380px] rounded-full bg-[#7C633D]/20 blur-[130px]" />

        {/* Textura sutil de micro-linhas refinadas */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(199, 160, 93, 0.6) 1px, transparent 0), linear-gradient(to right, rgba(199, 160, 93, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(199, 160, 93, 0.08) 1px, transparent 1px)',
            backgroundSize: '36px 36px, 36px 36px, 36px 36px',
          }}
        />

        {/* Top bar: Brand Logo Oficial com Acabamento Dourado Nobre */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3.5 group cursor-default">
            <div className="relative flex items-center justify-center shrink-0">
              <Image
                src="/img/logomarcar_oficial.png"
                alt="Logo NARDO PURO"
                width={96}
                height={96}
                priority
                className="h-[86px] w-[86px] object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-tight text-2xl font-bold tracking-wider text-[#F8F5EE] leading-tight">
                NARDO <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#EAC881] via-[#C7A05D] to-[#D9B36D]">PURO</span>
              </span>
              <span className="text-[10px] uppercase font-semibold tracking-[0.2em] text-[#C7A05D] flex items-center gap-1.5 mt-0.5">
                <Crown className="h-3 w-3 text-[#EAC881]" />
                Gestão Empresarial
              </span>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#C7A05D]/30 bg-[#171410]/80 px-3.5 py-1 text-xs font-medium text-[#EAC881] backdrop-blur-md shadow-[0_2px_12px_rgba(0,0,0,0.4)]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C7A05D] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#C7A05D]" />
            </span>
            <span className="tracking-wide text-[11px] font-medium">SISTEMA ATIVO</span>
          </div>
        </div>

        {/* Hero headline & description */}
        <div className="relative z-10 my-auto py-6 xl:py-10 space-y-5 xl:space-y-7 max-w-xl">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#C7A05D]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#EAC881] border border-[#C7A05D]/25 backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-[#EAC881]" />
              Excelência & Controle Corporativo
            </div>

            <h1 className="font-tight text-[clamp(1.75rem,2.5vw,3rem)] font-medium leading-[1.16] tracking-tight text-[#F8F5EE]">
              A sofisticação da gestão executiva em sua{' '}
              <span className="font-serif italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#F6EACD] via-[#EAC881] to-[#C7A05D]">
                máxima precisão.
              </span>
            </h1>

            <p className="text-[clamp(0.85rem,0.95vw,1rem)] text-[#AAA399] font-normal leading-relaxed max-w-lg">
              Controle financeiro, fluxo de caixa, estoque, vendas e faturamento reunidos em uma experiência moderna, segura e de alta produtividade.
            </p>
          </div>

          {/* KPI Card Executivo com Borda e Destaque Dourado */}
          <div className="rounded-xl border border-[#312B23] bg-[#141210]/90 p-4 sm:p-5 backdrop-blur-2xl shadow-[0_12px_35px_rgba(0,0,0,0.7)]">
            <div className="grid grid-cols-3 divide-x divide-[#312B23] text-center">
              <div className="px-2">
                <div className="font-tight text-[clamp(1.1rem,1.4vw,1.55rem)] font-bold tracking-tight text-[#F8F5EE] leading-tight">
                  R$ 48M+
                </div>
                <div className="mt-1 text-[clamp(0.65rem,0.72vw,0.75rem)] font-medium text-[#AAA399]">
                  Movimentados
                </div>
              </div>
              <div className="px-2">
                <div className="font-tight text-[clamp(1.1rem,1.4vw,1.55rem)] font-bold tracking-tight text-[#F8F5EE] leading-tight">
                  99.8%
                </div>
                <div className="mt-1 text-[clamp(0.65rem,0.72vw,0.75rem)] font-medium text-[#AAA399]">
                  Eficiência Fiscal
                </div>
              </div>
              <div className="px-2">
                <div className="flex items-center justify-center gap-1 font-tight text-[clamp(1.1rem,1.4vw,1.55rem)] font-bold tracking-tight text-[#F8F5EE] leading-tight">
                  4.9 <span className="text-[#C7A05D] text-[clamp(0.9rem,1.1vw,1.2rem)]">★</span>
                </div>
                <div className="mt-1 text-[clamp(0.65rem,0.72vw,0.75rem)] font-medium text-[#AAA399]">
                  Satisfação
                </div>
              </div>
            </div>
          </div>

          {/* Micro Performance Widget em Tons Dourados */}
          <div className="space-y-2 rounded-xl border border-[#312B23]/80 bg-[#0D0C0A]/80 p-3.5 sm:p-4 backdrop-blur-xl">
            <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider text-[#AAA399]">
              <span className="uppercase flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C7A05D]" />
                Performance Operacional • 12 Meses
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#EAC881]">
                <TrendingUp className="h-3 w-3" /> +34.8%
              </span>
            </div>

            <div className="flex h-12 items-end justify-between gap-1 pt-1.5">
              {MONTH_DATA.map((item, idx) => (
                <div
                  key={idx}
                  className="group relative flex flex-1 flex-col items-center gap-0.5 h-full justify-end"
                >
                  <div
                    style={{ height: `${item.height}%` }}
                    className={`w-full rounded-t-[3px] transition-all duration-300 ease-out group-hover:brightness-125 ${
                      item.highlight
                        ? 'bg-gradient-to-t from-[#A3814C] via-[#C7A05D] to-[#EAC881] shadow-[0_0_10px_rgba(199,160,93,0.35)]'
                        : 'bg-[#2A2723] group-hover:bg-[#3B2E1E]'
                    }`}
                  />
                  <div className="absolute -top-6 opacity-0 group-hover:opacity-100 transition-opacity bg-[#141210] border border-[#C7A05D]/40 text-[9px] text-[#F8F5EE] px-1.5 py-0.5 rounded shadow-lg pointer-events-none whitespace-nowrap z-20">
                    {item.month}: {item.height}%
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between text-[10px] font-medium text-[#8A857C] pt-1">
              <span>Jan</span>
              <span>Abr</span>
              <span>Jul</span>
              <span>Out / Dez</span>
            </div>
          </div>
        </div>

        {/* Left Footer info */}
        <div className="relative z-10 flex items-center justify-between pt-4 text-xs text-[#8A857C] border-t border-[#2A2723]">
          <span>© {new Date().getFullYear()} NARDO PURO. Todos os direitos reservados.</span>
          <span className="font-mono text-[11px] text-[#C7A05D]">v2.4 Enterprise Cloud</span>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          PAINEL DIREITO (Formulário Limpo, Acessível e Confortável)
          ───────────────────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col justify-between bg-[#F7F6F2] px-6 py-10 sm:px-12 md:px-16 lg:px-16 xl:px-24">
        {/* Mobile Header (Shown on small screens) */}
        <div className="flex items-center justify-between lg:hidden mb-8">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center shrink-0">
              <Image
                src="/img/logomarcar_oficial.png"
                alt="Logo NARDO PURO"
                width={48}
                height={48}
                priority
                className="h-11 w-11 object-contain rounded-lg"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-tight text-xl font-bold text-[#1B1916] leading-tight">
                NARDO <span className="text-[#C7A05D]">PURO</span>
              </span>
              <span className="text-[10px] uppercase font-semibold text-[#8A857C] tracking-wider">
                Gestão Empresarial
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF6EA] px-2.5 py-1 text-xs font-semibold text-[#7C633D] border border-[#ECD49C]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C7A05D] animate-pulse" />
            Online
          </span>
        </div>

        {/* Top spacer on desktop to balance vertical layout */}
        <div className="hidden lg:block h-6" />

        {/* Form Container (Card Branco Elegante) */}
        <div className="mx-auto w-full max-w-[440px] bg-white rounded-2xl border border-[#E4E0D8] p-8 sm:p-10 shadow-sm shadow-[#1B1916]/5 space-y-7">
          {/* Header */}
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#A3814C]">
              <Building2 className="w-3.5 h-3.5 text-[#C7A05D]" />
              Painel de Acesso
            </div>
            <h2 className="font-tight text-2xl sm:text-3xl font-bold tracking-tight text-[#1B1916]">
              Bem-vindo de volta
            </h2>
            <p className="text-sm text-[#625E57] font-normal">
              Informe suas credenciais para gerenciar sua empresa.
            </p>
          </div>

          {/* Alerta Informativo de Conta Pendente */}
          {registered && (
            <div className="flex items-start gap-3 rounded-xl border border-[#ECD49C] bg-[#FBF6EA] p-3.5 text-xs text-[#7C633D] animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C7A05D]/20 text-[#A3814C]">
                <Clock className="h-3.5 w-3.5" />
              </div>
              <div className="space-y-0.5">
                <p className="font-bold text-[#1B1916]">Cadastro realizado com sucesso!</p>
                <p className="text-[11px] text-[#625E57] leading-relaxed">
                  Sua conta foi criada e está <strong>aguardando liberação de acesso</strong> por um Administrador.
                </p>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={onSubmit} className="space-y-5">
            {/* Campo E-mail */}
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-[12px] font-semibold text-[#1B1916]"
              >
                E-mail Corporativo
              </label>
              <div className="relative rounded-lg transition-all">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#8A857C]">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="seu@nardopuro.com.br"
                  className="w-full rounded-lg border border-[#E4E0D8] bg-[#F7F6F2] py-2.5 pl-10 pr-4 text-sm font-medium text-[#1B1916] placeholder:text-[#AAA59B] transition-colors duration-150 focus:border-[#C7A05D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C7A05D]/20"
                />
              </div>
            </div>

            {/* Campo Senha */}
            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="block text-[12px] font-semibold text-[#1B1916]"
              >
                Senha de Acesso
              </label>
              <div className="relative rounded-lg transition-all">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#8A857C]">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-[#E4E0D8] bg-[#F7F6F2] py-2.5 pl-10 pr-11 text-sm font-medium text-[#1B1916] placeholder:text-[#AAA59B] transition-colors duration-150 focus:border-[#C7A05D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C7A05D]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#8A857C] hover:text-[#1B1916] transition-colors focus:outline-none cursor-pointer"
                  aria-label={showPassword ? 'Ocultar senha' : 'Exibir senha'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Opções: Lembrar de mim & Recuperação de senha */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <Checkbox
                  id="remember"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(Boolean(checked))}
                />
                <span className="text-xs font-medium text-[#625E57] hover:text-[#1B1916] transition-colors">
                  Lembrar de mim
                </span>
              </label>

              <a
                href="#esqueci-senha"
                onClick={(e) => {
                  e.preventDefault();
                  toast.info('Instruções de redefinição serão enviadas ao seu e-mail cadastrado.');
                }}
                className="text-xs font-semibold text-[#A3814C] hover:text-[#7C633D] transition-colors hover:underline"
              >
                Esqueceu a senha?
              </a>
            </div>

            {/* Botão Principal: Entrar (Dourado Nobre NARDO PURO com contraste excelente) */}
            <button
              type="submit"
              disabled={loading || googleLoading}
              className="relative group w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#C7A05D] via-[#D9B36D] to-[#C7A05D] py-3 px-4 text-sm font-bold text-[#17130D] shadow-md shadow-[#C7A05D]/20 hover:brightness-105 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer border border-[#EAC881]/50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#17130D]" />
                  <span>Acessando painel...</span>
                </>
              ) : (
                <span>Entrar no Sistema</span>
              )}
            </button>
          </form>

          {/* Divisor "ou" */}
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E4E0D8]" />
            </div>
            <div className="relative bg-white px-3 text-[11px] font-medium uppercase tracking-wider text-[#8A857C]">
              ou
            </div>
          </div>

          {/* Botão Google OAuth */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading || googleLoading}
            className="w-full flex items-center justify-center gap-3 rounded-lg border border-[#E4E0D8] bg-white py-2.5 px-4 text-sm font-semibold text-[#1B1916] shadow-xs hover:bg-[#F7F6F2] hover:border-[#D3CEC3] active:bg-[#ECE9E2] transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {googleLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#625E57]" />
            ) : (
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98Z"
                />
              </svg>
            )}
            <span>Continuar com Google</span>
          </button>

          {/* Link para criar conta */}
          <p className="text-center text-xs text-[#625E57]">
            Ainda não tem acesso?{' '}
            <Link
              href="/registro"
              className="font-semibold text-[#A3814C] hover:text-[#7C633D] transition-colors hover:underline cursor-pointer"
            >
              Registrar novo usuário
            </Link>
          </p>
        </div>

        {/* Footer: Selos de Segurança e Suporte */}
        <div className="mt-8 border-t border-[#E4E0D8] pt-6 space-y-4 max-w-[440px] mx-auto w-full">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] font-medium text-[#8A857C]">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#2E7D5B]" />
              <span>256-bit SSL</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#2E7D5B]" />
              <span>SOC 2 Type II</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-[#C7A05D]" />
              <span>99.9% Uptime SLA</span>
            </div>
          </div>

          {/* Card de Contato Suporte / Desenvolvimento */}
          <div className="rounded-xl border border-[#E4E0D8] bg-white p-3 flex items-center justify-between gap-3 text-xs shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="relative w-[38px] h-[38px] flex items-center justify-center shrink-0">
                <Image
                  src="/img/logo_technocode-black.png"
                  alt="TECHNOCODE"
                  width={38}
                  height={38}
                  className="object-contain w-full h-full"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-[#1B1916] text-[11px] leading-tight">
                  TECHNOCODE Sistemas
                </span>
                <span className="text-[10px] text-[#625E57]">
                  Analista de TI: <strong className="text-[#1B1916] font-semibold">Paulo Tillmann</strong>
                </span>
              </div>
            </div>
            <a
              href="https://wa.me/5534988322462?text=Ol%C3%A1%20Paulo%2C%20gostaria%20de%20um%20or%C3%A7amento%20de%20desenvolvimento"
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2E7D5B] hover:bg-[#256348] text-white text-[11px] font-semibold transition-all shadow-xs"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>(34) 98832-2462</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

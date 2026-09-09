'use client';

import { useState, type FormEvent } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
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
  Cpu,
  Code2,
  MessageSquare,
} from 'lucide-react';

const MONTH_DATA = [
  { month: 'Jan', height: 28, highlight: false },
  { month: 'Fev', height: 35, highlight: false },
  { month: 'Mar', height: 42, highlight: false },
  { month: 'Abr', height: 50, highlight: false },
  { month: 'Mai', height: 46, highlight: false },
  { month: 'Jun', height: 60, highlight: false },
  { month: 'Jul', height: 68, highlight: false },
  { month: 'Ago', height: 75, highlight: false },
  { month: 'Set', height: 82, highlight: true },
  { month: 'Out', height: 88, highlight: true },
  { month: 'Nov', height: 94, highlight: true },
  { month: 'Dez', height: 100, highlight: true },
];

export default function LoginPage() {
  const router = useRouter();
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
        toast.error(error.message ?? 'Credenciais inválidas. Verifique seu e-mail e senha.');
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
    <div className="flex min-h-screen w-full flex-col lg:flex-row bg-[#050811] text-fg-primary antialiased selection:bg-[#00e5ff] selection:text-black">
      {/* ─────────────────────────────────────────────────────────────
          PAINEL ESQUERDO (Cyber-Tech Dark Hero / Inspirado na Logo)
          ───────────────────────────────────────────────────────────── */}
      <div className="relative hidden w-full lg:flex lg:w-[48%] xl:w-[46%] flex-col justify-between overflow-hidden bg-[#050811] p-10 xl:p-14 text-white border-r border-sky-500/10">
        {/* Glows com as cores da logomarca: Ciano Neon (#00e5ff) e Azul Tecnológico (#38bdf8 / #0284c7) */}
        <div className="pointer-events-none absolute -top-28 -left-28 h-[480px] w-[480px] rounded-full bg-[#00e5ff]/15 blur-[140px]" />
        <div className="pointer-events-none absolute top-1/3 -right-28 h-[420px] w-[420px] rounded-full bg-[#38bdf8]/15 blur-[140px]" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-[350px] w-[350px] rounded-full bg-[#0284c7]/25 blur-[120px]" />

        {/* Textura sutil de micro-circuitos / grid tecnológico */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(0, 229, 255, 0.4) 1px, transparent 0), linear-gradient(to right, rgba(0, 229, 255, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 229, 255, 0.05) 1px, transparent 1px)',
            backgroundSize: '32px 32px, 32px 32px, 32px 32px',
          }}
        />

        {/* Top bar: Brand Logo Oficial com Brilho Neon */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-4 group cursor-default">
            <div className="relative flex items-center justify-center transition-all duration-300 group-hover:scale-105">
              <Image
                src="/img/logo_tiinformatica.png"
                alt="Logo TIinformatica"
                width={70}
                height={70}
                priority
                className="h-[68px] w-[68px] object-contain drop-shadow-[0_0_20px_rgba(0,229,255,0.6)]"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-display text-3xl font-bold tracking-tight text-white leading-tight">
                TI<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00e5ff] via-[#38bdf8] to-[#60a5fa]">informatica</span>
              </span>
              <span className="text-xs uppercase font-bold tracking-widest text-sky-400/90 flex items-center gap-1.5 mt-0.5">
                <Cpu className="h-3.5 w-3.5 text-[#00e5ff]" />
                ERP Enterprise
              </span>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-950/40 px-3.5 py-1 text-xs font-medium text-[#38bdf8] backdrop-blur-md shadow-[0_0_15px_rgba(0,229,255,0.15)]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00e5ff] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#00e5ff]" />
            </span>
            <span className="tracking-wide">ERP CLOUD • ONLINE</span>
          </div>
        </div>

        {/* Hero headline & description */}
        <div className="relative z-10 my-auto py-4 xl:py-8 space-y-4 xl:space-y-6 max-w-xl">
          <div className="space-y-2.5 sm:space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-[5px] bg-sky-500/10 px-2 py-0.5 text-[clamp(0.575rem,0.68vw,0.6875rem)] font-semibold uppercase tracking-wider text-sky-300 border border-sky-500/25 backdrop-blur-sm">
              <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-[#00e5ff]" />
              Alta Performance & Gestão 360°
            </div>

            <h1 className="font-tight text-[clamp(1.55rem,2.25vw,2.65rem)] font-medium leading-[1.18] tracking-tight text-white">
              Sua empresa,{' '}
              <span className="font-serif italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#00f2fe] via-[#38bdf8] to-[#60a5fa]">
                totalmente
              </span>{' '}
              sob controle.
            </h1>

            <p className="text-[clamp(0.8rem,0.85vw,0.95rem)] text-slate-300 font-normal leading-relaxed max-w-md">
              Métricas financeiras em tempo real, emissão fiscal automatizada e controle de estoque com a velocidade e estabilidade que o seu negócio exige.
            </p>
          </div>

          {/* Stats / KPI Card (Proporção compacta e fluida) */}
          <div className="rounded-xl sm:rounded-2xl border border-sky-500/20 bg-slate-900/40 p-2.5 sm:p-[clamp(0.65rem,0.95vw,1rem)] backdrop-blur-2xl shadow-[0_10px_35px_rgba(0,0,0,0.6)]">
            <div className="grid grid-cols-3 divide-x divide-sky-500/15 text-center">
              <div className="px-1">
                <div className="font-display text-[clamp(1rem,1.3vw,1.45rem)] font-bold tracking-tight text-white leading-tight">
                  R$ 48M+
                </div>
                <div className="mt-0.5 text-[clamp(0.6rem,0.68vw,0.72rem)] font-medium text-sky-300/70">
                  Gerenciados
                </div>
              </div>
              <div className="px-1">
                <div className="font-display text-[clamp(1rem,1.3vw,1.45rem)] font-bold tracking-tight text-white leading-tight">
                  15.4k+
                </div>
                <div className="mt-0.5 text-[clamp(0.6rem,0.68vw,0.72rem)] font-medium text-sky-300/70">
                  Usuários Ativos
                </div>
              </div>
              <div className="px-1">
                <div className="flex items-center justify-center gap-1 font-display text-[clamp(1rem,1.3vw,1.45rem)] font-bold tracking-tight text-white leading-tight">
                  4.9 <span className="text-[#00e5ff] text-[clamp(0.85rem,1vw,1.1rem)]">★</span>
                </div>
                <div className="mt-0.5 text-[clamp(0.6rem,0.68vw,0.72rem)] font-medium text-sky-300/70">
                  Avaliação
                </div>
              </div>
            </div>
          </div>

          {/* Micro Performance Bar Chart Widget (Proporção compacta e fluida) */}
          <div className="space-y-1 sm:space-y-1.5 rounded-xl border border-sky-500/15 bg-slate-950/40 p-2.5 sm:p-[clamp(0.6rem,0.85vw,0.9rem)] backdrop-blur-xl">
            <div className="flex items-center justify-between text-[clamp(0.55rem,0.64vw,0.6875rem)] font-semibold tracking-wider text-slate-400">
              <span className="uppercase flex items-center gap-1">
                <span className="h-1 w-1 rounded-full bg-[#00e5ff]" />
                Desempenho Comercial • 12 Meses
              </span>
              <span className="inline-flex items-center gap-0.5 font-semibold text-[#00e5ff]">
                <TrendingUp className="h-2.5 w-2.5" /> +34.2%
              </span>
            </div>

            <div className="flex h-[clamp(2.2rem,2.8vw,3.2rem)] items-end justify-between gap-1 pt-1">
              {MONTH_DATA.map((item, idx) => (
                <div
                  key={idx}
                  className="group relative flex flex-1 flex-col items-center gap-0.5 h-full justify-end"
                >
                  {/* Bar */}
                  <div
                    style={{ height: `${item.height}%` }}
                    className={`w-full rounded-t-[2px] transition-all duration-500 ease-out group-hover:brightness-125 ${
                      item.highlight
                        ? 'bg-gradient-to-t from-[#0284c7] via-[#00e5ff] to-[#38bdf8] shadow-[0_0_8px_rgba(0,229,255,0.45)]'
                        : 'bg-slate-700/50 group-hover:bg-slate-600'
                    }`}
                  />
                  {/* Tooltip on hover */}
                  <div className="absolute -top-5 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 border border-sky-500/30 text-[8px] text-white px-1.5 py-0.5 rounded shadow-lg pointer-events-none whitespace-nowrap z-20">
                    {item.month}: {item.height}%
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between text-[clamp(0.5rem,0.58vw,0.625rem)] font-medium text-slate-500 pt-0.5">
              <span>Jan</span>
              <span>Abr</span>
              <span>Jul</span>
              <span>Out / Dez</span>
            </div>
          </div>
        </div>

        {/* Left Footer info: TECHNOCODE & Copyright */}
        <div className="relative z-10 flex flex-col gap-3 pt-3 border-t border-sky-500/15">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative w-8 h-8 rounded-lg bg-white/5 border border-white/10 p-1 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(0,229,255,0.15)]">
                <Image
                  src="/img/technocode-logo-white.png"
                  alt="TECHNOCODE Logo"
                  width={32}
                  height={32}
                  className="object-contain w-full h-full drop-shadow-[0_0_6px_rgba(255,255,255,0.4)]"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-white tracking-wide">
                  TECHNOCODE Desenvolvimento
                </span>
                <span className="text-[10px] text-slate-400">
                  Paulo Tillmann • (34) 98832-2462
                </span>
              </div>
            </div>
            <a
              href="https://wa.me/5534988322462?text=Ol%C3%A1%20Paulo%2C%20gostaria%20de%20um%20or%C3%A7amento%20de%20desenvolvimento"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#00e5ff] hover:text-white transition-colors"
            >
              <MessageSquare className="w-3 h-3" />
              <span>WhatsApp</span>
            </a>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-white/5">
            <span>© {new Date().getFullYear()} TIinformatica Tecnologia.</span>
            <span className="font-mono text-sky-400/60">v2.4 Enterprise Cloud</span>
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          PAINEL DIREITO (Formulário de Autenticação)
          ───────────────────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col justify-between bg-white px-6 py-10 sm:px-12 md:px-16 lg:px-16 xl:px-24">
        {/* Mobile Header (Shown on small screens) */}
        <div className="flex items-center justify-between lg:hidden mb-8">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center">
              <Image
                src="/img/logo_tiinformatica.png"
                alt="Logo TIinformatica"
                width={56}
                height={56}
                priority
                className="h-12 w-12 object-contain drop-shadow-[0_0_12px_rgba(0,229,255,0.4)]"
              />
            </div>
            <span className="font-display text-2xl font-bold text-slate-900 leading-tight">
              TI<span className="text-[#0284c7]">informatica</span>
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700 border border-sky-200">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0284c7] animate-pulse" />
            Online
          </span>
        </div>

        {/* Top spacer on desktop to balance vertical layout */}
        <div className="hidden lg:block h-6" />

        {/* Form Container */}
        <div className="mx-auto w-full max-w-[420px] space-y-7">
          {/* Header */}
          <div className="space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Bem-vindo de volta
            </h2>
            <p className="text-sm sm:text-base text-slate-500 font-normal">
              Acesse sua conta para entrar no ERP.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={onSubmit} className="space-y-5">
            {/* Campo E-mail */}
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="block text-[11px] font-bold tracking-wider text-slate-600 uppercase"
              >
                E-mail Corporativo
              </label>
              <div className="relative rounded-xl transition-all">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="seu@tiinformatica.com.br"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-black focus:bg-white focus:outline-none focus:ring-0"
                />
              </div>
            </div>

            {/* Campo Senha */}
            <div className="space-y-2">
              <label
                htmlFor="password"
                className="block text-[11px] font-bold tracking-wider text-slate-600 uppercase"
              >
                Senha de Acesso
              </label>
              <div className="relative rounded-xl transition-all">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-11 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-black focus:bg-white focus:outline-none focus:ring-0"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-700 transition-colors focus:outline-none cursor-pointer"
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
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <Checkbox
                  id="remember"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(Boolean(checked))}
                  className="data-[state=checked]:bg-[#0284c7] data-[state=checked]:border-[#0284c7]"
                />
                <span className="text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors">
                  Lembrar de mim
                </span>
              </label>

              <a
                href="#esqueci-senha"
                onClick={(e) => {
                  e.preventDefault();
                  toast.info('Instruções de redefinição serão enviadas ao seu e-mail cadastrado.');
                }}
                className="text-xs font-semibold text-[#0284c7] hover:text-[#0369a1] transition-colors hover:underline"
              >
                Esqueceu a senha?
              </a>
            </div>

            {/* Botão Principal: Entrar (12pt, midnight tech com brilho de borda no hover) */}
            <button
              type="submit"
              disabled={loading || googleLoading}
              className="relative group w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0a0f1d] via-[#111827] to-[#0a0f1d] py-3.5 px-4 text-[12pt] font-semibold text-white border border-slate-800 shadow-md shadow-slate-950/20 hover:border-sky-500/50 hover:shadow-[0_0_20px_rgba(0,229,255,0.2)] active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
                  <span>Acessando painel...</span>
                </>
              ) : (
                <span>Entrar</span>
              )}
            </button>
          </form>

          {/* Divisor "ou" */}
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative bg-white px-3 text-xs font-medium uppercase tracking-wider text-slate-400">
              ou
            </div>
          </div>

          {/* Botão Google OAuth */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading || googleLoading}
            className="w-full flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-3 px-4 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 hover:border-slate-300 active:bg-slate-100 transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {googleLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-slate-600" />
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

          {/* Link para criar conta / demonstração */}
          <p className="text-center text-xs sm:text-sm text-slate-500">
            Ainda não tem acesso?{' '}
            <button
              type="button"
              onClick={() =>
                toast.info('Solicitação de demonstração aberta. Fale com nosso time comercial.')
              }
              className="font-semibold text-[#0284c7] hover:text-[#0369a1] transition-colors hover:underline cursor-pointer"
            >
              Criar conta gratuita
            </button>
          </p>
        </div>

        {/* Footer: Selos de Segurança e Publicidade TECHNOCODE */}
        <div className="mt-8 border-t border-slate-100 pt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] font-medium text-slate-400">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0284c7]" />
              <span>256-bit SSL</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#0284c7]" />
              <span>SOC 2 Type II</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-[#0284c7]" />
              <span>99.9% Uptime</span>
            </div>
          </div>

          {/* Card Publicidade TECHNOCODE no rodapé do formulário */}
          <div className="rounded-xl border border-slate-200/90 bg-slate-50/90 p-3 flex items-center justify-between gap-3 text-xs shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="relative w-8 h-8 bg-slate-900 rounded-lg p-1 flex items-center justify-center shrink-0 shadow-sm">
                <Image
                  src="/img/technocode-logo-white.png"
                  alt="TECHNOCODE"
                  width={30}
                  height={30}
                  className="object-contain w-full h-full"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-slate-900 text-[11px] leading-tight">
                  TECHNOCODE Desenvolvimento de Sistemas
                </span>
                <span className="text-[10px] text-slate-500">
                  Analista de TI: <strong className="text-slate-700 font-semibold">Paulo Tillmann</strong> • (34) 98832-2462
                </span>
              </div>
            </div>
            <a
              href="https://wa.me/5534988322462?text=Ol%C3%A1%20Paulo%2C%20gostaria%20de%20um%20or%C3%A7amento%20de%20desenvolvimento"
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition-all shadow-xs"
            >
              <MessageSquare className="w-3 h-3" />
              <span>Contato</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState, type FormEvent, Suspense } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { authClient } from '@/lib/auth/client';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Smartphone,
  Sparkles,
  Loader2,
  ShieldCheck,
  Cpu,
  ArrowRight,
} from 'lucide-react';

function MobileLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/mobile/dashboard';

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = e.currentTarget;
    const formData = new FormData(form);
    const email = String(formData.get('email') || '').trim();
    const password = String(formData.get('password') || '');

    if (!email || !password) {
      toast.error('Informe seu e-mail e senha para continuar.');
      setLoading(false);
      return;
    }

    try {
      const { error } = await authClient.signIn.email({
        email,
        password,
        rememberMe,
      });

      if (error) {
        toast.error(error.message ?? 'Credenciais inválidas. Verifique seus dados.');
        setLoading(false);
        return;
      }

      toast.success('Login realizado com sucesso!');
      window.location.href = redirectUrl;
    } catch (err: any) {
      toast.error(err?.message || 'Ocorreu um erro ao tentar entrar. Tente novamente.');
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col justify-between bg-[#050811] text-white selection:bg-[#00e5ff] selection:text-black overflow-x-hidden">
      {/* Background Glows Cyber-Tech */}
      <div className="pointer-events-none fixed -top-24 -right-24 h-72 w-72 rounded-full bg-[#00e5ff]/15 blur-[100px]" />
      <div className="pointer-events-none fixed top-1/2 -left-28 h-80 w-80 rounded-full bg-[#0284c7]/20 blur-[110px]" />
      <div className="pointer-events-none fixed -bottom-20 right-0 h-64 w-64 rounded-full bg-[#38bdf8]/10 blur-[90px]" />

      {/* Grid Pattern sutil */}
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(0, 229, 255, 0.4) 1px, transparent 0), linear-gradient(to right, rgba(0, 229, 255, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 229, 255, 0.05) 1px, transparent 1px)',
          backgroundSize: '24px 24px, 24px 24px, 24px 24px',
        }}
      />

      {/* Top Header Mobile */}
      <header className="relative z-10 w-full px-5 pt-7 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center shadow-[0_0_12px_rgba(0,229,255,0.2)]">
            <Smartphone className="h-4 w-4 text-[#00e5ff]" />
          </div>
          <span className="text-[11px] font-bold tracking-widest uppercase text-sky-300/80">
            Acesso Mobile
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-950/50 px-2.5 py-0.5 text-[10px] font-medium text-[#38bdf8] backdrop-blur-md">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00e5ff] opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#00e5ff]" />
          </span>
          <span>ONLINE</span>
        </div>
      </header>

      {/* Main Content Card */}
      <main className="relative z-10 flex-1 flex flex-col justify-center px-5 py-4 max-w-md w-full mx-auto">
        {/* Brand / Logo Section */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="relative mb-3.5 group">
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-[#00e5ff] to-[#0284c7] opacity-30 blur-md group-hover:opacity-60 transition duration-500" />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-[#0a0f1d] border border-sky-500/30 shadow-2xl p-2.5">
              <Image
                src="/img/logo_tiinformatica.png"
                alt="Logo TIinformatica"
                width={64}
                height={64}
                priority
                className="h-full w-full object-contain drop-shadow-[0_0_15px_rgba(0,229,255,0.5)]"
              />
            </div>
          </div>

          <h1 className="font-display text-2xl font-bold tracking-tight text-white flex items-center gap-1">
            TI<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00e5ff] via-[#38bdf8] to-[#60a5fa]">informatica</span>
          </h1>
          <p className="text-xs text-sky-200/70 font-medium mt-0.5 flex items-center gap-1">
            <Cpu className="h-3 w-3 text-[#00e5ff]" />
            Portal de Atendimentos & Ordens de Serviço
          </p>
        </div>

        {/* Login Form Box */}
        <div className="rounded-2xl border border-sky-500/20 bg-[#0a0f1d]/90 p-5 sm:p-6 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
          <div className="mb-5 text-left">
            <h2 className="text-lg font-semibold text-white">Entrar na sua conta</h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Digite seu e-mail e senha cadastrados para acessar.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1.5 text-left">
              <label htmlFor="mobile-email" className="text-xs font-semibold text-zinc-300">
                E-mail
              </label>
              <div className="relative flex items-center">
                <div className="pointer-events-none absolute left-3.5 flex items-center text-zinc-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  id="mobile-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  autoComplete="email"
                  required
                  placeholder="seu.email@empresa.com"
                  className="w-full rounded-xl border border-zinc-800 bg-[#050811]/90 py-3 pl-10 pr-3 text-sm text-white placeholder-zinc-500 transition-colors focus:border-[#00e5ff] focus:outline-none focus:ring-2 focus:ring-[#00e5ff]/20"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5 text-left">
              <div className="flex items-center justify-between">
                <label htmlFor="mobile-password" className="text-xs font-semibold text-zinc-300">
                  Senha
                </label>
              </div>
              <div className="relative flex items-center">
                <div className="pointer-events-none absolute left-3.5 flex items-center text-zinc-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="mobile-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-zinc-800 bg-[#050811]/90 py-3 pl-10 pr-11 text-sm text-white placeholder-zinc-500 transition-colors focus:border-[#00e5ff] focus:outline-none focus:ring-2 focus:ring-[#00e5ff]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Exibir senha'}
                  className="absolute right-2.5 flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:text-white transition-colors active:scale-95"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Remember me */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <Checkbox
                  id="rememberMe"
                  checked={rememberMe}
                  onCheckedChange={(c) => setRememberMe(!!c)}
                  className="border-zinc-700 data-[state=checked]:bg-[#00e5ff] data-[state=checked]:border-[#00e5ff] data-[state=checked]:text-black"
                />
                <span className="text-xs text-zinc-400">Lembrar meu acesso</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="relative group w-full mt-2 flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00e5ff] via-[#38bdf8] to-[#0284c7] font-semibold text-black shadow-[0_0_20px_rgba(0,229,255,0.35)] transition-all duration-200 active:scale-[0.98] disabled:opacity-70 disabled:pointer-events-none cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-black" />
                  <span className="text-sm font-bold">Autenticando...</span>
                </>
              ) : (
                <>
                  <span className="text-sm font-bold">Entrar no Sistema</span>
                  <ArrowRight className="h-4 w-4 text-black transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>

          {/* Security badge */}
          <div className="mt-5 pt-4 border-t border-zinc-800/80 flex items-center justify-center gap-1.5 text-[11px] text-zinc-400">
            <ShieldCheck className="h-3.5 w-3.5 text-[#00e5ff]" />
            <span>Ambiente seguro com criptografia de ponta a ponta</span>
          </div>
        </div>
      </main>

      {/* Mobile Footer */}
      <footer className="relative z-10 w-full px-5 py-4 text-center">
        <p className="text-[11px] text-zinc-500">
          TIinformatica ERP &copy; {new Date().getFullYear()} • Versão Mobile
        </p>
      </footer>
    </div>
  );
}

export default function MobileLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#050811] flex items-center justify-center text-white">
          <Loader2 className="h-8 w-8 animate-spin text-[#00e5ff]" />
        </div>
      }
    >
      <MobileLoginContent />
    </Suspense>
  );
}

'use client';

import { useState, type FormEvent, Suspense } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { authClient } from '@/lib/auth/client';
import { useTheme } from '@/components/providers/theme-provider';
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
  ArrowRight,
  Sun,
  Moon,
} from 'lucide-react';

function MobileLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/mobile/dashboard';
  const { theme, toggle } = useTheme();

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

      toast.success('Acesso autorizado! Bem-vindo(a).');
      window.location.href = redirectUrl;
    } catch (err: any) {
      toast.error(err?.message || 'Ocorreu um erro ao tentar entrar. Tente novamente.');
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col justify-between bg-[#F7F6F2] dark:bg-[#090705] text-[#1B1916] dark:text-[#F8F5EE] selection:bg-[#C7A05D] selection:text-[#090705] overflow-x-hidden transition-colors duration-200">
      {/* Background Glows */}
      <div className="pointer-events-none fixed -top-24 -right-24 h-72 w-72 rounded-full bg-[#C7A05D]/15 dark:bg-[#C7A05D]/20 blur-[100px]" />
      <div className="pointer-events-none fixed top-1/2 -left-28 h-80 w-80 rounded-full bg-[#EAC881]/10 dark:bg-[#A3814C]/15 blur-[110px]" />
      <div className="pointer-events-none fixed -bottom-20 right-0 h-64 w-64 rounded-full bg-[#C7A05D]/10 dark:bg-[#C7A05D]/10 blur-[90px]" />

      {/* Top Header Mobile */}
      <header className="relative z-10 w-full px-5 pt-7 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-[#FBF6EA] dark:bg-[#C7A05D]/15 border border-[#C7A05D]/30 flex items-center justify-center shadow-xs">
            <Smartphone className="h-4 w-4 text-[#A3814C] dark:text-[#EAC881]" />
          </div>
          <span className="text-[11px] font-bold tracking-widest uppercase text-[#7C633D] dark:text-[#EAC881]/90">
            Acesso Mobile
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Botão de Tema no Login */}
          <button
            type="button"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Alternar para Modo Claro' : 'Alternar para Modo Escuro'}
            title={theme === 'dark' ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white dark:bg-[#1D1914] border border-[#E4E0D8] dark:border-[#312B23] text-[#625E57] dark:text-[#AAA59B] hover:text-[#C7A05D] dark:hover:text-[#EAC881] transition-all active:scale-95 cursor-pointer shadow-xs"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[#EAC881]" />
            ) : (
              <Moon className="h-4 w-4 text-[#C7A05D]" />
            )}
          </button>
        </div>
      </header>

      {/* Main Content Card */}
      <main className="relative z-10 flex-1 flex flex-col justify-center px-5 py-4 max-w-md w-full mx-auto">
        {/* Brand / Logo Section */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="relative mb-3.5 group">
            <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-[#C7A05D] to-[#EAC881] opacity-30 dark:opacity-40 blur-md group-hover:opacity-60 transition duration-500" />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-[#090705] border border-[#C7A05D]/40 shadow-xl p-2">
              <Image
                src="/img/logomarcar_oficial.png"
                alt="Logo NARDO PURO"
                width={64}
                height={64}
                priority
                className="h-full w-full object-contain"
              />
            </div>
          </div>

          <h1 className="font-serif text-2xl font-bold tracking-wide text-[#1B1916] dark:text-[#F8F5EE]">
            NARDO <span className="text-[#C7A05D] dark:text-[#EAC881]">PURO</span>
          </h1>
          <p className="text-xs text-[#625E57] dark:text-[#AAA59B] font-semibold mt-0.5 tracking-wider uppercase">
            Portal Comercial & Gestão de Vendas
          </p>
        </div>

        {/* Login Form Box */}
        <div className="rounded-3xl border border-[#E4E0D8] dark:border-[#312B23] bg-white/95 dark:bg-[#141210]/95 p-6 backdrop-blur-xl shadow-lg dark:shadow-[0_8px_32px_rgba(0,0,0,0.6)] transition-colors">
          <div className="mb-5 text-left">
            <h2 className="text-lg font-bold text-[#1B1916] dark:text-[#F8F5EE]">Entrar na sua conta</h2>
            <p className="text-xs text-[#625E57] dark:text-[#AAA59B] mt-0.5">
              Digite seu e-mail e senha cadastrados para acessar.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1.5 text-left">
              <label htmlFor="mobile-email" className="text-xs font-bold text-[#1B1916] dark:text-[#F8F5EE]">
                E-mail
              </label>
              <div className="relative flex items-center">
                <div className="pointer-events-none absolute left-3.5 flex items-center text-[#8A857C] dark:text-[#AAA59B]">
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
                  className="w-full rounded-xl border border-[#E4E0D8] dark:border-[#312B23] bg-[#F7F6F2] dark:bg-[#090705] py-3.5 pl-10 pr-3 text-base font-medium text-[#1B1916] dark:text-[#F8F5EE] placeholder-[#8A857C] dark:placeholder-[#59472E] transition-colors focus:border-[#C7A05D] dark:focus:border-[#EAC881] focus:outline-none focus:ring-2 focus:ring-[#C7A05D]/20"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5 text-left">
              <div className="flex items-center justify-between">
                <label htmlFor="mobile-password" className="text-xs font-bold text-[#1B1916] dark:text-[#F8F5EE]">
                  Senha
                </label>
              </div>
              <div className="relative flex items-center">
                <div className="pointer-events-none absolute left-3.5 flex items-center text-[#8A857C] dark:text-[#AAA59B]">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="mobile-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#E4E0D8] dark:border-[#312B23] bg-[#F7F6F2] dark:bg-[#090705] py-3.5 pl-10 pr-11 text-base font-medium text-[#1B1916] dark:text-[#F8F5EE] placeholder-[#8A857C] dark:placeholder-[#59472E] transition-colors focus:border-[#C7A05D] dark:focus:border-[#EAC881] focus:outline-none focus:ring-2 focus:ring-[#C7A05D]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Exibir senha'}
                  className="absolute right-2.5 flex h-8 w-8 items-center justify-center rounded-lg text-[#8A857C] dark:text-[#AAA59B] hover:text-[#1B1916] dark:hover:text-[#F8F5EE] transition-colors active:scale-95 cursor-pointer"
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
                />
                <span className="text-xs font-medium text-[#625E57] dark:text-[#AAA59B]">Lembrar meu acesso</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="relative group w-full mt-2 flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C7A05D] via-[#D9B36D] to-[#EAC881] font-bold text-[#090705] shadow-md hover:shadow-lg transition-all duration-200 active:scale-[0.98] disabled:opacity-70 disabled:pointer-events-none cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#090705]" />
                  <span className="text-sm font-bold">Autenticando...</span>
                </>
              ) : (
                <>
                  <span className="text-sm font-bold tracking-wide uppercase">Entrar no Sistema</span>
                  <ArrowRight className="h-4 w-4 text-[#090705] transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>

          {/* Security badge */}
          <div className="mt-5 pt-4 border-t border-[#F1EFEA] dark:border-[#312B23] flex items-center justify-center gap-1.5 text-[11px] text-[#8A857C] dark:text-[#AAA59B]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C7A05D]" />
            <span>Ambiente seguro com criptografia oficial NARDO PURO</span>
          </div>
        </div>
      </main>

      {/* Mobile Footer */}
      <footer className="relative z-10 w-full px-5 py-4 flex flex-col items-center gap-2">
        <p className="text-[11px] font-medium text-[#8A857C] dark:text-[#AAA59B]">
          NARDO PURO &copy; {new Date().getFullYear()} • Versão Mobile
        </p>
      </footer>
    </div>
  );
}

export default function MobileLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F6F2] dark:bg-[#090705] flex items-center justify-center text-[#1B1916] dark:text-[#F8F5EE]">
          <Loader2 className="h-8 w-8 animate-spin text-[#C7A05D]" />
        </div>
      }
    >
      <MobileLoginContent />
    </Suspense>
  );
}

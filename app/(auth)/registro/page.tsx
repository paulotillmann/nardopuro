'use client';

import { useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth/client';
import { registerPublicUserAction } from '@/app/actions/register';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Phone,
  ShieldCheck,
  CheckCircle2,
  Zap,
  TrendingUp,
  Sparkles,
  Loader2,
  Crown,
  MessageSquare,
  Building2,
  Check,
  X,
  ArrowLeft,
} from 'lucide-react';

export default function RegistroPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [recebeWhatsappOs, setRecebeWhatsappOs] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(true);

  // Password criteria helpers
  const hasMinLength = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasSpecial = /[^a-zA-Z0-9]/.test(password);
  const passwordsMatch = password.length > 0 && password === confirmPassword;

  // Strength score: 0 to 4
  const strengthScore = [hasMinLength, hasNumber, hasLetter, hasSpecial].filter(Boolean).length;

  function formatWhatsapp(value: string) {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  function handleWhatsappChange(e: React.ChangeEvent<HTMLInputElement>) {
    setWhatsapp(formatWhatsapp(e.target.value));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!name.trim() || name.trim().length < 3) {
      toast.error('Informe seu nome completo (mínimo 3 caracteres).');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      toast.error('Informe um e-mail corporativo válido.');
      return;
    }

    if (!hasMinLength) {
      toast.error('A senha deve ter no mínimo 8 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('As senhas digitadas não coincidem. Verifique a confirmação.');
      return;
    }

    if (!acceptTerms) {
      toast.error('É necessário concordar com os termos para se registrar.');
      return;
    }

    setLoading(true);

    try {
      // 1. Executa a Server Action de registro (criação de conta + perfil + logs)
      const res = await registerPublicUserAction({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        whatsapp: whatsapp.trim() || undefined,
        recebeWhatsappOs,
      });

      if (!res.success) {
        toast.error(res.error || 'Não foi possível cadastrar o usuário.');
        setLoading(false);
        return;
      }

      // 2. Notifica o usuário e redireciona para a tela de login com status pendente
      toast.success('Cadastro realizado com sucesso! Aguardando liberação pelo Administrador.');
      setTimeout(() => {
        router.push('/login?registered=true');
      }, 1200);
    } catch (err: any) {
      console.error('[Registro] Erro:', err);
      toast.error(err?.message || 'Ocorreu um erro ao processar o cadastro.');
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col lg:flex-row bg-[#090705] text-[#1B1916] antialiased selection:bg-[#C7A05D] selection:text-[#090705]">
      {/* ─────────────────────────────────────────────────────────────
          PAINEL ESQUERDO (NARDO PURO — Executive Dark & Gold Branding)
          ───────────────────────────────────────────────────────────── */}
      <div className="relative hidden w-full lg:flex lg:w-[48%] xl:w-[45%] flex-col justify-between overflow-hidden bg-[#090705] p-10 xl:p-14 text-[#F8F5EE] border-r border-[#2A2723]">
        {/* Glows Dourados Oficiais de NARDO PURO */}
        <div className="pointer-events-none absolute -top-32 -left-32 h-[520px] w-[520px] rounded-full bg-[#C7A05D]/12 blur-[150px]" />
        <div className="pointer-events-none absolute top-1/3 -right-32 h-[450px] w-[450px] rounded-full bg-[#EAC881]/10 blur-[150px]" />
        <div className="pointer-events-none absolute -bottom-32 left-1/4 h-[380px] w-[380px] rounded-full bg-[#7C633D]/20 blur-[130px]" />

        {/* Textura sutil de micro-linhas */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(199, 160, 93, 0.6) 1px, transparent 0), linear-gradient(to right, rgba(199, 160, 93, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(199, 160, 93, 0.08) 1px, transparent 1px)',
            backgroundSize: '36px 36px, 36px 36px, 36px 36px',
          }}
        />

        {/* Top bar: Brand Logo */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/login" className="flex items-center gap-3.5 group cursor-pointer">
            <div className="relative flex items-center justify-center shrink-0">
              <Image
                src="/img/logomarcar_oficial.png"
                alt="Logo NARDO PURO"
                width={96}
                height={96}
                priority
                className="h-[80px] w-[80px] object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-tight text-2xl font-bold tracking-wider text-[#F8F5EE] leading-tight">
                NARDO{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#EAC881] via-[#C7A05D] to-[#D9B36D]">
                  PURO
                </span>
              </span>
              <span className="text-[10px] uppercase font-semibold tracking-[0.2em] text-[#C7A05D] flex items-center gap-1.5 mt-0.5">
                <Crown className="h-3 w-3 text-[#EAC881]" />
                Gestão Empresarial
              </span>
            </div>
          </Link>

          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#C7A05D]/30 bg-[#171410]/80 px-3.5 py-1.5 text-xs font-semibold text-[#EAC881] backdrop-blur-md shadow-xs hover:border-[#C7A05D] hover:bg-[#201B14] transition-all"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Voltar ao Login</span>
          </Link>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 my-auto py-8 space-y-6 max-w-xl">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#C7A05D]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#EAC881] border border-[#C7A05D]/25 backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-[#EAC881]" />
              Novo Acesso Corporativo
            </div>

            <h1 className="font-tight text-[clamp(1.75rem,2.3vw,2.75rem)] font-medium leading-[1.18] tracking-tight text-[#F8F5EE]">
              Junte-se à plataforma de gestão mais{' '}
              <span className="font-serif italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#F6EACD] via-[#EAC881] to-[#C7A05D]">
                sofisticada e eficiente.
              </span>
            </h1>

            <p className="text-[clamp(0.85rem,0.92vw,0.95rem)] text-[#AAA399] font-normal leading-relaxed">
              Crie seu usuário em segundos para colaborar com sua equipe, gerenciar fluxos operacionais, vendas e indicadores financeiros com total controle.
            </p>
          </div>

          {/* Cards de Benefícios / Destaques */}
          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-3.5 rounded-xl border border-[#312B23] bg-[#141210]/90 p-3.5 backdrop-blur-xl transition-all hover:border-[#C7A05D]/50">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#C7A05D]/15 border border-[#C7A05D]/30 text-[#EAC881]">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-[#F8F5EE] tracking-wide">
                  Segurança & Perfis de Acesso
                </h4>
                <p className="text-[11px] text-[#AAA399] leading-normal">
                  Controle granular de permissões por tela e auditoria completa de cada ação executada.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-xl border border-[#312B23] bg-[#141210]/90 p-3.5 backdrop-blur-xl transition-all hover:border-[#C7A05D]/50">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#C7A05D]/15 border border-[#C7A05D]/30 text-[#EAC881]">
                <TrendingUp className="h-4 w-4" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-[#F8F5EE] tracking-wide">
                  Visão Operacional em Tempo Real
                </h4>
                <p className="text-[11px] text-[#AAA399] leading-normal">
                  Acompanhe ordens de serviço, fluxo de caixa, estoque e relatórios com dados atualizados.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-xl border border-[#312B23] bg-[#141210]/90 p-3.5 backdrop-blur-xl transition-all hover:border-[#C7A05D]/50">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#C7A05D]/15 border border-[#C7A05D]/30 text-[#EAC881]">
                <Zap className="h-4 w-4" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-[#F8F5EE] tracking-wide">
                  Notificações no WhatsApp
                </h4>
                <p className="text-[11px] text-[#AAA399] leading-normal">
                  Receba alertas automáticos de abertura de O.S. diretamente no seu celular cadastrado.
                </p>
              </div>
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
      <div className="flex flex-1 flex-col justify-between bg-[#F7F6F2] px-6 py-8 sm:px-12 md:px-16 lg:px-12 xl:px-20 overflow-y-auto">
        {/* Mobile Header (Shown on small screens) */}
        <div className="flex items-center justify-between lg:hidden mb-6">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center shrink-0">
              <Image
                src="/img/logomarcar_oficial.png"
                alt="Logo NARDO PURO"
                width={44}
                height={44}
                priority
                className="h-10 w-10 object-contain rounded-lg"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-tight text-lg font-bold text-[#1B1916] leading-tight">
                NARDO <span className="text-[#C7A05D]">PURO</span>
              </span>
              <span className="text-[9px] uppercase font-semibold text-[#8A857C] tracking-wider">
                Gestão Empresarial
              </span>
            </div>
          </div>

          <Link
            href="/login"
            className="inline-flex items-center gap-1 rounded-full bg-[#FBF6EA] px-3 py-1 text-xs font-semibold text-[#7C633D] border border-[#ECD49C]"
          >
            <ArrowLeft className="h-3 w-3" />
            Login
          </Link>
        </div>

        {/* Form Container (Card Branco Elegante) */}
        <div className="mx-auto w-full max-w-[480px] bg-white rounded-2xl border border-[#E4E0D8] p-7 sm:p-9 shadow-sm shadow-[#1B1916]/5 my-auto space-y-6">
          {/* Header */}
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#A3814C]">
              <Building2 className="w-3.5 h-3.5 text-[#C7A05D]" />
              Inclusão de Novos Usuários
            </div>
            <h2 className="font-tight text-2xl sm:text-3xl font-bold tracking-tight text-[#1B1916]">
              Criar nova conta
            </h2>
            <p className="text-xs sm:text-sm text-[#625E57] font-normal">
              Informe seus dados para registrar seu acesso ao sistema.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={onSubmit} className="space-y-4">
            {/* Campo Nome Completo */}
            <div className="space-y-1">
              <label
                htmlFor="name"
                className="block text-[12px] font-semibold text-[#1B1916]"
              >
                Nome Completo <span className="text-[#B44242]">*</span>
              </label>
              <div className="relative rounded-lg transition-all">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#8A857C]">
                  <User className="h-4 w-4" />
                </div>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: João da Silva"
                  className="w-full rounded-lg border border-[#E4E0D8] bg-[#F7F6F2] py-2.5 pl-10 pr-4 text-sm font-medium text-[#1B1916] placeholder:text-[#AAA59B] transition-colors duration-150 focus:border-[#C7A05D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C7A05D]/20"
                />
              </div>
            </div>

            {/* Campo E-mail Corporativo */}
            <div className="space-y-1">
              <label
                htmlFor="email"
                className="block text-[12px] font-semibold text-[#1B1916]"
              >
                E-mail Corporativo <span className="text-[#B44242]">*</span>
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@nardopuro.com.br"
                  className="w-full rounded-lg border border-[#E4E0D8] bg-[#F7F6F2] py-2.5 pl-10 pr-4 text-sm font-medium text-[#1B1916] placeholder:text-[#AAA59B] transition-colors duration-150 focus:border-[#C7A05D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C7A05D]/20"
                />
              </div>
            </div>

            {/* Campo WhatsApp / Telefone */}
            <div className="space-y-1">
              <label
                htmlFor="whatsapp"
                className="block text-[12px] font-semibold text-[#1B1916]"
              >
                WhatsApp / Celular{' '}
                <span className="text-[#8A857C] font-normal text-[11px]">(opcional)</span>
              </label>
              <div className="relative rounded-lg transition-all">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#8A857C]">
                  <Phone className="h-4 w-4" />
                </div>
                <input
                  id="whatsapp"
                  name="whatsapp"
                  type="tel"
                  value={whatsapp}
                  onChange={handleWhatsappChange}
                  placeholder="(34) 99999-9999"
                  className="w-full rounded-lg border border-[#E4E0D8] bg-[#F7F6F2] py-2.5 pl-10 pr-4 text-sm font-medium text-[#1B1916] placeholder:text-[#AAA59B] transition-colors duration-150 focus:border-[#C7A05D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C7A05D]/20"
                />
              </div>
            </div>

            {/* Campo Senha */}
            <div className="space-y-1">
              <label
                htmlFor="password"
                className="block text-[12px] font-semibold text-[#1B1916]"
              >
                Senha de Acesso <span className="text-[#B44242]">*</span>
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
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo de 8 caracteres"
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

              {/* Indicador de Força da Senha */}
              {password.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                          step <= strengthScore
                            ? strengthScore <= 1
                              ? 'bg-[#B44242]'
                              : strengthScore === 2
                              ? 'bg-[#A86F18]'
                              : strengthScore === 3
                              ? 'bg-[#C7A05D]'
                              : 'bg-[#2E7D5B]'
                            : 'bg-[#E4E0D8]'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-[10px] text-[#625E57] pt-0.5">
                    <span className={`flex items-center gap-1 ${hasMinLength ? 'text-[#2E7D5B] font-semibold' : ''}`}>
                      {hasMinLength ? <Check className="h-3 w-3" /> : <span className="h-1 w-1 rounded-full bg-[#8A857C] ml-1" />}
                      8+ caracteres
                    </span>
                    <span className={`flex items-center gap-1 ${hasNumber ? 'text-[#2E7D5B] font-semibold' : ''}`}>
                      {hasNumber ? <Check className="h-3 w-3" /> : <span className="h-1 w-1 rounded-full bg-[#8A857C] ml-1" />}
                      Contém número
                    </span>
                    <span className={`flex items-center gap-1 ${hasLetter ? 'text-[#2E7D5B] font-semibold' : ''}`}>
                      {hasLetter ? <Check className="h-3 w-3" /> : <span className="h-1 w-1 rounded-full bg-[#8A857C] ml-1" />}
                      Contém letras
                    </span>
                    <span className={`flex items-center gap-1 ${hasSpecial ? 'text-[#2E7D5B] font-semibold' : ''}`}>
                      {hasSpecial ? <Check className="h-3 w-3" /> : <span className="h-1 w-1 rounded-full bg-[#8A857C] ml-1" />}
                      Símbolo especial
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Campo Confirmar Senha */}
            <div className="space-y-1">
              <label
                htmlFor="confirmPassword"
                className="block text-[12px] font-semibold text-[#1B1916]"
              >
                Confirmar Senha <span className="text-[#B44242]">*</span>
              </label>
              <div className="relative rounded-lg transition-all">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#8A857C]">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repita sua senha"
                  className={`w-full rounded-lg border bg-[#F7F6F2] py-2.5 pl-10 pr-11 text-sm font-medium text-[#1B1916] placeholder:text-[#AAA59B] transition-colors duration-150 focus:bg-white focus:outline-none focus:ring-2 ${
                    confirmPassword.length > 0
                      ? passwordsMatch
                        ? 'border-[#2E7D5B] focus:border-[#2E7D5B] focus:ring-[#2E7D5B]/20'
                        : 'border-[#B44242] focus:border-[#B44242] focus:ring-[#B44242]/20'
                      : 'border-[#E4E0D8] focus:border-[#C7A05D] focus:ring-[#C7A05D]/20'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  tabIndex={-1}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#8A857C] hover:text-[#1B1916] transition-colors focus:outline-none cursor-pointer"
                  aria-label={showConfirmPassword ? 'Ocultar senha' : 'Exibir senha'}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {confirmPassword.length > 0 && !passwordsMatch && (
                <p className="text-[11px] font-medium text-[#B44242] flex items-center gap-1 pt-0.5">
                  <X className="h-3 w-3" /> As senhas não conferem.
                </p>
              )}
            </div>

            {/* Checkbox Opção: Receber avisos de OS no WhatsApp */}
            <div className="pt-1">
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <Checkbox
                  id="recebeWhatsappOs"
                  checked={recebeWhatsappOs}
                  onCheckedChange={(checked) => setRecebeWhatsappOs(Boolean(checked))}
                  className="mt-0.5"
                />
                <span className="text-xs font-medium text-[#625E57] hover:text-[#1B1916] transition-colors leading-tight">
                  Desejo receber avisos e notificações de novas Ordens de Serviço (O.S.) no WhatsApp
                </span>
              </label>
            </div>

            {/* Checkbox: Termos e Política */}
            <div>
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <Checkbox
                  id="acceptTerms"
                  checked={acceptTerms}
                  onCheckedChange={(checked) => setAcceptTerms(Boolean(checked))}
                  className="mt-0.5"
                />
                <span className="text-xs font-medium text-[#625E57] hover:text-[#1B1916] transition-colors leading-tight">
                  Concordo com os{' '}
                  <span className="text-[#A3814C] font-semibold">Termos de Uso</span> e as políticas de segurança e privacidade da NARDO PURO.
                </span>
              </label>
            </div>

            {/* Botão de Envio: Cadastrar */}
            <button
              type="submit"
              disabled={loading}
              className="relative group w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#C7A05D] via-[#D9B36D] to-[#C7A05D] py-3 px-4 text-sm font-bold text-[#17130D] shadow-md shadow-[#C7A05D]/20 hover:brightness-105 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer border border-[#EAC881]/50 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#17130D]" />
                  <span>Cadastrando usuário...</span>
                </>
              ) : (
                <span>Criar Conta e Acessar</span>
              )}
            </button>
          </form>

          {/* Divisor */}
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E4E0D8]" />
            </div>
            <div className="relative bg-white px-3 text-[11px] font-medium uppercase tracking-wider text-[#8A857C]">
              ou
            </div>
          </div>

          {/* Link para voltar ao Login */}
          <p className="text-center text-xs text-[#625E57]">
            Já possui uma conta de acesso?{' '}
            <Link
              href="/login"
              className="font-bold text-[#A3814C] hover:text-[#7C633D] transition-colors hover:underline cursor-pointer"
            >
              Fazer login no sistema
            </Link>
          </p>
        </div>

        {/* Footer: Selos de Segurança e Suporte */}
        <div className="mt-6 border-t border-[#E4E0D8] pt-4 space-y-3 max-w-[480px] mx-auto w-full">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 text-[11px] font-medium text-[#8A857C]">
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
          <div className="rounded-xl border border-[#E4E0D8] bg-white p-2.5 flex items-center justify-between gap-3 text-xs shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="relative w-[34px] h-[34px] flex items-center justify-center shrink-0">
                <Image
                  src="/img/logo_technocode-black.png"
                  alt="TECHNOCODE"
                  width={34}
                  height={34}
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
              href="https://wa.me/5534988322462?text=Ol%C3%A1%20Paulo%2C%20gostaria%20de%20um%20suporte%20ao%20cadastrar%20novo%20usu%C3%A1rio"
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

'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Smartphone, ArrowUpRight, Code2, MessageSquare } from 'lucide-react';

export function LandingFooter() {
  const footerLinks = [
    { label: 'Home', href: '#home' },
    { label: 'Diferenciais', href: '#beneficios' },
    { label: 'Soluções & Produtos', href: '#solucoes' },
    { label: 'Suporte Corporativo', href: '#suporte' },
    { label: 'Quem Somos', href: '#quem-somos' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Contato', href: '#contato' },
  ];

  return (
    <footer className="bg-[#02050c] border-t border-cyan-500/15 py-14 relative overflow-hidden">
      {/* Background glow sutil */}
      <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-cyan-500/5 blur-[100px]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center justify-between pb-10 border-b border-white/10">
          {/* Logo + Título TI Informática */}
          <div className="md:col-span-5 flex items-center gap-3.5">
            <div className="relative w-12 h-12">
              <Image
                src="/img/logo_tiinformatica.png"
                alt="TI Informática"
                width={48}
                height={48}
                className="object-contain w-full h-full"
              />
            </div>
            <div>
              <span className="font-tight font-extrabold text-xl text-white tracking-wider block">
                TI INFORMÁTICA
              </span>
              <span className="text-xs font-mono text-cyan-400">
                Soluções Corporativas
              </span>
            </div>
          </div>

          {/* Links de Navegação com Smooth Scroll */}
          <div className="md:col-span-7 flex flex-wrap items-center justify-start md:justify-end gap-x-6 gap-y-2">
            {footerLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-xs sm:text-sm font-tight text-slate-300 hover:text-cyan-400 transition-colors"
              >
                {link.label}
              </a>
            ))}
            <Link
              href="/login"
              className="text-xs sm:text-sm font-tight text-cyan-300 hover:text-white transition-colors flex items-center gap-1"
            >
              Login
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Bloco de Publicidade / Empresa Desenvolvedora: TECHNOCODE */}
        <div className="rounded-2xl border border-cyan-500/25 bg-gradient-to-r from-[#060c1c]/95 via-[#081329]/90 to-[#060c1c]/95 p-5 sm:p-6 backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 flex items-center justify-center p-2 rounded-xl bg-white/[0.04] border border-cyan-500/20 shadow-[0_0_20px_rgba(0,229,255,0.12)]">
              <Image
                src="/img/technocode-logo-white.png"
                alt="TECHNOCODE Desenvolvimento de Sistemas"
                width={76}
                height={76}
                className="object-contain w-full h-full drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]"
              />
            </div>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-[10px] sm:text-xs font-mono font-medium text-cyan-300">
                <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>Desenvolvido por</span>
              </div>
              <h4 className="font-tight font-bold text-white text-base sm:text-lg tracking-wide">
                TECHNOCODE Desenvolvimento de Sistemas
              </h4>
              <p className="text-xs text-slate-300">
                Analista de TI: <span className="text-cyan-200 font-semibold">Paulo Tillmann</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="https://wa.me/5534988322462?text=Ol%C3%A1%20Paulo%2C%20gostaria%20de%20um%20or%C3%A7amento%20de%20desenvolvimento"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs sm:text-sm font-tight font-semibold shadow-lg shadow-emerald-950/40 hover:shadow-emerald-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <MessageSquare className="w-4 h-4" />
              <span>(34) 98832-2462</span>
            </a>
          </div>
        </div>

        {/* Linha Inferior: Copyright + Link Sutil para /mobile */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 font-sans">
          <p>© {new Date().getFullYear()} TI Informática — Todos os direitos reservados</p>

          <div className="flex items-center gap-4">
            <Link
              href="/mobile"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-400 hover:underline transition-colors"
              title="Acessar versão do sistema para dispositivos móveis"
            >
              <Smartphone className="w-3.5 h-3.5 opacity-70" />
              <span>Acessar Versão Mobile</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

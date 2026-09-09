'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Smartphone, ArrowUpRight, ShieldCheck } from 'lucide-react';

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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center justify-between pb-10 border-b border-white/10">
          {/* Logo + Título */}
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

        {/* Linha Inferior: Copyright + Link Sutil para /mobile */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 font-sans">
          <p>© Todos os direitos reservados — 2025 TI Informática</p>

          {/* Link sutil para /mobile conforme solicitado */}
          <div className="flex items-center gap-4">
            <span className="text-slate-600 hidden sm:inline">•</span>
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

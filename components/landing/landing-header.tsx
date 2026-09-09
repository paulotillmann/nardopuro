'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Menu, X, ArrowUpRight } from 'lucide-react';

interface LandingHeaderProps {
  whatsappUrl: string;
}

export function LandingHeader({ whatsappUrl }: LandingHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'Diferenciais', href: '#beneficios' },
    { label: 'Soluções', href: '#solucoes' },
    { label: 'Suporte', href: '#suporte' },
    { label: 'Quem Somos', href: '#quem-somos' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Contato', href: '#contato' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#030712]/80 backdrop-blur-xl border-b border-cyan-500/10 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Logo oficial + TI INFORMÁTICA */}
        <Link
          href="#home"
          className="flex items-center gap-3.5 group cursor-pointer focus:outline-none"
        >
          <div className="relative w-[50px] h-[50px]">
            <Image
              src="/img/logo_tiinformatica.png"
              alt="TI Informática Logo"
              width={50}
              height={50}
              className="object-contain w-full h-full"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="font-tight font-extrabold text-lg sm:text-xl tracking-wider text-white group-hover:text-cyan-300 transition-colors">
              TI INFORMÁTICA
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="px-3.5 py-1.5 text-sm font-tight text-slate-300 hover:text-cyan-300 hover:bg-cyan-500/10 rounded-full transition-all duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right CTA Area: Login + WhatsApp */}
        <div className="hidden sm:flex items-center gap-4">
          {/* Link direto "Login" para /login conforme solicitado pelo usuário */}
          <Link
            href="/login"
            className="text-sm font-tight font-medium text-slate-300 hover:text-white px-3 py-1.5 hover:bg-white/5 rounded-lg transition-colors flex items-center gap-1"
          >
            Login
            <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center px-6 py-2 text-sm font-tight font-medium text-white bg-transparent border border-white/40 hover:border-white hover:bg-white/5 rounded-full transition-all duration-200"
          >
            Fale Conosco
          </a>
        </div>

        {/* Mobile Menu Button */}
        <div className="flex sm:hidden items-center gap-2">
          <Link
            href="/login"
            className="text-xs font-tight font-semibold text-cyan-400 px-2.5 py-1 rounded border border-cyan-500/30"
          >
            Login
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-300 hover:text-white focus:outline-none"
            aria-label="Abrir Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="sm:hidden bg-[#050b18]/95 border-b border-cyan-500/20 px-6 py-5 flex flex-col gap-3">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-tight text-slate-200 hover:text-cyan-300 py-1.5"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
            <Link
              href="/login"
              className="w-full text-center py-2.5 text-sm font-tight text-white bg-white/10 rounded-lg"
            >
              Acessar Sistema (Login)
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full text-center py-2.5 text-sm font-tight font-semibold text-white bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg"
            >
              Fale no WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

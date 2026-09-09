'use client';

import React from 'react';
import { MessageCircle, Headphones, ShoppingCart, PhoneCall, Sparkles } from 'lucide-react';

interface LandingContactProps {
  whatsappUrl: string;
}

export function LandingContact({ whatsappUrl }: LandingContactProps) {
  return (
    <section id="contato" className="relative py-24 bg-[#030712] overflow-hidden">
      {/* Halo de luz com azul forte e ciano */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-radial from-cyan-600/15 via-blue-700/10 to-transparent blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-mono font-bold tracking-widest text-cyan-400 uppercase bg-cyan-950/60 border border-cyan-500/30 px-3.5 py-1.5 rounded-full inline-flex items-center gap-1.5">
            <PhoneCall className="w-3.5 h-3.5" />
            Canais de Atendimento Direto
          </span>

          <h2 className="mt-4 font-tight font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight">
            Fale direto com{' '}
            <span className="font-serif italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-sky-300">
              nossa equipe
            </span>
          </h2>

          <p className="mt-4 text-base sm:text-lg text-slate-300 font-sans">
            Conte com soluções completas de TI corporativa: suporte especializado e consultoria em
            equipamentos, com atendimento rápido e dedicado.
          </p>
        </div>

        {/* Dois Cards de Atendimento: Suporte Técnico e Vendas/Orçamentos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Card 1: Suporte Técnico */}
          <div className="rounded-3xl p-8 sm:p-10 bg-gradient-to-br from-[#081530] to-[#040816] border border-cyan-500/30 hover:border-cyan-400 shadow-[0_0_35px_rgba(0,240,255,0.15)] flex flex-col justify-between transition-all duration-300 group">
            <div>
              <div className="w-14 h-14 rounded-2xl bg-cyan-950 border border-cyan-500/50 flex items-center justify-center text-cyan-400 mb-6 group-hover:scale-110 transition-transform">
                <Headphones className="w-7 h-7" />
              </div>

              <h3 className="font-tight font-extrabold text-2xl text-white mb-3">
                Suporte Técnico em Informática para Empresas
              </h3>

              <p className="text-sm font-sans text-slate-300 leading-relaxed mb-8">
                Oferecemos suporte completo. Nossa equipe ajuda sua empresa a manter computadores,
                impressoras, servidores e redes funcionando com máxima estabilidade e eficiência.
              </p>
            </div>

            <a
              href={`${whatsappUrl}?text=${encodeURIComponent(
                'Olá, preciso de Suporte Técnico para minha empresa.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 w-full py-4 px-6 text-sm font-tight font-bold uppercase tracking-wider text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 rounded-xl shadow-lg hover:shadow-[0_0_25px_rgba(0,240,255,0.4)] transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Falar com Suporte (WhatsApp)</span>
            </a>
          </div>

          {/* Card 2: Vendas e Orçamentos */}
          <div className="rounded-3xl p-8 sm:p-10 bg-gradient-to-br from-[#081530] to-[#040816] border border-cyan-500/30 hover:border-cyan-400 shadow-[0_0_35px_rgba(0,240,255,0.15)] flex flex-col justify-between transition-all duration-300 group">
            <div>
              <div className="w-14 h-14 rounded-2xl bg-cyan-950 border border-cyan-500/50 flex items-center justify-center text-cyan-400 mb-6 group-hover:scale-110 transition-transform">
                <ShoppingCart className="w-7 h-7" />
              </div>

              <h3 className="font-tight font-extrabold text-2xl text-white mb-3">
                Vendas e Orçamentos de Equipamentos
              </h3>

              <p className="text-sm font-sans text-slate-300 leading-relaxed mb-8">
                Precisa comprar ou alugar computadores, impressoras ou soluções de rede corporativa?
                Solicite uma proposta personalizada e descubra a melhor condição para seu negócio.
              </p>
            </div>

            <a
              href={`${whatsappUrl}?text=${encodeURIComponent(
                'Olá, gostaria de solicitar um orçamento de equipamentos para minha empresa.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 w-full py-4 px-6 text-sm font-tight font-bold uppercase tracking-wider text-white bg-gradient-to-r from-blue-600 via-cyan-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 rounded-xl shadow-lg hover:shadow-[0_0_25px_rgba(0,240,255,0.4)] transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Solicitar Orçamento (WhatsApp)</span>
            </a>
          </div>
        </div>

        {/* Telefone e Info Rápida */}
        <div className="mt-12 text-center">
          <p className="text-xs sm:text-sm font-mono text-slate-400">
            Atendimento Telefônico & WhatsApp:{' '}
            <strong className="text-cyan-400 text-sm sm:text-base">(34) 9339-0722</strong> •
            Araguari e Região
          </p>
        </div>
      </div>
    </section>
  );
}

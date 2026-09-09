'use client';

import React from 'react';
import Image from 'next/image';
import { Award, Shield, Users, TrendingUp, CheckCircle2 } from 'lucide-react';

export function LandingAbout() {
  const brands = [
    { name: 'Dell Technologies', tier: 'Parceiro Oficial' },
    { name: 'Intel', tier: 'Processadores' },
    { name: 'HP', tier: 'Corporativo' },
    { name: 'Lenovo', tier: 'Workstations' },
    { name: 'Cisco', tier: 'Conectividade' },
    { name: 'Epson', tier: 'Impressão' },
  ];

  return (
    <section id="quem-somos" className="relative py-24 bg-[#030712] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Coluna Visual: Card com Logo e Indicadores */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl p-8 bg-gradient-to-br from-[#0a1630] via-[#050b18] to-[#02050e] border border-cyan-500/30 shadow-[0_0_50px_rgba(0,240,255,0.18)]">
              {/* Logo com brilho de chip */}
              <div className="w-24 h-24 sm:w-28 sm:h-28 mx-auto mb-6 rounded-2xl overflow-hidden border-2 border-cyan-400/40 p-1 bg-[#050d22] shadow-[0_0_25px_rgba(0,240,255,0.4)]">
                <Image
                  src="/img/logo_tiinformatica.png"
                  alt="TI Informática"
                  width={112}
                  height={112}
                  className="object-contain w-full h-full"
                />
              </div>

              <div className="text-center mb-8">
                <h3 className="font-tight font-extrabold text-2xl text-white">TI INFORMÁTICA</h3>
                <p className="text-xs font-mono text-cyan-400 mt-1 uppercase tracking-wider">
                  Centro Tecnológico Empresarial
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/10">
                <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-center">
                  <span className="font-tight font-extrabold text-2xl text-cyan-400 block">
                    +15 Anos
                  </span>
                  <span className="text-[11px] text-slate-300 font-sans">de atuação sólida</span>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-center">
                  <span className="font-tight font-extrabold text-2xl text-white block">+5.000</span>
                  <span className="text-[11px] text-slate-300 font-sans">empresas atendidas</span>
                </div>
              </div>
            </div>
          </div>

          {/* Coluna Textual: História e Proposta de Valor */}
          <div className="lg:col-span-7 flex flex-col">
            <span className="text-xs font-mono font-bold tracking-widest text-cyan-400 uppercase bg-cyan-950/60 border border-cyan-500/30 px-3.5 py-1.5 rounded-full w-fit">
              Trajetória & Autoridade
            </span>

            <h2 className="mt-4 font-tight font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-tight">
              Mais que tecnologia, um{' '}
              <span className="font-serif italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-sky-300">
                parceiro estratégico para o seu negócio.
              </span>
            </h2>

            <p className="mt-6 text-base sm:text-lg text-slate-300 font-sans leading-relaxed">
              A <strong className="text-white">TI INFORMÁTICA</strong> é especializada em
              soluções completas de informática para empresas. Atuamos com a venda e locação de
              equipamentos novos e seminovos, além do fornecimento contínuo de insumos e serviços de
              suporte técnico de alta precisão.
            </p>

            <p className="mt-4 text-sm sm:text-base text-slate-400 font-sans leading-relaxed">
              Nosso objetivo primordial é garantir produtividade ininterrupta, segurança de dados e
              credibilidade para que sua organização cresça sem limites de infraestrutura.
            </p>

            {/* Selos de Confiança */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#070e20] border border-cyan-500/20">
                <Award className="w-5 h-5 text-cyan-400 shrink-0" />
                <span className="text-xs font-tight font-semibold text-slate-200">
                  Parceiro Oficial Dell
                </span>
              </div>
              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#070e20] border border-cyan-500/20">
                <Shield className="w-5 h-5 text-cyan-400 shrink-0" />
                <span className="text-xs font-tight font-semibold text-slate-200">
                  Garantia & Procedência
                </span>
              </div>
              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#070e20] border border-cyan-500/20">
                <TrendingUp className="w-5 h-5 text-cyan-400 shrink-0" />
                <span className="text-xs font-tight font-semibold text-slate-200">
                  Eficiência Financeira
                </span>
              </div>
            </div>

            {/* Logomarcas das Empresas Homologadas (Conforme Anexo do Usuário) */}
            <div className="mt-8 pt-6 border-t border-white/10">
              <span className="text-xs font-mono uppercase tracking-widest text-slate-400 block mb-4">
                Marcas líderes e parceiras que integramos:
              </span>
              <div className="relative w-full rounded-2xl overflow-hidden border border-cyan-500/20 shadow-[0_10px_35px_rgba(0,0,0,0.6),0_0_20px_rgba(0,240,255,0.12)] bg-[#040916] group">
                <Image
                  src="/img/marcas-parceiras.png"
                  alt="Marcas líderes e parceiras que integramos: Dell, Lenovo, HP, Intelbras, Microsoft, Kyocera, Brother, Hikvision, Epson, Logitech, JBL, Samsung, Fujitsu, Fortinet, HPE Aruba, Ubiquiti"
                  width={1024}
                  height={412}
                  className="w-full h-auto object-cover rounded-2xl group-hover:scale-[1.01] transition-transform duration-500"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

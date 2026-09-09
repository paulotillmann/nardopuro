'use client';

import React from 'react';
import { Cpu, Layers, ShieldCheck, RefreshCw, Headphones, CheckCircle2 } from 'lucide-react';

export function LandingBenefits() {
  const benefits = [
    {
      icon: Cpu,
      number: '01',
      title: 'Tecnologia de Ponta',
      highlight: 'Com garantia de performance',
      description:
        'Equipamentos de última geração projetados para suportar fluxos de trabalho exigentes, garantindo alta velocidade, confiabilidade e máxima eficiência operacional para sua equipe.',
    },
    {
      icon: Layers,
      number: '02',
      title: 'Soluções Completas',
      highlight: 'Equipamentos, insumos e suporte',
      description:
        'Da infraestrutura física aos consumíveis de impressão, servidores e conectividade, centralize todas as necessidades de TI da sua empresa com um parceiro único e qualificado.',
    },
    {
      icon: ShieldCheck,
      number: '03',
      title: 'Parceria Oficial Dell',
      highlight: 'Confiabilidade e inovação',
      description:
        'Acesso direto ao catálogo de hardware corporativo Dell com procedência de fábrica, garantias estendidas e suporte técnico homologado pelas diretrizes do fabricante.',
    },
    {
      icon: RefreshCw,
      number: '04',
      title: 'Locação Corporativa',
      highlight: 'Atualização constante sem imobilização',
      description:
        'Transforme CAPEX em OPEX dedutível, mantenha o parque computacional sempre atualizado e com suporte total incluso, sem despesas imprevistas com substituição e reparos.',
    },
    {
      icon: Headphones,
      number: '05',
      title: 'Suporte Avançado',
      highlight: 'Sob medida para sua empresa',
      description:
        'Equipe técnica qualificada pronta para diagnósticos preventivos, suporte remoto e presencial com SLA ágil, mantendo seus computadores, impressoras e redes 100% operantes.',
    },
  ];

  return (
    <section id="beneficios" className="relative py-24 bg-[#040814] overflow-hidden">
      {/* Luz ambiente de fundo */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-cyan-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-mono font-bold tracking-widest text-cyan-400 uppercase bg-cyan-950/60 border border-cyan-500/30 px-3.5 py-1.5 rounded-full">
            Diferenciais Competitivos
          </span>
          <h2 className="mt-4 font-tight font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight">
            Por que escolher a{' '}
            <span className="font-serif italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-300">
              TI Informática?
            </span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-300 font-sans">
            Combinamos tecnologia de classe mundial, atendimento próximo e contratos flexíveis para
            garantir que sua infraestrutura seja um motor de crescimento.
          </p>
        </div>

        {/* Grade de 5 cards com design moderno */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map((item, index) => {
            const Icon = item.icon;
            const isWide = index === 3 || index === 4;
            return (
              <div
                key={item.number}
                className={`group relative rounded-2xl p-8 bg-[#081226]/80 backdrop-blur-md border border-cyan-500/20 hover:border-cyan-400/80 transition-all duration-300 hover:shadow-[0_0_35px_rgba(0,240,255,0.25)] flex flex-col justify-between ${
                  isWide ? 'lg:col-span-1.5' : ''
                }`}
              >
                {/* Efeito Glow Interno no Hover */}
                <div className="absolute inset-0 rounded-2xl bg-radial from-cyan-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-xl bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center text-cyan-400 group-hover:scale-110 group-hover:shadow-[0_0_15px_#00f0ff] transition-all">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="font-mono text-2xl font-bold text-slate-600 group-hover:text-cyan-400/50 transition-colors">
                      {item.number}
                    </span>
                  </div>

                  <h3 className="font-tight font-bold text-xl text-white group-hover:text-cyan-300 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs font-mono text-cyan-400/80 mt-1 mb-3">{item.highlight}</p>

                  <p className="text-sm font-sans text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/5 flex items-center gap-2 text-xs font-tight text-slate-400 group-hover:text-cyan-300 transition-colors">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  <span>Solução homologada para empresas</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

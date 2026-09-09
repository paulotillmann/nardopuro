'use client';

import React from 'react';
import {
  Wrench,
  Clock,
  Activity,
  FileCheck,
  MessageCircle,
  Headphones,
  CheckCircle,
} from 'lucide-react';

interface LandingSupportProps {
  whatsappUrl: string;
}

export function LandingSupport({ whatsappUrl }: LandingSupportProps) {
  const supportPillars = [
    {
      icon: Wrench,
      title: 'Prevenir falhas e reduzir paradas',
      subtitle: 'Com manutenção preventiva programada',
      description:
        'Acompanhamento periódico de saúde de hardware, limpeza física interna, atualização de firmwares e testes de estresse para antecipar panes antes que elas interrompam sua operação.',
    },
    {
      icon: Clock,
      title: 'Resolver problemas rapidamente',
      subtitle: 'Com suporte técnico especializado N1, N2 e N3',
      description:
        'Helpdesk ágil presencial e remoto com SLA garantido. Atendimento humanizado por especialistas preparados para diagnosticar e solucionar falhas em tempo recorde.',
    },
    {
      icon: Activity,
      title: 'Garantir produtividade contínua',
      subtitle: 'Mantendo computadores e redes sempre ativos',
      description:
        'Seus colaboradores nunca ficam parados: substituição imediata de máquinas defeituosas em planos de locação e restauração veloz de sistemas essenciais.',
    },
    {
      icon: FileCheck,
      title: 'Oferecer previsibilidade orçamentária',
      subtitle: 'Com contratos sob medida para sua operação',
      description:
        'Elimine custos surpresa com reparos ou compras emergenciais. Tenha um valor mensal fixo e transparente para toda a gestão e manutenção do parque tecnológico.',
    },
  ];

  return (
    <section id="suporte" className="relative py-24 bg-[#040814] overflow-hidden">
      {/* Glow de fundo */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-cyan-600/10 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Coluna Esquerda: Texto de Impacto e CTA */}
          <div className="lg:col-span-5 flex flex-col">
            <span className="inline-flex items-center gap-2 text-xs font-mono font-bold tracking-widest text-cyan-400 uppercase bg-cyan-950/60 border border-cyan-500/30 px-3.5 py-1.5 rounded-full w-fit">
              <Headphones className="w-3.5 h-3.5" />
              Gestão Proativa de TI
            </span>

            <h2 className="mt-4 font-tight font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-tight">
              Suporte Corporativo para{' '}
              <span className="font-serif italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-sky-300">
                sua Empresa
              </span>
            </h2>

            <p className="mt-5 text-base sm:text-lg text-slate-300 font-sans leading-relaxed">
              Mantenha sua operação sempre produtiva com suporte especializado em informática,
              pensado e dimensionado para empresas de todos os portes.
            </p>

            <div className="mt-8 p-6 rounded-2xl bg-gradient-to-br from-[#081530] to-[#04091a] border border-cyan-500/30 shadow-[0_0_30px_rgba(0,240,255,0.15)]">
              <h4 className="font-tight font-bold text-white text-base mb-2">
                Precisa de suporte agora ou quer avaliar um contrato?
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 mb-5">
                Fale diretamente com nosso time técnico e descubra a modalidade ideal para sua
                estrutura.
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full py-3 px-5 text-sm font-tight font-bold uppercase tracking-wider text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 rounded-xl shadow-lg transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Solicitar Suporte Agora</span>
              </a>
            </div>
          </div>

          {/* Coluna Direita: 4 Pilares de Atuação */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {supportPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl p-6 bg-[#070e22]/90 border border-cyan-500/20 hover:border-cyan-400/60 transition-all duration-300 hover:shadow-[0_0_25px_rgba(0,240,255,0.18)] flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center text-cyan-400 mb-4">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-tight font-bold text-lg text-white mb-1">{pillar.title}</h3>
                    <p className="text-xs font-mono text-cyan-400/80 mb-3">{pillar.subtitle}</p>
                    <p className="text-xs sm:text-sm font-sans text-slate-300 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/5 flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
                    <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                    <span>SLA Prioritário</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowRight, MessageCircle, CheckCircle2 } from 'lucide-react';

interface LandingProductsProps {
  whatsappUrl: string;
}

export function LandingProducts({ whatsappUrl }: LandingProductsProps) {
  const solutions = [
    {
      category: 'Para máxima performance',
      title: 'Computadores e Servidores',
      image: '/img/produtos/computadores-servidores.jpg',
      alt: 'Computadores e Servidores Dell corporativos',
      badgeGradient: 'from-blue-600 to-cyan-600',
      description:
        'Oferecemos desktops, notebooks e servidores de alto desempenho, prontos para suportar as demandas do seu negócio. Tecnologia confiável e escalável, ideal para empresas que buscam produtividade e segurança em sua infraestrutura.',
      features: [
        'Desktops corporativos e Workstations de alta capacidade',
        'Notebooks profissionais Dell Latitude e Vostro',
        'Servidores dedicados para banco de dados e arquivos corporativos',
        'Disponíveis para compra imediata ou locação corporativa com manutenção inclusa',
      ],
      tag: 'Mais Solicitado',
    },
    {
      category: 'Eficiência no dia a dia',
      title: 'Impressoras e Multifuncionais Profissionais',
      image: '/img/produtos/impressoras-multifuncionais.jpg',
      alt: 'Impressoras e Multifuncionais Profissionais',
      badgeGradient: 'from-cyan-600 to-blue-700',
      description:
        'Tenha impressões rápidas e de qualidade com equipamentos modernos, econômicos e de fácil manutenção. Nossas soluções de outsourcing e locação de impressão ajudam sua empresa a reduzir custos e aumentar a eficiência operacional.',
      features: [
        'Multifuncionais laser coloridas e monocromáticas de alto rendimento',
        'Sistemas com baixo custo por página e alta autonomia de toner',
        'Digitalização direta para nuvem, rede corporativa e e-mail',
        'Suprimentos originais e manutenção preventiva inclusos nos planos',
      ],
      tag: 'Economia Garantida',
    },
    {
      category: 'Complemente sua estrutura',
      title: 'Acessórios e Suprimentos de TI',
      image: '/img/produtos/acessorios-suprimentos.jpg',
      alt: 'Acessórios e Suprimentos de Informática',
      badgeGradient: 'from-blue-600 to-indigo-600',
      description:
        'De teclados e mouses a cabos e suprimentos de impressão, fornecemos todos os itens essenciais para manter seu ambiente de trabalho completo, funcional e sempre preparado para a sua equipe.',
      features: [
        'Periféricos ergonômicos homologados para jornadas contínuas',
        'No-breaks senoidais para proteção contra oscilações de energia',
        'Cartuchos e toners originais de alto rendimento com procedência',
        'Cabos de rede estruturados blindados, hubs e adaptadores certificados',
      ],
      tag: 'Insumos Originais',
    },
    {
      category: 'Conexão sem falhas',
      title: 'Roteadores, Switches e Wi-Fi Corporativo',
      image: '/img/produtos/roteadores-switches.jpg',
      alt: 'Roteadores e Switches de Rede',
      badgeGradient: 'from-cyan-500 to-blue-600',
      description:
        'Mantemos sua empresa sempre conectada com equipamentos de rede de alto desempenho. Oferecemos soluções de conectividade seguras e estáveis para suportar a comunicação ininterrupta da sua equipe.',
      features: [
        'Switches Gigabit gerenciáveis e portas PoE de alta capacidade',
        'Access Points corporativos Wi-Fi 6 de alta densidade sem áreas de sombra',
        'Roteadores com balanceamento de link (failover) e firewall integrado',
        'Estruturação profissional de racks, patch panels e organização física',
      ],
      tag: 'Conectividade Total',
    },
  ];

  return (
    <section id="solucoes" className="relative py-24 bg-[#030712] overflow-hidden">
      {/* Luz ambiente */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-radial from-cyan-600/15 via-blue-700/10 to-transparent blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Cabeçalho da Seção */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-mono font-bold tracking-widest text-cyan-400 uppercase bg-cyan-950/60 border border-cyan-500/30 px-3.5 py-1.5 rounded-full">
            Catálogo Corporativo
          </span>
          <h2 className="mt-4 font-tight font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight">
            Produtos e Equipamentos para{' '}
            <span className="font-serif italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-sky-300">
              Potencializar sua Empresa
            </span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-300 font-sans">
            Soluções completas com opções de compra direta ou contratos flexíveis de locação
            corporativa com manutenção inclusa.
          </p>
        </div>

        {/* Lista de Quadros com Ilustração (Conforme o layout fornecido) */}
        <div className="space-y-10">
          {solutions.map((item, index) => (
            <div
              key={item.title}
              className="group relative rounded-[2rem] sm:rounded-[2.5rem] bg-white text-slate-900 p-6 sm:p-10 lg:p-12 shadow-[0_10px_40px_rgba(0,0,0,0.5),0_0_25px_rgba(0,240,255,0.18)] hover:shadow-[0_15px_50px_rgba(0,240,255,0.3)] border border-cyan-400/30 transition-all duration-300"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                {/* Coluna de Conteúdo Textual (Lado Esquerdo) */}
                <div className="lg:col-span-6 flex flex-col justify-center">
                  {/* Badge de Categoria */}
                  <div className="mb-4">
                    <span className="inline-block px-4 py-1 rounded-full text-xs sm:text-sm font-tight font-bold text-blue-700 bg-blue-50 border border-blue-100/80 shadow-xs">
                      {item.category}
                    </span>
                  </div>

                  {/* Título Principal */}
                  <h3 className="font-tight font-extrabold text-2xl sm:text-3xl lg:text-4xl text-slate-950 tracking-tight leading-tight">
                    {item.title}
                  </h3>

                  {/* Descrição */}
                  <p className="mt-4 text-sm sm:text-base text-slate-600 font-sans leading-relaxed">
                    {item.description}
                  </p>

                  {/* Checklist de Recursos */}
                  <div className="mt-6 space-y-2.5">
                    {item.features.map((feature, fIdx) => (
                      <div key={fIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-cyan-600 mt-0.5 shrink-0" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* Botão de Solicitação Direta */}
                  <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-4">
                    <a
                      href={`${whatsappUrl}?text=${encodeURIComponent(
                        `Olá! Gostaria de um orçamento para ${item.title}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-tight font-bold tracking-wide transition-all shadow-md hover:shadow-lg"
                    >
                      <MessageCircle className="w-4 h-4 text-cyan-400" />
                      <span>Solicitar Orçamento</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1 text-slate-400" />
                    </a>

                    <span className="text-xs font-mono font-medium text-slate-500 uppercase tracking-wider">
                      Venda & Locação
                    </span>
                  </div>
                </div>

                {/* Coluna da Imagem / Ilustração (Lado Direito) */}
                <div className="lg:col-span-6 flex items-center justify-center">
                  <div className="relative w-full h-[240px] sm:h-[320px] lg:h-[380px] rounded-2xl overflow-hidden flex items-center justify-center">
                    <Image
                      src={item.image}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
                      className="object-contain p-2 sm:p-4 group-hover:scale-105 transition-transform duration-500"
                      priority={index === 0}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

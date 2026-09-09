'use client';

import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

export function LandingFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: 'Vocês fazem entrega e instalação dos equipamentos?',
      answer:
        'Sim! Oferecemos entrega, instalação física e configuração completa dos equipamentos de TI no ambiente da sua empresa. Nossos técnicos deixam tudo testado, interligado à rede e pronto para uso, garantindo que seu time opere sem preocupações desde o primeiro dia.',
    },
    {
      question: 'Como posso solicitar um orçamento?',
      answer:
        'É simples e rápido. Você pode clicar nos botões de WhatsApp disponíveis nesta página ou falar com nossos consultores corporativos. Analisamos a quantidade de estações, a carga de trabalho necessária e enviamos uma proposta técnica detalhada em poucas horas com as opções mais vantajosas de compra ou locação.',
    },
    {
      question: 'Posso alugar computadores por quanto tempo?',
      answer:
        'Disponibilizamos modelos de locação altamente flexíveis: desde contratos temporários para eventos, treinamentos e picos sazonais de demanda, até contratos anuais ou plurianuais corporativos que incluem manutenção total e renovação periódica de máquinas.',
    },
    {
      question: 'Quais marcas de equipamentos vocês trabalham?',
      answer:
        'Somos parceiros oficiais Dell Technologies, além de fornecermos soluções corporativas das maiores fabricantes mundiais, como HP, Lenovo, Intel, Epson, Cisco e Mikrotik, sempre com garantia de procedência e suporte qualificado.',
    },
    {
      question: 'Quais são as vantagens de alugar equipamentos em vez de comprar?',
      answer:
        'A locação corporativa preserva o fluxo de caixa da sua empresa (transformando despesas de capital CAPEX em custos operacionais OPEX dedutíveis no IRPJ para empresas do Lucro Real), elimina custos imprevistos de manutenção, inclui suporte técnico ágil e garante que seus colaboradores utilizem máquinas sempre modernas.',
    },
  ];

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="relative py-24 bg-[#040814] overflow-hidden">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <span className="text-xs font-mono font-bold tracking-widest text-cyan-400 uppercase bg-cyan-950/60 border border-cyan-500/30 px-3.5 py-1.5 rounded-full inline-flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5" />
            Tire Suas Dúvidas
          </span>

          <h2 className="mt-4 font-tight font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight">
            Perguntas{' '}
            <span className="font-serif italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-sky-300">
              Frequentes
            </span>
          </h2>

          <p className="mt-4 text-base sm:text-lg text-slate-300 font-sans">
            Tudo o que você precisa saber sobre compra, locação de equipamentos e suporte corporativo.
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className={`rounded-2xl transition-all duration-300 border overflow-hidden ${
                  isOpen
                    ? 'bg-[#081329] border-cyan-400/60 shadow-[0_0_25px_rgba(0,240,255,0.15)]'
                    : 'bg-[#060c1c]/90 border-cyan-500/20 hover:border-cyan-500/40'
                }`}
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full text-left p-6 sm:p-7 flex items-center justify-between gap-4 focus:outline-none"
                  aria-expanded={isOpen}
                >
                  <span className="font-tight font-bold text-base sm:text-lg text-white">
                    {faq.question}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                      isOpen
                        ? 'bg-cyan-500 text-black rotate-180 shadow-[0_0_12px_#00f0ff]'
                        : 'bg-white/5 text-slate-400'
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 sm:px-7 sm:pb-7 pt-0 text-slate-300 font-sans text-sm sm:text-base leading-relaxed border-t border-cyan-500/15 animate-fadeIn">
                    <p className="pt-4">{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

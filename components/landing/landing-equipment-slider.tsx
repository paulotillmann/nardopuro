'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Sparkles, ChevronLeft, ChevronRight, MessageCircle, ArrowRight } from 'lucide-react';

interface LandingEquipmentSliderProps {
  whatsappUrl: string;
}

export function LandingEquipmentSlider({ whatsappUrl }: LandingEquipmentSliderProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slides = [
    {
      image: '/img/slider/slide-4.jpg',
      alt: 'Impressora e Multifuncional Profissional Kyocera',
      name: 'Multifuncionais Corporativas',
    },
    {
      image: '/img/produtos/computadores-servidores.jpg',
      alt: 'Computadores e Servidores Dell Corporativos',
      name: 'Desktops e Servidores Dell',
    },
    {
      image: '/img/slider/slide-2.jpg',
      alt: 'Equipamentos e Servidores de Alta Performance',
      name: 'Workstations e Alta Performance',
    },
    {
      image: '/img/produtos/impressoras-multifuncionais.jpg',
      alt: 'Outsourcing de Impressão Profissional',
      name: 'Outsourcing de Impressão',
    },
    {
      image: '/img/slider/slide-3.jpg',
      alt: 'Infraestrutura de Conectividade e Redes',
      name: 'Infraestrutura e Redes',
    },
  ];

  // Transição automática de slides (3.5 segundos) com pausa no hover
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 3500);

    return () => clearInterval(timer);
  }, [isPaused, slides.length]);

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  return (
    <section className="relative py-24 bg-[#030712] overflow-hidden">
      {/* Luz ambiente de fundo em azul profundo e ciano */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-radial from-cyan-600/15 via-blue-700/10 to-transparent blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Título Principal da Seção (Fiel ao site original) */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <h2 className="font-tight font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-tight">
            Locação e venda de equipamentos de TI sob medida para sua empresa
          </h2>
        </div>

        {/* Quadro Central com Slider Dinâmico (Fiel à imagem de referência do usuário) */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="relative max-w-xl lg:max-w-2xl mx-auto rounded-[2.5rem] bg-white text-slate-900 p-8 sm:p-12 shadow-[0_20px_60px_rgba(0,0,0,0.6),0_0_30px_rgba(0,240,255,0.2)] border border-cyan-400/30 transition-all duration-300"
        >
          {/* Ícone de destaque no topo esquerdo */}
          <div className="w-12 h-12 rounded-2xl bg-blue-50/90 border border-blue-100 flex items-center justify-center text-blue-600 shadow-xs mb-6">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>

          {/* Chamada Textual */}
          <h3 className="font-tight font-extrabold text-2xl sm:text-3xl text-slate-950 leading-snug tracking-tight mb-3">
            Seja para comprar, alugar ou manter sua infraestrutura de TI,
          </h3>

          <p className="text-sm sm:text-base text-slate-500 font-sans leading-relaxed mb-6">
            nós temos a solução que combina tecnologia de ponta com atendimento próximo e eficiente.
          </p>

          {/* Stage do Slider com as Imagens */}
          <div className="relative w-full h-[260px] sm:h-[320px] rounded-2xl overflow-hidden flex items-center justify-center my-4 group">
            {slides.map((slide, index) => (
              <div
                key={slide.name}
                className={`absolute inset-0 flex items-center justify-center transition-all duration-700 ease-in-out ${
                  index === currentSlide
                    ? 'opacity-100 scale-100 z-10'
                    : 'opacity-0 scale-95 pointer-events-none z-0'
                }`}
              >
                <div className="relative w-full h-full p-2 flex items-center justify-center">
                  <Image
                    src={slide.image}
                    alt={slide.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 600px"
                    className="object-contain drop-shadow-md"
                    priority={index === 0}
                  />
                </div>
              </div>
            ))}

            {/* Setas discretas para navegação manual */}
            <button
              onClick={prevSlide}
              aria-label="Slide anterior"
              className="absolute left-2 z-20 w-9 h-9 rounded-full bg-slate-900/10 hover:bg-slate-900/20 backdrop-blur-xs flex items-center justify-center text-slate-700 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              onClick={nextSlide}
              aria-label="Próximo slide"
              className="absolute right-2 z-20 w-9 h-9 rounded-full bg-slate-900/10 hover:bg-slate-900/20 backdrop-blur-xs flex items-center justify-center text-slate-700 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Paginação em Pontos (Exatamente como no anexo: container em pílula com 5 bolinhas) */}
          <div className="flex justify-center mt-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-200/70 backdrop-blur-xs">
              {slides.map((_, dotIndex) => (
                <button
                  key={dotIndex}
                  onClick={() => setCurrentSlide(dotIndex)}
                  aria-label={`Ir para slide ${dotIndex + 1}`}
                  className={`transition-all duration-300 rounded-full ${
                    dotIndex === currentSlide
                      ? 'w-4 h-2.5 bg-slate-700'
                      : 'w-2.5 h-2.5 bg-slate-400/80 hover:bg-slate-500'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Botão de Solicitação da Seção */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <a
              href={`${whatsappUrl}?text=${encodeURIComponent(
                'Olá! Gostaria de falar sobre locação e venda de equipamentos corporativos.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-tight font-bold tracking-wide transition-all shadow-md hover:shadow-lg"
            >
              <MessageCircle className="w-4 h-4 text-cyan-400" />
              <span>Consultar Condições de Locação</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </a>

            <span className="text-xs font-mono font-medium text-slate-500">
              {currentSlide + 1} de {slides.length} • {slides[currentSlide].name}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

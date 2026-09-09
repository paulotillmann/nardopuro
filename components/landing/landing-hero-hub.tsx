'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ArrowRight, MessageCircle, ShieldCheck, Award, Cpu } from 'lucide-react';
import LightRays from './LightRays';

interface LandingHeroHubProps {
  whatsappUrl: string;
}

interface HubPoint {
  id: string;
  title: string;
  subtitle: string;
  positionDesktop: string;
  path: string;
  startPoint: { x: number; y: number };
  endPoint: { x: number; y: number };
}

export function LandingHeroHub({ whatsappUrl }: LandingHeroHubProps) {
  // Os 5 nós organizados em sentido horário com trajetórias do centro até o quadro
  const hubPoints: HubPoint[] = [
    {
      id: 'tecnologia',
      title: 'Tecnologia de ponta',
      subtitle: 'Com garantia de performance máxima',
      positionDesktop: 'top-10 left-2 lg:-left-6',
      path: 'M 450 380 L 390 350 L 320 220 L 220 220',
      startPoint: { x: 450, y: 380 },
      endPoint: { x: 220, y: 220 },
    },
    {
      id: 'dell',
      title: 'Parceria oficial Dell',
      subtitle: 'Confiabilidade, inovação e procedência',
      positionDesktop: 'top-12 right-2 lg:-right-4',
      path: 'M 460 380 L 510 350 L 580 230 L 680 230',
      startPoint: { x: 460, y: 380 },
      endPoint: { x: 680, y: 230 },
    },
    {
      id: 'locacao',
      title: 'Locação corporativa',
      subtitle: 'Atualização tecnológica constante',
      positionDesktop: 'top-1/2 -translate-y-1/2 -right-4 lg:-right-12',
      path: 'M 465 400 L 500 400 L 560 395 L 700 395',
      startPoint: { x: 465, y: 400 },
      endPoint: { x: 700, y: 395 },
    },
    {
      id: 'suporte',
      title: 'Suporte avançado',
      subtitle: 'Atendimento sob medida para empresas',
      positionDesktop: 'bottom-16 right-4 lg:right-2',
      path: 'M 460 420 L 510 450 L 570 540 L 680 540',
      startPoint: { x: 460, y: 420 },
      endPoint: { x: 680, y: 540 },
    },
    {
      id: 'solucoes',
      title: 'Soluções completas',
      subtitle: 'Equipamentos, insumos e suporte',
      positionDesktop: 'bottom-24 left-4 lg:-left-2',
      path: 'M 440 410 L 390 440 L 330 520 L 230 520',
      startPoint: { x: 440, y: 410 },
      endPoint: { x: 230, y: 520 },
    },
  ];

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // O nó ativo é o apontado manualmente pelo usuário ou o ciclo automático
  const activeId = hoveredId || hubPoints[currentIndex]?.id || hubPoints[0].id;
  const activePoint = hubPoints.find((p) => p.id === activeId) || hubPoints[0];

  // Efeito automático passando entre cada opção a cada 5,5 segundos
  React.useEffect(() => {
    if (hoveredId !== null) return; // Pausa a rotação se o usuário estiver com o mouse sobre uma opção

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % hubPoints.length);
    }, 5500); // 5,5 segundos por opção

    return () => clearInterval(interval);
  }, [hoveredId, hubPoints.length]);

  const handleMouseEnter = (id: string, index: number) => {
    setHoveredId(id);
    setCurrentIndex(index);
  };

  const handleMouseLeave = () => {
    setHoveredId(null);
  };

  return (
    <section
      id="home"
      className="relative min-h-screen pt-28 pb-20 overflow-hidden bg-[#030712] flex flex-col justify-center"
    >
      {/* Background Ambient Glows & Cyber Matrix (tons de azul forte e ciano) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* LightRays Volumetric Cyber Lighting Effect */}
        <div style={{ width: '100%', height: '600px', position: 'relative' }}>
          <LightRays
            raysOrigin="top-center"
            raysColor="#00ffff"
            raysSpeed={1.5}
            lightSpread={0.8}
            rayLength={1.2}
            followMouse={true}
            mouseInfluence={0.1}
            noiseAmount={0.1}
            distortion={0.05}
            className="custom-rays"
          />
        </div>

        {/* Gradiente radial azul elétrico profundo */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] sm:w-[900px] h-[550px] bg-radial from-cyan-600/18 via-blue-700/10 to-transparent blur-3xl" />
        <div className="absolute top-1/3 right-10 w-[450px] h-[450px] bg-blue-600/15 rounded-full blur-[120px]" />
        <div className="absolute bottom-10 left-10 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[140px]" />

        {/* Grid sutil de circuitos e tecnologia */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(0, 240, 255, 0.4) 1px, transparent 0)`,
            backgroundSize: '40px 40px',
          }}
        />

        {/* Linhas diagonais com brilho suave */}
        <svg
          className="absolute inset-0 w-full h-full stroke-cyan-500/10"
          xmlns="http://www.w3.org/2000/svg"
        >
          <line x1="0" y1="20%" x2="100%" y2="80%" strokeWidth="0.7" strokeDasharray="6 8" />
          <line x1="0" y1="70%" x2="100%" y2="30%" strokeWidth="0.7" strokeDasharray="4 6" />
        </svg>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full z-10">
        {/* Top Chip / Badge */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#07132a]/80 border border-cyan-500/30 text-cyan-300 text-xs font-mono tracking-wider shadow-[0_0_15px_rgba(0,240,255,0.15)]">
            <span>TI INFORMÁTICA • PARCEIRO OFICIAL DELL</span>
          </div>
        </div>

        {/* Hero Hub Central (Inspirado diretamente na imagem de referência) */}
        <div className="relative w-full max-w-4xl mx-auto my-4 sm:my-8 h-[440px] sm:h-[500px] lg:h-[540px] flex items-center justify-center">
          {/* SVG Connector Lines (Trilhas de circuitos que conectam os 5 nós ao núcleo) */}
          <svg
            className="hidden sm:block absolute inset-0 w-full h-full pointer-events-none z-0"
            viewBox="0 0 900 800"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              <filter id="neon-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="intense-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="7" result="blur1" />
                <feGaussianBlur stdDeviation="3" result="blur2" />
                <feMerge>
                  <feMergeNode in="blur1" />
                  <feMergeNode in="blur2" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <linearGradient id="laser-tail-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#00f0ff" stopOpacity="0" />
                <stop offset="50%" stopColor="#00f0ff" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
              </linearGradient>
              <radialGradient id="laser-flare-grad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="40%" stopColor="#00f0ff" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#00f0ff" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Linhas condutoras de circuito para cada nó */}
            {hubPoints.map((point) => {
              const isActive = point.id === activeId;
              return (
                <g key={point.id}>
                  {/* Aura suave quando ativo */}
                  {isActive && (
                    <path
                      d={point.path}
                      fill="none"
                      stroke="#00f0ff"
                      strokeWidth="4"
                      opacity="0.2"
                      filter="url(#neon-glow)"
                    />
                  )}

                  {/* Trilha condutora base */}
                  <path
                    d={point.path}
                    fill="none"
                    stroke={isActive ? '#00f0ff' : 'rgba(0, 240, 255, 0.22)'}
                    strokeWidth={isActive ? '2' : '1.5'}
                    strokeDasharray={isActive ? 'none' : '4 4'}
                    filter={isActive ? 'url(#neon-glow)' : undefined}
                    className="transition-colors duration-500"
                  />
                </g>
              );
            })}

            {/* Pontos de conexão no círculo central e nos quadros */}
            {hubPoints.map((point) => {
              const isActive = point.id === activeId;
              return (
                <g key={`nodes-${point.id}`}>
                  {/* Ponto de emissão no anel do círculo central */}
                  <circle
                    cx={point.startPoint.x}
                    cy={point.startPoint.y}
                    r={isActive ? 4 : 2.5}
                    fill={isActive ? '#00f0ff' : 'rgba(0, 240, 255, 0.35)'}
                    filter={isActive ? 'url(#neon-glow)' : undefined}
                  />
                  {isActive && (
                    <circle
                      cx={point.startPoint.x}
                      cy={point.startPoint.y}
                      r="2.5"
                      fill="#ffffff"
                    />
                  )}
                  {/* Ponto de recepção no quadro */}
                  <circle
                    cx={point.endPoint.x}
                    cy={point.endPoint.y}
                    r={isActive ? 4.5 : 3}
                    fill={isActive ? '#00f0ff' : 'rgba(0, 240, 255, 0.35)'}
                    filter={isActive ? 'url(#neon-glow)' : undefined}
                  />
                </g>
              );
            })}

            {/* O RAIO DE LUZ / ENERGIA QUE SAI DO CÍRCULO CENTRAL E VAI ATÉ O QUADRO */}
            {activePoint && (
              <g key={`beam-${activePoint.id}`}>
                {/* O animateMotion percorre a trajetória estritamente do centro para o quadro */}
                <animateMotion
                  dur="1s"
                  repeatCount="indefinite"
                  path={activePoint.path}
                  rotate="auto"
                />
                {/* Cauda brilhante do raio apontando para trás (de volta ao centro de onde partiu) */}
                <line
                  x1="-45"
                  y1="0"
                  x2="0"
                  y2="0"
                  stroke="url(#laser-tail-grad)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  filter="url(#neon-glow)"
                />
                {/* Brilho externo do pulso */}
                <circle r="14" fill="url(#laser-flare-grad)" opacity="0.85" />
                {/* Halo elétrico neon */}
                <circle r="6.5" fill="#00f0ff" filter="url(#intense-glow)" />
                {/* Núcleo do raio super brilhante em branco */}
                <circle r="3.5" fill="#ffffff" />
              </g>
            )}
          </svg>

          {/* O Círculo Central Tridimensional com a Logomarca */}
          <div className="relative z-10 flex items-center justify-center group">
            {/* Halo externo com gradiente azul forte pulsante sincronizado */}
            <div className="absolute -inset-6 sm:-inset-10 rounded-full bg-radial from-cyan-500/30 via-blue-600/15 to-transparent blur-2xl animate-pulse" />

            {/* Anel Externo Metálico com acabamento tech e rebites sutis */}
            <div className="relative w-56 h-56 sm:w-72 sm:h-72 md:w-80 md:h-80 rounded-full p-2.5 sm:p-4 bg-gradient-to-b from-[#101b33] via-[#070e20] to-[#040813] border-2 border-cyan-500/40 shadow-[0_0_60px_rgba(0,240,255,0.3),inset_0_0_40px_rgba(0,0,0,0.9)] flex items-center justify-center transition-transform duration-500 group-hover:scale-105">
              {/* Anel Intermediário ranhurado tipo turbina de dados */}
              <div className="w-full h-full rounded-full p-2.5 sm:p-3.5 bg-[#050b18] border border-cyan-400/25 shadow-[inset_0_2px_15px_rgba(0,240,255,0.2)] flex items-center justify-center relative">
                {/* Marcadores circulares de circuito ao redor do anel */}
                <div className="absolute inset-2 rounded-full border border-dashed border-cyan-500/30 animate-[spin_60s_linear_infinite]" />

                {/* Núcleo Central Acomodando a Logomarca Oficial */}
                <div className="relative w-36 h-36 sm:w-48 sm:h-48 rounded-full overflow-hidden bg-radial from-[#0a152e] via-[#040814] to-black border-2 border-cyan-400/60 shadow-[0_0_40px_rgba(0,240,255,0.45)] flex items-center justify-center p-4">
                  <Image
                    src="/img/logo_tiinformatica.png"
                    alt="TI Informática Processador Central"
                    width={180}
                    height={180}
                    className="object-contain w-full h-full drop-shadow-[0_0_25px_rgba(0,240,255,0.7)]"
                    priority
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Os 5 Apontamentos / Quadros Interativos em Desktop com borda refinada e suave */}
          {hubPoints.map((point, index) => {
            const isActive = activeId === point.id;
            return (
              <div
                key={point.id}
                onMouseEnter={() => handleMouseEnter(point.id, index)}
                onMouseLeave={handleMouseLeave}
                className={`hidden sm:flex absolute ${point.positionDesktop} z-20 items-center gap-3 px-4 py-2.5 rounded-xl backdrop-blur-md transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'border border-cyan-400/80 bg-[#081328]/95 shadow-[0_0_15px_rgba(0,240,255,0.2)] scale-[1.02]'
                    : 'border border-cyan-500/20 bg-[#060e1f]/80 hover:border-cyan-400/40 hover:shadow-[0_0_10px_rgba(0,240,255,0.1)]'
                }`}
              >
                <div className="flex flex-col text-left">
                  <span
                    className={`font-tight font-bold text-base transition-colors duration-300 ${
                      isActive ? 'text-white' : 'text-slate-200'
                    }`}
                  >
                    {point.title}
                  </span>
                  <span
                    className={`text-xs font-sans transition-colors duration-300 ${
                      isActive ? 'text-cyan-300/90 font-medium' : 'text-slate-400'
                    }`}
                  >
                    {point.subtitle}
                  </span>
                </div>
                <span
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? 'bg-cyan-400 shadow-[0_0_8px_#00f0ff]'
                      : 'bg-cyan-500/30'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Versão Mobile dos 5 Apontamentos (sincronizada com o ciclo de 2,5s e interativa ao toque) */}
        <div className="sm:hidden grid grid-cols-1 gap-2.5 mb-10 max-w-md mx-auto">
          {hubPoints.map((point, index) => {
            const isActive = activeId === point.id;
            return (
              <div
                key={point.id}
                onClick={() => {
                  setHoveredId(point.id);
                  setCurrentIndex(index);
                }}
                className={`flex items-center justify-between px-4 py-2.5 rounded-xl transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'border border-cyan-400/80 bg-[#081328]/95 shadow-[0_0_12px_rgba(0,240,255,0.18)]'
                    : 'border border-cyan-500/20 bg-[#060e1f]/80'
                }`}
              >
                <div className="flex flex-col">
                  <span
                    className={`font-tight font-bold text-xs ${
                      isActive ? 'text-white' : 'text-slate-200'
                    }`}
                  >
                    {point.title}
                  </span>
                  <span
                    className={`text-[10px] ${
                      isActive ? 'text-cyan-300/90' : 'text-slate-400'
                    }`}
                  >
                    {point.subtitle}
                  </span>
                </div>
                <span
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    isActive
                      ? 'bg-cyan-400 shadow-[0_0_8px_#00f0ff]'
                      : 'bg-cyan-500/30'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Tipografia de Impacto: Inter Tight + Instrument Serif Italic */}
        <div className="max-w-4xl mx-auto text-center mt-2 sm:mt-6">
          <h1 className="font-tight font-extrabold text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-[1.12]">
            Infraestrutura de alto desempenho com{' '}
            <span className="font-serif italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-200">
              soluções completas para transformar seu negócio.
            </span>
          </h1>

          <p className="mt-5 text-base sm:text-lg lg:text-xl text-slate-300 font-sans max-w-2xl mx-auto leading-relaxed">
            Venda e locação de computadores, servidores, impressoras e acessórios, com suporte
            especializado e parceria oficial Dell para potencializar sua empresa.
          </p>

          {/* Botões de Ação */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 text-sm sm:text-base font-tight font-bold uppercase tracking-wider text-white bg-gradient-to-r from-cyan-500 via-blue-600 to-blue-700 hover:from-cyan-400 hover:to-blue-600 rounded-xl shadow-[0_0_35px_rgba(0,240,255,0.35)] hover:shadow-[0_0_45px_rgba(0,240,255,0.55)] transition-all transform hover:-translate-y-0.5"
            >
              <MessageCircle className="w-5 h-5 text-white" />
              <span>Fale Conosco no WhatsApp</span>
            </a>

            <a
              href="#solucoes"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 text-sm sm:text-base font-tight font-medium text-slate-200 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 hover:border-cyan-500/40 transition-all"
            >
              <span>Conhecer Soluções</span>
              <ArrowRight className="w-4 h-4 text-cyan-400" />
            </a>
          </div>

          {/* Métricas / Social Proof */}
          <div className="mt-14 pt-8 border-t border-cyan-500/15 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="flex flex-col">
              <span className="font-tight font-extrabold text-2xl sm:text-3xl text-cyan-400">
                +5.000
              </span>
              <span className="text-xs sm:text-sm font-sans text-slate-400 mt-1">
                Clientes Atendidos
              </span>
            </div>

            <div className="flex flex-col">
              <span className="font-tight font-extrabold text-2xl sm:text-3xl text-white">
                +15 Anos
              </span>
              <span className="text-xs sm:text-sm font-sans text-slate-400 mt-1">
                Tradição de Mercado
              </span>
            </div>

            <div className="flex flex-col">
              <span className="font-tight font-extrabold text-2xl sm:text-3xl text-cyan-400 flex items-center justify-center gap-1">
                <Award className="w-5 h-5 inline text-cyan-400" />
                Oficial Dell
              </span>
              <span className="text-xs sm:text-sm font-sans text-slate-400 mt-1">
                Parceiro Homologado
              </span>
            </div>

            <div className="flex flex-col">
              <span className="font-tight font-extrabold text-2xl sm:text-3xl text-white">
                100%
              </span>
              <span className="text-xs sm:text-sm font-sans text-slate-400 mt-1">
                Foco em Produtividade
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

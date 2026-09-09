'use client';

import React, { useEffect } from 'react';
import { LandingHeader } from './landing-header';
import { LandingHeroHub } from './landing-hero-hub';
import { LandingBenefits } from './landing-benefits';
import { LandingProducts } from './landing-products';
import { LandingSupport } from './landing-support';
import { LandingEquipmentSlider } from './landing-equipment-slider';
import { LandingAbout } from './landing-about';
import { LandingFaq } from './landing-faq';
import { LandingContact } from './landing-contact';
import { LandingFooter } from './landing-footer';
import { SmoothScrollManager } from './smooth-scroll-manager';

const WHATSAPP_URL = 'https://wa.me/553493390722';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#030712] text-white selection:bg-cyan-500 selection:text-black font-sans">
      {/* Gerenciador de Rolagem Suave GSAP + Lenis */}
      <SmoothScrollManager />

      {/* Header Fixo com Glassmorphism */}
      <LandingHeader whatsappUrl={WHATSAPP_URL} />

      {/* Hero Central com Hub Cibernético da Logomarca e os 5 Apontamentos */}
      <main>
        <LandingHeroHub whatsappUrl={WHATSAPP_URL} />

        {/* 01. Diferenciais Competitivos */}
        <LandingBenefits />

        {/* 02. Produtos e Equipamentos Corporativos */}
        <LandingProducts whatsappUrl={WHATSAPP_URL} />

        {/* 03. Suporte Corporativo Especializado */}
        <LandingSupport whatsappUrl={WHATSAPP_URL} />

        {/* 04. Locação e Venda com Slider Dinâmico de Equipamentos */}
        <LandingEquipmentSlider whatsappUrl={WHATSAPP_URL} />

        {/* 05. Quem Somos e Trajetória */}
        <LandingAbout />

        {/* 05. Perguntas Frequentes (FAQ) */}
        <LandingFaq />

        {/* 06. Contato Direto & Conversão */}
        <LandingContact whatsappUrl={WHATSAPP_URL} />
      </main>

      {/* Rodapé com Link Sutil para /mobile */}
      <LandingFooter />
    </div>
  );
}

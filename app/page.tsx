import type { Metadata } from 'next';
import { LandingPage } from '@/components/landing';

export const metadata: Metadata = {
  title: 'TI Informática | Venda, Locação e Suporte Corporativo de TI',
  description:
    'Soluções completas em TI para empresas: venda e locação de computadores, servidores, impressoras e conectividade. Parceiro oficial Dell com suporte técnico avançado.',
};

export default function Home() {
  return <LandingPage />;
}

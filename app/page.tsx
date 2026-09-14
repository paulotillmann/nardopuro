import type { Metadata } from 'next';
import { LandingPage } from '@/components/landing';

export const metadata: Metadata = {
  title: 'Nardo Puro | Venda, Locação e Gestão Empresarial',
  description:
    'Soluções completas em TI para empresas: venda e locação de computadores, servidores, impressoras e conectividade. Parceiro oficial Dell com suporte técnico avançado.',
};

export default function Home() {
  return <LandingPage />;
}

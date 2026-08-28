'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Boxes,
  ArrowUpRight,
  TrendingUp,
  DollarSign,
  FileText,
  Building2,
  User,
  Calendar,
  Layers,
} from 'lucide-react';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';
import type { MovimentacaoRow } from './types';

export interface MovementDetailsDrawerProps {
  isOpen: boolean;
  movement: MovimentacaoRow | null;
  onClose: () => void;
}

export function MovementDetailsDrawer({
  isOpen,
  movement,
  onClose,
}: MovementDetailsDrawerProps) {
  // Fecha com a tecla Escape e bloqueia scroll do body
  React.useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  const dataMovimento = movement?.dataMovimento ? new Date(movement.dataMovimento) : null;
  const dataNfFormatted = movement?.dataNf
    ? new Date(movement.dataNf + 'T00:00:00').toLocaleDateString('pt-BR')
    : null;

  const saldoAnt = parseFloat(String(movement?.saldoAnterior || '0'));
  const saldoPos = parseFloat(String(movement?.saldoPosterior || '0'));
  const qtd = parseFloat(String(movement?.quantidade || '0'));

  return (
    <AnimatePresence>
      {isOpen && movement && (
        <div className="fixed inset-0 z-50 flex justify-end overflow-hidden">
          {/* Backdrop com fade suave e blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Slide-Over Panel animado da direita para a esquerda */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{
              type: 'spring',
              damping: 32,
              stiffness: 320,
              mass: 0.8,
            }}
            className="relative z-50 w-full max-w-lg h-full bg-surface border-l border-border shadow-2xl flex flex-col will-change-transform"
          >
            {/* Header Fixo */}
            <div className="p-5 border-b border-border bg-surface-subtle shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-3 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <TrendingUp size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-fg-primary">
                      Movimentação de Estoque #{movement.codigo}
                    </h3>
                    <p className="text-xs text-fg-muted font-mono">
                      ID: {movement.id}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer h-8 w-8 inline-flex items-center justify-center rounded-2 text-fg-muted hover:text-fg-primary hover:bg-brand-100 transition-colors"
                  title="Fechar"
                >
                  <X className="size-4.5" />
                </button>
              </div>

              <div className="flex items-center gap-2 pt-2.5 flex-wrap">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  <ArrowUpRight size={12} />
                  {movement.tipoEntrada || movement.tipoMovimento}
                </span>
                {dataMovimento && (
                  <span className="text-xs text-fg-muted flex items-center gap-1">
                    <Calendar size={12} />
                    {dataMovimento.toLocaleDateString('pt-BR')} às{' '}
                    {dataMovimento.toLocaleTimeString('pt-BR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                )}
              </div>
            </div>

            {/* Corpo Rolável */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* Card Produto */}
              <div className="rounded-4 border border-border bg-brand-50/50 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-fg-primary uppercase tracking-wider">
                  <Boxes size={14} className="text-accent-9" />
                  <span>Dados do Produto</span>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="font-bold text-fg-primary text-sm uppercase">
                    {movement.produtoDescricao || '—'}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-fg-muted">
                    <div>
                      <span className="font-medium text-fg-secondary">Cód. Produto:</span>{' '}
                      <span className="font-mono font-semibold text-fg-primary">
                        #{movement.produtoCodigo || '—'}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-fg-secondary">Unidade:</span>{' '}
                      <span className="font-semibold text-fg-primary">
                        {movement.produtoUnidade || 'UND'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Fluxo do Saldo (Extrato Progressivo) */}
              <div className="rounded-4 border border-emerald-500/20 bg-emerald-500/5 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
                    <Layers size={14} />
                    <span>Extrato de Saldo</span>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    Impacto no Almoxarifado
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center pt-1">
                  <div className="rounded-3 border border-border/80 bg-surface p-2.5 shadow-xs">
                    <span className="block text-[10px] uppercase font-bold text-fg-muted">
                      Saldo Anterior
                    </span>
                    <span className="text-base font-bold font-mono text-fg-secondary mt-0.5 block">
                      {saldoAnt.toFixed(0)}
                    </span>
                    <span className="text-[9px] text-fg-muted">{movement.produtoUnidade || 'UND'}</span>
                  </div>

                  <div className="rounded-3 border border-emerald-500/30 bg-emerald-500/10 p-2.5 shadow-xs">
                    <span className="block text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-300">
                      Quantidade (+/-)
                    </span>
                    <span className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                      +{qtd.toFixed(0)}
                    </span>
                    <span className="text-[9px] text-emerald-600/80 font-medium">Entrada</span>
                  </div>

                  <div className="rounded-3 border border-emerald-500/40 bg-emerald-500/20 p-2.5 shadow-xs">
                    <span className="block text-[10px] uppercase font-bold text-emerald-800 dark:text-emerald-200">
                      Saldo Posterior
                    </span>
                    <span className="text-base font-bold font-mono text-emerald-700 dark:text-emerald-300 mt-0.5 block">
                      {saldoPos.toFixed(0)}
                    </span>
                    <span className="text-[9px] text-emerald-700/80 font-medium">{movement.produtoUnidade || 'UND'}</span>
                  </div>
                </div>
              </div>

              {/* Card Valores Financeiros */}
              <div className="rounded-4 border border-border bg-surface p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-fg-primary uppercase tracking-wider">
                  <DollarSign size={14} className="text-emerald-600" />
                  <span>Valores Financeiros</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-3 bg-brand-50 p-2.5 border border-border/70">
                    <span className="text-[10px] uppercase font-semibold text-fg-muted block">
                      Custo Unitário
                    </span>
                    <span className="font-mono text-sm font-bold text-fg-primary mt-0.5 block">
                      {formatCurrencyBRL(movement.custoUnitario)}
                    </span>
                  </div>
                  <div className="rounded-3 bg-brand-50 p-2.5 border border-border/70">
                    <span className="text-[10px] uppercase font-semibold text-fg-muted block">
                      Custo Total da Entrada
                    </span>
                    <span className="font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                      {formatCurrencyBRL(movement.custoTotal)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Nota Fiscal & Fornecedor */}
              <div className="rounded-4 border border-border bg-surface p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-fg-primary uppercase tracking-wider">
                  <FileText size={14} className="text-sky-600" />
                  <span>Nota Fiscal & Fornecedor</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-start gap-2">
                    <Building2 size={13} className="text-fg-muted shrink-0 mt-0.5" />
                    <div>
                      <span className="text-fg-muted block">Fornecedor:</span>
                      <span className="font-semibold text-fg-primary">
                        {movement.fornecedorNome || 'Não informado / Sem vínculo'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-border/50">
                    <div>
                      <span className="text-fg-muted block">Número da NF:</span>
                      <span className="font-mono font-semibold text-fg-primary">
                        {movement.numeroNf ? `NF ${movement.numeroNf}` : 'Não informado'}
                      </span>
                    </div>
                    <div>
                      <span className="text-fg-muted block">Série / Emissão:</span>
                      <span className="font-semibold text-fg-primary">
                        {movement.serieNf ? `Série ${movement.serieNf}` : '—'}
                        {dataNfFormatted ? ` em ${dataNfFormatted}` : ''}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Auditoria & Operador */}
              <div className="rounded-4 border border-border bg-surface p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-fg-primary uppercase tracking-wider">
                  <User size={14} className="text-indigo-600" />
                  <span>Auditoria & Operador</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-fg-muted">Registrado por:</span>
                    <span className="font-semibold text-fg-primary">{movement.userName || 'Sistema'}</span>
                  </div>
                  {movement.userId && (
                    <div className="flex justify-between items-center">
                      <span className="text-fg-muted">ID do Usuário:</span>
                      <span className="font-mono text-[10px] text-fg-muted truncate max-w-[200px]">
                        {movement.userId}
                      </span>
                    </div>
                  )}
                  {movement.motivo && (
                    <div className="pt-2 border-t border-border/50">
                      <span className="text-fg-muted block mb-1">Motivo / Observações:</span>
                      <p className="rounded-2 bg-brand-50 p-2.5 text-xs text-fg-secondary italic border border-border/60">
                        &quot;{movement.motivo}&quot;
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer Fixo */}
            <div className="p-4 border-t border-border bg-surface-subtle shrink-0 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-3 border border-border bg-surface px-4 py-2 text-xs font-semibold text-fg-secondary hover:bg-brand-100 transition-colors cursor-pointer"
              >
                Fechar Detalhes
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

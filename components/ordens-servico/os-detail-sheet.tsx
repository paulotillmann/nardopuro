'use client';

import * as React from 'react';
import {
  X,
  Clock,
  User,
  Building2,
  Phone,
  Wrench,
  MessageSquare,
  ArrowRightLeft,
  Trash2,
  Pencil,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';
import { format, formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { OSComHistorico, StatusOS, TipoServico, PrioridadeOS } from './types';
import {
  STATUS_CONFIG,
  TIPO_SERVICO_LABELS,
  PRIORIDADE_CONFIG,
} from './types';

interface OSDetailSheetProps {
  isOpen: boolean;
  os: OSComHistorico | null;
  onClose: () => void;
  onChangeStatus?: (novoStatus: StatusOS) => void;
  onEdit?: (os: OSComHistorico) => void;
  onDelete?: (os: OSComHistorico) => void;
}

export function OSDetailSheet({
  isOpen,
  os,
  onClose,
  onChangeStatus,
  onEdit,
  onDelete,
}: OSDetailSheetProps) {
  if (!isOpen || !os) return null;

  const statusConfig = STATUS_CONFIG[os.status as StatusOS];
  const prioridadeConfig = PRIORIDADE_CONFIG[os.prioridade as PrioridadeOS];
  const tipoLabel = TIPO_SERVICO_LABELS[os.tipoServico as TipoServico];

  // Determinar ações permitidas
  const TRANSICOES: Record<StatusOS, StatusOS[]> = {
    ABERTO: ['EM_ANDAMENTO', 'CANCELADO'],
    EM_ANDAMENTO: ['AGUARDANDO_CLIENTE', 'CONCLUIDO', 'CANCELADO'],
    AGUARDANDO_CLIENTE: ['EM_ANDAMENTO', 'CONCLUIDO', 'CANCELADO'],
    CONCLUIDO: ['EM_ANDAMENTO', 'CANCELADO'],
    FECHADO: ['CONCLUIDO'],
    CANCELADO: [],
  };

  const transicoesPermitidas = TRANSICOES[os.status as StatusOS] || [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="relative w-full max-w-lg bg-surface border-l border-border shadow-2xl animate-in slide-in-from-right duration-300 overflow-y-auto">
        <div className="p-5 space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-fg-muted">
                  OS #{os.numero}
                </span>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold',
                    statusConfig.badgeBg,
                    statusConfig.badgeText,
                  )}
                >
                  {statusConfig.label}
                </span>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold',
                    prioridadeConfig.color,
                  )}
                >
                  <span className={cn('h-1.5 w-1.5 rounded-full', prioridadeConfig.dotColor)} />
                  {prioridadeConfig.label}
                </span>
              </div>
              <h2 className="text-tgph-4 font-bold text-fg-primary leading-snug">
                {os.titulo}
              </h2>
            </div>
            <div className="flex items-center gap-1">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(os)}
                  className="p-1.5 rounded-3 hover:bg-brand-100 text-fg-muted hover:text-amber-500 transition-colors cursor-pointer"
                  title="Editar OS"
                >
                  <Pencil size={16} />
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(os)}
                  className="p-1.5 rounded-3 hover:bg-rose-500/10 text-fg-muted hover:text-rose-600 transition-colors cursor-pointer"
                  title="Excluir OS"
                >
                  <Trash2 size={16} />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-3 hover:bg-brand-100 text-fg-muted hover:text-fg-primary transition-colors cursor-pointer"
                title="Fechar"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Info Cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-3 border border-border/60 bg-brand-50/30 p-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-fg-muted mb-1">
                <Wrench size={11} /> Tipo
              </div>
              <span className="text-xs font-semibold text-fg-primary">{tipoLabel}</span>
            </div>
            <div className="rounded-3 border border-border/60 bg-brand-50/30 p-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-fg-muted mb-1">
                <Clock size={11} /> Abertura
              </div>
              <span className="text-xs font-semibold text-fg-primary">
                {format(new Date(os.dataAbertura), "dd/MM/yy 'às' HH:mm", { locale: ptBR })}
              </span>
            </div>
            {os.clienteNome && (
              <div className="rounded-3 border border-border/60 bg-brand-50/30 p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-fg-muted mb-1">
                  <Building2 size={11} /> Cliente
                </div>
                <span className="text-xs font-semibold text-fg-primary">{os.clienteNome}</span>
              </div>
            )}
            {os.tecnicoNome && (
              <div className="rounded-3 border border-border/60 bg-brand-50/30 p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-fg-muted mb-1">
                  <User size={11} /> Técnico
                </div>
                <span className="text-xs font-semibold text-fg-primary">{os.tecnicoNome}</span>
              </div>
            )}
            {os.contatoNome && (
              <div className="rounded-3 border border-border/60 bg-brand-50/30 p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-fg-muted mb-1">
                  <Phone size={11} /> Contato
                </div>
                <span className="text-xs font-semibold text-fg-primary">
                  {os.contatoNome} {os.contatoTelefone && `· ${os.contatoTelefone}`}
                </span>
              </div>
            )}
          </div>

          {/* Descrição */}
          {os.descricao && (
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-fg-muted mb-1.5">
                Descrição
              </h4>
              <p className="text-xs text-fg-secondary leading-relaxed whitespace-pre-wrap rounded-3 border border-border/50 bg-brand-50/20 p-3">
                {os.descricao}
              </p>
            </div>
          )}

          {/* Solução */}
          {os.solucaoAplicada && (
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-fg-muted mb-1.5">
                Solução Aplicada
              </h4>
              <p className="text-xs text-fg-secondary leading-relaxed whitespace-pre-wrap rounded-3 border border-emerald-500/20 bg-emerald-500/5 p-3">
                {os.solucaoAplicada}
              </p>
            </div>
          )}

          {/* Observações Internas */}
          {os.observacoesInternas && (
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-fg-muted mb-1.5">
                Observações Internas
              </h4>
              <p className="text-xs text-fg-secondary leading-relaxed whitespace-pre-wrap rounded-3 border border-border/50 bg-brand-50/20 p-3">
                {os.observacoesInternas}
              </p>
            </div>
          )}

          {/* Ações de Status */}
          {transicoesPermitidas.length > 0 && onChangeStatus && (
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-fg-muted mb-2">
                Ações
              </h4>
              <div className="flex flex-wrap gap-2">
                {transicoesPermitidas.map((status) => {
                  const config = STATUS_CONFIG[status];
                  return (
                    <Button
                      key={status}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onChangeStatus(status)}
                      className={cn(
                        'gap-1.5 text-[11px] cursor-pointer',
                        status === 'CANCELADO' && 'border-rose-500/30 text-rose-600 hover:bg-rose-500/10',
                      )}
                    >
                      <ArrowRightLeft size={12} />
                      {config.label}
                    </Button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Histórico de Status */}
          {os.historico && os.historico.length > 0 && (
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-fg-muted mb-2">
                Histórico de Status
              </h4>
              <div className="space-y-2">
                {os.historico.map((h) => {
                  const novoConfig = STATUS_CONFIG[h.statusNovo as StatusOS];
                  return (
                    <div
                      key={h.id}
                      className="flex items-start gap-2.5 rounded-3 border border-border/40 bg-brand-50/20 p-2.5"
                    >
                      <div className={cn('mt-0.5 h-2 w-2 rounded-full shrink-0', novoConfig ? 'bg-current ' + novoConfig.color : 'bg-slate-400')} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          {h.statusAnterior && (
                            <>
                              <span className="text-[10px] font-semibold text-fg-muted">
                                {STATUS_CONFIG[h.statusAnterior as StatusOS]?.label || h.statusAnterior}
                              </span>
                              <span className="text-[10px] text-fg-muted">→</span>
                            </>
                          )}
                          <span className={cn('text-[10px] font-bold', novoConfig?.badgeText)}>
                            {novoConfig?.label || h.statusNovo}
                          </span>
                        </div>
                        {h.observacao && (
                          <p className="text-[11px] text-fg-muted mt-0.5 line-clamp-2">
                            {h.observacao}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-1 text-[10px] text-fg-muted/70">
                          <span>{h.userName || 'Sistema'}</span>
                          <span>·</span>
                          <span>
                            {formatDistanceToNow(new Date(h.createdAt), {
                              addSuffix: true,
                              locale: ptBR,
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

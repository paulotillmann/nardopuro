'use client';

import { Phone, MessageSquare, Clock, User, Wrench, ChevronRight, AlertTriangle } from 'lucide-react';
import type { OSRow, StatusOS, PrioridadeOS } from '@/components/ordens-servico/types';
import { cn } from '@/lib/utils/cn';

interface OSMobileCardProps {
  os: OSRow;
  onSelect: (os: OSRow) => void;
}

const STATUS_CONFIG: Record<StatusOS, { label: string; bg: string; text: string; border: string }> = {
  ABERTO: {
    label: 'Aberto',
    bg: 'bg-sky-50 dark:bg-sky-500/15',
    text: 'text-sky-700 dark:text-sky-400',
    border: 'border-sky-200 dark:border-sky-500/30',
  },
  EM_ANDAMENTO: {
    label: 'Em Andamento',
    bg: 'bg-amber-50 dark:bg-amber-500/15',
    text: 'text-amber-700 dark:text-amber-400',
    border: 'border-amber-200 dark:border-amber-500/30',
  },
  AGUARDANDO_CLIENTE: {
    label: 'Aguardando Cliente',
    bg: 'bg-purple-50 dark:bg-purple-500/15',
    text: 'text-purple-700 dark:text-purple-400',
    border: 'border-purple-200 dark:border-purple-500/30',
  },
  CONCLUIDO: {
    label: 'Concluído',
    bg: 'bg-emerald-50 dark:bg-emerald-500/15',
    text: 'text-emerald-700 dark:text-emerald-400',
    border: 'border-emerald-200 dark:border-emerald-500/30',
  },
  FECHADO: {
    label: 'Fechado',
    bg: 'bg-slate-100 dark:bg-zinc-500/15',
    text: 'text-slate-600 dark:text-zinc-400',
    border: 'border-slate-200 dark:border-zinc-500/30',
  },
  CANCELADO: {
    label: 'Cancelado',
    bg: 'bg-rose-50 dark:bg-rose-500/15',
    text: 'text-rose-700 dark:text-rose-400',
    border: 'border-rose-200 dark:border-rose-500/30',
  },
};

const PRIORIDADE_CONFIG: Record<PrioridadeOS, { label: string; color: string; badge: string }> = {
  URGENTE: {
    label: 'Urgente',
    color: 'text-red-600 dark:text-red-400',
    badge: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/20 dark:text-red-300 dark:border-red-500/40 animate-pulse',
  },
  ALTA: {
    label: 'Alta',
    color: 'text-amber-600 dark:text-amber-400',
    badge: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  },
  MEDIA: {
    label: 'Média',
    color: 'text-sky-600 dark:text-sky-400',
    badge: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
  },
  BAIXA: {
    label: 'Baixa',
    color: 'text-slate-500 dark:text-zinc-400',
    badge: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-zinc-500/15 dark:text-zinc-300 dark:border-zinc-500/30',
  },
};

function formatPhoneForWhatsApp(phone: string) {
  const clean = phone.replace(/\D/g, '');
  if (!clean) return '';
  // Se não tiver DDI (55), adiciona
  if (clean.length === 10 || clean.length === 11) {
    return `55${clean}`;
  }
  return clean;
}

export function OSMobileCard({ os, onSelect }: OSMobileCardProps) {
  const statusCfg = STATUS_CONFIG[os.status] || STATUS_CONFIG.ABERTO;
  const prioridadeCfg = PRIORIDADE_CONFIG[os.prioridade] || PRIORIDADE_CONFIG.MEDIA;

  const dataAberturaStr = new Date(os.dataAbertura).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  const whatsappPhone = os.contatoTelefone ? formatPhoneForWhatsApp(os.contatoTelefone) : '';

  return (
    <div
      onClick={() => onSelect(os)}
      className="group relative rounded-2xl border border-slate-200/90 dark:border-sky-500/20 bg-white dark:bg-[#0a0f1d]/90 p-4 backdrop-blur-md transition-all duration-200 hover:border-sky-400 dark:hover:border-[#00e5ff]/50 active:scale-[0.99] cursor-pointer shadow-sm dark:shadow-lg hover:shadow-md space-y-3"
    >
      {/* Top row: Number, Priority & Status */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-[#0284c7] dark:text-[#00e5ff] bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-500/30 px-2 py-0.5 rounded-lg">
            #{String(os.numero ?? '').padStart(4, '0')}
          </span>
          <span
            className={cn(
              'text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border',
              prioridadeCfg.badge
            )}
          >
            {prioridadeCfg.label}
          </span>
        </div>

        <span
          className={cn(
            'text-[11px] font-semibold px-2.5 py-0.5 rounded-full border flex items-center gap-1.5',
            statusCfg.bg,
            statusCfg.text,
            statusCfg.border
          )}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {statusCfg.label}
        </span>
      </div>

      {/* Title & Description */}
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-sky-600 dark:group-hover:text-sky-300 transition-colors">
          {os.titulo}
        </h3>
        {os.descricao && (
          <p className="text-xs text-slate-500 dark:text-zinc-400 line-clamp-1 mt-1 font-normal">
            {os.descricao}
          </p>
        )}
      </div>

      {/* Client & Technician Info */}
      <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/80 space-y-1 text-xs">
        <div className="flex items-center justify-between text-slate-700 dark:text-zinc-300">
          <span className="font-semibold text-slate-900 dark:text-white truncate max-w-[200px]">
            {os.clienteNome || 'Cliente não vinculado'}
          </span>
          <span className="text-[11px] text-slate-400 dark:text-zinc-400 flex items-center gap-1">
            <Clock className="h-3 w-3 text-slate-400 dark:text-zinc-400" />
            {dataAberturaStr}
          </span>
        </div>

        {os.contatoNome && (
          <div className="text-[11px] text-slate-500 dark:text-zinc-400 flex items-center gap-1">
            <span className="text-slate-400 dark:text-zinc-400">Contato:</span>
            <span className="text-slate-700 dark:text-zinc-200">{os.contatoNome}</span>
          </div>
        )}

        {os.tecnicoNome && (
          <div className="text-[11px] text-slate-500 dark:text-zinc-400 flex items-center gap-1">
            <User className="h-3 w-3 text-sky-600 dark:text-[#00e5ff]" />
            <span className="text-sky-700 dark:text-sky-300 font-medium">{os.tecnicoNome}</span>
          </div>
        )}
      </div>

      {/* Action footer: WhatsApp, Call, and Tap to open */}
      <div
        className="pt-2 flex items-center justify-between gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2">
          {whatsappPhone && (
            <a
              href={`https://wa.me/${whatsappPhone}?text=Ol%C3%A1%2C%20estou%20entrando%20em%20contato%20sobre%20a%20Ordem%20de%20Servi%C3%A7o%20%23${os.numero}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-400 dark:hover:bg-emerald-500/25 text-xs font-semibold active:scale-95 transition-all shadow-xs"
            >
              <MessageSquare className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>WhatsApp</span>
            </a>
          )}

          {os.contatoTelefone && (
            <a
              href={`tel:${os.contatoTelefone.replace(/\D/g, '')}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 hover:bg-sky-100 dark:bg-sky-500/15 dark:border-sky-500/30 dark:text-sky-400 dark:hover:bg-sky-500/25 text-xs font-semibold active:scale-95 transition-all shadow-xs"
            >
              <Phone className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              <span>Ligar</span>
            </a>
          )}
        </div>

        <button
          onClick={() => onSelect(os)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-[#00e5ff] hover:text-sky-800 dark:hover:text-white transition-colors cursor-pointer"
        >
          <span>Ver detalhes</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

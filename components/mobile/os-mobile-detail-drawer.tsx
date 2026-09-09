'use client';

import { useState } from 'react';
import {
  X,
  Clock,
  User,
  Building,
  Phone,
  MessageSquare,
  Wrench,
  CheckCircle2,
  PlayCircle,
  PauseCircle,
  XCircle,
  FileText,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import type { OSRow, StatusOS, PrioridadeOS } from '@/components/ordens-servico/types';
import { updateStatusOSAction } from '@/app/actions/ordens-servico';
import { toast } from 'sonner';
import { cn } from '@/lib/utils/cn';

interface OSMobileDetailDrawerProps {
  os: OSRow | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusUpdated?: () => void;
}

export function OSMobileDetailDrawer({
  os,
  isOpen,
  onClose,
  onStatusUpdated,
}: OSMobileDetailDrawerProps) {
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [showSolutionModal, setShowSolutionModal] = useState(false);
  const [targetStatus, setTargetStatus] = useState<StatusOS | null>(null);
  const [solutionText, setSolutionText] = useState('');

  if (!isOpen || !os) return null;

  async function handleStatusChange(novoStatus: StatusOS, observacao?: string) {
    if (!os) return;
    setLoadingStatus(true);
    try {
      const res = await updateStatusOSAction(os.id, novoStatus, observacao);
      if (!res.success) {
        toast.error(res.error || 'Erro ao alterar status da OS.');
      } else {
        toast.success(`Status alterado para ${novoStatus}!`);
        setShowSolutionModal(false);
        setSolutionText('');
        onStatusUpdated?.();
        onClose();
      }
    } catch (err: any) {
      toast.error(err?.message || 'Erro inesperado.');
    } finally {
      setLoadingStatus(false);
    }
  }

  function promptStatusChange(status: StatusOS) {
    if (status === 'CONCLUIDO' || status === 'CANCELADO') {
      setTargetStatus(status);
      setShowSolutionModal(true);
    } else {
      handleStatusChange(status);
    }
  }

  const dataAberturaStr = new Date(os.dataAbertura).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const whatsappPhone = os.contatoTelefone?.replace(/\D/g, '');

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/70 dark:bg-black/80 backdrop-blur-sm transition-opacity p-0 sm:p-4">
      {/* Container Principal do Drawer (Bottom Sheet) */}
      <div className="relative w-full max-w-md max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-3xl border border-slate-200/90 dark:border-sky-500/30 bg-white dark:bg-[#0a0f1d] text-slate-900 dark:text-white shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-300">
        
        {/* Handle de arrasto no topo */}
        <div className="w-full flex justify-center pt-3 pb-1">
          <div className="h-1.5 w-12 rounded-full bg-slate-300 dark:bg-zinc-700" />
        </div>

        {/* Drawer Header */}
        <div className="px-5 pt-2 pb-4 flex items-center justify-between border-b border-slate-200/80 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-sm font-bold text-sky-700 dark:text-[#00e5ff] bg-sky-50 dark:bg-sky-950/80 border border-sky-200 dark:border-sky-500/40 px-2.5 py-1 rounded-xl">
              #{String(os.numero ?? '').padStart(4, '0')}
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300">
              Detalhes da OS
            </span>
          </div>

          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-zinc-800/80 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body com Scroll */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Título & Descrição */}
          <div className="space-y-1.5">
            <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">{os.titulo}</h2>
            {os.descricao ? (
              <p className="text-xs text-slate-700 dark:text-zinc-300 bg-slate-50 dark:bg-[#050811] p-3 rounded-xl border border-slate-200 dark:border-zinc-800 leading-relaxed">
                {os.descricao}
              </p>
            ) : (
              <p className="text-xs text-slate-400 dark:text-zinc-500 italic">Sem descrição informada.</p>
            )}
          </div>

          {/* Badges de Status & Prioridade */}
          <div className="grid grid-cols-2 gap-2">
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#050811] border border-slate-200 dark:border-zinc-800">
              <span className="text-[10px] text-slate-500 dark:text-zinc-400 block font-medium">Status Atual</span>
              <span className="text-xs font-bold text-sky-700 dark:text-[#00e5ff] mt-0.5 block">{os.status}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#050811] border border-slate-200 dark:border-zinc-800">
              <span className="text-[10px] text-slate-500 dark:text-zinc-400 block font-medium">Prioridade</span>
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400 mt-0.5 block">{os.prioridade}</span>
            </div>
          </div>

          {/* Dados do Cliente & Contato */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#050811] border border-slate-200 dark:border-zinc-800/80 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-sky-700 dark:text-sky-300">
              <Building className="h-4 w-4 text-sky-600 dark:text-[#00e5ff]" />
              <span>Cliente & Contato</span>
            </div>
            
            <div className="text-xs space-y-1 text-slate-700 dark:text-zinc-300 pl-1">
              <p className="font-semibold text-slate-900 dark:text-white">{os.clienteNome || 'Cliente não informado'}</p>
              {os.contatoNome && (
                <p className="text-slate-500 dark:text-zinc-400">
                  Contato: <span className="text-slate-700 dark:text-zinc-200">{os.contatoNome}</span>
                </p>
              )}
              {os.contatoTelefone && (
                <p className="text-slate-500 dark:text-zinc-400">
                  Tel: <span className="text-slate-700 dark:text-zinc-200">{os.contatoTelefone}</span>
                </p>
              )}
            </div>

            {/* Ações de Comunicação */}
            {(os.contatoTelefone || whatsappPhone) && (
              <div className="pt-2 flex gap-2 border-t border-slate-200 dark:border-zinc-800/80">
                {whatsappPhone && (
                  <a
                    href={`https://wa.me/55${whatsappPhone}?text=Ol%C3%A1%2C%20estou%20entrando%20em%20contato%20sobre%20a%20Ordem%20de%20Servi%C3%A7o%20%23${os.numero}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/20 dark:border-emerald-500/40 dark:text-emerald-300 text-xs font-bold active:scale-95 transition-all shadow-xs"
                  >
                    <MessageSquare className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span>WhatsApp</span>
                  </a>
                )}
                {os.contatoTelefone && (
                  <a
                    href={`tel:${os.contatoTelefone.replace(/\D/g, '')}`}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 hover:bg-sky-100 dark:bg-sky-500/20 dark:border-sky-500/40 dark:text-sky-300 text-xs font-bold active:scale-95 transition-all shadow-xs"
                  >
                    <Phone className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                    <span>Ligar</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Técnico e Datas */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#050811] border border-slate-200 dark:border-zinc-800/80 space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-500 dark:text-zinc-400">
              <span className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-sky-600 dark:text-[#00e5ff]" />
                Técnico:
              </span>
              <span className="text-slate-900 dark:text-white font-medium">{os.tecnicoNome || 'Não atribuído'}</span>
            </div>

            <div className="flex items-center justify-between text-slate-500 dark:text-zinc-400">
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-400 dark:text-zinc-400" />
                Data de Abertura:
              </span>
              <span className="text-slate-700 dark:text-zinc-200">{dataAberturaStr}</span>
            </div>

            {os.tipoServico && (
              <div className="flex items-center justify-between text-slate-500 dark:text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <Wrench className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  Tipo de Serviço:
                </span>
                <span className="text-slate-700 dark:text-zinc-200 font-medium">{os.tipoServico}</span>
              </div>
            )}
          </div>

          {/* Solução Aplicada se já existir */}
          {os.solucaoAplicada && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/30 space-y-1 text-xs">
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Solução Aplicada
              </span>
              <p className="text-emerald-900 dark:text-emerald-100">{os.solucaoAplicada}</p>
            </div>
          )}
        </div>

        {/* Drawer Footer com Ações de Mudança de Status */}
        <div className="p-4 pb-[max(env(safe-area-inset-bottom),16px)] bg-slate-50 dark:bg-[#050811] border-t border-slate-200 dark:border-zinc-800/80 space-y-2">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">
            Ações Rápidas de Status:
          </span>

          <div className="flex flex-wrap gap-2">
            {os.status === 'ABERTO' && (
              <button
                disabled={loadingStatus}
                onClick={() => handleStatusChange('EM_ANDAMENTO')}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-black font-bold text-xs shadow-md active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {loadingStatus ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <PlayCircle className="h-4 w-4" />
                    <span>Iniciar Atendimento</span>
                  </>
                )}
              </button>
            )}

            {os.status === 'EM_ANDAMENTO' && (
              <>
                <button
                  disabled={loadingStatus}
                  onClick={() => handleStatusChange('AGUARDANDO_CLIENTE')}
                  className="flex-1 flex items-center justify-center gap-1.5 py-3 px-2 rounded-xl bg-purple-50 border border-purple-200 text-purple-700 dark:bg-purple-500/20 dark:border-purple-500/40 dark:text-purple-300 font-bold text-xs active:scale-95 disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  <PauseCircle className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                  <span>Aguardar Cliente</span>
                </button>

                <button
                  disabled={loadingStatus}
                  onClick={() => promptStatusChange('CONCLUIDO')}
                  className="flex-1 flex items-center justify-center gap-1.5 py-3 px-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white dark:text-black font-bold text-xs shadow-md active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Concluir OS</span>
                </button>
              </>
            )}

            {os.status === 'AGUARDANDO_CLIENTE' && (
              <>
                <button
                  disabled={loadingStatus}
                  onClick={() => handleStatusChange('EM_ANDAMENTO')}
                  className="flex-1 flex items-center justify-center gap-1.5 py-3 px-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 dark:bg-amber-500/20 dark:border-amber-500/40 dark:text-amber-300 font-bold text-xs active:scale-95 disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  <PlayCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <span>Retomar Atendimento</span>
                </button>

                <button
                  disabled={loadingStatus}
                  onClick={() => promptStatusChange('CONCLUIDO')}
                  className="flex-1 flex items-center justify-center gap-1.5 py-3 px-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white dark:text-black font-bold text-xs shadow-md active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Concluir OS</span>
                </button>
              </>
            )}

            {os.status === 'CONCLUIDO' && (
              <button
                disabled={loadingStatus}
                onClick={() => handleStatusChange('EM_ANDAMENTO')}
                className="flex-1 flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 dark:bg-amber-500/20 dark:border-amber-500/40 dark:text-amber-300 font-bold text-xs active:scale-95 disabled:opacity-50 cursor-pointer shadow-xs"
              >
                <PlayCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <span>Reabrir Atendimento</span>
              </button>
            )}

            {os.status !== 'CANCELADO' && os.status !== 'FECHADO' && (
              <button
                disabled={loadingStatus}
                onClick={() => promptStatusChange('CANCELADO')}
                className="flex items-center justify-center gap-1 py-3 px-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/15 dark:border-rose-500/30 dark:text-rose-400 text-xs font-medium active:scale-95 disabled:opacity-50 cursor-pointer shadow-xs"
              >
                <XCircle className="h-3.5 w-3.5" />
                <span>Cancelar</span>
              </button>
            )}

            {(os.status === 'CANCELADO' || os.status === 'FECHADO') && (
              <div className="w-full py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-zinc-800/80 text-center text-xs text-slate-500 dark:text-zinc-400">
                Esta Ordem de Serviço está finalizada ({os.status}).
              </div>
            )}
          </div>
        </div>

        {/* Modal Intermediário para Concluir/Cancelar e registrar Solução */}
        {showSolutionModal && (
          <div className="absolute inset-0 z-50 bg-white/95 dark:bg-[#0a0f1d]/95 backdrop-blur-md p-5 pb-[max(env(safe-area-inset-bottom),20px)] flex flex-col justify-between animate-in fade-in">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText className="h-4 w-4 text-sky-600 dark:text-[#00e5ff]" />
                  {targetStatus === 'CONCLUIDO' ? 'Concluir Atendimento' : 'Cancelar Ordem de Serviço'}
                </h3>
                <button
                  onClick={() => setShowSolutionModal(false)}
                  className="h-8 w-8 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-slate-500 dark:text-zinc-400"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="text-xs text-slate-600 dark:text-zinc-300">
                {targetStatus === 'CONCLUIDO'
                  ? 'Informe a solução aplicada para finalizar esta OS:'
                  : 'Informe o motivo do cancelamento:'}
              </p>

              <textarea
                rows={4}
                value={solutionText}
                onChange={(e) => setSolutionText(e.target.value)}
                placeholder={
                  targetStatus === 'CONCLUIDO'
                    ? 'Ex: Substituída fonte de alimentação, testado e operando normalmente...'
                    : 'Ex: Cliente desistiu do reparo...'
                }
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-[#050811] p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:border-sky-500 dark:focus:border-[#00e5ff] focus:outline-none"
              />
            </div>

            <div className="flex gap-2 pt-3">
              <button
                type="button"
                onClick={() => setShowSolutionModal(false)}
                className="flex-1 py-3 rounded-xl bg-slate-100 dark:bg-zinc-800 text-xs font-semibold text-slate-700 dark:text-zinc-300 hover:bg-slate-200"
              >
                Voltar
              </button>
              <button
                type="button"
                disabled={loadingStatus || (targetStatus === 'CONCLUIDO' && !solutionText.trim())}
                onClick={() => targetStatus && handleStatusChange(targetStatus, solutionText)}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#00e5ff] via-[#38bdf8] to-[#0284c7] text-xs font-bold text-black disabled:opacity-50 flex items-center justify-center gap-2 shadow-md"
              >
                {loadingStatus ? (
                  <Loader2 className="h-4 w-4 animate-spin text-black" />
                ) : (
                  <span>Confirmar</span>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import * as React from 'react';
import { X, CalendarPlus, MapPin, User, Bell, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import { TIPOS_AGENDA, TIPO_CONFIG } from '@/components/agenda/tipo-config';
import type {
  AgendaEventoFormData,
  AgendaEventoRow,
  TipoEventoAgenda,
} from '@/components/agenda/types';

/** Locais mais usados — atalho para não digitar sempre o mesmo. */
const LOCAIS_SUGERIDOS = ['Na loja', 'No cliente', 'Remoto / Online', 'Externo'];

export interface AgendaFormModalProps {
  isOpen: boolean;
  /** Evento em edição, ou null para criação. */
  evento: AgendaEventoRow | null;
  /** Dia pré-selecionado no calendário, usado como padrão na criação. */
  dataPadrao?: Date | null;
  onClose: () => void;
  onSave: (data: AgendaEventoFormData) => Promise<{ success: boolean; error?: string }>;
}

/** Formata um Date para o valor aceito por `<input type="datetime-local">`. */
function toInputValue(date: Date | string | null | undefined): string {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Próxima hora cheia do dia informado — padrão sensato para um novo evento. */
function proximoHorario(base: Date | null): Date {
  const agora = new Date();
  const dia = base ?? agora;
  const d = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), agora.getHours() + 1, 0, 0, 0);
  return d;
}

function somaMinutos(value: string, minutos: number): string {
  const d = new Date(value);
  if (isNaN(d.getTime())) return '';
  d.setMinutes(d.getMinutes() + minutos);
  return toInputValue(d);
}

const inputClass =
  'h-9 w-full rounded-3 border border-border bg-surface px-3 text-[9.5pt] text-fg-primary placeholder:text-fg-muted focus:border-accent-9 focus:outline-none focus:ring-1 focus:ring-accent-9 transition-colors';

const labelClass =
  'mb-1.5 block text-[8.5pt] font-bold uppercase tracking-wider text-fg-muted';

export function AgendaFormModal({
  isOpen,
  evento,
  dataPadrao,
  onClose,
  onSave,
}: AgendaFormModalProps) {
  const isEdicao = !!evento;

  const [titulo, setTitulo] = React.useState('');
  const [tipo, setTipo] = React.useState<TipoEventoAgenda>('COMPROMISSO');
  const [local, setLocal] = React.useState('');
  const [pessoa, setPessoa] = React.useState('');
  const [dataInicio, setDataInicio] = React.useState('');
  const [dataFim, setDataFim] = React.useState('');
  const [detalhes, setDetalhes] = React.useState('');
  const [concluido, setConcluido] = React.useState(false);

  const [erro, setErro] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const tituloRef = React.useRef<HTMLInputElement>(null);

  // Repopula os campos toda vez que o modal abre — em edição a partir do
  // evento, em criação a partir do dia selecionado no calendário.
  React.useEffect(() => {
    if (!isOpen) return;

    setErro('');

    if (evento) {
      setTitulo(evento.titulo);
      setTipo(evento.tipo as TipoEventoAgenda);
      setLocal(evento.local ?? '');
      setPessoa(evento.pessoa ?? '');
      setDataInicio(toInputValue(evento.dataInicio));
      setDataFim(toInputValue(evento.dataFim));
      setDetalhes(evento.detalhes ?? '');
      setConcluido(evento.concluido);
    } else {
      const inicio = proximoHorario(dataPadrao ?? null);
      const inicioStr = toInputValue(inicio);
      setTitulo('');
      setTipo('COMPROMISSO');
      setLocal('');
      setPessoa('');
      setDataInicio(inicioStr);
      setDataFim(somaMinutos(inicioStr, 60));
      setDetalhes('');
      setConcluido(false);
    }

    const timer = window.setTimeout(() => tituloRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [isOpen, evento, dataPadrao]);

  // Esc fecha o modal.
  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  // Mover o início arrasta o fim junto, preservando a duração.
  const handleChangeInicio = (valor: string) => {
    const anterior = new Date(dataInicio);
    const fimAtual = new Date(dataFim);
    const duracao =
      !isNaN(anterior.getTime()) && !isNaN(fimAtual.getTime())
        ? (fimAtual.getTime() - anterior.getTime()) / 60000
        : 60;

    setDataInicio(valor);
    setDataFim(somaMinutos(valor, duracao > 0 ? duracao : 60));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');

    if (!titulo.trim()) {
      setErro('Informe o título do compromisso.');
      tituloRef.current?.focus();
      return;
    }
    if (!dataInicio) {
      setErro('Informe a data e hora de início.');
      return;
    }
    if (!dataFim) {
      setErro('Informe a data e hora de término.');
      return;
    }
    if (new Date(dataFim) < new Date(dataInicio)) {
      setErro('O término não pode ser anterior ao início.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await onSave({
        id: evento?.id,
        titulo,
        tipo,
        local,
        pessoa,
        dataInicio,
        dataFim,
        detalhes,
        concluido,
      });

      if (res.success) onClose();
      else setErro(res.error ?? 'Não foi possível salvar o compromisso.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={isEdicao ? 'Editar compromisso' : 'Novo compromisso'}
        className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-5 border border-border/80 bg-surface p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200"
      >
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Fechar"
          className="absolute right-4 top-4 rounded-2 p-1 text-fg-muted transition-colors hover:bg-brand-100 hover:text-fg-primary cursor-pointer disabled:opacity-50"
        >
          <X size={16} />
        </button>

        {/* Cabeçalho */}
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-3 bg-accent-9/10">
            <CalendarPlus size={20} className="text-accent-9" />
          </div>
          <div>
            <h3 className="font-display text-tgph-4 font-bold text-fg-primary">
              {isEdicao ? 'Editar compromisso' : 'Novo compromisso'}
            </h3>
            <p className="text-[9pt] text-fg-muted">
              {isEdicao
                ? 'Ajuste os dados e salve para atualizar sua agenda'
                : 'Registre um compromisso, reunião, anotação ou tarefa'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Tipo */}
          <div>
            <span className={labelClass}>Tipo</span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {TIPOS_AGENDA.map((t) => {
                const config = TIPO_CONFIG[t];
                const Icon = config.icon;
                const ativo = tipo === t;

                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTipo(t)}
                    aria-pressed={ativo}
                    className={cn(
                      'flex items-center justify-center gap-1.5 rounded-3 border px-2 py-2 text-[9pt] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50',
                      ativo
                        ? cn(config.bgColor, config.color, 'border-current')
                        : 'border-border bg-surface text-fg-muted hover:bg-brand-100 hover:text-fg-primary',
                    )}
                  >
                    <Icon size={14} strokeWidth={1.75} />
                    {config.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Título */}
          <div>
            <label htmlFor="agenda-titulo" className={labelClass}>
              Título *
            </label>
            <input
              id="agenda-titulo"
              ref={tituloRef}
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ex.: Reunião com o fornecedor sobre o contrato"
              maxLength={200}
              className={inputClass}
            />
          </div>

          {/* Datas */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="agenda-inicio" className={labelClass}>
                Início *
              </label>
              <input
                id="agenda-inicio"
                type="datetime-local"
                value={dataInicio}
                onChange={(e) => handleChangeInicio(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="agenda-fim" className={labelClass}>
                Término *
              </label>
              <input
                id="agenda-fim"
                type="datetime-local"
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Local e pessoa */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="agenda-local" className={cn(labelClass, 'flex items-center gap-1.5')}>
                <MapPin size={11} /> Local
              </label>
              <input
                id="agenda-local"
                type="text"
                value={local}
                onChange={(e) => setLocal(e.target.value)}
                placeholder="Onde vai acontecer"
                maxLength={200}
                className={inputClass}
              />
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {LOCAIS_SUGERIDOS.map((sugestao) => (
                  <button
                    key={sugestao}
                    type="button"
                    onClick={() => setLocal(sugestao)}
                    className="rounded-full border border-border px-2 py-0.5 text-[8pt] font-medium text-fg-muted transition-colors hover:bg-brand-100 hover:text-fg-primary cursor-pointer"
                  >
                    {sugestao}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="agenda-pessoa" className={cn(labelClass, 'flex items-center gap-1.5')}>
                <User size={11} /> Pessoa / Contato
              </label>
              <input
                id="agenda-pessoa"
                type="text"
                value={pessoa}
                onChange={(e) => setPessoa(e.target.value)}
                placeholder="Com quem"
                maxLength={200}
                className={inputClass}
              />
            </div>
          </div>

          {/* Lembrete — informativo. A antecedência é fixa em 30 minutos e não
              é configurável, então aqui não existe campo: só o aviso de que o
              WhatsApp sai sozinho. */}
          <div className="flex items-start gap-2 rounded-3 border border-border bg-brand-50 px-3 py-2">
            <Bell size={13} className="mt-0.5 shrink-0 text-amber-500" />
            <span className="text-[9pt] text-fg-secondary">
              Você recebe um lembrete no WhatsApp <strong>30 minutos antes</strong> deste
              compromisso, no número cadastrado no seu usuário.
            </span>
          </div>

          {/* Detalhes */}
          <div>
            <label htmlFor="agenda-detalhes" className={labelClass}>
              Detalhes
            </label>
            <textarea
              id="agenda-detalhes"
              value={detalhes}
              onChange={(e) => setDetalhes(e.target.value)}
              rows={3}
              placeholder="Anotações, pauta, o que precisa ser levado..."
              className="w-full resize-y rounded-3 border border-border bg-surface px-3 py-2 text-[9.5pt] text-fg-primary placeholder:text-fg-muted focus:border-accent-9 focus:outline-none focus:ring-1 focus:ring-accent-9 transition-colors"
            />
          </div>

          {/* Concluído */}
          <label className="flex w-fit cursor-pointer items-center gap-2 text-[9pt] font-semibold text-fg-secondary">
            <input
              type="checkbox"
              checked={concluido}
              onChange={(e) => setConcluido(e.target.checked)}
              className="h-3.5 w-3.5 cursor-pointer accent-accent-9"
            />
            Marcar como concluído
          </label>

          {/* Erro */}
          {erro && (
            <div className="flex items-start gap-2 rounded-3 border border-rose-500/30 bg-rose-500/5 px-3 py-2">
              <AlertCircle size={14} className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-400" />
              <span className="text-[9pt] font-medium text-rose-600 dark:text-rose-400">{erro}</span>
            </div>
          )}

          {/* Rodapé */}
          <div className="mt-1 flex items-center justify-end gap-2 border-t border-border/50 pt-4">
            <Button type="button" variant="ghost" onClick={onClose} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Salvando...' : isEdicao ? 'Salvar alterações' : 'Criar compromisso'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

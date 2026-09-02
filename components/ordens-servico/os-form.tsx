'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Save, X } from 'lucide-react';
import type {
  OSFormData,
  TipoServico,
  PrioridadeOS,
  ClienteOption,
  TecnicoOption,
} from './types';
import {
  TIPO_SERVICO_LABELS,
  PRIORIDADE_LABELS,
} from './types';
import type { OrdemServico } from '@/db/schema/ordens-servico';

interface OSFormProps {
  initialData?: OrdemServico | null;
  clientes: ClienteOption[];
  tecnicos: TecnicoOption[];
  onSave: (data: OSFormData) => Promise<{ success: boolean; error?: string }>;
  onCancel: () => void;
}

export function OSForm({
  initialData,
  clientes,
  tecnicos,
  onSave,
  onCancel,
}: OSFormProps) {
  const isEdit = !!initialData;
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  const [titulo, setTitulo] = React.useState(initialData?.titulo || '');
  const [descricao, setDescricao] = React.useState(initialData?.descricao || '');
  const [tipoServico, setTipoServico] = React.useState<TipoServico>(
    (initialData?.tipoServico as TipoServico) || 'SUPORTE_TECNICO',
  );
  const [prioridade, setPrioridade] = React.useState<PrioridadeOS>(
    (initialData?.prioridade as PrioridadeOS) || 'MEDIA',
  );
  const [clienteId, setClienteId] = React.useState(initialData?.clienteId || '');
  const [tecnicoId, setTecnicoId] = React.useState(initialData?.tecnicoId || '');
  const [contatoNome, setContatoNome] = React.useState(initialData?.contatoNome || '');
  const [contatoTelefone, setContatoTelefone] = React.useState(initialData?.contatoTelefone || '');
  const [observacoesInternas, setObservacoesInternas] = React.useState(
    initialData?.observacoesInternas || '',
  );

  const selectedCliente = clientes.find((c) => c.id === clienteId);
  const selectedTecnico = tecnicos.find((t) => t.id === tecnicoId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!titulo.trim()) {
      setFormError('O título da OS é obrigatório.');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await onSave({
        titulo: titulo.trim(),
        descricao: descricao.trim() || undefined,
        tipoServico,
        prioridade,
        clienteId: clienteId || undefined,
        clienteNome: selectedCliente?.nomeRazaoSocial,
        tecnicoId: tecnicoId || undefined,
        tecnicoNome: selectedTecnico?.name,
        contatoNome: contatoNome.trim() || undefined,
        contatoTelefone: contatoTelefone.trim() || undefined,
        observacoesInternas: observacoesInternas.trim() || undefined,
      });

      if (!result.success) {
        setFormError(result.error || 'Erro ao salvar OS.');
      }
    } catch {
      setFormError('Erro inesperado ao salvar.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full h-9 rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary placeholder:text-fg-muted/60 outline-none focus:ring-2 focus:ring-accent-9/20 focus:border-accent-9/40 transition-all';
  const labelClass = 'block text-[11px] font-bold uppercase tracking-wider text-fg-muted mb-1';
  const selectClass =
    'w-full h-9 rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary outline-none focus:ring-2 focus:ring-accent-9/20 focus:border-accent-9/40 transition-all appearance-none cursor-pointer';

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {formError && (
        <div className="rounded-3 border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
          {formError}
        </div>
      )}

      {/* Linha 1: Título */}
      <div>
        <label className={labelClass}>Título da OS *</label>
        <input
          type="text"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          placeholder="Ex: PC não liga após queda de energia"
          className={inputClass}
          required
          autoFocus
        />
      </div>

      {/* Linha 2: Tipo + Prioridade */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Tipo de Serviço</label>
          <select
            value={tipoServico}
            onChange={(e) => setTipoServico(e.target.value as TipoServico)}
            className={selectClass}
          >
            {Object.entries(TIPO_SERVICO_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Prioridade</label>
          <select
            value={prioridade}
            onChange={(e) => setPrioridade(e.target.value as PrioridadeOS)}
            className={selectClass}
          >
            {Object.entries(PRIORIDADE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Linha 3: Cliente + Técnico */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Cliente</label>
          <select
            value={clienteId}
            onChange={(e) => setClienteId(e.target.value)}
            className={selectClass}
          >
            <option value="">— Selecione um cliente —</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.codigo ? `#${c.codigo} - ` : ''}{c.nomeRazaoSocial}
                {c.cpfCnpj ? ` (${c.cpfCnpj})` : ''}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Técnico Responsável</label>
          <select
            value={tecnicoId}
            onChange={(e) => setTecnicoId(e.target.value)}
            className={selectClass}
          >
            <option value="">— Selecione um técnico —</option>
            {tecnicos.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.email})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Linha 4: Contato */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Nome do Contato</label>
          <input
            type="text"
            value={contatoNome}
            onChange={(e) => setContatoNome(e.target.value)}
            placeholder="Pessoa de contato no cliente"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Telefone do Contato</label>
          <input
            type="text"
            value={contatoTelefone}
            onChange={(e) => setContatoTelefone(e.target.value)}
            placeholder="(00) 00000-0000"
            className={inputClass}
          />
        </div>
      </div>

      {/* Linha 5: Descrição */}
      <div>
        <label className={labelClass}>Descrição Detalhada</label>
        <textarea
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder="Descreva o problema ou serviço solicitado..."
          rows={3}
          className="w-full rounded-3 border border-border bg-surface px-3 py-2 text-xs text-fg-primary placeholder:text-fg-muted/60 outline-none focus:ring-2 focus:ring-accent-9/20 focus:border-accent-9/40 transition-all resize-none"
        />
      </div>

      {/* Linha 6: Observações Internas */}
      <div>
        <label className={labelClass}>Observações Internas</label>
        <textarea
          value={observacoesInternas}
          onChange={(e) => setObservacoesInternas(e.target.value)}
          placeholder="Notas internas do técnico (não visível para o cliente)..."
          rows={2}
          className="w-full rounded-3 border border-border bg-surface px-3 py-2 text-xs text-fg-primary placeholder:text-fg-muted/60 outline-none focus:ring-2 focus:ring-accent-9/20 focus:border-accent-9/40 transition-all resize-none"
        />
      </div>

      {/* Ações */}
      <div className="flex items-center justify-end gap-3 pt-2 border-t border-border/50">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="gap-2 cursor-pointer"
          disabled={isSubmitting}
        >
          <X size={14} />
          Cancelar
        </Button>
        <Button
          type="submit"
          className="gap-2 cursor-pointer"
          disabled={isSubmitting}
        >
          <Save size={14} />
          {isSubmitting ? 'Salvando...' : isEdit ? 'Salvar Alterações' : 'Criar Ordem de Serviço'}
        </Button>
      </div>
    </form>
  );
}

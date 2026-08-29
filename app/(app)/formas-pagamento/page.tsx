'use client';

import * as React from 'react';
import {
  CreditCard,
  Plus,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Search,
  Edit2,
  Ban,
  UserCheck,
  RefreshCw,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { FormaPagamento } from '@/db/schema/formas-pagamento';
import type { FormaPagamentoFormData, ViewMode } from '@/components/formas-pagamento/types';
import {
  getFormasPagamentoAction,
  createFormaPagamentoAction,
  updateFormaPagamentoAction,
  toggleStatusFormaPagamentoAction,
} from '@/app/actions/formas-pagamento';

const TIPOS_PAGAMENTO = [
  'Dinheiro',
  'PIX',
  'Cartão Crédito',
  'Cartão Débito',
  'Boleto',
  'Transferência',
  'Cheque',
  'Crediário',
  'Outros',
];

export default function FormasPagamentoPage() {
  const [viewMode, setViewMode] = React.useState<ViewMode>('list');
  const [formas, setFormas] = React.useState<FormaPagamento[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [feedback, setFeedback] = React.useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [editingForma, setEditingForma] = React.useState<FormaPagamento | null>(null);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isSaving, setIsSaving] = React.useState(false);

  // Form state
  const [formData, setFormData] = React.useState<FormaPagamentoFormData>({
    nome: '',
    descricao: '',
    tipo: '',
    prazo: 0,
    parcelas: 1,
    acrescimoPercentual: '0',
    descontoPercentual: '0',
    ativo: true,
  });

  const loadFormas = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getFormasPagamentoAction();
      if (res.success) {
        setFormas(res.data);
      } else {
        setFeedback({ type: 'error', message: res.error || 'Falha ao carregar formas de pagamento.' });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro inesperado.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadFormas();
  }, [loadFormas]);

  const resetForm = () => {
    setFormData({
      nome: '',
      descricao: '',
      tipo: '',
      prazo: 0,
      parcelas: 1,
      acrescimoPercentual: '0',
      descontoPercentual: '0',
      ativo: true,
    });
  };

  const handleOpenCreate = () => {
    resetForm();
    setEditingForma(null);
    setViewMode('create');
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEdit = (fp: FormaPagamento) => {
    setEditingForma(fp);
    setFormData({
      nome: fp.nome,
      descricao: fp.descricao || '',
      tipo: fp.tipo || '',
      prazo: fp.prazo ?? 0,
      parcelas: fp.parcelas ?? 1,
      acrescimoPercentual: fp.acrescimoPercentual || '0',
      descontoPercentual: fp.descontoPercentual || '0',
      ativo: fp.ativo,
    });
    setViewMode('edit');
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      let result: { success: boolean; error?: string };

      if (viewMode === 'edit' && editingForma) {
        result = await updateFormaPagamentoAction(editingForma.id, formData);
      } else {
        result = await createFormaPagamentoAction(formData);
      }

      if (result.success) {
        setFeedback({
          type: 'success',
          message: viewMode === 'edit'
            ? 'Forma de pagamento atualizada com sucesso!'
            : 'Nova forma de pagamento cadastrada com sucesso!',
        });
        setViewMode('list');
        setEditingForma(null);
        resetForm();
        await loadFormas();
      } else {
        setFeedback({ type: 'error', message: result.error || 'Erro ao salvar.' });
      }
    } catch {
      setFeedback({ type: 'error', message: 'Erro inesperado ao salvar.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (fp: FormaPagamento) => {
    const res = await toggleStatusFormaPagamentoAction(fp.id, !fp.ativo);
    if (res.success) {
      setFeedback({
        type: 'success',
        message: fp.ativo ? 'Forma de pagamento inativada.' : 'Forma de pagamento reativada.',
      });
      await loadFormas();
    } else {
      setFeedback({ type: 'error', message: res.error || 'Erro ao alterar status.' });
    }
  };

  const filteredFormas = formas.filter(
    (fp) =>
      fp.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (fp.tipo && fp.tipo.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (fp.descricao && fp.descricao.toLowerCase().includes(searchTerm.toLowerCase())),
  );

  return (
    <div className="space-y-4 sm:space-y-4.5 animate-in fade-in duration-300">
      <PageHeader
        title={
          viewMode === 'create'
            ? 'Nova Forma de Pagamento'
            : viewMode === 'edit'
            ? 'Editar Forma de Pagamento'
            : 'Formas de Pagamento'
        }
        subtitle={
          viewMode === 'create'
            ? 'Cadastre uma nova forma de pagamento disponível para vendas'
            : viewMode === 'edit'
            ? `Editando: ${editingForma?.nome}`
            : 'Gerencie as formas de pagamento disponíveis para orçamentos e vendas'
        }
        icon={CreditCard}
        badge={viewMode === 'list' ? 'Cadastro' : viewMode === 'create' ? 'Inclusão' : 'Edição'}
        badgeVariant="accent"
        breadcrumbs={
          viewMode === 'list'
            ? [
                { label: 'Início', href: '/dashboard' },
                { label: 'Cadastros' },
                { label: 'Formas de Pagamento' },
              ]
            : [
                { label: 'Início', href: '/dashboard' },
                { label: 'Cadastros' },
                { label: 'Formas de Pagamento', href: '#' },
                { label: viewMode === 'create' ? 'Nova Forma' : 'Editar Forma' },
              ]
        }
        actions={
          viewMode === 'list' ? (
            <Button onClick={handleOpenCreate} className="gap-2 cursor-pointer">
              <Plus size={16} />
              <span>Nova Forma de Pagamento</span>
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => {
                setViewMode('list');
                setEditingForma(null);
                resetForm();
              }}
              className="gap-2 cursor-pointer text-fg-secondary"
            >
              <ArrowLeft size={16} />
              <span>Voltar à Lista</span>
            </Button>
          )
        }
      />

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`rounded-3 border p-3.5 text-xs flex items-center justify-between animate-in slide-in-from-top-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertCircle size={16} className="shrink-0 text-rose-600 dark:text-rose-400" />
            )}
            <span className="font-semibold">{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-bold underline opacity-80 hover:opacity-100 cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Total Cadastradas</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading ? '...' : formas.length}
            </span>
          </div>
        </div>
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Ativas</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-emerald-600">
              {isLoading ? '...' : formas.filter((f) => f.ativo).length}
            </span>
          </div>
        </div>
        <div className="rounded-5 border border-border/80 bg-surface p-4 shadow-1">
          <span className="text-tgph-1 text-fg-muted font-medium">Inativas</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-display text-tgph-6 font-bold text-fg-primary">
              {isLoading ? '...' : formas.filter((f) => !f.ativo).length}
            </span>
          </div>
        </div>
      </div>

      {/* Content Area */}
      {viewMode === 'list' ? (
        <div className="rounded-5 border border-border/80 bg-surface p-5 sm:p-7 shadow-1">
          {/* Search Bar */}
          <div className="flex flex-col sm:flex-row items-center gap-3 mb-5">
            <div className="relative w-full sm:w-80">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
              <Input
                placeholder="Buscar por nome, tipo ou descrição..."
                className="pl-9 h-9 text-xs"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs text-fg-secondary ml-auto cursor-pointer"
              onClick={() => loadFormas()}
            >
              <RefreshCw size={14} />
              <span>Atualizar</span>
            </Button>
          </div>

          {/* Table */}
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin h-8 w-8 border-2 border-accent-9 border-t-transparent rounded-full" />
            </div>
          ) : filteredFormas.length === 0 ? (
            <div className="text-center py-16">
              <CreditCard size={40} className="mx-auto text-fg-muted/40 mb-3" />
              <p className="text-sm font-semibold text-fg-muted">Nenhuma forma de pagamento encontrada</p>
              <p className="text-xs text-fg-muted mt-1">Cadastre a primeira forma de pagamento clicando no botão acima.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[9pt] uppercase">
                <thead className="bg-brand-100/60 border-b border-border text-fg-muted font-bold uppercase tracking-wider text-[9pt]">
                  <tr>
                    <th className="px-5 py-3">Cód.</th>
                    <th className="px-4 py-3">Nome</th>
                    <th className="px-4 py-3">Tipo</th>
                    <th className="px-4 py-3 text-center">Prazo (dias)</th>
                    <th className="px-4 py-3 text-center">Parcelas</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-center">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredFormas.map((fp) => (
                    <tr key={fp.id} className="hover:bg-brand-100/40 transition-colors">
                      <td className="px-5 py-3 font-bold font-mono text-fg-primary text-[9pt]">
                        {String(fp.codigo).padStart(3, '0')}
                      </td>
                      <td className="px-4 py-3 font-bold text-fg-primary text-[9pt]">{fp.nome}</td>
                      <td className="px-4 py-3 text-fg-secondary text-[9pt]">{fp.tipo || '—'}</td>
                      <td className="px-4 py-3 text-center text-fg-secondary text-[9pt]">{fp.prazo ?? 0}</td>
                      <td className="px-4 py-3 text-center text-fg-secondary text-[9pt]">{fp.parcelas ?? 1}x</td>
                      <td className="px-4 py-3 text-center">
                        {fp.ativo ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[9pt] font-bold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 size={11} />
                            Ativa
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2.5 py-0.5 text-[9pt] font-bold text-rose-600 dark:text-rose-400">
                            <Ban size={11} />
                            Inativa
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleOpenEdit(fp)}
                            className="p-1.5 rounded-2 hover:bg-brand-200 text-fg-muted hover:text-fg-primary transition-colors cursor-pointer"
                            title="Editar"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleToggleStatus(fp)}
                            className="p-1.5 rounded-2 hover:bg-brand-200 text-fg-muted hover:text-fg-primary transition-colors cursor-pointer"
                            title={fp.ativo ? 'Inativar' : 'Reativar'}
                          >
                            {fp.ativo ? <Ban size={14} /> : <UserCheck size={14} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* Form */
        <div className="rounded-5 border border-border/80 bg-surface p-5 sm:p-7 shadow-1">
          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {/* Nome */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-fg-secondary">Nome *</label>
                <Input
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="Ex: PIX, Cartão de Crédito..."
                  required
                  className="text-xs"
                />
              </div>

              {/* Tipo */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-fg-secondary">Tipo</label>
                <select
                  value={formData.tipo}
                  onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                  className="w-full h-9 rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:ring-2 focus:ring-accent-9/30 focus:border-accent-9 transition-colors"
                >
                  <option value="">Selecione...</option>
                  {TIPOS_PAGAMENTO.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              {/* Descrição */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-fg-secondary">Descrição</label>
                <Input
                  value={formData.descricao}
                  onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                  placeholder="Descrição opcional..."
                  className="text-xs"
                />
              </div>

              {/* Prazo */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-fg-secondary">Prazo (dias)</label>
                <Input
                  type="number"
                  value={formData.prazo}
                  onChange={(e) => setFormData({ ...formData, prazo: parseInt(e.target.value) || 0 })}
                  min={0}
                  className="text-xs"
                />
              </div>

              {/* Parcelas */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-fg-secondary">Parcelas</label>
                <Input
                  type="number"
                  value={formData.parcelas}
                  onChange={(e) => setFormData({ ...formData, parcelas: parseInt(e.target.value) || 1 })}
                  min={1}
                  className="text-xs"
                />
              </div>

              {/* Acréscimo % */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-fg-secondary">Acréscimo (%)</label>
                <Input
                  value={formData.acrescimoPercentual}
                  onChange={(e) => setFormData({ ...formData, acrescimoPercentual: e.target.value })}
                  placeholder="0"
                  className="text-xs"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-4 border-t border-border/60">
              <Button type="submit" disabled={isSaving} className="gap-2 cursor-pointer">
                {isSaving ? (
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                ) : (
                  <CheckCircle2 size={16} />
                )}
                <span>{viewMode === 'edit' ? 'Salvar Alterações' : 'Cadastrar'}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setViewMode('list');
                  setEditingForma(null);
                  resetForm();
                }}
                className="cursor-pointer"
              >
                Cancelar
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

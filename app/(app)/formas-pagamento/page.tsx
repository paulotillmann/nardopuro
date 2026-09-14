'use client';

import * as React from 'react';
import {
  CreditCard,
  Plus,
  ArrowLeft,
  CheckCircle2,
  Search,
  Edit2,
  Ban,
  UserCheck,
  RefreshCw,
  Wallet,
  Coins,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { FormaPagamento } from '@/db/schema/formas-pagamento';
import type { FormaPagamentoFormData, ViewMode } from '@/components/formas-pagamento/types';
import { cn } from '@/lib/utils/cn';
import {
  getFormasPagamentoAction,
  createFormaPagamentoAction,
  updateFormaPagamentoAction,
  toggleStatusFormaPagamentoAction,
} from '@/app/actions/formas-pagamento';
import { toast } from '@/lib/toast';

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
        toast.error(res.error || 'Falha ao carregar formas de pagamento.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro inesperado.';
      toast.error(msg);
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
        toast.success(
          viewMode === 'edit'
            ? 'Forma de pagamento atualizada com sucesso!'
            : 'Nova forma de pagamento cadastrada com sucesso!',
        );
        setViewMode('list');
        setEditingForma(null);
        resetForm();
        await loadFormas();
      } else {
        toast.error(result.error || 'Erro ao salvar.');
      }
    } catch {
      toast.error('Erro inesperado ao salvar.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (fp: FormaPagamento) => {
    const res = await toggleStatusFormaPagamentoAction(fp.id, !fp.ativo);
    if (res.success) {
      toast.success(fp.ativo ? 'Forma de pagamento inativada.' : 'Forma de pagamento reativada.');
      await loadFormas();
    } else {
      toast.error(res.error || 'Erro ao alterar status.');
    }
  };

  const filteredFormas = formas.filter(
    (fp) =>
      fp.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (fp.tipo && fp.tipo.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (fp.descricao && fp.descricao.toLowerCase().includes(searchTerm.toLowerCase())),
  );

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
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
        badgeVariant="gold"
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
            <Button variant="primary" onClick={handleOpenCreate} className="gap-2">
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
              className="gap-2"
            >
              <ArrowLeft size={16} />
              <span>Voltar à Lista</span>
            </Button>
          )
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="rounded-xl border border-border/80 bg-surface p-4.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-fg-muted uppercase tracking-wider">Total Cadastradas</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
              <CreditCard size={15} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="font-sans text-2xl font-bold text-fg-primary tabular-nums">
              {isLoading ? '...' : formas.length}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-border/80 bg-surface p-4.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-fg-muted uppercase tracking-wider">Formas Ativas</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2E7D5B]/10 text-[#2E7D5B] border border-[#2E7D5B]/20">
              <CheckCircle2 size={15} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="font-sans text-2xl font-bold text-[#2E7D5B] tabular-nums">
              {isLoading ? '...' : formas.filter((f) => f.ativo).length}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-border/80 bg-surface p-4.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-fg-muted uppercase tracking-wider">Formas Inativas</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B44242]/10 text-[#B44242] border border-[#B44242]/20">
              <Ban size={15} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="font-sans text-2xl font-bold text-fg-primary tabular-nums">
              {isLoading ? '...' : formas.filter((f) => !f.ativo).length}
            </span>
          </div>
        </div>
      </div>

      {/* Content Area */}
      {viewMode === 'list' ? (
        <div className="rounded-xl border border-border/80 bg-surface p-5 sm:p-6 shadow-xs">
          {/* Search Bar */}
          <div className="flex flex-col sm:flex-row items-center gap-3 mb-5">
            <div className="relative w-full sm:w-80">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
              <input
                placeholder="Buscar por nome, tipo ou descrição..."
                className="h-9 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-xs text-fg-primary placeholder:text-fg-muted focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 ml-auto"
              onClick={() => loadFormas()}
            >
              <RefreshCw size={13} />
              <span>Atualizar</span>
            </Button>
          </div>

          {/* Desktop Table */}
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin h-8 w-8 border-2 border-[#C7A05D] border-t-transparent rounded-full" />
            </div>
          ) : filteredFormas.length === 0 ? (
            <div className="text-center py-16">
              <CreditCard size={40} className="mx-auto text-fg-muted/40 mb-3" />
              <p className="text-sm font-semibold text-fg-muted">Nenhuma forma de pagamento encontrada</p>
              <p className="text-xs text-fg-muted mt-1">Cadastre a primeira forma de pagamento clicando no botão acima.</p>
            </div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto rounded-xl border border-border/80 bg-surface shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border/80 bg-surface-subtle text-[11px] font-bold uppercase tracking-wider text-fg-muted">
                      <th className="px-4 py-3 w-16">Cód.</th>
                      <th className="px-4 py-3">Nome</th>
                      <th className="px-4 py-3">Tipo</th>
                      <th className="px-4 py-3 text-center">Prazo (dias)</th>
                      <th className="px-4 py-3 text-center">Parcelas</th>
                      <th className="px-4 py-3 text-center">Status</th>
                      <th className="px-4 py-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {filteredFormas.map((fp) => (
                      <tr key={fp.id} className="hover:bg-brand-50/80 transition-colors">
                        <td className="px-4 py-3 font-bold font-mono text-fg-muted tabular-nums">
                          #{String(fp.codigo).padStart(3, '0')}
                        </td>
                        <td className="px-4 py-3 font-bold text-fg-primary uppercase">{fp.nome}</td>
                        <td className="px-4 py-3 text-fg-secondary">
                          <span className="inline-flex items-center rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-semibold text-fg-secondary">
                            {fp.tipo || '—'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center text-fg-secondary tabular-nums">{fp.prazo ?? 0}</td>
                        <td className="px-4 py-3 text-center text-fg-secondary tabular-nums">{fp.parcelas ?? 1}x</td>
                        <td className="px-4 py-3 text-center">
                          {fp.ativo ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#2E7D5B]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#2E7D5B] border border-[#2E7D5B]/20">
                              <CheckCircle2 size={10} />
                              Ativa
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#B44242]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#B44242] border border-[#B44242]/20">
                              <Ban size={10} />
                              Inativa
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleOpenEdit(fp)}
                              className="p-1.5 rounded-lg hover:bg-brand-100 text-fg-secondary hover:text-[#C7A05D] transition-colors cursor-pointer"
                              title="Editar"
                            >
                              <Edit2 size={13} />
                            </button>
                            <button
                              onClick={() => handleToggleStatus(fp)}
                              className={cn(
                                'p-1.5 rounded-lg hover:bg-brand-100 transition-colors cursor-pointer',
                                fp.ativo ? 'text-[#B44242]' : 'text-[#2E7D5B]',
                              )}
                              title={fp.ativo ? 'Inativar' : 'Reativar'}
                            >
                              {fp.ativo ? <Ban size={13} /> : <UserCheck size={13} />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List (< 768px) */}
              <div className="md:hidden space-y-3">
                {filteredFormas.map((fp) => (
                  <div
                    key={fp.id}
                    className="p-4 rounded-xl border border-border/80 bg-surface shadow-xs space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-xs text-fg-primary uppercase">{fp.nome}</h4>
                        <div className="flex items-center gap-2 text-[11px] text-fg-muted mt-0.5">
                          <span className="font-mono">#{String(fp.codigo).padStart(3, '0')}</span>
                          {fp.tipo && <span>• {fp.tipo}</span>}
                        </div>
                      </div>
                      {fp.ativo ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#2E7D5B]/10 px-2 py-0.5 text-[10px] font-bold text-[#2E7D5B] border border-[#2E7D5B]/20">
                          <CheckCircle2 size={10} /> Ativa
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#B44242]/10 px-2 py-0.5 text-[10px] font-bold text-[#B44242] border border-[#B44242]/20">
                          <Ban size={10} /> Inativa
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-border/40">
                      <div>
                        <span className="text-fg-muted block">Prazo:</span>
                        <span className="text-fg-secondary">{fp.prazo ?? 0} dias</span>
                      </div>
                      <div>
                        <span className="text-fg-muted block">Parcelas:</span>
                        <span className="text-fg-secondary">{fp.parcelas ?? 1}x</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/40">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenEdit(fp)}
                      >
                        <Edit2 size={12} />
                        <span>Editar</span>
                      </Button>
                      <Button
                        type="button"
                        variant={fp.ativo ? 'destructive' : 'outline'}
                        size="sm"
                        onClick={() => handleToggleStatus(fp)}
                      >
                        {fp.ativo ? <Ban size={12} /> : <UserCheck size={12} />}
                        <span>{fp.ativo ? 'Inativar' : 'Reativar'}</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        /* Form */
        <div className="rounded-xl border border-border/80 bg-surface p-5 sm:p-6 shadow-xs">
          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {/* Nome */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-fg-primary">Nome: *</label>
                <input
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value.toUpperCase() })}
                  placeholder="Ex: PIX, CARTÃO DE CRÉDITO..."
                  required
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary uppercase focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>

              {/* Tipo */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-fg-primary">Tipo:</label>
                <select
                  value={formData.tipo}
                  onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                  className="w-full h-9 rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
                >
                  <option value="">Selecione...</option>
                  {TIPOS_PAGAMENTO.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              {/* Descrição */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-fg-primary">Descrição:</label>
                <input
                  value={formData.descricao}
                  onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                  placeholder="Descrição opcional..."
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>

              {/* Prazo */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-fg-primary">Prazo (dias):</label>
                <input
                  type="number"
                  value={formData.prazo}
                  onChange={(e) => setFormData({ ...formData, prazo: parseInt(e.target.value) || 0 })}
                  min={0}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>

              {/* Parcelas */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-fg-primary">Parcelas:</label>
                <input
                  type="number"
                  value={formData.parcelas}
                  onChange={(e) => setFormData({ ...formData, parcelas: parseInt(e.target.value) || 1 })}
                  min={1}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>

              {/* Acréscimo % */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-fg-primary">Acréscimo (%):</label>
                <input
                  value={formData.acrescimoPercentual}
                  onChange={(e) => setFormData({ ...formData, acrescimoPercentual: e.target.value })}
                  placeholder="0"
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-4 border-t border-border/60">
              <Button type="submit" variant="primary" disabled={isSaving} className="gap-2">
                {isSaving ? (
                  <div className="animate-spin h-4 w-4 border-2 border-black border-t-transparent rounded-full" />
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

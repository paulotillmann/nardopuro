'use client';

import * as React from 'react';
import {
  UserCog,
  Plus,
  ArrowLeft,
  CheckCircle2,
  Search,
  Edit2,
  Ban,
  UserCheck,
  RefreshCw,
  Link2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import type { Vendedor } from '@/db/schema/vendedores';
import type {
  VendedorFormData,
  UsuarioOption,
  ViewMode,
} from '@/components/vendedores/types';
import { cn } from '@/lib/utils/cn';
import {
  getVendedoresAction,
  getUsuariosForSelectAction,
  createVendedorAction,
  updateVendedorAction,
  toggleStatusVendedorAction,
} from '@/app/actions/vendedores';
import { toast } from '@/lib/toast';
import { maskCPF, maskPhone } from '@/lib/utils/masks-and-validators';

const FORM_VAZIO: VendedorFormData = {
  nome: '',
  apelido: '',
  usuarioId: '',
  cpf: '',
  telefone: '',
  email: '',
  comissaoPercentual: '0',
  observacoes: '',
  ativo: true,
};

export default function VendedoresPage() {
  const [viewMode, setViewMode] = React.useState<ViewMode>('list');
  const [vendedores, setVendedores] = React.useState<Vendedor[]>([]);
  const [usuarios, setUsuarios] = React.useState<UsuarioOption[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [editingVendedor, setEditingVendedor] = React.useState<Vendedor | null>(null);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isSaving, setIsSaving] = React.useState(false);

  // Form state
  const [formData, setFormData] = React.useState<VendedorFormData>(FORM_VAZIO);

  const loadVendedores = React.useCallback(async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    try {
      const res = await getVendedoresAction();
      if (res.success) {
        setVendedores((prev) => {
          if (prev.length === 0) return res.data;

          const serverMap = new Map(res.data.map((v) => [v.id, v]));

          // Mescla respeitando versões locais que acabaram de ser salvas
          const merged = res.data.map((serverV) => {
            const localV = prev.find((v) => v.id === serverV.id);
            if (localV && localV.updatedAt && serverV.updatedAt) {
              const localTime = new Date(localV.updatedAt).getTime();
              const serverTime = new Date(serverV.updatedAt).getTime();
              if (localTime > serverTime) {
                return localV;
              }
            }
            return serverV;
          });

          for (const localV of prev) {
            if (!serverMap.has(localV.id)) {
              merged.unshift(localV);
            }
          }

          return merged;
        });
      } else {
        toast.error(res.error || 'Falha ao carregar vendedores.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro inesperado.';
      toast.error(msg);
    } finally {
      if (showLoading) setIsLoading(false);
    }
  }, []);

  const loadUsuarios = React.useCallback(async () => {
    const res = await getUsuariosForSelectAction();
    if (res.success) setUsuarios(res.data);
  }, []);

  React.useEffect(() => {
    loadVendedores();
    loadUsuarios();
  }, [loadVendedores, loadUsuarios]);

  const resetForm = () => setFormData(FORM_VAZIO);

  const handleOpenCreate = () => {
    resetForm();
    setEditingVendedor(null);
    setViewMode('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEdit = (v: Vendedor) => {
    setEditingVendedor(v);
    setFormData({
      id: v.id,
      nome: v.nome || '',
      apelido: v.apelido || '',
      usuarioId: v.usuarioId || '',
      cpf: v.cpf || '',
      telefone: v.telefone || '',
      email: v.email || '',
      comissaoPercentual: v.comissaoPercentual != null ? String(Number(v.comissaoPercentual)) : '0',
      observacoes: v.observacoes || '',
      ativo: v.ativo,
    });
    setViewMode('edit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const isEdit = viewMode === 'edit' && !!editingVendedor;
      const res = isEdit
        ? await updateVendedorAction(editingVendedor.id, formData)
        : await createVendedorAction(formData);

      if (res.success) {
        if (res.data) {
          const saved = res.data;
          const savedWithFreshTs: Vendedor = {
            ...saved,
            updatedAt: new Date(),
          };

          setVendedores((prev) => {
            if (isEdit) {
              return prev.map((item) => (item.id === savedWithFreshTs.id ? savedWithFreshTs : item));
            } else {
              return [savedWithFreshTs, ...prev];
            }
          });
        }

        toast.success(
          isEdit
            ? 'Vendedor atualizado com sucesso!'
            : 'Vendedor cadastrado com sucesso!',
        );
        setViewMode('list');
        setEditingVendedor(null);
        resetForm();
      } else {
        toast.error(res.error || 'Erro ao salvar vendedor.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro inesperado.';
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (v: Vendedor) => {
    const novoStatus = !v.ativo;
    // Atualização otimista imediata no grid
    setVendedores((prev) =>
      prev.map((item) => (item.id === v.id ? { ...item, ativo: novoStatus, updatedAt: new Date() } : item)),
    );

    const res = await toggleStatusVendedorAction(v.id, novoStatus);
    if (res.success) {
      toast.success(novoStatus ? 'Vendedor reativado.' : 'Vendedor inativado.');
      if (res.data) {
        const updated = res.data;
        const updatedWithFreshTs: Vendedor = { ...updated, updatedAt: new Date() };
        setVendedores((prev) =>
          prev.map((item) => (item.id === updatedWithFreshTs.id ? updatedWithFreshTs : item)),
        );
      }
    } else {
      toast.error(res.error || 'Erro ao alterar status.');
      // Reverte
      await loadVendedores(false);
    }
  };

  const nomeUsuario = (usuarioId: string | null) =>
    usuarios.find((u) => u.id === usuarioId)?.nome || null;

  const filteredVendedores = vendedores.filter((v) => {
    const termo = searchTerm.toLowerCase();
    return (
      v.nome.toLowerCase().includes(termo) ||
      (v.apelido || '').toLowerCase().includes(termo) ||
      (v.cpf || '').toLowerCase().includes(termo) ||
      (v.email || '').toLowerCase().includes(termo)
    );
  });

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      <PageHeader
        title={
          viewMode === 'create'
            ? 'Novo Vendedor'
            : viewMode === 'edit'
              ? 'Editar Vendedor'
              : 'Vendedores'
        }
        subtitle={
          viewMode === 'create'
            ? 'Cadastre um novo vendedor da equipe comercial'
            : viewMode === 'edit'
              ? `Editando: ${editingVendedor?.nome}`
              : 'Gerencie a equipe de vendas, comissões e o vínculo com o login do sistema'
        }
        icon={UserCog}
        badge={viewMode === 'list' ? 'Cadastro' : viewMode === 'create' ? 'Inclusão' : 'Edição'}
        badgeVariant="gold"
        breadcrumbs={
          viewMode === 'list'
            ? [
              { label: 'Início', href: '/dashboard' },
              { label: 'Cadastros' },
              { label: 'Vendedores' },
            ]
            : [
              { label: 'Início', href: '/dashboard' },
              { label: 'Cadastros' },
              { label: 'Vendedores', href: '#' },
              { label: viewMode === 'create' ? 'Novo Vendedor' : 'Editar Vendedor' },
            ]
        }
        actions={
          viewMode === 'list' ? (
            <Button variant="primary" onClick={handleOpenCreate} className="gap-2">
              <Plus size={16} />
              <span>Novo Vendedor</span>
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => {
                setViewMode('list');
                setEditingVendedor(null);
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
            <span className="text-xs font-semibold text-fg-muted uppercase tracking-wider">Total Cadastrados</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
              <UserCog size={15} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="font-sans text-2xl font-bold text-fg-primary tabular-nums">
              {isLoading ? '...' : vendedores.length}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-border/80 bg-surface p-4.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-fg-muted uppercase tracking-wider">Vendedores Ativos</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2E7D5B]/10 text-[#2E7D5B] border border-[#2E7D5B]/20">
              <CheckCircle2 size={15} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="font-sans text-2xl font-bold text-[#2E7D5B] tabular-nums">
              {isLoading ? '...' : vendedores.filter((v) => v.ativo).length}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-border/80 bg-surface p-4.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-fg-muted uppercase tracking-wider">Vendedores Inativos</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B44242]/10 text-[#B44242] border border-[#B44242]/20">
              <Ban size={15} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="font-sans text-2xl font-bold text-fg-primary tabular-nums">
              {isLoading ? '...' : vendedores.filter((v) => !v.ativo).length}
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
                placeholder="Buscar por nome, apelido, CPF ou e-mail..."
                className="h-9 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-xs text-fg-primary placeholder:text-fg-muted focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 ml-auto"
              onClick={() => loadVendedores()}
            >
              <RefreshCw size={13} />
              <span>Atualizar</span>
            </Button>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin h-8 w-8 border-2 border-[#C7A05D] border-t-transparent rounded-full" />
            </div>
          ) : filteredVendedores.length === 0 ? (
            <div className="text-center py-16">
              <UserCog size={40} className="mx-auto text-fg-muted/40 mb-3" />
              <p className="text-sm font-semibold text-fg-muted">Nenhum vendedor encontrado</p>
              <p className="text-xs text-fg-muted mt-1">Cadastre o primeiro vendedor clicando no botão acima.</p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto rounded-xl border border-border/80 bg-surface shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border/80 bg-surface-subtle text-[11px] font-bold uppercase tracking-wider text-fg-muted">
                      <th className="px-4 py-3 w-16">Cód.</th>
                      <th className="px-4 py-3">Nome</th>
                      <th className="px-4 py-3">Apelido</th>
                      <th className="px-4 py-3">Usuário do Sistema</th>
                      <th className="px-4 py-3">Telefone</th>
                      <th className="px-4 py-3">E-mail</th>
                      <th className="px-4 py-3 text-center">Comissão</th>
                      <th className="px-4 py-3 text-center">Status</th>
                      <th className="px-4 py-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {filteredVendedores.map((v) => (
                      <tr key={v.id} className="hover:bg-brand-50/80 transition-colors">
                        <td className="px-4 py-3 font-bold font-mono text-fg-muted tabular-nums">
                          #{String(v.codigo).padStart(3, '0')}
                        </td>
                        <td className="px-4 py-3 font-bold text-fg-primary uppercase">{v.nome}</td>
                        <td className="px-4 py-3 text-fg-secondary">{v.apelido || '—'}</td>
                        <td className="px-4 py-3">
                          {v.usuarioId ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-semibold text-fg-secondary">
                              <Link2 size={10} />
                              {nomeUsuario(v.usuarioId) || 'Vinculado'}
                            </span>
                          ) : (
                            <span className="text-fg-muted">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-fg-secondary tabular-nums">{v.telefone || '—'}</td>
                        <td className="px-4 py-3 text-fg-secondary">{v.email || '—'}</td>
                        <td className="px-4 py-3 text-center text-fg-secondary tabular-nums">
                          {Number(v.comissaoPercentual ?? 0).toFixed(2)}%
                        </td>
                        <td className="px-4 py-3 text-center">
                          {v.ativo ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#2E7D5B]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#2E7D5B] border border-[#2E7D5B]/20">
                              <CheckCircle2 size={10} />
                              Ativo
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#B44242]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#B44242] border border-[#B44242]/20">
                              <Ban size={10} />
                              Inativo
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleOpenEdit(v)}
                              className="p-1.5 rounded-lg hover:bg-brand-100 text-fg-secondary hover:text-[#C7A05D] transition-colors cursor-pointer"
                              title="Editar"
                            >
                              <Edit2 size={13} />
                            </button>
                            <button
                              onClick={() => handleToggleStatus(v)}
                              className={cn(
                                'p-1.5 rounded-lg hover:bg-brand-100 transition-colors cursor-pointer',
                                v.ativo ? 'text-[#B44242]' : 'text-[#2E7D5B]',
                              )}
                              title={v.ativo ? 'Inativar' : 'Reativar'}
                            >
                              {v.ativo ? <Ban size={13} /> : <UserCheck size={13} />}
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
                {filteredVendedores.map((v) => (
                  <div
                    key={v.id}
                    className="p-4 rounded-xl border border-border/80 bg-surface shadow-xs space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-xs text-fg-primary uppercase">{v.nome}</h4>
                        <div className="flex items-center gap-2 text-[11px] text-fg-muted mt-0.5">
                          <span className="font-mono">#{String(v.codigo).padStart(3, '0')}</span>
                          {v.apelido && <span>• {v.apelido}</span>}
                        </div>
                      </div>
                      {v.ativo ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#2E7D5B]/10 px-2 py-0.5 text-[10px] font-bold text-[#2E7D5B] border border-[#2E7D5B]/20 shrink-0">
                          <CheckCircle2 size={10} /> Ativo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#B44242]/10 px-2 py-0.5 text-[10px] font-bold text-[#B44242] border border-[#B44242]/20 shrink-0">
                          <Ban size={10} /> Inativo
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-border/40">
                      <div>
                        <span className="text-fg-muted block">Telefone:</span>
                        <span className="text-fg-secondary">{v.telefone || '—'}</span>
                      </div>
                      <div>
                        <span className="text-fg-muted block">Comissão:</span>
                        <span className="text-fg-secondary">
                          {Number(v.comissaoPercentual ?? 0).toFixed(2)}%
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-fg-muted block">Usuário do sistema:</span>
                        <span className="text-fg-secondary">
                          {v.usuarioId ? nomeUsuario(v.usuarioId) || 'Vinculado' : 'Sem vínculo'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/40">
                      <Button type="button" variant="outline" size="sm" onClick={() => handleOpenEdit(v)}>
                        <Edit2 size={12} />
                        <span>Editar</span>
                      </Button>
                      <Button
                        type="button"
                        variant={v.ativo ? 'destructive' : 'outline'}
                        size="sm"
                        onClick={() => handleToggleStatus(v)}
                      >
                        {v.ativo ? <Ban size={12} /> : <UserCheck size={12} />}
                        <span>{v.ativo ? 'Inativar' : 'Reativar'}</span>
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
                  placeholder="Ex: MARIA GABRIELLA"
                  required
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary uppercase focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>

              {/* Apelido */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-fg-primary">Apelido:</label>
                <input
                  value={formData.apelido}
                  onChange={(e) => setFormData({ ...formData, apelido: e.target.value })}
                  placeholder="Como é chamado(a) no dia a dia"
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>

              {/* CPF */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-fg-primary">CPF:</label>
                <input
                  value={formData.cpf}
                  onChange={(e) => setFormData({ ...formData, cpf: maskCPF(e.target.value) })}
                  placeholder="000.000.000-00"
                  maxLength={14}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary tabular-nums focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>

              {/* Telefone */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-fg-primary">Telefone:</label>
                <input
                  value={formData.telefone}
                  onChange={(e) => setFormData({ ...formData, telefone: maskPhone(e.target.value) })}
                  placeholder="(00) 00000-0000"
                  maxLength={20}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary tabular-nums focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>

              {/* E-mail */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-fg-primary">E-mail:</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="vendedor@empresa.com.br"
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                />
              </div>

              {/* Comissão % */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-fg-primary">Comissão (%):</label>
                <div className="relative">
                  <input
                    value={formData.comissaoPercentual}
                    onChange={(e) => setFormData({ ...formData, comissaoPercentual: e.target.value })}
                    placeholder="0"
                    className="h-9 w-full rounded-lg border border-border bg-surface pl-3 pr-8 text-xs text-fg-primary tabular-nums focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-fg-muted">%</span>
                </div>
              </div>

              {/* Usuário do sistema */}
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-fg-primary">Usuário do Sistema:</label>
                <select
                  value={formData.usuarioId}
                  onChange={(e) => setFormData({ ...formData, usuarioId: e.target.value })}
                  className="w-full h-9 rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
                >
                  <option value="">Nenhum (sem login vinculado)</option>
                  {usuarios.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nome} — {u.email}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-fg-muted">
                  Ao vincular um login, toda venda criada por esse usuário já sai com este vendedor.
                </p>
              </div>

              {/* Status */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-fg-primary">Status:</label>
                <select
                  value={formData.ativo ? 'true' : 'false'}
                  onChange={(e) => setFormData({ ...formData, ativo: e.target.value === 'true' })}
                  className="w-full h-9 rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
                >
                  <option value="true">Ativo</option>
                  <option value="false">Inativo</option>
                </select>
              </div>

              {/* Observações */}
              <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
                <label className="text-xs font-semibold text-fg-primary">Observações:</label>
                <textarea
                  value={formData.observacoes}
                  onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                  placeholder="Anotações internas sobre o vendedor..."
                  rows={3}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-fg-primary placeholder:text-fg-muted focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all resize-y"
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
                  setEditingVendedor(null);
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

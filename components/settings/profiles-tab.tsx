'use client';

import * as React from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Lock,
  Plus,
  Save,
  Check,
  RefreshCw,
  Edit2,
  Trash2,
  Users,
  CheckSquare,
  Square,
  AlertCircle,
  Layers,
  X,
  ShoppingCart,
  Database,
  Boxes,
  Receipt,
  DollarSign,
  Truck,
  Settings,
  Info,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import {
  getProfilesAndModulesAction,
  saveProfilePermissionsAction,
  createProfileAction,
  updateProfileMetadataAction,
  deleteProfileAction,
  type ProfileWithStats,
  type ModuloWithTelas,
} from '@/app/actions/profiles';

const MODULE_ICONS: Record<string, React.ElementType> = {
  SHOPPINGCART: ShoppingCart,
  VENDAS: ShoppingCart,
  DATABASE: Database,
  CADASTROS: Database,
  BOXES: Boxes,
  ESTOQUE: Boxes,
  RECEIPT: Receipt,
  FISCAL: Receipt,
  DOLLARSIGN: DollarSign,
  FINANCEIRO: DollarSign,
  TRUCK: Truck,
  OPERACIONAL: Truck,
  SETTINGS: Settings,
  ADMINISTRACAO: Settings,
  'ADMINISTRAÇÃO': Settings,
};

export function ProfilesTab() {
  const [profiles, setProfiles] = React.useState<ProfileWithStats[]>([]);
  const [modules, setModules] = React.useState<ModuloWithTelas[]>([]);
  const [activeProfileId, setActiveProfileId] = React.useState<string>('');
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Permissões locais em edição para o perfil ativo
  const [localPermissions, setLocalPermissions] = React.useState<Record<string, string[]>>({});

  // Modais de Criação e Edição
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
  const [newProfileName, setNewProfileName] = React.useState('');
  const [newProfileDesc, setNewProfileDesc] = React.useState('');
  const [cloneFromProfileId, setCloneFromProfileId] = React.useState('');
  const [editProfileName, setEditProfileName] = React.useState('');
  const [editProfileDesc, setEditProfileDesc] = React.useState('');
  const [editProfileAtivo, setEditProfileAtivo] = React.useState(true);
  const [isSubmittingModal, setIsSubmittingModal] = React.useState(false);

  const totalTelasCount = React.useMemo(() => {
    return modules.reduce((acc, m) => acc + m.telas.length, 0);
  }, [modules]);

  const loadData = React.useCallback(async (preserveActiveId?: string, isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const res = await getProfilesAndModulesAction();
      if (res.success && res.profiles.length > 0) {
        setProfiles(res.profiles);
        setModules(res.modules);

        // Inicializa o mapa de permissões locais
        const map: Record<string, string[]> = {};
        for (const p of res.profiles) {
          map[p.id] = [...p.grantedTelaIds];
        }
        setLocalPermissions(map);

        const currentActive = preserveActiveId && res.profiles.some((p) => p.id === preserveActiveId)
          ? preserveActiveId
          : res.profiles[0].id;
        setActiveProfileId(currentActive);
      } else if (res.error) {
        setFeedback({ type: 'error', message: res.error });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Erro ao carregar perfis e módulos.' });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];
  const currentGrantedTelaIds = activeProfile ? (localPermissions[activeProfile.id] || []) : [];

  // Toggle individual de uma tela
  const handleToggleTela = (telaId: string) => {
    if (!activeProfile || activeProfile.isSystemAdmin) return;

    setLocalPermissions((prev) => {
      const current = prev[activeProfile.id] || [];
      const exists = current.includes(telaId);
      const updated = exists ? current.filter((id) => id !== telaId) : [...current, telaId];
      return { ...prev, [activeProfile.id]: updated };
    });
  };

  // Marcar / Desmarcar todas as telas de um módulo específico
  const handleToggleModuleAll = (modulo: ModuloWithTelas) => {
    if (!activeProfile || activeProfile.isSystemAdmin) return;

    const moduleTelaIds = modulo.telas.map((t) => t.id);
    const allChecked = moduleTelaIds.every((id) => currentGrantedTelaIds.includes(id));

    setLocalPermissions((prev) => {
      const current = prev[activeProfile.id] || [];
      let updated: string[];

      if (allChecked) {
        // Desmarcar todas deste módulo
        updated = current.filter((id) => !moduleTelaIds.includes(id));
      } else {
        // Marcar todas deste módulo
        const missing = moduleTelaIds.filter((id) => !current.includes(id));
        updated = [...current, ...missing];
      }

      return { ...prev, [activeProfile.id]: updated };
    });
  };

  // Marcar todas as telas do sistema
  const handleSelectAllTelas = () => {
    if (!activeProfile || activeProfile.isSystemAdmin) return;
    const allIds = modules.flatMap((m) => m.telas.map((t) => t.id));
    setLocalPermissions((prev) => ({ ...prev, [activeProfile.id]: allIds }));
  };

  // Desmarcar todas as telas do sistema
  const handleDeselectAllTelas = () => {
    if (!activeProfile || activeProfile.isSystemAdmin) return;
    setLocalPermissions((prev) => ({ ...prev, [activeProfile.id]: [] }));
  };

  // Salvar permissões no Supabase
  const handleSavePermissions = async () => {
    if (!activeProfile) return;

    setIsSaving(true);
    setFeedback(null);

    try {
      const telaIdsToSave = activeProfile.isSystemAdmin
        ? modules.flatMap((m) => m.telas.map((t) => t.id))
        : currentGrantedTelaIds;

      const res = await saveProfilePermissionsAction(activeProfile.id, telaIdsToSave);
      if (res.success) {
        setFeedback({
          type: 'success',
          message: `Permissões do perfil "${activeProfile.nome}" salvas no Supabase com sucesso.`,
        });
        // Atualiza a contagem no estado de profiles
        setProfiles((prev) =>
          prev.map((p) => (p.id === activeProfile.id ? { ...p, grantedTelaIds: telaIdsToSave } : p)),
        );
        setTimeout(() => setFeedback(null), 4000);
      } else {
        setFeedback({ type: 'error', message: res.error || 'Erro ao salvar permissões.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Falha ao salvar no banco.' });
    } finally {
      setIsSaving(false);
    }
  };

  // Criação de Perfil
  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfileName.trim()) return;

    setIsSubmittingModal(true);
    try {
      let initialTelaIds: string[] = [];
      if (cloneFromProfileId) {
        initialTelaIds = localPermissions[cloneFromProfileId] || [];
      }

      const res = await createProfileAction({
        nome: newProfileName,
        descricao: newProfileDesc,
        telaIds: initialTelaIds,
      });

      if (res.success && res.profile) {
        setIsCreateModalOpen(false);
        setNewProfileName('');
        setNewProfileDesc('');
        setCloneFromProfileId('');
        await loadData(res.profile.id);
        setFeedback({
          type: 'success',
          message: `Perfil "${res.profile.nome}" criado com sucesso!`,
        });
      } else {
        setFeedback({ type: 'error', message: res.error || 'Erro ao criar perfil.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Falha ao criar perfil.' });
    } finally {
      setIsSubmittingModal(false);
    }
  };

  // Abrir Modal de Edição
  const handleOpenEditModal = (p: ProfileWithStats) => {
    setEditProfileName(p.nome);
    setEditProfileDesc(p.descricao || '');
    setEditProfileAtivo(p.ativo);
    setIsEditModalOpen(true);
  };

  // Salvar Edição do Perfil
  const handleEditProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProfile || !editProfileName.trim()) return;

    setIsSubmittingModal(true);
    try {
      const res = await updateProfileMetadataAction(activeProfile.id, {
        nome: editProfileName,
        descricao: editProfileDesc,
        ativo: editProfileAtivo,
      });

      if (res.success) {
        setIsEditModalOpen(false);
        await loadData(activeProfile.id);
        setFeedback({
          type: 'success',
          message: `Perfil "${editProfileName.toUpperCase()}" atualizado com sucesso!`,
        });
      } else {
        setFeedback({ type: 'error', message: res.error || 'Erro ao atualizar perfil.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Falha ao atualizar perfil.' });
    } finally {
      setIsSubmittingModal(false);
    }
  };

  // Excluir Perfil
  const handleDeleteProfile = async (p: ProfileWithStats) => {
    if (p.isSystemAdmin) {
      alert('O perfil ADMINISTRADOR não pode ser excluído.');
      return;
    }

    if (p.assignedUsersCount > 0) {
      alert(`Não é possível excluir: este perfil possui ${p.assignedUsersCount} usuário(s) vinculado(s).`);
      return;
    }

    const confirm = window.confirm(`Deseja realmente excluir o perfil "${p.nome}"?`);
    if (!confirm) return;

    try {
      const res = await deleteProfileAction(p.id);
      if (res.success) {
        await loadData();
        setFeedback({
          type: 'success',
          message: `Perfil "${p.nome}" excluído com sucesso.`,
        });
      } else {
        setFeedback({ type: 'error', message: res.error || 'Erro ao excluir perfil.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Falha ao excluir perfil.' });
    }
  };

  const getModuleIcon = (slugOrIcon: string | null) => {
    if (!slugOrIcon) return Layers;
    const key = slugOrIcon.toUpperCase();
    return MODULE_ICONS[key] || Layers;
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse p-4">
        <div className="h-20 bg-brand-200/50 rounded-4" />
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-28 bg-brand-200/50 rounded-4" />
          ))}
        </div>
        <div className="h-96 bg-brand-200/40 rounded-5" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Feedback Alert */}
      {feedback && (
        <div
          className={cn(
            'flex items-center justify-between gap-2 p-3.5 rounded-3 border text-xs font-semibold animate-in fade-in',
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400',
          )}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 hover:opacity-75"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Header Info & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-4 bg-brand-50 border border-border">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-3 bg-brand-200 text-fg-primary">
            <ShieldCheck size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-tgph-3 font-bold text-fg-primary">
                Perfis de Acesso &amp; Matriz de Telas
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/10 px-2 py-0.5 text-[9pt] font-semibold text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
                {profiles.length} Perfis • {modules.length} Módulos • {totalTelasCount} Telas
              </span>
            </div>
            <p className="text-tgph-1 text-fg-muted mt-0.5">
              Gerencie permissões de acesso por perfil, vinculadas diretamente às tabelas do Supabase (<code>perfis_acesso</code>, <code>modulos_sistema</code>, <code>telas_sistema</code>, <code>perfil_permissoes</code>).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => loadData(activeProfileId, true)}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-3 border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-fg-secondary hover:bg-brand-100 transition-colors cursor-pointer"
          >
            <RefreshCw size={13} className={cn(isRefreshing && 'animate-spin text-accent-9')} />
            <span>Atualizar</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="relative group inline-flex items-center gap-1.5 rounded-3 bg-gradient-to-r from-[#0a0f1d] via-[#111827] to-[#0a0f1d] py-1.5 px-3.5 text-xs font-semibold text-white border border-slate-800 shadow-md shadow-slate-950/20 hover:border-sky-500/50 hover:shadow-[0_0_20px_rgba(0,229,255,0.2)] active:scale-[0.99] transition-all cursor-pointer"
          >
            <Plus size={14} />
            <span>Novo Perfil</span>
          </button>
        </div>
      </div>

      {/* Profiles Navigation Cards Grid */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h4 className="text-[9pt] font-bold uppercase tracking-wider text-fg-muted">
            Selecione o Perfil para Configurar Permissões:
          </h4>
          <span className="text-[9pt] text-fg-muted">
            Clique em um perfil para visualizar e editar suas telas
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {profiles.map((p) => {
            const isSelected = p.id === activeProfileId;
            const grantedCount = isSelected
              ? currentGrantedTelaIds.length
              : (localPermissions[p.id]?.length ?? p.grantedTelaIds.length);

            return (
              <div
                key={p.id}
                onClick={() => setActiveProfileId(p.id)}
                className={cn(
                  'relative group flex flex-col justify-between text-left p-3.5 rounded-4 border transition-all cursor-pointer select-none',
                  isSelected
                    ? 'border-accent-9 bg-accent-9/5 ring-2 ring-accent-9/25 shadow-1'
                    : 'border-border bg-surface hover:bg-brand-50 hover:border-fg-muted/40',
                )}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-center justify-between gap-1.5 mb-1">
                    <span className="font-bold text-[9.5pt] text-fg-primary leading-tight truncate">
                      {p.nome}
                    </span>
                    {p.isSystemAdmin ? (
                      <span className="rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 p-1 shrink-0" title="Acesso Total (Admin)">
                        <ShieldCheck size={13} />
                      </span>
                    ) : (
                      <span className="text-[9pt] font-mono text-fg-muted">
                        #{p.codigo}
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-[9pt] text-fg-muted line-clamp-2 leading-snug">
                    {p.descricao || 'Sem descrição cadastrada.'}
                  </p>
                </div>

                {/* Footer Badges & Actions */}
                <div className="mt-3 pt-2 border-t border-border/40 flex items-center justify-between text-[9pt]">
                  <span className="font-bold text-accent-9">
                    {p.isSystemAdmin ? 'Todas as Telas (100%)' : `${grantedCount}/${totalTelasCount} telas`}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[9pt] text-fg-muted" title={`${p.assignedUsersCount} usuário(s) com este perfil`}>
                      <Users size={11} />
                      {p.assignedUsersCount}
                    </span>

                    {!p.isSystemAdmin && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenEditModal(p);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 text-fg-muted hover:text-fg-primary rounded hover:bg-brand-200/60 transition-opacity"
                        title="Editar Perfil"
                      >
                        <Edit2 size={11} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Permissions Matrix for the active profile */}
      {activeProfile && (
        <div className="rounded-5 border border-border bg-surface p-5 sm:p-6 shadow-1 space-y-6">
          {/* Active Profile Header & Global Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="font-display text-tgph-4 font-bold text-fg-primary">
                  Matriz de Telas: {activeProfile.nome}
                </h3>

                {activeProfile.isSystemAdmin ? (
                  <span className="rounded-full bg-purple-600 text-white text-[9pt] font-black px-2.5 py-0.5 uppercase tracking-wide">
                    Acesso Total / Bypass Nativo
                  </span>
                ) : (
                  <span className="rounded-full bg-brand-200 text-fg-secondary text-[9pt] font-bold px-2 py-0.5">
                    {currentGrantedTelaIds.length} de {totalTelasCount} telas liberadas
                  </span>
                )}
              </div>
              <p className="text-[9pt] text-fg-muted mt-0.5">
                {activeProfile.isSystemAdmin
                  ? 'Administradores possuem acesso irrestrito garantido por regra de segurança do sistema.'
                  : 'Selecione as telas e rotas que os usuários com este perfil terão permissão para acessar.'}
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
              {!activeProfile.isSystemAdmin && (
                <>
                  <button
                    type="button"
                    onClick={handleSelectAllTelas}
                    className="inline-flex items-center gap-1 rounded-3 border border-border bg-surface px-2.5 py-1.5 text-[9pt] font-semibold text-fg-secondary hover:bg-brand-100 transition-colors"
                  >
                    <CheckSquare size={12} />
                    <span>Marcar Todas</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDeselectAllTelas}
                    className="inline-flex items-center gap-1 rounded-3 border border-border bg-surface px-2.5 py-1.5 text-[9pt] font-semibold text-fg-secondary hover:bg-brand-100 transition-colors"
                  >
                    <Square size={12} />
                    <span>Desmarcar Todas</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={handleSavePermissions}
                disabled={isSaving || activeProfile.isSystemAdmin}
                className="relative group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0a0f1d] via-[#111827] to-[#0a0f1d] py-2 px-4 text-xs font-semibold text-white border border-slate-800 shadow-md shadow-slate-950/20 hover:border-sky-500/50 hover:shadow-[0_0_20px_rgba(0,229,255,0.2)] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50"
              >
                <Save size={14} className={cn(isSaving && 'animate-spin')} />
                <span>{isSaving ? 'Gravando no Supabase...' : 'Salvar Alterações'}</span>
              </button>
            </div>
          </div>

          {/* Admin Banner if Admin */}
          {activeProfile.isSystemAdmin && (
            <div className="flex items-center gap-3 p-3.5 rounded-4 bg-purple-500/10 border border-purple-500/20 text-purple-700 dark:text-purple-300 text-[9pt]">
              <Info size={16} className="shrink-0" />
              <span>
                <strong>Regra de Segurança:</strong> Usuários com o perfil <code>ADMINISTRADOR</code> possuem a flag <code>is_admin = true</code> no banco de dados, o que confere acesso automático a todas as rotas e funções do ERP.
              </span>
            </div>
          )}

          {/* Modules Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {modules.map((modulo) => {
              const Icon = getModuleIcon(modulo.icone || modulo.slug);
              const moduleTelaIds = modulo.telas.map((t) => t.id);
              const grantedInModuleCount = moduleTelaIds.filter((id) =>
                currentGrantedTelaIds.includes(id),
              ).length;
              const allModuleChecked =
                moduleTelaIds.length > 0 && grantedInModuleCount === moduleTelaIds.length;
              const someModuleChecked =
                grantedInModuleCount > 0 && grantedInModuleCount < moduleTelaIds.length;

              return (
                <div
                  key={modulo.id}
                  className="flex flex-col justify-between rounded-4 border border-border/80 bg-surface-subtle overflow-hidden shadow-xs hover:border-border transition-colors"
                >
                  {/* Module Header */}
                  <div className="flex items-center justify-between p-3.5 bg-brand-100/50 border-b border-border/60">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-2 bg-surface text-fg-primary border border-border/60 shadow-xs">
                        <Icon size={14} className="text-accent-9" />
                      </div>
                      <div>
                        <h4 className="font-bold text-[9pt] uppercase tracking-wide text-fg-primary">
                          {modulo.nome}
                        </h4>
                        <span className="text-[9pt] text-fg-muted font-mono">
                          {grantedInModuleCount}/{modulo.telas.length} telas liberadas
                        </span>
                      </div>
                    </div>

                    {!activeProfile.isSystemAdmin && modulo.telas.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleToggleModuleAll(modulo)}
                        className="text-[9pt] font-semibold text-accent-9 hover:underline cursor-pointer"
                      >
                        {allModuleChecked ? 'Desmarcar' : 'Marcar todas'}
                      </button>
                    )}
                  </div>

                  {/* Screens List */}
                  <div className="p-3 space-y-1.5 flex-1">
                    {modulo.telas.length > 0 ? (
                      modulo.telas.map((tela) => {
                        const isChecked =
                          activeProfile.isSystemAdmin || currentGrantedTelaIds.includes(tela.id);
                        const isDisabled = activeProfile.isSystemAdmin;

                        return (
                          <label
                            key={tela.id}
                            className={cn(
                              'flex items-center justify-between gap-2 p-2 rounded-3 border transition-all select-none',
                              isChecked
                                ? 'bg-surface border-accent-9/30 shadow-xs'
                                : 'bg-surface/50 border-transparent hover:bg-surface hover:border-border/60',
                              isDisabled
                                ? 'opacity-85 cursor-not-allowed'
                                : 'cursor-pointer',
                            )}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                disabled={isDisabled}
                                onChange={() => handleToggleTela(tela.id)}
                                className="h-3.5 w-3.5 rounded border-border text-accent-9 focus:ring-accent-9 shrink-0 cursor-pointer disabled:cursor-not-allowed"
                              />
                              <div className="min-w-0">
                                <span className="font-semibold text-[9pt] text-fg-primary block truncate">
                                  {tela.nome}
                                </span>
                              </div>
                            </div>

                            <span className="font-mono text-[9pt] text-fg-muted bg-brand-100 px-1.5 py-0.5 rounded border border-border/40 shrink-0">
                              {tela.rota}
                            </span>
                          </label>
                        );
                      })
                    ) : (
                      <div className="py-4 text-center text-[9pt] text-fg-muted">
                        Nenhuma tela cadastrada para este módulo.
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL: Criar Novo Perfil */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-5 border border-border bg-surface shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-4 border-b border-border bg-surface-subtle">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-2 bg-brand-200 text-fg-primary">
                  <Plus size={14} />
                </div>
                <h4 className="text-xs font-bold text-fg-primary">Novo Perfil de Acesso</h4>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded text-fg-muted hover:text-fg-primary"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateProfile} className="p-4 space-y-3.5 text-xs">
              <div>
                <label className="block text-[9pt] font-bold text-fg-primary mb-1">
                  Nome do Perfil: *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: AUDITORIA / FISCAL"
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  className="h-9 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary placeholder:text-fg-muted focus:border-accent-9 uppercase"
                />
              </div>

              <div>
                <label className="block text-[9pt] font-bold text-fg-primary mb-1">
                  Descrição do Perfil:
                </label>
                <textarea
                  rows={2}
                  placeholder="Ex: Acesso a relatórios fiscais, emissão de NF-e e conciliação..."
                  value={newProfileDesc}
                  onChange={(e) => setNewProfileDesc(e.target.value)}
                  className="w-full rounded-3 border border-border bg-surface p-2.5 text-xs text-fg-primary placeholder:text-fg-muted focus:border-accent-9 resize-none"
                />
              </div>

              <div>
                <label className="block text-[9pt] font-bold text-fg-primary mb-1">
                  Copiar Permissões de um Perfil Existente (Opcional):
                </label>
                <select
                  value={cloneFromProfileId}
                  onChange={(e) => setCloneFromProfileId(e.target.value)}
                  className="h-9 w-full rounded-3 border border-border bg-surface px-2.5 text-xs text-fg-primary focus:border-accent-9"
                >
                  <option value="">Iniciar vazio (sem telas)</option>
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome} ({p.grantedTelaIds.length} telas)
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 border-t border-border flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="rounded-3 border border-border px-3.5 py-1.5 text-xs font-semibold text-fg-secondary hover:bg-brand-100 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingModal || !newProfileName.trim()}
                  className="rounded-3 bg-accent-9 px-4 py-1.5 text-xs font-bold text-white shadow hover:bg-accent-10 transition-colors disabled:opacity-50"
                >
                  {isSubmittingModal ? 'Criando no Supabase...' : 'Criar Perfil'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Editar Perfil */}
      {isEditModalOpen && activeProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-5 border border-border bg-surface shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-4 border-b border-border bg-surface-subtle">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-2 bg-brand-200 text-fg-primary">
                  <Edit2 size={14} />
                </div>
                <h4 className="text-xs font-bold text-fg-primary">Editar Perfil: {activeProfile.nome}</h4>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="p-1 rounded text-fg-muted hover:text-fg-primary"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleEditProfileSubmit} className="p-4 space-y-3.5 text-xs">
              <div>
                <label className="block text-[9pt] font-bold text-fg-primary mb-1">
                  Nome do Perfil: *
                </label>
                <input
                  type="text"
                  required
                  value={editProfileName}
                  onChange={(e) => setEditProfileName(e.target.value)}
                  className="h-9 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:border-accent-9 uppercase"
                />
              </div>

              <div>
                <label className="block text-[9pt] font-bold text-fg-primary mb-1">
                  Descrição:
                </label>
                <textarea
                  rows={2}
                  value={editProfileDesc}
                  onChange={(e) => setEditProfileDesc(e.target.value)}
                  className="w-full rounded-3 border border-border bg-surface p-2.5 text-xs text-fg-primary focus:border-accent-9 resize-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="profile-ativo-toggle"
                  checked={editProfileAtivo}
                  onChange={(e) => setEditProfileAtivo(e.target.checked)}
                  className="h-4 w-4 rounded border-border text-accent-9 focus:ring-accent-9 cursor-pointer"
                />
                <label htmlFor="profile-ativo-toggle" className="text-xs font-semibold text-fg-primary cursor-pointer select-none">
                  Perfil Ativo no Sistema
                </label>
              </div>

              <div className="pt-2 border-t border-border flex items-center justify-between">
                {!activeProfile.isSystemAdmin ? (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditModalOpen(false);
                      handleDeleteProfile(activeProfile);
                    }}
                    className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 hover:underline text-[9pt] font-semibold"
                  >
                    <Trash2 size={12} />
                    <span>Excluir Perfil</span>
                  </button>
                ) : <span />}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="rounded-3 border border-border px-3.5 py-1.5 text-xs font-semibold text-fg-secondary hover:bg-brand-100 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingModal || !editProfileName.trim()}
                    className="rounded-3 bg-accent-9 px-4 py-1.5 text-xs font-bold text-white shadow hover:bg-accent-10 transition-colors disabled:opacity-50"
                  >
                    {isSubmittingModal ? 'Salvando...' : 'Salvar Alterações'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

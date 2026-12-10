'use client';

import * as React from 'react';
import {
  Users,
  Search,
  Plus,
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  UserX,
  Key,
  CheckCircle2,
  AlertCircle,
  X,
  Edit2,
  Lock,
  RefreshCw,
  Trash2,
  Mail,
  Calendar,
  Clock,
  Shield,
  Eye,
  EyeOff,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { maskPhone } from '@/lib/utils/masks-and-validators';
import {
  getUsersAction,
  createUserAction,
  updateUserProfileAction,
  updateUserPasswordAction,
  deleteUserAction,
  type UserRow,
  type UserProfileItem,
} from '@/app/actions/users';

export function UsersTab() {
  const [users, setUsers] = React.useState<UserRow[]>([]);
  const [availableProfiles, setAvailableProfiles] = React.useState<UserProfileItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [searchTerm, setSearchTerm] = React.useState('');
  const [profileFilter, setProfileFilter] = React.useState<string>('todos');
  const [privilegeFilter, setPrivilegeFilter] = React.useState<string>('todos');

  // Modal: Editar Perfil / Dados do Usuário
  const [editingUser, setEditingUser] = React.useState<UserRow | null>(null);
  const [editName, setEditName] = React.useState('');
  const [editEmail, setEditEmail] = React.useState('');
  const [editPerfilId, setEditPerfilId] = React.useState('');
  const [editIsAdmin, setEditIsAdmin] = React.useState(false);
  const [editRecebeWhatsappOs, setEditRecebeWhatsappOs] = React.useState(false);
  const [editWhatsapp, setEditWhatsapp] = React.useState('');
  const [isSavingEdit, setIsSavingEdit] = React.useState(false);

  // Modal: Novo Usuário
  const [isNewUserModalOpen, setIsNewUserModalOpen] = React.useState(false);
  const [newUserName, setNewUserName] = React.useState('');
  const [newUserEmail, setNewUserEmail] = React.useState('');
  const [newUserPassword, setNewUserPassword] = React.useState('');
  const [newUserPerfilId, setNewUserPerfilId] = React.useState('');
  const [newUserIsAdmin, setNewUserIsAdmin] = React.useState(false);
  const [isCreatingUser, setIsCreatingUser] = React.useState(false);

  // Modal: Alterar Senha do Usuário
  const [passwordUser, setPasswordUser] = React.useState<UserRow | null>(null);
  const [newPasswordValue, setNewPasswordValue] = React.useState('');
  const [confirmPasswordValue, setConfirmPasswordValue] = React.useState('');
  const [showNewPassword, setShowNewPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [passwordModalError, setPasswordModalError] = React.useState<string | null>(null);
  const [isSavingPassword, setIsSavingPassword] = React.useState(false);

  const loadUsers = React.useCallback(async (isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const res = await getUsersAction();
      if (res.success) {
        setUsers(res.users);
        setAvailableProfiles(res.availableProfiles);
      } else if (res.error) {
        setFeedback({ type: 'error', message: res.error });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Erro ao carregar usuários.' });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const pendingUsersCount = React.useMemo(() => {
    return users.filter((u) => !u.perfilId && !u.isAdmin).length;
  }, [users]);

  const filteredUsers = React.useMemo(() => {
    const searchLower = searchTerm.toLowerCase().trim();
    return users.filter((u) => {
      const matchesSearch =
        !searchLower ||
        u.name.toLowerCase().includes(searchLower) ||
        u.email.toLowerCase().includes(searchLower);

      const isPending = !u.perfilId && !u.isAdmin;

      const matchesProfile =
        profileFilter === 'todos' ||
        (profileFilter === 'pending' && isPending) ||
        u.perfilId === profileFilter ||
        (profileFilter === 'admin' && u.isAdmin);

      const matchesPrivilege =
        privilegeFilter === 'todos' ||
        (privilegeFilter === 'pending' && isPending) ||
        (privilegeFilter === 'admin' && u.isAdmin) ||
        (privilegeFilter === 'user' && !u.isAdmin && !isPending);

      return matchesSearch && matchesProfile && matchesPrivilege;
    });
  }, [users, searchTerm, profileFilter, privilegeFilter]);

  // Abrir Modal de Edição de Perfil
  const handleOpenEditModal = (u: UserRow) => {
    setEditingUser(u);
    setEditName(u.name);
    setEditEmail(u.email);
    setEditPerfilId(u.perfilId || (availableProfiles[0]?.id ?? ''));
    setEditIsAdmin(u.isAdmin);
    setEditRecebeWhatsappOs(u.recebeWhatsappOs);
    setEditWhatsapp(u.whatsapp);
  };

  // Salvar Edição de Perfil
  const handleSaveEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser || !editName.trim() || !editEmail.trim()) return;

    setIsSavingEdit(true);
    setFeedback(null);

    try {
      const res = await updateUserProfileAction(editingUser.id, {
        name: editName,
        email: editEmail,
        perfilId: editPerfilId,
        isAdmin: editIsAdmin,
        recebeWhatsappOs: editRecebeWhatsappOs,
        whatsapp: editWhatsapp,
      });

      if (res.success) {
        setEditingUser(null);
        await loadUsers(true);
        setFeedback({
          type: 'success',
          message: `Dados e perfil do usuário "${editName}" atualizados com sucesso.`,
        });
        setTimeout(() => setFeedback(null), 4000);
      } else {
        setFeedback({ type: 'error', message: res.error || 'Erro ao atualizar dados do usuário.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Falha ao salvar no banco.' });
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Criar Novo Usuário
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim() || !newUserPassword.trim()) return;

    setIsCreatingUser(true);
    setFeedback(null);

    try {
      const perfilToAssign = newUserPerfilId || availableProfiles[0]?.id || '';
      const res = await createUserAction({
        name: newUserName,
        email: newUserEmail,
        password: newUserPassword,
        perfilId: perfilToAssign,
        isAdmin: newUserIsAdmin,
      });

      if (res.success) {
        setIsNewUserModalOpen(false);
        setNewUserName('');
        setNewUserEmail('');
        setNewUserPassword('');
        setNewUserPerfilId('');
        setNewUserIsAdmin(false);
        await loadUsers(true);
        setFeedback({
          type: 'success',
          message: `Usuário "${newUserName}" cadastrado com sucesso!`,
        });
        setTimeout(() => setFeedback(null), 4000);
      } else {
        setFeedback({ type: 'error', message: res.error || 'Erro ao criar usuário.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Falha ao criar usuário.' });
    } finally {
      setIsCreatingUser(false);
    }
  };

  // Abrir Modal de Alteração de Senha
  const handleOpenPasswordModal = (u: UserRow) => {
    setPasswordUser(u);
    setNewPasswordValue('');
    setConfirmPasswordValue('');
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setPasswordModalError(null);
  };

  const handleClosePasswordModal = () => {
    if (isSavingPassword) return;
    setPasswordUser(null);
    setNewPasswordValue('');
    setConfirmPasswordValue('');
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setPasswordModalError(null);
  };

  // Salvar Nova Senha do Usuário
  const handleSaveUserPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordUser) return;

    setPasswordModalError(null);

    if (newPasswordValue.trim().length < 6) {
      setPasswordModalError('A nova senha deve conter no mínimo 6 caracteres.');
      return;
    }

    if (newPasswordValue !== confirmPasswordValue) {
      setPasswordModalError('A nova senha e a confirmação não coincidem.');
      return;
    }

    setIsSavingPassword(true);
    setFeedback(null);

    try {
      const targetName = passwordUser.name;
      const res = await updateUserPasswordAction(passwordUser.id, {
        newPassword: newPasswordValue,
        confirmPassword: confirmPasswordValue,
      });

      if (res.success) {
        setPasswordUser(null);
        setNewPasswordValue('');
        setConfirmPasswordValue('');
        setShowNewPassword(false);
        setShowConfirmPassword(false);
        setPasswordModalError(null);
        setFeedback({
          type: 'success',
          message: `Senha do usuário "${targetName}" alterada com sucesso.`,
        });
        setTimeout(() => setFeedback(null), 4000);
      } else {
        setPasswordModalError(res.error || 'Erro ao alterar a senha do usuário.');
      }
    } catch (err: any) {
      setPasswordModalError(err.message || 'Falha ao alterar a senha no banco.');
    } finally {
      setIsSavingPassword(false);
    }
  };

  // Excluir Usuário
  const handleDeleteUser = async (u: UserRow) => {
    const confirm = window.confirm(`Deseja realmente excluir o usuário "${u.name}" (${u.email})?`);
    if (!confirm) return;

    try {
      const res = await deleteUserAction(u.id);
      if (res.success) {
        await loadUsers(true);
        setFeedback({
          type: 'success',
          message: `Usuário "${u.name}" removido com sucesso.`,
        });
        setTimeout(() => setFeedback(null), 4000);
      } else {
        setFeedback({ type: 'error', message: res.error || 'Erro ao excluir usuário.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Falha ao excluir usuário.' });
    }
  };

  const getRoleBadge = (perfilNome: string, isAdmin: boolean) => {
    const upper = (perfilNome || '').toUpperCase();

    if (isAdmin || upper.includes('ADMIN')) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 text-[9pt] font-bold text-purple-600 dark:text-purple-400 uppercase">
          <ShieldCheck size={11} />
          {perfilNome || 'Administrador'}
        </span>
      );
    }

    if (!perfilNome || upper === 'SEM PERFIL' || upper === 'PENDENTE') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[9pt] font-bold text-amber-700 dark:text-amber-400 uppercase">
          <AlertCircle size={11} className="text-amber-600 dark:text-amber-400" />
          Pendente de Aprovação
        </span>
      );
    }

    if (upper.includes('CAIXA')) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-pink-500/10 border border-pink-500/20 px-2 py-0.5 text-[9pt] font-bold text-pink-600 dark:text-pink-400 uppercase">
          {perfilNome}
        </span>
      );
    }

    if (upper.includes('FINANCEIRO')) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[9pt] font-bold text-emerald-600 dark:text-emerald-400 uppercase">
          {perfilNome}
        </span>
      );
    }

    if (upper.includes('ESTOQUE') || upper.includes('ESTOQUISTA')) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-[9pt] font-bold text-amber-600 dark:text-amber-400 uppercase">
          {perfilNome}
        </span>
      );
    }

    if (upper.includes('VENDEDOR') || upper.includes('COMERCIAL')) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 text-[9pt] font-bold text-cyan-600 dark:text-cyan-400 uppercase">
          {perfilNome}
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-brand-200 border border-border px-2 py-0.5 text-[9pt] font-bold text-fg-secondary uppercase">
        {perfilNome || 'Sem Perfil'}
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* Feedback Banner */}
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
            {feedback.type === 'success' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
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

      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-4 bg-brand-50 border border-border">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-3 bg-brand-200 text-fg-primary">
            <Users size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-tgph-3 font-bold text-fg-primary">
                Gestão de Usuários &amp; Atribuição de Perfis
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/10 px-2 py-0.5 text-[9pt] font-semibold text-purple-600 dark:text-purple-400 border border-purple-500/20">
                {users.length} Contas Cadastradas
              </span>
              {pendingUsersCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[9pt] font-bold text-amber-700 dark:text-amber-400 border border-amber-500/30 animate-pulse">
                  <AlertCircle size={11} />
                  {pendingUsersCount} {pendingUsersCount === 1 ? 'Pendente de Aprovação' : 'Pendentes de Aprovação'}
                </span>
              )}
            </div>
            <p className="text-tgph-1 text-fg-muted mt-0.5">
              Administração de contas de acesso, credenciais autenticadas e vinculação com a matriz de perfis de acesso.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => loadUsers(true)}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-3 border border-border bg-surface px-3 py-1.5 text-[9pt] font-semibold text-fg-secondary hover:bg-brand-100 transition-colors cursor-pointer"
          >
            <RefreshCw size={12} className={cn(isRefreshing && 'animate-spin text-accent-9')} />
            <span>Atualizar</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (availableProfiles.length > 0) {
                setNewUserPerfilId(availableProfiles[0].id);
              }
              setIsNewUserModalOpen(true);
            }}
            className="relative group inline-flex items-center gap-1.5 rounded-3 bg-gradient-to-r from-[#0a0f1d] via-[#111827] to-[#0a0f1d] py-1.5 px-3.5 text-[9pt] font-semibold text-white border border-slate-800 shadow-md shadow-slate-950/20 hover:border-sky-500/50 hover:shadow-[0_0_20px_rgba(0,229,255,0.2)] active:scale-[0.99] transition-all cursor-pointer"
          >
            <Plus size={13} />
            <span>Novo Usuário</span>
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <input
            type="text"
            placeholder="Buscar por nome ou e-mail..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-8.5 w-full rounded-3 border border-border bg-surface pl-8 pr-3 text-[9pt] text-fg-primary placeholder:text-fg-muted focus:border-accent-9 focus:ring-1 focus:ring-accent-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[9pt]">
          {/* Profile Filter */}
          <select
            value={profileFilter}
            onChange={(e) => setProfileFilter(e.target.value)}
            className="h-8.5 rounded-3 border border-border bg-surface px-2.5 text-[9pt] text-fg-primary focus:border-accent-9"
          >
            <option value="todos">Todos os Perfis ({availableProfiles.length})</option>
            {pendingUsersCount > 0 && (
              <option value="pending">⚠️ Pendentes de Aprovação ({pendingUsersCount})</option>
            )}
            {availableProfiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
          </select>

          {/* Privilege Filter */}
          <select
            value={privilegeFilter}
            onChange={(e) => setPrivilegeFilter(e.target.value)}
            className="h-8.5 rounded-3 border border-border bg-surface px-2.5 text-[9pt] text-fg-primary focus:border-accent-9"
          >
            <option value="todos">Todos os Privilégios</option>
            {pendingUsersCount > 0 && (
              <option value="pending">⚠️ Apenas Pendentes ({pendingUsersCount})</option>
            )}
            <option value="admin">Apenas Administradores</option>
            <option value="user">Usuários Aprovados (Operadores)</option>
          </select>
        </div>
      </div>

      {/* Users Table Grid with 9pt Typography */}
      <div className="overflow-x-auto rounded-4 border border-border bg-surface shadow-sm">
        <table className="w-full text-left text-[9pt]">
          <thead>
            <tr className="border-b border-border/70 bg-surface-subtle text-[9pt] font-bold uppercase tracking-wider text-fg-muted">
              <th className="py-2.5 px-3.5 text-[9pt] font-bold text-fg-muted">Usuário / Responsável</th>
              <th className="py-2.5 px-3.5 text-[9pt] font-bold text-fg-muted">Perfil de Acesso</th>
              <th className="py-2.5 px-3.5 text-[9pt] font-bold text-fg-muted text-center">Privilégio</th>
              <th className="py-2.5 px-3.5 text-[9pt] font-bold text-fg-muted">Último Acesso</th>
              <th className="py-2.5 px-3.5 text-[9pt] font-bold text-fg-muted">Cadastrado em</th>
              <th className="py-2.5 px-3.5 text-[9pt] font-bold text-fg-muted text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40 text-[9pt]">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-3 px-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-full bg-brand-200/60" />
                      <div className="space-y-1">
                        <div className="h-3.5 w-32 bg-brand-200/60 rounded" />
                        <div className="h-2.5 w-24 bg-brand-200/40 rounded" />
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3.5">
                    <div className="h-4 w-28 bg-brand-200/60 rounded-full" />
                  </td>
                  <td className="py-3 px-3.5 text-center">
                    <div className="h-4 w-16 bg-brand-200/60 rounded-full mx-auto" />
                  </td>
                  <td className="py-3 px-3.5">
                    <div className="h-3 w-20 bg-brand-200/60 rounded" />
                  </td>
                  <td className="py-3 px-3.5">
                    <div className="h-3 w-20 bg-brand-200/60 rounded" />
                  </td>
                  <td className="py-3 px-3.5 text-right">
                    <div className="h-6 w-20 bg-brand-200/60 rounded ml-auto" />
                  </td>
                </tr>
              ))
            ) : filteredUsers.length > 0 ? (
              filteredUsers.map((u) => {
                const initials = u.name
                  .split(' ')
                  .filter(Boolean)
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase();

                const isPending = !u.perfilId && !u.isAdmin;

                return (
                  <tr
                    key={u.id}
                    className={cn(
                      'hover:bg-brand-50/80 transition-colors text-[9pt] group',
                      isPending && 'bg-amber-50/40 dark:bg-amber-950/10',
                    )}
                  >
                    {/* User */}
                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={cn(
                            'flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr text-white text-[9pt] font-bold shadow-xs',
                            u.avatarColor,
                          )}
                        >
                          {initials || 'U'}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[9pt] text-fg-primary leading-tight group-hover:text-accent-9 transition-colors">
                            {u.name}
                          </p>
                          <p className="text-[9pt] text-fg-muted font-mono lowercase leading-tight">
                            {u.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Profile Badge */}
                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      {getRoleBadge(u.perfilNome, u.isAdmin)}
                    </td>

                    {/* Privilege */}
                    <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                      {u.isAdmin ? (
                        <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[9pt] font-bold text-purple-600 bg-purple-500/10 border border-purple-500/20">
                          <Lock size={10} />
                          Admin
                        </span>
                      ) : isPending ? (
                        <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[9pt] font-bold text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/30">
                          <Clock size={10} />
                          Pendente
                        </span>
                      ) : (
                        <span className="text-[9pt] text-fg-muted font-medium">
                          Operador
                        </span>
                      )}
                    </td>

                    {/* Last Access */}
                    <td className="py-2.5 px-3.5 text-[9pt] text-fg-muted whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Clock size={11} className="text-fg-muted" />
                        <span>{u.lastAccess}</span>
                      </div>
                    </td>

                    {/* Created At */}
                    <td className="py-2.5 px-3.5 text-[9pt] text-fg-muted whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={11} className="text-fg-muted" />
                        <span>{u.createdAt}</span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {isPending ? (
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(u)}
                            className="inline-flex items-center gap-1 rounded-2 border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[9pt] font-bold text-amber-800 dark:text-amber-300 hover:bg-amber-500/25 transition-all shadow-xs cursor-pointer"
                            title="Liberar e atribuir perfil a este usuário"
                          >
                            <UserCheck size={11} />
                            <span>Liberar Perfil</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(u)}
                            className="inline-flex items-center gap-1 rounded-2 border border-purple-500/30 bg-purple-500/10 px-2.5 py-1 text-[9pt] font-bold text-purple-600 dark:text-purple-400 hover:bg-purple-500/20 transition-colors cursor-pointer"
                            title="Alterar perfil e dados do usuário"
                          >
                            <Edit2 size={11} />
                            <span>Alterar Perfil</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleOpenPasswordModal(u)}
                          className="inline-flex items-center gap-1 rounded-2 border border-border bg-surface-subtle px-2.5 py-1 text-[9pt] font-bold text-fg-primary hover:border-[#C7A05D] hover:bg-[#FBF6EA] hover:text-[#7C633D] dark:hover:bg-[#C7A05D]/15 dark:hover:text-[#EAC881] transition-colors cursor-pointer"
                          title="Alterar senha de acesso do usuário"
                        >
                          <Key size={11} />
                          <span>Alterar Senha</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u)}
                          className="inline-flex h-6.5 w-6.5 items-center justify-center rounded-2 border border-border text-fg-muted hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-600 transition-colors cursor-pointer"
                          title="Excluir Usuário"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="py-10 text-center text-[9pt] text-fg-muted">
                  Nenhum usuário encontrado para os filtros selecionados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Info */}
      <div className="flex flex-col sm:flex-row items-center justify-between text-[9pt] text-fg-muted pt-2 border-t border-border/50 gap-2">
        <div className="flex items-center gap-2">
          <span>Exibindo <strong>{filteredUsers.length}</strong> de <strong>{users.length}</strong> usuários</span>
        </div>
      </div>

      {/* MODAL: Alterar Dados de Perfil do Usuário */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-5 border border-border bg-surface shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-border bg-surface-subtle">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-2.5 bg-purple-500/15 text-purple-600 dark:text-purple-400">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-fg-primary">
                    Alterar Dados de Perfil do Usuário
                  </h4>
                  <p className="text-[9pt] text-fg-muted">
                    Definição de privilégios e matriz de acesso para <strong>{editingUser.name}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="p-1.5 rounded-2 text-fg-muted hover:text-fg-primary hover:bg-brand-100 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveEditUser} className="p-4 space-y-4 text-xs">
              {/* User identification info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9pt] font-bold text-fg-primary mb-1">
                    Nome Completo: *
                  </label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="h-8.5 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:border-accent-9"
                  />
                </div>

                <div>
                  <label className="block text-[9pt] font-bold text-fg-primary mb-1">
                    E-mail de Acesso: *
                  </label>
                  <input
                    type="email"
                    required
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="h-8.5 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:border-accent-9 lowercase"
                  />
                </div>
              </div>

              {/* Profiles Selection Grid */}
              <div>
                <label className="block text-[9pt] font-bold text-fg-primary mb-1.5">
                  Selecione o Perfil de Acesso: *
                </label>
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {availableProfiles.map((p) => {
                    const isSelected = editPerfilId === p.id;
                    const isAdm = p.codigo === 1 || p.nome.toUpperCase().includes('ADMIN');

                    return (
                      <div
                        key={p.id}
                        onClick={() => {
                          setEditPerfilId(p.id);
                          if (isAdm) setEditIsAdmin(true);
                        }}
                        className={cn(
                          'flex items-center justify-between p-2.5 rounded-3 border cursor-pointer transition-all select-none',
                          isSelected
                            ? 'border-purple-600 bg-purple-500/10 text-purple-700 dark:text-purple-300 ring-1 ring-purple-600/30'
                            : 'border-border bg-surface hover:bg-brand-50 text-fg-primary',
                        )}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={cn(
                              'h-3.5 w-3.5 rounded-full border-2 flex items-center justify-center shrink-0',
                              isSelected ? 'border-purple-600 bg-purple-600' : 'border-fg-muted',
                            )}
                          />
                          <div className="min-w-0">
                            <span className="font-bold text-[9pt] block truncate uppercase">
                              {p.nome}
                            </span>
                            {p.descricao && (
                              <span className="text-[8.5pt] text-fg-muted block truncate">
                                {p.descricao}
                              </span>
                            )}
                          </div>
                        </div>

                        {isAdm && (
                          <span className="text-[8.5pt] font-black uppercase text-purple-600 bg-purple-500/15 px-2 py-0.5 rounded shrink-0">
                            Acesso Total
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Admin Checkbox Flag */}
              <div className="p-3 rounded-3 bg-brand-50 border border-border/80 flex items-start gap-2.5">
                <input
                  type="checkbox"
                  id="edit-is-admin"
                  checked={editIsAdmin}
                  onChange={(e) => setEditIsAdmin(e.target.checked)}
                  className="mt-0.5"
                />
                <label htmlFor="edit-is-admin" className="text-[9pt] font-semibold text-fg-primary cursor-pointer select-none">
                  Privilégio de Administrador Geral (<code>is_admin = true</code>)
                  <span className="block font-normal text-fg-muted text-[8.5pt] mt-0.5">
                    Permite bypass de todas as rotas e autorização para gerenciar outros usuários e configurações.
                  </span>
                </label>
              </div>

              {/* Notificação de nova OS no WhatsApp */}
              <div className="p-3 rounded-3 bg-brand-50 border border-border/80 space-y-3">
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    id="edit-recebe-whatsapp-os"
                    checked={editRecebeWhatsappOs}
                    onChange={(e) => setEditRecebeWhatsappOs(e.target.checked)}
                    className="mt-0.5"
                  />
                  <label htmlFor="edit-recebe-whatsapp-os" className="text-[9pt] font-semibold text-fg-primary cursor-pointer select-none">
                    Receber Aviso de Nova OS no WhatsApp (<code>recebe_whatsapp_os = true</code>)
                    <span className="block font-normal text-fg-muted text-[8.5pt] mt-0.5">
                      Envia uma mensagem no WhatsApp deste usuário sempre que uma nova Ordem de Serviço for aberta no sistema.
                    </span>
                  </label>
                </div>

                <div>
                  <label htmlFor="edit-whatsapp" className="block text-[9pt] font-bold text-fg-primary mb-1">
                    WhatsApp para Avisos:
                  </label>
                  <input
                    id="edit-whatsapp"
                    type="tel"
                    inputMode="numeric"
                    placeholder="(00) 00000-0000"
                    value={editWhatsapp}
                    onChange={(e) => setEditWhatsapp(maskPhone(e.target.value))}
                    className="h-8.5 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:border-accent-9"
                  />
                  {editRecebeWhatsappOs && !editWhatsapp.trim() && (
                    <span className="mt-1.5 flex items-start gap-1.5 text-[8.5pt] font-semibold text-amber-600 dark:text-amber-400">
                      <AlertCircle size={12} className="mt-px shrink-0" />
                      Sem um número informado, o aviso não será enviado para este usuário.
                    </span>
                  )}
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-3 border-t border-border flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="rounded-3 border border-border px-4 py-1.5 text-xs font-semibold text-fg-secondary hover:bg-brand-100 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit || !editName.trim() || !editEmail.trim()}
                  className="rounded-3 bg-purple-600 hover:bg-purple-700 px-4 py-1.5 text-xs font-bold text-white shadow-1 transition-colors disabled:opacity-50"
                >
                  {isSavingEdit ? 'Salvando...' : 'Confirmar Alterações'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Cadastrar Novo Usuário */}
      {isNewUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-5 border border-border bg-surface shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-4 border-b border-border bg-surface-subtle">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-2 bg-brand-200 text-fg-primary">
                  <Users size={16} />
                </div>
                <h4 className="text-xs font-bold text-fg-primary">Cadastrar Novo Usuário</h4>
              </div>
              <button
                type="button"
                onClick={() => setIsNewUserModalOpen(false)}
                className="p-1 rounded text-fg-muted hover:text-fg-primary"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="p-4 space-y-3.5 text-xs">
              <div>
                <label className="block text-[9pt] font-bold text-fg-primary mb-1">
                  Nome Completo: *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: João da Silva"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="h-8.5 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:border-accent-9"
                />
              </div>

              <div>
                <label className="block text-[9pt] font-bold text-fg-primary mb-1">
                  E-mail de Acesso: *
                </label>
                <input
                  type="email"
                  required
                  placeholder="Ex: joao.silva@nardopuro.com.br"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="h-8.5 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:border-accent-9 lowercase"
                />
              </div>

              <div>
                <label className="block text-[9pt] font-bold text-fg-primary mb-1">
                  Senha Provisória (Mín. 6 caracteres): *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  className="h-8.5 w-full rounded-3 border border-border bg-surface px-3 text-xs text-fg-primary focus:border-accent-9"
                />
              </div>

              <div>
                <label className="block text-[9pt] font-bold text-fg-primary mb-1">
                  Perfil de Acesso Inicial: *
                </label>
                <select
                  value={newUserPerfilId}
                  onChange={(e) => {
                    setNewUserPerfilId(e.target.value);
                    const sel = availableProfiles.find((p) => p.id === e.target.value);
                    if (sel && (sel.codigo === 1 || sel.nome.toUpperCase().includes('ADMIN'))) {
                      setNewUserIsAdmin(true);
                    }
                  }}
                  className="h-8.5 w-full rounded-3 border border-border bg-surface px-2.5 text-xs text-fg-primary focus:border-accent-9 uppercase font-bold"
                >
                  {availableProfiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 p-2.5 rounded-3 bg-brand-50 border border-border/80">
                <input
                  type="checkbox"
                  id="new-user-is-admin"
                  checked={newUserIsAdmin}
                  onChange={(e) => setNewUserIsAdmin(e.target.checked)}
                />
                <label htmlFor="new-user-is-admin" className="text-[9pt] font-semibold text-fg-primary cursor-pointer select-none">
                  Privilégio de Administrador (<code>is_admin = true</code>)
                </label>
              </div>

              <div className="pt-2 border-t border-border flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewUserModalOpen(false)}
                  className="rounded-3 border border-border px-3.5 py-1.5 text-xs font-semibold text-fg-secondary hover:bg-brand-100 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isCreatingUser || !newUserName.trim() || !newUserEmail.trim() || !newUserPassword.trim()}
                  className="rounded-3 bg-accent-9 px-4 py-1.5 text-xs font-bold text-white shadow hover:bg-accent-10 transition-colors disabled:opacity-50"
                >
                  {isCreatingUser ? 'Criando...' : 'Cadastrar Usuário'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Alterar Senha do Usuário */}
      {passwordUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-5 border border-border bg-surface shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-border bg-surface-subtle">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-2.5 bg-[#FBF6EA] dark:bg-[#C7A05D]/15 border border-[#ECD49C] dark:border-[#C7A05D]/30 text-[#A3814C] dark:text-[#EAC881]">
                  <Key size={16} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-fg-primary">
                    Alterar Senha do Usuário
                  </h4>
                  <p className="text-[9pt] text-fg-muted">
                    Definindo nova senha para <strong>{passwordUser.name}</strong> ({passwordUser.email})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClosePasswordModal}
                disabled={isSavingPassword}
                className="p-1.5 rounded-2 text-fg-muted hover:text-fg-primary hover:bg-brand-100 transition-colors cursor-pointer disabled:opacity-50"
                aria-label="Fechar modal"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveUserPassword} autoComplete="off" className="p-4 space-y-4 text-xs">
              {passwordModalError && (
                <div className="flex items-center gap-2 rounded-3 border border-rose-500/20 bg-rose-500/10 p-2.5 text-[9pt] font-semibold text-rose-600 dark:text-rose-400">
                  <AlertCircle size={14} className="shrink-0" />
                  <span>{passwordModalError}</span>
                </div>
              )}

              <div>
                <label htmlFor="user-new-password" className="block text-[9pt] font-bold text-fg-primary mb-1">
                  Nova Senha (Mín. 6 caracteres): *
                </label>
                <div className="relative">
                  <input
                    id="user-new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="off"
                    placeholder="••••••••"
                    value={newPasswordValue}
                    onChange={(e) => {
                      setNewPasswordValue(e.target.value);
                      if (passwordModalError) setPasswordModalError(null);
                    }}
                    className="h-8.5 w-full rounded-3 border border-border bg-surface pl-3 pr-9 text-xs text-fg-primary focus:border-accent-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    tabIndex={-1}
                    aria-label={showNewPassword ? 'Ocultar nova senha' : 'Exibir nova senha'}
                    className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-fg-muted hover:text-fg-primary cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="user-confirm-password" className="block text-[9pt] font-bold text-fg-primary mb-1">
                  Confirmar Nova Senha: *
                </label>
                <div className="relative">
                  <input
                    id="user-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="off"
                    placeholder="••••••••"
                    value={confirmPasswordValue}
                    onChange={(e) => {
                      setConfirmPasswordValue(e.target.value);
                      if (passwordModalError) setPasswordModalError(null);
                    }}
                    className="h-8.5 w-full rounded-3 border border-border bg-surface pl-3 pr-9 text-xs text-fg-primary focus:border-accent-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    tabIndex={-1}
                    aria-label={showConfirmPassword ? 'Ocultar confirmação de senha' : 'Exibir confirmação de senha'}
                    className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-fg-muted hover:text-fg-primary cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                {confirmPasswordValue && newPasswordValue !== confirmPasswordValue && (
                  <p className="mt-1 text-[8.5pt] font-semibold text-rose-600 dark:text-rose-400">
                    As senhas informadas não coincidem.
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={handleClosePasswordModal}
                  disabled={isSavingPassword}
                  className="rounded-3 border border-border px-4 py-1.5 text-xs font-semibold text-fg-secondary hover:bg-brand-100 transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={
                    isSavingPassword ||
                    newPasswordValue.trim().length < 6 ||
                    newPasswordValue !== confirmPasswordValue
                  }
                  className="rounded-3 bg-[#C7A05D] hover:bg-[#A3814C] px-4 py-1.5 text-xs font-bold text-[#17130D] hover:text-white shadow-1 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSavingPassword ? 'Salvando...' : 'Alterar Senha'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

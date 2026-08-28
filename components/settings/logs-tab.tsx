'use client';

import * as React from 'react';
import {
  FileText,
  Search,
  Download,
  Filter,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Shield,
  Activity,
  RefreshCw,
  Eye,
  X,
  Code,
  Layers,
  User,
  Database,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { getAuditLogsAction, type AuditLogRow } from '@/app/actions/audit-logs';
import PremiumRibbon from '@/components/shadcn-space/pagination/pagination-02';

const TABLE_LABELS: Record<string, string> = {
  auth: 'Autenticação',
  users: 'Usuários',
  usuario_perfis: 'Perfis de Usuário',
  perfis_acesso: 'Perfis de Acesso',
  perfil_permissoes: 'Permissões',
  telas_sistema: 'Telas do Sistema',
  modulos_sistema: 'Módulos',
  produtos: 'Produtos / Estoque',
  clientes: 'Clientes / Vendas',
  categorias_produto: 'Categorias',
  contas_receber: 'Financeiro / Receber',
  contas_pagar: 'Financeiro / Pagar',
  fornecedores: 'Fornecedores',
  representantes: 'Representantes',
};

export function LogsTab() {
  const [logs, setLogs] = React.useState<AuditLogRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [searchTerm, setSearchTerm] = React.useState('');
  const [tableFilter, setTableFilter] = React.useState<string>('todos');
  const [actionFilter, setActionFilter] = React.useState<string>('todos');
  const [statusFilter, setStatusFilter] = React.useState<string>('todos');

  const [currentPage, setCurrentPage] = React.useState(1);
  const PAGE_SIZE = 20;

  const [selectedLog, setSelectedLog] = React.useState<AuditLogRow | null>(null);

  const fetchLogs = React.useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setIsRefreshing(true);
    else setIsLoading(true);
    setError(null);

    try {
      const res = await getAuditLogsAction(200);
      if (res.success) {
        setLogs(res.data);
      } else {
        setError(res.error || 'Falha ao carregar os registros de auditoria.');
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Erro inesperado ao consultar a tabela audit_logs.';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // Reset de página ao alterar filtros ou busca
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, tableFilter, actionFilter, statusFilter]);

  // Lista única de tabelas presentes nos logs para o filtro
  const availableTables = React.useMemo(() => {
    const set = new Set(logs.map((l) => l.tabela));
    return Array.from(set).sort();
  }, [logs]);

  // Lista única de ações presentes nos logs para o filtro
  const availableActions = React.useMemo(() => {
    const set = new Set(logs.map((l) => l.acao.toUpperCase()));
    return Array.from(set).sort();
  }, [logs]);

  const filteredLogs = React.useMemo(() => {
    const searchLower = searchTerm.toLowerCase().trim();
    return logs.filter((log) => {
      const matchesSearch =
        !searchLower ||
        log.userName.toLowerCase().includes(searchLower) ||
        log.userEmail.toLowerCase().includes(searchLower) ||
        log.descricao.toLowerCase().includes(searchLower) ||
        log.acao.toLowerCase().includes(searchLower) ||
        log.tabela.toLowerCase().includes(searchLower) ||
        log.ipAddress.includes(searchLower) ||
        (log.registroId && log.registroId.toLowerCase().includes(searchLower));

      const matchesTable = tableFilter === 'todos' || log.tabela === tableFilter;
      const matchesAction = actionFilter === 'todos' || log.acao.toUpperCase() === actionFilter.toUpperCase();
      const matchesStatus = statusFilter === 'todos' || log.status === statusFilter;

      return matchesSearch && matchesTable && matchesAction && matchesStatus;
    });
  }, [logs, searchTerm, tableFilter, actionFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));

  // Ajusta a página atual caso os logs filtrados diminuam
  React.useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedLogs = React.useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredLogs.slice(start, start + PAGE_SIZE);
  }, [filteredLogs, currentPage]);

  const handleExportCSV = () => {
    if (filteredLogs.length === 0) return;

    const headers = ['ID', 'Data_Hora', 'Usuario', 'Email', 'Perfil', 'Tabela', 'Acao', 'Descricao', 'IP', 'Status'];
    const rows = filteredLogs.map((l) => [
      l.id,
      formatDate(l.createdAt),
      `"${l.userName.replace(/"/g, '""')}"`,
      `"${l.userEmail.replace(/"/g, '""')}"`,
      `"${l.userRole.replace(/"/g, '""')}"`,
      l.tabela,
      l.acao,
      `"${l.descricao.replace(/"/g, '""')}"`,
      l.ipAddress,
      l.status,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(';'), ...rows.map((e) => e.join(';'))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `audit_logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (status: AuditLogRow['status']) => {
    switch (status) {
      case 'Sucesso':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9pt] font-semibold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 size={10} />
            Sucesso
          </span>
        );
      case 'Aviso':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[9pt] font-semibold text-amber-600 dark:text-amber-400">
            <AlertTriangle size={10} />
            Aviso
          </span>
        );
      case 'Falha':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2 py-0.5 text-[9pt] font-semibold text-rose-600 dark:text-rose-400">
            <XCircle size={10} />
            Falha
          </span>
        );
    }
  };

  const getActionBadge = (acao: string) => {
    const upper = acao.toUpperCase();
    let colorClasses = 'text-accent-9 bg-accent-9/10 border-accent-9/20';

    if (upper === 'LOGIN') {
      colorClasses = 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20 dark:text-emerald-400';
    } else if (upper === 'LOGOFF') {
      colorClasses = 'text-slate-600 bg-slate-500/10 border-slate-500/20 dark:text-slate-300';
    } else if (upper === 'INSERT') {
      colorClasses = 'text-cyan-600 bg-cyan-500/10 border-cyan-500/20 dark:text-cyan-400';
    } else if (upper === 'UPDATE') {
      colorClasses = 'text-amber-600 bg-amber-500/10 border-amber-500/20 dark:text-amber-400';
    } else if (upper === 'DELETE') {
      colorClasses = 'text-rose-600 bg-rose-500/10 border-rose-500/20 dark:text-rose-400';
    }

    return (
      <span className={cn('font-mono text-[9pt] font-bold px-2 py-0.5 rounded border uppercase', colorClasses)}>
        {acao}
      </span>
    );
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-4 bg-brand-50 border border-border">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-3 bg-brand-200 text-fg-primary">
            <Activity size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-tgph-3 font-bold text-fg-primary">
                Trilha de Auditoria & Logs de Processos
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9pt] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <Database size={10} />
                Supabase audit_logs
              </span>
            </div>
            <p className="text-tgph-1 text-fg-muted mt-0.5">
              Histórico imutável de todas as transações, operações cadastrais e acessos autenticados na base de dados.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => fetchLogs(true)}
            disabled={isLoading || isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-3 border border-border bg-surface px-3 py-1.5 text-[9pt] font-semibold text-fg-secondary hover:bg-brand-100 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw size={12} className={cn(isRefreshing && 'animate-spin text-accent-9')} />
            <span>{isRefreshing ? 'Atualizando...' : 'Atualizar'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filteredLogs.length === 0}
            className="relative group inline-flex items-center gap-1.5 rounded-3 bg-gradient-to-r from-[#0a0f1d] via-[#111827] to-[#0a0f1d] py-1.5 px-3.5 text-[9pt] font-semibold text-white border border-slate-800 shadow-md shadow-slate-950/20 hover:border-sky-500/50 hover:shadow-[0_0_20px_rgba(0,229,255,0.2)] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50"
          >
            <Download size={13} />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* Error Banner if any */}
      {error && (
        <div className="rounded-3 border border-rose-500/30 bg-rose-500/10 p-3 text-[9pt] text-rose-600 dark:text-rose-400 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <XCircle size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchLogs()}
            className="underline font-semibold hover:text-rose-700"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <input
            type="text"
            placeholder="Buscar por usuário, ação, tabela, descrição ou IP..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-8.5 w-full rounded-3 border border-border bg-surface pl-8 pr-3 text-[9pt] text-fg-primary placeholder:text-fg-muted focus:border-accent-9 focus:ring-1 focus:ring-accent-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[9pt]">
          {/* Tabela / Módulo Filter */}
          <select
            value={tableFilter}
            onChange={(e) => setTableFilter(e.target.value)}
            className="h-8.5 rounded-3 border border-border bg-surface px-2.5 text-[9pt] text-fg-primary focus:border-accent-9"
          >
            <option value="todos">Todas as Tabelas ({availableTables.length})</option>
            {availableTables.map((t) => (
              <option key={t} value={t}>
                {TABLE_LABELS[t] || t} ({t})
              </option>
            ))}
          </select>

          {/* Operação / Ação Filter */}
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="h-8.5 rounded-3 border border-border bg-surface px-2.5 text-[9pt] text-fg-primary focus:border-accent-9"
          >
            <option value="todos">Todas as Operações ({availableActions.length})</option>
            {availableActions.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8.5 rounded-3 border border-border bg-surface px-2.5 text-[9pt] text-fg-primary focus:border-accent-9"
          >
            <option value="todos">Todos os Status</option>
            <option value="Sucesso">Sucesso</option>
            <option value="Aviso">Avisos</option>
            <option value="Falha">Falhas</option>
          </select>
        </div>
      </div>

      {/* Logs Table Grid */}
      <div className="overflow-x-auto rounded-4 border border-border bg-surface shadow-sm">
        <table className="w-full text-left text-[9pt]">
          <thead>
            <tr className="border-b border-border/70 bg-surface-subtle text-[9pt] font-bold uppercase tracking-wider text-fg-muted">
              <th className="py-2.5 px-3 text-[9pt] font-bold text-fg-muted">Data &amp; Hora</th>
              <th className="py-2.5 px-3 text-[9pt] font-bold text-fg-muted">Usuário / Responsável</th>
              <th className="py-2.5 px-3 text-[9pt] font-bold text-fg-muted">Tabela / Módulo</th>
              <th className="py-2.5 px-3 text-[9pt] font-bold text-fg-muted">Operação</th>
              <th className="py-2.5 px-3 text-[9pt] font-bold text-fg-muted">Descrição do Processo</th>
              <th className="py-2.5 px-3 text-[9pt] font-bold text-fg-muted">Origem / IP</th>
              <th className="py-2.5 px-3 text-[9pt] font-bold text-fg-muted text-center">Status</th>
              <th className="py-2.5 px-3 text-[9pt] font-bold text-fg-muted text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40 text-[9pt]">
            {isLoading ? (
              // Loading Skeleton Rows
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-3 px-3">
                    <div className="h-3.5 w-28 bg-brand-200/60 rounded" />
                  </td>
                  <td className="py-3 px-3">
                    <div className="h-3.5 w-32 bg-brand-200/60 rounded mb-1" />
                    <div className="h-2.5 w-20 bg-brand-200/40 rounded" />
                  </td>
                  <td className="py-3 px-3">
                    <div className="h-3.5 w-24 bg-brand-200/60 rounded" />
                  </td>
                  <td className="py-3 px-3">
                    <div className="h-3.5 w-16 bg-brand-200/60 rounded" />
                  </td>
                  <td className="py-3 px-3">
                    <div className="h-3.5 w-64 bg-brand-200/60 rounded" />
                  </td>
                  <td className="py-3 px-3">
                    <div className="h-3.5 w-20 bg-brand-200/60 rounded" />
                  </td>
                  <td className="py-3 px-3 text-center">
                    <div className="h-4 w-14 bg-brand-200/60 rounded-full mx-auto" />
                  </td>
                  <td className="py-3 px-3 text-right">
                    <div className="h-4 w-8 bg-brand-200/60 rounded ml-auto" />
                  </td>
                </tr>
              ))
            ) : paginatedLogs.length > 0 ? (
              paginatedLogs.map((log) => (
                <tr
                  key={log.id}
                  onClick={() => setSelectedLog(log)}
                  className="hover:bg-brand-50/80 transition-colors cursor-pointer group text-[9pt]"
                >
                  {/* Timestamp */}
                  <td className="py-2.5 px-3 font-mono text-[9pt] text-fg-muted whitespace-nowrap">
                    {formatDate(log.createdAt)}
                  </td>

                  {/* User */}
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <p className="font-semibold text-fg-primary text-[9pt] leading-tight group-hover:text-accent-9 transition-colors">
                      {log.userName}
                    </p>
                    <p className="text-[9pt] text-fg-muted leading-tight">
                      {log.userRole}
                    </p>
                  </td>

                  {/* Table / Module */}
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <div className="flex flex-col">
                      <span className="font-medium text-fg-secondary text-[9pt]">
                        {TABLE_LABELS[log.tabela] || log.tabela}
                      </span>
                      <span className="font-mono text-[9pt] text-fg-muted opacity-80">
                        {log.tabela}
                      </span>
                    </div>
                  </td>

                  {/* Operation / Action */}
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    {getActionBadge(log.acao)}
                  </td>

                  {/* Description */}
                  <td className="py-2.5 px-3 text-[9pt] text-fg-secondary max-w-md">
                    <p className="truncate font-sans text-[9pt]" title={log.descricao}>
                      {log.descricao}
                    </p>
                    {log.camposAlterados && log.camposAlterados.length > 0 && (
                      <p className="text-[9pt] font-mono text-accent-9 mt-0.5 truncate">
                        Campos: {log.camposAlterados.join(', ')}
                      </p>
                    )}
                  </td>

                  {/* IP */}
                  <td className="py-2.5 px-3 font-mono text-[9pt] text-fg-muted whitespace-nowrap">
                    {log.ipAddress}
                  </td>

                  {/* Status */}
                  <td className="py-2.5 px-3 text-center whitespace-nowrap">
                    {getStatusBadge(log.status)}
                  </td>

                  {/* Details Action Button */}
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedLog(log);
                      }}
                      className="inline-flex items-center gap-1 rounded px-2 py-1 text-[9pt] font-semibold text-fg-secondary hover:text-accent-9 hover:bg-brand-100 transition-colors"
                      title="Inspecionar detalhes JSON"
                    >
                      <Eye size={12} />
                      <span>Ver</span>
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="py-10 text-center text-[9pt] text-fg-muted">
                  Nenhum registro de auditoria encontrado para os filtros selecionados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Ribbon */}
      {totalPages > 1 && (
        <div className="flex justify-end py-2">
          <PremiumRibbon
            activePage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </div>
      )}

      {/* Footer Info */}
      <div className="flex flex-col sm:flex-row items-center justify-between text-[9pt] text-fg-muted pt-2 border-t border-border/50 gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span>
            Exibindo <strong>{paginatedLogs.length}</strong> de <strong>{filteredLogs.length}</strong> eventos filtrados (Total carregado: <strong>{logs.length}</strong>)
          </span>
          <span className="inline-block h-1 w-1 rounded-full bg-border" />
          <span>
            Página <strong>{currentPage}</strong> de <strong>{totalPages}</strong> (20 por página)
          </span>
          <span className="inline-block h-1 w-1 rounded-full bg-border" />
          <span>Fonte de dados: <code>public.audit_logs</code></span>
        </div>
        <div className="flex items-center gap-3">
          <span>Ordenação: <strong>Mais recentes primeiro</strong></span>
        </div>
      </div>

      {/* Detail Modal / JSON Inspector */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-5 border border-border bg-surface shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-border bg-surface-subtle">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-2.5 bg-brand-200 text-fg-primary">
                  <FileText size={16} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-fg-primary flex items-center gap-2">
                    <span>Detalhes do Evento de Auditoria</span>
                    {getActionBadge(selectedLog.acao)}
                  </h4>
                  <p className="text-[9pt] text-fg-muted font-mono">
                    ID: {selectedLog.id}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="rounded-2 p-1.5 text-fg-muted hover:text-fg-primary hover:bg-brand-100 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 space-y-4 overflow-y-auto text-[9pt]">
              {/* Summary Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-2.5 rounded-3 bg-brand-50 border border-border/70">
                  <span className="text-[9pt] font-semibold text-fg-muted block">Tabela</span>
                  <span className="text-[9pt] font-mono font-bold text-fg-primary">{selectedLog.tabela}</span>
                </div>
                <div className="p-2.5 rounded-3 bg-brand-50 border border-border/70">
                  <span className="text-[9pt] font-semibold text-fg-muted block">Data &amp; Hora</span>
                  <span className="text-[9pt] font-mono text-fg-primary">{formatDate(selectedLog.createdAt)}</span>
                </div>
                <div className="p-2.5 rounded-3 bg-brand-50 border border-border/70">
                  <span className="text-[9pt] font-semibold text-fg-muted block">Usuário</span>
                  <span className="text-[9pt] font-semibold text-fg-primary truncate block">{selectedLog.userName}</span>
                </div>
                <div className="p-2.5 rounded-3 bg-brand-50 border border-border/70">
                  <span className="text-[9pt] font-semibold text-fg-muted block">IP Origem</span>
                  <span className="text-[9pt] font-mono text-fg-primary">{selectedLog.ipAddress}</span>
                </div>
              </div>

              {/* Description */}
              <div className="p-3 rounded-3 bg-brand-100/50 border border-border">
                <span className="text-[9pt] font-bold text-fg-secondary block mb-0.5">Descrição Processada:</span>
                <p className="text-[9pt] text-fg-primary font-medium">{selectedLog.descricao}</p>
                {selectedLog.registroId && (
                  <p className="text-[9pt] font-mono text-fg-muted mt-1">
                    ID do Registro: {selectedLog.registroId}
                  </p>
                )}
              </div>

              {/* Altered Fields if any */}
              {selectedLog.camposAlterados && selectedLog.camposAlterados.length > 0 && (
                <div>
                  <span className="text-[9pt] font-bold text-fg-primary block mb-1">Campos Modificados:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedLog.camposAlterados.map((field) => (
                      <span key={field} className="rounded bg-accent-9/15 border border-accent-9/30 px-2 py-0.5 text-[9pt] font-mono font-bold text-accent-9">
                        {field}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* JSON Payloads: Novos vs Antigos */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Dados Novos */}
                <div className="space-y-1">
                  <span className="text-[9pt] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 size={12} />
                    Dados Novos (Snapshot / Payload):
                  </span>
                  <pre className="p-2.5 rounded-3 bg-slate-950 text-slate-200 text-[9pt] font-mono overflow-x-auto max-h-48 border border-slate-800">
                    {selectedLog.dadosNovos ? JSON.stringify(selectedLog.dadosNovos, null, 2) : 'null'}
                  </pre>
                </div>

                {/* Dados Antigos */}
                <div className="space-y-1">
                  <span className="text-[9pt] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                    <Clock size={12} />
                    Dados Anteriores (Pré-alteração):
                  </span>
                  <pre className="p-2.5 rounded-3 bg-slate-950 text-slate-200 text-[9pt] font-mono overflow-x-auto max-h-48 border border-slate-800">
                    {selectedLog.dadosAntigos ? JSON.stringify(selectedLog.dadosAntigos, null, 2) : 'null'}
                  </pre>
                </div>
              </div>

              {/* User Agent */}
              {selectedLog.userAgent && (
                <div className="pt-2 border-t border-border/50 text-[9pt] text-fg-muted">
                  <span className="font-semibold block mb-0.5">User Agent:</span>
                  <p className="font-mono text-[9pt] break-all bg-brand-50 p-1.5 rounded border border-border/50">
                    {selectedLog.userAgent}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-3 border-t border-border bg-surface-subtle flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="rounded-3 border border-border bg-surface px-4 py-1.5 text-[9pt] font-semibold text-fg-primary hover:bg-brand-100 transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

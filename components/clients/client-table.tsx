'use client';

import * as React from 'react';
import {
  Users,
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
  Edit2,
  Ban,
  UserCheck,
  Building2,
  User,
  Plus,
  FileSpreadsheet,
  MapPin,
  Phone,
  Mail,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { Cliente } from '@/db/schema/clientes';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';
import PremiumRibbon from '@/components/shadcn-space/pagination/pagination-02';
import { Button } from '@/components/ui/button';

export interface ClientTableProps {
  clients: Cliente[];
  isLoading: boolean;
  isRefreshing: boolean;
  onRefresh: () => void;
  onNewClient: () => void;
  onEditClient: (client: Cliente) => void;
  onInactivateClient: (client: Cliente) => void;
}

export function ClientTable({
  clients,
  isLoading,
  isRefreshing,
  onRefresh,
  onNewClient,
  onEditClient,
  onInactivateClient,
}: ClientTableProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [tipoFilter, setTipoFilter] = React.useState<string>('todos');
  const [statusFilter, setStatusFilter] = React.useState<string>('todos');
  const [ufFilter, setUfFilter] = React.useState<string>('todos');

  const [currentPage, setCurrentPage] = React.useState(1);
  const PAGE_SIZE = 20;

  // Reset de página ao alterar filtros ou busca
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, tipoFilter, statusFilter, ufFilter]);

  // Lista única de UFs presentes na base
  const availableUfs = React.useMemo(() => {
    const set = new Set<string>();
    clients.forEach((c) => {
      if (c.estado) set.add(c.estado.toUpperCase());
    });
    return Array.from(set).sort();
  }, [clients]);

  // Filtragem dos clientes
  const filteredClients = React.useMemo(() => {
    const searchLower = searchTerm.toLowerCase().trim();
    return clients.filter((c) => {
      const matchesSearch =
        !searchLower ||
        c.nomeRazaoSocial.toLowerCase().includes(searchLower) ||
        (c.nomeFantasia && c.nomeFantasia.toLowerCase().includes(searchLower)) ||
        (c.cpfCnpj && c.cpfCnpj.includes(searchLower)) ||
        (c.cidade && c.cidade.toLowerCase().includes(searchLower)) ||
        (c.email && c.email.toLowerCase().includes(searchLower)) ||
        String(c.codigo).includes(searchLower);

      const matchesTipo = tipoFilter === 'todos' || c.tipoPessoa === tipoFilter;
      const matchesStatus =
        statusFilter === 'todos' ||
        (statusFilter === 'ativos' && c.ativo) ||
        (statusFilter === 'inativos' && !c.ativo);
      const matchesUf = ufFilter === 'todos' || c.estado?.toUpperCase() === ufFilter;

      return matchesSearch && matchesTipo && matchesStatus && matchesUf;
    });
  }, [clients, searchTerm, tipoFilter, statusFilter, ufFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredClients.length / PAGE_SIZE));

  React.useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedClients = React.useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredClients.slice(start, start + PAGE_SIZE);
  }, [filteredClients, currentPage]);

  // Exportar para CSV
  const handleExportCSV = () => {
    if (filteredClients.length === 0) return;

    const headers = [
      'Codigo',
      'Tipo',
      'Razao_Social',
      'Nome_Fantasia',
      'CPF_CNPJ',
      'RG_IE',
      'Cidade',
      'UF',
      'Telefone',
      'Celular',
      'Email',
      'Limite_Credito',
      'Status',
    ];

    const rows = filteredClients.map((c) => [
      c.codigo,
      c.tipoPessoa,
      `"${c.nomeRazaoSocial.replace(/"/g, '""')}"`,
      `"${(c.nomeFantasia || '').replace(/"/g, '""')}"`,
      c.cpfCnpj || '',
      c.rgIe || '',
      `"${(c.cidade || '').replace(/"/g, '""')}"`,
      c.estado || '',
      c.telefone || '',
      c.celular || '',
      c.email || '',
      c.limiteCredito || '0.00',
      c.ativo ? 'Ativo' : 'Inativo',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(';'), ...rows.map((e) => e.join(';'))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `clientes_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {/* Header Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-surface border border-border/80 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
            <Users size={20} />
          </div>
          <div>
            <h3 className="font-sans text-sm font-bold text-fg-primary tracking-tight">
              Cadastro Geral de Clientes
            </h3>
            <p className="text-xs text-fg-muted mt-0.5">
              Gestão cadastral, limites de crédito, contatos e dados fiscais de pessoas físicas e jurídicas.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isLoading || isRefreshing}
          >
            <RefreshCw size={13} className={cn(isRefreshing && 'animate-spin text-[#C7A05D]')} />
            <span>{isRefreshing ? 'Atualizando...' : 'Atualizar'}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            disabled={filteredClients.length === 0}
          >
            <Download size={13} />
            <span>Exportar CSV</span>
          </Button>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onNewClient}
          >
            <Plus size={14} />
            <span>Novo Cliente</span>
          </Button>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <input
            type="text"
            placeholder="Buscar por razão social, CNPJ/CPF, código ou cidade..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-9 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-fg-primary placeholder:text-fg-muted focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 transition-all outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-sm">
          {/* Tipo de Pessoa */}
          <select
            value={tipoFilter}
            onChange={(e) => setTipoFilter(e.target.value)}
            className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
          >
            <option value="todos">Todos os Tipos (PF / PJ)</option>
            <option value="PJ">Pessoa Jurídica (PJ)</option>
            <option value="PF">Pessoa Física (PF)</option>
          </select>

          {/* Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
          >
            <option value="todos">Todos os Status</option>
            <option value="ativos">Apenas Ativos</option>
            <option value="inativos">Apenas Inativos</option>
          </select>

          {/* UF */}
          <select
            value={ufFilter}
            onChange={(e) => setUfFilter(e.target.value)}
            className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
          >
            <option value="todos">Todas as UFs ({availableUfs.length})</option>
            {availableUfs.map((uf) => (
              <option key={uf} value={uf}>
                UF: {uf}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-border/80 bg-surface shadow-xs">
        <table className="w-full text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-border/80 bg-surface-subtle text-xs font-bold uppercase tracking-wider text-fg-secondary">
              <th className="py-2.5 px-3.5 w-16">Cód</th>
              <th className="py-2.5 px-3.5">Cliente / Razão Social</th>
              <th className="py-2.5 px-3.5">Documento (CNPJ / CPF)</th>
              <th className="py-2.5 px-3.5">Contato Principal</th>
              <th className="py-2.5 px-3.5">Cidade / UF</th>
              <th className="py-2.5 px-3.5 text-right">Limite Crédito</th>
              <th className="py-2.5 px-3.5 text-center">Status</th>
              <th className="py-2.5 px-3.5 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40 text-[13.5px]">
            {isLoading ? (
              // Skeleton Loading Rows
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-2.5 px-3.5"><div className="h-3.5 w-10 bg-brand-200/60 rounded" /></td>
                  <td className="py-2.5 px-3.5"><div className="h-3.5 w-48 bg-brand-200/60 rounded mb-1" /><div className="h-2.5 w-24 bg-brand-200/40 rounded" /></td>
                  <td className="py-2.5 px-3.5"><div className="h-3.5 w-32 bg-brand-200/60 rounded" /></td>
                  <td className="py-2.5 px-3.5"><div className="h-3.5 w-28 bg-brand-200/60 rounded mb-1" /><div className="h-2.5 w-36 bg-brand-200/40 rounded" /></td>
                  <td className="py-2.5 px-3.5"><div className="h-3.5 w-24 bg-brand-200/60 rounded" /></td>
                  <td className="py-2.5 px-3.5 text-right"><div className="h-3.5 w-20 bg-brand-200/60 rounded ml-auto" /></td>
                  <td className="py-2.5 px-3.5 text-center"><div className="h-4 w-14 bg-brand-200/60 rounded-full mx-auto" /></td>
                  <td className="py-2.5 px-3.5 text-right"><div className="h-4 w-16 bg-brand-200/60 rounded ml-auto" /></td>
                </tr>
              ))
            ) : paginatedClients.length > 0 ? (
              paginatedClients.map((client) => {
                return (
                  <tr
                    key={client.id}
                    className="hover:bg-brand-50/80 transition-colors group"
                  >
                    {/* Código */}
                    <td className="py-2.5 px-3.5 font-mono font-bold text-fg-secondary whitespace-nowrap">
                      #{client.codigo}
                    </td>

                    {/* Razão Social & Fantasia */}
                    <td className="py-2.5 px-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] shrink-0 border border-[#C7A05D]/20">
                          {client.tipoPessoa === 'PJ' ? (
                            <Building2 size={14} />
                          ) : (
                            <User size={14} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-fg-primary uppercase truncate block text-[13.5px]">
                              {client.nomeRazaoSocial}
                            </span>
                            <span className="rounded bg-brand-100 px-1.5 py-0.5 text-[10.5px] font-bold text-fg-secondary">
                              {client.tipoPessoa}
                            </span>
                          </div>
                          {client.nomeFantasia && (
                            <span className="text-xs text-fg-secondary font-normal uppercase truncate block">
                              {client.nomeFantasia}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Documento */}
                    <td className="py-2.5 px-3.5 font-mono text-fg-secondary whitespace-nowrap text-[13.5px]">
                      {client.cpfCnpj || <span className="text-fg-muted font-sans italic text-xs">Não inf.</span>}
                      {client.rgIe && (
                        <span className="block text-[11px] text-fg-secondary font-mono">
                          IE/RG: {client.rgIe}
                        </span>
                      )}
                    </td>

                    {/* Contato */}
                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      <div className="font-semibold text-fg-primary text-[13.5px]">
                        {client.telefone || client.celular || (
                          <span className="text-fg-muted font-normal text-xs">Sem fone</span>
                        )}
                      </div>
                      {client.email && (
                        <div className="text-xs text-fg-secondary lowercase font-normal truncate max-w-[180px]">
                          {client.email}
                        </div>
                      )}
                    </td>

                    {/* Cidade / UF */}
                    <td className="py-2.5 px-3.5 text-fg-secondary uppercase whitespace-nowrap text-[13.5px]">
                      {client.cidade ? (
                        <span>
                          {client.cidade} {client.estado ? `/ ${client.estado}` : ''}
                        </span>
                      ) : (
                        <span className="italic text-xs text-fg-muted">Não inf.</span>
                      )}
                    </td>

                    {/* Limite de Crédito */}
                    <td className="py-2.5 px-3.5 text-right font-mono font-bold text-fg-primary whitespace-nowrap tabular-nums text-[13.5px]">
                      {formatCurrencyBRL(client.limiteCredito)}
                    </td>

                    {/* Status */}
                    <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                      {client.ativo ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#2E7D5B]/10 px-2.5 py-0.5 text-xs font-bold text-[#2E7D5B] border border-[#2E7D5B]/20">
                          <CheckCircle2 size={11} />
                          Ativo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#B44242]/10 px-2.5 py-0.5 text-xs font-bold text-[#B44242] border border-[#B44242]/20">
                          <Ban size={11} />
                          Inativo
                        </span>
                      )}
                    </td>

                    {/* Botões de Ação */}
                    <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onEditClient(client)}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-fg-secondary hover:text-[#C7A05D] hover:bg-brand-100 transition-colors cursor-pointer"
                          title="Editar Cadastro"
                        >
                          <Edit2 size={13} />
                          <span>Editar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onInactivateClient(client)}
                          className={cn(
                            'inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer',
                            client.ativo
                              ? 'text-[#B44242] hover:bg-[#B44242]/10'
                              : 'text-[#2E7D5B] hover:bg-[#2E7D5B]/10',
                          )}
                          title={client.ativo ? 'Inativar Cliente' : 'Reativar Cliente'}
                        >
                          {client.ativo ? <Ban size={13} /> : <UserCheck size={13} />}
                          <span>{client.ativo ? 'Inativar' : 'Reativar'}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className="py-12 text-center text-xs text-fg-muted">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Users size={32} className="text-fg-muted/40" />
                    <p className="font-semibold text-fg-primary">Nenhum cliente encontrado</p>
                    <p className="text-xs text-fg-muted">
                      Tente ajustar os filtros ou clique em &quot;Novo Cliente&quot; para cadastrar.
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View (< 768px) */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="p-4 rounded-xl border border-border bg-surface animate-pulse space-y-3">
              <div className="h-4 w-32 bg-brand-200/60 rounded" />
              <div className="h-3 w-48 bg-brand-200/40 rounded" />
              <div className="h-3 w-24 bg-brand-200/40 rounded" />
            </div>
          ))
        ) : paginatedClients.length > 0 ? (
          paginatedClients.map((client) => (
            <div
              key={client.id}
              className="p-4 rounded-xl border border-border/80 bg-surface shadow-xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] shrink-0 border border-[#C7A05D]/20">
                    {client.tipoPessoa === 'PJ' ? <Building2 size={14} /> : <User size={14} />}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-xs text-fg-primary uppercase truncate">
                      {client.nomeRazaoSocial}
                    </h4>
                    {client.nomeFantasia && (
                      <p className="text-[11px] text-fg-muted truncate">{client.nomeFantasia}</p>
                    )}
                  </div>
                </div>
                {client.ativo ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#2E7D5B]/10 px-2 py-0.5 text-[10px] font-bold text-[#2E7D5B] border border-[#2E7D5B]/20 shrink-0">
                    <CheckCircle2 size={10} />
                    Ativo
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#B44242]/10 px-2 py-0.5 text-[10px] font-bold text-[#B44242] border border-[#B44242]/20 shrink-0">
                    <Ban size={10} />
                    Inativo
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-border/40">
                <div>
                  <span className="text-fg-muted block">Documento:</span>
                  <span className="font-mono text-fg-secondary">{client.cpfCnpj || 'Não inf.'}</span>
                </div>
                <div>
                  <span className="text-fg-muted block">Cidade / UF:</span>
                  <span className="text-fg-secondary">{client.cidade ? `${client.cidade}/${client.estado}` : 'Não inf.'}</span>
                </div>
                <div>
                  <span className="text-fg-muted block">Contato:</span>
                  <span className="text-fg-secondary">{client.telefone || client.celular || 'Sem fone'}</span>
                </div>
                <div>
                  <span className="text-fg-muted block">Limite Crédito:</span>
                  <span className="font-mono font-bold text-fg-primary tabular-nums">{formatCurrencyBRL(client.limiteCredito)}</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/40">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onEditClient(client)}
                >
                  <Edit2 size={12} />
                  <span>Editar</span>
                </Button>
                <Button
                  type="button"
                  variant={client.ativo ? 'destructive' : 'outline'}
                  size="sm"
                  onClick={() => onInactivateClient(client)}
                >
                  {client.ativo ? <Ban size={12} /> : <UserCheck size={12} />}
                  <span>{client.ativo ? 'Inativar' : 'Reativar'}</span>
                </Button>
              </div>
            </div>
          ))
        ) : (
          <div className="p-8 text-center rounded-xl border border-border bg-surface text-fg-muted text-xs">
            Nenhum cliente encontrado.
          </div>
        )}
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
      <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-fg-muted pt-2 border-t border-border/50 gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span>
            Exibindo <strong>{paginatedClients.length}</strong> de <strong>{filteredClients.length}</strong> clientes filtrados (Total: <strong>{clients.length}</strong>)
          </span>
          <span className="inline-block h-1 w-1 rounded-full bg-border" />
          <span>
            Página <strong>{currentPage}</strong> de <strong>{totalPages}</strong> (20 por página)
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span>Ordenação: <strong>Mais recentes primeiro</strong></span>
        </div>
      </div>
    </div>
  );
}

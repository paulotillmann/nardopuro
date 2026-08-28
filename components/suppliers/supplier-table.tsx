'use client';

import * as React from 'react';
import {
  Truck,
  Search,
  Download,
  CheckCircle2,
  RefreshCw,
  Edit2,
  Ban,
  UserCheck,
  Building2,
  User,
  Plus,
  Database,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { Fornecedor } from '@/db/schema/fornecedores';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';
import PremiumRibbon from '@/components/shadcn-space/pagination/pagination-02';

export interface SupplierTableProps {
  suppliers: Fornecedor[];
  isLoading: boolean;
  isRefreshing: boolean;
  onRefresh: () => void;
  onNewSupplier: () => void;
  onEditSupplier: (supplier: Fornecedor) => void;
  onInactivateSupplier: (supplier: Fornecedor) => void;
}

export function SupplierTable({
  suppliers,
  isLoading,
  isRefreshing,
  onRefresh,
  onNewSupplier,
  onEditSupplier,
  onInactivateSupplier,
}: SupplierTableProps) {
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
    suppliers.forEach((f) => {
      if (f.estado) set.add(f.estado.toUpperCase());
    });
    return Array.from(set).sort();
  }, [suppliers]);

  // Filtragem dos fornecedores
  const filteredSuppliers = React.useMemo(() => {
    const searchLower = searchTerm.toLowerCase().trim();
    return suppliers.filter((f) => {
      const matchesSearch =
        !searchLower ||
        f.nomeRazaoSocial.toLowerCase().includes(searchLower) ||
        (f.nomeFantasia && f.nomeFantasia.toLowerCase().includes(searchLower)) ||
        (f.cpfCnpj && f.cpfCnpj.includes(searchLower)) ||
        (f.cidade && f.cidade.toLowerCase().includes(searchLower)) ||
        (f.email && f.email.toLowerCase().includes(searchLower)) ||
        (f.categoria && f.categoria.toLowerCase().includes(searchLower)) ||
        (f.contatoNome && f.contatoNome.toLowerCase().includes(searchLower)) ||
        String(f.codigo).includes(searchLower);

      const matchesTipo = tipoFilter === 'todos' || f.tipoPessoa === tipoFilter;
      const matchesStatus =
        statusFilter === 'todos' ||
        (statusFilter === 'ativos' && f.ativo) ||
        (statusFilter === 'inativos' && !f.ativo);
      const matchesUf = ufFilter === 'todos' || f.estado?.toUpperCase() === ufFilter;

      return matchesSearch && matchesTipo && matchesStatus && matchesUf;
    });
  }, [suppliers, searchTerm, tipoFilter, statusFilter, ufFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredSuppliers.length / PAGE_SIZE));

  React.useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedSuppliers = React.useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredSuppliers.slice(start, start + PAGE_SIZE);
  }, [filteredSuppliers, currentPage]);

  // Exportar para CSV
  const handleExportCSV = () => {
    if (filteredSuppliers.length === 0) return;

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
      'Contato',
      'Categoria',
      'Limite_Credito',
      'Status',
    ];

    const rows = filteredSuppliers.map((f) => [
      f.codigo,
      f.tipoPessoa,
      `"${f.nomeRazaoSocial.replace(/"/g, '""')}"`,
      `"${(f.nomeFantasia || '').replace(/"/g, '""')}"`,
      f.cpfCnpj || '',
      f.rgIe || '',
      `"${(f.cidade || '').replace(/"/g, '""')}"`,
      f.estado || '',
      f.telefone || '',
      f.celular || '',
      f.email || '',
      `"${(f.contatoNome || '').replace(/"/g, '""')}"`,
      `"${(f.categoria || '').replace(/"/g, '""')}"`,
      f.limiteCredito || '0.00',
      f.ativo ? 'Ativo' : 'Inativo',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(';'), ...rows.map((e) => e.join(';'))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `fornecedores_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {/* Header Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-4 bg-brand-50 border border-border">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-3 bg-brand-200 text-fg-primary">
            <Truck size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-tgph-3 font-bold text-fg-primary">
                Cadastro Geral de Fornecedores
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9pt] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <Database size={10} />
                Supabase fornecedores
              </span>
            </div>
            <p className="text-tgph-1 text-fg-muted mt-0.5">
              Gestão de distribuidores, fabricantes, prestadores de serviço e parceiros comerciais.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading || isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-3 border border-border bg-surface px-3 py-1.5 text-[9pt] font-semibold text-fg-secondary hover:bg-brand-100 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw size={12} className={cn(isRefreshing && 'animate-spin text-accent-9')} />
            <span>{isRefreshing ? 'Atualizando...' : 'Atualizar'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filteredSuppliers.length === 0}
            className="inline-flex items-center gap-1.5 rounded-3 border border-border bg-surface px-3 py-1.5 text-[9pt] font-semibold text-fg-secondary hover:bg-brand-100 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Download size={13} />
            <span>Exportar CSV</span>
          </button>

          <button
            type="button"
            onClick={onNewSupplier}
            className="relative group inline-flex items-center gap-1.5 rounded-3 bg-gradient-to-r from-[#0a0f1d] via-[#111827] to-[#0a0f1d] py-1.5 px-4 text-[9pt] font-semibold text-white border border-slate-800 shadow-md shadow-slate-950/20 hover:border-sky-500/50 hover:shadow-[0_0_20px_rgba(0,229,255,0.2)] active:scale-[0.99] transition-all cursor-pointer"
          >
            <Plus size={14} />
            <span>Novo Fornecedor</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Dropdowns */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <input
            type="text"
            placeholder="Buscar por razão social, CNPJ/CPF, código, cidade ou categoria..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-8.5 w-full rounded-3 border border-border bg-surface pl-8 pr-3 text-[9pt] text-fg-primary placeholder:text-fg-muted focus:border-accent-9 focus:ring-1 focus:ring-accent-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[9pt]">
          {/* Tipo de Pessoa */}
          <select
            value={tipoFilter}
            onChange={(e) => setTipoFilter(e.target.value)}
            className="h-8.5 rounded-3 border border-border bg-surface px-2.5 text-[9pt] text-fg-primary focus:border-accent-9"
          >
            <option value="todos">Todos os Tipos (PF / PJ)</option>
            <option value="PJ">Pessoa Jurídica (PJ)</option>
            <option value="PF">Pessoa Física (PF)</option>
          </select>

          {/* Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8.5 rounded-3 border border-border bg-surface px-2.5 text-[9pt] text-fg-primary focus:border-accent-9"
          >
            <option value="todos">Todos os Status</option>
            <option value="ativos">Apenas Ativos</option>
            <option value="inativos">Apenas Inativos</option>
          </select>

          {/* UF */}
          <select
            value={ufFilter}
            onChange={(e) => setUfFilter(e.target.value)}
            className="h-8.5 rounded-3 border border-border bg-surface px-2.5 text-[9pt] text-fg-primary focus:border-accent-9"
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

      {/* Grid Table */}
      <div className="overflow-x-auto rounded-4 border border-border bg-surface shadow-sm">
        <table className="w-full text-left text-[9pt]">
          <thead>
            <tr className="border-b border-border/70 bg-surface-subtle text-[9pt] font-bold uppercase tracking-wider text-fg-muted">
              <th className="py-2.5 px-3 text-[9pt] font-bold text-fg-muted w-16">Cód</th>
              <th className="py-2.5 px-3 text-[9pt] font-bold text-fg-muted">Fornecedor / Razão Social</th>
              <th className="py-2.5 px-3 text-[9pt] font-bold text-fg-muted">Documento (CNPJ / CPF)</th>
              <th className="py-2.5 px-3 text-[9pt] font-bold text-fg-muted">Contato & Telefone</th>
              <th className="py-2.5 px-3 text-[9pt] font-bold text-fg-muted">Cidade / UF</th>
              <th className="py-2.5 px-3 text-[9pt] font-bold text-fg-muted">Categoria</th>
              <th className="py-2.5 px-3 text-[9pt] font-bold text-fg-muted text-center">Status</th>
              <th className="py-2.5 px-3 text-[9pt] font-bold text-fg-muted text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40 text-[9pt]">
            {isLoading ? (
              // Skeleton Loading Rows
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-3 px-3"><div className="h-3.5 w-10 bg-brand-200/60 rounded" /></td>
                  <td className="py-3 px-3"><div className="h-3.5 w-48 bg-brand-200/60 rounded mb-1" /><div className="h-2.5 w-24 bg-brand-200/40 rounded" /></td>
                  <td className="py-3 px-3"><div className="h-3.5 w-32 bg-brand-200/60 rounded" /></td>
                  <td className="py-3 px-3"><div className="h-3.5 w-28 bg-brand-200/60 rounded mb-1" /><div className="h-2.5 w-36 bg-brand-200/40 rounded" /></td>
                  <td className="py-3 px-3"><div className="h-3.5 w-24 bg-brand-200/60 rounded" /></td>
                  <td className="py-3 px-3"><div className="h-3.5 w-28 bg-brand-200/60 rounded" /></td>
                  <td className="py-3 px-3 text-center"><div className="h-4 w-14 bg-brand-200/60 rounded-full mx-auto" /></td>
                  <td className="py-3 px-3 text-right"><div className="h-4 w-16 bg-brand-200/60 rounded ml-auto" /></td>
                </tr>
              ))
            ) : paginatedSuppliers.length > 0 ? (
              paginatedSuppliers.map((supplier) => {
                return (
                  <tr
                    key={supplier.id}
                    className="hover:bg-brand-50/80 transition-colors group text-[9pt]"
                  >
                    {/* Código */}
                    <td className="py-2.5 px-3 font-mono font-bold text-[9pt] text-fg-muted whitespace-nowrap">
                      #{supplier.codigo}
                    </td>

                    {/* Razão Social & Fantasia */}
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 items-center justify-center rounded-2 bg-brand-200 text-fg-secondary shrink-0">
                          {supplier.tipoPessoa === 'PJ' ? (
                            <Building2 size={14} />
                          ) : (
                            <User size={14} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-fg-primary text-[9pt] uppercase truncate block">
                              {supplier.nomeRazaoSocial}
                            </span>
                            <span className="rounded bg-brand-100 px-1 py-0.2 text-[8pt] font-black text-fg-muted">
                              {supplier.tipoPessoa}
                            </span>
                          </div>
                          {supplier.nomeFantasia && (
                            <span className="text-[8.5pt] text-fg-muted font-normal uppercase truncate block">
                              {supplier.nomeFantasia}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Documento */}
                    <td className="py-2.5 px-3 font-mono text-[9pt] text-fg-secondary whitespace-nowrap">
                      {supplier.cpfCnpj || <span className="text-fg-muted font-sans italic text-[8.5pt]">Não inf.</span>}
                      {supplier.rgIe && (
                        <span className="block text-[8pt] text-fg-muted font-mono">
                          IE/RG: {supplier.rgIe}
                        </span>
                      )}
                    </td>

                    {/* Contato */}
                    <td className="py-2.5 px-3 text-[9pt] whitespace-nowrap">
                      <div className="font-semibold text-fg-primary">
                        {supplier.contatoNome || supplier.telefone || supplier.celular || (
                          <span className="text-fg-muted font-normal text-[8.5pt]">Sem contato</span>
                        )}
                      </div>
                      {(supplier.contatoNome && (supplier.telefone || supplier.celular)) && (
                        <div className="text-[8.5pt] text-fg-muted font-mono">
                          {supplier.telefone || supplier.celular}
                        </div>
                      )}
                      {supplier.email && (
                        <div className="text-[8.5pt] text-fg-muted lowercase font-normal truncate max-w-[180px]">
                          {supplier.email}
                        </div>
                      )}
                    </td>

                    {/* Cidade / UF */}
                    <td className="py-2.5 px-3 text-fg-muted text-[9pt] uppercase whitespace-nowrap">
                      {supplier.cidade ? (
                        <span>
                          {supplier.cidade} {supplier.estado ? `/ ${supplier.estado}` : ''}
                        </span>
                      ) : (
                        <span className="italic text-[8.5pt]">Não inf.</span>
                      )}
                    </td>

                    {/* Categoria */}
                    <td className="py-2.5 px-3 text-[9pt] text-fg-secondary whitespace-nowrap">
                      {supplier.categoria ? (
                        <span className="inline-flex items-center rounded-full bg-brand-100 px-2 py-0.5 text-[8.5pt] font-semibold text-fg-secondary">
                          {supplier.categoria}
                        </span>
                      ) : (
                        <span className="text-fg-muted italic text-[8.5pt]">—</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      {supplier.ativo ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[8.5pt] font-bold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 size={10} />
                          Ativo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2 py-0.5 text-[8.5pt] font-bold text-rose-600 dark:text-rose-400">
                          <Ban size={10} />
                          Inativo
                        </span>
                      )}
                    </td>

                    {/* Botões de Ação */}
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onEditSupplier(supplier)}
                          className="inline-flex items-center gap-1 rounded px-2 py-1 text-[8.5pt] font-semibold text-fg-secondary hover:text-accent-9 hover:bg-brand-100 transition-colors cursor-pointer"
                          title="Editar Cadastro"
                        >
                          <Edit2 size={12} />
                          <span>Editar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onInactivateSupplier(supplier)}
                          className={cn(
                            'inline-flex items-center gap-1 rounded px-2 py-1 text-[8.5pt] font-semibold transition-colors cursor-pointer',
                            supplier.ativo
                              ? 'text-rose-600 hover:bg-rose-500/10'
                              : 'text-emerald-600 hover:bg-emerald-500/10',
                          )}
                          title={supplier.ativo ? 'Inativar Fornecedor' : 'Reativar Fornecedor'}
                        >
                          {supplier.ativo ? <Ban size={12} /> : <UserCheck size={12} />}
                          <span>{supplier.ativo ? 'Inativar' : 'Reativar'}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className="py-12 text-center text-[9pt] text-fg-muted">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Truck size={32} className="text-fg-muted/40" />
                    <p className="font-semibold text-fg-primary">Nenhum fornecedor encontrado</p>
                    <p className="text-xs text-fg-muted">
                      Tente ajustar os filtros ou clique em &quot;Novo Fornecedor&quot; para cadastrar.
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Ribbon (20 por página) */}
      {totalPages > 1 && (
        <div className="flex justify-end py-2">
          <PremiumRibbon
            activePage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </div>
      )}

      {/* Rodapé com Informações */}
      <div className="flex flex-col sm:flex-row items-center justify-between text-[9pt] text-fg-muted pt-2 border-t border-border/50 gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span>
            Exibindo <strong>{paginatedSuppliers.length}</strong> de <strong>{filteredSuppliers.length}</strong> fornecedores filtrados (Total cadastrado: <strong>{suppliers.length}</strong>)
          </span>
          <span className="inline-block h-1 w-1 rounded-full bg-border" />
          <span>
            Página <strong>{currentPage}</strong> de <strong>{totalPages}</strong> (20 por página)
          </span>
          <span className="inline-block h-1 w-1 rounded-full bg-border" />
          <span>Fonte de dados: <code>public.fornecedores</code></span>
        </div>
        <div className="flex items-center gap-3">
          <span>Ordenação: <strong>Mais recentes primeiro</strong></span>
        </div>
      </div>
    </div>
  );
}

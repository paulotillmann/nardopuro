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
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { Fornecedor } from '@/db/schema/fornecedores';
import { formatCurrencyBRL } from '@/lib/utils/masks-and-validators';
import PremiumRibbon from '@/components/shadcn-space/pagination/pagination-02';
import { Button } from '@/components/ui/button';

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-surface border border-border/80 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
            <Truck size={20} />
          </div>
          <div>
            <h3 className="font-sans text-sm font-bold text-fg-primary tracking-tight">
              Cadastro Geral de Fornecedores
            </h3>
            <p className="text-xs text-fg-muted mt-0.5">
              Gestão de distribuidores, fabricantes, prestadores de serviço e parceiros comerciais.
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
            disabled={filteredSuppliers.length === 0}
          >
            <Download size={13} />
            <span>Exportar CSV</span>
          </Button>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onNewSupplier}
          >
            <Plus size={14} />
            <span>Novo Fornecedor</span>
          </Button>
        </div>
      </div>

      {/* Search & Filter Dropdowns */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <input
            type="text"
            placeholder="Buscar por razão social, CNPJ/CPF, código, cidade ou categoria..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-9 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-fg-primary placeholder:text-fg-muted focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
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

      {/* Desktop Grid Table */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-border/80 bg-surface shadow-xs">
        <table className="w-full text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-border/80 bg-surface-subtle text-xs font-bold uppercase tracking-wider text-fg-secondary">
              <th className="py-2.5 px-3.5 w-16">Cód</th>
              <th className="py-2.5 px-3.5">Fornecedor / Razão Social</th>
              <th className="py-2.5 px-3.5">Documento (CNPJ / CPF)</th>
              <th className="py-2.5 px-3.5">Contato &amp; Categoria</th>
              <th className="py-2.5 px-3.5">Cidade / UF</th>
              <th className="py-2.5 px-3.5 text-right">Limite Crédito</th>
              <th className="py-2.5 px-3.5 text-center">Status</th>
              <th className="py-2.5 px-3.5 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40 text-[13.5px]">
            {isLoading ? (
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
            ) : paginatedSuppliers.length > 0 ? (
              paginatedSuppliers.map((supplier) => {
                return (
                  <tr
                    key={supplier.id}
                    className="hover:bg-brand-50/80 transition-colors group"
                  >
                    {/* Código */}
                    <td className="py-2.5 px-3.5 font-mono font-bold text-fg-secondary whitespace-nowrap">
                      #{supplier.codigo}
                    </td>

                    {/* Razão Social & Fantasia */}
                    <td className="py-2.5 px-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] shrink-0 border border-[#C7A05D]/20">
                          {supplier.tipoPessoa === 'PJ' ? (
                            <Building2 size={14} />
                          ) : (
                            <User size={14} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-fg-primary uppercase truncate block text-[13.5px]">
                              {supplier.nomeRazaoSocial}
                            </span>
                            <span className="rounded bg-brand-100 px-1.5 py-0.2 text-[11px] font-bold text-fg-secondary">
                              {supplier.tipoPessoa}
                            </span>
                          </div>
                          {supplier.nomeFantasia && (
                            <span className="text-xs text-fg-secondary font-normal uppercase truncate block">
                              {supplier.nomeFantasia}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Documento */}
                    <td className="py-2.5 px-3.5 font-mono text-fg-secondary whitespace-nowrap text-[13px]">
                      {supplier.cpfCnpj || <span className="text-fg-muted font-sans italic text-xs">Não inf.</span>}
                      {supplier.rgIe && (
                        <span className="block text-[11px] text-fg-secondary font-mono">
                          IE: {supplier.rgIe}
                        </span>
                      )}
                    </td>

                    {/* Contato & Categoria */}
                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      <div className="font-semibold text-fg-primary text-[13px]">
                        {supplier.telefone || supplier.celular || supplier.contatoNome || (
                          <span className="text-fg-muted font-normal text-xs">Sem fone</span>
                        )}
                      </div>
                      {supplier.categoria && (
                        <span className="inline-flex items-center rounded-full bg-brand-100 px-2 py-0.2 text-[11px] font-semibold text-fg-secondary border border-border/60 mt-0.5">
                          {supplier.categoria}
                        </span>
                      )}
                    </td>

                    {/* Cidade / UF */}
                    <td className="py-2.5 px-3.5 text-fg-secondary uppercase whitespace-nowrap text-[13px]">
                      {supplier.cidade ? (
                        <span>
                          {supplier.cidade} {supplier.estado ? `/ ${supplier.estado}` : ''}
                        </span>
                      ) : (
                        <span className="italic text-xs text-fg-muted">Não inf.</span>
                      )}
                    </td>

                    {/* Limite de Crédito */}
                    <td className="py-2.5 px-3.5 text-right font-mono font-bold text-fg-primary whitespace-nowrap tabular-nums text-[13.5px]">
                      {formatCurrencyBRL(supplier.limiteCredito)}
                    </td>

                    {/* Status */}
                    <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                      {supplier.ativo ? (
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
                    <td className="py-3 px-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onEditSupplier(supplier)}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-fg-secondary hover:text-[#C7A05D] hover:bg-brand-100 transition-colors cursor-pointer"
                          title="Editar Cadastro"
                        >
                          <Edit2 size={12} />
                          <span>Editar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onInactivateSupplier(supplier)}
                          className={cn(
                            'inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer',
                            supplier.ativo
                              ? 'text-[#B44242] hover:bg-[#B44242]/10'
                              : 'text-[#2E7D5B] hover:bg-[#2E7D5B]/10',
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
                <td colSpan={8} className="py-12 text-center text-xs text-fg-muted">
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
        ) : paginatedSuppliers.length > 0 ? (
          paginatedSuppliers.map((supplier) => (
            <div
              key={supplier.id}
              className="p-4 rounded-xl border border-border/80 bg-surface shadow-xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] shrink-0 border border-[#C7A05D]/20">
                    {supplier.tipoPessoa === 'PJ' ? <Building2 size={14} /> : <User size={14} />}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-xs text-fg-primary uppercase truncate">
                      {supplier.nomeRazaoSocial}
                    </h4>
                    {supplier.nomeFantasia && (
                      <p className="text-[11px] text-fg-muted truncate">{supplier.nomeFantasia}</p>
                    )}
                  </div>
                </div>
                {supplier.ativo ? (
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
                  <span className="font-mono text-fg-secondary">{supplier.cpfCnpj || 'Não inf.'}</span>
                </div>
                <div>
                  <span className="text-fg-muted block">Cidade / UF:</span>
                  <span className="text-fg-secondary">{supplier.cidade ? `${supplier.cidade}/${supplier.estado}` : 'Não inf.'}</span>
                </div>
                <div>
                  <span className="text-fg-muted block">Contato:</span>
                  <span className="text-fg-secondary">{supplier.telefone || supplier.celular || 'Sem fone'}</span>
                </div>
                <div>
                  <span className="text-fg-muted block">Categoria:</span>
                  <span className="text-fg-secondary">{supplier.categoria || 'Não inf.'}</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/40">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onEditSupplier(supplier)}
                >
                  <Edit2 size={12} />
                  <span>Editar</span>
                </Button>
                <Button
                  type="button"
                  variant={supplier.ativo ? 'destructive' : 'outline'}
                  size="sm"
                  onClick={() => onInactivateSupplier(supplier)}
                >
                  {supplier.ativo ? <Ban size={12} /> : <UserCheck size={12} />}
                  <span>{supplier.ativo ? 'Inativar' : 'Reativar'}</span>
                </Button>
              </div>
            </div>
          ))
        ) : (
          <div className="p-8 text-center rounded-xl border border-border bg-surface text-fg-muted text-xs">
            Nenhum fornecedor encontrado.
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

      {/* Rodapé com Informações */}
      <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-fg-muted pt-2 border-t border-border/50 gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span>
            Exibindo <strong>{paginatedSuppliers.length}</strong> de <strong>{filteredSuppliers.length}</strong> fornecedores filtrados (Total: <strong>{suppliers.length}</strong>)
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

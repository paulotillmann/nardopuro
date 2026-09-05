'use client';

import { useState, useEffect, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Wrench,
  Building,
  User,
  Phone,
  FileText,
  AlertTriangle,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import {
  createOrdemServicoAction,
  getClientesForOSSelectAction,
  getTecnicosForSelectAction,
} from '@/app/actions/ordens-servico';
import type {
  ClienteOption,
  TecnicoOption,
  TipoServico,
  PrioridadeOS,
} from '@/components/ordens-servico/types';
import { toast } from 'sonner';

const TIPOS_SERVICO: { value: TipoServico; label: string }[] = [
  { value: 'SUPORTE_TECNICO', label: 'Suporte Técnico' },
  { value: 'MANUTENCAO_PREVENTIVA', label: 'Manutenção Preventiva' },
  { value: 'INSTALACAO_REDE', label: 'Instalação de Rede' },
  { value: 'MONTAGEM_UPGRADE', label: 'Montagem / Upgrade' },
  { value: 'DESENVOLVIMENTO', label: 'Desenvolvimento' },
  { value: 'CABEAMENTO', label: 'Cabeamento Estruturado' },
  { value: 'CONSULTORIA', label: 'Consultoria TI' },
  { value: 'ORCAMENTO', label: 'Orçamento Técnico' },
  { value: 'VENDA_EQUIPAMENTO', label: 'Venda de Equipamento' },
  { value: 'LOCACAO', label: 'Locação' },
  { value: 'FINANCEIRO_BOLETO', label: 'Financeiro - Boleto' },
  { value: 'FINANCEIRO_NOTA_FISCAL', label: 'Financeiro - Nota Fiscal' },
  { value: 'FINANCEIRO_PAGAMENTO', label: 'Financeiro - Pagamento' },
];

const PRIORIDADES: { value: PrioridadeOS; label: string }[] = [
  { value: 'BAIXA', label: 'Baixa' },
  { value: 'MEDIA', label: 'Média' },
  { value: 'ALTA', label: 'Alta' },
  { value: 'URGENTE', label: 'Urgente' },
];

export default function MobileNovaOSPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loadingOptions, setLoadingOptions] = useState(true);

  const [clientes, setClientes] = useState<ClienteOption[]>([]);
  const [tecnicos, setTecnicos] = useState<TecnicoOption[]>([]);

  // Form states
  const [titulo, setTitulo] = useState('');
  const [clienteId, setClienteId] = useState('');
  const [tipoServico, setTipoServico] = useState<TipoServico>('SUPORTE_TECNICO');
  const [prioridade, setPrioridade] = useState<PrioridadeOS>('MEDIA');
  const [tecnicoId, setTecnicoId] = useState('');
  const [contatoNome, setContatoNome] = useState('');
  const [contatoTelefone, setContatoTelefone] = useState('');
  const [descricao, setDescricao] = useState('');
  const [observacoesInternas, setObservacoesInternas] = useState('');

  useEffect(() => {
    async function loadSelectOptions() {
      setLoadingOptions(true);
      try {
        const [cliRes, tecRes] = await Promise.all([
          getClientesForOSSelectAction(),
          getTecnicosForSelectAction(),
        ]);

        if (cliRes.success && cliRes.data) setClientes(cliRes.data);
        if (tecRes.success && tecRes.data) setTecnicos(tecRes.data);
      } catch (err) {
        toast.error('Erro ao carregar clientes e técnicos.');
      } finally {
        setLoadingOptions(false);
      }
    }

    loadSelectOptions();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!titulo.trim()) {
      toast.error('Informe o título da Ordem de Serviço.');
      return;
    }

    setLoading(true);

    const selectedCliente = clientes.find((c) => c.id === clienteId);
    const selectedTecnico = tecnicos.find((t) => t.id === tecnicoId);

    try {
      const res = await createOrdemServicoAction({
        titulo: titulo.trim(),
        descricao: descricao.trim() || undefined,
        tipoServico,
        prioridade,
        clienteId: clienteId || undefined,
        clienteNome: selectedCliente?.nomeRazaoSocial || undefined,
        tecnicoId: tecnicoId || undefined,
        tecnicoNome: selectedTecnico?.name || undefined,
        contatoNome: contatoNome.trim() || undefined,
        contatoTelefone: contatoTelefone.trim() || undefined,
        observacoesInternas: observacoesInternas.trim() || undefined,
      });

      if (!res.success) {
        toast.error(res.error || 'Erro ao criar Ordem de Serviço.');
        setLoading(false);
        return;
      }

      toast.success('Ordem de Serviço criada com sucesso!');
      router.push('/mobile/crm');
    } catch (err: any) {
      toast.error(err?.message || 'Erro inesperado.');
      setLoading(false);
    }
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Top Bar with Back Link */}
      <div className="sticky top-0 z-40 bg-white/90 dark:bg-[#050811]/90 backdrop-blur-xl border-b border-slate-200/80 dark:border-sky-500/15 px-4 py-3.5 flex items-center justify-between transition-colors">
        <Link
          href="/mobile/crm"
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar</span>
        </Link>
        <span className="text-sm font-bold text-slate-900 dark:text-white">Nova OS</span>
        <div className="w-12" /> {/* Spacer */}
      </div>

      <div className="px-4 py-4 max-w-md mx-auto w-full space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Box de Informações Principais */}
          <div className="rounded-2xl border border-slate-200/90 dark:border-sky-500/20 bg-white dark:bg-[#0a0f1d] p-4 space-y-3.5 shadow-sm dark:shadow-md">
            <h2 className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
              <Wrench className="h-3.5 w-3.5 text-sky-600 dark:text-[#00e5ff]" />
              Identificação do Chamado
            </h2>

            {/* Título */}
            <div className="space-y-1">
              <label htmlFor="titulo" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Título do Serviço *
              </label>
              <input
                id="titulo"
                type="text"
                required
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex: Formatação de desktop no Financeiro"
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#050811] py-2.5 px-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:border-sky-500 dark:focus:border-[#00e5ff] focus:outline-none"
              />
            </div>

            {/* Tipo de Serviço */}
            <div className="space-y-1">
              <label htmlFor="tipoServico" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Tipo de Serviço
              </label>
              <select
                id="tipoServico"
                value={tipoServico}
                onChange={(e) => setTipoServico(e.target.value as TipoServico)}
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#050811] py-2.5 px-3 text-xs text-slate-900 dark:text-white focus:border-sky-500 dark:focus:border-[#00e5ff] focus:outline-none"
              >
                {TIPOS_SERVICO.map((t) => (
                  <option key={t.value} value={t.value} className="bg-white dark:bg-[#0a0f1d] text-slate-900 dark:text-white">
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Prioridade */}
            <div className="space-y-1">
              <label htmlFor="prioridade" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Prioridade
              </label>
              <select
                id="prioridade"
                value={prioridade}
                onChange={(e) => setPrioridade(e.target.value as PrioridadeOS)}
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#050811] py-2.5 px-3 text-xs text-slate-900 dark:text-white focus:border-sky-500 dark:focus:border-[#00e5ff] focus:outline-none"
              >
                {PRIORIDADES.map((p) => (
                  <option key={p.value} value={p.value} className="bg-white dark:bg-[#0a0f1d] text-slate-900 dark:text-white">
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Box do Cliente e Contato */}
          <div className="rounded-2xl border border-slate-200/90 dark:border-sky-500/20 bg-white dark:bg-[#0a0f1d] p-4 space-y-3.5 shadow-sm dark:shadow-md">
            <h2 className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
              <Building className="h-3.5 w-3.5 text-sky-600 dark:text-[#00e5ff]" />
              Cliente & Contato
            </h2>

            {/* Seleção de Cliente */}
            <div className="space-y-1">
              <label htmlFor="clienteId" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Cliente Vinculado
              </label>
              <select
                id="clienteId"
                value={clienteId}
                onChange={(e) => setClienteId(e.target.value)}
                disabled={loadingOptions}
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#050811] py-2.5 px-3 text-xs text-slate-900 dark:text-white focus:border-sky-500 dark:focus:border-[#00e5ff] focus:outline-none disabled:opacity-50"
              >
                <option value="" className="bg-white dark:bg-[#0a0f1d] text-slate-500 dark:text-zinc-500">
                  {loadingOptions ? 'Carregando clientes...' : 'Selecione um cliente (opcional)'}
                </option>
                {clientes.map((c) => (
                  <option key={c.id} value={c.id} className="bg-white dark:bg-[#0a0f1d] text-slate-900 dark:text-white">
                    {c.codigo ? `[${c.codigo}] ` : ''}
                    {c.nomeRazaoSocial}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label htmlFor="contatoNome" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Nome do Contato
                </label>
                <input
                  id="contatoNome"
                  type="text"
                  value={contatoNome}
                  onChange={(e) => setContatoNome(e.target.value)}
                  placeholder="Ex: Carlos Silva"
                  className="w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#050811] py-2.5 px-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:border-sky-500 dark:focus:border-[#00e5ff] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="contatoTelefone" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Telefone / WhatsApp
                </label>
                <input
                  id="contatoTelefone"
                  type="tel"
                  inputMode="tel"
                  value={contatoTelefone}
                  onChange={(e) => setContatoTelefone(e.target.value)}
                  placeholder="(00) 00000-0000"
                  className="w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#050811] py-2.5 px-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:border-sky-500 dark:focus:border-[#00e5ff] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Box de Atribuição & Detalhes */}
          <div className="rounded-2xl border border-slate-200/90 dark:border-sky-500/20 bg-white dark:bg-[#0a0f1d] p-4 space-y-3.5 shadow-sm dark:shadow-md">
            <h2 className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-sky-600 dark:text-[#00e5ff]" />
              Técnico & Descrição
            </h2>

            {/* Técnico */}
            <div className="space-y-1">
              <label htmlFor="tecnicoId" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Técnico Responsável
              </label>
              <select
                id="tecnicoId"
                value={tecnicoId}
                onChange={(e) => setTecnicoId(e.target.value)}
                disabled={loadingOptions}
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#050811] py-2.5 px-3 text-xs text-slate-900 dark:text-white focus:border-sky-500 dark:focus:border-[#00e5ff] focus:outline-none disabled:opacity-50"
              >
                <option value="" className="bg-white dark:bg-[#0a0f1d] text-slate-500 dark:text-zinc-500">
                  {loadingOptions ? 'Carregando técnicos...' : 'Selecione o técnico (opcional)'}
                </option>
                {tecnicos.map((t) => (
                  <option key={t.id} value={t.id} className="bg-white dark:bg-[#0a0f1d] text-slate-900 dark:text-white">
                    {t.name || t.email}
                  </option>
                ))}
              </select>
            </div>

            {/* Descrição */}
            <div className="space-y-1">
              <label htmlFor="descricao" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Descrição Detalhada do Problema
              </label>
              <textarea
                id="descricao"
                rows={3}
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Detalhes dos sintomas relatados pelo cliente..."
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-[#050811] p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:border-sky-500 dark:focus:border-[#00e5ff] focus:outline-none"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00e5ff] via-[#38bdf8] to-[#0284c7] font-bold text-black text-sm shadow-[0_0_20px_rgba(0,229,255,0.35)] active:scale-[0.98] disabled:opacity-70 disabled:pointer-events-none cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-black" />
                  <span>Criando Ordem de Serviço...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 stroke-[2.5]" />
                  <span>Salvar e Abrir OS</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

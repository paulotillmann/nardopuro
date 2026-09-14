'use client';

import * as React from 'react';
import {
  User,
  Building2,
  MapPin,
  Phone,
  FileText,
  Save,
  ArrowLeft,
  Search,
  CheckCircle2,
  AlertCircle,
  Truck,
  Package,
  Globe,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { Fornecedor } from '@/db/schema/fornecedores';
import type { FornecedorFormData, TipoPessoa } from './types';
import {
  maskCPF,
  maskCNPJ,
  maskCEP,
  maskPhone,
  maskCurrency,
  formatNumberPtBr,
  isValidCPF,
  isValidCNPJ,
  onlyDigits,
} from '@/lib/utils/masks-and-validators';
import { Button } from '@/components/ui/button';

export interface SupplierFormProps {
  initialData?: Fornecedor | null;
  onSave: (data: FornecedorFormData) => Promise<{ success: boolean; error?: string }>;
  onCancel: () => void;
}

const ESTADOS_BRASIL = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

const CATEGORIAS_FORNECEDOR = [
  'Hardware & Peças',
  'Notebooks & Monitores',
  'Servidores & Redes',
  'Periféricos & Acessórios',
  'Impressoras & Suprimentos',
  'Software & Licenças',
  'Câmeras & Segurança',
  'Cabeamento & Infraestrutura',
  'Serviços de TI',
  'Distribuidor Geral',
  'Outro',
];

const CONDICOES_PAGAMENTO = [
  'À Vista',
  '7 dias',
  '14 dias',
  '21 dias',
  '28 dias',
  '30 dias',
  '30/60 DDL',
  '30/60/90 DDL',
  '30/60/90/120 DDL',
  'Boleto 30 dias',
  'Boleto 30/60 dias',
  'Cartão de Crédito',
  'Depósito Antecipado',
  'Outro',
];

export function SupplierForm({ initialData, onSave, onCancel }: SupplierFormProps) {
  const isEditing = !!initialData?.id;

  // Estados dos Campos — Identificação
  const [tipoPessoa, setTipoPessoa] = React.useState<TipoPessoa>(initialData?.tipoPessoa || 'PJ');
  const [nomeRazaoSocial, setNomeRazaoSocial] = React.useState(initialData?.nomeRazaoSocial || '');
  const [nomeFantasia, setNomeFantasia] = React.useState(initialData?.nomeFantasia || '');
  const [cpfCnpj, setCpfCnpj] = React.useState(initialData?.cpfCnpj || '');
  const [rgIe, setRgIe] = React.useState(initialData?.rgIe || '');
  const [inscricaoMunicipal, setInscricaoMunicipal] = React.useState(initialData?.inscricaoMunicipal || '');

  // Endereço
  const [cep, setCep] = React.useState(initialData?.cep || '');
  const [endereco, setEndereco] = React.useState(initialData?.endereco || '');
  const [numero, setNumero] = React.useState(initialData?.numero || '');
  const [complemento, setComplemento] = React.useState(initialData?.complemento || '');
  const [bairro, setBairro] = React.useState(initialData?.bairro || '');
  const [cidade, setCidade] = React.useState(initialData?.cidade || '');
  const [estado, setEstado] = React.useState(initialData?.estado || 'RS');
  const [ibge, setIbge] = React.useState(initialData?.ibge || '');
  const [isSearchingCep, setIsSearchingCep] = React.useState(false);
  const [cepError, setCepError] = React.useState<string | null>(null);

  // Contato
  const [telefone, setTelefone] = React.useState(initialData?.telefone || '');
  const [celular, setCelular] = React.useState(initialData?.celular || '');
  const [email, setEmail] = React.useState(initialData?.email || '');
  const [site, setSite] = React.useState(initialData?.site || '');
  const [contatoNome, setContatoNome] = React.useState(initialData?.contatoNome || '');
  const [contatoCargo, setContatoCargo] = React.useState(initialData?.contatoCargo || '');

  // Comercial
  const [categoria, setCategoria] = React.useState(initialData?.categoria || '');
  const [condicaoPagamento, setCondicaoPagamento] = React.useState(initialData?.condicaoPagamento || '');
  const [prazoEntregaDias, setPrazoEntregaDias] = React.useState<number | ''>(initialData?.prazoEntregaDias ?? '');
  const [freteTipo, setFreteTipo] = React.useState(initialData?.freteTipo || '');
  const [limiteCredito, setLimiteCredito] = React.useState(
    initialData?.limiteCredito != null && initialData.limiteCredito !== ''
      ? formatNumberPtBr(initialData.limiteCredito, 2)
      : '',
  );
  const [tabelaPreco, setTabelaPreco] = React.useState<number>(initialData?.tabelaPreco ?? 0);
  const [ativo, setAtivo] = React.useState(initialData?.ativo ?? true);

  // Observações
  const [observacoes, setObservacoes] = React.useState(initialData?.observacoes || '');

  // Status de Envio e Erros
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  // Validação em tempo real do documento
  const documentValidation = React.useMemo(() => {
    const raw = onlyDigits(cpfCnpj);
    if (!raw) return { status: 'empty', message: 'Opcional' };

    if (tipoPessoa === 'PF') {
      if (raw.length < 11) {
        return { status: 'incomplete', message: `${raw.length}/11 dígitos` };
      }
      const valid = isValidCPF(raw);
      return valid
        ? { status: 'valid', message: 'CPF Válido' }
        : { status: 'invalid', message: 'CPF inválido' };
    } else {
      if (raw.length < 14) {
        return { status: 'incomplete', message: `${raw.length}/14 dígitos` };
      }
      const valid = isValidCNPJ(raw);
      return valid
        ? { status: 'valid', message: 'CNPJ Válido' }
        : { status: 'invalid', message: 'CNPJ inválido' };
    }
  }, [cpfCnpj, tipoPessoa]);

  // Manipulação de mudança no CPF/CNPJ com máscara dinâmica
  const handleDocumentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (tipoPessoa === 'PF') {
      setCpfCnpj(maskCPF(val));
    } else {
      setCpfCnpj(maskCNPJ(val));
    }
  };

  // Alternância de tipo de pessoa
  const handleTipoPessoaChange = (novoTipo: TipoPessoa) => {
    setTipoPessoa(novoTipo);
    if (cpfCnpj) {
      setCpfCnpj(novoTipo === 'PF' ? maskCPF(cpfCnpj) : maskCNPJ(cpfCnpj));
    }
  };

  // Busca automática de CEP via ViaCEP
  const handleSearchCep = async (cepToSearch?: string) => {
    const targetCep = onlyDigits(cepToSearch || cep);
    if (targetCep.length !== 8) {
      setCepError('Informe um CEP com 8 dígitos para consultar.');
      return;
    }

    setIsSearchingCep(true);
    setCepError(null);

    try {
      const res = await fetch(`https://viacep.com.br/ws/${targetCep}/json/`);
      const data = await res.json();

      if (data.erro) {
        setCepError('CEP não encontrado na base dos Correios.');
      } else {
        if (data.logradouro) setEndereco(data.logradouro.toUpperCase());
        if (data.bairro) setBairro(data.bairro.toUpperCase());
        if (data.localidade) setCidade(data.localidade.toUpperCase());
        if (data.uf && ESTADOS_BRASIL.includes(data.uf.toUpperCase())) {
          setEstado(data.uf.toUpperCase());
        }
        if (data.ibge) setIbge(data.ibge);
      }
    } catch {
      setCepError('Falha ao conectar com o serviço de consulta de CEP.');
    } finally {
      setIsSearchingCep(false);
    }
  };

  const handleCepChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = maskCEP(e.target.value);
    setCep(formatted);
    const raw = onlyDigits(formatted);
    if (raw.length === 8) {
      handleSearchCep(formatted);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!nomeRazaoSocial.trim()) {
      setErrorMessage('Por favor, informe a Razão Social ou Nome Completo do fornecedor.');
      return;
    }

    if (documentValidation.status === 'invalid') {
      setErrorMessage(
        `O ${tipoPessoa === 'PF' ? 'CPF' : 'CNPJ'} informado é inválido. Por favor, verifique os dígitos digitados.`,
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const payload: FornecedorFormData = {
        id: initialData?.id,
        tipoPessoa,
        nomeRazaoSocial: nomeRazaoSocial.trim().toUpperCase(),
        nomeFantasia: nomeFantasia.trim().toUpperCase() || undefined,
        cpfCnpj: cpfCnpj.trim() || undefined,
        rgIe: rgIe.trim().toUpperCase() || undefined,
        inscricaoMunicipal: inscricaoMunicipal.trim() || undefined,
        cep: cep.trim() || undefined,
        endereco: endereco.trim().toUpperCase() || undefined,
        numero: numero.trim() || undefined,
        complemento: complemento.trim().toUpperCase() || undefined,
        bairro: bairro.trim().toUpperCase() || undefined,
        cidade: cidade.trim().toUpperCase() || undefined,
        estado: estado || undefined,
        ibge: ibge.trim() || undefined,
        telefone: telefone.trim() || undefined,
        celular: celular.trim() || undefined,
        email: email.trim().toLowerCase() || undefined,
        site: site.trim().toLowerCase() || undefined,
        contatoNome: contatoNome.trim().toUpperCase() || undefined,
        contatoCargo: contatoCargo.trim().toUpperCase() || undefined,
        categoria: categoria || undefined,
        condicaoPagamento: condicaoPagamento || undefined,
        prazoEntregaDias: prazoEntregaDias === '' ? undefined : Number(prazoEntregaDias),
        freteTipo: freteTipo || undefined,
        limiteCredito: limiteCredito.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.'),
        tabelaPreco,
        observacoes: observacoes.trim() || undefined,
        ativo,
      };

      const res = await onSave(payload);
      if (!res.success) {
        setErrorMessage(res.error || 'Ocorreu um erro ao salvar o fornecedor.');
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao processar formulário.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 animate-in fade-in duration-200">
      {/* Top Banner with Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-surface border border-border/80 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20">
            {tipoPessoa === 'PJ' ? <Building2 size={20} /> : <User size={20} />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-sans text-sm font-bold text-fg-primary">
                {isEditing ? `Editar Fornecedor: ${initialData.nomeRazaoSocial}` : 'Cadastrar Novo Fornecedor'}
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-200 px-2.5 py-0.5 text-[10px] font-bold text-fg-secondary uppercase">
                {tipoPessoa}
              </span>
              {isEditing && (
                <span className="font-mono text-[11px] text-fg-muted font-bold">
                  #COD {initialData.codigo}
                </span>
              )}
            </div>
            <p className="text-xs text-fg-muted mt-0.5">
              Preencha os dados cadastrais, endereço, contatos e condições comerciais do fornecedor
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            <ArrowLeft size={14} />
            <span>Cancelar / Voltar</span>
          </Button>

          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={isSubmitting}
          >
            <Save size={14} />
            <span>{isSubmitting ? 'Gravando...' : isEditing ? 'Atualizar Fornecedor' : 'Salvar Fornecedor'}</span>
          </Button>
        </div>
      </div>

      {/* Error Alert if any */}
      {errorMessage && (
        <div className="rounded-lg border border-[#B44242]/30 bg-[#B44242]/10 p-3.5 text-xs text-[#B44242] flex items-start gap-2.5 animate-in slide-in-from-top-2">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-bold">Atenção ao salvar:</span>
            <p>{errorMessage}</p>
          </div>
        </div>
      )}

      {/* 1. SEÇÃO: Identificação e Dados Gerais */}
      <div className="rounded-xl border border-border/80 bg-surface p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2 text-fg-primary font-bold text-xs">
            <Building2 size={16} className="text-[#C7A05D]" />
            <span>1. Identificação &amp; Dados Principais</span>
          </div>

          {/* Segmented Switch: PF / PJ */}
          <div className="flex items-center gap-1 bg-brand-100/80 p-1 rounded-lg border border-border/60">
            <button
              type="button"
              onClick={() => handleTipoPessoaChange('PJ')}
              className={cn(
                'px-3 py-1 rounded-md text-xs font-bold uppercase transition-all cursor-pointer',
                tipoPessoa === 'PJ'
                  ? 'bg-surface text-fg-primary shadow-xs border border-[#C7A05D]/40 text-[#C7A05D]'
                  : 'text-fg-muted hover:text-fg-primary',
              )}
            >
              Pessoa Jurídica (PJ)
            </button>
            <button
              type="button"
              onClick={() => handleTipoPessoaChange('PF')}
              className={cn(
                'px-3 py-1 rounded-md text-xs font-bold uppercase transition-all cursor-pointer',
                tipoPessoa === 'PF'
                  ? 'bg-surface text-fg-primary shadow-xs border border-[#C7A05D]/40 text-[#C7A05D]'
                  : 'text-fg-muted hover:text-fg-primary',
              )}
            >
              Pessoa Física (PF)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
          {/* Razão Social */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-fg-primary mb-1">
              {tipoPessoa === 'PJ' ? 'Razão Social / Nome Empresarial: *' : 'Nome Completo: *'}
            </label>
            <input
              type="text"
              required
              placeholder={tipoPessoa === 'PJ' ? 'Ex: ALDO COMPONENTES ELETRÔNICOS S/A' : 'Ex: JOÃO CARLOS DA SILVA'}
              value={nomeRazaoSocial}
              onChange={(e) => setNomeRazaoSocial(e.target.value.toUpperCase())}
              className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary uppercase placeholder:normal-case focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
            />
          </div>

          {/* Nome Fantasia */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-fg-primary mb-1">
              {tipoPessoa === 'PJ' ? 'Nome Fantasia / Nome Comercial:' : 'Apelido / Como prefere ser chamado:'}
            </label>
            <input
              type="text"
              placeholder={tipoPessoa === 'PJ' ? 'Ex: ALDO DISTRIBUIDORA' : 'Ex: JOÃO'}
              value={nomeFantasia}
              onChange={(e) => setNomeFantasia(e.target.value.toUpperCase())}
              className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary uppercase placeholder:normal-case focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
            />
          </div>

          {/* CPF ou CNPJ com Máscara e Validação */}
          <div className="sm:col-span-1">
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-fg-primary">
                {tipoPessoa === 'PJ' ? 'CNPJ:' : 'CPF:'}
              </label>
              <span
                className={cn(
                  'text-[10px] font-semibold px-2 py-0.2 rounded-full inline-flex items-center gap-1',
                  documentValidation.status === 'valid' && 'bg-[#2E7D5B]/10 text-[#2E7D5B]',
                  documentValidation.status === 'invalid' && 'bg-[#B44242]/10 text-[#B44242]',
                  documentValidation.status === 'incomplete' && 'bg-[#A86F18]/10 text-[#A86F18]',
                  documentValidation.status === 'empty' && 'text-fg-muted font-normal',
                )}
              >
                {documentValidation.status === 'valid' && <CheckCircle2 size={10} />}
                {documentValidation.status === 'invalid' && <AlertCircle size={10} />}
                {documentValidation.message}
              </span>
            </div>
            <input
              type="text"
              placeholder={tipoPessoa === 'PJ' ? '00.000.000/0000-00' : '000.000.000-00'}
              value={cpfCnpj}
              onChange={handleDocumentChange}
              className={cn(
                'h-9 w-full rounded-lg border bg-surface px-3 font-mono text-xs text-fg-primary outline-none transition-all',
                documentValidation.status === 'valid' && 'border-[#2E7D5B]/50 focus:border-[#2E7D5B] focus:ring-1 focus:ring-[#2E7D5B]/20',
                documentValidation.status === 'invalid' && 'border-[#B44242]/50 focus:border-[#B44242] focus:ring-1 focus:ring-[#B44242]/20',
                documentValidation.status !== 'valid' && documentValidation.status !== 'invalid' && 'border-border focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20',
              )}
            />
          </div>

          {/* RG ou Inscrição Estadual */}
          <div className="sm:col-span-1">
            <label className="block text-xs font-semibold text-fg-primary mb-1">
              {tipoPessoa === 'PJ' ? 'Inscrição Estadual (IE):' : 'RG:'}
            </label>
            <input
              type="text"
              placeholder={tipoPessoa === 'PJ' ? 'Ex: 096/3349021 ou ISENTO' : 'Ex: 1098443219'}
              value={rgIe}
              onChange={(e) => setRgIe(e.target.value.toUpperCase())}
              className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary uppercase placeholder:normal-case focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
            />
          </div>

          {/* Inscrição Municipal */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-fg-primary mb-1">
              Inscrição Municipal:
            </label>
            <input
              type="text"
              placeholder="Ex: 12345678"
              value={inscricaoMunicipal}
              onChange={(e) => setInscricaoMunicipal(e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
            />
          </div>
        </div>
      </div>

      {/* 2. SEÇÃO: Endereço & Localização */}
      <div className="rounded-xl border border-border/80 bg-surface p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2 text-fg-primary font-bold text-xs">
            <MapPin size={16} className="text-[#C7A05D]" />
            <span>2. Endereço &amp; Localização</span>
          </div>
          <span className="text-[11px] text-fg-muted">
            Digite o CEP para preenchimento automático
          </span>
        </div>

        {cepError && (
          <p className="text-xs text-[#A86F18] bg-[#A86F18]/10 p-2.5 rounded-lg border border-[#A86F18]/20">
            {cepError}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5 text-xs">
          {/* CEP com Busca */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-fg-primary mb-1">
              CEP:
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="00000-000"
                value={cep}
                onChange={handleCepChange}
                className="h-9 w-full rounded-lg border border-border bg-surface pl-3 pr-10 font-mono text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => handleSearchCep()}
                disabled={isSearchingCep}
                className="absolute right-1 top-1/2 -translate-y-1/2 p-1.5 text-fg-muted hover:text-[#C7A05D] rounded transition-colors cursor-pointer"
                title="Consultar CEP nos Correios"
              >
                <Search size={14} className={cn(isSearchingCep && 'animate-spin text-[#C7A05D]')} />
              </button>
            </div>
          </div>

          {/* Endereço / Logradouro */}
          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold text-fg-primary mb-1">
              Logradouro / Endereço:
            </label>
            <input
              type="text"
              placeholder="Ex: AVENIDA IPIRANGA"
              value={endereco}
              onChange={(e) => setEndereco(e.target.value.toUpperCase())}
              className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary uppercase placeholder:normal-case focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
            />
          </div>

          {/* Número */}
          <div className="sm:col-span-1">
            <label className="block text-xs font-semibold text-fg-primary mb-1">
              Número:
            </label>
            <input
              type="text"
              placeholder="Ex: 6681"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
            />
          </div>

          {/* Complemento */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-fg-primary mb-1">
              Complemento:
            </label>
            <input
              type="text"
              placeholder="Ex: SALA 402 / BLOCO B"
              value={complemento}
              onChange={(e) => setComplemento(e.target.value.toUpperCase())}
              className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary uppercase placeholder:normal-case focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
            />
          </div>

          {/* Bairro */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-fg-primary mb-1">
              Bairro:
            </label>
            <input
              type="text"
              placeholder="Ex: PARTENON"
              value={bairro}
              onChange={(e) => setBairro(e.target.value.toUpperCase())}
              className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary uppercase placeholder:normal-case focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
            />
          </div>

          {/* Cidade */}
          <div className="sm:col-span-1">
            <label className="block text-xs font-semibold text-fg-primary mb-1">
              Cidade:
            </label>
            <input
              type="text"
              placeholder="Ex: PORTO ALEGRE"
              value={cidade}
              onChange={(e) => setCidade(e.target.value.toUpperCase())}
              className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary uppercase placeholder:normal-case focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
            />
          </div>

          {/* Estado / UF */}
          <div className="sm:col-span-1">
            <label className="block text-xs font-semibold text-fg-primary mb-1">
              UF:
            </label>
            <select
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all uppercase cursor-pointer"
            >
              {ESTADOS_BRASIL.map((uf) => (
                <option key={uf} value={uf}>
                  {uf}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 3. SEÇÃO: Contato & Comunicação */}
      <div className="rounded-xl border border-border/80 bg-surface p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3 text-fg-primary font-bold text-xs">
          <Phone size={16} className="text-[#C7A05D]" />
          <span>3. Contatos &amp; Comunicação</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
          {/* Telefone Fixo */}
          <div>
            <label className="block text-xs font-semibold text-fg-primary mb-1">
              Telefone Comercial / Fixo:
            </label>
            <input
              type="text"
              placeholder="(00) 0000-0000"
              value={telefone}
              onChange={(e) => setTelefone(maskPhone(e.target.value))}
              className="h-9 w-full rounded-lg border border-border bg-surface px-3 font-mono text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
            />
          </div>

          {/* Celular / WhatsApp */}
          <div>
            <label className="block text-xs font-semibold text-fg-primary mb-1">
              Celular / WhatsApp:
            </label>
            <input
              type="text"
              placeholder="(00) 00000-0000"
              value={celular}
              onChange={(e) => setCelular(maskPhone(e.target.value))}
              className="h-9 w-full rounded-lg border border-border bg-surface px-3 font-mono text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
            />
          </div>

          {/* E-mail Principal */}
          <div>
            <label className="block text-xs font-semibold text-fg-primary mb-1">
              E-mail Principal / Pedidos:
            </label>
            <input
              type="email"
              placeholder="pedidos@fornecedor.com.br"
              value={email}
              onChange={(e) => setEmail(e.target.value.toLowerCase())}
              className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary lowercase focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
            />
          </div>

          {/* Site */}
          <div>
            <label className="block text-xs font-semibold text-fg-primary mb-1">
              <Globe size={12} className="inline mr-1 text-[#C7A05D]" />
              Website:
            </label>
            <input
              type="url"
              placeholder="https://www.fornecedor.com.br"
              value={site}
              onChange={(e) => setSite(e.target.value.toLowerCase())}
              className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary lowercase focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
            />
          </div>

          {/* Contato / Representante */}
          <div>
            <label className="block text-xs font-semibold text-fg-primary mb-1">
              Nome do Contato / Representante:
            </label>
            <input
              type="text"
              placeholder="Ex: ROBERTO FAGUNDES"
              value={contatoNome}
              onChange={(e) => setContatoNome(e.target.value.toUpperCase())}
              className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary uppercase placeholder:normal-case focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
            />
          </div>

          {/* Cargo do Contato */}
          <div>
            <label className="block text-xs font-semibold text-fg-primary mb-1">
              Cargo do Contato:
            </label>
            <input
              type="text"
              placeholder="Ex: GERENTE COMERCIAL"
              value={contatoCargo}
              onChange={(e) => setContatoCargo(e.target.value.toUpperCase())}
              className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary uppercase placeholder:normal-case focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
            />
          </div>
        </div>
      </div>

      {/* 4. SEÇÃO: Comercial & Condições */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Comercial */}
        <div className="rounded-xl border border-border/80 bg-surface p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-border/60 pb-3 text-fg-primary font-bold text-xs">
            <Package size={16} className="text-[#C7A05D]" />
            <span>4. Dados Comerciais</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {/* Categoria / Linha de Produtos */}
            <div>
              <label className="block text-xs font-semibold text-fg-primary mb-1">
                Categoria / Linha de Produtos:
              </label>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
              >
                <option value="">Selecione...</option>
                {CATEGORIAS_FORNECEDOR.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Condição de Pagamento */}
            <div>
              <label className="block text-xs font-semibold text-fg-primary mb-1">
                Condição de Pagamento:
              </label>
              <select
                value={condicaoPagamento}
                onChange={(e) => setCondicaoPagamento(e.target.value)}
                className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
              >
                <option value="">Selecione...</option>
                {CONDICOES_PAGAMENTO.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Prazo de Entrega */}
            <div>
              <label className="block text-xs font-semibold text-fg-primary mb-1">
                Prazo Médio de Entrega (dias):
              </label>
              <input
                type="number"
                min={0}
                placeholder="Ex: 3"
                value={prazoEntregaDias}
                onChange={(e) => setPrazoEntregaDias(e.target.value === '' ? '' : Number(e.target.value))}
                className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
              />
            </div>

            {/* Tipo de Frete */}
            <div>
              <label className="block text-xs font-semibold text-fg-primary mb-1">
                Tipo de Frete Padrão:
              </label>
              <select
                value={freteTipo}
                onChange={(e) => setFreteTipo(e.target.value)}
                className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
              >
                <option value="">Selecione...</option>
                <option value="CIF">CIF (Fornecedor paga o frete)</option>
                <option value="FOB">FOB (Comprador paga o frete)</option>
                <option value="Misto">Misto / Negociável</option>
              </select>
            </div>
          </div>
        </div>

        {/* Financeiro & Status */}
        <div className="rounded-xl border border-border/80 bg-surface p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-border/60 pb-3 text-fg-primary font-bold text-xs">
            <Truck size={16} className="text-[#C7A05D]" />
            <span>5. Limite Financeiro &amp; Status</span>
          </div>

          <div className="space-y-3.5 text-xs">
            {/* Limite de Crédito */}
            <div>
              <label className="block text-xs font-bold text-fg-primary mb-1">
                Limite de Crédito (R$):
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-xs text-fg-muted">
                  R$
                </span>
                <input
                  type="text"
                  placeholder="0,00"
                  value={limiteCredito}
                  onChange={(e) => setLimiteCredito(maskCurrency(e.target.value))}
                  className="h-9 w-full rounded-lg border border-border bg-surface pl-9 pr-3 font-mono font-bold text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all tabular-nums"
                />
              </div>
              <span className="text-[11px] text-fg-muted mt-1 block">
                Limite de crédito concedido pelo fornecedor para compras a prazo.
              </span>
            </div>

            {/* Tabela de Preço */}
            <div>
              <label className="block text-xs font-semibold text-fg-primary mb-1">
                Tabela de Preço Negociada:
              </label>
              <select
                value={tabelaPreco}
                onChange={(e) => setTabelaPreco(Number(e.target.value))}
                className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-fg-primary focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all cursor-pointer"
              >
                <option value={0}>Sem tabela específica</option>
                <option value={1}>Tabela 01 - Padrão</option>
                <option value={2}>Tabela 02 - Especial / Parceria</option>
                <option value={3}>Tabela 03 - Volume / Atacado</option>
              </select>
            </div>

            {/* Status Ativo / Inativo */}
            <div className="p-3.5 rounded-lg bg-brand-50 border border-border/80 flex items-start gap-2.5">
              <input
                type="checkbox"
                id="check-fornecedor-ativo"
                checked={ativo}
                onChange={(e) => setAtivo(e.target.checked)}
                className="mt-0.5"
              />
              <div>
                <label htmlFor="check-fornecedor-ativo" className="text-xs font-bold text-fg-primary cursor-pointer select-none">
                  Fornecedor Ativo no Sistema
                </label>
                <p className="text-[11px] text-fg-muted mt-0.5">
                  Fornecedores inativos não são exibidos em consultas ou na emissão de novos pedidos de compra.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. SEÇÃO: Observações Cadastrais */}
      <div className="rounded-xl border border-border/80 bg-surface p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3 text-fg-primary font-bold text-xs">
          <FileText size={16} className="text-[#C7A05D]" />
          <span>6. Observações &amp; Informações Adicionais</span>
        </div>

        <div>
          <textarea
            rows={3}
            placeholder="Observações internas, particularidades de entrega, restrições ou notas comerciais..."
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface p-3 text-xs text-fg-primary placeholder:text-fg-muted focus:border-[#C7A05D] focus:ring-1 focus:ring-[#C7A05D]/20 outline-none transition-all"
          />
        </div>
      </div>

      {/* Bottom Actions Bar */}
      <div className="flex items-center justify-end gap-2.5 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancelar / Voltar à Lista
        </Button>

        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting}
        >
          <Save size={14} />
          <span>{isSubmitting ? 'Salvando...' : isEditing ? 'Gravar Alterações' : 'Salvar Fornecedor'}</span>
        </Button>
      </div>
    </form>
  );
}

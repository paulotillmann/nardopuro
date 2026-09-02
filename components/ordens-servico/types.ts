import type { OrdemServico, OSHistorico } from '@/db/schema/ordens-servico';

// ── Enums de Domínio ─────────────────────────────────────────────────────────

export type TipoServico =
  // Suporte Técnico
  | 'SUPORTE_TECNICO'
  | 'MANUTENCAO_PREVENTIVA'
  | 'INSTALACAO_REDE'
  | 'MONTAGEM_UPGRADE'
  | 'DESENVOLVIMENTO'
  | 'CABEAMENTO'
  | 'CONSULTORIA'
  // Vendas
  | 'ORCAMENTO'
  | 'VENDA_EQUIPAMENTO'
  | 'LOCACAO'
  // Financeiro
  | 'FINANCEIRO_BOLETO'
  | 'FINANCEIRO_NOTA_FISCAL'
  | 'FINANCEIRO_PAGAMENTO';

export type StatusOS =
  | 'ABERTO'
  | 'EM_ANDAMENTO'
  | 'AGUARDANDO_CLIENTE'
  | 'CONCLUIDO'
  | 'FECHADO'
  | 'CANCELADO';

export type PrioridadeOS = 'BAIXA' | 'MEDIA' | 'ALTA' | 'URGENTE';

export type ViewMode = 'kanban' | 'grid' | 'create' | 'edit';

// ── Labels ───────────────────────────────────────────────────────────────────

// A ordem aqui é a ordem do select em `os-form.tsx`, que itera sobre este mapa.
export const TIPO_SERVICO_LABELS: Record<TipoServico, string> = {
  SUPORTE_TECNICO: 'Suporte Técnico',
  MANUTENCAO_PREVENTIVA: 'Manutenção Preventiva',
  INSTALACAO_REDE: 'Instalação de Rede',
  MONTAGEM_UPGRADE: 'Montagem / Upgrade',
  DESENVOLVIMENTO: 'Desenvolvimento',
  CABEAMENTO: 'Cabeamento Estruturado',
  CONSULTORIA: 'Consultoria em TI',
  ORCAMENTO: 'Orçamento',
  VENDA_EQUIPAMENTO: 'Venda de Equipamento',
  LOCACAO: 'Locação',
  FINANCEIRO_BOLETO: '2ª Via de Boleto',
  FINANCEIRO_NOTA_FISCAL: 'Nota Fiscal',
  FINANCEIRO_PAGAMENTO: 'Pagamento / Financeiro',
};

export const STATUS_OS_LABELS: Record<StatusOS, string> = {
  ABERTO: 'Aberto',
  EM_ANDAMENTO: 'Em Andamento',
  AGUARDANDO_CLIENTE: 'Aguardando Cliente',
  CONCLUIDO: 'Concluído',
  FECHADO: 'Fechado',
  CANCELADO: 'Cancelado',
};

export const PRIORIDADE_LABELS: Record<PrioridadeOS, string> = {
  BAIXA: 'Baixa',
  MEDIA: 'Média',
  ALTA: 'Alta',
  URGENTE: 'Urgente',
};

// ── Cores e ícones por status (Kanban) ───────────────────────────────────────

export const STATUS_CONFIG: Record<StatusOS, {
  label: string;
  color: string;        // Cor do indicador
  bgColor: string;      // Background da coluna
  borderColor: string;  // Borda da coluna
  badgeBg: string;      // Background do badge
  badgeText: string;    // Texto do badge
}> = {
  ABERTO: {
    label: 'Aberto',
    color: 'text-sky-600 dark:text-sky-400',
    bgColor: 'bg-sky-500/[0.04] dark:bg-sky-950/20',
    borderColor: 'border-sky-500/25 dark:border-sky-500/30',
    badgeBg: 'bg-sky-100 dark:bg-sky-900/60',
    badgeText: 'text-sky-800 dark:text-sky-200',
  },
  EM_ANDAMENTO: {
    label: 'Em Andamento',
    color: 'text-orange-600 dark:text-orange-400',
    bgColor: 'bg-orange-500/[0.04] dark:bg-orange-950/20',
    borderColor: 'border-orange-500/25 dark:border-orange-500/30',
    badgeBg: 'bg-orange-100 dark:bg-orange-900/60',
    badgeText: 'text-orange-800 dark:text-orange-200',
  },
  AGUARDANDO_CLIENTE: {
    label: 'Aguardando Cliente',
    color: 'text-amber-600 dark:text-amber-400',
    bgColor: 'bg-amber-500/[0.04] dark:bg-amber-950/20',
    borderColor: 'border-amber-500/25 dark:border-amber-500/30',
    badgeBg: 'bg-amber-100 dark:bg-amber-900/60',
    badgeText: 'text-amber-800 dark:text-amber-200',
  },
  CONCLUIDO: {
    label: 'Concluído',
    color: 'text-emerald-600 dark:text-emerald-400',
    bgColor: 'bg-emerald-500/[0.04] dark:bg-emerald-950/20',
    borderColor: 'border-emerald-500/25 dark:border-emerald-500/30',
    badgeBg: 'bg-emerald-100 dark:bg-emerald-900/60',
    badgeText: 'text-emerald-800 dark:text-emerald-200',
  },
  FECHADO: {
    label: 'Fechado',
    color: 'text-slate-500 dark:text-slate-400',
    bgColor: 'bg-slate-500/[0.04] dark:bg-slate-900/30',
    borderColor: 'border-slate-500/25 dark:border-slate-700/50',
    badgeBg: 'bg-slate-200 dark:bg-slate-800',
    badgeText: 'text-slate-800 dark:text-slate-200',
  },
  CANCELADO: {
    label: 'Cancelado',
    color: 'text-rose-600 dark:text-rose-400',
    bgColor: 'bg-rose-500/[0.04] dark:bg-rose-950/20',
    borderColor: 'border-rose-500/25 dark:border-rose-500/30',
    badgeBg: 'bg-rose-100 dark:bg-rose-900/60',
    badgeText: 'text-rose-800 dark:text-rose-200',
  },
};

export const PRIORIDADE_CONFIG: Record<PrioridadeOS, {
  label: string;
  color: string;
  dotColor: string;
  badgeBg: string;
  borderColor: string;
  borderLeft: string;
}> = {
  BAIXA: {
    label: 'Baixa',
    color: 'text-emerald-800 dark:text-emerald-300',
    dotColor: 'bg-emerald-500',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-950/70',
    borderColor: 'border-emerald-300 dark:border-emerald-700/80',
    borderLeft: 'border-l-emerald-500',
  },
  MEDIA: {
    label: 'Média',
    color: 'text-sky-800 dark:text-sky-300',
    dotColor: 'bg-sky-500',
    badgeBg: 'bg-sky-50 dark:bg-sky-950/70',
    borderColor: 'border-sky-300 dark:border-sky-700/80',
    borderLeft: 'border-l-sky-500',
  },
  ALTA: {
    label: 'Alta',
    color: 'text-amber-800 dark:text-amber-300',
    dotColor: 'bg-amber-500',
    badgeBg: 'bg-amber-50 dark:bg-amber-950/70',
    borderColor: 'border-amber-300 dark:border-amber-700/80',
    borderLeft: 'border-l-amber-500',
  },
  URGENTE: {
    label: 'Urgente',
    color: 'text-rose-800 dark:text-rose-300',
    dotColor: 'bg-rose-500',
    badgeBg: 'bg-rose-50 dark:bg-rose-950/70',
    borderColor: 'border-rose-300 dark:border-rose-700/80',
    borderLeft: 'border-l-rose-500',
  },
};

// ── Colunas do Kanban (ordem fixa) ───────────────────────────────────────────

export const KANBAN_COLUMNS: StatusOS[] = [
  'ABERTO',
  'EM_ANDAMENTO',
  'AGUARDANDO_CLIENTE',
  'CONCLUIDO',
];

// ── Interfaces de Dados ──────────────────────────────────────────────────────

export interface OSRow extends OrdemServico {
  historicoCount?: number;
}

export interface OSComHistorico extends OrdemServico {
  historico: OSHistorico[];
}

export interface OSKPIs {
  total: number;
  abertas: number;
  emAndamento: number;
  aguardandoCliente: number;
  concluidasHoje: number;
  canceladas: number;
  fechadas: number;
}

export interface OrdensServicoResponse {
  success: boolean;
  data: OSRow[];
  kpis: OSKPIs;
  error?: string;
}

export interface OSFormData {
  titulo: string;
  descricao?: string;
  tipoServico: TipoServico;
  prioridade: PrioridadeOS;
  clienteId?: string;
  clienteNome?: string;
  tecnicoId?: string;
  tecnicoNome?: string;
  contatoNome?: string;
  contatoTelefone?: string;
  observacoesInternas?: string;
}

export interface TecnicoOption {
  id: string;
  name: string;
  email: string;
}

export interface ClienteOption {
  id: string;
  codigo: number | null;
  nomeRazaoSocial: string;
  cpfCnpj: string | null;
}

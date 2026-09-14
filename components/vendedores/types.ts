import type { Vendedor } from '@/db/schema/vendedores';

export interface VendedorKPIs {
  total: number;
  ativos: number;
  inativos: number;
}

export interface VendedoresResponse {
  success: boolean;
  data: Vendedor[];
  kpis: VendedorKPIs;
  error?: string;
}

/** Usuário do sistema disponível para vincular a um vendedor. */
export interface UsuarioOption {
  id: string;
  nome: string;
  email: string;
}

export interface VendedorFormData {
  id?: string;
  nome: string;
  apelido?: string;
  usuarioId?: string;
  cpf?: string;
  telefone?: string;
  email?: string;
  comissaoPercentual?: string; // coluna numeric — trafega como string
  observacoes?: string;
  ativo?: boolean;
}

export type ViewMode = 'list' | 'create' | 'edit';

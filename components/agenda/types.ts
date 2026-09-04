import type { AgendaEvento } from '@/db/schema/agenda';

export type TipoEventoAgenda = 'COMPROMISSO' | 'REUNIAO' | 'ANOTACAO' | 'TAREFA';

export type AgendaEventoRow = AgendaEvento;

export interface AgendaKPIs {
  total: number;
  compromissos: number;
  reunioes: number;
  anotacoes: number;
  tarefas: number;
  tarefasPendentes: number;
}

export interface AgendaResponse {
  success: boolean;
  data: AgendaEventoRow[];
  kpis: AgendaKPIs;
  error?: string;
}

/**
 * Datas trafegam como string `YYYY-MM-DDTHH:mm` (valor nativo de
 * `<input type="datetime-local">`), sem timezone — a action converte.
 */
export interface AgendaEventoFormData {
  id?: string;
  titulo: string;
  detalhes?: string;
  tipo: TipoEventoAgenda;
  local?: string;
  pessoa?: string;
  dataInicio: string;
  dataFim: string;
  concluido?: boolean;
}

/** Presets do filtro rápido acima da grade. */
export type AgendaQuickFilter = 'hoje' | 'amanha' | 'todos';

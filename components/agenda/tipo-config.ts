import { CalendarClock, Users, StickyNote, ListChecks, type LucideIcon } from 'lucide-react';
import type { TipoEventoAgenda } from '@/components/agenda/types';

export interface TipoConfig {
  label: string;
  icon: LucideIcon;
  /** Cor do texto do badge e do ícone. */
  color: string;
  /** Fundo do badge. */
  bgColor: string;
  /** Cor sólida do pontinho no calendário — precisa funcionar nos dois temas. */
  dotColor: string;
}

export const TIPO_CONFIG: Record<TipoEventoAgenda, TipoConfig> = {
  COMPROMISSO: {
    label: 'Compromisso',
    icon: CalendarClock,
    color: 'text-sky-600 dark:text-sky-400',
    bgColor: 'bg-sky-500/10',
    dotColor: 'bg-sky-500',
  },
  REUNIAO: {
    label: 'Reunião',
    icon: Users,
    color: 'text-violet-600 dark:text-violet-400',
    bgColor: 'bg-violet-500/10',
    dotColor: 'bg-violet-500',
  },
  ANOTACAO: {
    label: 'Anotação',
    icon: StickyNote,
    color: 'text-amber-600 dark:text-amber-400',
    bgColor: 'bg-amber-500/10',
    dotColor: 'bg-amber-500',
  },
  TAREFA: {
    label: 'Tarefa',
    icon: ListChecks,
    color: 'text-emerald-600 dark:text-emerald-400',
    bgColor: 'bg-emerald-500/10',
    dotColor: 'bg-emerald-500',
  },
};

export const TIPOS_AGENDA: TipoEventoAgenda[] = [
  'COMPROMISSO',
  'REUNIAO',
  'ANOTACAO',
  'TAREFA',
];

export function getTipoConfig(tipo: string): TipoConfig {
  return TIPO_CONFIG[tipo as TipoEventoAgenda] ?? TIPO_CONFIG.COMPROMISSO;
}

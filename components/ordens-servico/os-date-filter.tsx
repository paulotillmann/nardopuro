'use client';

import * as React from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export type OSDatePreset = 'today' | '7d' | '30d' | 'custom' | 'all';

export const MONTH_NAMES_SHORT = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

interface OSDateFilterProps {
  preset: OSDatePreset;
  year: number;
  month: number | null; // 0-indexed: 0 = Jan, 11 = Dez, null = Todos os períodos / Ano inteiro
  onSelectPreset: (preset: OSDatePreset) => void;
  onSelectMonthYear: (year: number, month: number | null) => void;
}

export function OSDateFilter({
  preset,
  year,
  month,
  onSelectPreset,
  onSelectMonthYear,
}: OSDateFilterProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [viewYear, setViewYear] = React.useState(year);
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Sync viewYear when year prop changes
  React.useEffect(() => {
    setViewYear(year);
  }, [year]);

  // Click outside to close
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const PRESETS: { id: OSDatePreset; label: string }[] = [
    { id: 'today', label: 'Hoje' },
    { id: '7d', label: '7 Dias' },
    { id: '30d', label: 'Últimos 30 dias' },
  ];

  const handleSelectMonth = (mIndex: number) => {
    onSelectMonthYear(viewYear, mIndex);
    setIsOpen(false);
  };

  const handleSelectAll = () => {
    onSelectMonthYear(viewYear, null);
    setIsOpen(false);
  };

  // Label calculation
  const getDaysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  const isAll = month === null;
  const currentMonthIndex = month !== null ? month : new Date().getMonth();
  const daysInSelectedMonth = getDaysInMonth(year, currentMonthIndex);

  const getDropdownLabel = () => {
    if (preset === 'today') {
      const today = new Date();
      const day = today.getDate().toString().padStart(2, '0');
      const mName = MONTH_NAMES_SHORT[today.getMonth()];
      return `${day} ${mName} ${today.getFullYear()}`;
    }

    if (preset === '7d') {
      const today = new Date();
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(today.getDate() - 6);
      const startDay = sevenDaysAgo.getDate().toString().padStart(2, '0');
      const endDay = today.getDate().toString().padStart(2, '0');
      const startMonth = MONTH_NAMES_SHORT[sevenDaysAgo.getMonth()];
      const endMonth = MONTH_NAMES_SHORT[today.getMonth()];
      if (startMonth === endMonth) {
        return `${startDay} - ${endDay} ${endMonth} ${today.getFullYear()}`;
      }
      return `${startDay} ${startMonth} - ${endDay} ${endMonth} ${today.getFullYear()}`;
    }

    if (preset === '30d') {
      const today = new Date();
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(today.getDate() - 29);
      const startDay = thirtyDaysAgo.getDate().toString().padStart(2, '0');
      const endDay = today.getDate().toString().padStart(2, '0');
      const startMonth = MONTH_NAMES_SHORT[thirtyDaysAgo.getMonth()];
      const endMonth = MONTH_NAMES_SHORT[today.getMonth()];
      if (startMonth === endMonth) {
        return `${startDay} - ${endDay} ${endMonth} ${today.getFullYear()}`;
      }
      return `${startDay} ${startMonth} - ${endDay} ${endMonth} ${today.getFullYear()}`;
    }

    if (isAll) {
      return `Ano ${year}`;
    }

    return `01 - ${daysInSelectedMonth.toString().padStart(2, '0')} ${MONTH_NAMES_SHORT[currentMonthIndex]} ${year}`;
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Quick Filter Presets: Hoje, 7 Dias, Últimos 30 dias */}
      <div className="flex items-center rounded-xl bg-brand-100 dark:bg-brand-100/60 p-0.5 border border-border/60 shadow-2xs">
        {PRESETS.map((item) => {
          const isSelected = preset === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectPreset(item.id)}
              className={cn(
                'rounded-lg px-2.5 sm:px-3 py-1 text-xs font-semibold transition-all duration-150 cursor-pointer select-none',
                isSelected
                  ? 'bg-surface text-fg-primary shadow-xs font-bold border border-border/40'
                  : 'text-fg-muted hover:text-fg-primary',
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Month/Year Filter Dropdown */}
      <div className="relative" ref={containerRef}>
        {/* Trigger Button */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            'flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-fg-primary shadow-xs transition-all duration-150 hover:border-fg-muted/40 hover:bg-brand-50/50 focus-visible:ring-2 focus-visible:ring-accent-9/40 cursor-pointer select-none',
            isOpen && 'border-accent-9 ring-2 ring-accent-9/20',
          )}
        >
          <Calendar size={14} className="text-accent-9 shrink-0" />
          <span className="flex items-center gap-1 tabular-nums font-medium">
            {getDropdownLabel()}
          </span>
          <ChevronDown
            size={13}
            className={cn(
              'text-fg-muted transition-transform duration-200 shrink-0',
              isOpen && 'rotate-180 text-accent-9',
            )}
          />
        </button>

        {/* Popover Dropdown */}
        {isOpen && (
          <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-border bg-surface p-3 shadow-xl z-50 animate-in fade-in zoom-in-95 duration-150">
            {/* Year Navigator */}
            <div className="flex items-center justify-between px-1 py-1">
              <button
                type="button"
                onClick={() => setViewYear(viewYear - 1)}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-fg-muted hover:bg-brand-100 hover:text-fg-primary transition-colors cursor-pointer"
                title="Ano anterior"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs font-bold text-fg-primary">
                {viewYear}
              </span>
              <button
                type="button"
                onClick={() => setViewYear(viewYear + 1)}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-fg-muted hover:bg-brand-100 hover:text-fg-primary transition-colors cursor-pointer"
                title="Próximo ano"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="my-2 border-b border-dashed border-border/60" />

            {/* 12 Months Grid */}
            <div className="grid grid-cols-3 gap-1.5 text-center">
              {MONTH_NAMES_SHORT.map((mName, idx) => {
                const isSelected =
                  !isAll && year === viewYear && month === idx && preset === 'custom';
                return (
                  <button
                    key={mName}
                    type="button"
                    onClick={() => handleSelectMonth(idx)}
                    className={cn(
                      'rounded-lg py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer',
                      isSelected
                        ? 'bg-accent-9 text-white font-bold shadow-xs'
                        : 'text-fg-secondary hover:bg-brand-100 hover:text-fg-primary',
                    )}
                  >
                    {mName}
                  </button>
                );
              })}
            </div>

            {/* All Periods Button */}
            <div className="mt-2.5 pt-2 border-t border-dashed border-border/60">
              <button
                type="button"
                onClick={handleSelectAll}
                className={cn(
                  'w-full rounded-lg border border-dashed py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer',
                  isAll && year === viewYear
                    ? 'border-accent-9 bg-accent-9/10 text-accent-9 font-bold shadow-xs'
                    : 'border-border text-fg-muted hover:border-accent-9 hover:text-accent-9 hover:bg-brand-100/60',
                )}
              >
                Todos os Meses de {viewYear}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

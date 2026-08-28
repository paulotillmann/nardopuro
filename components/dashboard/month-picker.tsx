'use client';

import * as React from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { MONTH_NAMES_SHORT } from '@/lib/dashboard-mock-data';
import { cn } from '@/lib/utils/cn';

interface MonthPickerProps {
  year: number;
  month: number | null; // 0 = Jan, 11 = Dez, null = Todos os Períodos
  onSelect: (year: number, month: number | null) => void;
}

export function MonthPicker({ year, month, onSelect }: MonthPickerProps) {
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

  const handleSelectMonth = (mIndex: number) => {
    onSelect(viewYear, mIndex);
    setIsOpen(false);
  };

  const handleSelectAll = () => {
    onSelect(viewYear, null);
    setIsOpen(false);
  };

  // Label calculation
  const getDaysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  const isAll = month === null;
  const daysInSelectedMonth = month !== null ? getDaysInMonth(year, month) : 31;

  return (
    <div className="relative" ref={containerRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-fg-primary shadow-xs transition-all duration-150 hover:border-fg-muted/40 hover:bg-brand-50 focus-visible:ring-2 focus-visible:ring-sky-500/50 cursor-pointer',
          isOpen && 'border-sky-500 ring-2 ring-sky-500/20',
        )}
      >
        <Calendar size={15} className="text-accent-9 shrink-0" />
        <span className="flex items-center gap-1 tabular-nums">
          {isAll ? (
            <span>Ano {year} (Todos)</span>
          ) : (
            <>
              <span className="font-bold text-accent-9">
                01 - {daysInSelectedMonth.toString().padStart(2, '0')}
              </span>
              <span>
                {MONTH_NAMES_SHORT[month]} {year}
              </span>
            </>
          )}
        </span>
        <ChevronDown
          size={14}
          className={cn(
            'text-fg-muted transition-transform duration-200 shrink-0',
            isOpen && 'rotate-180 text-accent-9',
          )}
        />
      </button>

      {/* Popover Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-64 rounded-5 border border-border bg-surface p-3 shadow-3 z-50 animate-in fade-in zoom-in-95 duration-150">
          {/* Year Navigator */}
          <div className="flex items-center justify-between px-1 py-1">
            <button
              type="button"
              onClick={() => setViewYear(viewYear - 1)}
              className="flex h-7 w-7 items-center justify-center rounded-2 text-fg-muted hover:bg-brand-100 hover:text-fg-primary transition-colors"
              title="Ano anterior"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="font-display text-tgph-3 font-bold text-fg-primary">
              {viewYear}
            </span>
            <button
              type="button"
              onClick={() => setViewYear(viewYear + 1)}
              className="flex h-7 w-7 items-center justify-center rounded-2 text-fg-muted hover:bg-brand-100 hover:text-fg-primary transition-colors"
              title="Próximo ano"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="my-2 border-b border-dashed border-border/60" />

          {/* 12 Months Grid (3 columns x 4 rows) */}
          <div className="grid grid-cols-3 gap-1.5 text-center">
            {MONTH_NAMES_SHORT.map((mName, idx) => {
              const isSelected = !isAll && year === viewYear && month === idx;
              return (
                <button
                  key={mName}
                  type="button"
                  onClick={() => handleSelectMonth(idx)}
                  className={cn(
                    'rounded-xl py-2 text-xs font-semibold transition-all duration-150 cursor-pointer',
                    isSelected
                      ? 'bg-gradient-to-r from-[#0a0f1d] via-[#111827] to-[#0a0f1d] text-white border border-slate-800 shadow-md shadow-slate-950/20 shadow-[0_0_12px_rgba(0,229,255,0.3)] font-bold scale-105'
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
                'w-full rounded-3 border border-dashed py-2 text-xs font-semibold transition-all duration-150',
                isAll && year === viewYear
                  ? 'border-accent-9 bg-accent-9/10 text-accent-9 font-bold shadow-xs'
                  : 'border-border text-fg-muted hover:border-accent-9 hover:text-accent-9 hover:bg-brand-100/60',
              )}
            >
              Todos os Períodos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

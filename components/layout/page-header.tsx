'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export type BadgeVariant = 'accent' | 'purple' | 'emerald' | 'amber' | 'info' | 'default';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon | React.ElementType;
  badge?: React.ReactNode;
  badgeIcon?: LucideIcon | React.ElementType;
  badgeVariant?: BadgeVariant;
  breadcrumbs?: BreadcrumbItem[];
  backHref?: string;
  backLabel?: string;
  showBackButton?: boolean;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  icon: Icon,
  badge,
  badgeIcon: BadgeIcon,
  badgeVariant = 'accent',
  breadcrumbs,
  backHref = '/dashboard',
  backLabel = 'Voltar ao Dashboard',
  showBackButton = false,
  actions,
  className,
}: PageHeaderProps) {
  const crumbs =
    breadcrumbs && breadcrumbs.length > 0
      ? breadcrumbs
      : [
          { label: 'Início', href: '/dashboard' },
          { label: title },
        ];

  return (
    <div
      className={cn(
        'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-0',
        className,
      )}
    >
      <div>
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-xs text-fg-muted mb-1.5">
          {crumbs.map((crumb, idx) => {
            const isLast = idx === crumbs.length - 1;
            return (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="text-fg-muted/60">/</span>}
                {crumb.href && !isLast ? (
                  <Link
                    href={crumb.href}
                    className="hover:text-fg-primary transition-colors"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    className={cn(
                      isLast
                        ? 'text-fg-primary font-semibold'
                        : 'text-fg-muted hover:text-fg-primary transition-colors',
                    )}
                  >
                    {crumb.label}
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Title, Icon & Badge */}
        <div className="flex items-center gap-2 sm:gap-3">
          {Icon && (
            <div className="flex h-7 w-7 sm:h-8 sm:w-8 md:h-10 md:w-10 items-center justify-center rounded-3 bg-accent-9/10 text-accent-9 shrink-0">
              <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5" size={20} />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
              <h1 className="font-display text-tgph-3 sm:text-tgph-4 md:text-tgph-4 lg:text-tgph-6 xl:text-tgph-7 2xl:text-tgph-8 font-extrabold tracking-tight text-fg-primary">
                {title}
              </h1>

              {badge && (
                typeof badge === 'string' ? (
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-2 py-0.5 sm:px-2.5 text-[10px] sm:text-xs font-bold',
                      badgeVariant === 'purple' && 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
                      badgeVariant === 'emerald' && 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
                      badgeVariant === 'amber' && 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
                      badgeVariant === 'info' && 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
                      (badgeVariant === 'accent' || badgeVariant === 'default') && 'bg-accent-9/10 text-accent-9',
                    )}
                  >
                    {BadgeIcon && <BadgeIcon size={12} />}
                    {badge}
                  </span>
                ) : (
                  badge
                )
              )}
            </div>

            {subtitle && (
              <p className="text-[11px] sm:text-tgph-1 md:text-tgph-2 text-fg-muted mt-0.5 leading-snug">
                {subtitle}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Right Side Actions & Voltar ao Dashboard Button */}
      <div className="flex items-center gap-2.5 flex-wrap self-start sm:self-auto">
        {actions}

        {showBackButton && (
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 rounded-3 border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-fg-secondary hover:bg-brand-100 hover:text-fg-primary transition-colors self-start sm:self-auto shadow-xs shrink-0"
          >
            <ArrowLeft size={14} />
            <span>{backLabel}</span>
          </Link>
        )}
      </div>
    </div>
  );
}


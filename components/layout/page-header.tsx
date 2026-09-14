'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export type BadgeVariant = 'gold' | 'accent' | 'purple' | 'emerald' | 'amber' | 'info' | 'default';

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
  badgeVariant = 'gold',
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
        <div className="flex items-center gap-2 text-[13px] text-fg-secondary font-medium mb-1.5">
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
                        : 'text-fg-secondary hover:text-fg-primary transition-colors',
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
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          {Icon && (
            <div className="flex h-9.5 w-9.5 sm:h-10.5 sm:w-10.5 items-center justify-center rounded-lg bg-[#C7A05D]/10 text-[#C7A05D] border border-[#C7A05D]/20 shrink-0 shadow-xs">
              <Icon className="h-4.5 w-4.5 sm:h-5 sm:w-5" size={20} />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
              <h1 className="font-sans text-xl sm:text-2xl md:text-[26px] font-bold tracking-tight text-fg-primary leading-tight">
                {title}
              </h1>

              {badge && (
                typeof badge === 'string' ? (
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold border',
                      badgeVariant === 'purple' && 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20',
                      badgeVariant === 'emerald' && 'bg-[#2E7D5B]/10 text-[#2E7D5B] border-[#2E7D5B]/20',
                      badgeVariant === 'amber' && 'bg-[#A86F18]/10 text-[#A86F18] border-[#A86F18]/20',
                      badgeVariant === 'info' && 'bg-[#3E6E8C]/10 text-[#3E6E8C] border-[#3E6E8C]/20',
                      (badgeVariant === 'gold' || badgeVariant === 'accent' || badgeVariant === 'default') &&
                        'bg-[#C7A05D]/10 text-[#C7A05D] border-[#C7A05D]/20',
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
              <p className="text-sm text-fg-secondary mt-0.5 leading-snug font-normal">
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
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-fg-secondary hover:bg-brand-100 hover:text-fg-primary transition-colors self-start sm:self-auto shadow-xs shrink-0"
          >
            <ArrowLeft size={14} />
            <span>{backLabel}</span>
          </Link>
        )}
      </div>
    </div>
  );
}

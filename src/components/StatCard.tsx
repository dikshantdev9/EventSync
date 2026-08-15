import React from 'react';
import { twMerge } from 'tailwind-merge';

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ElementType;
  /** 'feature' is used for the single most important metric on a dashboard. */
  emphasis?: 'feature' | 'default';
  className?: string;
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  emphasis = 'default',
  className
}: StatCardProps) {
  const feature = emphasis === 'feature';
  return (
    <div
      className={twMerge(
        'rounded-2xl border p-5',
        feature ? 'border-brand-600 bg-brand-600 text-white' : 'border-ink-200 bg-white',
        className
      )}>
      
      <div className="flex items-start justify-between gap-3">
        <p
          className={twMerge(
            'text-xs font-bold uppercase tracking-wide',
            feature ? 'text-brand-100' : 'text-ink-500'
          )}>
          
          {label}
        </p>
        {Icon &&
        <Icon
          className={twMerge('h-4 w-4', feature ? 'text-brand-100' : 'text-ink-300')}
          aria-hidden="true" />

        }
      </div>
      <p
        className={twMerge(
          'mt-2 font-extrabold tracking-tight',
          feature ? 'text-4xl' : 'text-2xl text-ink-900'
        )}>
        
        {value}
      </p>
      {hint &&
      <p className={twMerge('mt-1 text-xs', feature ? 'text-brand-100' : 'text-ink-500')}>
          {hint}
        </p>
      }
    </div>);

}
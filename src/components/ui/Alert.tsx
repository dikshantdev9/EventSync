import React from 'react';
import { twMerge } from 'tailwind-merge';
import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  InfoIcon,
  XOctagonIcon } from
'lucide-react';

type Tone = 'info' | 'success' | 'warning' | 'danger';

const TONES: Record<Tone, {wrap: string;icon: React.ElementType;iconColor: string;}> = {
  info: { wrap: 'bg-brand-50 border-brand-200 text-brand-900', icon: InfoIcon, iconColor: 'text-brand-600' },
  success: {
    wrap: 'bg-success-50 border-success-100 text-success-700',
    icon: CheckCircle2Icon,
    iconColor: 'text-success-600'
  },
  warning: {
    wrap: 'bg-warning-50 border-warning-100 text-warning-700',
    icon: AlertTriangleIcon,
    iconColor: 'text-warning-600'
  },
  danger: {
    wrap: 'bg-danger-50 border-danger-100 text-danger-700',
    icon: XOctagonIcon,
    iconColor: 'text-danger-600'
  }
};

interface AlertProps {
  tone?: Tone;
  title: string;
  children?: React.ReactNode;
  className?: string;
}

export function Alert({ tone = 'info', title, children, className }: AlertProps) {
  const { wrap, icon: Icon, iconColor } = TONES[tone];
  return (
    <div
      role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}
      className={twMerge('flex gap-3 rounded-xl border p-4', wrap, className)}>
      
      <Icon className={twMerge('mt-0.5 h-5 w-5 shrink-0', iconColor)} aria-hidden="true" />
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-semibold">{title}</p>
        {children && <div className="text-sm leading-relaxed opacity-90">{children}</div>}
      </div>
    </div>);

}
import React from 'react';
import { twMerge } from 'tailwind-merge';
import { Loader2Icon } from 'lucide-react';

export function Spinner({ className }: {className?: string;}) {
  return (
    <Loader2Icon
      className={twMerge('h-5 w-5 animate-spin text-brand-600', className)}
      aria-hidden="true" />);


}

export function LoadingBlock({ label = 'Loading…' }: {label?: string;}) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-ink-200 bg-white py-16"
      role="status">
      
      <Spinner className="h-6 w-6" />
      <p className="text-sm font-medium text-ink-500">{label}</p>
    </div>);

}

export function Skeleton({ className }: {className?: string;}) {
  return <div className={twMerge('animate-pulse rounded-lg bg-ink-100', className)} />;
}

export function EventCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-ink-200 bg-white">
      <Skeleton className="h-40 rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>);

}
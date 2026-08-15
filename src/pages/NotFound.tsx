import React from 'react';
import { Link } from 'react-router-dom';
import { CompassIcon } from 'lucide-react';
import { EmptyState } from '../components/ui/EmptyState';

export function NotFound() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <EmptyState
        icon={CompassIcon}
        title="This page doesn’t exist"
        description="The link may be out of date. Head back to the event calendar."
        action={
        <Link
          to="/events"
          className="inline-flex h-11 items-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition-colors duration-150 ease-emphasis hover:bg-brand-700">
          
            Browse events
          </Link>
        } />
      
    </main>);

}
import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarIcon, MapPinIcon, UsersIcon } from 'lucide-react';
import type { EventWithRelations } from '../types';
import { CATEGORY_META, STATUS_META } from '../utils/categories';
import { formatEventWindow } from '../utils/format';

interface EventCardProps {
  event: EventWithRelations;
  showStatus?: boolean;
  footer?: React.ReactNode;
}

export function EventCard({ event, showStatus = false, footer }: EventCardProps) {
  const seatsLeft = Math.max(0, event.maxCapacity - event.currentRegistrations);
  const fill = Math.min(100, Math.round(event.currentRegistrations / event.maxCapacity * 100));
  const category = CATEGORY_META[event.category];

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-card transition-shadow duration-200 ease-emphasis hover:shadow-lift">
      <Link to={`/events/${event.id}`} className="block overflow-hidden">
        <div className="relative h-40 bg-ink-100">
          {event.image ?
          <img
            src={event.image}
            alt=""
            className="h-full w-full object-cover transition-transform duration-300 ease-emphasis group-hover:scale-[1.03]" /> :


          <div className="flex h-full w-full items-center justify-center bg-brand-600">
              <span className="px-6 text-center text-sm font-bold uppercase tracking-widest text-white/90">
                {category.label}
              </span>
            </div>
          }
          <span
            className={`absolute left-3 top-3 rounded-md px-2 py-1 text-xs font-bold ${category.chip}`}>
            
            {category.label}
          </span>
          {showStatus &&
          <span
            className={`absolute right-3 top-3 rounded-md px-2 py-1 text-xs font-bold ${STATUS_META[event.status].chip}`}>
            
              {STATUS_META[event.status].label}
            </span>
          }
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-brand-600">
          {event.college.shortName}
        </p>
        <h3 className="mt-1.5 line-clamp-2 min-h-[3.25rem] text-lg font-bold leading-snug text-ink-900">
          <Link to={`/events/${event.id}`} className="hover:text-brand-700">
            {event.title}
          </Link>
        </h3>

        <dl className="mt-3 space-y-1.5 text-sm text-ink-500">
          <div className="flex items-start gap-2">
            <CalendarIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-300" aria-hidden="true" />
            <dd>{formatEventWindow(event.startDatetime, event.endDatetime)}</dd>
          </div>
          <div className="flex items-start gap-2">
            <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-300" aria-hidden="true" />
            <dd className="line-clamp-1">{event.venue.name}</dd>
          </div>
        </dl>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-ink-500">
              <UsersIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {event.currentRegistrations} registered
            </span>
            <span className={seatsLeft === 0 ? 'text-danger-600' : 'text-success-700'}>
              {seatsLeft === 0 ? 'Full' : `${seatsLeft} seats left`}
            </span>
          </div>
          <div
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-100"
            role="progressbar"
            aria-valuenow={fill}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${fill}% of seats filled`}>
            
            <div
              className={`h-full rounded-full ${fill >= 100 ? 'bg-danger-600' : 'bg-brand-600'}`}
              style={{ width: `${fill}%` }} />
            
          </div>
          {footer && <div className="mt-4">{footer}</div>}
        </div>
      </div>
    </article>);

}
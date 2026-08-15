import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  BellIcon,
  CalendarCheck2Icon,
  CalendarPlusIcon,
  SparklesIcon,
  TicketIcon,
  TriangleAlertIcon } from
'lucide-react';
import type { EventWithRelations, Notification, RegistrationWithEvent } from '../types';
import { api, ApiError } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { findScheduleClashPairs } from '../utils/conflicts';
import { CATEGORY_META } from '../utils/categories';
import { formatDate, formatEventWindow, formatTime } from '../utils/format';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { EventCard } from '../components/EventCard';
import { LoadingBlock } from '../components/ui/Loading';
import { StatCard } from '../components/StatCard';

export function StudentDashboard() {
  const { user, dataVersion, refreshData } = useAuth();
  const [registrations, setRegistrations] = useState<RegistrationWithEvent[] | null>(null);
  const [recommended, setRecommended] = useState<EventWithRelations[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [cancelling, setCancelling] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [mine, feed, notes] = await Promise.all([
    api.registrations.mine(),
    api.events.list({ sort: 'popular', limit: 12 }),
    api.notifications.list()]
    );
    setRegistrations(mine);
    setNotifications(notes);
    const registeredIds = new Set(mine.map((r) => r.eventId));
    setRecommended(
      feed.data.
      filter((e) => !registeredIds.has(e.id)).
      sort((a, b) => {
        // Own-college events first, then by popularity (already sorted).
        const aOwn = a.collegeId === user?.collegeId ? 0 : 1;
        const bOwn = b.collegeId === user?.collegeId ? 0 : 1;
        return aOwn - bOwn;
      }).
      slice(0, 3)
    );
  }, [user?.collegeId]);

  useEffect(() => {
    void load();
  }, [load, dataVersion]);

  const upcoming = useMemo(
    () => (registrations ?? []).filter((r) => new Date(r.event.endDatetime) >= new Date()),
    [registrations]
  );

  /** SOFT conflicts already sitting in the student's own calendar. */
  const clashes = useMemo(
    () => findScheduleClashPairs(upcoming.map((r) => r.event)),
    [upcoming]
  );

  const cancel = async (eventId: string) => {
    setCancelling(eventId);
    try {
      await api.registrations.cancel(eventId);
      toast.success('Registration cancelled');
      await load();
      refreshData();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Could not cancel.');
    } finally {
      setCancelling(null);
    }
  };

  if (!registrations) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <LoadingBlock label="Loading your dashboard…" />
      </main>);

  }

  const next = upcoming[0];
  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-brand-600">
            Student dashboard
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
            Namaskar, {user?.name.split(' ')[0]}
          </h1>
          <p className="mt-2 text-ink-500">
            {next ?
            `Next up: ${next.event.title} on ${formatDate(next.event.startDatetime)}.` :
            'Nothing on your calendar yet — find something worth your Saturday.'}
          </p>
        </div>
        <Link
          to="/events"
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition-colors duration-150 ease-emphasis hover:bg-brand-700">
          
          <CalendarPlusIcon className="h-4 w-4" /> Find events
        </Link>
      </header>

      {clashes.length > 0 &&
      <Alert
        tone="warning"
        title="⚠️ You already have another registered event during this time"
        className="mt-6">
        
          <ul className="mt-1 space-y-1">
            {clashes.map(([a, b]) =>
          <li key={`${a.id}-${b.id}`}>
                <span className="font-semibold">{a.title}</span> overlaps{' '}
                <span className="font-semibold">{b.title}</span> on {formatDate(a.startDatetime)} (
                {formatTime(a.startDatetime)}–{formatTime(a.endDatetime)} vs{' '}
                {formatTime(b.startDatetime)}–{formatTime(b.endDatetime)}).
              </li>
          )}
          </ul>
          <p className="mt-2">
            Nothing is blocked — keep both if you plan to split your time, or cancel one below.
          </p>
        </Alert>
      }

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Registered events"
          value={upcoming.length}
          hint="Upcoming and in progress"
          icon={TicketIcon}
          emphasis="feature" />
        
        <StatCard
          label="Schedule clashes"
          value={clashes.length}
          hint="Warnings only, never blocks"
          icon={TriangleAlertIcon} />
        
        <StatCard
          label="Unread notifications"
          value={unread}
          hint={`${notifications.length} in total`}
          icon={BellIcon} />
        
        <StatCard
          label="Events attended"
          value={registrations.length - upcoming.length}
          hint="Completed and past"
          icon={CalendarCheck2Icon} />
        
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-10">
          <section>
            <h2 className="text-xl font-bold tracking-tight text-ink-900">Your registrations</h2>
            {upcoming.length === 0 ?
            <div className="mt-4">
                <EmptyState
                icon={TicketIcon}
                title="No upcoming registrations"
                description="Browse events across ten Pune campuses and register in one tap."
                action={
                <Link
                  to="/events"
                  className="inline-flex h-11 items-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">
                  
                      Discover events
                    </Link>
                } />
              
              </div> :

            <ul className="mt-4 divide-y divide-ink-200 overflow-hidden rounded-2xl border border-ink-200 bg-white">
                {upcoming.map((registration) => {
                const event = registration.event;
                const clashing = clashes.some(
                  ([a, b]) => a.id === event.id || b.id === event.id
                );
                return (
                  <li
                    key={registration.id}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                    
                      <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                        <span className="text-[11px] font-bold uppercase">
                          {formatDate(event.startDatetime).split(', ')[1]?.split(' ')[1]}
                        </span>
                        <span className="text-lg font-extrabold leading-none">
                          {new Date(event.startDatetime).getDate()}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                          className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${CATEGORY_META[event.category].chip}`}>
                          
                            {CATEGORY_META[event.category].label}
                          </span>
                          {clashing &&
                        <span className="inline-flex items-center gap-1 rounded-md bg-warning-100 px-1.5 py-0.5 text-[11px] font-bold text-warning-700">
                              <TriangleAlertIcon className="h-3 w-3" aria-hidden="true" /> Clash
                            </span>
                        }
                        </div>
                        <h3 className="mt-1 truncate text-base font-bold text-ink-900">
                          <Link to={`/events/${event.id}`} className="hover:text-brand-700">
                            {event.title}
                          </Link>
                        </h3>
                        <p className="mt-0.5 text-sm text-ink-500">
                          {formatEventWindow(event.startDatetime, event.endDatetime)} ·{' '}
                          {event.venue.name}, {event.college.shortName}
                        </p>
                      </div>
                      <Button
                      variant="secondary"
                      size="sm"
                      loading={cancelling === event.id}
                      onClick={() => cancel(event.id)}>
                      
                        Cancel
                      </Button>
                    </li>);

              })}
              </ul>
            }
          </section>

          <section>
            <div className="flex items-center gap-2">
              <SparklesIcon className="h-5 w-5 text-accent-600" aria-hidden="true" />
              <h2 className="text-xl font-bold tracking-tight text-ink-900">
                Recommended for you
              </h2>
            </div>
            <p className="mt-1 text-sm text-ink-500">
              Popular right now, with your own campus first.
            </p>
            <div className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {recommended.map((event) =>
              <EventCard key={event.id} event={event} />
              )}
            </div>
          </section>
        </div>

        <section aria-label="Notifications">
          <h2 className="text-xl font-bold tracking-tight text-ink-900">Notifications</h2>
          <ul className="mt-4 space-y-3">
            {notifications.length === 0 &&
            <li className="rounded-xl border border-dashed border-ink-300 bg-white p-5 text-sm text-ink-500">
                No notifications yet.
              </li>
            }
            {notifications.slice(0, 8).map((note) =>
            <li
              key={note.id}
              className={`rounded-xl border p-4 ${
              note.isRead ? 'border-ink-200 bg-white' : 'border-brand-200 bg-brand-50'}`
              }>
              
                <p className="text-sm font-bold text-ink-900">{note.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-700">{note.message}</p>
              </li>
            )}
          </ul>
        </section>
      </div>
    </main>);

}
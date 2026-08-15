import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  CalendarPlusIcon,
  CalendarRangeIcon,
  ShieldCheckIcon,
  UsersIcon } from
'lucide-react';
import type { EventWithRelations, PublicUser } from '../types';
import { api, ApiError } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { CATEGORY_META, STATUS_META } from '../utils/categories';
import { formatEventWindow, isPast } from '../utils/format';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingBlock } from '../components/ui/Loading';
import { Modal } from '../components/ui/Modal';
import { StatCard } from '../components/StatCard';

export function OrganizerDashboard() {
  const { user, dataVersion, refreshData } = useAuth();
  const [events, setEvents] = useState<EventWithRelations[] | null>(null);
  const [cancelTarget, setCancelTarget] = useState<EventWithRelations | null>(null);
  const [rosterTarget, setRosterTarget] = useState<EventWithRelations | null>(null);
  const [roster, setRoster] = useState<PublicUser[] | null>(null);
  const [working, setWorking] = useState(false);

  const load = useCallback(async () => {
    setEvents(await api.events.mine());
  }, []);

  useEffect(() => {
    void load();
  }, [load, dataVersion]);

  const openRoster = async (event: EventWithRelations) => {
    setRosterTarget(event);
    setRoster(null);
    setRoster(await api.registrations.forEvent(event.id));
  };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setWorking(true);
    try {
      await api.events.cancel(cancelTarget.id);
      toast.success('Event cancelled', {
        description: `${cancelTarget.venue.name} is free to book again.`
      });
      setCancelTarget(null);
      await load();
      refreshData();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Could not cancel this event.');
    } finally {
      setWorking(false);
    }
  };

  const stats = useMemo(() => {
    const list = events ?? [];
    const live = list.filter((e) => e.status === 'PUBLISHED' && !isPast(e.endDatetime));
    const registrations = list.reduce((sum, e) => sum + e.currentRegistrations, 0);
    const capacity = live.reduce((sum, e) => sum + e.maxCapacity, 0);
    const filled = live.reduce((sum, e) => sum + e.currentRegistrations, 0);
    return {
      live: live.length,
      registrations,
      fill: capacity ? Math.round(filled / capacity * 100) : 0,
      drafts: list.filter((e) => e.status === 'DRAFT').length
    };
  }, [events]);

  if (!events) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <LoadingBlock label="Loading your events…" />
      </main>);

  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-brand-600">
            Organizer dashboard
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
            {user?.name.split(' ')[0]}’s events
          </h1>
          <p className="mt-2 text-ink-500">
            Publish, monitor turnout, and cancel without leaving a hall blocked.
          </p>
        </div>
        <Link
          to="/events/new"
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition-colors duration-150 ease-emphasis hover:bg-brand-700">
          
          <CalendarPlusIcon className="h-4 w-4" /> Create event
        </Link>
      </header>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total registrations"
          value={stats.registrations}
          hint="Across all your events"
          icon={UsersIcon}
          emphasis="feature" />
        
        <StatCard label="Live events" value={stats.live} hint="Published and upcoming" icon={CalendarRangeIcon} />
        <StatCard label="Average fill" value={`${stats.fill}%`} hint="Seats taken on live events" />
        <StatCard
          label="Venue conflicts"
          value={0}
          hint="Blocked at booking time"
          icon={ShieldCheckIcon} />
        
      </div>

      <Alert tone="info" title="Venues are protected by a hard conflict check" className="mt-6">
        A booking that overlaps an existing one in the same hall is refused outright, so nothing in
        this list can be double-booked. Cancelling an event releases its hall immediately.
      </Alert>

      <section className="mt-8">
        <h2 className="text-xl font-bold tracking-tight text-ink-900">All your events</h2>
        {events.length === 0 ?
        <div className="mt-4">
            <EmptyState
            icon={CalendarRangeIcon}
            title="You haven’t created an event yet"
            description="Set up your first event and check venue availability before you announce anything."
            action={
            <Link
              to="/events/new"
              className="inline-flex h-11 items-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">
              
                  Create an event
                </Link>
            } />
          
          </div> :

        <div className="mt-4 overflow-hidden rounded-2xl border border-ink-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[46rem] text-left text-sm">
                <thead className="border-b border-ink-200 bg-ink-50 text-xs uppercase tracking-wide text-ink-500">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-bold">Event</th>
                    <th scope="col" className="px-5 py-3 font-bold">Schedule</th>
                    <th scope="col" className="px-5 py-3 font-bold">Venue</th>
                    <th scope="col" className="px-5 py-3 font-bold">Seats</th>
                    <th scope="col" className="px-5 py-3 font-bold">Status</th>
                    <th scope="col" className="px-5 py-3 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {events.map((event) =>
                <tr key={event.id} className="align-top">
                      <td className="px-5 py-4">
                        <Link
                      to={`/events/${event.id}`}
                      className="font-bold text-ink-900 hover:text-brand-700">
                      
                          {event.title}
                        </Link>
                        <span
                      className={`mt-1 block w-fit rounded-md px-1.5 py-0.5 text-[11px] font-bold ${CATEGORY_META[event.category].chip}`}>
                      
                          {CATEGORY_META[event.category].label}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-ink-700">
                        {formatEventWindow(event.startDatetime, event.endDatetime)}
                      </td>
                      <td className="px-5 py-4 text-ink-700">
                        {event.venue.name}
                        <span className="block text-xs text-ink-500">
                          {event.college.shortName}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-semibold text-ink-900">
                        {event.currentRegistrations}/{event.maxCapacity}
                      </td>
                      <td className="px-5 py-4">
                        <span
                      className={`rounded-md px-2 py-1 text-xs font-bold ${STATUS_META[event.status].chip}`}>
                      
                          {STATUS_META[event.status].label}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => void openRoster(event)}>
                        
                            Registrations
                          </Button>
                          {event.status === 'PUBLISHED' &&
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-danger-600 hover:bg-danger-50"
                        onClick={() => setCancelTarget(event)}>
                        
                              Cancel
                            </Button>
                      }
                        </div>
                      </td>
                    </tr>
                )}
                </tbody>
              </table>
            </div>
          </div>
        }
      </section>

      <Modal
        open={Boolean(cancelTarget)}
        title="Cancel this event?"
        description={cancelTarget?.title}
        onClose={() => setCancelTarget(null)}
        footer={
        <>
            <Button variant="secondary" onClick={() => setCancelTarget(null)}>
              Keep it live
            </Button>
            <Button variant="danger" loading={working} onClick={confirmCancel}>
              Cancel event
            </Button>
          </>
        }>
        
        <p className="text-sm leading-relaxed text-ink-700">
          All {cancelTarget?.currentRegistrations ?? 0} registered students are notified and their
          seats released. {cancelTarget?.venue.name} becomes bookable again for that window.
        </p>
      </Modal>

      <Modal
        open={Boolean(rosterTarget)}
        title="Registered students"
        description={rosterTarget?.title}
        onClose={() => {
          setRosterTarget(null);
          setRoster(null);
        }}>
        
        {roster === null ?
        <LoadingBlock label="Loading registrations…" /> :
        roster.length === 0 ?
        <p className="text-sm text-ink-500">No individual registrations recorded yet.</p> :

        <ul className="divide-y divide-ink-100">
            <li className="pb-3 text-xs text-ink-500">
              {roster.length} named registration{roster.length === 1 ? '' : 's'} of{' '}
              {rosterTarget?.currentRegistrations ?? 0} total seats taken.
            </li>
            {roster.map((student) =>
          <li key={student.id} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="text-sm font-bold text-ink-900">{student.name}</p>
                  <p className="text-xs text-ink-500">{student.email}</p>
                </div>
                <span className="text-xs font-semibold text-ink-500">{student.phone}</span>
              </li>
          )}
          </ul>
        }
      </Modal>
    </main>);

}
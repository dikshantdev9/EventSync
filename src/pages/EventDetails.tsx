import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowLeftIcon,
  BuildingIcon,
  CalendarIcon,
  ClipboardListIcon,
  ClockIcon,
  MailIcon,
  MapPinIcon,
  ScrollTextIcon,
  UsersIcon } from
'lucide-react';
import type { EventWithRelations, RegistrationWithEvent } from '../types';
import { api, ApiError } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { intervalsOverlap } from '../utils/conflicts';
import { CATEGORY_META, STATUS_META } from '../utils/categories';
import {
  formatDeadline,
  formatDuration,
  formatEventWindow,
  formatDateTime,
  isPast } from
'../utils/format';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { LoadingBlock } from '../components/ui/Loading';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';

export function EventDetails() {
  const { id = '' } = useParams();
  const { user, refreshData } = useAuth();

  const [event, setEvent] = useState<EventWithRelations | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [myRegistrations, setMyRegistrations] = useState<RegistrationWithEvent[]>([]);
  const [working, setWorking] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [warning, setWarning] = useState<string[] | null>(null);

  const loadEvent = useCallback(async () => {
    try {
      setEvent(await api.events.get(id));
    } catch (error) {
      setLoadError(error instanceof ApiError ? error.message : 'Could not load this event.');
    }
  }, [id]);

  const loadRegistrations = useCallback(async () => {
    if (!user) {
      setMyRegistrations([]);
      return;
    }
    try {
      setMyRegistrations(await api.registrations.mine());
    } catch {
      setMyRegistrations([]);
    }
  }, [user]);

  useEffect(() => {
    void loadEvent();
  }, [loadEvent]);

  useEffect(() => {
    void loadRegistrations();
  }, [loadRegistrations]);

  if (loadError) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          icon={CalendarIcon}
          title="Event not found"
          description={loadError}
          action={
          <Link
            to="/events"
            className="inline-flex h-11 items-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">
            
              Back to all events
            </Link>
          } />
        
      </main>);

  }

  if (!event) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <LoadingBlock label="Loading event…" />
      </main>);

  }

  const isRegistered = myRegistrations.some((r) => r.eventId === event.id);
  const seatsLeft = Math.max(0, event.maxCapacity - event.currentRegistrations);
  const fill = Math.min(100, Math.round(event.currentRegistrations / event.maxCapacity * 100));
  const deadlinePassed = isPast(event.registrationDeadline);

  /**
   * SOFT CONFLICT preview: the student's existing registrations that overlap
   * this event. Purely informational — it never disables the register button.
   */
  const overlapping = myRegistrations.filter(
    (r) =>
    r.eventId !== event.id &&
    r.event.status !== 'CANCELLED' &&
    intervalsOverlap(
      r.event.startDatetime,
      r.event.endDatetime,
      event.startDatetime,
      event.endDatetime
    )
  );

  const doRegister = async () => {
    setWorking(true);
    try {
      const result = await api.registrations.register(event.id);
      toast.success('Registration confirmed', {
        description: `${event.title} · ${event.venue.name}`
      });
      if (result.scheduleConflicts.length) {
        setWarning(result.scheduleConflicts.map((c) => c.title));
        toast.warning('Schedule clash noted', {
          description: 'You are registered for overlapping events — your call which to attend.'
        });
      }
      await Promise.all([loadEvent(), loadRegistrations()]);
      refreshData();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Registration failed.');
    } finally {
      setWorking(false);
      setConfirmOpen(false);
    }
  };

  const onRegisterClick = () => {
    if (overlapping.length) setConfirmOpen(true);else
    void doRegister();
  };

  const cancel = async () => {
    setWorking(true);
    try {
      await api.registrations.cancel(event.id);
      toast.success('Registration cancelled', { description: 'Your seat has been released.' });
      setWarning(null);
      await Promise.all([loadEvent(), loadRegistrations()]);
      refreshData();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Could not cancel.');
    } finally {
      setWorking(false);
    }
  };

  const category = CATEGORY_META[event.category];

  return (
    <main className="w-full">
      <div className="relative h-56 w-full bg-ink-900 sm:h-72">
        {event.image &&
        <img src={event.image} alt="" className="h-full w-full object-cover opacity-70" />
        }
        <div className="absolute inset-0 bg-ink-900/45" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto w-full max-w-6xl px-4 pb-6 sm:px-6 lg:px-8">
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/85 hover:text-white">
              
              <ArrowLeftIcon className="h-4 w-4" /> All events
            </Link>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className={`rounded-md px-2 py-1 text-xs font-bold ${category.chip}`}>
                {category.label}
              </span>
              {event.status !== 'PUBLISHED' &&
              <span
                className={`rounded-md px-2 py-1 text-xs font-bold ${STATUS_META[event.status].chip}`}>
                
                  {STATUS_META[event.status].label}
                </span>
              }
            </div>
            <h1 className="mt-2 max-w-3xl text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              {event.title}
            </h1>
          </div>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.6fr_1fr] lg:px-8">
        <div className="space-y-8">
          {event.status === 'CANCELLED' &&
          <Alert tone="danger" title="This event has been cancelled">
              The organiser withdrew it, all registrations were released, and{' '}
              {event.venue.name} is available for booking again.
            </Alert>
          }

          {warning &&
          <Alert tone="warning" title="⚠️ You already have another registered event at this time">
              Overlaps with {warning.join(', ')}. Both registrations stay active — the final
              attendance decision is yours.
            </Alert>
          }

          <section>
            <h2 className="text-lg font-bold text-ink-900">About this event</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-ink-700">
              {event.description}
            </p>
          </section>

          <section className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-ink-200 bg-white p-5">
              <h3 className="flex items-center gap-2 text-sm font-bold text-ink-900">
                <ScrollTextIcon className="h-4 w-4 text-brand-600" aria-hidden="true" /> Rules
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-700">
                {event.rules || 'No specific rules listed.'}
              </p>
            </div>
            <div className="rounded-2xl border border-ink-200 bg-white p-5">
              <h3 className="flex items-center gap-2 text-sm font-bold text-ink-900">
                <ClipboardListIcon className="h-4 w-4 text-brand-600" aria-hidden="true" /> What to
                bring
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-700">
                {event.requirements || 'Nothing in particular.'}
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-ink-200 bg-white p-5">
            <h2 className="text-sm font-bold text-ink-900">Venue</h2>
            <p className="mt-2 text-base font-bold text-ink-900">{event.venue.name}</p>
            <p className="text-sm text-ink-500">
              {event.venue.location} · {event.college.name}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink-700">{event.venue.description}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {event.venue.facilities.map((facility) =>
              <li
                key={facility}
                className="rounded-md bg-ink-100 px-2 py-1 text-xs font-semibold text-ink-700">
                
                  {facility}
                </li>
              )}
            </ul>
          </section>

          <section className="rounded-2xl border border-ink-200 bg-white p-5">
            <h2 className="text-sm font-bold text-ink-900">Organizer</h2>
            <div className="mt-3 flex items-start gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-600 text-sm font-bold text-white">
                {event.organizer.name.charAt(0)}
              </span>
              <div>
                <p className="text-sm font-bold text-ink-900">{event.organizer.name}</p>
                <p className="text-sm text-ink-500">{event.college.shortName}</p>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-700">
                  <MailIcon className="h-4 w-4 text-ink-300" aria-hidden="true" />
                  {event.contactInfo}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Registration panel */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="space-y-4 rounded-2xl border border-ink-200 bg-white p-5 shadow-card">
            <dl className="space-y-3 text-sm">
              <div className="flex gap-2.5">
                <CalendarIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-300" aria-hidden="true" />
                <div>
                  <dt className="font-bold text-ink-900">
                    {formatEventWindow(event.startDatetime, event.endDatetime)}
                  </dt>
                  <dd className="text-ink-500">
                    {formatDuration(event.startDatetime, event.endDatetime)} long
                  </dd>
                </div>
              </div>
              <div className="flex gap-2.5">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-300" aria-hidden="true" />
                <div>
                  <dt className="font-bold text-ink-900">{event.venue.name}</dt>
                  <dd className="text-ink-500">{event.venue.location}</dd>
                </div>
              </div>
              <div className="flex gap-2.5">
                <BuildingIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-300" aria-hidden="true" />
                <div>
                  <dt className="font-bold text-ink-900">{event.college.shortName}</dt>
                  <dd className="text-ink-500">{event.college.address}</dd>
                </div>
              </div>
              <div className="flex gap-2.5">
                <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-300" aria-hidden="true" />
                <div>
                  <dt className="font-bold text-ink-900">
                    Registration {formatDeadline(event.registrationDeadline)}
                  </dt>
                  <dd className="text-ink-500">{formatDateTime(event.registrationDeadline)}</dd>
                </div>
              </div>
            </dl>

            <div className="border-t border-ink-100 pt-4">
              <div className="flex items-center justify-between text-sm font-bold">
                <span className="flex items-center gap-1.5 text-ink-700">
                  <UsersIcon className="h-4 w-4 text-ink-300" aria-hidden="true" />
                  {event.currentRegistrations} / {event.maxCapacity}
                </span>
                <span className={seatsLeft === 0 ? 'text-danger-600' : 'text-success-700'}>
                  {seatsLeft === 0 ? 'Full' : `${seatsLeft} seats left`}
                </span>
              </div>
              <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-ink-100"
                role="progressbar"
                aria-valuenow={fill}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${fill}% of seats filled`}>
                
                <div
                  className={`h-full rounded-full ${fill >= 100 ? 'bg-danger-600' : 'bg-brand-600'}`}
                  style={{ width: `${fill}%` }} />
                
              </div>
            </div>

            {overlapping.length > 0 && !isRegistered &&
            <Alert tone="warning" title="⚠️ This clashes with your schedule">
                You are already registered for {overlapping.map((r) => r.event.title).join(', ')}.
                You can still register — we will only warn you.
              </Alert>
            }

            {!user ?
            <Link
              to="/login"
              state={{ from: `/events/${event.id}` }}
              className="flex h-12 w-full items-center justify-center rounded-lg bg-brand-600 text-sm font-semibold text-white transition-colors duration-150 ease-emphasis hover:bg-brand-700">
              
                Sign in to register
              </Link> :
            user.role !== 'STUDENT' ?
            <p className="rounded-lg bg-ink-100 px-4 py-3 text-sm text-ink-700">
                Only student accounts can register. You are signed in as{' '}
                {user.role.toLowerCase()}.
              </p> :
            isRegistered ?
            <div className="space-y-2">
                <Alert tone="success" title="You’re registered" />
                <Button
                variant="secondary"
                className="w-full"
                loading={working}
                onClick={cancel}>
                
                  Cancel my registration
                </Button>
              </div> :

            <Button
              size="lg"
              className="w-full"
              loading={working}
              disabled={
              event.status !== 'PUBLISHED' || deadlinePassed || seatsLeft === 0
              }
              onClick={onRegisterClick}>
              
                {event.status !== 'PUBLISHED' ?
              'Registration closed' :
              deadlinePassed ?
              'Deadline passed' :
              seatsLeft === 0 ?
              'Event full' :
              'Register for this event'}
              </Button>
            }
          </div>
        </aside>
      </div>

      <Modal
        open={confirmOpen}
        title="Register anyway?"
        description="This event overlaps with something you are already registered for."
        onClose={() => setConfirmOpen(false)}
        footer={
        <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              Not now
            </Button>
            <Button loading={working} onClick={doRegister}>
              Register anyway
            </Button>
          </>
        }>
        
        <Alert tone="warning" title="⚠️ Schedule clash">
          <ul className="mt-1 list-disc space-y-1 pl-4">
            {overlapping.map((r) =>
            <li key={r.id}>
                <span className="font-semibold">{r.event.title}</span> ·{' '}
                {formatEventWindow(r.event.startDatetime, r.event.endDatetime)}
              </li>
            )}
          </ul>
        </Alert>
        <p className="mt-4 text-sm leading-relaxed text-ink-700">
          EventSync never blocks a student registration for a schedule clash. Both registrations
          stay active and you decide which one to attend.
        </p>
      </Modal>
    </main>);

}
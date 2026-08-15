import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRightIcon,
  BellRingIcon,
  BuildingIcon,
  CalendarCheck2Icon,
  SearchIcon,
  ShieldCheckIcon,
  TriangleAlertIcon,
  XOctagonIcon } from
'lucide-react';
import type { EventWithRelations } from '../types';
import { api } from '../api/client';
import { EventCard } from '../components/EventCard';
import { EventCardSkeleton } from '../components/ui/Loading';
import { useAuth } from '../contexts/AuthContext';
import { ROLE_META } from '../utils/categories';

const ROLES = [
{
  role: 'Students',
  icon: SearchIcon,
  copy: 'Search every college at once, register in a tap, and get warned — never blocked — when two events collide.'
},
{
  role: 'Organizers',
  icon: CalendarCheck2Icon,
  copy: 'Check a hall before you announce anything. Conflicts are refused at source, with alternative slots offered instantly.'
},
{
  role: 'Admins',
  icon: ShieldCheckIcon,
  copy: 'One view of colleges, venues, users and every registration across the city, with role management built in.'
}];


export function Landing() {
  const { user } = useAuth();
  const [events, setEvents] = useState<EventWithRelations[] | null>(null);

  useEffect(() => {
    let active = true;
    void api.events.
    list({ status: 'PUBLISHED', sort: 'date', limit: 3 }).
    then((page) => {
      if (active) setEvents(page.data);
    }).
    catch(() => {
      if (active) setEvents([]);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="w-full bg-ink-50">
      {/* Hero */}
      <section className="border-b border-ink-200 bg-white">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-24 lg:px-8">
          <div>
            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-ink-900 sm:text-5xl lg:text-6xl">
              Every campus event in Pune,
              <span className="text-brand-600"> on one calendar.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-700">
              Hackathons at DYPCOE, MindSpark at COEP, drama finals at MIT-WPU — all in one place
              instead of scattered across WhatsApp forwards, Instagram stories and ten college
              websites.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/events"
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-600 px-6 text-base font-semibold text-white shadow-card transition-colors duration-150 ease-emphasis hover:bg-brand-700">
                
                Browse events <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                to={user ? ROLE_META[user.role].home : '/register'}
                className="inline-flex h-12 items-center rounded-lg border border-ink-200 bg-white px-6 text-base font-semibold text-ink-900 transition-colors duration-150 ease-emphasis hover:border-ink-300 hover:bg-ink-50">
                
                {user ? 'Go to dashboard' : 'Create an account'}
              </Link>
            </div>
            <dl className="mt-10 flex flex-wrap divide-x divide-ink-200 border-t border-ink-200 pt-6">
              {[
              { label: 'Pune colleges', value: '10' },
              { label: 'Bookable venues', value: '36' },
              { label: 'Double-bookings allowed', value: '0' }].
              map((stat, index) =>
              <div key={stat.label} className={index === 0 ? 'pr-8' : 'px-8'}>
                  <dt className="text-xs font-bold uppercase tracking-wide text-ink-500">
                    {stat.label}
                  </dt>
                  <dd className="mt-1 text-2xl font-extrabold text-ink-900">{stat.value}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Product proof: the venue conflict refusal, verbatim from the real check */}
          <div className="rounded-2xl border border-ink-200 bg-ink-50 p-5 shadow-lift lg:p-6">
            <p className="text-xs font-bold uppercase tracking-wide text-ink-500">
              Venue check · Main Auditorium, DYPCOE
            </p>
            <div className="mt-4 rounded-xl border border-danger-100 bg-danger-50 p-4">
              <div className="flex items-start gap-2.5">
                <XOctagonIcon className="mt-0.5 h-5 w-5 shrink-0 text-danger-600" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-danger-700">Booking refused</p>
                  <p className="mt-1 text-sm text-danger-700/90">
                    TEDx Pune already holds this hall 10:00–14:00. Two events cannot share a room.
                  </p>
                </div>
              </div>
            </div>
            <p className="mt-5 text-xs font-bold uppercase tracking-wide text-ink-500">
              Alternatives, same duration
            </p>
            <ul className="mt-3 space-y-2">
              {[
              'Later today · 2:15 PM',
              'Tomorrow · 10:00 AM',
              'Thu, 20 Aug · 9:00 AM'].
              map((slot) =>
              <li
                key={slot}
                className="flex items-center justify-between rounded-lg border border-ink-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-900">
                
                  {slot}
                  <span className="text-xs font-bold uppercase tracking-wide text-success-700">
                    Free
                  </span>
                </li>
              )}
            </ul>
          </div>
        </div>
      </section>

      {/* Upcoming events */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
              Happening next across the city
            </h2>
            <p className="mt-2 text-ink-500">
              Sorted by start time. Seats update as students register.
            </p>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 hover:text-brand-700">
            
            All events <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events === null ?
          [0, 1, 2].map((i) => <EventCardSkeleton key={i} />) :
          events.map((event) => <EventCard key={event.id} event={event} />)}
        </div>
      </section>

      {/* Conflict model — the product's actual point of view */}
      <section className="border-y border-ink-200 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="max-w-2xl text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
            Two kinds of clash. Two deliberately different answers.
          </h2>
          <div className="mt-8 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
            <div className="rounded-2xl border border-ink-200 bg-ink-50 p-6 lg:p-8">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-danger-100 px-2 py-1 text-xs font-bold text-danger-700">
                <XOctagonIcon className="h-3.5 w-3.5" aria-hidden="true" /> Hard conflict · blocked
              </span>
              <h3 className="mt-4 text-xl font-bold text-ink-900">
                A venue can only host one event at a time
              </h3>
              <p className="mt-2 max-w-xl leading-relaxed text-ink-700">
                Every booking is tested against the existing schedule with{' '}
                <code className="rounded bg-white px-1.5 py-0.5 text-[13px] font-semibold text-brand-700">
                  existingStart &lt; requestedEnd &amp;&amp; existingEnd &gt; requestedStart
                </code>
                . If it overlaps, the booking is refused, the clashing event is named, and the
                platform searches the next seven days for free windows of the same length. Adjacent
                slots — 10:00–12:00 then 12:00–14:00 — pass, because they genuinely do not collide.
              </p>
            </div>
            <div className="rounded-2xl border border-ink-200 bg-ink-50 p-6 lg:p-8">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-warning-100 px-2 py-1 text-xs font-bold text-warning-700">
                <TriangleAlertIcon className="h-3.5 w-3.5" aria-hidden="true" /> Soft conflict ·
                allowed
              </span>
              <h3 className="mt-4 text-xl font-bold text-ink-900">
                A student’s time is theirs to spend
              </h3>
              <p className="mt-2 leading-relaxed text-ink-700">
                Register for two overlapping events and you get a warning, not a wall. You might
                catch the first hour of a workshop and leave for a placement talk — that call
                belongs to you, so registration is never blocked.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Roles */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
          Built for the three people in every campus event
        </h2>
        <ul className="mt-8 divide-y divide-ink-200 border-y border-ink-200">
          {ROLES.map(({ role, icon: Icon, copy }) =>
          <li key={role} className="flex flex-col gap-2 py-6 sm:flex-row sm:gap-8">
              <div className="flex items-center gap-3 sm:w-56 sm:shrink-0">
                <Icon className="h-5 w-5 text-brand-600" aria-hidden="true" />
                <span className="text-lg font-bold text-ink-900">{role}</span>
              </div>
              <p className="max-w-2xl leading-relaxed text-ink-700">{copy}</p>
            </li>
          )}
        </ul>
      </section>

      {/* CTA */}
      <section className="bg-brand-600">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Stop hunting for event details in group chats
            </h2>
            <p className="mt-2 max-w-2xl text-brand-100">
              Sign in as a student to register in seconds, or as an organizer to reserve a hall
              without risking a double-booking.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/register"
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-white px-6 text-base font-bold text-brand-700 transition-colors duration-150 ease-emphasis hover:bg-brand-50">
              
              Create account <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex h-12 items-center gap-2 rounded-lg border border-brand-400 px-6 text-base font-bold text-white transition-colors duration-150 ease-emphasis hover:bg-brand-700">
              
              <BellRingIcon className="h-4 w-4" /> Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* Colleges strip */}
      <section className="border-t border-ink-200 bg-white py-10">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-ink-500">
            <BuildingIcon className="h-4 w-4" aria-hidden="true" /> Seeded campuses
          </p>
          <p className="mt-3 text-sm font-semibold leading-loose text-ink-700">
            DYPCOE · COEP Tech · VIT Pune · PCCOE · MIT-WPU · AISSMS · JSPM RSCOE · Symbiosis
            Institute of Technology · Bharati Vidyapeeth · Modern College
          </p>
        </div>
      </section>
    </main>);

}
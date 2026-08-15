import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  BuildingIcon,
  CalendarRangeIcon,
  DoorOpenIcon,
  GraduationCapIcon,
  MegaphoneIcon,
  TicketIcon } from
'lucide-react';
import type { AdminStats } from '../api/client';
import type { College, EventWithRelations, PublicUser, Role } from '../types';
import { api, ApiError } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { STATUS_META } from '../utils/categories';
import { formatEventWindow } from '../utils/format';
import { Button } from '../components/ui/Button';
import { LoadingBlock } from '../components/ui/Loading';
import { Modal } from '../components/ui/Modal';
import { Select } from '../components/ui/Field';
import { StatCard } from '../components/StatCard';

type AdminUser = PublicUser & {college: College | null;registrations: number;};
type Tab = 'users' | 'events';

export function AdminDashboard() {
  const { user, dataVersion, refreshData } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [events, setEvents] = useState<EventWithRelations[]>([]);
  const [tab, setTab] = useState<Tab>('users');
  const [cancelTarget, setCancelTarget] = useState<EventWithRelations | null>(null);
  const [working, setWorking] = useState(false);

  const load = useCallback(async () => {
    const [dashboard, allUsers, allEvents] = await Promise.all([
    api.admin.dashboard(),
    api.admin.users(),
    api.admin.events()]
    );
    setStats(dashboard);
    setUsers(allUsers);
    setEvents(allEvents);
  }, []);

  useEffect(() => {
    void load();
  }, [load, dataVersion]);

  const changeRole = async (userId: string, role: Role) => {
    try {
      await api.admin.setUserRole(userId, role);
      toast.success('Role updated');
      await load();
      refreshData();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Could not update the role.');
    }
  };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setWorking(true);
    try {
      await api.events.cancel(cancelTarget.id);
      toast.success('Event cancelled', {
        description: `${cancelTarget.venue.name} released for rebooking.`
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

  if (!stats) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <LoadingBlock label="Loading platform statistics…" />
      </main>);

  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header>
        <p className="text-sm font-bold uppercase tracking-wide text-brand-600">
          Admin dashboard
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
          Platform overview
        </h1>
        <p className="mt-2 text-ink-500">
          Signed in as {user?.name} · every college, venue, user and event across Pune.
        </p>
      </header>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Registrations"
          value={stats.registrations}
          hint={`${stats.fillRate}% of published capacity filled`}
          icon={TicketIcon}
          emphasis="feature"
          className="xl:col-span-2" />
        
        <StatCard label="Colleges" value={stats.colleges} icon={BuildingIcon} />
        <StatCard label="Venues" value={stats.venues} icon={DoorOpenIcon} />
        <StatCard label="Students" value={stats.students} icon={GraduationCapIcon} />
        <StatCard label="Organizers" value={stats.organizers} icon={MegaphoneIcon} />
        <StatCard
          label="Events"
          value={stats.events}
          hint={`${stats.publishedEvents} published · ${stats.cancelledEvents} cancelled`}
          icon={CalendarRangeIcon}
          className="sm:col-span-2 lg:col-span-1 xl:col-span-2" />
        
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <section>
          <h2 className="text-xl font-bold tracking-tight text-ink-900">Activity by college</h2>
          <div className="mt-4 overflow-hidden rounded-2xl border border-ink-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink-200 bg-ink-50 text-xs uppercase tracking-wide text-ink-500">
                <tr>
                  <th scope="col" className="px-5 py-3 font-bold">College</th>
                  <th scope="col" className="px-5 py-3 font-bold">Events</th>
                  <th scope="col" className="px-5 py-3 font-bold">Registrations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {stats.registrationsByCollege.map((row) =>
                <tr key={row.college.id}>
                    <td className="px-5 py-3 font-semibold text-ink-900">
                      {row.college.shortName}
                      <span className="block text-xs font-normal text-ink-500">
                        {row.college.name}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-ink-700">{row.events}</td>
                    <td className="px-5 py-3 font-semibold text-ink-900">{row.registrations}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold tracking-tight text-ink-900">Best attended</h2>
          <ol className="mt-4 space-y-3">
            {stats.topEvents.map((event, index) =>
            <li
              key={event.id}
              className="flex items-start gap-4 rounded-xl border border-ink-200 bg-white p-4">
              
                <span className="text-lg font-extrabold text-ink-300">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <Link
                  to={`/events/${event.id}`}
                  className="block truncate text-sm font-bold text-ink-900 hover:text-brand-700">
                  
                    {event.title}
                  </Link>
                  <p className="text-xs text-ink-500">
                    {event.college.shortName} · {event.venue.name}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-bold text-brand-600">
                  {event.currentRegistrations}
                </span>
              </li>
            )}
          </ol>
        </section>
      </div>

      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold tracking-tight text-ink-900">Management</h2>
          <div
            role="tablist"
            aria-label="Management tables"
            className="inline-flex rounded-lg border border-ink-200 bg-white p-1">
            
            {(['users', 'events'] as Tab[]).map((value) =>
            <button
              key={value}
              role="tab"
              type="button"
              aria-selected={tab === value}
              onClick={() => setTab(value)}
              className={`rounded-md px-4 py-1.5 text-sm font-bold capitalize transition-colors duration-150 ease-emphasis ${
              tab === value ? 'bg-brand-600 text-white' : 'text-ink-700 hover:bg-ink-100'}`
              }>
              
                {value === 'users' ? `Users (${users.length})` : `Events (${events.length})`}
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-ink-200 bg-white">
          <div className="overflow-x-auto">
            {tab === 'users' ?
            <table className="w-full min-w-[44rem] text-left text-sm">
                <thead className="border-b border-ink-200 bg-ink-50 text-xs uppercase tracking-wide text-ink-500">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-bold">Name</th>
                    <th scope="col" className="px-5 py-3 font-bold">Email</th>
                    <th scope="col" className="px-5 py-3 font-bold">College</th>
                    <th scope="col" className="px-5 py-3 font-bold">Registrations</th>
                    <th scope="col" className="px-5 py-3 font-bold">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {users.map((row) =>
                <tr key={row.id}>
                      <td className="px-5 py-3 font-semibold text-ink-900">{row.name}</td>
                      <td className="px-5 py-3 text-ink-700">{row.email}</td>
                      <td className="px-5 py-3 text-ink-700">
                        {row.college?.shortName ?? '—'}
                      </td>
                      <td className="px-5 py-3 text-ink-700">{row.registrations}</td>
                      <td className="px-5 py-3">
                        <Select
                      aria-label={`Role for ${row.name}`}
                      value={row.role}
                      disabled={row.id === user?.id}
                      onChange={(e) => void changeRole(row.id, e.target.value as Role)}
                      className="h-9 w-40 py-0 text-xs">
                      
                          <option value="STUDENT">Student</option>
                          <option value="ORGANIZER">Organizer</option>
                          <option value="ADMIN">Admin</option>
                        </Select>
                      </td>
                    </tr>
                )}
                </tbody>
              </table> :

            <table className="w-full min-w-[46rem] text-left text-sm">
                <thead className="border-b border-ink-200 bg-ink-50 text-xs uppercase tracking-wide text-ink-500">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-bold">Event</th>
                    <th scope="col" className="px-5 py-3 font-bold">Organizer</th>
                    <th scope="col" className="px-5 py-3 font-bold">Schedule</th>
                    <th scope="col" className="px-5 py-3 font-bold">Seats</th>
                    <th scope="col" className="px-5 py-3 font-bold">Status</th>
                    <th scope="col" className="px-5 py-3 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {events.map((event) =>
                <tr key={event.id} className="align-top">
                      <td className="px-5 py-3">
                        <Link
                      to={`/events/${event.id}`}
                      className="font-bold text-ink-900 hover:text-brand-700">
                      
                          {event.title}
                        </Link>
                        <span className="block text-xs text-ink-500">
                          {event.college.shortName} · {event.venue.name}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-ink-700">{event.organizer.name}</td>
                      <td className="px-5 py-3 text-ink-700">
                        {formatEventWindow(event.startDatetime, event.endDatetime)}
                      </td>
                      <td className="px-5 py-3 font-semibold text-ink-900">
                        {event.currentRegistrations}/{event.maxCapacity}
                      </td>
                      <td className="px-5 py-3">
                        <span
                      className={`rounded-md px-2 py-1 text-xs font-bold ${STATUS_META[event.status].chip}`}>
                      
                          {STATUS_META[event.status].label}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        {event.status === 'PUBLISHED' ?
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-danger-600 hover:bg-danger-50"
                      onClick={() => setCancelTarget(event)}>
                      
                            Cancel
                          </Button> :

                    <span className="text-xs text-ink-300">—</span>
                    }
                      </td>
                    </tr>
                )}
                </tbody>
              </table>
            }
          </div>
        </div>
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
          Registered students are notified and {cancelTarget?.venue.name} is released for rebooking
          in that window.
        </p>
      </Modal>
    </main>);

}
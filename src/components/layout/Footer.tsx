import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { CalendarDaysIcon, DatabaseIcon } from 'lucide-react';
import { api } from '../../api/client';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

const CREDENTIALS = [
{ role: 'Admin', email: 'admin@eventsync.pune' },
{ role: 'Organizer', email: 'rahul@dypcoe.ac.in' },
{ role: 'Student', email: 'arjun@student.dypcoe.ac.in' }];


export function Footer() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const reset = async () => {
    setResetting(true);
    try {
      await api.system.reset();
      toast.success('Demo data restored', {
        description: 'Seeded colleges, venues, events and registrations are back.'
      });
      window.location.assign('/');
    } finally {
      setResetting(false);
    }
  };

  return (
    <footer className="mt-16 border-t border-ink-200 bg-white">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
              <CalendarDaysIcon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-base font-extrabold tracking-tight text-ink-900">
              EventSync Pune
            </span>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-500">
            One calendar for every campus in Pune — with venue scheduling that refuses to
            double-book a hall, and schedule warnings that still leave the choice to the student.
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="text-sm font-bold text-ink-900">Platform</h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-500">
            <li>
              <Link to="/events" className="hover:text-brand-600">
                Discover events
              </Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-brand-600">
                Register as organizer
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-brand-600">
                Sign in
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-bold text-ink-900">Demo data</h2>
          <ul className="mt-3 space-y-1.5 text-sm text-ink-500">
            {CREDENTIALS.map((c) =>
            <li key={c.email}>
                <span className="font-semibold text-ink-700">{c.role}:</span> {c.email}
              </li>
            )}
            <li className="pt-1 text-xs">Password for all accounts: password123</li>
          </ul>
          <Button
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => setConfirmOpen(true)}>
            
            <DatabaseIcon className="h-4 w-4" /> Reset to seed data
          </Button>
        </div>
      </div>

      <div className="border-t border-ink-100 py-5 text-center text-xs text-ink-500">
        EventSync Pune · Prototype with a simulated API layer persisted in your browser
      </div>

      <Modal
        open={confirmOpen}
        title="Reset demo data?"
        description="Everything you have created, registered for or cancelled will be discarded."
        onClose={() => setConfirmOpen(false)}
        footer={
        <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              Keep my changes
            </Button>
            <Button variant="danger" loading={resetting} onClick={reset}>
              Reset and sign out
            </Button>
          </>
        }>
        
        <p className="text-sm leading-relaxed text-ink-700">
          The seeded dataset is restored: 10 Pune colleges, 36 venues, 14 events (including the
          intentional venue clashes) and the overlapping student registrations used to demonstrate
          schedule warnings.
        </p>
      </Modal>
    </footer>);

}
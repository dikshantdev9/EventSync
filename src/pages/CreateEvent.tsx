import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { CheckIcon, InfoIcon } from 'lucide-react';
import type {
  AlternativeSlot,
  AvailabilityResult,
  College,
  EventCategory,
  Venue } from
'../types';
import { api, ApiError, type EventInput } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { CATEGORY_OPTIONS } from '../utils/categories';
import { fromInputValue, toInputValue } from '../utils/format';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Field, Input, Select, Textarea } from '../components/ui/Field';
import { VenueAvailability } from '../components/VenueAvailability';

interface FormState {
  title: string;
  description: string;
  category: EventCategory;
  collegeId: string;
  venueId: string;
  start: string;
  end: string;
  deadline: string;
  maxCapacity: string;
  rules: string;
  requirements: string;
  contactInfo: string;
}

const EMPTY: FormState = {
  title: '',
  description: '',
  category: 'WORKSHOP',
  collegeId: '',
  venueId: '',
  start: '',
  end: '',
  deadline: '',
  maxCapacity: '',
  rules: '',
  requirements: '',
  contactInfo: ''
};

export function CreateEvent() {
  const { user, refreshData } = useAuth();
  const navigate = useNavigate();

  const [colleges, setColleges] = useState<College[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [form, setForm] = useState<FormState>({
    ...EMPTY,
    collegeId: user?.collegeId ?? '',
    contactInfo: user ? `${user.name} · ${user.phone}` : ''
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [availability, setAvailability] = useState<AvailabilityResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState<'DRAFT' | 'PUBLISHED' | null>(null);

  useEffect(() => {
    void api.colleges.list().then(setColleges);
  }, []);

  useEffect(() => {
    if (!form.collegeId) {
      setVenues([]);
      return;
    }
    void api.venues.byCollege(form.collegeId).then(setVenues);
  }, [form.collegeId]);

  const venue = useMemo(() => venues.find((v) => v.id === form.venueId), [venues, form.venueId]);

  const set = <K extends keyof FormState,>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[key as string];
      return next;
    });
  };

  /**
   * LIVE HARD-CONFLICT CHECK.
   * Debounced so typing a time does not fire a request per keystroke. The
   * response drives both the panel and whether publishing is permitted.
   */
  useEffect(() => {
    if (!form.venueId || !form.start || !form.end) {
      setAvailability(null);
      return undefined;
    }
    if (new Date(form.end) <= new Date(form.start)) {
      setAvailability(null);
      return undefined;
    }
    setChecking(true);
    const timer = window.setTimeout(() => {
      void api.venues.
      checkAvailability({
        venueId: form.venueId,
        startDatetime: fromInputValue(form.start),
        endDatetime: fromInputValue(form.end)
      }).
      then(setAvailability).
      catch(() => setAvailability(null)).
      finally(() => setChecking(false));
    }, 450);
    return () => {
      window.clearTimeout(timer);
      setChecking(false);
    };
  }, [form.venueId, form.start, form.end]);

  const applySlot = useCallback((slot: AlternativeSlot) => {
    setForm((prev) => ({
      ...prev,
      start: toInputValue(slot.startDatetime),
      end: toInputValue(slot.endDatetime)
    }));
    toast.success('Slot applied', { description: slot.label });
  }, []);

  const submit = async (status: 'DRAFT' | 'PUBLISHED') => {
    setFormError(null);
    setFieldErrors({});
    setSubmitting(status);
    const payload: EventInput = {
      title: form.title,
      description: form.description,
      category: form.category,
      collegeId: form.collegeId,
      venueId: form.venueId,
      startDatetime: form.start ? fromInputValue(form.start) : '',
      endDatetime: form.end ? fromInputValue(form.end) : '',
      registrationDeadline: form.deadline ? fromInputValue(form.deadline) : '',
      maxCapacity: Number(form.maxCapacity),
      rules: form.rules,
      requirements: form.requirements,
      contactInfo: form.contactInfo,
      status
    };
    try {
      const created = await api.events.create(payload);
      toast.success(status === 'PUBLISHED' ? 'Event published' : 'Draft saved', {
        description:
        status === 'PUBLISHED' ?
        `${created.venue.name} is reserved and registrations are open.` :
        'No venue is reserved until you publish.'
      });
      refreshData();
      navigate(status === 'PUBLISHED' ? `/events/${created.id}` : '/dashboard/organizer');
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
        setFieldErrors(error.fields ?? {});
        if (error.status === 409 && error.details) {
          setAvailability(error.details as AvailabilityResult);
        }
      } else {
        setFormError('Something went wrong. Try again.');
      }
    } finally {
      setSubmitting(null);
    }
  };

  const blockedByVenue = availability !== null && !availability.available;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header>
        <p className="text-sm font-bold uppercase tracking-wide text-brand-600">New event</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
          Create an event
        </h1>
        <p className="mt-2 max-w-2xl text-ink-500">
          The venue is checked against every existing booking as you set the time. A clash blocks
          publishing — and offers free slots of the same length instead.
        </p>
      </header>

      {formError &&
      <Alert tone="danger" title={formError} className="mt-6">
          Review the highlighted fields, or pick one of the suggested slots.
        </Alert>
      }

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <form
          className="space-y-8"
          onSubmit={(event) => {
            event.preventDefault();
            void submit('PUBLISHED');
          }}
          noValidate>
          
          <section className="space-y-5 rounded-2xl border border-ink-200 bg-white p-5 sm:p-6">
            <h2 className="text-lg font-bold text-ink-900">The basics</h2>
            <Field label="Event title" htmlFor="title" required error={fieldErrors.title}>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => set('title', e.target.value)}
                invalid={Boolean(fieldErrors.title)}
                placeholder="e.g. HackNight Pune 6.0 — 24 Hour Hackathon"
                required />
              
            </Field>
            <Field
              label="Description"
              htmlFor="description"
              required
              error={fieldErrors.description}
              hint="Tell students what happens, who it is for, and how it runs.">
              
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                invalid={Boolean(fieldErrors.description)}
                required />
              
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Category" htmlFor="category" required>
                <Select
                  id="category"
                  value={form.category}
                  onChange={(e) => set('category', e.target.value as EventCategory)}>
                  
                  {CATEGORY_OPTIONS.map((option) =>
                  <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  )}
                </Select>
              </Field>
              <Field
                label="Max capacity"
                htmlFor="capacity"
                required
                error={fieldErrors.maxCapacity}
                hint={venue ? `${venue.name} seats ${venue.capacity}.` : undefined}>
                
                <Input
                  id="capacity"
                  type="number"
                  min={1}
                  value={form.maxCapacity}
                  onChange={(e) => set('maxCapacity', e.target.value)}
                  invalid={Boolean(fieldErrors.maxCapacity)}
                  placeholder="120"
                  required />
                
              </Field>
            </div>
          </section>

          <section className="space-y-5 rounded-2xl border border-ink-200 bg-white p-5 sm:p-6">
            <h2 className="text-lg font-bold text-ink-900">Where and when</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Host college" htmlFor="collegeId" required error={fieldErrors.collegeId}>
                <Select
                  id="collegeId"
                  value={form.collegeId}
                  onChange={(e) => {
                    set('collegeId', e.target.value);
                    set('venueId', '');
                  }}
                  invalid={Boolean(fieldErrors.collegeId)}>
                  
                  <option value="">Select a college</option>
                  {colleges.map((college) =>
                  <option key={college.id} value={college.id}>
                      {college.shortName} — {college.name}
                    </option>
                  )}
                </Select>
              </Field>
              <Field label="Venue" htmlFor="venueId" required error={fieldErrors.venueId}>
                <Select
                  id="venueId"
                  value={form.venueId}
                  onChange={(e) => set('venueId', e.target.value)}
                  invalid={Boolean(fieldErrors.venueId)}
                  disabled={!form.collegeId}>
                  
                  <option value="">
                    {form.collegeId ? 'Select a venue' : 'Pick a college first'}
                  </option>
                  {venues.map((v) =>
                  <option key={v.id} value={v.id}>
                      {v.name} · seats {v.capacity}
                    </option>
                  )}
                </Select>
              </Field>
              <Field label="Starts" htmlFor="start" required error={fieldErrors.startDatetime}>
                <Input
                  id="start"
                  type="datetime-local"
                  value={form.start}
                  onChange={(e) => set('start', e.target.value)}
                  invalid={Boolean(fieldErrors.startDatetime)}
                  required />
                
              </Field>
              <Field label="Ends" htmlFor="end" required error={fieldErrors.endDatetime}>
                <Input
                  id="end"
                  type="datetime-local"
                  value={form.end}
                  onChange={(e) => set('end', e.target.value)}
                  invalid={Boolean(fieldErrors.endDatetime)}
                  required />
                
              </Field>
              <Field
                label="Registration deadline"
                htmlFor="deadline"
                required
                error={fieldErrors.registrationDeadline}
                className="sm:col-span-2">
                
                <Input
                  id="deadline"
                  type="datetime-local"
                  value={form.deadline}
                  onChange={(e) => set('deadline', e.target.value)}
                  invalid={Boolean(fieldErrors.registrationDeadline)}
                  required />
                
              </Field>
            </div>
          </section>

          <section className="space-y-5 rounded-2xl border border-ink-200 bg-white p-5 sm:p-6">
            <h2 className="text-lg font-bold text-ink-900">Participation details</h2>
            <Field label="Rules" htmlFor="rules">
              <Textarea
                id="rules"
                value={form.rules}
                onChange={(e) => set('rules', e.target.value)}
                placeholder="Team size, eligibility, judging, entry cut-off…"
                className="min-h-[90px]" />
              
            </Field>
            <Field label="What participants should bring" htmlFor="requirements">
              <Textarea
                id="requirements"
                value={form.requirements}
                onChange={(e) => set('requirements', e.target.value)}
                placeholder="Laptop, college ID, sports kit…"
                className="min-h-[90px]" />
              
            </Field>
            <Field
              label="Contact info"
              htmlFor="contact"
              required
              error={fieldErrors.contactInfo}
              hint="Shown publicly on the event page.">
              
              <Input
                id="contact"
                value={form.contactInfo}
                onChange={(e) => set('contactInfo', e.target.value)}
                invalid={Boolean(fieldErrors.contactInfo)}
                placeholder="Rahul Deshpande · +91 98220 41221 · events@college.ac.in"
                required />
              
            </Field>
          </section>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="submit"
              size="lg"
              loading={submitting === 'PUBLISHED'}
              disabled={blockedByVenue || submitting !== null}>
              
              <CheckIcon className="h-4 w-4" />
              {blockedByVenue ? 'Resolve the venue clash to publish' : 'Publish event'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="lg"
              loading={submitting === 'DRAFT'}
              disabled={submitting !== null}
              onClick={() => void submit('DRAFT')}>
              
              Save as draft
            </Button>
          </div>
        </form>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div>
            <h2 className="text-lg font-bold text-ink-900">Venue availability</h2>
            <p className="mt-1 text-sm text-ink-500">
              Checked live against every active booking for the selected hall.
            </p>
          </div>
          <VenueAvailability
            venue={venue}
            checking={checking}
            result={availability}
            onPickSlot={applySlot} />
          
          {venue &&
          <div className="rounded-xl border border-ink-200 bg-white p-5">
              <h3 className="text-sm font-bold text-ink-900">{venue.name}</h3>
              <p className="mt-1 text-sm text-ink-500">{venue.location}</p>
              <p className="mt-2 text-sm text-ink-700">{venue.description}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {venue.facilities.map((facility) =>
              <li
                key={facility}
                className="rounded-md bg-ink-100 px-2 py-1 text-xs font-semibold text-ink-700">
                
                    {facility}
                  </li>
              )}
              </ul>
            </div>
          }
          <div className="flex gap-3 rounded-xl border border-ink-200 bg-white p-4 text-sm text-ink-700">
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
            <p>
              Back-to-back bookings are fine: 10:00–12:00 and 12:00–14:00 in the same hall do not
              count as a clash. Drafts reserve nothing until published.
            </p>
          </div>
        </aside>
      </div>
    </main>);

}
import React from 'react';
import { CalendarClockIcon, CheckCircle2Icon, XOctagonIcon } from 'lucide-react';
import type { AlternativeSlot, AvailabilityResult, Venue } from '../types';
import { formatEventWindow, formatTime } from '../utils/format';
import { Spinner } from './ui/Loading';
import { Button } from './ui/Button';

interface VenueAvailabilityProps {
  venue: Venue | undefined;
  checking: boolean;
  result: AvailabilityResult | null;
  onPickSlot: (slot: AlternativeSlot) => void;
}

/**
 * Renders the outcome of the HARD conflict check: either a clear all-clear, or
 * the clashing event plus ranked alternative slots the organiser can apply in
 * one click. Booking is blocked while `result.available` is false.
 */
export function VenueAvailability({
  venue,
  checking,
  result,
  onPickSlot
}: VenueAvailabilityProps) {
  if (!venue) {
    return (
      <div className="rounded-xl border border-dashed border-ink-300 bg-white p-5 text-sm text-ink-500">
        Pick a college, venue, start time and end time — availability is checked automatically.
      </div>);

  }

  if (checking) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-ink-200 bg-white p-5">
        <Spinner />
        <p className="text-sm font-medium text-ink-700">
          Checking {venue.name} for overlapping bookings…
        </p>
      </div>);

  }

  if (!result) {
    return (
      <div className="rounded-xl border border-dashed border-ink-300 bg-white p-5 text-sm text-ink-500">
        Set both a start and an end time to check {venue.name}.
      </div>);

  }

  if (result.available) {
    return (
      <div className="rounded-xl border border-success-100 bg-success-50 p-5">
        <div className="flex items-start gap-3">
          <CheckCircle2Icon className="mt-0.5 h-5 w-5 shrink-0 text-success-600" aria-hidden="true" />
          <div>
            <p className="text-sm font-bold text-success-700">{venue.name} is free</p>
            <p className="mt-1 text-sm text-success-700/90">
              No overlapping booking in this window. Seats up to {venue.capacity}.
            </p>
          </div>
        </div>
      </div>);

  }

  return (
    <div className="overflow-hidden rounded-xl border border-danger-100 bg-danger-50">
      <div className="flex items-start gap-3 p-5">
        <XOctagonIcon className="mt-0.5 h-5 w-5 shrink-0 text-danger-600" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-sm font-bold text-danger-700">
            {venue.name} is already booked — this event cannot be published
          </p>
          <ul className="mt-3 space-y-2">
            {result.conflicts.map(({ booking, event }) =>
            <li
              key={booking.id}
              className="rounded-lg border border-danger-100 bg-white px-4 py-3">
              
                <p className="text-sm font-bold text-ink-900">
                  {event ? event.title : 'Existing booking'}
                </p>
                <p className="mt-0.5 text-xs text-ink-500">
                  {formatEventWindow(booking.startDatetime, booking.endDatetime)}
                  {event ? ` · ${event.college.shortName} · ${event.organizer.name}` : ''}
                </p>
              </li>
            )}
          </ul>
        </div>
      </div>

      {result.suggestions.length > 0 &&
      <div className="border-t border-danger-100 bg-white p-5">
          <div className="flex items-center gap-2">
            <CalendarClockIcon className="h-4 w-4 text-brand-600" aria-hidden="true" />
            <p className="text-sm font-bold text-ink-900">
              Alternative slots in {venue.name}, same duration
            </p>
          </div>
          <p className="mt-1 text-xs text-ink-500">
            Ranked with same-day options first, searching up to 7 days ahead.
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {result.suggestions.map((slot) =>
          <li key={slot.startDatetime}>
                <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => onPickSlot(slot)}>
              
                  {slot.label}
                  <span className="text-ink-500">→ {formatTime(slot.endDatetime)}</span>
                </Button>
              </li>
          )}
          </ul>
        </div>
      }
    </div>);

}
import type {
  AlternativeSlot,
  Event,
  Registration,
  VenueBooking } from
'../types';

/**
 * ============================================================================
 * CONFLICT DETECTION
 * ============================================================================
 * Two different kinds of conflict exist in EventSync, and they behave in
 * deliberately opposite ways:
 *
 *  1. HARD CONFLICT (venue double-booking) — BLOCKS the booking.
 *     A physical room cannot host two events at once, so an organiser is
 *     refused and offered alternative slots instead.
 *
 *  2. SOFT CONFLICT (a student's own schedule) — WARNS but ALLOWS.
 *     A student may knowingly register for two overlapping events; the final
 *     attendance decision belongs to the student, so we never block them.
 * ============================================================================
 */

const ms = (iso: string): number => new Date(iso).getTime();

/**
 * The canonical half-open interval overlap test:
 *
 *     existingStart < requestedEnd  AND  existingEnd > requestedStart
 *
 * Because both comparisons are strict, ADJACENT intervals do NOT overlap:
 * 10:00–12:00 and 12:00–14:00 are treated as compatible, which is exactly the
 * behaviour we want for back-to-back bookings in the same hall.
 */
export const intervalsOverlap = (
existingStart: string,
existingEnd: string,
requestedStart: string,
requestedEnd: string)
: boolean =>
ms(existingStart) < ms(requestedEnd) && ms(existingEnd) > ms(requestedStart);

/* -------------------------------------------------------------------------- */
/* 1. HARD CONFLICT — venue availability                                       */
/* -------------------------------------------------------------------------- */

/**
 * Returns every ACTIVE booking of `venueId` that overlaps the requested window.
 * An empty array means the venue is free and the booking may proceed.
 *
 * Cancelled bookings are ignored, which is how a cancelled event releases its
 * venue for rebooking. `excludeEventId` lets an organiser edit an event without
 * colliding with that event's own existing booking.
 */
export const findVenueConflicts = (
bookings: VenueBooking[],
venueId: string,
requestedStart: string,
requestedEnd: string,
excludeEventId?: string)
: VenueBooking[] =>
bookings.filter(
  (b) =>
  b.venueId === venueId &&
  b.status === 'ACTIVE' &&
  b.eventId !== excludeEventId &&
  intervalsOverlap(b.startDatetime, b.endDatetime, requestedStart, requestedEnd)
);

/* -------------------------------------------------------------------------- */
/* 2. ALTERNATIVE SLOT SUGGESTIONS                                             */
/* -------------------------------------------------------------------------- */

/** Campus hours: nothing is scheduled outside this window for short events. */
const DAY_OPEN_HOUR = 8;
const DAY_CLOSE_HOUR = 22;
/** Multi-day events (e.g. a 24-hour hackathon) bypass the day-window check. */
const SINGLE_DAY_MAX_HOURS = DAY_CLOSE_HOUR - DAY_OPEN_HOUR;
const SEARCH_DAYS = 7;
const MAX_SUGGESTIONS = 10;
const GRANULARITY_MIN = 15;

const startOfDay = (base: Date, dayOffset: number): Date => {
  const d = new Date(base);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(0, 0, 0, 0);
  return d;
};

const withTime = (day: Date, hour: number, minute = 0): Date => {
  const d = new Date(day);
  d.setHours(hour, minute, 0, 0);
  return d;
};

/** Round a timestamp up to the next 15-minute mark so slots look deliberate. */
const roundUp = (date: Date): Date => {
  const d = new Date(date);
  const step = GRANULARITY_MIN * 60_000;
  return new Date(Math.ceil(d.getTime() / step) * step);
};

const describeDay = (dayOffset: number, start: Date): string => {
  const time = start.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
  if (dayOffset === 0) return `Later today · ${time}`;
  if (dayOffset === 1) return `Tomorrow · ${time}`;
  return `${start.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })} · ${time}`;
};

/**
 * Finds bookable alternatives that PRESERVE THE REQUESTED DURATION.
 *
 * Algorithm
 * ---------
 * 1. Derive the requested duration; every suggestion is exactly this long.
 * 2. Build candidate start times for the requested day and each of the next
 *    `SEARCH_DAYS` days:
 *      a. the start of campus hours on that day,
 *      b. the same wall-clock time as originally requested (so "next day, same
 *         time" is always considered),
 *      c. the END of every existing booking on that venue that day — i.e. the
 *         beginning of each gap between bookings.
 * 3. Discard candidates in the past, candidates that fall outside campus hours
 *    (short events only), and candidates that still overlap a booking.
 * 4. Sort by day first, then by time, so same-day options are ranked highest,
 *    de-duplicate, and return at most `MAX_SUGGESTIONS`.
 */
export const suggestAlternativeSlots = (
bookings: VenueBooking[],
venueId: string,
requestedStart: string,
requestedEnd: string,
excludeEventId?: string)
: AlternativeSlot[] => {
  const durationMs = ms(requestedEnd) - ms(requestedStart);
  if (durationMs <= 0) return [];

  const venueBookings = bookings.filter(
    (b) => b.venueId === venueId && b.status === 'ACTIVE' && b.eventId !== excludeEventId
  );

  const requested = new Date(requestedStart);
  const spansMultipleDays = durationMs > SINGLE_DAY_MAX_HOURS * 3_600_000;
  const now = new Date();
  const results: AlternativeSlot[] = [];
  const seen = new Set<string>();

  for (let dayOffset = 0; dayOffset <= SEARCH_DAYS; dayOffset += 1) {
    const day = startOfDay(requested, dayOffset);
    const open = withTime(day, DAY_OPEN_HOUR);
    const close = withTime(day, DAY_CLOSE_HOUR);

    // (a) campus opening, (b) originally requested clock time
    const candidates: Date[] = [
    open,
    withTime(day, requested.getHours(), requested.getMinutes())];


    // (c) the end of every booking that touches this day — the start of a gap
    for (const b of venueBookings) {
      const end = new Date(b.endDatetime);
      if (end >= day && end <= withTime(day, 23, 59)) candidates.push(roundUp(end));
    }

    for (const rawStart of candidates) {
      const slotStart = roundUp(rawStart);
      const slotEnd = new Date(slotStart.getTime() + durationMs);

      if (slotStart <= now) continue;
      if (!spansMultipleDays && (slotStart < open || slotEnd > close)) continue;

      const startIso = slotStart.toISOString();
      const endIso = slotEnd.toISOString();
      if (seen.has(startIso)) continue;

      const stillConflicts = venueBookings.some((b) =>
      intervalsOverlap(b.startDatetime, b.endDatetime, startIso, endIso)
      );
      if (stillConflicts) continue;

      seen.add(startIso);
      results.push({
        startDatetime: startIso,
        endDatetime: endIso,
        dayOffset,
        label: describeDay(dayOffset, slotStart)
      });
    }
  }

  return results.
  sort(
    (a, b) =>
    a.dayOffset - b.dayOffset || ms(a.startDatetime) - ms(b.startDatetime)
  ).
  slice(0, MAX_SUGGESTIONS);
};

/* -------------------------------------------------------------------------- */
/* 3. SOFT CONFLICT — a student's personal schedule                            */
/* -------------------------------------------------------------------------- */

/**
 * Returns the student's already-registered events that overlap `target`.
 * Callers must treat this as a WARNING ONLY: registration still goes through.
 */
export const findScheduleConflicts = (
events: Event[],
registrations: Registration[],
userId: string,
target: Pick<Event, 'id' | 'startDatetime' | 'endDatetime'>)
: Event[] => {
  const registeredEventIds = new Set(
    registrations.
    filter((r) => r.userId === userId && r.registrationStatus === 'CONFIRMED').
    map((r) => r.eventId)
  );

  return events.filter(
    (e) =>
    e.id !== target.id &&
    registeredEventIds.has(e.id) &&
    e.status !== 'CANCELLED' &&
    intervalsOverlap(
      e.startDatetime,
      e.endDatetime,
      target.startDatetime,
      target.endDatetime
    )
  );
};

/** All overlapping pairs inside a student's own registered schedule. */
export const findScheduleClashPairs = (
events: Event[])
: Array<[Event, Event]> => {
  const pairs: Array<[Event, Event]> = [];
  const sorted = [...events].sort((a, b) => ms(a.startDatetime) - ms(b.startDatetime));
  for (let i = 0; i < sorted.length; i += 1) {
    for (let j = i + 1; j < sorted.length; j += 1) {
      if (
      intervalsOverlap(
        sorted[i].startDatetime,
        sorted[i].endDatetime,
        sorted[j].startDatetime,
        sorted[j].endDatetime
      ))
      {
        pairs.push([sorted[i], sorted[j]]);
      }
    }
  }
  return pairs;
};
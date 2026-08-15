# EventSync Pune

One calendar for every college event in Pune — event discovery across ten campuses, venue
scheduling that refuses to double-book a hall, and schedule warnings that still leave the final
call to the student.

> **About this build.** Magic Patterns produces React + TypeScript only, so this is the complete
> product built as a single-page React app. The Express / Prisma / PostgreSQL backend from the
> original brief is reproduced as a **simulated API layer** (`api/client.ts`) persisted in
> `localStorage`, with the same routes, roles, validation, error codes and conflict services. Every
> flow is genuinely functional — registrations, cancellations, bookings and notifications all
> mutate real state and survive a reload.

## Roles and test accounts

Password for every seeded account: `password123`

| Role | Email |
| --- | --- |
| Admin | `admin@eventsync.pune` |
| Organizer | `rahul@dypcoe.ac.in` |
| Student | `arjun@student.dypcoe.ac.in` |

The footer has a **Reset to seed data** control that restores the seeded dataset and signs out.

## Screens

| Route | Purpose |
| --- | --- |
| `/` | Landing page: hero, the conflict model, upcoming events, roles |
| `/login`, `/register` | Auth with role selection and college assignment |
| `/events` | Discovery: search, college / category / date filters, sorting, pagination |
| `/events/:id` | Event detail, venue and organiser info, registration with soft-conflict warning |
| `/events/new` | Create event with **live venue availability checking** (Organizer / Admin) |
| `/dashboard/student` | Registrations, schedule clashes, recommendations, notifications |
| `/dashboard/organizer` | Event table, turnout, registration rosters, cancellation |
| `/dashboard/admin` | Platform statistics, activity by college, user and event management |

## The two conflict algorithms

Both live in `utils/conflicts.ts`, heavily commented.

### 1. Hard conflict — venue double-booking (blocked)

Every booking is tested against active bookings for that venue with the canonical half-open
interval test:

```
existingStart < requestedEnd  AND  existingEnd > requestedStart
```

Because both comparisons are strict, **adjacent** bookings pass: 10:00–12:00 and 12:00–14:00 in the
same hall do not collide. If an overlap is found the request is rejected (HTTP 409 equivalent), the
clashing event is named, and cancelled bookings are ignored — so **cancelling an event releases its
venue** for rebooking.

### 2. Alternative slot suggestions

When a booking is refused, `suggestAlternativeSlots` returns up to 10 free windows that preserve the
requested duration:

1. Derive the requested duration.
2. For the requested day and each of the next 7 days, build candidate starts from (a) the start of
   campus hours, (b) the same wall-clock time as requested, and (c) the end of every existing
   booking that day — i.e. the start of each gap.
3. Discard candidates in the past, outside campus hours (single-day events only), or still
   overlapping a booking.
4. Sort same-day first, then by time; de-duplicate; cap at 10.

Suggestions are one click to apply on the create-event form.

### 3. Soft conflict — a student's own schedule (allowed)

`findScheduleConflicts` reports a student's registered events that overlap the one they are joining.
Registration is **never blocked**: the UI shows `⚠️ You already have another registered event during
this time`, writes a `SCHEDULE_WARNING` notification, and completes the registration. The student
dashboard surfaces every clashing pair already on their calendar.

### Try it

- **Hard conflict:** create an event in *Innovation Lab, DYPCOE* overlapping HackNight (day +6,
  09:00 → day +7, 09:00), or in *Seminar Hall B-204, VIT Pune* on day +6, 14:00–17:00. Publishing is
  blocked and alternatives appear.
- **Soft conflict:** sign in as Arjun — he is already registered for the ROS 2 workshop
  (day +3, 10:00–17:00) and the placement seminar (day +3, 14:00–17:00).

## Seeded data

10 Pune colleges (DYPCOE, COEP Tech, VIT Pune, PCCOE, MIT-WPU, AISSMS, JSPM RSCOE, Symbiosis
Institute of Technology, Bharati Vidyapeeth, Modern College), 36 venues, 14 users (1 admin,
5 organizers, 8 students), 14 events across every category and status, venue bookings mirroring each
published event, 14 registrations (including intentional overlaps) and seeded notifications.

## Project structure

```
api/client.ts          Simulated REST API: auth, events, venues, registrations, colleges,
                       notifications, admin — one function per Express route
contexts/              AuthContext (session + data invalidation)
components/            Navbar, Footer, EventCard, VenueAvailability, StatCard, RouteGuard, ui/*
data/seed.ts           Seed dataset (the equivalent of prisma/seed.js)
pages/                 One file per route
types/index.ts         Domain types mirroring the Prisma schema
utils/conflicts.ts     Hard conflict, alternative slots, soft conflict
utils/storage.ts       localStorage persistence + reset
utils/format.ts        Date, time and duration formatting
utils/categories.ts    Category / status / role metadata
```

## Porting to the specified Node backend

The types in `types/index.ts` map one-to-one onto the Prisma models, and every function in
`api/client.ts` documents the Express route it stands for. To move to the real stack:

1. Recreate `types/index.ts` as `prisma/schema.prisma` (College, User, Venue, Event, Registration,
   VenueBooking, Notification; unique constraint on `Registration(userId, eventId)`).
2. Copy `utils/conflicts.ts` into `services/conflictService.js` unchanged — it is pure logic.
3. Replace each `api/client.ts` function body with a controller that queries Prisma, and swap the
   simulated digest for `bcrypt.hash(password, 10)` / `bcrypt.compare`, and the fake token for
   `jsonwebtoken`.
4. Point a thin `fetch` wrapper at `http://localhost:5000/api` and keep the same call signatures —
   no UI changes required.

import type {
  AlternativeSlot,
  AvailabilityResult,
  College,
  Database,
  Event,
  EventCategory,
  EventStatus,
  EventWithRelations,
  Notification,
  NotificationType,
  PublicUser,
  Registration,
  RegistrationWithEvent,
  Role,
  User,
  Venue } from
'../types';
import { hashPassword, verifyPassword } from '../data/seed';
import { generateId, loadDatabase, mutate, resetDatabase } from '../utils/storage';
import {
  findScheduleConflicts,
  findVenueConflicts,
  suggestAlternativeSlots } from
'../utils/conflicts';

/**
 * ============================================================================
 * SIMULATED REST API
 * ============================================================================
 * Every function below stands in for one Express route from the spec (the route
 * it mirrors is named in a comment). Controllers, middleware and services are
 * preserved as concepts: `requireAuth` is the auth middleware, `ApiError` is the
 * error middleware's payload, and the conflict/notification helpers are the
 * service layer.
 *
 * Passwords are compared against a simulated digest; a real backend would use
 * `bcrypt.compare(plain, user.passwordHash)` with a 10-round hash.
 * ============================================================================
 */

export class ApiError extends Error {
  status: number;
  fields?: Record<string, string>;
  /** Populated on 409 venue conflicts so the UI can explain the clash. */
  details?: unknown;

  constructor(status: number, message: string, options?: {fields?: Record<string, string>;details?: unknown;}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = options?.fields;
    this.details = options?.details;
  }
}

/** Simulated network latency so loading states are real. */
const latency = (min = 160, max = 380): Promise<void> =>
new Promise((resolve) => setTimeout(resolve, min + Math.random() * (max - min)));

/* ------------------------------- auth tokens ------------------------------- */

const TOKEN_KEY = 'eventsync.token.v1';
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7; // JWT "expiresIn: 7d"

interface TokenPayload {
  sub: string;
  exp: number;
}

const signToken = (userId: string): string => {
  const payload: TokenPayload = { sub: userId, exp: Date.now() + TOKEN_TTL_MS };
  return `hs256.${btoa(JSON.stringify(payload))}.sig`;
};

const decodeToken = (token: string): TokenPayload | null => {
  try {
    const [, body] = token.split('.');
    const payload = JSON.parse(atob(body)) as TokenPayload;
    if (!payload.sub || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
};

export const getToken = (): string | null => window.localStorage.getItem(TOKEN_KEY);
const setToken = (token: string): void => window.localStorage.setItem(TOKEN_KEY, token);
export const clearToken = (): void => window.localStorage.removeItem(TOKEN_KEY);

/** The `protect` auth middleware: resolves the bearer token to a user. */
const requireAuth = (db: Database, roles?: Role[]): User => {
  const token = getToken();
  const payload = token ? decodeToken(token) : null;
  if (!payload) {
    clearToken();
    throw new ApiError(401, 'Your session has expired. Please sign in again.');
  }
  const user = db.users.find((u) => u.id === payload.sub);
  if (!user) {
    clearToken();
    throw new ApiError(401, 'Account no longer exists.');
  }
  if (roles && !roles.includes(user.role)) {
    throw new ApiError(403, `This action requires ${roles.join(' or ').toLowerCase()} access.`);
  }
  return user;
};

/* --------------------------------- helpers -------------------------------- */

const toPublicUser = ({ passwordHash: _hash, ...rest }: User): PublicUser => rest;

const join = (db: Database, event: Event): EventWithRelations => ({
  ...event,
  college: db.colleges.find((c) => c.id === event.collegeId) as College,
  venue: db.venues.find((v) => v.id === event.venueId) as Venue,
  organizer: toPublicUser(db.users.find((u) => u.id === event.organizerId) as User)
});

/** notificationService.create — writes an in-app notification. */
const notify = (
db: Database,
userId: string,
type: NotificationType,
title: string,
message: string)
: Notification => {
  const notification: Notification = {
    id: generateId('ntf'),
    userId,
    type,
    title,
    message,
    isRead: false,
    createdAt: new Date().toISOString()
  };
  db.notifications.unshift(notification);
  return notification;
};

const asDate = (iso: string): number => new Date(iso).getTime();

const isValidEmail = (email: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

/* ============================== AUTH ENDPOINTS ============================= */

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: Role;
  collegeId: string | null;
}

export interface AuthResponse {
  token: string;
  user: PublicUser;
}

/** POST /api/auth/register */
const register = async (payload: RegisterPayload): Promise<AuthResponse> => {
  await latency();
  const fields: Record<string, string> = {};
  if (payload.name.trim().length < 3) fields.name = 'Enter your full name.';
  if (!isValidEmail(payload.email)) fields.email = 'Enter a valid email address.';
  if (payload.password.length < 8) fields.password = 'Use at least 8 characters.';
  if (!/^[\d+\s-]{10,16}$/.test(payload.phone.trim())) fields.phone = 'Enter a valid phone number.';
  if (payload.role !== 'ADMIN' && !payload.collegeId) fields.collegeId = 'Select your college.';
  if (Object.keys(fields).length) {
    throw new ApiError(422, 'Please fix the highlighted fields.', { fields });
  }

  return mutate((db) => {
    const email = payload.email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      throw new ApiError(409, 'An account with this email already exists.', {
        fields: { email: 'This email is already registered.' }
      });
    }
    const now = new Date().toISOString();
    const user: User = {
      id: generateId('usr'),
      name: payload.name.trim(),
      email,
      passwordHash: hashPassword(payload.password),
      phone: payload.phone.trim(),
      role: payload.role,
      collegeId: payload.role === 'ADMIN' ? null : payload.collegeId,
      profileImage: null,
      createdAt: now,
      updatedAt: now
    };
    db.users.push(user);
    notify(
      db,
      user.id,
      'REGISTRATION_CONFIRMED',
      'Welcome to EventSync Pune',
      user.role === 'STUDENT' ?
      'Start by browsing events across 10 Pune campuses.' :
      'You can now create events and check venue availability.'
    );
    const token = signToken(user.id);
    setToken(token);
    return { token, user: toPublicUser(user) };
  });
};

/** POST /api/auth/login */
const login = async (email: string, password: string): Promise<AuthResponse> => {
  await latency();
  const db = loadDatabase();
  const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new ApiError(401, 'Incorrect email or password.');
  }
  const token = signToken(user.id);
  setToken(token);
  return { token, user: toPublicUser(user) };
};

/** GET /api/auth/me */
const me = async (): Promise<PublicUser> => {
  await latency(80, 160);
  const db = loadDatabase();
  return toPublicUser(requireAuth(db));
};

const logout = (): void => clearToken();

/* ============================= EVENT ENDPOINTS ============================= */

export type EventSort = 'date' | 'popular' | 'recent';

export interface EventQuery {
  search?: string;
  collegeId?: string;
  category?: EventCategory | '';
  status?: EventStatus | '';
  date?: string;
  sort?: EventSort;
  page?: number;
  limit?: number;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** GET /api/events */
const listEvents = async (query: EventQuery = {}): Promise<Paginated<EventWithRelations>> => {
  await latency();
  const db = loadDatabase();
  const {
    search = '',
    collegeId = '',
    category = '',
    status = 'PUBLISHED',
    date = '',
    sort = 'date',
    page = 1,
    limit = 9
  } = query;

  const term = search.trim().toLowerCase();
  let rows = db.events.map((e) => join(db, e));

  if (status) rows = rows.filter((e) => e.status === status);
  if (collegeId) rows = rows.filter((e) => e.collegeId === collegeId);
  if (category) rows = rows.filter((e) => e.category === category);
  if (date) {
    rows = rows.filter(
      (e) => new Date(e.startDatetime).toDateString() === new Date(date).toDateString()
    );
  }
  if (term) {
    rows = rows.filter((e) =>
    [e.title, e.description, e.college.name, e.college.shortName, e.organizer.name, e.venue.name].
    join(' ').
    toLowerCase().
    includes(term)
    );
  }

  rows.sort((a, b) => {
    if (sort === 'popular') return b.currentRegistrations - a.currentRegistrations;
    if (sort === 'recent') return asDate(b.createdAt) - asDate(a.createdAt);
    return asDate(a.startDatetime) - asDate(b.startDatetime);
  });

  const total = rows.length;
  const start = (page - 1) * limit;
  return {
    data: rows.slice(start, start + limit),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit))
  };
};

/** GET /api/events/:id */
const getEvent = async (id: string): Promise<EventWithRelations> => {
  await latency();
  const db = loadDatabase();
  const event = db.events.find((e) => e.id === id);
  if (!event) throw new ApiError(404, 'This event no longer exists.');
  return join(db, event);
};

export interface EventInput {
  title: string;
  description: string;
  category: EventCategory;
  collegeId: string;
  venueId: string;
  startDatetime: string;
  endDatetime: string;
  registrationDeadline: string;
  maxCapacity: number;
  rules: string;
  requirements: string;
  contactInfo: string;
  status: Extract<EventStatus, 'DRAFT' | 'PUBLISHED'>;
}

const validateEventInput = (input: EventInput, venue: Venue | undefined): void => {
  const fields: Record<string, string> = {};
  if (input.title.trim().length < 6) fields.title = 'Give the event a descriptive title.';
  if (input.description.trim().length < 40)
  fields.description = 'Add at least a couple of sentences so students know what to expect.';
  if (!input.collegeId) fields.collegeId = 'Select the host college.';
  if (!input.venueId) fields.venueId = 'Select a venue.';
  if (!input.startDatetime) fields.startDatetime = 'Set a start date and time.';
  if (!input.endDatetime) fields.endDatetime = 'Set an end date and time.';
  if (
  input.startDatetime &&
  input.endDatetime &&
  asDate(input.endDatetime) <= asDate(input.startDatetime))
  {
    fields.endDatetime = 'The event must end after it starts.';
  }
  if (input.startDatetime && asDate(input.startDatetime) < Date.now()) {
    fields.startDatetime = 'Pick a time in the future.';
  }
  if (!input.registrationDeadline) {
    fields.registrationDeadline = 'Set a registration deadline.';
  } else if (
  input.startDatetime &&
  asDate(input.registrationDeadline) > asDate(input.startDatetime))
  {
    fields.registrationDeadline = 'The deadline must fall before the event starts.';
  }
  if (!Number.isFinite(input.maxCapacity) || input.maxCapacity < 1) {
    fields.maxCapacity = 'Capacity must be at least 1.';
  } else if (venue && input.maxCapacity > venue.capacity) {
    fields.maxCapacity = `${venue.name} seats ${venue.capacity}. Lower the capacity or pick a larger venue.`;
  }
  if (input.contactInfo.trim().length < 6) fields.contactInfo = 'Add a contact name and number.';
  if (Object.keys(fields).length) {
    throw new ApiError(422, 'Please fix the highlighted fields.', { fields });
  }
};

/**
 * POST /api/events — Organizer/Admin only.
 *
 * HARD CONFLICT GATE: if the venue is already booked for an overlapping window
 * the request is REJECTED with 409, and the response carries both the clashing
 * event and a ranked list of alternative slots.
 */
const createEvent = async (input: EventInput): Promise<EventWithRelations> => {
  await latency(240, 520);
  return mutate((db) => {
    const actor = requireAuth(db, ['ORGANIZER', 'ADMIN']);
    const venue = db.venues.find((v) => v.id === input.venueId);
    validateEventInput(input, venue);
    if (!venue) throw new ApiError(404, 'That venue no longer exists.');

    const conflicts = findVenueConflicts(
      db.venueBookings,
      input.venueId,
      input.startDatetime,
      input.endDatetime
    );
    if (conflicts.length) {
      const suggestions = suggestAlternativeSlots(
        db.venueBookings,
        input.venueId,
        input.startDatetime,
        input.endDatetime
      );
      const details: AvailabilityResult = {
        available: false,
        conflicts: conflicts.map((booking) => {
          const event = db.events.find((e) => e.id === booking.eventId);
          return { booking, event: event ? join(db, event) : null };
        }),
        suggestions
      };
      throw new ApiError(409, `${venue.name} is already booked for that window.`, { details });
    }

    const now = new Date().toISOString();
    const event: Event = {
      id: generateId('evt'),
      title: input.title.trim(),
      description: input.description.trim(),
      category: input.category,
      organizerId: actor.id,
      collegeId: input.collegeId,
      venueId: input.venueId,
      startDatetime: input.startDatetime,
      endDatetime: input.endDatetime,
      registrationDeadline: input.registrationDeadline,
      maxCapacity: Math.round(input.maxCapacity),
      currentRegistrations: 0,
      image: null,
      status: input.status,
      rules: input.rules.trim(),
      requirements: input.requirements.trim(),
      contactInfo: input.contactInfo.trim(),
      createdAt: now,
      updatedAt: now
    };
    db.events.push(event);

    // Published events hold the venue; drafts do not reserve anything yet.
    if (event.status === 'PUBLISHED') {
      db.venueBookings.push({
        id: generateId('bok'),
        venueId: event.venueId,
        eventId: event.id,
        startDatetime: event.startDatetime,
        endDatetime: event.endDatetime,
        status: 'ACTIVE',
        createdAt: now
      });
      notify(
        db,
        actor.id,
        'EVENT_PUBLISHED',
        `${event.title} is live`,
        `${venue.name} is reserved and registrations are open.`
      );
    }
    return join(db, event);
  });
};

/** DELETE /api/events/:id — cancels the event and releases its venue. */
const cancelEvent = async (id: string): Promise<EventWithRelations> => {
  await latency();
  return mutate((db) => {
    const actor = requireAuth(db, ['ORGANIZER', 'ADMIN']);
    const event = db.events.find((e) => e.id === id);
    if (!event) throw new ApiError(404, 'This event no longer exists.');
    if (actor.role === 'ORGANIZER' && event.organizerId !== actor.id) {
      throw new ApiError(403, 'You can only cancel events you organise.');
    }

    event.status = 'CANCELLED';
    event.updatedAt = new Date().toISOString();

    // Releasing the booking frees the venue for rebooking.
    db.venueBookings.
    filter((b) => b.eventId === event.id).
    forEach((b) => {
      b.status = 'CANCELLED';
    });

    db.registrations.
    filter((r) => r.eventId === event.id && r.registrationStatus === 'CONFIRMED').
    forEach((r) => {
      r.registrationStatus = 'CANCELLED';
      notify(
        db,
        r.userId,
        'EVENT_CANCELLED',
        `${event.title} has been cancelled`,
        'The organiser cancelled this event. Your registration was released and the venue is free again.'
      );
    });

    return join(db, event);
  });
};

/** GET /api/events/organizer/my */
const myOrganizedEvents = async (): Promise<EventWithRelations[]> => {
  await latency();
  const db = loadDatabase();
  const actor = requireAuth(db, ['ORGANIZER', 'ADMIN']);
  return db.events.
  filter((e) => actor.role === 'ADMIN' ? true : e.organizerId === actor.id).
  sort((a, b) => asDate(a.startDatetime) - asDate(b.startDatetime)).
  map((e) => join(db, e));
};

/* ============================= VENUE ENDPOINTS ============================= */

/** GET /api/venues */
const listVenues = async (): Promise<Venue[]> => {
  await latency(80, 160);
  return loadDatabase().venues;
};

/** GET /api/venues/college/:collegeId */
const venuesByCollege = async (collegeId: string): Promise<Venue[]> => {
  await latency(80, 160);
  return loadDatabase().venues.filter((v) => v.collegeId === collegeId);
};

/**
 * POST /api/venues/check-availability
 * GET  /api/venues/suggestions   (the `suggestions` half of this response)
 */
const checkAvailability = async (params: {
  venueId: string;
  startDatetime: string;
  endDatetime: string;
  excludeEventId?: string;
}): Promise<AvailabilityResult> => {
  await latency(200, 420);
  const db = loadDatabase();
  const { venueId, startDatetime, endDatetime, excludeEventId } = params;
  if (!venueId || !startDatetime || !endDatetime) {
    throw new ApiError(422, 'Venue, start time and end time are all required.');
  }
  if (asDate(endDatetime) <= asDate(startDatetime)) {
    throw new ApiError(422, 'The end time must be after the start time.');
  }

  const conflicts = findVenueConflicts(
    db.venueBookings,
    venueId,
    startDatetime,
    endDatetime,
    excludeEventId
  );

  return {
    available: conflicts.length === 0,
    conflicts: conflicts.map((booking) => {
      const event = db.events.find((e) => e.id === booking.eventId);
      return { booking, event: event ? join(db, event) : null };
    }),
    // Alternatives are only computed when they are needed.
    suggestions: conflicts.length ?
    suggestAlternativeSlots(
      db.venueBookings,
      venueId,
      startDatetime,
      endDatetime,
      excludeEventId
    ) :
    []
  };
};

/** GET /api/venues/suggestions */
const venueSuggestions = async (params: {
  venueId: string;
  startDatetime: string;
  endDatetime: string;
  excludeEventId?: string;
}): Promise<AlternativeSlot[]> => {
  await latency(120, 260);
  const db = loadDatabase();
  return suggestAlternativeSlots(
    db.venueBookings,
    params.venueId,
    params.startDatetime,
    params.endDatetime,
    params.excludeEventId
  );
};

/* ========================== REGISTRATION ENDPOINTS ======================== */

export interface RegisterForEventResult {
  registration: Registration;
  /** SOFT conflicts. Present means "warn", never "blocked". */
  scheduleConflicts: EventWithRelations[];
}

/** POST /api/registrations/events/:id/register */
const registerForEvent = async (eventId: string): Promise<RegisterForEventResult> => {
  await latency(220, 460);
  return mutate((db) => {
    const actor = requireAuth(db, ['STUDENT']);
    const event = db.events.find((e) => e.id === eventId);
    if (!event) throw new ApiError(404, 'This event no longer exists.');
    if (event.status !== 'PUBLISHED') {
      throw new ApiError(400, 'Registrations are not open for this event.');
    }

    const existing = db.registrations.find(
      (r) => r.userId === actor.id && r.eventId === eventId
    );
    if (existing && existing.registrationStatus === 'CONFIRMED') {
      throw new ApiError(409, 'You are already registered for this event.');
    }
    if (asDate(event.registrationDeadline) < Date.now()) {
      throw new ApiError(400, 'The registration deadline for this event has passed.');
    }
    if (event.currentRegistrations >= event.maxCapacity) {
      throw new ApiError(400, 'This event is full. No seats remain.');
    }

    /**
     * SOFT CONFLICT: overlapping registrations are detected and reported, but
     * they never block the registration — the student decides what to attend.
     */
    const conflicts = findScheduleConflicts(db.events, db.registrations, actor.id, event);

    const now = new Date().toISOString();
    let registration: Registration;
    if (existing) {
      existing.registrationStatus = 'CONFIRMED';
      existing.registeredAt = now;
      registration = existing;
    } else {
      registration = {
        id: generateId('reg'),
        userId: actor.id,
        eventId,
        registrationStatus: 'CONFIRMED',
        registeredAt: now
      };
      db.registrations.push(registration);
    }
    event.currentRegistrations += 1;
    event.updatedAt = now;

    const venue = db.venues.find((v) => v.id === event.venueId);
    notify(
      db,
      actor.id,
      'REGISTRATION_CONFIRMED',
      `You're in for ${event.title}`,
      `Seat confirmed at ${venue?.name ?? 'the venue'}. Carry your college ID.`
    );
    if (conflicts.length) {
      notify(
        db,
        actor.id,
        'SCHEDULE_WARNING',
        'Schedule clash on your calendar',
        `${event.title} overlaps with ${conflicts.map((c) => c.title).join(', ')}. Both registrations stay active — you decide which to attend.`
      );
    }

    return {
      registration,
      scheduleConflicts: conflicts.map((e) => join(db, e))
    };
  });
};

/** DELETE /api/registrations/events/:id/register */
const cancelRegistration = async (eventId: string): Promise<void> => {
  await latency();
  mutate((db) => {
    const actor = requireAuth(db, ['STUDENT']);
    const registration = db.registrations.find(
      (r) => r.userId === actor.id && r.eventId === eventId && r.registrationStatus === 'CONFIRMED'
    );
    if (!registration) throw new ApiError(404, 'You are not registered for this event.');
    registration.registrationStatus = 'CANCELLED';
    const event = db.events.find((e) => e.id === eventId);
    if (event) {
      event.currentRegistrations = Math.max(0, event.currentRegistrations - 1);
      notify(
        db,
        actor.id,
        'REGISTRATION_CANCELLED',
        `Registration cancelled — ${event.title}`,
        'Your seat has been released back to the pool.'
      );
    }
  });
};

/** GET /api/registrations/my */
const myRegistrations = async (): Promise<RegistrationWithEvent[]> => {
  await latency();
  const db = loadDatabase();
  const actor = requireAuth(db);
  return db.registrations.
  filter((r) => r.userId === actor.id && r.registrationStatus === 'CONFIRMED').
  map((r) => {
    const event = db.events.find((e) => e.id === r.eventId);
    return event ? { ...r, event: join(db, event) } : null;
  }).
  filter((r): r is RegistrationWithEvent => r !== null).
  sort((a, b) => asDate(a.event.startDatetime) - asDate(b.event.startDatetime));
};

/** GET /api/registrations/events/:id — organiser view of who signed up. */
const eventRegistrations = async (eventId: string): Promise<PublicUser[]> => {
  await latency();
  const db = loadDatabase();
  requireAuth(db, ['ORGANIZER', 'ADMIN']);
  return db.registrations.
  filter((r) => r.eventId === eventId && r.registrationStatus === 'CONFIRMED').
  map((r) => db.users.find((u) => u.id === r.userId)).
  filter((u): u is User => Boolean(u)).
  map(toPublicUser);
};

/* ============================ COLLEGE ENDPOINTS =========================== */

/** GET /api/colleges */
const listColleges = async (): Promise<College[]> => {
  await latency(80, 160);
  return loadDatabase().colleges;
};

/** GET /api/colleges/:id */
const getCollege = async (id: string): Promise<College> => {
  await latency(80, 160);
  const college = loadDatabase().colleges.find((c) => c.id === id);
  if (!college) throw new ApiError(404, 'College not found.');
  return college;
};

/* ========================= NOTIFICATION ENDPOINTS ========================= */

/** GET /api/notifications */
const listNotifications = async (): Promise<Notification[]> => {
  await latency(80, 200);
  const db = loadDatabase();
  const actor = requireAuth(db);
  return db.notifications.
  filter((n) => n.userId === actor.id).
  sort((a, b) => asDate(b.createdAt) - asDate(a.createdAt));
};

/** GET /api/notifications/unread/count */
const unreadCount = async (): Promise<number> => {
  const db = loadDatabase();
  const actor = requireAuth(db);
  return db.notifications.filter((n) => n.userId === actor.id && !n.isRead).length;
};

/** PATCH /api/notifications/:id/read */
const markNotificationRead = async (id: string): Promise<void> => {
  mutate((db) => {
    const actor = requireAuth(db);
    const notification = db.notifications.find((n) => n.id === id && n.userId === actor.id);
    if (notification) notification.isRead = true;
  });
};

/** PATCH /api/notifications/read-all */
const markAllNotificationsRead = async (): Promise<void> => {
  mutate((db) => {
    const actor = requireAuth(db);
    db.notifications.
    filter((n) => n.userId === actor.id).
    forEach((n) => {
      n.isRead = true;
    });
  });
};

/* ============================= ADMIN ENDPOINTS ============================ */

export interface AdminStats {
  colleges: number;
  venues: number;
  students: number;
  organizers: number;
  events: number;
  publishedEvents: number;
  cancelledEvents: number;
  registrations: number;
  fillRate: number;
  registrationsByCollege: Array<{college: College;events: number;registrations: number;}>;
  topEvents: EventWithRelations[];
}

/** GET /api/admin/dashboard */
const adminDashboard = async (): Promise<AdminStats> => {
  await latency();
  const db = loadDatabase();
  requireAuth(db, ['ADMIN']);

  const confirmed = db.registrations.filter((r) => r.registrationStatus === 'CONFIRMED');
  const published = db.events.filter((e) => e.status === 'PUBLISHED');
  const capacity = published.reduce((sum, e) => sum + e.maxCapacity, 0);
  const filled = published.reduce((sum, e) => sum + e.currentRegistrations, 0);

  return {
    colleges: db.colleges.length,
    venues: db.venues.length,
    students: db.users.filter((u) => u.role === 'STUDENT').length,
    organizers: db.users.filter((u) => u.role === 'ORGANIZER').length,
    events: db.events.length,
    publishedEvents: published.length,
    cancelledEvents: db.events.filter((e) => e.status === 'CANCELLED').length,
    registrations: confirmed.length,
    fillRate: capacity ? Math.round(filled / capacity * 100) : 0,
    registrationsByCollege: db.colleges.
    map((college) => {
      const collegeEvents = db.events.filter((e) => e.collegeId === college.id);
      return {
        college,
        events: collegeEvents.length,
        registrations: collegeEvents.reduce((sum, e) => sum + e.currentRegistrations, 0)
      };
    }).
    sort((a, b) => b.registrations - a.registrations),
    topEvents: [...published].
    sort((a, b) => b.currentRegistrations - a.currentRegistrations).
    slice(0, 5).
    map((e) => join(db, e))
  };
};

/** GET /api/admin/users */
const adminUsers = async (): Promise<Array<PublicUser & {college: College | null;registrations: number;}>> => {
  await latency();
  const db = loadDatabase();
  requireAuth(db, ['ADMIN']);
  return db.users.map((u) => ({
    ...toPublicUser(u),
    college: db.colleges.find((c) => c.id === u.collegeId) ?? null,
    registrations: db.registrations.filter(
      (r) => r.userId === u.id && r.registrationStatus === 'CONFIRMED'
    ).length
  }));
};

/** PATCH /api/admin/users/:id/role */
const adminSetUserRole = async (userId: string, role: Role): Promise<void> => {
  await latency();
  mutate((db) => {
    const actor = requireAuth(db, ['ADMIN']);
    if (actor.id === userId) throw new ApiError(400, 'You cannot change your own role.');
    const user = db.users.find((u) => u.id === userId);
    if (!user) throw new ApiError(404, 'User not found.');
    user.role = role;
    user.updatedAt = new Date().toISOString();
    notify(
      db,
      user.id,
      'EVENT_PUBLISHED',
      'Your access level changed',
      `An administrator set your role to ${role.toLowerCase()}.`
    );
  });
};

/** GET /api/admin/events */
const adminEvents = async (): Promise<EventWithRelations[]> => {
  await latency();
  const db = loadDatabase();
  requireAuth(db, ['ADMIN']);
  return db.events.
  map((e) => join(db, e)).
  sort((a, b) => asDate(b.startDatetime) - asDate(a.startDatetime));
};

/* ================================= EXPORT ================================= */

export const api = {
  auth: { register, login, me, logout },
  events: {
    list: listEvents,
    get: getEvent,
    create: createEvent,
    cancel: cancelEvent,
    mine: myOrganizedEvents
  },
  venues: {
    list: listVenues,
    byCollege: venuesByCollege,
    checkAvailability,
    suggestions: venueSuggestions
  },
  registrations: {
    register: registerForEvent,
    cancel: cancelRegistration,
    mine: myRegistrations,
    forEvent: eventRegistrations
  },
  colleges: { list: listColleges, get: getCollege },
  notifications: {
    list: listNotifications,
    unreadCount,
    markRead: markNotificationRead,
    markAllRead: markAllNotificationsRead
  },
  admin: {
    dashboard: adminDashboard,
    users: adminUsers,
    setUserRole: adminSetUserRole,
    events: adminEvents
  },
  system: {
    /** Restores the seeded dataset and signs the current user out. */
    reset: async (): Promise<void> => {
      await latency(200, 300);
      resetDatabase();
      clearToken();
    }
  }
};
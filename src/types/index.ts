/**
 * Domain types — a 1:1 mirror of the Prisma schema in the original spec.
 * All datetimes are ISO-8601 strings (what a REST API would send over the wire).
 */

export type Role = 'STUDENT' | 'ORGANIZER' | 'ADMIN';

export type EventCategory =
'HACKATHON' |
'WORKSHOP' |
'SEMINAR' |
'TECHNICAL' |
'CULTURAL' |
'SPORTS' |
'FEST' |
'COMPETITION' |
'CAREER' |
'ENTREPRENEURSHIP' |
'CLUB_ACTIVITY';

export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED' | 'COMPLETED';

export type RegistrationStatus = 'CONFIRMED' | 'CANCELLED' | 'WAITLISTED';

export type BookingStatus = 'ACTIVE' | 'CANCELLED';

export type NotificationType =
'REGISTRATION_CONFIRMED' |
'REGISTRATION_CANCELLED' |
'EVENT_CANCELLED' |
'SCHEDULE_WARNING' |
'EVENT_PUBLISHED';

export interface College {
  id: string;
  name: string;
  shortName: string;
  address: string;
  city: string;
  website: string;
  logo: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  /** Simulated hash. A real backend would store a bcrypt digest (10 rounds). */
  passwordHash: string;
  phone: string;
  role: Role;
  collegeId: string | null;
  profileImage: string | null;
  createdAt: string;
  updatedAt: string;
}

/** User shape returned by the API — never includes the password hash. */
export type PublicUser = Omit<User, 'passwordHash'>;

export interface Venue {
  id: string;
  collegeId: string;
  name: string;
  location: string;
  capacity: number;
  description: string;
  facilities: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  organizerId: string;
  collegeId: string;
  venueId: string;
  startDatetime: string;
  endDatetime: string;
  registrationDeadline: string;
  maxCapacity: number;
  currentRegistrations: number;
  image: string | null;
  status: EventStatus;
  rules: string;
  requirements: string;
  contactInfo: string;
  createdAt: string;
  updatedAt: string;
}

/** Event joined with its related records, as list/detail endpoints return it. */
export interface EventWithRelations extends Event {
  college: College;
  venue: Venue;
  organizer: PublicUser;
}

export interface Registration {
  id: string;
  userId: string;
  eventId: string;
  registrationStatus: RegistrationStatus;
  registeredAt: string;
}

export interface RegistrationWithEvent extends Registration {
  event: EventWithRelations;
}

export interface VenueBooking {
  id: string;
  venueId: string;
  eventId: string;
  startDatetime: string;
  endDatetime: string;
  status: BookingStatus;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

/** The whole persisted "database". */
export interface Database {
  colleges: College[];
  users: User[];
  venues: Venue[];
  events: Event[];
  registrations: Registration[];
  venueBookings: VenueBooking[];
  notifications: Notification[];
}

/* ------------------------------ conflict types ----------------------------- */

export interface VenueConflict {
  booking: VenueBooking;
  event: EventWithRelations | null;
}

export interface AlternativeSlot {
  startDatetime: string;
  endDatetime: string;
  /** 'SAME_DAY' alternatives are ranked ahead of later days. */
  dayOffset: number;
  label: string;
}

export interface AvailabilityResult {
  available: boolean;
  conflicts: VenueConflict[];
  suggestions: AlternativeSlot[];
}

export interface ScheduleConflict {
  event: EventWithRelations;
  registration: Registration;
}
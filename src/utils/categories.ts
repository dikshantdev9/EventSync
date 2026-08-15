import type { EventCategory, EventStatus, Role } from '../types';

interface CategoryMeta {
  label: string;
  /** Tailwind classes for the category chip. */
  chip: string;
}

export const CATEGORY_META: Record<EventCategory, CategoryMeta> = {
  HACKATHON: { label: 'Hackathon', chip: 'bg-brand-50 text-brand-700' },
  WORKSHOP: { label: 'Workshop', chip: 'bg-accent-50 text-accent-700' },
  SEMINAR: { label: 'Seminar', chip: 'bg-ink-100 text-ink-700' },
  TECHNICAL: { label: 'Technical', chip: 'bg-brand-50 text-brand-700' },
  CULTURAL: { label: 'Cultural', chip: 'bg-accent-50 text-accent-700' },
  SPORTS: { label: 'Sports', chip: 'bg-success-50 text-success-700' },
  FEST: { label: 'Fest', chip: 'bg-warning-50 text-warning-700' },
  COMPETITION: { label: 'Competition', chip: 'bg-brand-50 text-brand-700' },
  CAREER: { label: 'Career', chip: 'bg-ink-100 text-ink-700' },
  ENTREPRENEURSHIP: { label: 'Entrepreneurship', chip: 'bg-warning-50 text-warning-700' },
  CLUB_ACTIVITY: { label: 'Club activity', chip: 'bg-ink-100 text-ink-700' }
};

export const CATEGORY_OPTIONS = Object.entries(CATEGORY_META).map(([value, meta]) => ({
  value: value as EventCategory,
  label: meta.label
}));

export const STATUS_META: Record<EventStatus, {label: string;chip: string;}> = {
  DRAFT: { label: 'Draft', chip: 'bg-ink-100 text-ink-700' },
  PUBLISHED: { label: 'Published', chip: 'bg-success-50 text-success-700' },
  CANCELLED: { label: 'Cancelled', chip: 'bg-danger-50 text-danger-700' },
  COMPLETED: { label: 'Completed', chip: 'bg-ink-100 text-ink-500' }
};

export const ROLE_META: Record<Role, {label: string;home: string;}> = {
  STUDENT: { label: 'Student', home: '/dashboard/student' },
  ORGANIZER: { label: 'Organizer', home: '/dashboard/organizer' },
  ADMIN: { label: 'Admin', home: '/dashboard/admin' }
};
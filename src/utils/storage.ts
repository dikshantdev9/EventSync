import type { Database } from '../types';
import { createSeedDatabase } from '../data/seed';

/**
 * Persistence layer. In the original spec this is PostgreSQL behind Prisma;
 * here the same `Database` object is kept in localStorage so registrations,
 * created events and notifications survive a page reload.
 */

const STORAGE_KEY = 'eventsync.pune.db.v3';

let cache: Database | null = null;

const isDatabase = (value: unknown): value is Database => {
  if (!value || typeof value !== 'object') return false;
  const db = value as Partial<Database>;
  return (
    Array.isArray(db.colleges) &&
    Array.isArray(db.users) &&
    Array.isArray(db.venues) &&
    Array.isArray(db.events) &&
    Array.isArray(db.registrations) &&
    Array.isArray(db.venueBookings) &&
    Array.isArray(db.notifications));

};

export const loadDatabase = (): Database => {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isDatabase(parsed)) {
        cache = parsed;
        return cache;
      }
    }
  } catch {

    // Corrupt or unavailable storage — fall through to a fresh seed.
  }cache = createSeedDatabase();
  persist(cache);
  return cache;
};

export const persist = (db: Database): void => {
  cache = db;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {

    // Storage full or blocked (private mode): keep working in memory only.
  }};

/** Mutate the database through this so every write is persisted atomically. */
export const mutate = <T,>(fn: (db: Database) => T): T => {
  const db = loadDatabase();
  const result = fn(db);
  persist(db);
  return result;
};

export const resetDatabase = (): Database => {
  const fresh = createSeedDatabase();
  persist(fresh);
  return fresh;
};

export const generateId = (prefix: string): string =>
`${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`;
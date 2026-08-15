import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarSearchIcon, SearchIcon, XIcon } from 'lucide-react';
import type { College, EventCategory, EventWithRelations } from '../types';
import { api, type EventSort } from '../api/client';
import { EventCard } from '../components/EventCard';
import { EventCardSkeleton } from '../components/ui/Loading';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Field';
import { CATEGORY_OPTIONS } from '../utils/categories';

const PAGE_SIZE = 9;

export function Events() {
  const [params, setParams] = useSearchParams();
  const [colleges, setColleges] = useState<College[]>([]);
  const [events, setEvents] = useState<EventWithRelations[] | null>(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const search = params.get('search') ?? '';
  const collegeId = params.get('collegeId') ?? '';
  const category = (params.get('category') ?? '') as EventCategory | '';
  const date = params.get('date') ?? '';
  const sort = (params.get('sort') ?? 'date') as EventSort;
  const page = Number(params.get('page') ?? '1');

  const [searchDraft, setSearchDraft] = useState(search);

  useEffect(() => {
    void api.colleges.list().then(setColleges);
  }, []);

  useEffect(() => {
    setSearchDraft(search);
  }, [search]);

  const setParam = useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(params);
      if (value) next.set(key, value);else
      next.delete(key);
      if (key !== 'page') next.delete('page');
      setParams(next, { replace: true });
    },
    [params, setParams]
  );

  useEffect(() => {
    let active = true;
    setEvents(null);
    void api.events.
    list({ search, collegeId, category, date, sort, page, limit: PAGE_SIZE, status: 'PUBLISHED' }).
    then((result) => {
      if (!active) return;
      setEvents(result.data);
      setTotal(result.total);
      setTotalPages(result.totalPages);
    }).
    catch(() => {
      if (active) setEvents([]);
    });
    return () => {
      active = false;
    };
  }, [search, collegeId, category, date, sort, page]);

  const activeFilters = useMemo(
    () => [collegeId, category, date].filter(Boolean).length,
    [collegeId, category, date]
  );

  const clearAll = () => setParams(new URLSearchParams(), { replace: true });

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
          Discover events
        </h1>
        <p className="mt-2 max-w-2xl text-ink-500">
          Everything published across ten Pune campuses — hackathons, workshops, fests, seminars and
          tournaments.
        </p>
      </header>

      <section
        aria-label="Search and filters"
        className="mt-8 rounded-2xl border border-ink-200 bg-white p-4 shadow-card sm:p-5">
        
        <form
          className="flex flex-col gap-3 lg:flex-row lg:items-center"
          onSubmit={(event) => {
            event.preventDefault();
            setParam('search', searchDraft.trim());
          }}>
          
          <div className="relative flex-1">
            <SearchIcon
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500"
              aria-hidden="true" />
            
            <Input
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              placeholder="Search by event, college, organizer or venue"
              aria-label="Search events"
              className="pl-9" />
            
          </div>
          <Button type="submit" className="lg:w-32">
            Search
          </Button>
        </form>

        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Select
            aria-label="Filter by college"
            value={collegeId}
            onChange={(e) => setParam('collegeId', e.target.value)}>
            
            <option value="">All colleges</option>
            {colleges.map((college) =>
            <option key={college.id} value={college.id}>
                {college.shortName}
              </option>
            )}
          </Select>
          <Select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setParam('category', e.target.value)}>
            
            <option value="">All categories</option>
            {CATEGORY_OPTIONS.map((option) =>
            <option key={option.value} value={option.value}>
                {option.label}
              </option>
            )}
          </Select>
          <Input
            type="date"
            aria-label="Filter by date"
            value={date}
            onChange={(e) => setParam('date', e.target.value)} />
          
          <Select
            aria-label="Sort events"
            value={sort}
            onChange={(e) => setParam('sort', e.target.value)}>
            
            <option value="date">Soonest first</option>
            <option value="popular">Most registrations</option>
            <option value="recent">Recently added</option>
          </Select>
        </div>
      </section>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink-700">
          {events === null ? 'Loading events…' : `${total} event${total === 1 ? '' : 's'} found`}
        </p>
        {(activeFilters > 0 || search) &&
        <Button variant="ghost" size="sm" onClick={clearAll}>
            <XIcon className="h-4 w-4" /> Clear filters
          </Button>
        }
      </div>

      {events === null ?
      <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) =>
        <EventCardSkeleton key={index} />
        )}
        </div> :
      events.length === 0 ?
      <div className="mt-4">
          <EmptyState
          icon={CalendarSearchIcon}
          title="No events match those filters"
          description="Try a broader search, a different college, or clear the filters to see everything published across Pune."
          action={
          <Button variant="secondary" onClick={clearAll}>
                Clear all filters
              </Button>
          } />
        
        </div> :

      <>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) =>
          <EventCard key={event.id} event={event} />
          )}
          </div>

          {totalPages > 1 &&
        <nav
          className="mt-10 flex items-center justify-center gap-2"
          aria-label="Pagination">
          
              <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => setParam('page', String(page - 1))}>
            
                Previous
              </Button>
              {Array.from({ length: totalPages }).map((_, index) => {
            const value = index + 1;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setParam('page', String(value))}
                aria-current={value === page ? 'page' : undefined}
                className={`h-9 w-9 rounded-lg text-sm font-bold transition-colors duration-150 ease-emphasis ${
                value === page ?
                'bg-brand-600 text-white' :
                'border border-ink-200 bg-white text-ink-700 hover:bg-ink-50'}`
                }>
                
                    {value}
                  </button>);

          })}
              <Button
            variant="secondary"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setParam('page', String(page + 1))}>
            
                Next
              </Button>
            </nav>
        }
        </>
      }
    </main>);

}
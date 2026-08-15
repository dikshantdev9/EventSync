import { format, formatDistanceToNowStrict, isSameDay } from 'date-fns';

export const formatDate = (iso: string): string => format(new Date(iso), 'EEE, d MMM yyyy');

export const formatDateShort = (iso: string): string => format(new Date(iso), 'd MMM');

export const formatTime = (iso: string): string => format(new Date(iso), 'h:mm a');

export const formatDateTime = (iso: string): string =>
format(new Date(iso), 'd MMM yyyy, h:mm a');

/** "Fri, 21 Aug · 9:00 AM – 5:00 PM" or a cross-day range. */
export const formatEventWindow = (startIso: string, endIso: string): string => {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (isSameDay(start, end)) {
    return `${format(start, 'EEE, d MMM')} · ${format(start, 'h:mm a')} – ${format(end, 'h:mm a')}`;
  }
  return `${format(start, 'd MMM, h:mm a')} → ${format(end, 'd MMM, h:mm a')}`;
};

export const formatDuration = (startIso: string, endIso: string): string => {
  const minutes = Math.round(
    (new Date(endIso).getTime() - new Date(startIso).getTime()) / 60_000
  );
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    const remHours = hours % 24;
    return remHours ? `${days}d ${remHours}h` : `${days} day${days > 1 ? 's' : ''}`;
  }
  if (!hours) return `${rest} min`;
  return rest ? `${hours}h ${rest}m` : `${hours} hour${hours > 1 ? 's' : ''}`;
};

/** "in 3 days" / "closed 2 hours ago" */
export const formatDeadline = (iso: string): string => {
  const target = new Date(iso);
  const distance = formatDistanceToNowStrict(target);
  return target.getTime() < Date.now() ? `closed ${distance} ago` : `closes in ${distance}`;
};

export const isPast = (iso: string): boolean => new Date(iso).getTime() < Date.now();

/** ISO → value accepted by <input type="datetime-local"> (local time, no zone). */
export const toInputValue = (iso: string): string => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** datetime-local value → ISO string. */
export const fromInputValue = (value: string): string => new Date(value).toISOString();
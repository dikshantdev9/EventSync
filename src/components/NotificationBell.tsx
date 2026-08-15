import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangleIcon, BellIcon, CalendarXIcon, CheckCircle2Icon, MegaphoneIcon } from 'lucide-react';
import type { Notification, NotificationType } from '../types';
import { api } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { formatDistanceToNowStrict } from 'date-fns';

const ICONS: Record<NotificationType, {icon: React.ElementType;color: string;}> = {
  REGISTRATION_CONFIRMED: { icon: CheckCircle2Icon, color: 'text-success-600' },
  REGISTRATION_CANCELLED: { icon: CalendarXIcon, color: 'text-ink-500' },
  EVENT_CANCELLED: { icon: CalendarXIcon, color: 'text-danger-600' },
  SCHEDULE_WARNING: { icon: AlertTriangleIcon, color: 'text-warning-600' },
  EVENT_PUBLISHED: { icon: MegaphoneIcon, color: 'text-brand-600' }
};

export function NotificationBell() {
  const { user, dataVersion, refreshData } = useAuth();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notification[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      setItems(await api.notifications.list());
    } catch {
      setItems([]);
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load, dataVersion]);

  useEffect(() => {
    if (!open) return undefined;
    const onClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener('mousedown', onClick);
    return () => window.removeEventListener('mousedown', onClick);
  }, [open]);

  if (!user) return null;

  const unread = items.filter((n) => !n.isRead).length;

  const markAll = async () => {
    await api.notifications.markAllRead();
    refreshData();
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={open}
        className="relative flex h-10 w-10 items-center justify-center rounded-lg text-ink-700 transition-colors duration-150 ease-emphasis hover:bg-ink-100">
        
        <BellIcon className="h-5 w-5" />
        {unread > 0 &&
        <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-danger-600 px-1 text-[10px] font-bold text-white">
            {unread}
          </span>
        }
      </button>

      <AnimatePresence>
        {open &&
        <motion.div
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.98 }}
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          className="absolute right-0 z-40 mt-2 w-[22rem] origin-top-right overflow-hidden rounded-xl border border-ink-200 bg-white shadow-lift">
          
            <div className="flex items-center justify-between border-b border-ink-200 px-4 py-3">
              <p className="text-sm font-bold text-ink-900">Notifications</p>
              {unread > 0 &&
            <button
              type="button"
              onClick={markAll}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              
                  Mark all read
                </button>
            }
            </div>
            <ul className="max-h-80 divide-y divide-ink-100 overflow-y-auto">
              {items.length === 0 &&
            <li className="px-4 py-8 text-center text-sm text-ink-500">
                  Nothing here yet.
                </li>
            }
              {items.map((item) => {
              const { icon: Icon, color } = ICONS[item.type];
              return (
                <li key={item.id}>
                    <button
                    type="button"
                    onClick={async () => {
                      await api.notifications.markRead(item.id);
                      refreshData();
                    }}
                    className={`flex w-full gap-3 px-4 py-3 text-left transition-colors duration-150 ease-emphasis hover:bg-ink-50 ${
                    item.isRead ? '' : 'bg-brand-50/60'}`
                    }>
                    
                      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${color}`} aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-ink-900">{item.title}</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-ink-500">
                          {item.message}
                        </span>
                        <span className="mt-1 block text-[11px] font-medium uppercase tracking-wide text-ink-300">
                          {formatDistanceToNowStrict(new Date(item.createdAt))} ago
                        </span>
                      </span>
                    </button>
                  </li>);

            })}
            </ul>
          </motion.div>
        }
      </AnimatePresence>
    </div>);

}
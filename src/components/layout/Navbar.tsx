import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { CalendarDaysIcon, LogOutIcon, MenuIcon, XIcon } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { ROLE_META } from '../../utils/categories';
import { Button } from '../ui/Button';
import { NotificationBell } from '../NotificationBell';

const linkClass = ({ isActive }: {isActive: boolean;}): string =>
`rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-150 ease-emphasis ${
isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-700 hover:bg-ink-100'}`;


export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardPath = user ? ROLE_META[user.role].home : null;

  const onLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-ink-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <CalendarDaysIcon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-ink-900">
              EventSync
            </span>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-600">
              Pune
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <NavLink to="/events" className={linkClass}>
            Discover events
          </NavLink>
          {dashboardPath &&
          <NavLink to={dashboardPath} className={linkClass}>
              Dashboard
            </NavLink>
          }
          {user?.role === 'ORGANIZER' || user?.role === 'ADMIN' ?
          <NavLink to="/events/new" className={linkClass}>
              Create event
            </NavLink> :
          null}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ?
          <>
              <NotificationBell />
              <div className="flex items-center gap-2.5 rounded-lg border border-ink-200 py-1.5 pl-1.5 pr-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent-600 text-xs font-bold text-white">
                  {user.name.charAt(0)}
                </span>
                <span className="leading-tight">
                  <span className="block max-w-[10rem] truncate text-xs font-bold text-ink-900">
                    {user.name}
                  </span>
                  <span className="block text-[11px] font-medium text-ink-500">
                    {ROLE_META[user.role].label}
                  </span>
                </span>
              </div>
              <Button variant="ghost" size="sm" onClick={onLogout} aria-label="Sign out">
                <LogOutIcon className="h-4 w-4" />
              </Button>
            </> :

          <>
              <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                Sign in
              </Button>
              <Button size="sm" onClick={() => navigate('/register')}>
                Create account
              </Button>
            </>
          }
        </div>

        <div className="flex items-center gap-1 md:hidden">
          {user && <NotificationBell />}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-ink-700 hover:bg-ink-100">
            
            {mobileOpen ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen &&
      <div className="border-t border-ink-200 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            <NavLink to="/events" className={linkClass} onClick={() => setMobileOpen(false)}>
              Discover events
            </NavLink>
            {dashboardPath &&
          <NavLink to={dashboardPath} className={linkClass} onClick={() => setMobileOpen(false)}>
                Dashboard
              </NavLink>
          }
            {(user?.role === 'ORGANIZER' || user?.role === 'ADMIN') &&
          <NavLink to="/events/new" className={linkClass} onClick={() => setMobileOpen(false)}>
                Create event
              </NavLink>
          }
          </nav>
          <div className="mt-3 flex gap-2 border-t border-ink-100 pt-3">
            {user ?
          <Button variant="secondary" size="sm" className="flex-1" onClick={onLogout}>
                <LogOutIcon className="h-4 w-4" /> Sign out {user.name.split(' ')[0]}
              </Button> :

          <>
                <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              onClick={() => {
                setMobileOpen(false);
                navigate('/login');
              }}>
              
                  Sign in
                </Button>
                <Button
              size="sm"
              className="flex-1"
              onClick={() => {
                setMobileOpen(false);
                navigate('/register');
              }}>
              
                  Create account
                </Button>
              </>
          }
          </div>
        </div>
      }
    </header>);

}
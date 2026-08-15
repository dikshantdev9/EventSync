import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import type { Role } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { ROLE_META } from '../utils/categories';
import { LoadingBlock } from './ui/Loading';

interface RouteGuardProps {
  roles: Role[];
  children: React.ReactNode;
}

/** Client-side mirror of the `protect` + `authorize(...roles)` middleware pair. */
export function RouteGuard({ roles, children }: RouteGuardProps) {
  const { user, initialising } = useAuth();
  const location = useLocation();

  if (initialising) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-20">
        <LoadingBlock label="Checking your session…" />
      </div>);

  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!roles.includes(user.role)) {
    return <Navigate to={ROLE_META[user.role].home} replace />;
  }

  return <>{children}</>;
}
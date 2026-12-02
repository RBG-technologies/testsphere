import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  roles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, roles }) => {
  const { user, authLoading, flags } = useApp();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // BUG-021: In DEV, admin route allows non-admin access if bug flag active (never for instructor route)
  const adminBypass = Boolean(flags.auth_admin_endpoint_unprotected) && location.pathname.startsWith('/admin');
  if (roles && !roles.includes(user.role) && !adminBypass) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center" data-testid="unauthorized-page">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8">
          <h1 className="text-2xl font-bold text-red-900">403 — Unauthorized Access</h1>
          <p className="mt-2 text-sm text-red-700">
            Your account role (<span className="font-mono font-semibold">{user.role}</span>) does not have permission to view this page.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};


import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bug,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Shield,
  ShoppingBag,
  ShoppingCart,
  User as UserIcon,
  X,
} from 'lucide-react';
import { API_ORIGIN } from '../api/client';
import { useApp } from '../context/AppContext';

export const Navbar: React.FC = () => {
  const { user, envMeta, flags, cartCount, logoutSession } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const envBadgeStyles = {
    DEV: 'bg-orange-500 text-white border-orange-600',
    QA: 'bg-blue-600 text-white border-blue-700',
    UAT: 'bg-emerald-600 text-white border-emerald-700',
  }[envMeta.env];

  const handleLogout = async () => {
    await logoutSession();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  // BUG-007: In DEV, mobile header nav refuses to collapse and overflows horizontally
  const mobileOverflowBug = Boolean(flags.ui_mobile_header_overflow);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className={`flex h-16 items-center justify-between gap-4 ${mobileOverflowBug ? 'overflow-visible' : ''}`}>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/"
              className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900"
              data-testid="brand-logo"
            >
              <img
                src="/rbg-logo.png"
                alt="RBG technologies logo"
                className="h-9 w-9 rounded-full object-cover shadow-sm"
              />
              <span>RBG technologies</span>
            </Link>

            <span
              data-testid="env-badge"
              title={envMeta.displayName}
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold tracking-wider uppercase shadow-sm ${envBadgeStyles}`}
            >
              {envMeta.env}
            </span>
          </div>

          <nav
            aria-label="Primary navigation"
            className={
              mobileOverflowBug
                ? 'flex items-center gap-2 whitespace-nowrap'
                : 'hidden md:flex items-center gap-1'
            }
          >
            <NavLink to="/dashboard" className={navLinkClass} data-testid="nav-dashboard">
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </NavLink>
            <NavLink to="/products" className={navLinkClass} data-testid="nav-products">
              <Package className="h-4 w-4" />
              Products
            </NavLink>
            {user && (
              <NavLink to="/orders" className={navLinkClass} data-testid="nav-orders">
                Orders
              </NavLink>
            )}
            {user && ['qa_tester', 'developer', 'admin', 'instructor'].includes(user.role) && (
              <NavLink to="/defects" className={navLinkClass} data-testid="nav-defects">
                <Bug className="h-4 w-4" />
                Defects
              </NavLink>
            )}
            {user && user.role === 'admin' && (
              <NavLink to="/admin" className={navLinkClass} data-testid="nav-admin">
                <Shield className="h-4 w-4" />
                Admin
              </NavLink>
            )}
            {user && user.role === 'instructor' && (
              <NavLink to="/instructor/bugs" className={navLinkClass} data-testid="nav-instructor-bugs">
                <Shield className="h-4 w-4 text-purple-600" />
                Bug Lab
              </NavLink>
            )}
            <a
              href={`${API_ORIGIN}/api/docs`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              data-testid="nav-swagger"
            >
              API Docs
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/cart"
              aria-label="Shopping cart"
              data-testid="nav-cart"
              className="relative inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ShoppingCart className="h-4 w-4 text-indigo-600" />
              <span className="hidden sm:inline">Cart</span>
              <span
                data-testid="cart-badge"
                className="inline-flex min-w-5 h-5 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-xs font-semibold text-white"
              >
                {cartCount}
              </span>
            </Link>

            {user ? (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/profile"
                  data-testid="nav-profile"
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <UserIcon className="h-4 w-4 text-slate-500" />
                  <span className="max-w-[140px] truncate">{user.fullName}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  data-testid="logout-button"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-200"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/login"
                  data-testid="nav-login"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  data-testid="nav-register"
                  className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Register
                </Link>
              </div>
            )}

            {!mobileOverflowBug && (
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle menu"
                data-testid="mobile-menu-toggle"
                className="md:hidden inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            )}
          </div>
        </div>

        {mobileOpen && !mobileOverflowBug && (
          <div className="md:hidden border-t border-slate-200 py-3 space-y-1">
            <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
              Dashboard
            </Link>
            <Link to="/products" onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
              Products
            </Link>
            {user && (
              <Link to="/orders" onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                Orders
              </Link>
            )}
            {user && ['qa_tester', 'developer', 'admin', 'instructor'].includes(user.role) && (
              <Link to="/defects" onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                Defects
              </Link>
            )}
            {user && user.role === 'admin' && (
              <Link to="/admin" onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                Admin Panel
              </Link>
            )}
            {user && user.role === 'instructor' && (
              <Link to="/instructor/bugs" onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-medium text-purple-700 hover:bg-purple-50">
                Instructor Bug Lab
              </Link>
            )}
            <a
              href={`${API_ORIGIN}/api/docs`}
              target="_blank"
              rel="noreferrer"
              className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Swagger API Docs
            </a>
            {user ? (
              <>
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                  Profile ({user.fullName})
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void handleLogout();
                  }}
                  className="w-full text-left rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700">
                  Sign In
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1 text-center rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white">
                  Register
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};


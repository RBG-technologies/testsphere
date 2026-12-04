import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  BookOpen,
  Boxes,
  Bug,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Code2,
  Cpu,
  FlaskConical,
  Globe,
  Info,
  Layers,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Package,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  TrendingUp,
  User as UserIcon,
  X,
} from 'lucide-react';
import { API_BASE_URL } from '../api/client';
import { useApp } from '../context/AppContext';
import { AppEnvironment } from '../types';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, envMeta, targetEnv, setTargetEnv, activeEnvConfig, flags, cartCount, toasts, removeToast, logoutSession } =
    useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const envBadgeStyles =
    targetEnv === 'QA'
      ? 'bg-blue-600 text-white border-blue-700'
      : targetEnv === 'UAT'
        ? 'bg-emerald-600 text-white border-emerald-700'
        : 'bg-orange-500 text-white border-orange-600';

  const mobileOverflowBug = Boolean(flags.ui_mobile_header_overflow);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
      isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  const subNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
      isActive ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
    }`;

  const handleLogout = async () => {
    await logoutSession();
    navigate('/login');
  };

  const showDefectsLink = user && ['qa_tester', 'developer', 'admin', 'instructor'].includes(user.role);
  const showAdminLink = user && ['admin', 'instructor'].includes(user.role);
  const showInstructorLink = user && user.role === 'instructor';

  const pathSegments = location.pathname.split('/').filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div
          className={`mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 ${
            mobileOverflowBug ? 'overflow-x-visible' : ''
          }`}
        >
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/"
              className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900"
              data-testid="brand-logo"
            >
              <img
                src="/rbg-logo.png"
                alt="RBG technologies logo"
                className="h-9 w-9 rounded-full object-cover shadow-sm ring-1 ring-slate-200"
              />
              <span className="hidden sm:inline">RBG technologies</span>
            </Link>

            <span
              data-testid="env-badge"
              title={activeEnvConfig.description}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold tracking-wider shadow-sm ${envBadgeStyles}`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-white/90" />
              {targetEnv}
            </span>

            {/* Global Environment Switcher */}
            <div
              role="group"
              aria-label="Target Environment Switcher"
              data-testid="global-env-switcher"
              className="hidden lg:inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-bold"
            >
              {(['DEV', 'QA', 'UAT'] as AppEnvironment[]).map((env) => {
                const active = targetEnv === env;
                const activeColor =
                  env === 'DEV'
                    ? 'bg-orange-500 text-white'
                    : env === 'QA'
                      ? 'bg-blue-600 text-white'
                      : 'bg-emerald-600 text-white';
                return (
                  <button
                    key={env}
                    type="button"
                    onClick={() => setTargetEnv(env)}
                    data-testid={`switch-env-${env}`}
                    className={`rounded-md px-2 py-0.5 transition ${
                      active ? activeColor : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {env}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Navigation */}
          <nav
            aria-label="Primary Navigation"
            className={`${
              mobileOverflowBug
                ? 'flex items-center gap-1 flex-nowrap whitespace-nowrap'
                : 'hidden md:flex items-center gap-1'
            }`}
          >
            <NavLink to="/dashboard" className={navLinkClass} data-testid="nav-dashboard">
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </NavLink>
            <NavLink to="/products" className={navLinkClass} data-testid="nav-products">
              <Package className="h-4 w-4" />
              Products
            </NavLink>
            <NavLink to="/orders" className={navLinkClass} data-testid="nav-orders">
              <ClipboardList className="h-4 w-4" />
              Orders
            </NavLink>
            {showDefectsLink && (
              <NavLink to="/defects" className={navLinkClass} data-testid="nav-defects">
                <Bug className="h-4 w-4" />
                Defects
              </NavLink>
            )}
            {showAdminLink && (
              <NavLink to="/admin" className={navLinkClass} data-testid="nav-admin">
                <ShieldCheck className="h-4 w-4" />
                Admin
              </NavLink>
            )}
            {showInstructorLink && (
              <NavLink to="/instructor/bugs" className={navLinkClass} data-testid="nav-instructor">
                <ShieldAlert className="h-4 w-4 text-amber-600" />
                Bug Control
              </NavLink>
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/cart"
              data-testid="nav-cart"
              aria-label={`Shopping cart with ${cartCount} items`}
              className="relative inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ShoppingCart className="h-4 w-4 text-indigo-600" />
              <span className="hidden sm:inline">Cart</span>
              <span
                data-testid="cart-badge-count"
                className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-indigo-600 px-1.5 text-xs font-bold text-white"
              >
                {cartCount}
              </span>
            </Link>

            {user ? (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/profile"
                  data-testid="nav-profile"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <UserIcon className="h-4 w-4 text-slate-500" />
                  <span className="max-w-[100px] truncate">{user.fullName.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  data-testid="logout-button"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-200"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                data-testid="nav-login"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
              >
                <LogIn className="h-4 w-4" />
                Sign In
              </Link>
            )}

            {!mobileOverflowBug && (
              <button
                type="button"
                aria-label="Toggle mobile menu"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            )}
          </div>
        </div>

        {/* Playground Navigation Bar */}
        <div className="border-t border-slate-100 bg-slate-50/90">
          <div className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto px-4 py-1.5 sm:px-6 lg:px-8">
            <NavLink to="/environments" className={subNavLinkClass} data-testid="nav-environments">
              <Globe className="h-3.5 w-3.5" />
              Environments
            </NavLink>
            <NavLink to="/apps" className={subNavLinkClass} data-testid="nav-apps">
              <Layers className="h-3.5 w-3.5" />
              Practice Apps
            </NavLink>
            <NavLink to="/elements" className={subNavLinkClass} data-testid="nav-elements">
              <Boxes className="h-3.5 w-3.5" />
              Elements Playground
            </NavLink>
            <NavLink to="/advanced" className={subNavLinkClass} data-testid="nav-advanced">
              <Cpu className="h-3.5 w-3.5" />
              Advanced Automation
            </NavLink>
            <NavLink to="/api-playground" className={subNavLinkClass} data-testid="nav-api-playground">
              <Code2 className="h-3.5 w-3.5" />
              API Playground
            </NavLink>
            <NavLink to="/learning-center" className={subNavLinkClass} data-testid="nav-learning-center">
              <BookOpen className="h-3.5 w-3.5" />
              Learning Center
            </NavLink>
            <NavLink to="/assignments" className={subNavLinkClass} data-testid="nav-assignments">
              <FlaskConical className="h-3.5 w-3.5" />
              Assignments
            </NavLink>
            <NavLink to="/challenges" className={subNavLinkClass} data-testid="nav-challenges">
              <ClipboardCheck className="h-3.5 w-3.5" />
              Challenges
            </NavLink>
            <NavLink to="/assessments" className={subNavLinkClass} data-testid="nav-assessments">
              <Award className="h-3.5 w-3.5" />
              Assessments
            </NavLink>
            <NavLink to="/progress" className={subNavLinkClass} data-testid="nav-progress">
              <TrendingUp className="h-3.5 w-3.5" />
              My Progress
            </NavLink>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && !mobileOverflowBug && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <span className="text-xs font-semibold text-slate-500">Environment:</span>
              {(['DEV', 'QA', 'UAT'] as AppEnvironment[]).map((env) => (
                <button
                  key={env}
                  type="button"
                  onClick={() => setTargetEnv(env)}
                  className={`rounded px-2.5 py-1 text-xs font-bold ${
                    targetEnv === env ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {env}
                </button>
              ))}
            </div>
            <NavLink to="/dashboard" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
              Dashboard
            </NavLink>
            <NavLink to="/products" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
              Products
            </NavLink>
            <NavLink to="/orders" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
              Orders
            </NavLink>
            <NavLink to="/profile" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
              Profile
            </NavLink>
            {showDefectsLink && (
              <NavLink to="/defects" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
                Defect Tracker
              </NavLink>
            )}
            {showAdminLink && (
              <NavLink to="/admin" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
                Admin
              </NavLink>
            )}
            {showInstructorLink && (
              <NavLink to="/instructor/bugs" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
                Bug Control
              </NavLink>
            )}
          </div>
        )}
      </header>

      {/* Breadcrumbs */}
      {pathSegments.length > 0 && (
        <div className="border-b border-slate-200/70 bg-white/70">
          <nav
            aria-label="Breadcrumb"
            data-testid="breadcrumb-nav"
            className="mx-auto flex max-w-7xl items-center gap-1.5 px-4 py-2 text-xs text-slate-500 sm:px-6 lg:px-8"
          >
            <Link to="/" className="hover:text-indigo-600 font-medium">
              Home
            </Link>
            {pathSegments.map((seg, idx) => {
              const href = '/' + pathSegments.slice(0, idx + 1).join('/');
              const isLast = idx === pathSegments.length - 1;
              return (
                <React.Fragment key={href}>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  {isLast ? (
                    <span className="font-semibold text-slate-800 capitalize">{seg.replace(/-/g, ' ')}</span>
                  ) : (
                    <Link to={href} className="hover:text-indigo-600 capitalize">
                      {seg.replace(/-/g, ' ')}
                    </Link>
                  )}
                </React.Fragment>
              );
            })}
            <span className="ml-auto hidden sm:inline text-[11px] text-slate-500" data-testid="active-env-notice">
              {activeEnvConfig.scenarioNotice}
            </span>
          </nav>
        </div>
      )}

      {/* Toast Notifications */}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            data-testid={`toast-${t.type}`}
            className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border px-4 py-3 shadow-lg text-sm font-medium ${
              t.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : t.type === 'error'
                  ? 'border-red-200 bg-red-50 text-red-900'
                  : t.type === 'warning'
                    ? 'border-amber-200 bg-amber-50 text-amber-900'
                    : 'border-indigo-200 bg-indigo-50 text-indigo-900'
            }`}
          >
            {t.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-emerald-600" />
            ) : t.type === 'error' ? (
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-600" />
            ) : (
              <Info className="h-4 w-4 mt-0.5 shrink-0 text-indigo-600" />
            )}
            <span className="flex-1">{t.text}</span>
            <button
              type="button"
              onClick={() => removeToast(t.id)}
              aria-label="Dismiss notification"
              className="opacity-60 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 mt-12">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <img
              src="/rbg-logo.png"
              alt="RBG technologies logo"
              className="h-5 w-5 rounded-full object-cover"
            />
            <span className="font-semibold text-slate-700">RBG technologies Playwright Automation Playground</span>
            <span>•</span>
            <span>Active Target: {targetEnv} (Server: {envMeta.env})</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={`${API_BASE_URL}/docs`}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-indigo-600 hover:underline"
            >
              Swagger API Docs
            </a>
            <Link to="/elements" className="hover:text-slate-800">
              Elements
            </Link>
            <Link to="/apps" className="hover:text-slate-800">
              Practice Apps
            </Link>
            <Link to="/learning-center" className="hover:text-slate-800">
              Learning Center
            </Link>
            <Link to="/defects" className="hover:text-slate-800">
              Defect Tracker
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, Lock, Mail, User as UserIcon } from 'lucide-react';
import { apiRequest, ApiError } from '../api/client';
import { useApp } from '../context/AppContext';
import { User } from '../types';

type AuthMode = 'login' | 'register' | 'forgot' | 'reset';

export const AuthPage: React.FC<{ mode: AuthMode }> = ({ mode }) => {
  const { loginSession, addToast, flags, envMeta } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [generatedToken, setGeneratedToken] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fillDemoAccount = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMsg('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // BUG-001: Login button ignores click when email has leading/trailing spaces
    if (flags.ui_login_space_ignore && email !== email.trim()) {
      return;
    }

    if (!email.trim() || !password) {
      setErrorMsg('Email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password, rememberMe }),
        skipAuthRedirect: true,
      });
      await loginSession(res.token, res.user, rememberMe);
      addToast('success', `Welcome back, ${res.user.fullName}!`);
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Login failed.';
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, fullName, phone }),
        skipAuthRedirect: true,
      });
      addToast('success', 'Account created! Please sign in.');
      navigate('/login');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Registration failed.';
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ resetToken: string; message: string }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
        skipAuthRedirect: true,
      });
      setGeneratedToken(res.resetToken);
      addToast('info', res.message);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to generate reset token.';
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token: resetToken, newPassword: password }),
        skipAuthRedirect: true,
      });
      addToast('success', 'Password reset successfully! Please log in.');
      navigate('/login');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Password reset failed.';
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <img
            src="/rbg-logo.png"
            alt="RBG technologies logo"
            className="mx-auto mb-3 h-14 w-14 rounded-full object-cover shadow-md ring-2 ring-indigo-100"
          />
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            RBG technologies • {envMeta.env}
          </span>
          <h1 className="mt-3 text-2xl font-bold text-slate-900">
            {mode === 'login' && 'Sign in to RBG technologies'}
            {mode === 'register' && 'Create a Practice Account'}
            {mode === 'forgot' && 'Forgot Password'}
            {mode === 'reset' && 'Reset Your Password'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {mode === 'login' && 'Enter your credentials to access storefront & QA workflows.'}
            {mode === 'register' && 'Register a new customer account with validation rules.'}
            {mode === 'forgot' && 'Generate a simulated password reset token.'}
            {mode === 'reset' && 'Apply your reset token and choose a new password.'}
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            data-testid="auth-error"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {errorMsg}
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4" noValidate>
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <div className="relative mt-1">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-testid="login-email"
                  placeholder="customer@testsphere.com"
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  data-testid="login-password"
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-10 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  data-testid="toggle-password-visibility"
                  className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  data-testid="login-remember"
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Remember me
              </label>
              <Link to="/forgot-password" className="font-medium text-indigo-600 hover:underline">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={submitting}
              data-testid="login-button"
              className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>

            <p className="text-center text-sm text-slate-600">
              New to RBG technologies?{' '}
              <Link to="/register" className="font-semibold text-indigo-600 hover:underline">
                Create an account
              </Link>
            </p>

            {/* Demo Test Accounts (excludes hidden instructor credentials) */}
            <div className="mt-6 border-t border-slate-200 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Demo Practice Accounts (Click to Autofill)
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => fillDemoAccount('customer@testsphere.com', 'Customer@123')}
                  data-testid="demo-customer-btn"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-left hover:bg-slate-100"
                >
                  <div className="font-semibold text-slate-800">Customer</div>
                  <div className="text-slate-500 truncate">customer@testsphere.com</div>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('tester@testsphere.com', 'Tester@123')}
                  data-testid="demo-tester-btn"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-left hover:bg-slate-100"
                >
                  <div className="font-semibold text-slate-800">QA Tester</div>
                  <div className="text-slate-500 truncate">tester@testsphere.com</div>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('developer@testsphere.com', 'Developer@123')}
                  data-testid="demo-developer-btn"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-left hover:bg-slate-100"
                >
                  <div className="font-semibold text-slate-800">Developer</div>
                  <div className="text-slate-500 truncate">developer@testsphere.com</div>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('admin@testsphere.com', 'Admin@123')}
                  data-testid="demo-admin-btn"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-left hover:bg-slate-100"
                >
                  <div className="font-semibold text-slate-800">Admin</div>
                  <div className="text-slate-500 truncate">admin@testsphere.com</div>
                </button>
              </div>
            </div>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-4" noValidate>
            <div>
              <label htmlFor="register-name" className="block text-sm font-medium text-slate-700">
                Full Name
              </label>
              <div className="relative mt-1">
                <UserIcon className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  id="register-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  data-testid="register-name"
                  placeholder="Alex Rivera"
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="register-email" className="block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <input
                id="register-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid="register-email"
                placeholder="alex@example.com"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="register-phone" className="block text-sm font-medium text-slate-700">
                Phone Number (Optional)
              </label>
              <input
                id="register-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                data-testid="register-phone"
                placeholder="+91 98450 11045"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="register-password" className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                id="register-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid="register-password"
                placeholder="Min 8 chars, upper, lower, number"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              data-testid="register-button"
              className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? 'Creating Account...' : 'Register'}
            </button>

            <p className="text-center text-sm text-slate-600">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-indigo-600 hover:underline">
                Sign In
              </Link>
            </p>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgot} className="space-y-4">
            <div>
              <label htmlFor="forgot-email" className="block text-sm font-medium text-slate-700">
                Account Email
              </label>
              <input
                id="forgot-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid="forgot-email"
                placeholder="customer@testsphere.com"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              data-testid="forgot-submit-button"
              className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Generate Reset Token
            </button>

            {generatedToken && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm">
                <p className="font-semibold text-emerald-900">Simulated Reset Token:</p>
                <p className="mt-1 font-mono text-base font-bold text-emerald-700" data-testid="generated-reset-token">
                  {generatedToken}
                </p>
                <Link
                  to="/reset-password"
                  className="mt-2 inline-block font-semibold text-indigo-600 hover:underline"
                >
                  Proceed to Reset Password →
                </Link>
              </div>
            )}
            <p className="text-center text-sm">
              <Link to="/login" className="text-indigo-600 hover:underline">
                Back to Sign In
              </Link>
            </p>
          </form>
        )}

        {mode === 'reset' && (
          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <label htmlFor="reset-token" className="block text-sm font-medium text-slate-700">
                Reset Token
              </label>
              <div className="relative mt-1">
                <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  id="reset-token"
                  type="text"
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  data-testid="reset-token-input"
                  placeholder="RST-XXXXXXXX"
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label htmlFor="reset-password" className="block text-sm font-medium text-slate-700">
                New Password
              </label>
              <input
                id="reset-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid="reset-new-password"
                placeholder="Min 8 chars, upper, lower, number"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              data-testid="reset-password-button"
              className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Reset Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

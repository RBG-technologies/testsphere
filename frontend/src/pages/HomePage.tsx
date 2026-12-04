import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Layers, ShieldCheck, Sparkles, Terminal } from 'lucide-react';
import { apiRequest, formatINR, resolveAssetUrl } from '../api/client';
import { useApp } from '../context/AppContext';
import { Product } from '../types';

export const HomePage: React.FC = () => {
  const { envMeta } = useApp();
  const [featured, setFeatured] = useState<Product[]>([]);

  useEffect(() => {
    apiRequest<{ items: Product[] }>('/products?limit=4&sort=popularity')
      .then((res) => setFeatured(res.items))
      .catch(() => undefined);
  }, []);

  const envBannerStyle = {
    DEV: 'border-orange-200 bg-orange-50 text-orange-900',
    QA: 'border-blue-200 bg-blue-50 text-blue-900',
    UAT: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  }[envMeta.env];

  return (
    <div className="space-y-12">
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 px-6 py-14 text-white shadow-xl sm:px-12">
        <div className="mx-auto max-w-4xl text-center">
          <img
            src="/rbg-logo.png"
            alt="RBG technologies logo"
            className="mx-auto mb-4 h-20 w-20 rounded-full object-cover shadow-lg ring-2 ring-indigo-400/40"
          />
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-200">
            <Sparkles className="h-4 w-4" />
            RBG technologies — QA Automation Practice Platform
          </div>
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Practice End-to-End &amp; API Testing on a Production-Style E-Commerce App
          </h1>
          <p className="mt-4 text-base text-slate-300 sm:text-lg">
            Explore realistic multi-environment workflows across <strong className="text-white">DEV</strong>,{' '}
            <strong className="text-white">QA</strong>, and <strong className="text-white">UAT</strong> using Playwright
            with TypeScript, REST APIs, and full defect lifecycle management.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/elements"
              data-testid="hero-playground-button"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:bg-indigo-400"
            >
              Open Elements Playground <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/products"
              data-testid="hero-shop-button"
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-400/50 bg-indigo-900/50 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-800/60"
            >
              Browse Storefront
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800/70 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              View Dashboard
            </Link>
          </div>
        </div>
      </section>

      <section className={`rounded-2xl border p-5 ${envBannerStyle}`} data-testid="env-info-banner">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide">
              Active Environment: {envMeta.env} — {envMeta.displayName}
            </p>
            <p className="text-sm mt-1 opacity-90">{envMeta.description}</p>
          </div>
          <div className="text-xs font-mono bg-white/70 rounded-lg px-3 py-2 border border-current/20">
            Session Timeout: {envMeta.sessionTimeoutMinutes}m | Debug: {envMeta.debugLogging ? 'ON' : 'OFF'}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <Layers className="h-8 w-8 text-indigo-600" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">9 Full E-Commerce Modules</h2>
          <p className="mt-2 text-sm text-slate-600">
            Authentication, Dashboard, Catalog &amp; Filters, Cart &amp; Coupons, Checkout, Simulated Payments, Order
            Tracking, User Profile, and Admin Panel.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <Terminal className="h-8 w-8 text-blue-600" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">Playwright &amp; REST API Ready</h2>
          <p className="mt-2 text-sm text-slate-600">
            Deterministic test data, semantic HTML, accessible form labels, stable{' '}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">data-testid</code> attributes, and OpenAPI/Swagger
            documentation.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <ShieldCheck className="h-8 w-8 text-emerald-600" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">Defect Lifecycle Workflow</h2>
          <p className="mt-2 text-sm text-slate-600">
            Log bug reports with severity, steps to reproduce, and screenshots, then transition defects through triage,
            developer fix, QA retest, and closure.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" data-testid="home-playground-hub">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Playwright Automation Testing Playground</h2>
            <p className="text-xs text-slate-600">Explore interactive modules across DEV, QA &amp; UAT environments.</p>
          </div>
          <Link to="/learning-center" className="text-xs font-semibold text-indigo-600 hover:underline">
            View Playwright Curriculum &rarr;
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 text-xs">
          {[
            { to: '/environments', title: 'Environments', sub: 'DEV • QA • UAT' },
            { to: '/apps', title: '8 Practice Apps', sub: 'Banking, HR, Travel...' },
            { to: '/elements', title: 'Elements Lab', sub: 'Inputs to Shadow DOM' },
            { to: '/advanced', title: '20 Scenarios', sub: 'Flaky, Delays & DOM' },
            { to: '/api-playground', title: 'API Testing', sub: 'REST Builder & Mocks' },
            { to: '/assessments', title: 'Assessments', sub: 'Graded Quizzes & Progress' },
          ].map((card) => (
            <Link
              key={card.to}
              to={card.to}
              className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 transition hover:border-indigo-300 hover:bg-indigo-50/40"
            >
              <p className="font-bold text-slate-900">{card.title}</p>
              <p className="mt-0.5 text-[11px] text-slate-500">{card.sub}</p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Featured Products</h2>
          <Link to="/products" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
            View all 30 products &rarr;
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <Link
              key={product.id}
              to={`/products/${product.id}`}
              className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md"
              data-testid={`featured-product-${product.id}`}
            >
              <img
                src={resolveAssetUrl(product.imageUrl)}
                alt={product.name}
                className="h-44 w-full rounded-xl object-cover bg-slate-100"
              />
              <p className="mt-3 text-xs font-medium text-indigo-600">{product.categoryName}</p>
              <h3 className="mt-1 font-semibold text-slate-900 group-hover:text-indigo-600 line-clamp-1">
                {product.name}
              </h3>
              <p className="mt-2 text-lg font-bold text-slate-900">{formatINR(product.price)}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          Predefined Demo Accounts for QA Practice
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
            <p className="font-bold text-slate-800">Customer</p>
            <p className="font-mono text-slate-600 mt-1">customer@testsphere.com</p>
            <p className="font-mono text-slate-500">Customer@123</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
            <p className="font-bold text-slate-800">QA Tester</p>
            <p className="font-mono text-slate-600 mt-1">tester@testsphere.com</p>
            <p className="font-mono text-slate-500">Tester@123</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
            <p className="font-bold text-slate-800">Developer</p>
            <p className="font-mono text-slate-600 mt-1">developer@testsphere.com</p>
            <p className="font-mono text-slate-500">Developer@123</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
            <p className="font-bold text-slate-800">Admin</p>
            <p className="font-mono text-slate-600 mt-1">admin@testsphere.com</p>
            <p className="font-mono text-slate-500">Admin@123</p>
          </div>
        </div>
      </section>
    </div>
  );
};


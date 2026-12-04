import React from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  GraduationCap,
  HeartPulse,
  Landmark,
  Plane,
  ShoppingBag,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const APPS = [
  {
    key: 'ecommerce',
    title: '1. E-commerce Storefront',
    route: '/products',
    icon: ShoppingBag,
    badge: 'Preserved + Wishlist',
    description:
      'Complete 9-module retail storefront: Catalog search/filters, Shopping Cart, Checkout, Simulated Payment, Orders, Profile, Wishlist & Admin.',
    highlights: ['30 INR Products', 'Coupons & GST', 'Order Tracking & Returns'],
  },
  {
    key: 'banking',
    title: '2. RBG NetBanking Portal',
    route: '/apps/banking',
    icon: Landmark,
    badge: 'Env Transfer Limits',
    description:
      'Simulated PIN unlock, Savings account balance in INR, Beneficiary CRUD, Fund Transfer confirmation, and Mini Statement filter.',
    highlights: ['ENV Max Transfer Cap', 'Beneficiary CRUD', 'Transaction Statement'],
  },
  {
    key: 'hr',
    title: '3. HR Management System',
    route: '/apps/hr',
    icon: Briefcase,
    badge: 'Leave Rules per Env',
    description:
      'Employee directory, department budgets, add/edit/delete employees, attendance marking, and leave application approval workflow.',
    highlights: ['DEV Auto-Approve Leave', 'Attendance Toggle', 'Department Directory'],
  },
  {
    key: 'students',
    title: '4. Student Management System',
    route: '/apps/students',
    icon: GraduationCap,
    badge: 'Grades & Attendance',
    description:
      'Enroll students, assign courses & batches, update attendance %, record marks/grades, and attach simulated documents.',
    highlights: ['Course Allocation', 'Marks & Grade Entry', 'Document Simulation'],
  },
  {
    key: 'travel',
    title: '5. Travel & Seat Booking',
    route: '/apps/travel',
    icon: Plane,
    badge: 'Interactive Seat Map',
    description:
      'Search Indian routes, choose dates and passengers, pick seats interactively on an SVG/grid seat map, and confirm bookings.',
    highlights: ['Live Seat Grid', 'Environment Fares', 'Booking History & Cancel'],
  },
  {
    key: 'healthcare',
    title: '6. Healthcare Clinic (Fictional)',
    route: '/apps/healthcare',
    icon: HeartPulse,
    badge: 'Fictional Practice Data',
    description:
      'Fictional patient registration, specialist doctor directory, time slot selection, appointment booking/cancellation, and visit logs.',
    highlights: ['Slot Availability', 'Appointment Cancel', 'Fictional Patient Records'],
  },
  {
    key: 'food',
    title: '7. Food Ordering App',
    route: '/apps/food',
    icon: UtensilsCrossed,
    badge: 'Cart + Live Status',
    description:
      'Browse local restaurants, filter dishes, manage food cart quantities in INR, select delivery address, and track live order stages.',
    highlights: ['Multi-item Food Cart', 'Order Stage Stepper', 'Menu Search'],
  },
  {
    key: 'crm',
    title: '8. Sales & Lead CRM',
    route: '/apps/crm',
    icon: Building2,
    badge: 'Lead Pipeline',
    description:
      'Manage enterprise B2B customers, move leads through qualification stages, schedule follow-ups, and log CRM call notes.',
    highlights: ['Customer CRUD', 'Pipeline Stage Flow', 'Follow-up Scheduling'],
  },
];

export const AppsHubPage: React.FC = () => {
  const { targetEnv, activeEnvConfig } = useApp();

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-800">
              Environment: {targetEnv}
            </span>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">
              8 Real-World Practice Applications
            </h1>
            <p className="mt-1 text-sm text-slate-600">{activeEnvConfig.scenarioNotice}</p>
          </div>
          <Link
            to="/environments"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Compare Env Rules
          </Link>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {APPS.map((app) => {
          const Icon = app.icon;
          return (
            <article
              key={app.key}
              data-testid={`app-card-${app.key}`}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="rounded-xl bg-brand-50 p-2.5 text-brand-700">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                  {app.badge}
                </span>
              </div>
              <h2 className="mt-4 text-base font-bold text-slate-900">{app.title}</h2>
              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600">{app.description}</p>
              <ul className="mt-3 space-y-1 text-[11px] text-slate-500">
                {app.highlights.map((h) => (
                  <li key={h}>• {h}</li>
                ))}
              </ul>
              <Link
                to={app.route}
                data-testid={`open-app-${app.key}`}
                className="mt-4 inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
              >
                Open Application &rarr;
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
};

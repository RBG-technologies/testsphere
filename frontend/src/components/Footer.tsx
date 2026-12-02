import React from 'react';
import { Link } from 'react-router-dom';
import { API_ORIGIN } from '../api/client';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { envMeta } = useApp();
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              RBG technologies — QA Automation Practice Platform ({envMeta.env})
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Built for Playwright TypeScript E2E &amp; API Testing across DEV, QA, and UAT environments.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-slate-600">
            <Link to="/products" className="hover:text-indigo-600">
              Catalog
            </Link>
            <Link to="/dashboard" className="hover:text-indigo-600">
              Dashboard
            </Link>
            <Link to="/defects" className="hover:text-indigo-600">
              Defect Tracker
            </Link>
            <a href={`${API_ORIGIN}/api/docs`} target="_blank" rel="noreferrer" className="hover:text-indigo-600">
              Swagger API
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};


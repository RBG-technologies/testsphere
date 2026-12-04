import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ExternalLink, Download, AlertTriangle } from 'lucide-react';
import { API_BASE_URL } from '../../api/client';
import { ElementPracticeShell } from '../../components/ElementPracticeShell';

export const ElementsLinksPage: React.FC = () => {
  const navigate = useNavigate();
  const [statusLog, setStatusLog] = useState('');

  const checkBrokenLink = async () => {
    const res = await fetch(`${API_BASE_URL}/playground/mock/status/404`);
    setStatusLog(`Broken Link Response: HTTP ${res.status} Not Found`);
  };

  return (
    <ElementPracticeShell
      slug="elements-links"
      title="Links & Navigation Playground"
      description="Test internal SPA routing, external links, target='_blank' new tabs, window.open popups, file download links, redirects, and broken 404 link detection."
      instructions={[
        'Use context.waitForEvent("page") before clicking New Tab or New Window links.',
        'Use page.waitForEvent("download") before clicking the Download Sample link.',
        'Click Check Broken Link to assert HTTP 404 handling.',
      ]}
      expectedBehavior="Internal links route smoothly; new-tab/window links open separate pages; download link triggers attachment download."
      onReset={() => setStatusLog('')}
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 text-sm">
        <Link
          to="/products"
          data-testid="link-internal"
          className="rounded-xl border border-slate-200 p-4 hover:border-indigo-300 hover:bg-indigo-50/40 font-semibold text-indigo-700"
        >
          1. Internal Route (&rarr; Products)
        </Link>

        <a
          href="https://playwright.dev"
          target="_blank"
          rel="noreferrer"
          data-testid="link-external-new-tab"
          className="flex items-center justify-between rounded-xl border border-slate-200 p-4 hover:border-indigo-300 font-semibold text-slate-800"
        >
          <span>2. External New Tab (playwright.dev)</span>
          <ExternalLink className="h-4 w-4 text-slate-400" />
        </a>

        <button
          type="button"
          onClick={() => window.open('/dashboard', '_blank', 'width=900,height=600')}
          data-testid="link-new-window"
          className="rounded-xl border border-slate-200 p-4 text-left hover:border-indigo-300 font-semibold text-slate-800"
        >
          3. Open in New Popup Window
        </button>

        <a
          href={`${API_BASE_URL}/playground/download-sample?type=txt`}
          download
          data-testid="link-download-file"
          className="flex items-center justify-between rounded-xl border border-slate-200 p-4 hover:border-indigo-300 font-semibold text-emerald-700"
        >
          <span>4. Direct File Download (.txt)</span>
          <Download className="h-4 w-4" />
        </a>

        <button
          type="button"
          onClick={() => navigate('/environments')}
          data-testid="link-redirect"
          className="rounded-xl border border-slate-200 p-4 text-left hover:border-indigo-300 font-semibold text-blue-700"
        >
          5. Programmatic Redirect (&rarr; Environments)
        </button>

        <button
          type="button"
          onClick={() => void checkBrokenLink()}
          data-testid="link-broken"
          className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50/50 p-4 font-semibold text-red-700 hover:bg-red-50"
        >
          <span>6. Broken Link Simulation (404)</span>
          <AlertTriangle className="h-4 w-4" />
        </button>
      </div>

      {statusLog && (
        <div data-testid="link-status-output" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">
          {statusLog}
        </div>
      )}
    </ElementPracticeShell>
  );
};


import React, { useState } from 'react';
import { Play, RotateCcw, Send } from 'lucide-react';
import { API_ORIGIN, getStoredToken } from '../api/client';
import { useApp } from '../context/AppContext';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface Preset {
  label: string;
  method: HttpMethod;
  path: string;
  body: string;
  category: 'Positive' | 'Negative' | 'Delay/Status';
}

const PRESETS: Preset[] = [
  {
    label: 'GET Mock Items',
    method: 'GET',
    path: '/api/playground/mock/items',
    body: '',
    category: 'Positive',
  },
  {
    label: 'GET Delayed (1200ms)',
    method: 'GET',
    path: '/api/playground/mock/items?delay=1200',
    body: '',
    category: 'Delay/Status',
  },
  {
    label: 'POST Create Mock Item (201)',
    method: 'POST',
    path: '/api/playground/mock/items',
    body: JSON.stringify({ name: 'Playwright API Item', status: 'Active', envTag: 'QA' }, null, 2),
    category: 'Positive',
  },
  {
    label: 'POST Invalid Payload (400)',
    method: 'POST',
    path: '/api/playground/mock/items',
    body: JSON.stringify({ name: '' }, null, 2),
    category: 'Negative',
  },
  {
    label: 'PUT Replace Item #1',
    method: 'PUT',
    path: '/api/playground/mock/items/1',
    body: JSON.stringify({ name: 'Updated Mock Item' }, null, 2),
    category: 'Positive',
  },
  {
    label: 'PATCH Item #1',
    method: 'PATCH',
    path: '/api/playground/mock/items/1',
    body: JSON.stringify({ status: 'Verified' }, null, 2),
    category: 'Positive',
  },
  {
    label: 'DELETE Item #1',
    method: 'DELETE',
    path: '/api/playground/mock/items/1',
    body: '',
    category: 'Positive',
  },
  {
    label: 'Simulate 401 Unauthorized',
    method: 'GET',
    path: '/api/playground/mock/status/401',
    body: '',
    category: 'Negative',
  },
  {
    label: 'Simulate 500 Server Error',
    method: 'POST',
    path: '/api/playground/mock/status/500',
    body: JSON.stringify({ trigger: true }, null, 2),
    category: 'Delay/Status',
  },
  {
    label: 'GET E-commerce Products',
    method: 'GET',
    path: '/api/products?limit=5',
    body: '',
    category: 'Positive',
  },
];

export const ApiPlaygroundPage: React.FC = () => {
  const { targetEnv } = useApp();
  const [method, setMethod] = useState<HttpMethod>('GET');
  const [endpoint, setEndpoint] = useState('/api/playground/mock/items');
  const [queryParams, setQueryParams] = useState('');
  const [headersText, setHeadersText] = useState('{\n  "Content-Type": "application/json"\n}');
  const [bodyText, setBodyText] = useState('');
  const [includeAuth, setIncludeAuth] = useState(true);

  const [sending, setSending] = useState(false);
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [respHeaders, setRespHeaders] = useState('');
  const [respBody, setRespBody] = useState('');
  const [reqError, setReqError] = useState('');

  const applyPreset = (p: Preset) => {
    setMethod(p.method);
    const [pathOnly, qs = ''] = p.path.split('?');
    setEndpoint(pathOnly);
    setQueryParams(qs);
    setBodyText(p.body);
    setReqError('');
  };

  const resetPlayground = () => {
    setMethod('GET');
    setEndpoint('/api/playground/mock/items');
    setQueryParams('');
    setHeadersText('{\n  "Content-Type": "application/json"\n}');
    setBodyText('');
    setStatusCode(null);
    setLatencyMs(null);
    setRespHeaders('');
    setRespBody('');
    setReqError('');
  };

  const sendRequest = async () => {
    setSending(true);
    setReqError('');
    const t0 = performance.now();
    try {
      const parsedHeaders: Record<string, string> = headersText.trim()
        ? (JSON.parse(headersText) as Record<string, string>)
        : {};
      parsedHeaders['X-Target-Env'] = targetEnv;
      const token = getStoredToken();
      if (includeAuth && token) {
        parsedHeaders['Authorization'] = `Bearer ${token}`;
      }

      const cleanPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
      const fullUrl = `${API_ORIGIN}${cleanPath}${queryParams.trim() ? `?${queryParams.replace(/^\?/, '')}` : ''}`;

      const init: RequestInit = {
        method,
        headers: parsedHeaders,
      };
      if (['POST', 'PUT', 'PATCH'].includes(method) && bodyText.trim()) {
        init.body = bodyText;
      }

      const res = await fetch(fullUrl, init);
      const elapsed = Math.round(performance.now() - t0);
      setStatusCode(res.status);
      setLatencyMs(elapsed);

      const hdrObj: Record<string, string> = {};
      res.headers.forEach((val, key) => {
        hdrObj[key] = val;
      });
      setRespHeaders(JSON.stringify(hdrObj, null, 2));

      const text = await res.text();
      try {
        setRespBody(JSON.stringify(JSON.parse(text), null, 2));
      } catch {
        setRespBody(text);
      }
    } catch (err) {
      setReqError(err instanceof Error ? err.message : 'Request failed or invalid JSON headers.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-bold text-brand-800">
            Playwright APIRequestContext Lab • X-Target-Env: {targetEnv}
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">API Testing Playground</h1>
          <p className="mt-1 text-sm text-slate-600">
            Inspect HTTP status codes, headers, response times, validation errors, and simulated endpoints across DEV, QA, and UAT.
          </p>
        </div>
        <button
          type="button"
          data-testid="api-reset-btn"
          onClick={resetPlayground}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Builder
        </button>
      </div>

      {/* Presets */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-xs font-bold uppercase tracking-wide text-slate-600">Scenario Presets</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              data-testid={`api-preset-${p.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
              onClick={() => applyPreset(p)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                p.category === 'Negative'
                  ? 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100'
                  : p.category === 'Delay/Status'
                  ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                  : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Request Builder */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900">Request Builder</h2>
          <div className="flex gap-2">
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as HttpMethod)}
              data-testid="api-method-select"
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900"
            >
              {(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as HttpMethod[]).map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
              data-testid="api-endpoint-input"
              placeholder="/api/playground/mock/items"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
            />
            <button
              type="button"
              disabled={sending}
              data-testid="api-send-btn"
              onClick={sendRequest}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {sending ? <Play className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              {sending ? 'Sending...' : 'Send'}
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-700">Query String (without `?`)</label>
              <input
                type="text"
                value={queryParams}
                onChange={(e) => setQueryParams(e.target.value)}
                data-testid="api-query-input"
                placeholder="delay=500&limit=5"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-xs"
              />
            </div>
            <label className="mt-5 flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={includeAuth}
                data-testid="api-auth-toggle"
                onChange={(e) => setIncludeAuth(e.target.checked)}
              />
              Attach Stored Bearer JWT Token
            </label>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Headers (JSON)</label>
            <textarea
              rows={3}
              value={headersText}
              onChange={(e) => setHeadersText(e.target.value)}
              data-testid="api-headers-input"
              className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 font-mono text-xs"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Request Body (JSON)</label>
            <textarea
              rows={6}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              data-testid="api-body-input"
              placeholder='{ "name": "Playwright Test" }'
              className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 font-mono text-xs"
            />
          </div>

          {reqError && (
            <p data-testid="api-request-error" className="rounded-lg bg-rose-50 p-3 text-xs font-semibold text-rose-700">
              {reqError}
            </p>
          )}
        </div>

        {/* Response Inspector */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Response Viewer</h2>
            {statusCode !== null && (
              <div className="flex items-center gap-2 text-xs font-bold">
                <span
                  data-testid="api-response-status"
                  className={`rounded-full px-2.5 py-0.5 ${
                    statusCode < 300
                      ? 'bg-emerald-100 text-emerald-800'
                      : statusCode < 400
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  HTTP {statusCode}
                </span>
                <span data-testid="api-response-latency" className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                  {latencyMs} ms
                </span>
              </div>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-600">Response JSON / Text</p>
            <pre
              data-testid="api-response-body"
              className="mt-1 max-h-64 overflow-auto rounded-xl bg-slate-900 p-3 font-mono text-xs text-emerald-300"
            >
              {respBody || '// Send a request to inspect JSON response'}
            </pre>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-600">Response Headers</p>
            <pre
              data-testid="api-response-headers"
              className="mt-1 max-h-36 overflow-auto rounded-xl bg-slate-100 p-3 font-mono text-[11px] text-slate-700"
            >
              {respHeaders || '{}'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};


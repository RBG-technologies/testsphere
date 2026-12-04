const rawApiUrl = (import.meta.env.VITE_API_URL as string) || 'http://localhost:4001/api';
export const API_BASE_URL = rawApiUrl.replace(/\/$/, '').endsWith('/api')
  ? rawApiUrl.replace(/\/$/, '')
  : `${rawApiUrl.replace(/\/$/, '')}/api`;

export const API_ORIGIN = API_BASE_URL.replace(/\/api$/, '');

export function formatINR(amount: number | string): string {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function resolveAssetUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return '';
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://') || pathOrUrl.startsWith('data:')) {
    return pathOrUrl;
  }
  return `${API_ORIGIN}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
}

export function getStoredToken(): string | null {
  return localStorage.getItem('ts_token') || sessionStorage.getItem('ts_token');
}

export class ApiError extends Error {
  status: number;
  data: Record<string, unknown>;
  constructor(message: string, status: number, data: Record<string, unknown> = {}) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export async function apiRequest<T = unknown>(
  endpoint: string,
  options: RequestInit & { skipAuthRedirect?: boolean } = {}
): Promise<T> {
  const token = getStoredToken();
  const savedTargetEnv = (localStorage.getItem('rbg_target_env') || (import.meta.env.VITE_APP_ENV as string) || 'DEV').toUpperCase();
  const targetEnv = ['DEV', 'QA', 'UAT'].includes(savedTargetEnv) ? savedTargetEnv : 'DEV';
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Target-Env': targetEnv,
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError('Network error: Unable to reach RBG technologies API server.', 0);
  }

  let data: Record<string, unknown> = {};
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    if (response.status === 401 && !options.skipAuthRedirect) {
      window.dispatchEvent(new CustomEvent('testsphere:unauthorized'));
    }
    const errMsg = String(data.error || data.message || `Request failed with status ${response.status}`);
    throw new ApiError(errMsg, response.status, data);
  }

  return data as T;
}

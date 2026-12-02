/**
 * Central HTTP client: one place for base URL joining, JSON handling,
 * timeouts, abort propagation and error normalisation.
 */

import { API_BASE_URL, API_TIMEOUT_MS } from './config';

export type ApiFailureReason = 'unconfigured' | 'timeout' | 'network' | 'http' | 'parse';

export class ApiError extends Error {
  readonly reason: ApiFailureReason;
  readonly status: number;
  readonly details: unknown;
  readonly path: string;

  constructor(
    message: string,
    init: { path: string; reason: ApiFailureReason; status?: number; details?: unknown }
  ) {
    super(message);
    this.name = 'ApiError';
    this.path = init.path;
    this.reason = init.reason;
    this.status = init.status ?? 0;
    this.details = init.details;
  }
}

type ApiErrorListener = (error: ApiError) => void;
const listeners = new Set<ApiErrorListener>();

/** Subscribe to every failed request (wire this to Sentry/analytics later). */
export function onApiError(listener: ApiErrorListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function report(error: ApiError): void {
  listeners.forEach((listener) => {
    try {
      listener(error);
    } catch {
      /* a broken listener must never break a request */
    }
  });
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
  timeoutMs?: number;
  headers?: Record<string, string>;
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiError(`No API base URL configured for ${path}`, {
      path,
      reason: 'unconfigured',
    });
  }

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? API_TIMEOUT_MS;
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const forwardAbort = () => controller.abort();
  options.signal?.addEventListener('abort', forwardAbort);

  try {
    const hasBody = options.body !== undefined;
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        ...(hasBody ? { 'Content-Type': 'application/json' } : null),
        ...options.headers,
      },
      body: hasBody ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new ApiError(
        `${response.status} ${response.statusText || 'Request failed'} · ${path}`,
        {
          path,
          reason: 'http',
          status: response.status,
          details: detail.slice(0, 240),
        }
      );
    }

    if (response.status === 204) return undefined as T;

    try {
      return (await response.json()) as T;
    } catch (cause) {
      throw new ApiError(`Malformed JSON response · ${path}`, {
        path,
        reason: 'parse',
        status: response.status,
        details: cause,
      });
    }
  } catch (cause) {
    if (cause instanceof ApiError) {
      report(cause);
      throw cause;
    }
    const aborted = cause instanceof Error && cause.name === 'AbortError';
    const error = new ApiError(
      aborted ? `Request timed out after ${timeoutMs}ms · ${path}` : `Network error · ${path}`,
      { path, reason: aborted ? 'timeout' : 'network', details: cause }
    );
    report(error);
    throw error;
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener('abort', forwardAbort);
  }
}

export const apiClient = {
  get: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'POST', body }),
};

/**
 * Fire-and-forget write. The UI applies its change optimistically, so a failed
 * sync is reported through `onApiError` instead of blocking the interaction.
 */
export async function postSilently<T>(path: string, body?: unknown): Promise<T | null> {
  try {
    return await apiClient.post<T>(path, body);
  } catch {
    return null;
  }
}

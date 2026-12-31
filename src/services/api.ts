/** Calls the backend directly. The session and device id go along with every request; see backend.ts. */
import { BACKEND, device, session } from './backend';

export class ApiError extends Error {
  constructor(
    public status: number,
    /** Machine-readable reason, e.g. 'wrong-otp'. */
    public code: string,
    message: string,
    public body: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

/** Waits between tries when nobody answered: long enough for a backend that is just restarting. */
const RETRY_MS = [400, 1200, 2500];
/** The connection failed, or something other than the backend answered (the web server, ngrok). */
const unanswered = (e: unknown) => e instanceof ApiError && (e.code === 'offline' || e.code === 'backend-down');

/** Tries again if nobody answered. Only for requests that are safe to send twice. */
const patiently = async <T>(send: () => Promise<T>): Promise<T> => {
  for (const wait of RETRY_MS) {
    try {
      return await send();
    } catch (e) {
      if (!unanswered(e)) throw e;
    }
    await new Promise((r) => window.setTimeout(r, wait));
  }
  return send();
};

const request = async <T>(method: string, path: string, body?: unknown, headers: Record<string, string> = {}): Promise<T> => {
  const form = body instanceof FormData;
  const [token, deviceId] = [session.get(), device.get()];
  let res: Response;
  try {
    res = await fetch(`${BACKEND}/api${path}`, {
      method,
      headers: {
        ...(body !== undefined && !form ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(deviceId ? { 'X-Device': deviceId } : {}),
        ...headers,
      },
      body: form ? (body as FormData) : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'offline', 'Can’t reach Brekup.com. Check your connection and try again.');
  }
  const [newSession, newDevice] = [res.headers.get('X-Session'), res.headers.get('X-Device')];
  if (newSession) session.set(newSession);
  if (newDevice) device.set(newDevice);
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) {
    // No JSON means the host in front answered, not the backend itself. Say which in the browser console.
    if (data === null) console.warn(`No answer from the backend: ${method} ${path} gave ${res.status}`);
    throw new ApiError(res.status, data?.error ?? 'backend-down', data?.message ?? 'Brekup.com isn’t answering right now. Wait a moment and try again.', data ?? {});
  }
  return data as T;
};

export const http = {
  get: <T>(path: string, headers?: Record<string, string>) => patiently(() => request<T>('GET', path, undefined, headers)),
  post: <T>(path: string, body: unknown = {}, headers?: Record<string, string>) => request<T>('POST', path, body, headers),
  /** A POST that does no harm if it arrives twice. */
  postPatiently: <T>(path: string, body: unknown = {}) => patiently(() => request<T>('POST', path, body)),
  put: <T>(path: string, body: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, body),
  del: <T>(path: string, headers?: Record<string, string>) => request<T>('DELETE', path, undefined, headers),
};

export const messageOf = (e: unknown) => (e instanceof ApiError ? e.message : 'Something went wrong. Try again.');

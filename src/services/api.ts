/** Calls the backend. Sign-in travels in an httpOnly cookie, so there is no token to handle here. */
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

const request = async <T>(method: string, path: string, body?: unknown, headers: Record<string, string> = {}): Promise<T> => {
  const form = body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: { ...(body !== undefined && !form ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: form ? (body as FormData) : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'offline', 'Can’t reach Brekup. Check your connection and try again.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) {
    // No JSON means the dev proxy or web server answered, not the backend.
    throw new ApiError(res.status, data?.error ?? 'backend-down', data?.message ?? 'The Brekup server isn’t responding. Is the backend running?', data ?? {});
  }
  return data as T;
};

export const http = {
  get: <T>(path: string, headers?: Record<string, string>) => request<T>('GET', path, undefined, headers),
  post: <T>(path: string, body: unknown = {}, headers?: Record<string, string>) => request<T>('POST', path, body, headers),
  put: <T>(path: string, body: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, body),
  del: <T>(path: string, headers?: Record<string, string>) => request<T>('DELETE', path, undefined, headers),
};

export const messageOf = (e: unknown) => (e instanceof ApiError ? e.message : 'Something went wrong. Try again.');

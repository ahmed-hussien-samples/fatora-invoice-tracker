const WS_KEY = 'fatora-workspace-v1';
export const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '';

export function workspaceId(): string {
  try {
    let id = localStorage.getItem(WS_KEY);
    if (!id) { id = crypto.randomUUID(); localStorage.setItem(WS_KEY, id); }
    return id;
  } catch {
    return '00000000-0000-4000-8000-000000000000';
  }
}

export class ApiError extends Error {
  constructor(public status: number, public code: string) { super(code); }
}

export async function api<T>(path: string, init: {method?: string; body?: unknown} = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API_URL + path, {
      method: init.method ?? 'GET',
      headers: {'Content-Type': 'application/json', 'X-Workspace': workspaceId()},
      body: init.body === undefined ? undefined : JSON.stringify(init.body)
    });
  } catch {
    throw new ApiError(0, 'network');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, (data as {error?: string}).error ?? 'server');
  return data as T;
}

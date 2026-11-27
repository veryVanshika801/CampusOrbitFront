export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || '',
  endpoints: {
    login: '/api/auth/login',
    signup: '/api/auth/signup',
    session: '/api/auth/session',
    logout: '/api/auth/logout',
    workspace: '/api/workspace',
    workspaceReset: '/api/workspace/reset',
    profile: '/api/profile',
    profilePhoto: '/api/profile/photo',
    settings: '/api/settings',
    documents: '/api/documents',
    documentsUpload: '/api/documents/upload',
    conflicts: '/api/conflicts',
    chatThreads: '/api/chat/threads',
    chatStream: '/api/chat/stream',
    chatFeedback: '/api/chat/feedback',
  },
} as const;

export async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const baseUrl = API_CONFIG.baseUrl.replace(/\/$/, '');
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const text = await response.text();
  let parsed: unknown = {};
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { error: text };
    }
  }

  if (!response.ok) {
    const errMsg =
      typeof parsed === 'object' && parsed !== null && 'error' in parsed
        ? String((parsed as { error?: unknown }).error || `Request failed (${response.status})`)
        : `Request failed (${response.status})`;
    throw new ApiError(errMsg, response.status);
  }

  return parsed as T;
}

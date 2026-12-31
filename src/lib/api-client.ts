import { env } from './env';

export type ApiErrorBody = {
  error: { code: string; message: string; details: string[] };
};

export class ApiError extends Error {
  code: string;
  details: string[];
  status: number;

  constructor(status: number, body: ApiErrorBody) {
    super(body.error.message);
    this.name = 'ApiError';
    this.status = status;
    this.code = body.error.code;
    this.details = body.error.details;
  }
}

type ApiFetchOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  accessToken?: string | null;
};

let refreshHandler: (() => Promise<string | null>) | null = null;

export function setRefreshHandler(handler: typeof refreshHandler) {
  refreshHandler = handler;
}

/** Single point of contact with back-template-fastapi. */
export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
  isRetry = false,
): Promise<T> {
  const { method = 'GET', body, accessToken } = options;

  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (accessToken) headers['Authorization'] = `Bearer ${accessToken}`;

  const response = await fetch(`${env.VITE_API_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401 && accessToken && refreshHandler && !isRetry) {
    const newToken = await refreshHandler();
    if (newToken) return apiFetch<T>(path, { ...options, accessToken: newToken }, true);
  }

  if (response.status === 204 || response.headers.get('content-length') === '0') {
    if (!response.ok) throw new ApiError(response.status, await safeErrorBody(response));
    return undefined as T;
  }

  const text = await response.text();
  const data = text ? JSON.parse(text) : undefined;

  if (!response.ok) {
    throw new ApiError(response.status, isErrorBody(data) ? data : genericErrorBody());
  }

  return data as T;
}

async function safeErrorBody(response: Response): Promise<ApiErrorBody> {
  try {
    const text = await response.text();
    const data = text ? JSON.parse(text) : undefined;
    return isErrorBody(data) ? data : genericErrorBody();
  } catch {
    return genericErrorBody();
  }
}

function isErrorBody(data: unknown): data is ApiErrorBody {
  return (
    typeof data === 'object' &&
    data !== null &&
    'error' in data &&
    typeof (data as ApiErrorBody).error?.code === 'string'
  );
}

function genericErrorBody(): ApiErrorBody {
  return { error: { code: 'INTERNAL_ERROR', message: 'Unexpected error', details: [] } };
}

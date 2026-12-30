import type {
  ApiErrorCode,
  ApprovePostBody,
  ApprovePostResponse,
  CorrectionDto,
  CorrectionPostBody,
  CorrectionPostResponse,
  EventPostBody,
  EventPostResponse,
  PersonDto,
  SessionResponse,
  StoreDto,
  TimesheetResponse,
  TodayResponse,
} from '@/types/api';
import { getErrorMessage } from '@/locales';

export class ApiClientError extends Error {
  public readonly code: ApiErrorCode;
  public readonly status: number;

  constructor(code: ApiErrorCode, status: number, message?: string) {
    super(message ?? getErrorMessage(code));
    this.name = 'ApiClientError';
    this.code = code;
    this.status = status;
  }
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  let response: Response;

  try {
    response = await fetch(url, {
      credentials: 'include',
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
    });
  } catch {
    throw new ApiClientError('NETWORK_ERROR', 0);
  }

  if (!response.ok) {
    let code: ApiErrorCode = 'UNKNOWN_ERROR';
    try {
      const data = (await response.json()) as { error?: string };
      if (data?.error) {
        code = data.error as ApiErrorCode;
      }
    } catch {
      if (response.status === 401) code = 'UNAUTHENTICATED';
      else if (response.status === 403) code = 'FORBIDDEN';
    }
    throw new ApiClientError(code, response.status);
  }

  return (await response.json()) as T;
}

export const liveApiClient = {
  getSession(): Promise<SessionResponse> {
    return requestJson<SessionResponse>('/session');
  },

  getStores(): Promise<StoreDto[]> {
    return requestJson<StoreDto[]>('/stores');
  },

  getPeople(storeId: string): Promise<PersonDto[]> {
    const q = new URLSearchParams({ store: storeId });
    return requestJson<PersonDto[]>(`/people?${q.toString()}`);
  },

  getToday(): Promise<TodayResponse> {
    return requestJson<TodayResponse>('/today');
  },

  getCorrections(storeId: string): Promise<CorrectionDto[]> {
    const q = new URLSearchParams({ store: storeId });
    return requestJson<CorrectionDto[]>(`/corrections?${q.toString()}`);
  },

  getTimesheet(storeId: string, personId: string): Promise<TimesheetResponse> {
    const q = new URLSearchParams({ store: storeId, person: personId });
    return requestJson<TimesheetResponse>(`/timesheet?${q.toString()}`);
  },

  postEvent(
    serializedBody: string,
    idempotencyKey: string,
  ): Promise<EventPostResponse> {
    return requestJson<EventPostResponse>('/events', {
      method: 'POST',
      headers: { 'Idempotency-Key': idempotencyKey },
      body: serializedBody,
    });
  },

  postCorrection(
    serializedBody: string,
    idempotencyKey: string,
  ): Promise<CorrectionPostResponse> {
    return requestJson<CorrectionPostResponse>('/corrections', {
      method: 'POST',
      headers: { 'Idempotency-Key': idempotencyKey },
      body: serializedBody,
    });
  },

  postApprove(
    serializedBody: string,
    idempotencyKey: string,
  ): Promise<ApprovePostResponse> {
    return requestJson<ApprovePostResponse>('/approve', {
      method: 'POST',
      headers: { 'Idempotency-Key': idempotencyKey },
      body: serializedBody,
    });
  },

  login(username: string, password: string): Promise<SessionResponse> {
    return requestJson<SessionResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  logout(): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>('/auth/logout', {
      method: 'POST',
    });
  },

  getTestAccounts(): Promise<Array<{ id: string; name: string; role: string; storeId?: string }>> {
    return requestJson<Array<{ id: string; name: string; role: string; storeId?: string }>>('/auth/test-accounts');
  },
};

export function serializeEventBody(body: EventPostBody): string {
  return JSON.stringify(body);
}

export function serializeCorrectionBody(body: CorrectionPostBody): string {
  return JSON.stringify(body);
}

export function serializeApproveBody(body: ApprovePostBody): string {
  return JSON.stringify(body);
}

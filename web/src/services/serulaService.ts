import {
  liveApiClient,
  serializeApproveBody,
  serializeCorrectionBody,
  serializeEventBody,
} from './apiClient';
import { demoStore } from './demoStore';
import type {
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

const MODE_STORAGE_KEY = 'serula_demo_mode_active';

export function isDemoModeAvailable(): boolean {
  return import.meta.env.VITE_ENABLE_DEMO_MODE === 'true';
}

export function isUsingDemoMode(): boolean {
  if (!isDemoModeAvailable()) return false;
  return localStorage.getItem(MODE_STORAGE_KEY) === 'true';
}

export function setUsingDemoMode(active: boolean): void {
  if (!isDemoModeAvailable()) {
    localStorage.removeItem(MODE_STORAGE_KEY);
    return;
  }
  if (active) {
    localStorage.setItem(MODE_STORAGE_KEY, 'true');
  } else {
    localStorage.removeItem(MODE_STORAGE_KEY);
  }
}

export const serulaService = {
  getSession(): Promise<SessionResponse> {
    if (isUsingDemoMode()) {
      return Promise.resolve(demoStore.getSession());
    }
    return liveApiClient.getSession();
  },

  getStores(): Promise<StoreDto[]> {
    if (isUsingDemoMode()) {
      return Promise.resolve(demoStore.getStores());
    }
    return liveApiClient.getStores();
  },

  getPeople(storeId: string): Promise<PersonDto[]> {
    if (isUsingDemoMode()) {
      return Promise.resolve(demoStore.getPeople(storeId));
    }
    return liveApiClient.getPeople(storeId);
  },

  getToday(): Promise<TodayResponse> {
    if (isUsingDemoMode()) {
      return Promise.resolve(demoStore.getToday());
    }
    return liveApiClient.getToday();
  },

  getCorrections(storeId: string): Promise<CorrectionDto[]> {
    if (isUsingDemoMode()) {
      return Promise.resolve(demoStore.getCorrections(storeId));
    }
    return liveApiClient.getCorrections(storeId);
  },

  getTimesheet(storeId: string, personId: string): Promise<TimesheetResponse> {
    if (isUsingDemoMode()) {
      return Promise.resolve(demoStore.getTimesheet(storeId, personId));
    }
    return liveApiClient.getTimesheet(storeId, personId);
  },

  postEvent(body: EventPostBody, idempotencyKey: string): Promise<EventPostResponse> {
    const serialized = serializeEventBody(body);
    if (isUsingDemoMode()) {
      return Promise.resolve(demoStore.postEvent(serialized, idempotencyKey));
    }
    return liveApiClient.postEvent(serialized, idempotencyKey);
  },

  postCorrection(
    body: CorrectionPostBody,
    idempotencyKey: string,
  ): Promise<CorrectionPostResponse> {
    const serialized = serializeCorrectionBody(body);
    if (isUsingDemoMode()) {
      return Promise.resolve(demoStore.postCorrection(serialized, idempotencyKey));
    }
    return liveApiClient.postCorrection(serialized, idempotencyKey);
  },

  postApprove(body: ApprovePostBody, idempotencyKey: string): Promise<ApprovePostResponse> {
    const serialized = serializeApproveBody(body);
    if (isUsingDemoMode()) {
      return Promise.resolve(demoStore.postApprove(serialized, idempotencyKey));
    }
    return liveApiClient.postApprove(serialized, idempotencyKey);
  },
};

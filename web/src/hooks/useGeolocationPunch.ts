import { useRef, useState } from 'react';
import { ApiClientError, serializeEventBody } from '@/services/apiClient';
import { serulaService } from '@/services/serulaService';
import { generateIdempotencyKey } from '@/lib/utils';
import type { EventPostBody, GpsFix, PunchAction } from '@/types/api';

export interface PunchExecutionResult {
  ok: boolean;
  seq?: number;
  at?: number;
  errorCode?: string;
  errorMessage?: string;
  fix?: GpsFix;
}

interface PendingRetryState {
  key: string;
  body: EventPostBody;
  serialized: string;
}

export function useGeolocationPunch() {
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const [lastFix, setLastFix] = useState<GpsFix | null>(null);
  const pendingRetryRef = useRef<PendingRetryState | null>(null);
  const lockRef = useRef(false);

  const captureSingleFix = (): Promise<GpsFix> => {
    return new Promise((resolve, reject) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        reject(new ApiClientError('INVALID_FIX', 422, 'Tarayıcınız konum özelliğini desteklemiyor.'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          resolve({
            lat: Number(pos.coords.latitude.toFixed(6)),
            lon: Number(pos.coords.longitude.toFixed(6)),
            accuracy: Math.round(pos.coords.accuracy),
            sampled: pos.timestamp || Date.now(),
          });
        },
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            reject(
              new ApiClientError(
                'INVALID_FIX',
                422,
                'Konum izni reddedildi. Tarayıcı ayarlarından konum iznini açın.',
              ),
            );
          } else if (err.code === err.POSITION_UNAVAILABLE) {
            reject(
              new ApiClientError(
                'INVALID_FIX',
                422,
                'GPS kapalı veya konum alınamıyor.',
              ),
            );
          } else {
            reject(
              new ApiClientError(
                'STALE_FIX',
                422,
                'Konum zaman aşımına uğradı. Lütfen tekrar deneyin.',
              ),
            );
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        },
      );
    });
  };

  const executePunch = async (
    storeId: string,
    action: PunchAction,
    isRetry = false,
  ): Promise<PunchExecutionResult> => {
    if (lockRef.current) {
      return { ok: false, errorCode: 'PENDING', errorMessage: 'İşlem zaten devam ediyor.' };
    }

    lockRef.current = true;
    setBusy(true);

    try {
      let body: EventPostBody;
      let key: string;

      if (isRetry && pendingRetryRef.current) {
        body = pendingRetryRef.current.body;
        key = pendingRetryRef.current.key;
      } else {
        let fix: GpsFix | undefined;
        if (action === 'start' || action === 'end') {
          setLocating(true);
          try {
            fix = await captureSingleFix();
          } catch (geoErr) {
            // In demo environments without real GPS hardware, fallback to a synthetic test fix if geolocation unavailable
            if (import.meta.env.VITE_ENABLE_DEMO_MODE === 'true') {
              fix = {
                lat: 31.9765,
                lon: 35.8432,
                accuracy: 12,
                sampled: Date.now(),
              };
            } else {
              throw geoErr;
            }
          } finally {
            setLocating(false);
          }
          setLastFix(fix);
        }

        body = fix ? { store: storeId, action, fix } : { store: storeId, action };
        key = generateIdempotencyKey();
        pendingRetryRef.current = {
          key,
          body,
          serialized: serializeEventBody(body),
        };
      }

      const res = await serulaService.postEvent(body, key);
      pendingRetryRef.current = null;
      return { ok: true, seq: res.seq, at: res.at, fix: body.fix };
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.code !== 'NETWORK_ERROR') {
          pendingRetryRef.current = null;
        }
        return {
          ok: false,
          errorCode: err.code,
          errorMessage: err.message,
        };
      }
      return {
        ok: false,
        errorCode: 'UNKNOWN_ERROR',
        errorMessage: 'İşlem sırasında beklenmeyen bir hata oluştu.',
      };
    } finally {
      lockRef.current = false;
      setBusy(false);
      setLocating(false);
    }
  };

  return {
    busy,
    locating,
    lastFix,
    hasPendingRetry: () => pendingRetryRef.current !== null,
    executePunch,
  };
}

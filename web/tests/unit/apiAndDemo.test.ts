import { describe, it, expect, beforeEach } from 'vitest';
import { demoStore } from '@/services/demoStore';
import { serializeEventBody, ApiClientError } from '@/services/apiClient';
import { getErrorMessage } from '@/locales';
import { formatDateTR, formatTimeTR } from '@/lib/utils';
import { parsePersonnelCsv } from '@/lib/csvImport';

describe('Ajan 1 API Contract & DemoStore Isolation', () => {
  beforeEach(() => {
    demoStore.setGpsSimulation('valid');
    demoStore.login('personel@dahab-demo.test', 'demo-user-1');
  });

  it('translates all contract error codes to Turkish and Arabic', () => {
    expect(getErrorMessage('OUTSIDE', 'tr')).toBe('Mağaza sınırları dışındasınız.');
    expect(getErrorMessage('OUTSIDE', 'ar')).toBe('أنت خارج حدود المتجر المسموح بها.');
    expect(getErrorMessage('LOW_ACCURACY', 'tr')).toBe('GPS doğruluğu yetersiz.');
    expect(getErrorMessage('LOCKED', 'tr')).toBe('Bu dönem kapatılmıştır.');
    expect(getErrorMessage('PIN_REQUIRED', 'tr')).toBe('Mağaza konumu henüz doğrulanmadı.');
  });

  it('formats dates in DD/MM/YYYY and 24-hour Asia/Amman', () => {
    const utc = Date.UTC(2026, 11, 30, 7, 5); // 10:05 Asia/Amman
    expect(formatDateTR(utc)).toBe('30/12/2026');
    expect(formatTimeTR(utc)).toBe('10:05');
  });

  it('enforces Idempotency-Key deduplication and KEY_REUSED on mismatch', () => {
    const body = serializeEventBody({
      store: 'DAH-MEC',
      action: 'start',
      fix: { lat: 31.9765, lon: 35.8432, accuracy: 10, sampled: Date.now() },
    });
    const r1 = demoStore.postEvent(body, 'idem-test-1');
    const r2 = demoStore.postEvent(body, 'idem-test-1');
    expect(r1.seq).toBe(r2.seq);

    const differentBody = serializeEventBody({
      store: 'DAH-MEC',
      action: 'pause',
    });
    expect(() => demoStore.postEvent(differentBody, 'idem-test-1')).toThrowError(ApiClientError);
  });

  it('enforces multi-company isolation between Company A and Company B', () => {
    demoStore.login('izole@kuzey-demo.test', 'demo-user-4');
    const stores = demoStore.getStores();
    expect(stores.map((s) => s.id)).toEqual(['OTH-01']);
    expect(demoStore.getCorrections('DAH-MEC')).toEqual([]);
  });

  it('blocks unverified store (PIN_REQUIRED)', () => {
    const body = serializeEventBody({
      store: 'DAH-IRB',
      action: 'start',
      fix: { lat: 32.5, lon: 35.8, accuracy: 10, sampled: Date.now() },
    });
    expect(() => demoStore.postEvent(body, 'idem-pin-1')).toThrowError('Mağaza konumu henüz doğrulanmadı.');
  });

  it('parses store-grouped Google Sheets CSV format cleanly', () => {
    const sampleCsv = [
      'DAHAB Irbid,',
      'mudur ,Test Manager',
      'personal ,Test Emp 1',
      ',Test Emp 2',
      'DAHAB Mecca Mall,',
      'personal ,Test Emp 3',
    ].join('\n');
    const parsed = parsePersonnelCsv(sampleCsv);
    expect(parsed).toEqual([
      { storeId: 'DAH-IRB', role: 'manager', name: 'Test Manager' },
      { storeId: 'DAH-IRB', role: 'employee', name: 'Test Emp 1' },
      { storeId: 'DAH-IRB', role: 'employee', name: 'Test Emp 2' },
      { storeId: 'DAH-MEC', role: 'employee', name: 'Test Emp 3' },
    ]);
  });
});

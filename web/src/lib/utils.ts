import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export const APP_TIMEZONE = 'Asia/Amman';
export const APP_COUNTRY = 'JO';

export function formatDateTR(utcMs: number, zone = APP_TIMEZONE): string {
  return new Intl.DateTimeFormat('tr-TR', {
    timeZone: zone,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
    .format(new Date(utcMs))
    .replace(/\./g, '/');
}

export function formatTimeTR(utcMs: number, zone = APP_TIMEZONE): string {
  return new Intl.DateTimeFormat('tr-TR', {
    timeZone: zone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(utcMs));
}

export function formatDateTimeTR(utcMs: number, zone = APP_TIMEZONE): string {
  return `${formatDateTR(utcMs, zone)} ${formatTimeTR(utcMs, zone)}`;
}

export function formatDurationMs(ms: number, lang: 'tr' | 'ar' = 'tr'): string {
  const safe = Math.max(0, Math.floor(ms));
  const totalMinutes = Math.floor(safe / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (lang === 'ar') {
    return `${hours} س ${String(minutes).padStart(2, '0')} د`;
  }
  return `${hours} sa ${String(minutes).padStart(2, '0')} dk`;
}

export function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `key_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
}

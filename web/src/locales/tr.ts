import type { ApiErrorCode } from '@/types/api';

export type SupportedLocale = 'tr' | 'en' | 'ar';

export const ERROR_MESSAGES_TR: Record<ApiErrorCode, string> = {
  UNAUTHENTICATED: 'Oturumunuz sona erdi.',
  FORBIDDEN: 'Bu işlem için yetkiniz yok.',
  PIN_REQUIRED: 'Mağaza konumu henüz doğrulanmadı.',
  INVALID_FIX: 'Geçerli konum alınamadı.',
  STALE_FIX: 'Konum bilgisi güncel değil.',
  LOW_ACCURACY: 'GPS doğruluğu yetersiz.',
  OUTSIDE: 'Mağaza sınırları dışındasınız.',
  BAD_SEQUENCE: 'Bu işlem şu anda gerçekleştirilemez.',
  KEY_REUSED: 'İşlem anahtarı başka bir kayıt için kullanılmış.',
  LOCKED: 'Bu dönem kapatılmıştır.',
  PENDING: 'Bekleyen bir talebiniz bulunmaktadır.',
  STALE_REQUEST: 'Talep güncelliğini kaybetti.',
  INVALID_CORRECTION: 'Düzeltme talebi geçersiz.',
  INVALID_KEY: 'İşlem anahtarı geçersiz.',
  NETWORK_ERROR: 'İnternet bağlantısı kurulamadı. İşlem onaylanmadı.',
  UNKNOWN_ERROR: 'Beklenmeyen bir hata oluştu.',
};

export const tr = {
  appName: 'Serula Personel',
  demoBadge: 'DEMO MODU',
  actions: {
    start: 'İşe Başla',
    pause: 'Mola Başlat',
    resume: 'Molayı Bitir',
    end: 'İşi Bitir',
    retry: 'Tekrar Dene',
    cancel: 'İptal',
    save: 'Kaydet',
    approve: 'Onayla',
    reject: 'Reddet',
    logout: 'Güvenli Çıkış',
    login: 'Giriş Yap',
    backToToday: 'Bugüne Dön',
    requestCorrection: 'Gerekçeli Düzeltme Talebi',
  },
  roles: {
    employee: 'Personel',
    manager: 'Mağaza Müdürü',
    owner: 'İşletme Sahibi',
  },
  liveStatus: {
    working: 'Çalışıyor',
    on_break: 'Molada',
    late: 'Geç Kaldı',
    on_leave: 'İzinli',
    expected: 'Bekleniyor',
    clocked_out: 'Çıkış Yaptı',
  },
  nav: {
    employee: {
      home: 'Ana Sayfa',
      shifts: 'Vardiyalarım',
      actions: 'İşlemler',
      notifications: 'Bildirimler',
      profile: 'Profilim',
    },
    manager: {
      summary: 'Özet',
      staff: 'Personel',
      shifts: 'Vardiyalar',
      approvals: 'Onaylar',
      more: 'Diğer',
    },
    owner: {
      overview: 'Genel Bakış',
      stores: 'Mağazalar',
      staff: 'Personel',
      reports: 'Raporlar',
      more: 'Diğer',
    },
  },
} as const;

export function getErrorMessage(code: string | undefined): string {
  if (!code) return ERROR_MESSAGES_TR.UNKNOWN_ERROR;
  if (code in ERROR_MESSAGES_TR) {
    return ERROR_MESSAGES_TR[code as ApiErrorCode];
  }
  return ERROR_MESSAGES_TR.UNKNOWN_ERROR;
}

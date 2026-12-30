# Entegrasyon Durumu (`web/docs/INTEGRATION_STATUS.md`)

## 1. Gerçek API Sözleşmesine Bağlı Modüller (`liveApiClient`)
Aşağıdaki uç noktalar Ajan 1'in `agent/personnel-api:api/README.md` sözleşmesine göre birebir tiplenmiş ve `web/src/services/apiClient.ts` üzerinden bağlanmıştır:
- `GET /session`
- `GET /stores`
- `GET /people?store=...`
- `GET /today`
- `GET /corrections?store=...`
- `GET /timesheet?store=...&person=...`
- `POST /events` (`Idempotency-Key` + deterministik gövde tekrarı)
- `POST /corrections` (`Idempotency-Key`)
- `POST /approve` (`Idempotency-Key` + `revision` bayrağı)

## 2. Demo / Örnek Veri Servisiyle Hazırlanan Modüller (`demoStore`)
Backend geliştirmesi tamamlanana kadar aşağıdaki alanlar `VITE_ENABLE_DEMO_MODE=true` iken `web/src/services/demoStore.ts` ve `web/src/mocks/demoData.ts` üzerinden çalışır (üretimde `VITE_ENABLE_DEMO_MODE=false` ile devre dışı kalır):
- Kimlik giriş/çıkış ekranı (`LoginPage`) ve demo rol değiştirici
- Mağaza ekleme / GPS yarıçapı düzenleme
- Vardiya takvimi, vardiya ekleme, otomatik öneri önizlemesi ve vardiya takas taslağı
- İzin bakiyesi, izin talebi oluşturma/iptal/onaylama
- Sunucu onaylı maaş dökümü görüntüleme (istemcide hesaplama yapılmaz)
- Bildirim ve duyuru merkezi
- İşlem geçmişi (`audit_logs`) ve dönem kilidi aç/kapa
- Raporlama karşılaştırma grafikleri ve CSV/PDF indirme tetikleyicileri

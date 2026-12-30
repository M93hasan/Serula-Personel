# Test ve Kalite Raporu (`web/docs/TEST_REPORT.md`)

> Tarih: 30/12/2026 · Dal: `agent/mobile-web`

## 1. Test Özeti
- **TypeScript (`tsc -b` / `vite build`):** Başarılı (0 hata).
- **Birim Testleri (`vitest run`):** 2 dosya, **7 / 7 test geçti**.
  - Ajan 1 hata kodları Türkçe eşlemesi (`OUTSIDE`, `LOW_ACCURACY`, `LOCKED`, `PIN_REQUIRED`)
  - `Asia/Amman` 24 saat ve `DD/MM/YYYY` tarih formatı
  - `Idempotency-Key` tekilliği ve `KEY_REUSED` (409) kontrolü
  - Şirket A / Şirket B veri izolasyonu
  - Onaysız mağaza (`PIN_REQUIRED`) engeli
  - `MobileShell` (430 px kısıtı) ve `StatusCard` bileşen testleri
- **Tarayıcı E2E Testleri (`playwright test`):** 3 cihaz profili (`iphone-15` 390×844, `android-360` 360×800, `desktop-1366` 1366×768) üzerinde **9 / 9 test geçti (16.7 sn)**.

## 2. Doğrulama Ayrımı (Gerçek API Sözleşmesi vs Örnek Veri)
| Özellik | Doğrulama Yöntemi | Durum |
|---|---|---|
| Ajan 1 sözleşme tipleri, hata kodları, `Idempotency-Key` tekrarı | Birim testi + `apiClient.ts` | Sözleşme uyumlu |
| Giriş/çıkış/mola akışı, `OUTSIDE` & `PIN_REQUIRED` engeli | DemoStore + Playwright E2E | Geçti (Demo) |
| Yetkisiz URL erişimi (`/owner` → `/unauthorized`) | React Router guard + E2E | Geçti |
| Masaüstü ortalanmış telefon kabuğu + sıfır yatay taşma | Playwright E2E (390/360/1366 px) | Geçti |
| Koyu tema ve alt menü navigasyonu | Playwright E2E | Geçti |
| Canlı backend HTTP çağrıları (`fetch` Workers/D1) | — | Backend yayını bekliyor |

## 3. Ekran Görüntüleri (`web/docs/screenshots/`)
15 ekran görüntüsü `iphone-15` (390×844) profilinde otomatik olarak üretilmiştir:
`01-login.png` – `15-dark-theme.png`.

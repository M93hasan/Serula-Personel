# Tasarım Sistemi ve Ortak Bileşenler (`web/docs/UI_COMPONENTS.md`)

## Renk Paleti ve Tema
`web/src/styles/index.css` içinde CSS değişkenleri üzerinden açık (`#F5F5F7` / `#FFFFFF` / `#007AFF`) ve koyu (`#101114` / `#1C1D21` / `#0A84FF`) temalar tanımlanmıştır. `ThemeProvider` varsayılan olarak sistem temasını (`prefers-color-scheme`) takip eder ve kullanıcı seçimine göre `data-theme="light" | "dark"` uygular.

## Bileşen Kataloğu
| Bileşen | Konum | Açıklama |
|---|---|---|
| `MobileShell` | `src/layouts/MobileShell.tsx` | Masaüstünde ortalanmış 430 px telefon çerçevesi, mobilde tam genişlik, güvenli alanlar |
| `BottomNavigation` | `src/components/navigation/BottomNavigation.tsx` | iOS benzeri alt sekme çubuğu, okunmamış bildirim rozeti, `role="tablist"` |
| `PageHeader` | `src/components/navigation/PageHeader.tsx` | Yapışkan üst başlık ve hızlı tema değiştirici |
| `StatusCard` | `src/components/shared/StatusCard.tsx` | Yuvarlatılmış kart ve ikon+metin durum rozeti |
| `EmployeeAvatar` | `src/components/shared/EmployeeAvatar.tsx` | Baş harf avatarı (`sm`, `md`, `lg`) |
| `StoreSelector` | `src/components/shared/StoreSelector.tsx` | Erişilebilir mağaza seçici |
| `ActionButton` | `src/components/ui/ActionButton.tsx` | En az 44×44 px dokunma alanı, yükleme göstergesi ve varyantlar |
| `BottomSheet` | `src/components/ui/BottomSheet.tsx` | Yerleşik `<dialog>` (`showModal()`), `Esc` ve dış tıklama ile kapanma |
| `ConfirmationDialog` | `src/components/ui/ConfirmationDialog.tsx` | Onay iletişim kutusu |
| `ToastNotification` | `src/components/ui/ToastNotification.tsx` | `aria-live="polite"` bildirim yığını |
| `DatePicker` / `TimePicker` | `src/components/forms/FormControls.tsx` | 24 saat ve tarih giriş alanları |
| `SearchInput` / `FilterPanel` | `src/components/forms/FormControls.tsx` | Arama kutusu ve yatay kaydırılabilir filtre çipleri |
| `EmptyState` / `LoadingSkeleton` / `ErrorState` | `src/components/shared/FeedbackStates.tsx` | Boş, yükleniyor (`aria-busy`) ve hata (`role="alert"`) durumları |

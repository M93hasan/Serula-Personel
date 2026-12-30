# Serula Personel — Mobil Web Arayüzü (`web/`)

Bu dizin, [README.md](../../README.md) ve [Issue #2](https://github.com/M93hasan/Serula-Personel/issues/2) kapsamında geliştirilen React + TypeScript + Tailwind CSS tabanlı mobil öncelikli web uygulamasını içerir.

## Teknoloji Yığını
- **Çekirdek:** React 19, TypeScript (strict), Vite 6, Tailwind CSS v4
- **Yönlendirme & Veri:** React Router v7, TanStack Query v5
- **Form & Doğrulama:** React Hook Form, Zod
- **İkonlar & Test:** Lucide Icons, Vitest, Testing Library, Playwright

## Kurulum ve Çalıştırma
```bash
cd web
npm install
cp .env.example .env
npm run dev
```

## Ortam Değişkenleri
- `VITE_API_BASE_URL`: Ajan 1 backend API kök adresi.
- `VITE_ENABLE_DEMO_MODE`: Yalnızca yerel/önizleme testleri için `true` yapılabilir. **Üretim derlemelerinde `false` olmalıdır.**

## Komutlar
- `npm run lint`: TypeScript tip kontrolü (`tsc --noEmit`)
- `npm test`: Vitest birim testleri
- `npm run build`: Üretim derlemesi (`dist/`)
- `npm run test:e2e`: Playwright tarayıcı testleri (iPhone 15, Android 360px, Masaüstü 1366px)

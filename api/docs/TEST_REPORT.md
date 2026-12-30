# Yerel test raporu

30 Aralık 2026 · Node 24.24.0 · geçici SQLite · sentetik kullanıcılar

`node --test api/test/*.test.ts` ile 17 test başarılı oldu. Önceki yedi senaryo korunarak beş migration tüm test şemalarına uygulandı. İki bağımsız SQLite bağlantısı aynı anda giriş yazdığında tek olay oluştu. Aynı anahtar ve farklı işlem reddedildi. Yıl geçişi, mola, eksik çıkış, manuel ziyaret ve mola, dönem kilidi, sahip revizyonu, mağaza ve şirket sınırları, yetkisiz ücret erişimi, JOD ters işlemi, takas, bildirim, toplu geri alma, davet, oturum süresi ve yedek bütünlüğü sınandı.

Ayrı HTTP kontrolünde geçici demo kuruldu, davet kullanıldı, e-posta ve parola ile oturum açıldı ve /session sahibi döndürdü. Worker testi D1 batch çağrılarını SQLite ile ve R2 nesnelerini Map ile taklit eder. Cloudflare hizmetinde, gerçek tarayıcıda veya Antigravity uygulamasında çalıştırılmadı. Node TypeScript sözdizimini doğrudan çalıştırdı. Bağımsız statik tip denetimi yapılmadı.

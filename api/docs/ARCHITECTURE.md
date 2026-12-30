# Çalışma akışı

local.ts yalnız döngü adresinden HTTP kabul eder. auth.ts oturumu doğrular. service.ts aynı kişi ve şirket bağlamında idempotans, erişim kontrolü, zaman olayları ve işlem sınırını yönetir. Yanıt kaydı ve değişiklikler tek SQLite işlemi içinde kalır. operations.ts yönetim, izin ve onay yollarını çalıştırır. roster.ts zaman aralığı kurallarını, reports.ts gerçekleşen süreleri, ledger.ts elle teyit edilen tutarları işler.

worker.ts bağımsız bir D1 adaptörüdür. Node sunucusunun tüm yollarını sunmaz. D1 ve Node oturumları aynı ortamda birlikte çalıştırılmadı. İki adaptörü aynı veritabanında paralel yazıcı olarak kullanmayın. İstek tekrar kayıtları farklı tablolardadır.

Kod özgün TypeScript'tir. README §21’deki projelerden kaynak veya bağımlılık aktarılmadı.

# Antigravity entegrasyon durumu

| Alan | Yerel Node | Worker |
|---|---|---|
| Giriş, davet ve parola | HTTP giriş ve terminal daveti | Oturum üretimi yok |
| Oturum görüntüleme, GPS olayları | Var | SQLite ile benzetim |
| Mağaza, kişi ve geçici atama | Var | Yok |
| Dashboard, izin, düzeltme, denetim | Temel yollar var | Yok |
| Vardiya, öneri, takas ve takvim | Temel yollar var | Yok |
| Puantaj, CSV, bildirim, duyuru | Temel yollar var | Yok |
| Ödeme ve ay kapanışı | Manuel defter ve ilk kapanış özeti | Yok |
| Özel belge | Yok | R2 benzetimi |

İlk bağlantı için Node 24 ve sahte veri kullanın. GET /session ardından GET /stores ve GET /today çağırın. required store alanını sunucunun döndürdüğü kimlikten seçin. Planlama görünümü için GET /shifts, istek kutusu için GET /approvals kullanın. Bağlantı koparsa bekleyen işlemin anahtarını koruyun. Yanıt almadan puantaj değişikliğini tamamlandı göstermeyin.

## Açık işler

- Arayüzle uçtan uca test, gerçek D1 eşzamanlılık testi, Cron, tam Worker kapsamı ve gerçek R2 testi.
- Düşük GPS doğruluğu için özel onay kuyruğu, şüpheli hareket analizi, aktif mağaza geçişleri ve saha teyidi.
- Mağaza bazlı arama, toplu kişi yükleme, yetki profilleri, ayrıntılı geçmiş, oturum ikinci faktörü.
- Resmî teyitli yıllık Ürdün tatil verisi, Ramazan saatlerinin otomatik uygulanması, ücretli mola, gece, haftalık tatil ve izin devri. Cuma otomatik kapalı değildir.
- Alternatif vardiya planları, şablonlar, rol ve müsaitlik optimizasyonu, plan değişikliğinde tam bildirim kapsamı.
- Kesin bordro, avans onayı, kapsamlı ay revizyonu, mağaza maliyetleri, otomatik uyarılar, Excel ve PDF, şirket bazlı yedek geri yükleme.
- Tam sayfalama, şema doğrulaması, performans ölçümü, hata izleme ve yetki değişikliği testleri.

Bu dal üretime hazır değildir. Ana dal, Cloudflare kaynakları ve frontend değiştirilmedi.

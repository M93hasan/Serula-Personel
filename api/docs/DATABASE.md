# Veritabanı

Yerelde local.ts her migration dosyasını sırayla uygular ve schema_history tablosuna kaydeder. Önceki 0001 kurulumu tanınır. Diğer elle kurulmuş ara şemalar için boş test veritabanı kullanın.

| Sıra | İçerik |
|---|---|
| 0001 | Şirket, mağaza, kişi, atama, olay, düzeltme, vardiya ve kilit |
| 0002 | Oturum, davet, izin, denetim, takvim ve bildirim |
| 0003 | Ödeme defteri, takas ve duyuru |
| 0004 | Worker işlem kimliği, tekrar kaydı ve belge üst verisi |
| 0005 | Manuel düzeltme ve dönem özeti |

Bileşik yabancı anahtarların ilk bileşeni şirkettir. Dönem özeti şirket, ay ve revizyona bağlıdır. Örnek mağazalar db/seeds/dahab.sql ile bir kez eklenir. Tekrar çalıştırmak mevcut ayarları değiştirmez.

Yerel yedek için yazıcıları durdurun ve VACUUM INTO ile ayrı, erişimi sınırlı bir hedef oluşturun. Kopyayı salt okunur açın. integrity_check sonucu ok, foreign_key_check sonucu boş olmalı. Tablo sayıları ve örnek puantajı karşılaştırın. Kopyayı ayrı test yolunda açıp oturum ve davetleri iptal edin. Aslı doğrulama bitene kadar saklayın. Bu yöntem tüm şirketleri içerir. Müşteriye verilecek tek şirket dışa aktarımı değildir.

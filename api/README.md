# Serula Personel · API ilk teslimi (#1)

Node 24 ile depo kökünde `node --test api/test/*.test.ts` çalıştırın. Ek paket gerekmez. Testler geçici SQLite veritabanını kendileri kurar. Gerçek personel ve konum verisi kullanmayın.

## Entegrasyon sınırı

Boş yerel SQLite veritabanında `db/migrations/0001_core.sql` bir kez uygulanır.
`handler(db)(request, principal)` bir Fetch Response döndürür. Kimlik sağlayıcısı henüz seçilmedi. Sunucu, doğruladığı oturumdan elde ettiği `{company,id}` değerini veya oturum yoksa null vermelidir. Tarayıcıdan gelen başlık, sorgu ve gövdeyi principal olarak kullanmayın. Dış erişime açmadan önce oturum, istek boyutu, CSRF ve hız sınırı katmanlarını tamamlayın. Bu yerel adaptör Node SQLite kullanır. Workers/D1 için işlem modeli ayrıca doğrulanmalıdır.

## Erişim matrisi

| İşlem | Personel | Müdür | Sahip |
|---|---|---|---|
| Mağaza ve kişi listesi | Güncel atama ve kendi kaydı | Yetkili mağaza | Kendi şirketi |
| Giriş, mola, çıkış ve eksik çıkış talebi | Kendisi | Kendisi | Kendisi |
| Puantaj ve talep okuma | Kendi kaydı ve aktif atama | Yetkili mağaza | Kendi şirketi |
| Başkasının talebini onaylama | Hayır | Yetkili mağaza | Kendi şirketi |
| Kilitli dönemde revizyon | Hayır | Hayır | Açık revizyon işareti ile |
| Maaş | Bu sürümde veri dönmez | Ek yetki bilgisi | Yetki bilgisi |

Şirket + kişi ve şirket + mağaza bileşik anahtarlardır. Atamalar başlangıç dahil, bitiş hariçtir. Vardiyalar planı, olaylar gerçekleşeni tutar. Düzeltme son olaya bağlanır. Onay ayrı bir çıkış olayı ekler. İlk kayıt korunur. Araya normal işlem girerse talep geçersizleşir (superseded). Kilit şirket ve ay bazındadır. Yetkili onay ilgili kilitlerin sürümünü artırır. Olaydaki revision alanı revizyon göstergesidir.

## Antigravity için örnekler

Tüm zamanlar UTC Unix milisaniyesidir. Tarihler Asia/Amman, hafta başlangıcı pazar. Örnekler bağımsızdır. Kimlikler temsilidir.

| GET | Örnek yanıt |
|---|---|
| /session | `{"company":"A","id":"e","role":"employee","zone":"Asia/Amman","payroll":false}` |
| /stores | `[{"id":"one","name":"Test 1","verified":0}]` |
| /people?store=one | `[{"id":"e","name":"E"}]` |
| /today | `{"date":"2026-12-30","week":"2026-12-27","shifts":[{"store":"one","starts":1798614000000,"ends":1798642800000}],"allowed":["start"],"activeStore":null}` |
| /corrections?store=one | `[{"id":1,"person":"e","proposed":1798642800000,"reason":"Unuttum","requested":1798646400000,"approved_event":null,"superseded":null}]` |
| /timesheet?store=one&person=e | `{"events":[],"planned":[],"work":{},"breaks":{},"incomplete":false}` |

work ve breaks tarih başına milisaniye döndürür. Açık kaydın henüz bitmeyen kısmı toplama girmez. allowed yalnız olay sırasını bildirir. Atama, pin, GPS ve kilit kontrolleri yazarken yapılır.

POST için JSON ve her yeni işlemde farklı `Idempotency-Key` (1–100 harf, rakam, alt çizgi veya tire) gönderin. Bağlantı koparsa aynı anahtar ve aynı gövdeyle tekrarlayın. Başarılı yanıt tekrar döner. Anahtar aynı kişi ve şirkette farklı yol veya içerikle kullanılırsa 409 döner. Alan sırasını değiştirmeyin.

| POST | Gövde | Başarılı yanıt |
|---|---|---|
| /events | `{"store":"one","action":"start","fix":{"lat":0,"lon":0,"accuracy":5,"sampled":1798614000000}}` | `{"seq":1,"at":1798614000100}` |
| /events | `{"store":"one","action":"pause"}` | `{"seq":2,"at":1798621200000}` |
| /corrections | `{"proposed":1798642800000,"reason":"Unuttum"}` | `{"id":1}` |
| /approve | `{"id":1,"revision":true}` | `{"seq":4,"at":1798642800000}` |

start → pause → resume → end veya start → end. Mola tekrarlanabilir. start ve end için anlık konum gereklidir. Konum koordinatları olay tablosuna yazılmaz. Örnek koordinatlar yalnız test içindir. Irbid, Mecca Mall ve Abdali Mall için README §22 geçerlidir. Saha onayına kadar verified=0 kalır. Geçici GPS eşikleri 60 saniye ve en fazla 30 m veya daha küçükse mağaza yarıçapıdır. Sınır dahildir. 50 m varsayılanı değiştirilebilir.

Hata biçimi `{"error":"OUTSIDE"}`. 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 BAD_SEQUENCE / KEY_REUSED / LOCKED / STALE_REQUEST / PENDING, 422 PIN_REQUIRED / INVALID_FIX / STALE_FIX / LOW_ACCURACY / OUTSIDE / INVALID_CORRECTION / INVALID_KEY. Kesintide başarı göstermeyin.

## Kalan işler

- P0 kapsamında kimlik sağlayıcı, mağaza ve vardiya yönetimi, izin kayıtları, dönem kapatma, diğer düzeltme türleri ve saha doğrulaması bekliyor. Ücretli mola, izin, çakışma ve yarım gün tatil örnekleri rules.ts içinde test edilir. Henüz canlı takvime ve puantaj API’sine bağlı değildir.
- P1 sırası vardiya önerileri, uyarılar, belge erişimi, yedekten dönüş testi, raporlar ve ödeme geçmişi. Bordro ülkesi, para birimi, net/brüt ve muhasebe kuralları onay bekliyor. Maaş hesaplanmaz.

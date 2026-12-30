# Serula Personel

> Durum: Taslak gereksinimler — işletme sahibi incelemesi bekleniyor. Açık geliştirme onayı olmadan kodlama, altyapı kurulumu veya yayın yapılmayacaktır.

## 1. Amaç
Üç fiziksel ayakkabı mağazasında, mağaza başına yaklaşık 5–6 çalışan için merkezi personel, vardiya, puantaj ve maaş yönetimi. Fiziksel parmak izi cihazı veya başka donanım kullanılmayacaktır. Mağaza sayısı artırılabilir olmalıdır.

## 2. Platform ve tasarım
İlk sürüm yalnızca web tabanlıdır. iOS ve Android native uygulamaları kapsam dışıdır. Bilgisayar tarayıcısında bile ortalanmış iPhone 15 benzeri mobil uygulama görünümü korunacaktır. Telefon ekranında çerçeve ekranı gereksiz daraltmamalıdır. iOS benzeri düğmeler, kartlar, alt navigasyon, yuvarlatılmış köşeler, güvenli alanlar, okunaklı tipografi ve dokunmatik kullanım. Masaüstü dashboard görünümüne otomatik geçiş yapılmayacaktır. Açık/koyu tema öneridir. Marka ve isim geçicidir. İleride native mobil uygulama için API ve iş kuralları arayüzden ayrılacaktır.

## 3. Yetkiler
- İşletme sahibi: tüm mağazalar, personel, vardiyalar, maaşlar, onaylar ve raporlar.
- Müdür: yetkili olduğu mağazanın vardiya ve personel kayıtları; maaş erişimi ayrıca yetkilendirilir.
- Personel: yalnızca kendi vardiyası, giriş/çıkış, mola, izin ve ücret kayıtları.
Sunucu tarafında her istekte rol ve mağaza yetkisi doğrulanmalıdır.

## 4. Mağaza ve personel
Mağaza adı, koordinatları, izin verilen konum yarıçapı, aktiflik; personel adı, mağaza ataması, işe başlama tarihi, ücret sözleşmesi, haftalık çalışma süresi, rol ve aktiflik. Geçici başka mağaza görevlendirmesi desteklenir. İşten ayrılanların geçmiş kayıtları korunur.

## 5. Konum doğrulamalı giriş/çıkış
Personel kendi telefonundan İşe Başla, Mola Başlat, Mola Bitir ve İşi Bitir işlemlerini yapar. Giriş ve çıkış yalnızca yetkili mağazanın konum sınırı içinde yapılır. Önerilen başlangıç yarıçapı 50 metre, yönetici tarafından değiştirilebilir. GPS doğruluğu ve konum güncelliği kontrol edilir; sunucu mesafeyi ve zamanı doğrular. Konum yalnızca işlem anında alınır; sürekli takip yapılmaz. Sahte GPS riski tamamen ortadan kaldırılamaz. GPS hatası, internet kesintisi veya unutulan kayıt için gerekçeli düzeltme talebi ve yönetici onayı gerekir. Çift kayıt, açık vardiya ve tutarsız zaman sıralaması engellenir. Orijinal kayıtlar ve düzeltme geçmişi saklanır.

## 6. Vardiya yönetimi
Müdür haftalık vardiya hazırlar, yayınlar ve günceller. Personel kendi vardiyasını görür; değişikliklerde bildirim alır. Çakışan vardiyalar kontrol edilir. Gece yarısını aşan vardiyalar, haftalık tatil, resmi tatil, ücretli/ücretsiz izin ve farklı mağazada görevlendirme desteklenir. Planlanan ve gerçekleşen süreler ayrı tutulur.

## 7. Puantaj
Günlük, haftalık ve aylık çalışma süreleri; molalar; geç kalma, erken çıkma, eksik çalışma, devamsızlık ve fazla mesai ayrı hesaplanır. Ücretli ve ücretsiz mola/izin ayrımı yapılır. Eksik kayıtlar işaretlenir, yönetici onayından sonra hesaplamaya alınır. Europe/Istanbul saat dilimi kullanılır; sunucu zaman damgaları saklanır. Ay kapanışında kayıtlar kilitlenir; yetkili düzeltme yeni revizyon oluşturur.

## 8. Maaş ve bordro
Her personelin farklı ücreti olabilir. Hedef, ay kapanışında onaylı verilerle kesin net ücret hesaplamaktır. Ay içindeki değerler kapanışa kadar değişebilir. Fazla mesai, ücretli/ücretsiz izin, avans, yemek/yol ve yasal kesintiler için ayrı kayıtlar öngörülür. Eksik çalışma otomatik olarak hukuka aykırı ücret kesintisine dönüşmemelidir. Türkiye mevzuatı, dönemsel oranlar ve muhasebeci doğrulaması gereklidir. Brüt veya net maaş giriş yöntemi henüz kararlaştırılmadı; kesin formüller ve resmi bordro kapsamı muhasebeciyle netleştirilmeden uygulanmayacaktır. Hesaplamalar izlenebilir, kuruş hassasiyetinde ve sürümlenmiş olmalıdır.

## 9. Ekranlar
Personel: giriş, bugün/işe başla-bitir, mola, vardiya takvimi, çalışma geçmişi, maaş özeti, izin ve düzeltme talepleri, bildirimler, profil.
Müdür: mağaza özeti, çalışan durumu, haftalık vardiya, puantaj, onaylar.
İşletme sahibi: mağaza seçimi, tüm personel, vardiyalar, puantaj, maaş/bordro, raporlar, ayarlar ve işlem geçmişi.
Tüm ekranlar iPhone benzeri mobil web tasarımını korur.

## 10. Bildirim ve raporlama
Vardiya yayınlama/değişikliği, unutulan giriş/çıkış, onay sonucu ve dönem kapanışı bildirimleri. Web bildirimleri tarayıcı izinleri ve platform desteğine bağlıdır; uygulama içi bildirim temel yöntemdir. Mağaza ve personel bazlı tarih filtreleri; aylık puantaj ve bordro çıktıları. Excel/PDF dışa aktarma öneridir.

## 11. Teknik mimari (öneri, onay bekliyor)
TypeScript tabanlı mobil öncelikli web arayüzü, ayrı API ve ilişkisel veritabanı. Kimlik doğrulama, rol bazlı erişim, sunucu tarafı konum/saat doğrulama, ayrı puantaj ve bordro servisleri. Veri modeli: stores, users, employees, assignments, shifts, attendance_events, breaks, leave_requests, correction_requests, pay_rules, payroll_periods, payroll_items, notifications, audit_logs. Hosting ve teknoloji seçimi daha sonra yapılacaktır.

## 12. Güvenlik ve KVKK
HTTPS, güvenli oturumlar, en az yetki, veri izolasyonu, denetim kayıtları, yedekleme, veri saklama ve silme politikaları. Konum ve maaş verileri erişim kontrollü tutulur; amaçla sınırlı veri işleme ve çalışan aydınlatması sağlanır. Gerçek personel verileri GitHub'a yüklenmez.

## 13. Geliştirme sırası (onay sonrası)
1. Gereksinim ve ekran tasarımının onayı.
2. Kimlik, roller, mağaza ve personel altyapısı.
3. Konumlu giriş/çıkış, mola ve düzeltmeler.
4. Vardiya, izin ve bildirimler.
5. Puantaj ve dönem kapanışı.
6. Muhasebeci onaylı maaş motoru ve raporlar.
7. Güvenlik, mobil/masaüstü tarayıcı testleri ve pilot mağaza.
8. Kullanıcı onayıyla yayın. Native mobil sürüm yalnızca sonraki açık talimatla.

## 14. Kabul kriterleri
Yetkisiz mağazadan giriş engellenir; telefon saati değiştirilerek kayıt manipüle edilemez; personel başkasının ücretini göremez; vardiya değişikliği görünür; unutulan kayıt onaylı şekilde düzeltilir; gece vardiyası ve mola hesapları doğru çıkar; kapanan dönem izinsiz değiştirilemez; muhasebe test örnekleriyle net maaş doğrulanır; bilgisayarda da iPhone benzeri görünüm korunur.

## 15. Kapsam dışı
Satış, ciro, satış primi, kasa/POS, stok, fiziksel parmak izi cihazı, sürekli GPS takibi ve ilk sürümde native mobil uygulama.

## 16. Açık kararlar
Brüt/net ücret yöntemi, resmi bordro kapsamı, fazla mesai ve mola kuralları, bildirim kanalları, hosting, kesin ürün adı ve tasarım ayrıntıları. Bu belge kullanıcı tarafından düzenlenecektir.

## 17. Ek işletme özellikleri
- Mağazalar arası geçici görevlendirme: tarih aralığı, mağaza yetkisi ve vardiya kontrolü.
- Vardiya takası: çalışanların kabulü ve müdür onayı; çakışma ve dinlenme kontrolü.
- İzin bakiyesi: yıllık izin hak edişi, kullanım ve kalan günler; hastalık ve diğer izin kayıtları.
- Maaş ödeme geçmişi: ödeme tarihi, kısmi ödeme, avans ve kalan bakiye; banka entegrasyonu zorunlu değildir.
- Mağaza bazlı personel maliyeti: aylık karşılaştırma, net ücret ve işveren maliyeti ayrı gösterilir.
- Otomatik vardiya önerisi: müsaitlik, izinler, çalışma kuralları ve mağaza ihtiyacı; müdür onayı olmadan yayınlanmaz.
- Personel dosyası: sözleşme ve gerekli belgeler, sınırlı erişim ve saklama politikası.
- İşlem geçmişi: kim, ne zaman, hangi kaydı değiştirdi; önceki ve yeni değerler yetkili kişilere görünür.
- İşletme sahibi açılış ekranı: üç mağazanın bugün çalışan, beklenen, geç kalan, izinli ve eksik kayıtlı personeli tek bakışta; durumlar giriş kayıtlarına dayanır, sürekli GPS takibi yapılmaz.

## 18. Cloudflare yayın planı (öneri)
GitHub bağlantısı, Workers veya Pages ile web yayını, Workers API, D1 ilişkisel veritabanı ve gerekirse özel erişimli R2 belge depolaması değerlendirilecektir. Önerilen alan adı: personel.serula.site; kesin kullanıcı onayı ve DNS uygunluğu bekleniyor. Test ve üretim ortamları ayrılacak, gizli anahtarlar repoya yazılmayacak. HTTPS, erişim kontrolü, yedekleme ve yayın öncesi test zorunlu. Bu bölüm yalnızca planlamadır; Cloudflare kurulumu, DNS değişikliği, kodlama ve yayın henüz yapılmayacaktır.

## 19. Operasyonel yönetim ve güvenilirlik
- Mağaza çalışma saatleri: mağaza bazında haftanın günlerine göre açılış/kapanış, istisnai günler ve minimum personel ihtiyacı; vardiya planı bu kurallarla doğrulanır.
- Resmî tatil takvimi: Türkiye'deki tatiller ve yarım günler, yıllık güncelleme ve yetkili düzeltme; ücret etkisi muhasebeci onaylı kurallarla hesaplanır.
- Devamlılık göstergeleri: zamanında giriş, vardiya uyumu ve devamsızlık; onaylı izinler ayrı değerlendirilir, satış veya prim ölçülmez. Otomatik disiplin veya ücret kesintisi yapılmaz.
- Duyuru merkezi: şirket, mağaza veya yetkili çalışan grubu bazında duyuru, yayın tarihi, okunma durumu ve bildirim.
- Dijital maaş dökümü: çalışan yalnızca kendi onaylı aylık dökümünü görüntüler; teslim alındı kaydı ödeme kanıtı veya yasal haklardan feragat anlamına gelmez.
- Akıllı uyarılar: eksik giriş/çıkış, vardiya çakışması, yetersiz personel, fazla mesai ve dinlenme ihlali riski; yetkili yöneticilere bildirim ve tekrar kontrolü.
- Düzenli otomatik yedekleme: şifreli ve erişim kontrollü yedekler, saklama süresi, geri yükleme testleri ve felaket kurtarma planı; kesin sıklık altyapı seçiminde belirlenir.

## 20. Çoklu şirket desteği
İlk kullanım tek işletmenin üç mağazasıdır. Mimari, ileride farklı işletmelerin bağımsız şirket hesapları açabilmesine uygun tasarlanacaktır. Her mağaza, personel, vardiya, maaş, belge, bildirim ve denetim kaydı şirket kimliğiyle ilişkilendirilir. Sunucu her istekte şirket üyeliğini ve rolü doğrular; şirketler arası veri erişimi varsayılan olarak engellenir. Dosya depolama, raporlar ve yedekler de şirket bazında izole edilir. Otomatik testler farklı şirketlerin birbirlerinin verilerini okuyamadığını veya değiştiremediğini doğrular. Abonelik, ödeme altyapısı ve ticari paketler ilk sürümün zorunlu kapsamı değildir; ayrıca onaylanacaktır. Bu ek gereksinimler yalnızca planlama belgesine işlenmiştir; geliştirme ve yayın için açık kullanıcı talimatı beklenir.

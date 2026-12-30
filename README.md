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
Müdür haftalık vardiya hazırlar, yayınlar ve günceller. Personel kendi vardiyasını görür; değişikliklerde bildirim alır. Çakışan vardiyalar kontrol edilir. Gece yarısını aşan vardiyalar, haftalık tatil, resmi tatil, ücretli/ücretsiz izin ve farklı mağazada görevlendirme desteklenir. Planlanan ve gerçekleşen süreler ayrı tutulur. Takvim haftası varsayılan olarak pazar günü başlar ve cumartesi biter. Cuma/cumartesi hafta sonu olarak işaretlenir; mağazanın fiilen açık olduğu günler ve personelin haftalık izin günü ayrıca tanımlanır.

## 7. Puantaj
Günlük, haftalık ve aylık çalışma süreleri; molalar; geç kalma, erken çıkma, eksik çalışma, devamsızlık ve fazla mesai ayrı hesaplanır. Ücretli ve ücretsiz mola/izin ayrımı yapılır. Eksik kayıtlar işaretlenir, yönetici onayından sonra hesaplamaya alınır. Varsayılan işletme saat dilimi `Asia/Amman` (Ürdün) olacaktır; sunucu zaman damgaları UTC olarak saklanır, vardiya, günlük/haftalık puantaj ve ay kapanış sınırları mağazanın saat dilimine göre hesaplanır. Ay kapanışında kayıtlar kilitlenir; yetkili düzeltme yeni revizyon oluşturur.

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
Brüt/net ücret yöntemi, resmi bordro kapsamı, fazla mesai ve mola kuralları, bildirim kanalları, hosting, kesin ürün adı ve tasarım ayrıntıları. Takvim ülkesi Ürdün olarak kesinleşmiştir; bordro/iş hukuku ülkesi ve para birimi ayrıca kullanıcı ve muhasebeci tarafından doğrulanacaktır (önceki Türkiye bordro referansları bu karar verilene kadar kesinleşmiş gereksinim değildir). Bu belge kullanıcı tarafından düzenlenecektir.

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
- Resmî tatil takvimi: Ürdün (`JO`) ulusal ve dinî tatilleri esas alınır. Miladi takvim kullanılır; Ramazan Bayramı, Kurban Bayramı, Hicri Yılbaşı, Mevlid, Bağımsızlık Günü (25 Mayıs), İşçi Bayramı, yılbaşı ve Noel gibi günler ve geçerli istisnalar gösterilir. Dinî tatillerin tarihleri tahminî/kesin olarak ayrılır; resmi duyurulara göre güncellenir. Takvim her yıl yeniden doğrulanır; Ürdün Başbakanlığı duyuruları ve [Ürdün resmî haber ajansı Petra](https://petra.gov.jo/) esas alınır, [Amman Borsası tatil takvimi](https://www.ammanstockexchange.jo/en/Corporate-Profile/About-Us/Official-Holiday) yardımcı kaynaktır, özel sektör için otomatik bağlayıcı sayılmaz. Yönetici mağaza bazında çalışma/izin günü ve istisna tanımlayabilir. Tatil ücretine etkisi muhasebeci onaylı ülke kurallarına göre hesaplanır; sırf takvim tatil gösteriyor diye otomatik ücret kesintisi veya fazla mesai üretilmez.
- Devamlılık göstergeleri: zamanında giriş, vardiya uyumu ve devamsızlık; onaylı izinler ayrı değerlendirilir, satış veya prim ölçülmez. Otomatik disiplin veya ücret kesintisi yapılmaz.
- Duyuru merkezi: şirket, mağaza veya yetkili çalışan grubu bazında duyuru, yayın tarihi, okunma durumu ve bildirim.
- Dijital maaş dökümü: çalışan yalnızca kendi onaylı aylık dökümünü görüntüler; teslim alındı kaydı ödeme kanıtı veya yasal haklardan feragat anlamına gelmez.
- Akıllı uyarılar: eksik giriş/çıkış, vardiya çakışması, yetersiz personel, fazla mesai ve dinlenme ihlali riski; yetkili yöneticilere bildirim ve tekrar kontrolü.
- Düzenli otomatik yedekleme: şifreli ve erişim kontrollü yedekler, saklama süresi, geri yükleme testleri ve felaket kurtarma planı; kesin sıklık altyapı seçiminde belirlenir.

## 20. Çoklu şirket desteği
İlk kullanım tek işletmenin üç mağazasıdır. Mimari, ileride farklı işletmelerin bağımsız şirket hesapları açabilmesine uygun tasarlanacaktır. Her mağaza, personel, vardiya, maaş, belge, bildirim ve denetim kaydı şirket kimliğiyle ilişkilendirilir. Sunucu her istekte şirket üyeliğini ve rolü doğrular; şirketler arası veri erişimi varsayılan olarak engellenir. Dosya depolama, raporlar ve yedekler de şirket bazında izole edilir. Otomatik testler farklı şirketlerin birbirlerinin verilerini okuyamadığını veya değiştiremediğini doğrular. Abonelik, ödeme altyapısı ve ticari paketler ilk sürümün zorunlu kapsamı değildir; ayrıca onaylanacaktır. Bu ek gereksinimler yalnızca planlama belgesine işlenmiştir; geliştirme ve yayın için açık kullanıcı talimatı beklenir.


## 21. Açık kaynak incelemesi ve entegrasyon planı (30.12.2026)

**Durum:** Yalnızca teknik inceleme ve gereksinim planı. Dört upstream deponun sabit commit'lerinin ağaçları ve seçilmiş 66 kaynak/konfigürasyon/lisans dosyası statik olarak incelendi; kod çalıştırılmadı, bağımlılıklar kurulmadı, güvenlik veya lisans uygunluğu sertifikasyonu yapılmadı. Aşağıdaki hedef dosyalar henüz mevcut olmayabilir; isimler öneridir. Bu plan hiçbir uygulama kodunu ekleme veya yayına alma yetkisi vermez.

### 21.1 Kaynaklar, lisans ve seçim

| Kaynak | İncelenen ref | Lisans sonucu | Karar |
|---|---|---|---|
| [Horilla HR](https://github.com/horilla/horilla-hr) | [2.0 / 54ee57a7d263](https://github.com/horilla/horilla-hr/tree/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f) | [`LICENSE`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/LICENSE) — LGPL-2.1 | Vardiya, puantaj, izin, bordro ve şirket yetkisi iş akışları için referans; Django/Python kodunu taşımak yerine özgün TypeScript uygulaması |
| [e-Attendance](https://github.com/xhafism/e-attendance) | [main / 98d6f1711a28](https://github.com/xhafism/e-attendance/tree/98d6f1711a283f5f16d44a1207fa1448b44bc927) | Tam dosya ağacında LICENSE/COPYING bulunmadı; GitHub metadata lisans belirtmiyor, README'de lisans izni görülmedi | Sadece teknik fikir ve bağımsız yeniden geliştirme; kod, stil ve SQL kopyalanmayacak, yazılı izin veya doğrulanabilir lisans olmadan değişmez |
| [Geofence Attendance](https://github.com/PaakowTronics/geofence-attendance) | [main / e7a90679daac](https://github.com/PaakowTronics/geofence-attendance/tree/e7a90679daac2af448c466dd8beec751059e3aa4) | [`LICENSE`](https://github.com/PaakowTronics/geofence-attendance/blob/e7a90679daac2af448c466dd8beec751059e3aa4/LICENSE) — MIT | Seçilmiş, bağımlılıktan ayrılabilen TypeScript doğrulama ve test mantığı lisans kaydıyla uyarlamaya aday; NestJS/PostgreSQL sistemini aynen taşıma |
| [Horilla HR Mobile](https://github.com/horilla/horilla-hr-mobile) | [master / 79591c03fa31](https://github.com/horilla/horilla-hr-mobile/tree/79591c03fa315930424694178f5b94878075c076) | [`LICENSE`](https://github.com/horilla/horilla-hr-mobile/blob/79591c03fa315930424694178f5b94878075c076/LICENSE) — LGPL-2.1 | Flutter/Dart iş akışları referans alınır; özgün, iPhone boyutlu web arayüzü yapılır, ekranlar veya marka varlıkları kopyalanmaz |

MIT adayları dahil hiçbir dosya şu anda kopyalanmamıştır. Doğrudan kod kullanımı onaylanırsa dosya ve commit, telif/lisans metni, değişiklikler ve bağımlılık lisansları `THIRD_PARTY_NOTICES.md` içinde kaydedilecek; MIT'nin telif ve izin bildirimleri korunacaktır. LGPL bileşeninin doğrudan kullanılması düşünülürse dağıtım, değiştirilmiş kaynak ve yeniden bağlama yükümlülükleri uygulama biçimine göre ayrıca incelenecektir; ilk tercih bağımsız uygulamadır. Lisans kararı hukuki incelemenin yerine geçmez. Satış, satış primi ve kasa sistemi, fiziksel cihaz, biyometri/yüz tanıma ve sürekli konum takibi alınmayacaktır.

### 21.2 Horilla HR — yönetim ve iş kuralları (özgün geliştirme)

| İncelenen kaynak dosya | Kodda görülen özellik | Serula hedefi (önerilen dosya) / karar |
|---|---|---|
| [`employee/models.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/employee/models.py)<br>[`base/horilla_company_manager.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/base/horilla_company_manager.py)<br>[`base/models.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/base/models.py) | Personel ve şirket modelleri, şirket kapsamına göre sorgu yönetimi; personel vardiyası ve yönetici ilişkileri. | `api/modules/employees/service.ts`, `api/modules/tenants/access.ts`, `db/migrations/0001_core.sql`. Her sorgu şirket ve mağaza kapsamıyla sınırlandırılacak; doğrudan ORM portu yok. |
| [`base/cbv/roster.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/base/cbv/roster.py)<br>[`base/roster_writers.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/base/roster_writers.py) | Vardiya ızgarası, yayımlama, hücre düzenleme, izin kontrolü; vardiya taleplerinden ve rotasyondan plan oluşturma. | `api/modules/roster/service.ts`, `web/features/roster/WeeklyPlanner.tsx`. Taslak/yayın sürümleri, mağaza minimum kadro ve çakışma kontrolleri. Otomatik öneri ayrı Serula modülü; Horilla'da optimizasyon motoru doğrulanmadı. |
| [`base/cbv/shift_request.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/base/cbv/shift_request.py) | Vardiya değişikliği/talep yönetimi ve yetki filtreleri. | `api/modules/roster/swap-service.ts`. İki çalışanın kabulü, müdür onayı, çakışma ve dinlenme doğrulaması atomik. |
| [`attendance/models.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/attendance/models.py)<br>[`attendance/views/clock_in_out.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/attendance/views/clock_in_out.py) | Giriş-çıkış, çalışma olayları, gece vardiyası, gecikme/erken çıkış. | `api/modules/attendance/service.ts`, `api/modules/attendance/state-machine.ts`. Sunucu saati ve mağaza yetkisi, mola ve gece vardiyası; ham kayıt değişmez. |
| [`attendance/methods/punch_restrictions.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/attendance/methods/punch_restrictions.py)<br>[`attendance/tests/test_ip_and_geofence_web.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/attendance/tests/test_ip_and_geofence_web.py) | Konum ve ağ kurallarını çalışan/şirket düzeyinde değerlendirme; konum bulunmadığında ve sınır dışında ret testleri. | `api/modules/attendance/geofence-policy.ts`. Serula'da yalnızca atanmış mağaza, GPS zorunlu, konfigürasyon yoksa reddet; IP istisnasıyla giriş yok. |
| [`attendance/methods/work_record_sync.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/attendance/methods/work_record_sync.py)<br>[`attendance/tests/test_real_overtime.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/attendance/tests/test_real_overtime.py)<br>[`attendance/tests/test_manager_scope.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/attendance/tests/test_manager_scope.py) | Onaylı düzeltme sonucu günlük kayıt eşitleme, gerçekten çalışılan fazla mesai ve yönetici kapsamı test senaryoları. | `api/modules/timesheet/compute.ts`, `api/modules/attendance/corrections.ts`, `tests/attendance/approval.test.ts`. Onay, geriye dönük revizyon, bağımsız hesap. |
| [`leave/models.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/leave/models.py)<br>[`base/cbv/holidays.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/base/cbv/holidays.py) | İzin türleri, AvailableLeave ve LeaveRequest, devir/son kullanma kuralları, tatil yönetimi. | `api/modules/leave/balance.ts`, `api/modules/calendar/holidays.ts`. Ürdün tatil takvimi ve Amman saat dilimi; yarım günlere özgü muhasebe doğrulaması; izin defteri. |
| [`base/announcement.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/base/announcement.py) | Duyuru yazma, bildirim ve görüntülenme kaydı. | `api/modules/announcements/service.ts`, `web/features/announcements/Inbox.tsx`. Şirket/mağaza kapsamı ve okunma takibi. |
| [`payroll/methods/payslip_calc.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/payroll/methods/payslip_calc.py)<br>[`payroll/models/models.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/payroll/models/models.py)<br>[`payroll/models/tax_models.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/payroll/models/tax_models.py) | Sözleşme, brüt/vergi matrahı, ek ödeme, kesinti, normal/hafta tatili/resmî tatil fazla mesai bileşenleri. | `api/modules/payroll/calculate.ts`, `api/modules/payroll/rules.ts`. Yalnız hesaplama aşamalarının fikir olarak alınması; yabancı ülke vergi ve kesinti formülleri kullanılmayacak. Türkiye kuralları, brüt/net kararı ve muhasebeci örnekleri olmadan gerçek net bordro açılmaz. |
| [`payroll/models/payroll_batch.py`](https://github.com/horilla/horilla-hr/blob/54ee57a7d263bcaa6392a5e22bac21ef66b23c2f/payroll/models/payroll_batch.py) | Şirket bazlı ödeme dönemi ayarları ve bordro çalıştırma kaydı. | `api/modules/payroll/periods.ts`, `api/modules/payroll/payments.ts`. Onaylı puantaj, dönem kilidi, revizyon, avans ve ödeme geçmişi ayrı kayıtlar. |

### 21.3 e-Attendance — Cloudflare ve web mimarisi (kod kopyalamadan)

| İncelenen kaynak dosya | Kodda görülen özellik | Serula hedefi (önerilen dosya) / karar |
|---|---|---|
| [`wrangler.jsonc`](https://github.com/xhafism/e-attendance/blob/98d6f1711a283f5f16d44a1207fa1448b44bc927/wrangler.jsonc)<br>[`open-next.config.ts`](https://github.com/xhafism/e-attendance/blob/98d6f1711a283f5f16d44a1207fa1448b44bc927/open-next.config.ts)<br>[`package.json`](https://github.com/xhafism/e-attendance/blob/98d6f1711a283f5f16d44a1207fa1448b44bc927/package.json) | Next.js/OpenNext Worker, statik dosya ve D1 bağlantısı örneği. | `wrangler.jsonc`, `package.json`. Serula için özgün Workers/Pages kararı, ayrılmış staging/prod, yeni D1 kimlikleri; örnek uygulamanın bağları, alan adı, kimlikleri kullanılmaz. |
| [`src/lib/db.ts`](https://github.com/xhafism/e-attendance/blob/98d6f1711a283f5f16d44a1207fa1448b44bc927/src/lib/db.ts)<br>[`migrations/0001_initial.sql`](https://github.com/xhafism/e-attendance/blob/98d6f1711a283f5f16d44a1207fa1448b44bc927/migrations/0001_initial.sql) | Yerel SQLite ve Cloudflare D1 ortak veri erişimi; kullanıcı, oturum, devam kaydı, ayar tabloları. | `api/db/client.ts`, `db/migrations/0001_core.sql`. Serula'ya özgü şema, şirket izolasyonu, benzersiz kısıtlar; global ayarlar ve tekil kullanıcı düzeni yetersiz. |
| [`src/app/actions.ts`](https://github.com/xhafism/e-attendance/blob/98d6f1711a283f5f16d44a1207fa1448b44bc927/src/app/actions.ts)<br>[`src/lib/store.ts`](https://github.com/xhafism/e-attendance/blob/98d6f1711a283f5f16d44a1207fa1448b44bc927/src/lib/store.ts) | Konum mesafesi/çokgen kontrolü, olay kaydı, günlük/aylık raporlar. | `api/modules/attendance/service.ts`, `api/modules/reports/timesheets.ts`. Önemli fark: upstream sınır dışını isOutsideGeofence ile işaretliyor fakat logAttendance çağrısıyla başarılı kayıt yaratıyor; Serula dışarıda giriş/çıkışa kesin ret verecek. Mağaza yetkisi ve durum zinciri sunucuda zorunlu. |
| [`src/components/ClockWidget.tsx`](https://github.com/xhafism/e-attendance/blob/98d6f1711a283f5f16d44a1207fa1448b44bc927/src/components/ClockWidget.tsx)<br>[`src/components/ClockoutReminder.tsx`](https://github.com/xhafism/e-attendance/blob/98d6f1711a283f5f16d44a1207fa1448b44bc927/src/components/ClockoutReminder.tsx) | Tarayıcı konumu, çalışma durumu ve sayaç, açık sayfa üzerinden çıkış hatırlatıcısı. | `web/features/attendance/PunchPanel.tsx`, `api/jobs/reminders.ts`. Serula sayacı sunucu durumundan türetilir; bildirim sadece açık sayfaya bağlı kalmaz, destek yoksa uygulama içi bildirim. Evden/harici lokasyondan giriş ve selfie kapalı. |
| [`src/lib/auth.ts`](https://github.com/xhafism/e-attendance/blob/98d6f1711a283f5f16d44a1207fa1448b44bc927/src/lib/auth.ts)<br>[`src/app/api/auth/callback/route.ts`](https://github.com/xhafism/e-attendance/blob/98d6f1711a283f5f16d44a1207fa1448b44bc927/src/app/api/auth/callback/route.ts)<br>[`src/app/api/dev-login/route.ts`](https://github.com/xhafism/e-attendance/blob/98d6f1711a283f5f16d44a1207fa1448b44bc927/src/app/api/dev-login/route.ts)<br>[`src/middleware.ts`](https://github.com/xhafism/e-attendance/blob/98d6f1711a283f5f16d44a1207fa1448b44bc927/src/middleware.ts) | Oturum, Microsoft OAuth ve geliştirme giriş akışı. | `api/modules/auth/session.ts`. Bu auth uygulanışı kullanılmayacak: paylaşılan çerez yolunda imza doğrulaması görülmedi; bütün oturumlar güvenilir doğrulamaya dayanmalı, test giriş yolu prod'da bulunmamalı. OAuth sağlayıcısı ve kimlik doğrulama yöntemi kullanıcı onayına açık. |
| [`src/app/api/export/report/route.ts`](https://github.com/xhafism/e-attendance/blob/98d6f1711a283f5f16d44a1207fa1448b44bc927/src/app/api/export/report/route.ts)<br>[`src/app/admin/settings/page.tsx`](https://github.com/xhafism/e-attendance/blob/98d6f1711a283f5f16d44a1207fa1448b44bc927/src/app/admin/settings/page.tsx) | Yetki bazlı rapor indirme ve yönetici ayarları. | `api/modules/reports/export.ts`, `web/features/settings/StoreSettings.tsx`. Her rapor/ayar şirket ve mağaza kapsamında; CSV formül enjeksiyonu, tarih ve yetki doğrulaması. |

### 21.4 Geofence Attendance — öncelikli MIT uyarlama adayları

| İncelenen kaynak dosya | Kodda görülen özellik | Serula hedefi (önerilen dosya) / karar |
|---|---|---|
| [`apps/api/src/attendance/attendance.dto.ts`](https://github.com/PaakowTronics/geofence-attendance/blob/e7a90679daac2af448c466dd8beec751059e3aa4/apps/api/src/attendance/attendance.dto.ts) | Koordinat, doğruluk ve konum zaman damgası alanlarının DTO doğrulaması. | `api/modules/attendance/location-validation.ts`: bağımsız doğrulama yardımcılarına uyarlama adayı; sonlu/range kontrolü, eskilik, gelecek zaman ve sınır testleri. |
| [`apps/api/src/attendance/attendance.service.ts`](https://github.com/PaakowTronics/geofence-attendance/blob/e7a90679daac2af448c466dd8beec751059e3aa4/apps/api/src/attendance/attendance.service.ts)<br>[`docker/postgres/init.sql`](https://github.com/PaakowTronics/geofence-attendance/blob/e7a90679daac2af448c466dd8beec751059e3aa4/docker/postgres/init.sql) | validateLocation: GPS doğruluğu, konum yaşı, yarıçap denetimi; PostGIS mesafe sorgusu; reddedilen giriş kanıtı; sunucu saatiyle giriş/çıkış ve işlem kilidi. | `api/modules/attendance/geofence.ts`, `api/modules/attendance/service.ts`. MIT kodundan yalnız izole politika parçaları uyarlanmaya aday. PostGIS yerine bağımsız TypeScript Haversine ve D1 uyumlu atomik kısıtlar; pg_advisory_xact_lock taşınamaz. Upstream tüm etkin ofisleri tarar; Serula önce atanmış mağazaya kısıtlar. Fazla konum/IP verisi saklanmaz. |
| [`apps/api/prisma/schema.prisma`](https://github.com/PaakowTronics/geofence-attendance/blob/e7a90679daac2af448c466dd8beec751059e3aa4/apps/api/prisma/schema.prisma)<br>[`apps/api/src/attendance/attendance.controller.ts`](https://github.com/PaakowTronics/geofence-attendance/blob/e7a90679daac2af448c466dd8beec751059e3aa4/apps/api/src/attendance/attendance.controller.ts) | Employee, Office, AttendanceSession, AttendanceEvidence, AuditEvent; çalışan/gün benzersizliği ve API. | `db/migrations/0002_attendance.sql`, `api/routes/attendance.ts`. Referans şema, birebir kopya yok: tek günlük oturum kısıtı gece yarısı ve çoklu vardiya için uygun değil; vardiya kimliği/şirket kapsamı kullan. Aktif oturum tekilliği ve idempotency. |
| [`apps/api/src/attendance/attendance.service.spec.ts`](https://github.com/PaakowTronics/geofence-attendance/blob/e7a90679daac2af448c466dd8beec751059e3aa4/apps/api/src/attendance/attendance.service.spec.ts) | Yeni gün durumunun ve ikinci giriş reddinin testleri. | `tests/attendance/state-machine.test.ts`. MIT test mantığı adaptasyona aday; sınır, zaman, mağaza yetkisi, iki eşzamanlı istek, mola, gece yarısı, çoklu vardiya ve internet kesintisi testleri eklenecek. |
| [`apps/api/src/auth/auth.service.ts`](https://github.com/PaakowTronics/geofence-attendance/blob/e7a90679daac2af448c466dd8beec751059e3aa4/apps/api/src/auth/auth.service.ts) | Argon2 parola kontrolü, giriş hız sınırlaması ve refresh token rotasyonu. | `api/modules/auth/session.ts`. Yalnız güvenlik modeli referans; Redis ve Node native Argon2 doğrudan D1/Workers'a taşınmayacak; uygun kimlik hizmeti veya güvenli Worker uyumlu çözüm seçilecek. |
| [`apps/api/src/reports/reports.service.ts`](https://github.com/PaakowTronics/geofence-attendance/blob/e7a90679daac2af448c466dd8beec751059e3aa4/apps/api/src/reports/reports.service.ts)<br>[`apps/web/src/App.tsx`](https://github.com/PaakowTronics/geofence-attendance/blob/e7a90679daac2af448c466dd8beec751059e3aa4/apps/web/src/App.tsx) | Tarih/rol filtreleri ile CSV, tarayıcı üzerinden giriş ve hata geri bildirimi. | `api/modules/reports/export.ts`, `web/features/attendance/PunchPanel.tsx`. Rol, tenant ve mağaza eklenir; Serula'ya özgü mobil arayüz; mevcut UI kopyalanmaz. |

### 21.5 Horilla HR Mobile — özgün mobil web kullanım akışları

| İncelenen kaynak dosya | Kodda görülen özellik | Serula hedefi (önerilen dosya) / karar |
|---|---|---|
| [`horilla_mobile/lib/features/home/ui/punch_card.dart`](https://github.com/horilla/horilla-hr-mobile/blob/79591c03fa315930424694178f5b94878075c076/horilla_mobile/lib/features/home/ui/punch_card.dart)<br>[`horilla_mobile/lib/features/punch/data/punch_controller.dart`](https://github.com/horilla/horilla-hr-mobile/blob/79591c03fa315930424694178f5b94878075c076/horilla_mobile/lib/features/punch/data/punch_controller.dart) | Ana ekranda giriş/çıkış durum kartı, işlem hazırlama ve sunucuya gönderme ayrımı. | `web/features/attendance/PunchPanel.tsx`. Büyük İşe Başla/İşi Bitir/Mola butonları; özgün Serula görsel dili, renk/ikon/varlık kopyası yok. |
| [`horilla_mobile/lib/features/punch/data/geofence.dart`](https://github.com/horilla/horilla-hr-mobile/blob/79591c03fa315930424694178f5b94878075c076/horilla_mobile/lib/features/punch/data/geofence.dart)<br>[`horilla_mobile/lib/features/punch/data/location_service.dart`](https://github.com/horilla/horilla-hr-mobile/blob/79591c03fa315930424694178f5b94878075c076/horilla_mobile/lib/features/punch/data/location_service.dart) | Saf mesafe matematiği ve donanımdan ayrılmış konum servisi; izin reddi ve GPS kapalı durumları. | `web/lib/location.ts`. Web Geolocation API, izin ve hata durumları; istemci yalnız ön kontrol, sunucu nihai karar. Flutter/native kod yok. |
| [`horilla_mobile/lib/features/attendance/ui/correction_screen.dart`](https://github.com/horilla/horilla-hr-mobile/blob/79591c03fa315930424694178f5b94878075c076/horilla_mobile/lib/features/attendance/ui/correction_screen.dart)<br>[`horilla_mobile/lib/features/approvals/data/approvals_controller.dart`](https://github.com/horilla/horilla-hr-mobile/blob/79591c03fa315930424694178f5b94878075c076/horilla_mobile/lib/features/approvals/data/approvals_controller.dart) | Düzeltme formunda saat tutarlılığı, onay kuyruğu ve geri alma penceresi. | `web/features/attendance/CorrectionRequest.tsx`, `web/features/approvals/ApprovalInbox.tsx`. Sunucu onayı, neden, eski/yeni saat ve işlem izi; maaşa etki eden onaylar yanlışlıkla geri alınamaz. |
| [`horilla_mobile/lib/features/roster/ui/roster_screen.dart`](https://github.com/horilla/horilla-hr-mobile/blob/79591c03fa315930424694178f5b94878075c076/horilla_mobile/lib/features/roster/ui/roster_screen.dart)<br>[`horilla_mobile/lib/features/requests/ui/shift_request_screen.dart`](https://github.com/horilla/horilla-hr-mobile/blob/79591c03fa315930424694178f5b94878075c076/horilla_mobile/lib/features/requests/ui/shift_request_screen.dart) | Takvim ve yaklaşan vardiyalar, vardiya talep formu. | `web/features/roster/MySchedule.tsx`, `web/features/roster/ShiftSwapRequest.tsx`. Türkçe haftalık/aylık çizelge, Ürdün tatilleri, pazar başlangıçlı hafta ve takas onayı. |
| [`horilla_mobile/lib/features/leave/ui/leave_screen.dart`](https://github.com/horilla/horilla-hr-mobile/blob/79591c03fa315930424694178f5b94878075c076/horilla_mobile/lib/features/leave/ui/leave_screen.dart) | İzin bakiyesi, talepler, tatil listesi. | `web/features/leave/LeaveOverview.tsx`. İzin türü ve kalan gün; iş kuralları Serula API'den. |
| [`horilla_mobile/lib/features/payroll/ui/payslips_screen.dart`](https://github.com/horilla/horilla-hr-mobile/blob/79591c03fa315930424694178f5b94878075c076/horilla_mobile/lib/features/payroll/ui/payslips_screen.dart)<br>[`horilla_mobile/lib/features/payroll/ui/payslip_detail_screen.dart`](https://github.com/horilla/horilla-hr-mobile/blob/79591c03fa315930424694178f5b94878075c076/horilla_mobile/lib/features/payroll/ui/payslip_detail_screen.dart) | Son dönem ve geçmiş maaş dökümleri, ücret bileşenleri. | `web/features/payroll/MyPayslips.tsx`. Net/brüt, mesai, avans, ödenen ve bakiye ayrı; sadece kullanıcının kendi onaylı bordrosu. |
| [`horilla_mobile/lib/features/notifications/ui/notifications_screen.dart`](https://github.com/horilla/horilla-hr-mobile/blob/79591c03fa315930424694178f5b94878075c076/horilla_mobile/lib/features/notifications/ui/notifications_screen.dart)<br>[`horilla_mobile/lib/features/announcements/ui/announcements_screen.dart`](https://github.com/horilla/horilla-hr-mobile/blob/79591c03fa315930424694178f5b94878075c076/horilla_mobile/lib/features/announcements/ui/announcements_screen.dart)<br>[`horilla_mobile/lib/features/shell/ui/app_shell.dart`](https://github.com/horilla/horilla-hr-mobile/blob/79591c03fa315930424694178f5b94878075c076/horilla_mobile/lib/features/shell/ui/app_shell.dart)<br>[`horilla_mobile/lib/core/auth/session.dart`](https://github.com/horilla/horilla-hr-mobile/blob/79591c03fa315930424694178f5b94878075c076/horilla_mobile/lib/core/auth/session.dart) | Bildirim gelen kutusu, duyuru listesi, alt navigasyon ve oturum yaşam döngüsü. | `web/features/notifications/Inbox.tsx`, `web/layout/MobileShell.tsx`. Bilgisayarda da ortalanan telefon boyutlu özgün arayüz, ekran okuyucu, klavye erişimi, dokunmatik alanlar ve açık/koyu tema. Yerel uygulama sonraki açık onaya bırakılır. |

### 21.6 Entegrasyon sırası, öncelik ve test kapıları

| Öncelik | Sonraki geliştirme paketi | Tamamlanma şartı |
|---|---|---|
| P0 | Serula özgün web tasarımı, API, şirket/mağaza/personel ve kimlik | Yetki testleri: başka şirket/mağaza/personel erişimi reddedilir; staging ve üretim ayrı |
| P0 | MIT adaylarını seçerek geofence, giriş/çıkış/mola ve olay kaydı | Sınır içinde başarı; dışarıda, hatalı/eski GPS, atanmamış mağaza, eksik yetki durumunda işlem reddi; çift tıklama ve yarım kalan istekler tek kayıt |
| P0 | Vardiya, düzeltme, puantaj, izin ve mağaza atama | Amman saat diliminde gece yarısı ve ay sınırı, pazar başlangıçlı hafta, bir günde birden fazla vardiya, molalar, geçmiş kayıt düzeltmesi, Ürdün resmî tatil/yarım gün, onay ve kilitleme |
| P1 | Vardiya takası, asgari kadro, uyarılar, duyurular ve otomatik öneri | Kural ihlali ve çakışma uyarısı; taslak müdür onaysız yayınlanmaz; bildirimler tekrar etmez |
| P1 | Maaş/bordro, avans, ödeme geçmişi ve rapor | Net/brüt seçimi ile Türkiye mevzuatı ve uzman onaylı test senaryoları kesinleşmeden üretim bordrosu hesaplanmaz; kuruş bazında tutar, dönem sürümleme ve yetki |
| P1 | Belgeler, yedek, güvenlik, pilot mağaza | Erişim ve geri yükleme testi; tarayıcı konum izinleri, iPhone/Android/masaüstü işleyişi; güvenlik ve bağımlılık taraması |
| P2 | Native mobil uygulama ve ticari paketler | Yalnız ayrı açık talimatla; ortak API korunur |

### 21.7 Uygulama kuralları ve açık kararlar

- Tek temiz TypeScript mimarisi; upstream projeleri birleştirip birden fazla backend veya UI teknolojisi çalıştırmayacağız. Cloudflare Workers/D1 yaklaşımı öneridir; yerel ve staging testleri ile kesinleştirilir. D1 üzerinde PostgreSQL kilidi veya PostGIS varmış gibi davranılmayacak.
- Sunucu, yetkili şirket ve mağaza aday listesini, işlem sırasını, zamanını ve konum geçerliliğini belirler; istemciden gelen rol, şirket, saat ve süre güvenilir sayılmaz. GPS sahteciliği web'de tamamen önlenemez; uygun doğruluk, güncellik, risk kaydı ve gerekçeli düzeltme.
- Bordro motoru açık karar: maaşın net mi brüt mü tanımlanacağı ve muhasebe formülleri. Maaş dönemi, izin türleri, fazla çalışma ve ücretli mola kuralları uzman doğrulaması sonrası sürümlenir; hiçbir yabancı ülke bordrosu Türkiye için doğru varsayılmaz.
- KVKK, konum ve belge saklama süreleri, yetkili erişim, asgari veri ve yedekleme kapsamı netleştirilir. Üretim verisi ile test verisi ayrılır. Otomatik vardiya önerisi, ödeme defteri, çoklu şirket yalıtımı ve Türkiye bordrosu Serula'ya özgü geliştirmelerdir; incelenen projelerde tüm bu kapsamın eksiksiz ve hazır olduğu iddia edilmez.
- Kaynak kod kullanma kararı verilirse önce lisans kontrolü, bağımlılık ve güvenlik incelemesi, sonra ayrı PR ve test. Her adaptasyon için kaynak commit/dosya ile Serula hedefi ve değişiklik gerekçesi belgelenir.
- Bu güncelleme yalnız README planıdır; kodlama, Cloudflare kurulumu, DNS değişikliği ve yayın yapılmadı. Kullanıcının açık “işe başla” talimatı bekleniyor.


## 22. İlk işletme — DAHAB GROUP / DAHAB SHOES (Ürdün)

Kullanıcının verdiği [DAHAB SHOES web sitesi](https://dahab-shoes.com/collections/shoes) ve şirketin resmî mağaza sayfaları 30.12.2026 tarihinde incelendi. İlk şirket ve üç fiziksel şube için başlangıç kayıtları aşağıdaki bilgilerden hazırlanacaktır. Gerçek personel bilgileri ve maaşlar web sitesinden alınamaz; yönetici tarafından girilecektir.

### 22.1 Şirket profili

- İşletme/marka: DAHAB GROUP / DAHAB SHOES (şirketin kendi tanıtım sayfasındaki isim; resmi tescilli unvan ve kayıt numarası henüz doğrulanmadı).
- Faaliyet: ayakkabı, çanta ve aksesuar perakendeciliği.
- Ülke: Ürdün (JO), saat dilimi: Asia/Amman.
- Web: https://dahab-shoes.com/
- Genel iletişim adresi: Boulevard Al Abdali, Abdali Mall, Amman 11190, Jordan.
- Genel telefon/WhatsApp: +962 7 7770 5700.
- İkinci telefon: +962 7 7770 5703.
- Genel e-posta: shop@dahab-shoes.com.
- Site ürün fiyatlarında kullanılan para birimi: Ürdün dinarı (JOD); ücretlerin para birimi ve bordro mevzuatı ayrıca kullanıcı ve muhasebeci tarafından doğrulanacaktır.
- Marka adı şirket profilinde gösterilebilir; logo, kurumsal görsel varlıklar ve markalı arayüz yalnızca kullanım izni doğrulandığında kullanılır. Ürün kataloğu, satış, prim, sipariş ve stok entegrasyonu kapsam dışıdır.

### 22.2 Üç başlangıç mağazası

Tüm saatler mağazanın yerel Amman saatidir. Şube kodları Serula için önerilen iç tanımlayıcılardır; DAHAB tarafından verilmiş resmî kodlar değildir.

| İç kod | Mağaza | Adres | Cumartesi–Perşembe | Cuma | Markanın harita bağlantısı |
|---|---|---|---|---|---|
| DAH-IRB | DAHAB Irbid | Pr. Hasan St. (Prince Hasan Street), Irbid, Jordan; bina numarası teyit edilmeli | 09:30–00:00 (sonraki gün) | 13:00–00:00 (sonraki gün) | [Google Maps](https://maps.app.goo.gl/CY5DS2AuoFrRSTZs6) |
| DAH-MEC | DAHAB Mecca Mall | Mecca St., Mecca Mall, Amman, Jordan; 1. kat, F1-55 | 10:00–22:00 | 12:00–22:00 | [Google Maps](https://maps.app.goo.gl/7xrzAVdWrjJPmJP57) |
| DAH-ABD | DAHAB Abdali Mall | Boulevard Al Abdali, Abdali Mall, Amman 11190, Jordan; 2. kat | 10:00–22:00 | 13:00–22:30 | [Google Maps](https://maps.app.goo.gl/d32q3ELWU6wJYCmU8) |

Saatler DAHAB'ın kendi mağaza sayfasından alınmıştır. Abdali Mall'un kendi dizininde cuma için farklı saat (12:00–23:30) gösterilmektedir; başlangıç değeri olarak marka sayfası tercih edilir, işletme yöneticisi teyit edip değiştirebilir. Her mağaza haftanın yedi günü açık olarak listelendiğinden, Ürdün takvimindeki cuma/cumartesi hafta sonu işareti mağazanın kapalı olduğu veya personelin izinli olduğu anlamına gelmez.

### 22.3 Başlangıç veri kaydı ve konum kontrolü

- İlk şirket hesabında düzenlenebilir üç mağaza kaydı açılması planlanır; adres, kaynak URL, açılış/kapanış, saat dilimi, özel gün istisnası ve değişiklik tarihi alanları bulunur.
- Irbid gece yarısı kapanışını ertesi takvim gününün 00:00 saati olarak işler. Planlanan mağaza açık süresi bireysel personel vardiyası değildir; vardiyalar ve mola kuralları ayrıca tanımlanır.
- Her mağazanın kesin enlem/boylamı şu anda doğrulanmadı. Resmî harita bağlantılarının kısa URL'leri kaydedildi ancak hedef koordinatları çözümlenemedi. Sayısal konumlar tahmin edilmeyecek; yetkili yönetici harita pinini ve mağaza içi GPS doğruluğunu yerinde teyit etmeden geofence aktif edilmeyecektir. AVM katı GPS ile güvenilir biçimde ayırt edilemez; 50 m önerilen başlangıç yarıçapı sahada doğrulanıp düzenlenebilir.
- Ramazan, bayram, AVM özel çalışma saatleri ve olağanüstü kapanışlar için tarih bazlı istisna kaydı; mağaza müdürü yetkisi ve değişiklik geçmişi.
- Mağaza başına gerçek personel sayısı, müdür adı, bireysel çalışma süreleri, maaşlar, asgari vardiya kadrosu ve iş sözleşmeleri yönetici tarafından tamamlanır. Bunlar kamusal site bilgisi değildir.
- Kullanıcı arayüzünün dili Türkçe olarak kalır; Arapça/İngilizce desteği ayrı onayla eklenebilir. İlk sürüm web tabanlıdır.

### 22.4 Kaynaklar

- [DAHAB mağazaları ve çalışma saatleri](https://dahab-shoes.com/pages/dahab-stores)
- [DAHAB şube haritaları](https://dahab-shoes.com/pages/site-map)
- [Şirket tanıtımı](https://dahab-shoes.com/pages/about-us)
- [İletişim](https://dahab-shoes.com/pages/contact-us) ve [işletme adresi](https://dahab-shoes.com/policies/terms-of-service)
- [Mecca Mall mağaza dizini — F1-55](https://meccamall.jo/product/dahab/)
- [Abdali Mall mağaza dizini](https://www.abdalimall.com/node/266)
- Irbid cadde adresi: Google Maps işletme kaydı ve DAHAB'ın yukarıdaki Irbid harita bağlantısı; bina numarası doğrulanmadı.

Bu bilgiler planlama/başlangıç veri gereksinimidir. Uygulama kodu, veritabanı, Cloudflare ve DNS değişiklikleri bu güncellemenin kapsamına girmez.

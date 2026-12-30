# Antigravity bağlantı sözleşmesi

[OpenAPI](openapi.yaml) her yöntem için örnek ve yetki özetini içerir. Gövde şemaları açık nesnelerdir. Tüm koşullu alanlar şemayla doğrulanmaz. Tüm örnekler bağımsızdır. UTC milisaniye ve yarı açık [starts, ends) aralıkları kullanılır.

- Kimlik bilgileri yalnız Authorization Bearer başlığındadır. Oturum uçları ve belge yükleme dışındaki POST çağrılarına benzersiz Idempotency-Key ekleyin. Yerel yazma tekrarları aynı gövde ve anahtarla aynı sonucu döndürür. Konum eşleme ve öneri saklanmaz. Davet kodunu ikinci kez kullanmayın. Belge tekrarları yeni kayıt açabilir.
- Mağaza ayarlarında hours pazar başlangıçlı yedi elemandır. Eleman null veya gece yarısından itibaren dakika çiftidir. active 0 veya 1, verified boolean, age ms, accuracy ve radius metredir. Mağaza düzenlemesinde name gereklidir. Koordinat değişince tekrar doğrulayın.
- Kişi kaydında person yoksa UUID üretilir. Düzenlemede person ve name gereklidir. daily, weekly, allowance dakika cinsindendir. Atamada fromStore verilirse önceki görevin sonu yeni başlangıca çekilir.
- Vardiya tek satır veya store ve rows dizisi alır. Kimlik person ve starts birleşimidir. draft, published veya cancelled gönderin. Başlangıç değişimi eski kaydın iptali ve yeni satır gerektirir. Takas için request sonrasında aynı store ve id ile accept, reject ya da approve gönderin.
- İzin talebinde kind annual, paid, unpaid, sick veya işletmeye özgü bir değerdir. /approvals için type leave ve action approve, reject veya cancel kullanın. Çıkış düzeltmesinde ret /approvals üzerinden type correction ile, onay /approve üzerinden yapılır. /amendments yolunda visit ya da break talebi sonrası aynı yola store, id, action approve veya reject ve reason gönderin.
- /holidays için public, religious, half, ramadan veya closed tanımlayın. Kapalı aralıklar planı engeller. Kapanış /periods yolunda plan dışı çalışma varsa overtimeReviewed true ve gerekçe ister.
- /announcements okumasında POST ile action read ve id kullanılır. Sahip archive ile kaldırabilir. publish UTC milisaniyesidir. /notifications üzerinde id okunma kaydı açar.
- /reports için starts, ends ve format=csv isteğe bağlıdır. /timesheet içinde aralık yalnız summary alanını sınırlar. notifications ve audit en son 100 kaydı döndürür. Diğer listelerde henüz sayfalama yoktur.
- Ödeme düzeltmesi yeni reference, önceki id değerini taşıyan reversal ve note ile yapılır. /payments, /advances ve /payroll aynı kişi, mağaza ve ayın defterini gösterir.

401 ile tekrar giriş yapın. 403 erişim reddi, 409 çakışma, 422 iş kuralı, 429 giriş sınırıdır. 400 giriş biçimini kontrol edin. 500 sonrasında yeni işlem anahtarı üretmeden önce ilk işlemin sonucunu kontrol edin.

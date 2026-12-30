# Güvenlik sınırları

Yerel giriş rastgele tuz ve scrypt kullanır. Davet veya sıfırlama kodu 30 dakika, oturum 12 saat geçerlidir. Veritabanında yalnız kod ve oturum özetleri bulunur. Beş hatalı parola denemesinde hesap 15 dakika bekler. Başarılı parola değişikliği tüm oturumları iptal eder. JSON gövdeleri en fazla 64 KiB olabilir. Çapraz kaynak Origin reddedilir. Oturum değerlerini tarayıcı kalıcı deposuna veya denetim kaydına yazmayın.

Yerel sürümü internete açmayın. IP bazlı sınır, çok faktörlü doğrulama, dağıtık kötüye kullanım koruması ve yüksek yük testleri eksiktir. Gerekçeler kişisel veri içerebilir. Denetim görünürlüğü ve saklama süresi işletme tarafından belirlenmelidir. Tüm değişikliklerin önceki ve sonraki değerleri henüz kaydedilmiyor.

Worker belgeleri için PDF, PNG, JPEG imzası ve MIME karşılaştırması ile 5 MiB sınırı uygulanır. İndirme yetki denetimi üzerinden attachment olarak yapılır. İçerik taraması, silme ve saklama süreci, süreli bağlantılar, başarısız üst veri kaydından sonra sahipsiz dosya temizliği eksiktir. Gerçek belge yüklemeyin.

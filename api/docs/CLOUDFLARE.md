# Cloudflare deneme hazırlığı

wrangler.example.toml ortam kimlikleri bilerek boş bırakılmış bir örnektir. Hazır bir dağıtım değildir. Her ortam için ayrı Serula Personel D1 gerekir. Başka proje bağlamayın. DOCS özel R2 bağlaması isteğe bağlıdır. KV ve zamanlanmış tetikler bağlı değildir. Kodda sabit servis anahtarı yoktur. Gelecekteki servis anahtarlarını ortam bazında Workers Secrets içinde tutun.

Worker yalnız mevcut oturumu doğrular. Giriş için Worker uyumlu kimlik sağlayıcı veya ayrı oturum üreticisi gereklidir. Yerel scrypt işini doğrudan taşımayın. D1 batch içinde koşullu ekleme ve boş olamayan işlem makbuzu birlikte kullanılır. D1 üzerinde açık BEGIN komutu yoktur. SQLite simülasyonundan sonra ayrı staging veritabanında aynı anahtarla paralel POST, farklı anahtarla çift giriş, kilit ve atama iptali sınanmalıdır. Üretime geçmeden geri yükleme tatbikatı yapın. D1 yedeği R2 nesnelerini içermez.

30 Aralık 2026 tarihinde incelenen ücretsiz plan sınırları arasında Worker başına 10 ms CPU, günlük 100.000 Worker isteği, D1 veritabanı başına 500 MB ve hesap başına 5 GB bulunuyor. Mevcut hesap kotası ve fiili tüketim ölçülmedi. R2 kurulmadı.

- [Workers sınırları](https://developers.cloudflare.com/workers/platform/limits/)
- [D1 sınırları](https://developers.cloudflare.com/d1/platform/limits/)
- [D1 batch işlemi](https://developers.cloudflare.com/d1/worker-api/d1-database/)

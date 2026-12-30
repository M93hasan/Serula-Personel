# Ücret ve ödeme kayıtları

Sahip, doğrulanmış tutarı confirmed true ile kaydeder. Her mağaza, kişi ve ay için tek manuel tutar kabul edilir. amount ondalık metindir. JOD için scale 3 kullanılır. Defter tamsayı alt birimi saklar ve bakiye metin olarak döner. Ödeme ve avans bakiyeden düşer. Ödeme bakiyeyi aşamaz. Düzeltme önceki kayda bağlı ters satır ekler. Aynı referans yeniden kullanılamaz.

Banka işlemi yapılmaz. Ücret sözleşmesi geçmişi, avansın ayrı yönetici onayı, net/brüt dönüşümü, yasal kesintiler ve kesin bordro henüz yoktur. Boş ücret bilgisi otomatik hesapla doldurulmaz. Kapanışın ilk özeti saklanır. Sonradan onaylanan revizyon için tam bordro yeniden üretimi bekliyor.

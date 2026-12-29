# Dil sayfalarını güncelleme

Proje kökünde Node.js ile çalıştırın. Yayın sunucusunda Node.js gerekmez.

1. Metinleri `lang/tr.js`, `lang/en.js`, `lang/de.js` ve `lang/ru.js` içinde düzenleyin. Sayfa yapısının kaynağı kökteki `index.html`. Yeni metinler için mevcut `data-i18n` ve `data-alt` örneklerini izleyin. İşletme verileri `tools/build.cjs` içindeki `hotel` işlevinde bulunur.
2. `node tools/build.cjs` komutunu çalıştırın. Türkçe şablonun işaretlenmiş metinleri de sözlükten güncellenir.
3. `node tools/build.cjs --check` ile çıktıları kontrol edin. Dört HTML dosyasını ve site haritasını birlikte yayımlayın.

Fotoğraflar değişirse Sharp 0.35.6 yüklü bir ortamda `node tools/images.cjs` çalıştırın. Yeni dosyalar için Türkçe şablondaki görsel yollarını ve `srcset` seçeneklerini kontrol edip sayfaları yeniden üretin. Orijinaller korunur.

## Hız iyileştirmeleri

- İlave kapak, işletme sahipleri, ilk oda fotoğrafları ve logo boyutları için kaynak dosyalardan `node tools/responsive.cjs` çalıştırın. Ana görselin ön yükleme seçenekleri `node tools/build.cjs` ile HTML'deki görselden otomatik alınır.
- `_headers` Netlify'da görselleri bir gün, sürüm numaralı telefon bileşenini bir yıl önbellekler. Değişikliklerin hemen görünmesi için değişen görselin adını veya bileşenin sürüm klasörünü güncelleyin.
- Telefon alanı yaklaştığında yerel intl-tel-input 17.0.8 yüklenir. MIT lisansı sürüm klasöründedir. Sosyal medya simgeleri, önceki HTML'deki Wikimedia Commons dosyalarının yerel kopyalarıdır.
- Oda kartları ve galeride ilk karenin yüksek çözünürlüklü kaynağını değiştirirken JavaScript kapalı ziyaretçiler için ilgili `picture` içindeki `source` değerini de güncelleyin.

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

## Yoga salonu ve aile bungalovu

Ortak şablon `tools/details.cjs`, yalnızca detay sayfalarına ait stiller `details.css` içinde. Her dil için uzun metinleri `lang/details/<dil>.json` dosyasına yazın. Ana sayfadaki panel bağlantılarının metinleri ve adresleri `lang/<dil>.js` içindeki yogaLink, familyLink, yogaPath ve familyPath alanlarından gelir. Adresler ilgili dilin köküne göredir.

`node tools/build.cjs` dört ana sayfayı, sekiz detay sayfasını, sitemap.xml ve _redirects dosyalarını üretir. Çıktıları elle düzenlemeyin. `node tools/build.cjs --check` ile tümünü doğrulayın. Önizleme için proje kökünü yerel HTTP sunucusundan açın. Detay şablonunda site köküne göre bağlantılar kullanılır.

## Dil eşleşmeleri

`pageUrl` ve `languageTags` ana sayfa, yoga ve aile sayfalarının canonical ve hreflang adreslerini aynı dil sözlüklerinden üretir. x-default her zaman aynı konunun Türkçesidir. Detaylarda `description` arama açıklaması, `intro` görünür giriş metnidir. İsteğe bağlı `searchTitle` görünür H1'i değiştirmeden tarayıcı başlığını belirler.

`node tools/build.cjs --check` çalışırken `verify-locales.cjs` oluşturulan HTML'nin dilini, gerçek dosya yolu ile canonical adresini, paylaşım etiketlerini, benzersiz başlık ve açıklamaları ve aynı konuya karşılıklı dönen dil bağlantılarını denetler.

## Çıralı rehberi

Dört dilin metinleri `lang/guide/*.json`, bölüm kaynakları ve iç bağlantılar `tools/guide.cjs`, rehber fotoğraf listesi `tools/details.cjs` içindedir. `guide.css` yalnızca rehberde yüklenir. Bölüm anahtarları bağlantı hedefidir. Dört dilde de aynı kalmalıdır. Sezon başında kaynakları yeniden okuyun. Kontrolden sonra her dildeki `checked` metnini ve şablondaki `time` tarihini birlikte güncelleyin. Derleme ve kontrol komutlarını çalıştırın. Rehberle birlikte site haritası 16 adres içerir.

## Görsel SEO

`tools/image-sitemap.cjs` her sayfadaki içerik fotoğraflarının en geniş srcset seçeneğini (yoksa src adresini) aynı sitemap.xml dosyasına ekler. Aynı dosya içeriği bir sayfada bir kez listelenir. Yeni fotoğrafları images/ dizininde tutun. Dört dilin alt metnini lang/ sözlüklerine ekleyin. Dekoratif bulanık kopyalarda alt boş kalır.

Galeri ve oda slaytlarında gerçek fotoğrafı img üzerinde bırakın. JavaScript etkinse picture içindeki source başlangıçta küçük önizlemeyi gösterir. Slayt seçildiğinde script.js bu önizleme kaynağını kaldırır. Görsel dosyalarının kendisini değiştirmeden site haritasını yenilemek için `node tools/build.cjs` ve ardından `node tools/build.cjs --check` kullanın.

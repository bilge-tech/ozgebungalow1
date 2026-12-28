# Dil sayfalarını güncelleme

Proje kökünde Node.js ile çalıştırın. Yayın sunucusunda Node.js gerekmez.

1. Metinleri `lang/tr.js`, `lang/en.js`, `lang/de.js` ve `lang/ru.js` içinde düzenleyin. Sayfa yapısının kaynağı kökteki `index.html`. Yeni metinler için mevcut `data-i18n` ve `data-alt` örneklerini izleyin. İşletme verileri `tools/build.cjs` içindeki `hotel` işlevinde bulunur.
2. `node tools/build.cjs` komutunu çalıştırın. Türkçe şablonun işaretlenmiş metinleri de sözlükten güncellenir.
3. `node tools/build.cjs --check` ile çıktıları kontrol edin. Dört HTML dosyasını ve site haritasını birlikte yayımlayın.

Fotoğraflar değişirse Sharp 0.35.6 yüklü bir ortamda `node tools/images.cjs` çalıştırın. Yeni dosyalar için Türkçe şablondaki görsel yollarını ve `srcset` seçeneklerini kontrol edip sayfaları yeniden üretin. Orijinaller korunur.

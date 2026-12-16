# demliai.github.io

**Demli** YouTube kanalının sitesi: <https://demliai.github.io>

> yapay zekâ, iyice demlenmiş

Düz HTML, CSS ve ES modülleri. Framework ve derleme adımı yok; GitHub Pages dosyaları olduğu gibi yayınlar. Ana sayfa **Görsel Kimlik v2** (2026-12-16): avenox.io düzeninde tek sütun link sayfası, kırık beyaz zemin, tuğla kırmızısı vurgu, ortak stil `assets/css/demli.css`. Demli Testi (adisyon fişleri) ve 404 de aynı kimlikte; ikonlar Demli yüzü (`atolye/site-araclar/ikon.py`).

| Sayfa | Dosya |
|---|---|
| Link sayfası | `index.html` |
| Galata Kulesi sahneleri | `galata/` |
| Demli Testi | `demli-testi/` |
| Simit Seferi (oyun) | `simit-seferi/` |
| Bulunamadı | `404.html` |

Ana sayfa bağlantıları doğrudan `index.html`'de yazılı; `assets/veri/baglantilar.json` da aynı listeyi tutar (Demli Testi ve araçlar için). Diğer sayfalarda içerik `assets/veri/` altından gelir (`baglantilar.json`, `testler.json`). Sayfalardaki `<!--ad-->…<!--/ad-->` bölgeleri JS kapalıyken görünen statik yedektir; tarayıcıda JSON'dan taze okunur. `forum` alanı `null` iken sitede "yakında" yazar.

Görseller ve Demli karakteri kanala aittir; izinsiz ticari kullanım yok.

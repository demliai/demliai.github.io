// Demli Testi · içerik HTML'de hazır (statik yedek); bu dosya testler.json'dan taze okur.
// Hata olursa sayfa olduğu gibi kalır.
import { testAdi, durumSatiri, kurallarListesi, gorevlerListesi, sonucSatirlari, guvenliAdres } from './veri.js';

const KOK = new URL('../veri/', import.meta.url);
const al = async ad => { const r = await fetch(new URL(ad, KOK)); if (!r.ok) throw new Error(`${ad} ${r.status}`); return r.json(); };

try {
  const t = await al('testler.json');
  const yaz = { ad: testAdi, durum: durumSatiri, kurallar: kurallarListesi, gorevler: gorevlerListesi, sonuclar: sonucSatirlari };
  for (const el of document.querySelectorAll('[data-test]')) if (yaz[el.dataset.test]) el.innerHTML = yaz[el.dataset.test](t);
} catch (e) { console.warn('Demli: test verisi tazelenemedi, sayfadaki hâli gösteriliyor.', e.message); }

try {
  const v = await al('baglantilar.json');
  for (const a of document.querySelectorAll('[data-baglanti]')) { const b = v[a.dataset.baglanti]; if (b?.adres && guvenliAdres(b.adres)) a.href = b.adres; }
} catch (e) { console.warn('Demli: bağlantılar tazelenemedi.', e.message); }

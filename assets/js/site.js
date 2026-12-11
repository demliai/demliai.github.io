// Demli · site davranışı. İçerik HTML'de hazır (statik yedek); bu dosya üstüne ekler:
// veriyi taze okur, kâğıdı boyar, Demli'yi canlandırır, müziği ekler. Hata olursa sayfa olduğu gibi kalır.
import { kagitBaslat } from './kagit.js';
import { baglantiSatirlari, toplulukKosesi, durumSatiri, kurallarListesi, gorevlerListesi, sonucSatirlari } from './veri.js';
import { sayfadakiDemliler, azHareket } from './demli.js';

window.__demli = 1; // modüller yüklendi: .js kapısı (içerik gizleme) kalır, yoksa 2,5 sn sonra kalkar

const KOK = new URL('../veri/', import.meta.url);

async function veriTazele() {
  const satirlar = document.getElementById('satirlar'), topluluk = document.getElementById('topluluk-ic');
  const baglar = [...document.querySelectorAll('[data-baglanti]')];
  if (!satirlar && !topluluk && !baglar.length) return;
  try {
    const r = await fetch(new URL('baglantilar.json', KOK));
    if (!r.ok) throw new Error('baglantilar.json ' + r.status);
    const v = await r.json();
    if (satirlar) satirlar.innerHTML = baglantiSatirlari(v);
    if (topluluk) topluluk.innerHTML = toplulukKosesi(v);
    for (const a of baglar) { const b = v[a.dataset.baglanti]; if (b) a.href = b.adres; }
  } catch (e) {
    console.warn('Demli: veri tazelenemedi, sayfadaki hâli gösteriliyor.', e.message);
  }
}

async function testTazele() {
  const yerler = [...document.querySelectorAll('[data-test]')];
  if (!yerler.length) return;
  try {
    const r = await fetch(new URL('testler.json', KOK));
    if (!r.ok) throw new Error('testler.json ' + r.status);
    const t = await r.json();
    const yaz = { durum: durumSatiri, kurallar: kurallarListesi, gorevler: gorevlerListesi, sonuclar: sonucSatirlari };
    for (const el of yerler) if (yaz[el.dataset.test]) el.innerHTML = yaz[el.dataset.test](t);
  } catch (e) {
    console.warn('Demli: test verisi tazelenemedi, sayfadaki hâli gösteriliyor.', e.message);
  }
}

async function demliler() {
  const hepsi = (await sayfadakiDemliler()).filter(Boolean);
  for (const d of hepsi) {
    const yuva = d.rig.host.closest('[data-demli]');
    const hedef = Number(yuva.dataset.cay ?? 0.9);
    if (yuva.dataset.ilkCay != null) setTimeout(() => d.dok(hedef, 2000), azHareket() ? 0 : 500);
    if (yuva.dataset.takip != null && !azHareket()) {
      let bekle = 0;
      addEventListener('pointermove', e => {
        if (bekle) return; bekle = requestAnimationFrame(() => { bekle = 0; d.bak(e.clientX, e.clientY); });
      }, { passive: true });
    }
  }
}

try { kagitBaslat({ sakin: azHareket() }); } catch (e) {
  console.warn('Demli: kâğıt kurulamadı.', e.message);
  document.documentElement.classList.add('kagitsiz'); document.querySelectorAll('main section').forEach(s => s.classList.add('in'));
}
veriTazele();
testTazele();
demliler();
import('./muzik.js').catch(e => console.warn('Demli: müzik yüklenemedi.', e.message));

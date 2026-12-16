// Demli · veri → HTML. Saf işlevler: JSON gelir, HTML metni gider. DOM'a dokunmaz.

const KACIS = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const k = s => String(s ?? '').replace(/[&<>"']/g, c => KACIS[c]);
/** href için: javascript: ve benzeri şemalar '#'e döner. */
const adres = s => (/^\s*(javascript|data|vbscript):/i.test(String(s ?? '')) ? '#' : k(s));

/** merkez listesinden bağlantı satırları (<li> dizisi). Dış adreslere rel="noopener". */
export function baglantiSatirlari(veri) {
  return (veri.merkez || []).map(b => {
    const sinif = b.vurgu ? 'satir vurgu' : 'satir';
    const rel = b.dis ? ' rel="noopener"' : '';
    return `<li><a class="${sinif}" href="${adres(b.adres)}"${rel}><span class="ad">${k(b.ad)}</span><span class="not">${k(b.aciklama)}</span></a></li>`;
  }).join('');
}

/** Topluluk köşesi: forum satırı (adres yoksa "yakında") + sosyal bağlantılar. */
export function toplulukKosesi(veri) {
  const forum = veri.forum
    ? `<a class="forum" href="${adres(veri.forum)}" rel="noopener"><span class="ad">Forum</span><span class="not">aramıza katıl</span></a>`
    : `<p class="forum"><span class="ad">Forum</span><span class="not">yakında</span></p>`;
  const sosyal = (veri.sosyal || []).map(id => veri[id]).filter(Boolean).map(s =>
    `<li><a href="${adres(s.adres)}" rel="noopener">${k(s.ad)}<span class="etiket-kucuk">${k(s.etiket)}</span></a></li>`
  ).join('');
  return forum + `<ul class="sosyal">${sosyal}</ul>`;
}

// ---- Demli Testi ----

/** Test rozeti ve (yalnız gelecekteki bir tarih varsa) geri sayım. Geçmiş tarihe geri sayım yok. */
export function testDurumu(test, simdi = new Date()) {
  const rozet = test.durum === 'bitti' ? 'demlendi' : test.durum === 'demleniyor' ? 'demleniyor' : 'henüz demlenmedi';
  const fark = test.tarih && test.durum === 'bekliyor' ? new Date(test.tarih) - simdi : 0;
  if (!(fark > 0)) return { rozet, geriSayim: null };
  const g = Math.floor(fark / 864e5), s = Math.floor(fark % 864e5 / 36e5), d = Math.floor(fark % 36e5 / 6e4);
  return { rozet, geriSayim: g ? `${g} gün ${s} saat kaldı` : s ? `${s} saat ${d} dakika kaldı` : `${d} dakika kaldı` };
}

export const testAdi = test => k(test.test);

export function kurallarListesi(test) {
  return `<ol class="kurallar">${(test.kurallar || []).map(r => `<li><b>${k(r.ad)}</b> ${k(r.metin)}</li>`).join('')}</ol>`;
}

/** Her görev bir adisyon fişi: cetvel kalemleri ve cetvelden hesaplanan TOPLAM. */
export function gorevlerListesi(test) {
  const n = (test.gorevler || []).length;
  return (test.gorevler || []).map((g, i) => {
    const toplam = g.cetvel.reduce((a, [, p]) => a + Number(p || 0), 0);
    return `<article class="fis"><div class="fis-bas"><small>GÖREV ${i + 1} / ${n}</small><b>${k(g.ad)}</b></div><p>${k(g.ozet)}</p>` +
      g.cetvel.map(([ad, p]) => `<div class="kalem"><span>${k(ad)}</span><span class="puan">${k(p)}</span></div>`).join('') +
      `<div class="toplam"><span>TOPLAM</span><b>${toplam}</b></div></article>`;
  }).join('');
}

/** Üç görevin de puanı olan modeller, ortalamaya göre azalan. Hiç puan yoksa dürüst not + puansız yarışan listesi. */
export function sonucSatirlari(test) {
  const ortalama = m => {
    const p = (test.gorevler || []).map(g => m.puan?.[g.id]);
    return p.length && p.every(x => typeof x === 'number') ? Math.round(p.reduce((a, b) => a + b, 0) / p.length) : null;
  };
  const sirali = (test.modeller || []).map(m => ({ m, ort: ortalama(m) })).filter(x => x.ort !== null).sort((a, b) => b.ort - a.ort);
  const ad = m => `${k(m.aile)} ${k(m.ad)} <small>${k(m.arac)}</small>`;
  if (!sirali.length) return '<p class="bos-not">İlk test henüz demlenmedi. Puanlar test koşulunca buraya yazılır.</p>' +
    `<ol class="sonuc bekliyor">${(test.modeller || []).map(m => `<li><span class="ad">${ad(m)}</span><span class="puan">—</span></li>`).join('')}</ol>`;
  return `<ol class="sonuc">${sirali.map((x, i) =>
    `<li><span class="ad"><span class="sira">${i + 1}.</span> ${ad(x.m)}</span><span class="puan">${x.ort}</span></li>`).join('')}</ol>`;
}

export function durumSatiri(test, simdi = new Date()) {
  const d = testDurumu(test, simdi);
  const durum = d.geriSayim ? `${d.rozet} · ${d.geriSayim}` : d.rozet;
  return `<span class="cip"><span class="nokta"></span>${k(durum)}</span><span class="cip">${(test.modeller || []).length} model</span>` +
    `<span class="cip">${(test.gorevler || []).length} görev · 100’er puan</span>`;
}

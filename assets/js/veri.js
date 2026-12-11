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

export function kurallarListesi(test) {
  return `<ul class="kural-liste">${(test.kurallar || []).map(r => `<li><b>${k(r.ad)}</b><p>${k(r.metin)}</p></li>`).join('')}</ul>`;
}

export function gorevlerListesi(test) {
  const gorevler = (test.gorevler || []).map((g, i) =>
    `<li class="gorev"><b><span class="no">${i + 1}</span>${k(g.ad)}</b><p>${k(g.ozet)}</p><ul class="cetvel">` +
    g.cetvel.map(([ad, p]) => `<li><span class="puan">${k(p)}</span> ${k(ad)}</li>`).join('') + '</ul></li>');
  return `<ul class="gorev-liste">${gorevler.join('')}</ul>`;
}

/** Üç görevin de puanı olan modeller, ortalamaya göre azalan. Hiç puan yoksa dürüst boş not. */
export function sonucSatirlari(test) {
  const ortalama = m => {
    const p = (test.gorevler || []).map(g => m.puan?.[g.id]);
    return p.length && p.every(x => typeof x === 'number') ? Math.round(p.reduce((a, b) => a + b, 0) / p.length) : null;
  };
  const sirali = (test.modeller || []).map(m => ({ m, ort: ortalama(m) })).filter(x => x.ort !== null).sort((a, b) => b.ort - a.ort);
  if (!sirali.length) return '<p class="bos-not">İlk test henüz demlenmedi. Puanlar test koşulunca buraya yazılır.</p>';
  return `<ol class="sonuc-liste">${sirali.map((x, i) =>
    `<li><span class="sira">${i + 1}</span><span class="ad">${k(x.m.aile)} ${k(x.m.ad)} <span class="soluk">${k(x.m.arac)}</span></span><span class="puan">${x.ort}</span></li>`).join('')}</ol>`;
}

export function durumSatiri(test, simdi = new Date()) {
  const d = testDurumu(test, simdi);
  const durum = d.geriSayim ? `${d.rozet} · ${d.geriSayim}` : d.rozet;
  return `<span class="el">${k(test.test)}</span><span class="etiket">${(test.modeller || []).length} model</span><span class="etiket">${k(durum)}</span>`;
}

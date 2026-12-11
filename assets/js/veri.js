// Demli · veri → HTML. Saf işlevler: JSON gelir, HTML metni gider. DOM'a dokunmaz.

const KACIS = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const k = s => String(s ?? '').replace(/[&<>"']/g, c => KACIS[c]);

/** merkez listesinden bağlantı satırları (<li> dizisi). Dış adreslere rel="noopener". */
export function baglantiSatirlari(veri) {
  return (veri.merkez || []).map(b => {
    const sinif = b.vurgu ? 'satir vurgu' : 'satir';
    const rel = b.dis ? ' rel="noopener"' : '';
    return `<li><a class="${sinif}" href="${k(b.adres)}"${rel}><span class="ad">${k(b.ad)}</span><span class="not">${k(b.aciklama)}</span></a></li>`;
  }).join('');
}

/** Topluluk köşesi: forum satırı (adres yoksa "yakında") + sosyal bağlantılar. */
export function toplulukKosesi(veri) {
  const forum = veri.forum
    ? `<a class="forum" href="${k(veri.forum)}" rel="noopener"><span class="ad">Forum</span><span class="not">aramıza katıl</span></a>`
    : `<p class="forum"><span class="ad">Forum</span><span class="not">yakında</span></p>`;
  const sosyal = (veri.sosyal || []).map(id => veri[id]).filter(Boolean).map(s =>
    `<li><a href="${k(s.adres)}" rel="noopener">${k(s.ad)}<span class="etiket-kucuk">${k(s.etiket)}</span></a></li>`
  ).join('');
  return forum + `<ul class="sosyal">${sosyal}</ul>`;
}

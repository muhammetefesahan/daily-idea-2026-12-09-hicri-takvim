// Hicri Takvim: miladi ↔ hicri çevirme, hicri yılın ayları, Ramazan'ın mevsimler arasındaki yolculuğu.
// Hesap "tablolu" (aritmetik) hicri takvime dayanır: tek aylar 30, çift aylar 29 gün;
// 30 yıllık döngüde 11 artık yılda Zilhicce 30 gün olur. Gerçek ay başları hilalin görülmesine
// ya da kurumların kendi hesabına göre 1-2 gün kayabilir.

export const AYLAR = ['Muharrem', 'Safer', 'Rebiülevvel', 'Rebiülahir', 'Cemaziyelevvel', 'Cemaziyelahir',
  'Recep', 'Şaban', 'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce'];
export const MILADI_AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
export const HARAM = new Set([1, 7, 11, 12]);      // Muharrem, Recep, Zilkade, Zilhicce

// Gün numarası: 1 Ocak 1970'ten bu yana geçen gün (UTC). Hicri 1 Muharrem 1 = 16 Temmuz 622 (Jülyen) = −492148.
export const EPOK = -492148;

// ---------- Miladi (Gregoryen) ----------
export function miladidenGune(y, m, d) {
  const t = new Date(Date.UTC(2000, 0, 1));
  t.setUTCFullYear(y, m - 1, d);                  // Date.UTC 0–99 yıllarını 1900'e kaydırır; böyle kaydırmıyor
  return Math.round(t.getTime() / 864e5);
}
export function gundenMiladi(g) {
  const t = new Date(g * 864e5);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), hafta: t.getUTCDay() };
}
export function miladiGecerli(y, m, d) {
  if (![y, m, d].every(Number.isInteger) || m < 1 || m > 12 || d < 1) return false;
  const t = gundenMiladi(miladidenGune(y, m, d));
  return t.m === m && t.d === d;
}

// ---------- Hicri (tablolu) ----------
export const artikMi = y => ((14 + 11 * y) % 30 + 30) % 30 < 11;
export const yilUzunlugu = y => (artikMi(y) ? 355 : 354);
export const ayUzunlugu = (y, m) => (m % 2 === 1 || (m === 12 && artikMi(y)) ? 30 : 29);

export function hicridenGune(y, m, d) {
  return d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + EPOK - 1;
}
export function gundenHicri(g) {
  const y = Math.floor((30 * (g - EPOK) + 10646) / 10631);
  const m = Math.min(12, Math.ceil((g - (29 + hicridenGune(y, 1, 1))) / 29.5) + 1);
  const d = g - hicridenGune(y, m, 1) + 1;
  return { y, m, d };
}
export function hicriGecerli(y, m, d) {
  return [y, m, d].every(Number.isInteger) && y >= 1 && m >= 1 && m <= 12 && d >= 1 && d <= ayUzunlugu(y, m);
}

/** Bir hicri yılın 12 ayı: başladığı ve bittiği miladi gün, uzunluk, haram ay mı. */
export function yilTablosu(y) {
  return AYLAR.map((ad, i) => {
    const m = i + 1, bas = hicridenGune(y, m, 1), uzun = ayUzunlugu(y, m);
    return { m, ad, bas, son: bas + uzun - 1, uzun, haram: HARAM.has(m) };
  });
}

// ---------- Tarayıcının takvimleri (Intl) ----------
// "islamic-civil" bizim tablolu takvimle aynı olmalı; "islamic-umalqura" Suudi Arabistan'ın resmî takvimi.
const bicimler = {};
export function intlHicri(g, takvim = 'islamic-umalqura') {
  try {
    const f = bicimler[takvim] ??= new Intl.DateTimeFormat('en-u-ca-' + takvim + '-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' });
    if (f.resolvedOptions().calendar !== takvim) return null;
    const p = Object.fromEntries(f.formatToParts(new Date(g * 864e5)).map(x => [x.type, x.value]));
    const y = parseInt(p.relatedYear ?? p.year, 10), m = parseInt(p.month, 10), d = parseInt(p.day, 10);
    return [y, m, d].every(Number.isFinite) ? { y, m, d } : null;
  } catch { return null; }
}
/** Intl takviminde hicri tarihin miladi günü: tablolu tahminin çevresinde arar. */
export function intlGune(y, m, d, takvim = 'islamic-umalqura') {
  const tahmin = hicridenGune(y, m, d);
  for (const fark of [0, -1, 1, -2, 2, -3, 3]) {
    const h = intlHicri(tahmin + fark, takvim);
    if (!h) return null;
    if (h.y === y && h.m === m && h.d === d) return tahmin + fark;
  }
  return null;
}

// ---------- Gündüz süresi ----------
/** Yılın günü (1–366). */
export function yilinGunu(g) {
  const { y } = gundenMiladi(g);
  return g - miladidenGune(y, 1, 1) + 1;
}
/** Güneşin eğimi (radyan), Spencer (1971) dizisi. */
export function gunesEgimi(g) {
  const gam = 2 * Math.PI / 365 * (yilinGunu(g) - 1);
  return 0.006918 - 0.399912 * Math.cos(gam) + 0.070257 * Math.sin(gam) - 0.006758 * Math.cos(2 * gam)
    + 0.000907 * Math.sin(2 * gam) - 0.002697 * Math.cos(3 * gam) + 0.00148 * Math.sin(3 * gam);
}
/** Güneşin doğuşundan batışına kaç saat (kırılma ve güneşin yarıçapı için −0,833°). */
export function gunduzSaati(enlem, g) {
  const f = enlem * Math.PI / 180, e = gunesEgimi(g);
  const cosH = (Math.sin(-0.833 * Math.PI / 180) - Math.sin(f) * Math.sin(e)) / (Math.cos(f) * Math.cos(e));
  if (cosH >= 1) return 0;            // güneş hiç doğmuyor
  if (cosH <= -1) return 24;          // güneş hiç batmıyor
  return 2 * Math.acos(cosH) * 180 / Math.PI / 15;
}

// ---------- Ramazan ----------
/** Hicri y yılından başlayarak "adet" Ramazan: başlangıç, uzunluk, enleme göre gündüz. */
export function ramazanlar(y, adet, enlem) {
  const out = [];
  for (let i = 0; i < adet; i++) {
    const yil = y + i, bas = hicridenGune(yil, 9, 1), uzun = ayUzunlugu(yil, 9);
    let top = 0, enKisa = 24, enUzun = 0;
    for (let k = 0; k < uzun; k++) {
      const s = gunduzSaati(enlem, bas + k);
      top += s; enKisa = Math.min(enKisa, s); enUzun = Math.max(enUzun, s);
    }
    out.push({ yil, bas, son: bas + uzun - 1, uzun, ortalama: top / uzun, enKisa, enUzun, miladi: gundenMiladi(bas) });
  }
  return out;
}

/** Bugünden sonraki ilk Ramazan başlangıcı (bugün Ramazan içindeyse o Ramazan). */
export function siradakiRamazan(g) {
  const h = gundenHicri(g);
  const yil = h.m > 9 ? h.y + 1 : h.y;
  const bas = hicridenGune(yil, 9, 1);
  return { yil, bas, son: bas + ayUzunlugu(yil, 9) - 1, icinde: h.m === 9, kalan: bas - g };
}

/** Bugünden sonraki (ya da içinde olunan) haram ay. */
export function siradakiHaram(g) {
  const h = gundenHicri(g);
  if (HARAM.has(h.m)) return { y: h.y, m: h.m, bas: hicridenGune(h.y, h.m, 1), icinde: true, kalan: 0 };
  for (let k = 1; k <= 12; k++) {
    const m = (h.m - 1 + k) % 12 + 1, y = h.y + Math.floor((h.m - 1 + k) / 12);
    if (HARAM.has(m)) { const bas = hicridenGune(y, m, 1); return { y, m, bas, icinde: false, kalan: bas - g }; }
  }
  return null;
}

// ---------- Yaş ----------
function tamYil(a, b) {   // a'dan b'ye kaç tam yıl (y, m, d nesneleri)
  let n = b.y - a.y;
  if (b.m < a.m || (b.m === a.m && b.d < a.d)) n--;
  return n;
}
export function yaslar(dogum, bugun) {
  if (dogum > bugun) return null;
  return {
    miladi: tamYil(gundenMiladi(dogum), gundenMiladi(bugun)),
    hicri: tamYil(gundenHicri(dogum), gundenHicri(bugun)),
    gun: bugun - dogum,
    hicriDogum: gundenHicri(dogum),
  };
}

/** Bugünden sonraki (ya da bugünkü) hicri doğum günü. 30'unda doğan, 29 çeken ayda 29'unda kutlar. */
export function sonrakiHicriDogumGunu(dogum, bugun) {
  const d = gundenHicri(dogum), b = gundenHicri(bugun);
  for (const y of [b.y, b.y + 1]) {
    const g = hicridenGune(y, d.m, Math.min(d.d, ayUzunlugu(y, d.m)));
    if (g >= bugun) return { g, yas: y - d.y, kalan: g - bugun };
  }
  return null;
}

// ---------- Yazı ----------
export const hicriYaz = h => `${h.d} ${AYLAR[h.m - 1]} ${h.y}`;
export const miladiYaz = (g, hafta = false) => {
  const t = gundenMiladi(g);
  return `${t.d} ${MILADI_AYLAR[t.m - 1]} ${t.y}${hafta ? ' ' + GUNLER[t.hafta] : ''}`;
};
export function saatYaz(s) {
  let sa = Math.floor(s), dk = Math.round((s - sa) * 60);
  if (dk === 60) { sa++; dk = 0; }
  return `${sa} sa ${String(dk).padStart(2, '0')} dk`;
}

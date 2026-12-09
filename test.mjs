import assert from 'node:assert/strict';
import {
  miladidenGune, gundenMiladi, miladiGecerli, artikMi, yilUzunlugu, ayUzunlugu, hicridenGune, gundenHicri,
  hicriGecerli, yilTablosu, intlHicri, intlGune, gunduzSaati, ramazanlar, siradakiRamazan, siradakiHaram,
  yaslar, sonrakiHicriDogumGunu, hicriYaz, miladiYaz, saatYaz, EPOK,
} from './core.mjs';

let sayac = 0;
const kontrol = (ad, fn) => { try { fn(); sayac++; } catch (e) { console.error('✗ ' + ad); throw e; } };
const yakin = (a, b, tol, ad = '') => assert.ok(Math.abs(a - b) <= tol, `${ad} ${a} ≉ ${b} (±${tol})`);
const G = (y, m, d) => miladidenGune(y, m, d);

// ---------- Miladi ----------
kontrol('Miladi gün numarası: 1970 başı 0, artık yıllar doğru, 100 yılın altı kaymıyor', () => {
  assert.equal(G(1970, 1, 1), 0);
  assert.equal(G(2000, 3, 1) - G(2000, 2, 28), 2);      // 2000 artık
  assert.equal(G(1900, 3, 1) - G(1900, 2, 28), 1);      // 1900 değil
  assert.deepEqual(gundenMiladi(G(622, 7, 19)), { y: 622, m: 7, d: 19, hafta: 5 });
  assert.equal(miladiGecerli(2026, 2, 29), false);
  assert.equal(miladiGecerli(2028, 2, 29), true);
});

// ---------- Hicri ----------
kontrol('Başlangıç: 1 Muharrem 1, miladi 19 Temmuz 622 Cuma (Jülyen 16 Temmuz)', () => {
  assert.equal(hicridenGune(1, 1, 1), EPOK);
  assert.deepEqual(gundenMiladi(EPOK), { y: 622, m: 7, d: 19, hafta: 5 });
});
kontrol('30 yıllık döngü: 11 artık yıl (2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29), 10.631 gün', () => {
  const artiklar = [];
  for (let y = 1; y <= 30; y++) if (artikMi(y)) artiklar.push(y);
  assert.deepEqual(artiklar, [2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29]);
  assert.equal(hicridenGune(31, 1, 1) - hicridenGune(1, 1, 1), 10631);
  for (const y of [1, 1447, 1448]) assert.equal(yilTablosu(y).reduce((t, a) => t + a.uzun, 0), yilUzunlugu(y));
});
kontrol('Ay uzunlukları: tek aylar 30, çift aylar 29, artık yılda Zilhicce 30', () => {
  assert.equal(ayUzunlugu(1447, 9), 30);
  assert.equal(ayUzunlugu(1447, 8), 29);
  assert.equal(ayUzunlugu(1445, 12), 30);     // 1445 = 30·48 + 5 → artık
  assert.equal(ayUzunlugu(1446, 12), 29);     // 1446 = 30·48 + 6 → artık değil
});
kontrol('Gidiş-dönüş: 1900–2100 arası her gün hicriye çevrilip geri aynı gün', () => {
  for (let g = G(1900, 1, 1); g <= G(2100, 12, 31); g++) {
    const h = gundenHicri(g);
    assert.ok(hicriGecerli(h.y, h.m, h.d));
    assert.equal(hicridenGune(h.y, h.m, h.d), g);
  }
});
kontrol('Tarayıcının "islamic-civil" takvimiyle 1900–2100 arasında 73.414 günün hepsinde aynı', () => {
  const ilk = intlHicri(G(2026, 12, 9), 'islamic-civil');
  if (!ilk) { console.log('  (Bu Node sürümünde islamic-civil yok, atlandı)'); return; }
  let n = 0;
  for (let g = G(1900, 1, 1); g <= G(2100, 12, 31); g++, n++) assert.deepEqual(gundenHicri(g), intlHicri(g, 'islamic-civil'));
  assert.equal(n, 73414);
});
kontrol('Ummülkura (Suudi resmî takvimi) ile fark 2000–2040 arasında en fazla 2 gün', () => {
  if (!intlHicri(G(2026, 12, 9))) return;
  let enFazla = 0;
  for (let g = G(2000, 1, 1); g <= G(2040, 1, 1); g++) {
    const u = intlHicri(g);
    enFazla = Math.max(enFazla, Math.abs(hicridenGune(u.y, u.m, u.d) - g));
  }
  assert.ok(enFazla <= 2, `fark ${enFazla}`);
  // Ters arama gerçekten o günü buluyor
  const g = intlGune(1448, 7, 1);
  assert.deepEqual(intlHicri(g), { y: 1448, m: 7, d: 1 });
});
kontrol('Bilinen tarihler: 9 Aralık 2026 = 28 Cemaziyelahir 1448; Recep 1448 11 Aralık\'ta başlıyor', () => {
  assert.equal(hicriYaz(gundenHicri(G(2026, 12, 9))), '28 Cemaziyelahir 1448');
  assert.equal(miladiYaz(hicridenGune(1448, 7, 1), true), '11 Aralık 2026 Cuma');
  assert.equal(miladiYaz(hicridenGune(1447, 9, 1)), '18 Şubat 2026');
});
kontrol('Geçersiz hicri tarihler reddediliyor', () => {
  assert.equal(hicriGecerli(1448, 2, 30), false);
  assert.equal(hicriGecerli(1448, 13, 1), false);
  assert.equal(hicriGecerli(0, 1, 1), false);
  assert.equal(hicriGecerli(1448, 1, 30), true);
  assert.equal(hicriGecerli(1448, 1.5, 3), false);
});
kontrol('Yıl tablosu: aylar art arda, haram aylar Muharrem, Recep, Zilkade, Zilhicce', () => {
  const t = yilTablosu(1448);
  for (let i = 1; i < 12; i++) assert.equal(t[i].bas, t[i - 1].son + 1);
  assert.equal(yilTablosu(1449)[0].bas, t[11].son + 1);
  assert.deepEqual(t.filter(a => a.haram).map(a => a.ad), ['Muharrem', 'Recep', 'Zilkade', 'Zilhicce']);
});

// ---------- Gündüz ----------
kontrol('Gündüz süresi: ekinokste ekvator 12 sa 07 dk; İstanbul en uzun 15 sa 08, en kısa 9 sa 13', () => {
  assert.equal(saatYaz(gunduzSaati(0, G(2026, 3, 20))), '12 sa 07 dk');
  yakin(gunduzSaati(41.01, G(2026, 6, 21)), 15 + 8 / 60, 4 / 60);
  yakin(gunduzSaati(41.01, G(2026, 12, 21)), 9 + 13 / 60, 4 / 60);
  // Yarıküreler ayna gibi
  yakin(gunduzSaati(-41.01, G(2026, 6, 21)), gunduzSaati(41.01, G(2026, 12, 21)), 0.1);
});
kontrol('Kutup bölgesi: Tromsø\'da kışın güneş doğmuyor, yazın batmıyor', () => {
  assert.equal(gunduzSaati(69.6, G(2026, 12, 21)), 0);
  assert.equal(gunduzSaati(69.6, G(2026, 6, 21)), 24);
});

// ---------- Ramazan ----------
kontrol('Ramazan her yıl ~11 gün öne kayar; 33 hicri yıl sonra aynı mevsime döner', () => {
  const r = ramazanlar(1440, 34, 41.01);
  for (let i = 1; i < r.length; i++) {
    const fark = r[i - 1].bas + 365 - r[i].bas;       // bir sonraki miladi yıla göre kaç gün önce
    assert.ok(fark >= 9 && fark <= 13, `fark ${fark}`);
  }
  // 33 hicri yıl ≈ 32 miladi yıl: aynı takvim gününe birkaç gün içinde
  const a = gundenMiladi(r[0].bas), b = gundenMiladi(r[33].bas);
  assert.equal(b.y - a.y, 32);
  yakin(r[33].bas - G(b.y, a.m, a.d), 0, 8);
});
kontrol('Ramazan gündüzü: yaz Ramazanı kış Ramazanından uzun; güney yarıkürede tersi', () => {
  const kuzey = ramazanlar(1430, 33, 41.01), guney = ramazanlar(1430, 33, -33.9);
  const enUzun = kuzey.reduce((a, b) => (b.ortalama > a.ortalama ? b : a));
  const enKisa = kuzey.reduce((a, b) => (b.ortalama < a.ortalama ? b : a));
  assert.ok([5, 6, 7].includes(enUzun.miladi.m), `en uzun ay ${enUzun.miladi.m}`);
  assert.ok([11, 12, 1].includes(enKisa.miladi.m), `en kısa ay ${enKisa.miladi.m}`);
  const i = kuzey.indexOf(enUzun);
  assert.ok(guney[i].ortalama < 11);
  for (const x of kuzey) assert.ok(x.enKisa <= x.ortalama && x.ortalama <= x.enUzun);
});
kontrol('Sıradaki Ramazan ve haram ay', () => {
  const bugun = G(2026, 12, 9);
  const r = siradakiRamazan(bugun);
  assert.equal(r.yil, 1448);
  assert.equal(miladiYaz(r.bas), '8 Şubat 2027');
  assert.equal(r.kalan, 61);
  assert.equal(siradakiRamazan(r.bas + 3).icinde, true);
  assert.equal(siradakiRamazan(r.son + 1).yil, 1449);
  const h = siradakiHaram(bugun);
  assert.deepEqual([h.m, h.kalan, h.icinde], [7, 2, false]);
  assert.equal(siradakiHaram(hicridenGune(1448, 12, 29)).m, 12);
  assert.deepEqual([siradakiHaram(hicridenGune(1448, 2, 1)).m, siradakiHaram(hicridenGune(1448, 2, 1)).y], [7, 1448]);
});

// ---------- Yaş ----------
kontrol('Yaş: hicri yıl kısa olduğu için hicri yaş daha büyük; doğum günü sınırı doğru', () => {
  const dogum = G(1990, 5, 15), bugun = G(2026, 12, 9);
  const y = yaslar(dogum, bugun);
  assert.equal(y.miladi, 36);
  assert.equal(y.hicri, 37);
  assert.ok(y.hicri >= y.miladi);
  assert.equal(yaslar(G(2000, 1, 1), G(2025, 12, 31)).miladi, 25);
  assert.equal(yaslar(G(2000, 1, 1), G(2026, 1, 1)).miladi, 26);
  assert.equal(yaslar(bugun + 1, bugun), null);
  // 100 miladi yıl ≈ 103 hicri yıl
  assert.equal(yaslar(G(1900, 1, 1), G(2000, 1, 1)).hicri, 103);
});
kontrol('Sıradaki hicri doğum günü: bugünse 0 gün; 30\'unda doğan 29 çeken ayda 29\'unda', () => {
  const dogum = hicridenGune(1410, 3, 10), bugun = hicridenGune(1448, 3, 10);
  assert.deepEqual(sonrakiHicriDogumGunu(dogum, bugun), { g: bugun, yas: 38, kalan: 0 });
  const yarin = sonrakiHicriDogumGunu(dogum, bugun + 1);
  assert.equal(yarin.g, hicridenGune(1449, 3, 10));
  assert.equal(yarin.yas, 39);
  const otuz = sonrakiHicriDogumGunu(hicridenGune(1409, 12, 30), hicridenGune(1448, 1, 1));
  assert.equal(artikMi(1409), true);
  assert.equal(artikMi(1448), false);
  assert.equal(otuz.g, hicridenGune(1448, 12, 29));
});
kontrol('Saat yazısı yuvarlanınca "60 dk" çıkmıyor', () => {
  assert.equal(saatYaz(9.9999), '10 sa 00 dk');
  assert.equal(saatYaz(12.5), '12 sa 30 dk');
});

console.log(`${sayac} kontrol geçti.`);

// index.html tek dosya ve kaynaklarla güncel mi (çift tıklayınca çalışsın diye)
{
  const { uret } = await import('./yap.mjs');
  const { readFileSync } = await import('node:fs');
  const h = readFileSync(new URL('index.html', import.meta.url), 'utf8');
  if (h !== uret()) throw new Error('index.html eski: node yap.mjs çalıştır');
  if (/<script[^>]+src=/.test(h) || /href="style\.css"/.test(h)) throw new Error('index.html ayrı dosya yüklüyor');
  console.log('index.html tek dosya ve güncel.');
}

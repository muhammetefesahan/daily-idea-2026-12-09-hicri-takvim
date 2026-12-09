import {
  AYLAR, GUNLER, HARAM, miladidenGune, gundenMiladi, miladiGecerli, hicridenGune, gundenHicri, hicriGecerli, ayUzunlugu,
  artikMi, yilUzunlugu, yilTablosu, intlHicri, intlGune, ramazanlar, siradakiRamazan, siradakiHaram, yaslar,
  sonrakiHicriDogumGunu, hicriYaz, miladiYaz, saatYaz,
} from './core.mjs';

const $ = id => document.getElementById(id);
const KAYIT = 'hicri-takvim-v1';
const simdi = new Date();
const BUGUN = miladidenGune(simdi.getFullYear(), simdi.getMonth() + 1, simdi.getDate());
const UMMULKURA_VAR = !!intlHicri(BUGUN);
const rozet = m => (HARAM.has(m) ? '<span class="rozet">haram ay</span>' : '');
const sayi = n => n.toLocaleString('tr-TR');

function tarihGirdisi(g) {
  const t = gundenMiladi(g);
  return `${String(t.y).padStart(4, '0')}-${String(t.m).padStart(2, '0')}-${String(t.d).padStart(2, '0')}`;
}
function tarihOku(v) {
  const p = /^(\d{4,})-(\d{2})-(\d{2})$/.exec(v || '');
  if (!p) return null;
  const [y, m, d] = [+p[1], +p[2], +p[3]];
  return miladiGecerli(y, m, d) ? miladidenGune(y, m, d) : null;
}
function ummulkuraSatiri(g) {
  if (!UMMULKURA_VAR) return '';
  const u = intlHicri(g), t = gundenHicri(g);
  if (!u) return '';
  const ayni = u.y === t.y && u.m === t.m && u.d === t.d;
  return `<div class="satir">Ummülkura takviminde: <b>${hicriYaz(u)}</b>${ayni ? ' (aynı)' : ''}</div>`;
}

// ---------- Bugün ----------
function bugunYaz() {
  const h = gundenHicri(BUGUN), r = siradakiRamazan(BUGUN), hr = siradakiHaram(BUGUN);
  const ramazan = r.icinde
    ? `<b>${BUGUN - r.bas + 1}. gün</b><span>Ramazan'dayız (${r.son - BUGUN} gün kaldı)</span>`
    : `<b>${sayi(r.kalan)} gün</b><span>Ramazan'a (${miladiYaz(r.bas)})</span>`;
  const haram = hr.icinde
    ? `<b>${AYLAR[hr.m - 1]}</b><span>haram aydayız</span>`
    : `<b>${hr.kalan === 1 ? 'yarın' : sayi(hr.kalan) + ' gün'}</b><span>${AYLAR[hr.m - 1]} ayına (${miladiYaz(hr.bas)})</span>`;
  $('bugun').innerHTML = `
    <div class="etiket">Bugün · ${miladiYaz(BUGUN, true)}</div>
    <div class="dev">${hicriYaz(h)}</div>
    ${ummulkuraSatiri(BUGUN).replace('class="satir"', 'class="not"')}
    <div class="kutular"><div>${ramazan}</div><div>${haram}</div></div>
    <p class="not">Hicri gün akşam güneş batınca başlar; burada gündüzün karşılığını yazıyorum. Hesap tablolu takvime göre. Hilalin görülmesine ya da kurumların kendi hesabına göre ay başları 1-2 gün kayabilir.</p>`;
}

// ---------- Çeviriciler ----------
function miladiCevir() {
  const g = tarihOku($('miladi').value);
  $('miladi').classList.toggle('hatali', g === null && $('miladi').value !== '');
  if (g === null) { $('miladiSonuc').innerHTML = '<div class="satir">Bir tarih seçmeliyim.</div>'; return; }
  const h = gundenHicri(g);
  if (h.y < 1) { $('miladiSonuc').innerHTML = '<div class="satir uyari">Hicri takvim 622 yılında başlıyor.</div>'; return; }
  $('miladiSonuc').innerHTML = `
    <div class="buyuk">${hicriYaz(h)}${rozet(h.m)}</div>
    <div class="satir">${miladiYaz(g, true)}${g === BUGUN ? ' · bugün' : ''}</div>
    ${ummulkuraSatiri(g)}`;
}

function hicriCevir() {
  const y = Number($('hYil').value), m = Number($('hAy').value), d = Number($('hGun').value);
  const yilOk = Number.isInteger(y) && y >= 1 && y <= 3000;
  const gunOk = yilOk && hicriGecerli(y, m, d);
  $('hYil').classList.toggle('hatali', !yilOk);
  $('hGun').classList.toggle('hatali', yilOk && !gunOk);
  if (!yilOk) { $('hicriSonuc').innerHTML = '<div class="satir uyari">Yıl 1 ile 3000 arasında olmalı.</div>'; return; }
  if (!gunOk) { $('hicriSonuc').innerHTML = `<div class="satir uyari">${y} yılında ${AYLAR[m - 1]} ${ayUzunlugu(y, m)} gün çekiyor.</div>`; return; }
  const g = hicridenGune(y, m, d);
  let uk = '';
  if (UMMULKURA_VAR) {
    const ug = intlGune(y, m, d);
    uk = ug === null ? '' : `<div class="satir">Ummülkura takviminde: <b>${miladiYaz(ug, true)}</b>${ug === g ? ' (aynı)' : ` (${ug > g ? '+' : '−'}${Math.abs(ug - g)} gün)`}</div>`;
  }
  $('hicriSonuc').innerHTML = `
    <div class="buyuk">${miladiYaz(g)}</div>
    <div class="satir">${GUNLER[gundenMiladi(g).hafta]} · ${d} ${AYLAR[m - 1]} ${y}${rozet(m)}</div>
    ${uk}`;
}

function yasHesapla() {
  const g = tarihOku($('dogum').value);
  if (g === null) { $('yasSonuc').innerHTML = '<div class="satir">Doğum tarihini seçince iki takvimdeki yaşımı göstereyim. Bu tarih hiçbir yere kaydedilmiyor.</div>'; return; }
  const y = yaslar(g, BUGUN);
  if (!y || y.hicriDogum.y < 1) { $('yasSonuc').innerHTML = '<div class="satir uyari">Doğum tarihi 622 ile bugün arasında olmalı.</div>'; return; }
  const s = sonrakiHicriDogumGunu(g, BUGUN);
  $('yasSonuc').innerHTML = `
    <div class="kutular"><div><b>${y.miladi}</b><span>miladi yaş</span></div><div><b>${y.hicri}</b><span>hicri yaş</span></div></div>
    <div class="satir">Hicri doğum günüm: <b>${y.hicriDogum.d} ${AYLAR[y.hicriDogum.m - 1]} ${y.hicriDogum.y}</b></div>
    <div class="satir">${s.kalan === 0 ? `<b>Bugün</b> hicri ${s.yas}. yaşımı dolduruyorum.` : `Hicri ${s.yas}. yaşım <b>${miladiYaz(s.g)}</b> (${sayi(s.kalan)} gün sonra).`}</div>
    <div class="satir">${sayi(y.gun)} gündür yaşıyorum. Hicri yıl 11 gün kısa olduğu için hicri yaşım her 33 yılda miladi yaşımın bir yıl daha önüne geçiyor.</div>`;
}

// ---------- Yıl tablosu ----------
let gosterilenYil = gundenHicri(BUGUN).y;
function yilYaz() {
  const y = gosterilenYil, bugunH = gundenHicri(BUGUN);
  $('yilAd').textContent = y;
  const satirlar = yilTablosu(y).map(a => {
    const simdiki = y === bugunH.y && a.m === bugunH.m;
    return `<tr class="${a.haram ? 'haram' : ''} ${simdiki ? 'simdi' : ''}">
      <td class="no">${a.m}</td><td class="ad">${a.ad}${a.haram ? ' ★' : ''}</td>
      <td>${miladiYaz(a.bas)} <small>${GUNLER[gundenMiladi(a.bas).hafta]}</small></td><td class="bit">${miladiYaz(a.son)}</td><td class="uz">${a.uzun} gün</td></tr>`;
  }).join('');
  $('aylar').innerHTML = `<thead><tr><th></th><th>Ay</th><th>Başlıyor</th><th class="bit">Bitiyor</th><th></th></tr></thead><tbody>${satirlar}</tbody>`;
  const bas = gundenMiladi(hicridenGune(y, 1, 1)).y, son = gundenMiladi(hicridenGune(y, 12, ayUzunlugu(y, 12))).y;
  $('yilNot').innerHTML = `${y} ${artikMi(y) ? '<b>artık yıl</b>: Zilhicce 30 gün,' : 'artık yıl değil:'} toplam ${yilUzunlugu(y)} gün. Miladi ${bas === son ? bas : bas + '–' + son}. ★ haram aylar (Muharrem, Recep, Zilkade, Zilhicce).`;
}

// ---------- Ramazan grafiği ----------
const MEVSIM = m => (m === 12 || m <= 2 ? '#5fd7ff' : m <= 5 ? '#5fcf7a' : m <= 8 ? '#ffcf3a' : '#ff8a3d');
function enlemAl() {
  if ($('sehir').value !== 'ozel') return Number($('sehir').value);
  const e = Number($('enlem').value.replace(',', '.'));
  const ok = Number.isFinite(e) && e >= -66 && e <= 66;
  $('enlem').classList.toggle('hatali', !ok);
  return ok ? e : null;
}
function ramazanYaz() {
  $('enlemKutu').hidden = $('sehir').value !== 'ozel';
  const enlem = enlemAl();
  if (enlem === null) { $('grafik').innerHTML = ''; $('ramazanOzet').innerHTML = '<p class="not uyari">Enlem −66 ile 66 arasında olmalı (kutup dairesinde güneş hiç batmayabilir).</p>'; return; }
  const ilk = siradakiRamazan(BUGUN).yil, liste = ramazanlar(ilk, 33, enlem);
  const W = 640, H = 260, sol = 38, alt = 30, ust = 14, gen = (W - sol - 8) / liste.length;
  const enCok = Math.max(...liste.map(r => r.enUzun));
  const tavan = Math.min(24, Math.ceil(enCok / 2) * 2 + 2);
  const yY = s => ust + (H - ust - alt) * (1 - s / tavan);
  let svg = '';
  for (let s = 0; s <= tavan; s += tavan > 16 ? 4 : 2) {
    svg += `<line x1="${sol}" x2="${W - 4}" y1="${yY(s)}" y2="${yY(s)}" stroke="#3a1a1e"/><text x="${sol - 6}" y="${yY(s) + 4}" fill="#c9b9a0" font-size="11" text-anchor="end">${s} sa</text>`;
  }
  liste.forEach((r, i) => {
    const x = sol + i * gen + 2, w = gen - 4, orta = gundenMiladi(r.bas + 15);
    svg += `<g><title>${r.yil} Ramazanı: ${miladiYaz(r.bas)} – ${miladiYaz(r.son)}. Ortalama gündüz ${saatYaz(r.ortalama)} (en kısa ${saatYaz(r.enKisa)}, en uzun ${saatYaz(r.enUzun)}).</title>
      <rect x="${x}" y="${yY(r.ortalama)}" width="${w}" height="${yY(0) - yY(r.ortalama)}" rx="3" fill="${MEVSIM(orta.m)}" ${i === 0 ? 'stroke="#fff1d2" stroke-width="2"' : 'opacity="0.85"'}/>
      <line x1="${x + w / 2}" x2="${x + w / 2}" y1="${yY(r.enUzun)}" y2="${yY(r.enKisa)}" stroke="#fff1d2" stroke-opacity="0.5"/></g>`;
    if (i % 4 === 0) svg += `<text x="${x + w / 2}" y="${H - alt + 16}" fill="#c9b9a0" font-size="11" text-anchor="middle">${r.miladi.y}</text>`;
  });
  svg += `<text x="${sol + gen / 2}" y="${yY(liste[0].ortalama) - 6}" fill="#fff1d2" font-size="11" font-weight="700" text-anchor="start">sıradaki</text>`;
  $('grafik').innerHTML = svg;

  const uzun = liste.reduce((a, b) => (b.ortalama > a.ortalama ? b : a));
  const kisa = liste.reduce((a, b) => (b.ortalama < a.ortalama ? b : a));
  const kutu = (r, ad) => `<div><b>${saatYaz(r.ortalama)}</b><span>${ad}: ${r.yil} Ramazanı, ${miladiYaz(r.bas)}</span></div>`;
  $('ramazanOzet').innerHTML = `<div class="kutular">${kutu(liste[0], 'Sıradaki')}${kutu(uzun, 'En uzun')}${kutu(kisa, 'En kısa')}
    <div><b>${saatYaz(uzun.ortalama - kisa.ortalama)}</b><span>en uzunla en kısa arası fark</span></div></div>
    <p class="not">Oruç gündüzden biraz uzundur: tan ağarınca (imsak) başlar, güneş batınca biter. Burada sadece güneşin doğuşu ile batışı arasını hesaplıyorum.</p>`;
}

// ---------- Kayıt ----------
function kaydet() {
  try { localStorage.setItem(KAYIT, JSON.stringify({ sehir: $('sehir').value, enlem: $('enlem').value })); } catch { /* depo kapalı olabilir */ }
}
function yukle() {
  try {
    const k = JSON.parse(localStorage.getItem(KAYIT) || 'null');
    if (k && [...$('sehir').options].some(o => o.value === k.sehir)) $('sehir').value = k.sehir;
    if (k && typeof k.enlem === 'string') $('enlem').value = k.enlem;
  } catch { /* yok say */ }
}

// ---------- Başlat ----------
$('hAy').innerHTML = AYLAR.map((a, i) => `<option value="${i + 1}">${i + 1} · ${a}</option>`).join('');
const bh = gundenHicri(BUGUN);
$('miladi').value = tarihGirdisi(BUGUN);
$('hGun').value = bh.d; $('hAy').value = bh.m; $('hYil').value = bh.y;
yukle();

$('miladi').addEventListener('input', miladiCevir);
for (const id of ['hGun', 'hAy', 'hYil']) $(id).addEventListener('input', hicriCevir);
$('dogum').addEventListener('input', yasHesapla);
$('yilGeri').addEventListener('click', () => { if (gosterilenYil > 1) { gosterilenYil--; yilYaz(); } });
$('yilIleri').addEventListener('click', () => { if (gosterilenYil < 3000) { gosterilenYil++; yilYaz(); } });
$('yilBugun').addEventListener('click', () => { gosterilenYil = gundenHicri(BUGUN).y; yilYaz(); });
for (const id of ['sehir', 'enlem']) $(id).addEventListener('input', () => { ramazanYaz(); kaydet(); });

bugunYaz(); miladiCevir(); hicriCevir(); yasHesapla(); yilYaz(); ramazanYaz();

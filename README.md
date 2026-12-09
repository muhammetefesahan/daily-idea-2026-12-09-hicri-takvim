# 🌙 Hicri Takvim

![Hicri Takvim bilgisayarda](ekran.png)

![Hicri Takvim telefonda](ekran-telefon.png)

Aklıma bu geldi: bugün dünyada "Recep ayı" ve "haram aylar" konuşuluyordu. Hicri takvimde bugün hangi gün? Recep ne zaman başlıyor, Ramazan'a kaç gün var? Bir de hep merak ettiğim şey: Ramazan her yıl neden 11 gün öne geliyor, yaz Ramazanı ne zaman dönecek? Ben bunları tek sayfada toplayan bir araç yaptım. Miladi tarihi hicriye, hicriyi miladiye çeviriyor. Hicri yılın aylarını ve haram ayları gösteriyor. Önümüzdeki 33 Ramazan'ın hangi mevsime denk geldiğini ve seçtiğim şehirde gündüzün ne kadar sürdüğünü çiziyor.

## Ben nasıl kullanıyorum?

1. `index.html` dosyasına çift tıklıyorum; sayfa tarayıcıda açılıyor, sunucu gerekmiyor.
2. **Bugün** kartında bugünün hicri tarihini, Ramazan'a ve sıradaki haram aya kaç gün kaldığını görüyorum.
3. **Miladiden hicriye** kartında bir tarih seçiyorum; hicri karşılığı ve haram ay olup olmadığı çıkıyor.
4. **Hicriden miladiye** kartında gün, ay ve yıl yazıyorum; miladi tarihi ve haftanın gününü görüyorum. O ay 29 gün çekiyorsa 30 yazınca uyarıyor.
5. **Hicri yıl** tablosunda 12 ayın başlangıç ve bitiş günlerini görüyorum. ◀ ▶ ile yıllar arasında geziyorum; içinde bulunduğum ay işaretli, haram aylar yıldızlı.
6. **Ramazan'ın yolculuğu** grafiğinde önümüzdeki 33 Ramazan'ı görüyorum. Renkler mevsimi, çubuklar Ramazan boyunca ortalama gündüz süresini gösteriyor. Şehri değiştirebiliyorum ya da kendi enlemimi yazabiliyorum. Altta sıradaki, en uzun ve en kısa Ramazan yazıyor. Bir çubuğun üstüne gelince tarihleri çıkıyor.
7. **Hicri yaşım** kartına doğum tarihimi yazınca miladi ve hicri yaşımı, hicri doğum günümü ve bir sonraki hicri yaş günümü görüyorum. Doğum tarihim hiçbir yere kaydedilmiyor.
8. Tarayıcım Suudi Arabistan'ın resmî takvimi Ummülkura'yı biliyorsa, onun tarihini de yanında gösteriyor.

## Ben içeride ne yaptım?

- **Tek dosya:** `index.html` her şeyin içine gömülü olduğu tek bir dosya, çift tıklayınca açılsın diye (tarayıcılar dosyadan açılan sayfada ayrı JavaScript modül dosyasını yüklemiyor). Sayfanın iskeleti `sayfa.html`'de, stiller `style.css`'te, kod `core.mjs` ve `app.mjs`'te; `node yap.mjs` bunları birleştirip `index.html`'i üretiyor. Kaynaklardan birini değiştirirsem `node yap.mjs`'i yeniden çalıştırıyorum.
- `core.mjs` bütün hesabı yapıyor, `app.mjs` sadece ekranı çiziyor.
- **Tablolu hicri takvim:**
  - Tek aylar 30, çift aylar 29 gün.
  - 30 yıllık döngüde 11 artık yıl var (2, 5, 7, 10, 13, 16, 18, 21, 24, 26 ve 29. yıllar). Artık yılda Zilhicce 30 gün çekiyor.
  - Başlangıç 1 Muharrem 1 = 16 Temmuz 622 (Jülyen takvimi; bugünkü takvimle 19 Temmuz) Cuma.
  - Tarihleri 1 Ocak 1970'ten bu yana geçen gün sayısına çevirip iki takvim arasında öyle gidip geliyorum.
- **Ummülkura:** bunu kendim hesaplamıyorum; tarayıcının `Intl` takvim verisinden okuyorum. Hicriden miladiye çevirirken tablolu tahminin ±3 gün çevresinde arıyorum.
- **Gündüz süresi:** güneşin eğimini Spencer'ın 1971 dizisiyle buluyorum. Doğuş ve batış için güneşin merkezini ufkun 0,833 derece altında sayıyorum (havanın kırması ve güneşin yarıçapı). Kutup dairesinde güneş hiç doğmuyorsa 0, hiç batmıyorsa 24 saat.
- **Ramazan grafiği:** her Ramazan'ın 30 gününün gündüz süresini ayrı ayrı hesaplayıp ortalamasını çubuk, en kısa ve en uzun günü ince çizgi olarak çiziyorum. Renk, Ramazan'ın ortasındaki günün kuzey yarıküredeki mevsimi.
- **Yaş:** iki takvimde ayrı ayrı tam yıl sayıyorum. 30'unda doğan biri, 29 çeken bir ayda hicri doğum gününü 29'unda kutluyor.

## Ben neyi sınadım?

Ben `node test.mjs` komutunu çalıştırdım. **18 kontrol** geçti.

- **Tarayıcı takvimiyle karşılaştırma:** tablolu hesabımı tarayıcının `islamic-civil` takvimiyle 1900–2100 arasındaki 73.414 günün hepsinde tek tek karşılaştırdım; hepsi aynı çıktı. Bu iki ayrı yoldan gelen bağımsız bir sınav.
- **Gidiş-dönüş:** aynı 200 yılın her günü hicriye çevrilip geri aynı güne dönüyor.
- **Ummülkura farkı:** 2000–2040 arasında tablolu takvimle en fazla 2 gün.
- **Döngü:** 30 yılda tam 11 artık yıl ve 10.631 gün; her yılın aylarının toplamı yılın uzunluğu.
- **Bilinen tarihler:** 9 Aralık 2026 = 28 Cemaziyelahir 1448; Recep 1448 11 Aralık 2026 Cuma başlıyor; Ramazan 1447 18 Şubat 2026'da başlamıştı.
- **Geçersiz tarihler:** 30 Safer, 13. ay, 0. yıl, kesirli ay reddediliyor.
- **Gündüz:**
  - Ekinokste ekvatorda 12 sa 07 dk.
  - İstanbul'da en uzun gün 15 sa 08 dk, en kısa 9 sa 13 dk.
  - Güney yarıküre kuzeyin aynası.
  - Tromsø'da kışın 0, yazın 24 saat.
- **Ramazan:** her yıl 9–13 gün öne kayıyor. 33 hicri yıl sonra (32 miladi yıl) aynı tarihe 8 gün içinde dönüyor. İstanbul'da en uzun Ramazan yaza, en kısa kışa denk geliyor; güney yarıkürede tersi.
- **Yaş:** 1990'da doğan biri bugün miladi 36, hicri 37 yaşında; 100 miladi yıl 103 hicri yıl.

Ben uygulamayı tarayıcıda da açtım:

- 18 Şubat 2026'yı seçince "1 Ramazan 1447" ve Ummülkura'da da aynı gün çıktı.
- 600 yılını seçince "Hicri takvim 622 yılında başlıyor." uyarısı çıktı.
- Safer'e 30 yazınca "1448 yılında Safer 29 gün çekiyor" uyarısı çıktı.
- Şehri Sidney yapınca en uzun ve en kısa Ramazan'ın yer değiştirdiğini gördüm.
- Enleme 80 yazınca uyarı çıktı.
- Dosyaya çift tıklar gibi `file://` adresiyle açıp ekran görüntüsü aldım; her şey çalışıyor.
- 375 piksellik bir çerçevede açıp ölçtüm; hiçbir şey yana taşmıyor, ay tablosu sığıyor.

Denerken bulduklarım:

- **Gizli kutu görünüyordu:** "Kendi enlemim" kutusu gizli olması gerekirken görünüyordu. Stil, gizleme özelliğini eziyordu; düzelttim.
- **Eski grafik kalıyordu:** geçersiz enlem yazınca uyarı çıkıyordu ama bir önceki şehrin grafiği ekranda kalıyordu; artık siliniyor.
- **Testte kendi hatam:** 30 Zilhicce'de doğan birini sınarken artık olmayan bir yıl seçmiştim; o yıl Zilhicce 29 gün çekiyordu ve öyle bir gün yoktu. Kod doğruydu, testi artık yıl olan 1409 ile düzelttim.
- **Telefonda tablo:** dar ekranda ay tablosu sığmayacaktı; telefonda "Bitiyor" sütununu gizledim, haftanın gününü alt satıra aldım.
- **Dar kart:** telefon görüntüsünde "Miladiden hicriye" kartı ekranın tamamını kaplamıyordu; bilgisayar düzeninden kalan bir hizalama ayarıydı, düzelttim.

Benim sınırlarım var:

- Tablolu takvim gökyüzüne bakmaz. Gerçek ay başları hilalin görülmesine ya da kurumların hesabına göre 1-2 gün kayabilir. Türkiye'de Diyanet kendi hesabını kullanıyor; ben onun takvimiyle karşılaştırmadım. Dinî günler için kendi kurumunun takvimine bakmak gerekir.
- Hicri gün akşam başlar; ben gündüzün karşılığını yazıyorum.
- Oruç gündüzden uzundur, tan ağarınca (imsak) başlar. Ben sadece güneşin doğuşu ile batışı arasını hesaplıyorum.
- Gündüz süresi birkaç dakika şaşabilir; dağlar, yükseklik ve hava durumu hesapta yok.

## Ben bunları nereden öğrendim?

- Tablolu hicri takvim, 30 yıllık artık yıl düzeni ve gün sayısına çevirme formülleri: Edward M. Reingold ve Nachum Dershowitz, *Calendrical Calculations*, Cambridge University Press, İslam takvimi bölümü.
- Güneş eğimi dizisi: J. W. Spencer, "Fourier series representation of the position of the sun", *Search*, 1971.
- Doğuş ve batışta −0,833 derece: ABD Deniz Gözlemevi'nin (USNO) gün doğumu ve batımı tanımı.
- Ummülkura ve `islamic-civil` takvimleri: tarayıcıların kullandığı Unicode CLDR / ICU takvim verisi.
- Haram aylar (Muharrem, Recep, Zilkade, Zilhicce): Tevbe suresi 36. ayette dört haram aydan söz edilir; bu dört ayın adları İslam takvimi anlatan genel kaynaklarda geçer.

## Ben bugünün kaynaklarına nasıl baktım?

Ben 9 Aralık 2026 saat 21.44 Türkiye vaktinde [Trends24 dünya listesine](https://trends24.in/) baktım. İlk sırada bir müzikalin gala etiketi vardı. Onuncu sırada Arapça "Recep ayı", yirmi birinci sırada "haram aylar" vardı. Benim fikrim buradan çıktı. Bu liste üçüncü taraf bir anlık görünümdür; bütün günün kesin en çok konuşulan konusu demem.

Ben aynı anda [GitHub Trending günlük listesine](https://github.com/trending?since=daily) baktım. Gördüğüm 12 repo arasında ilk sıradaki repo "bugün 1.585 yıldız" almıştı. Projeme zorla eklemedim. Bu liste bütün GitHub'ın kesin sıralaması değildir.

Ben [Reddit r/popular Top/Today listesine](https://www.reddit.com/r/popular/top/?t=day) de bakmak istedim ama ulaşamadım. 21.45'te denedim; Reddit isteğimi 403 hatasıyla geri çevirdi. Bu yüzden bugün Reddit'in ilk sırasını yazamıyorum.

Ben bu projeyi MIT lisansı ile paylaşıyorum.

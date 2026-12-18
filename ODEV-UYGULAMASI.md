# Ev ödevi uygulaması nasıl eklenir

Ev ödevleri, `games/` klasöründeki ayrı HTML uygulamalarıdır. Öğretmen girişi yapılmamış her cihazda site
doğrudan öğrenci girişini açar (quiz klasörleri sadece öğretmen girişi yapılmış cihazda görünür). Öğrenci
sınıf, numara ve şifresiyle girer; ev ödevlerini ve derslerdeki kendi quiz sonuçlarını görür; ödev uygulaması bir iframe içinde açılır. Giriş ve kayıt ana site yapar (`js/app/15-odev-lesezeit.js`),
uygulamanın şifre ya da Firebase ile işi yoktur.

## 1) Listeye ekle
`js/app/08-kutuphane.js` içindeki `LINKS` dizisine bir satır ekle (`folder` mutlaka `'odev'`, `id` sadece `a-z 0-9 -`):

```js
{id:'odev-5-u1-d2',folder:'odev',e:'🍎',n:'Essen, Tiere, Dinge',d:'5. sınıf · 1. Ünite · Ders 2',url:'games/odev-5-u1-d2.html'}
```
Ödevi bir konuya bağlamak için o konunun `QUIZZES` kaydına (ders dosyalarında: `js/app/10-…`, `11-…`, `12-…`) `hw:'odev-5-u1-d2'` ekle. Konu sayfasındaki **📚 Ödev ver**
düğmesi (ve lobi ekranındaki **📚 Ev ödevi**) o ödevi açar: öğretmen sınıfları ve son günü seçip ödevi verir
(`hw/h/asg/<ödev>/<sınıf> = {due, at}`). Aynı pencerede **👀 Ödevi dene** ödevi önizleme olarak açar (hiçbir şey kaydedilmez).
Öğrenci sadece kendi sınıfına verilmiş ödevleri görür. Son günden sonra yapılanlar raporda "Geç yaptı" görünür.

## 2) Uygulama bitince sonucu bildir
Ödev uygulamasında, çocuk bitirdiğinde:

```js
parent.postMessage({hq:'hw-done', score:8, total:10, wrong:['die Jacke','der Hut']}, location.origin);
```
- `score`: doğru sayısı, `total`: soru sayısı, `wrong`: (isteğe bağlı) yanlış yapılanlar.
- Çocuk aynı ödevi tekrar yaparsa deneme sayısı artar, en iyi puan korunur.

Örnek: `games/odev-deneme.html`.

## 3) Etaplı ödevler: ortak motor (`games/odev.js` + `games/odev.css`)
Yeni ödevler ortak motorla yazılır; sayfa sadece içeriği tanımlar (örnek: `games/odev-6-u3-d1.html`, `games/odev-6-u3-d2.html`):

```html
<link rel="stylesheet" href="odev.css?v=1">
<script>
const ODEV={id:'odev-6-u3-d1',ver:1,icon:'🌦️',title:'Jahreszeiten & Wetter',neu:['der Schneemann ⛄'],
 stages:[{e:'🌸',n:'Die Jahreszeiten',tasks:()=>[ mc('Welche Jahreszeit?',PH('summer'),'der Sommer',['der Winter','der Herbst']), … ]}]};
</script>
<script src="odev.js?v=1"></script>
```
- `id`, `LINKS` satırındaki `id` ile aynı olmalı. İçerik değişip eski yarım kayıtlar geçersiz kalacaksa `ver` bir artırılır.
- Alıştırma türleri: `mc` (seçmeli; `_____` boşluk olur), `pic` (kelime → resim/renk), `tf` (richtig/falsch), `ord` (sırala / cümle kur),
  `wr` (yaz; büyük-küçük harf ve ä/ö/ü/ß hoş görülür), `match` (eşleştir), `ctx` (puansız "keşfet" konuşması: yeni kelime `*yıldız*` arasında, sarı görünür).
- Resimler: `PH('ad')` → `img/ph/ad.jpg`, `SW('#hex')` renk karesi, `EM('🌧️')` emoji, `TX('yazı')`, `WK([5,6])` hafta şeridi.
- Yanlış yapılan sorular etabın sonunda yeniden sorulur; puan yalnızca ilk denemeyi sayar. `odev.js` ya da `odev.css` değişince sayfalardaki `?v=` artırılır.

## 4) İlerleme kaydı (yarıda kalan ödev)
Motor her cevaptan sonra üst sayfaya `{hq:'hw-prog', id, done, total, score, st}` gönderir (`st` = kaldığı yer). Ana site bunu
`hw/res/<ödev>-p/<sınıf>/<no>/<token>` yoluna yazar (mevcut Firebase kurallarına uyar: `n=1, best=cevaplanan, last=doğru, total, ts, wrong=JSON(st)`)
ve aynı cihazda da saklar. Uygulama açılırken `{hq:'hw-state?', id}` sorar, `{hq:'hw-state', st, name, sv, done}` cevabıyla kaldığı yerden devam eder
(başka bir cihazdan girse de). Ödev bitip `hw-done` kaydedilince yarım kayıt silinir.
- Öğrenci listesinde: **📝 Yapılacak → ⏳ Yarıda: 9/36 soru · devam et → ✅ Yapıldı · en iyi 34/36**.
- Öğretmende (Ev ödevi klasörü → sınıf): yarıda kalanlar "Yapmadı" sütununda **⏳ 9/36** rozetiyle görünür; Excel'de durum "Yarıda (9/36)".

## 5) Öğretmen paneli
Panelde **4 · Ev ödevi** bölümünden: öğrenci listesi ya da şifre değişince **Öğrenci girişini ve raporları güncelle**
(öğrenci raporları her canlı oyunun sonunda kendiliğinden de güncellenir),
sonra ödevi seçip **Sonuçları göster** (yapan/yapmayan) ya da **Excel** (tam tablo).

## 6) Sınıf sınıf takip (öğretmen cihazı)
Ana sayfadaki **📚 Ev ödevi** klasörü öğretmen girişiyle açılınca sınıf düğmeleri çıkar (yanında güncel ödev sayısı).
Sınıfa basınca o sınıfa verilen ödevler listelenir: süresi devam edenler üstte (açık), süresi bitenler altta (kapalı, dokununca açılır).
Her ödevde ilerleme çubuğu, **✅ Yaptı** (en iyi puan, ⏰ Geç, deneme sayısı) ve **❌ Yapmadı** (yarıda kalanlarda ⏳ rozeti) listeleri vardır.
**🔄 Yenile** verileri yeniden çeker, **👀 Öğrenci gibi dene** öğrencinin gördüğü ekranı açar.

## 7) Lesezeit kuralı (%90) ve günde 1 deneme
- Bir metin, soruların yaklaşık %90'ı doğru yapılınca **okundu** sayılır: `Math.round(0.9 × soru sayısı)` (8 soruda 7, 12 soruda 11).
- Geçemeyen öğrenci aynı gün sorulara yeniden başlayamaz; metni okuyabilir, sorular ertesi gün açılır (`lsLock`: son deneme bugün ve geçmedi).
- Yarıda bırakılan deneme kaldığı yerden sürer (`games/lesen.js` her cevaptan sonra `hw-prog` gönderir; kayıt `hw/res/<metin>-p/...`).
  Son soru cevaplanınca sonuç hemen kaydedilir. `lesen.js` değişince hikâye sayfalarındaki `?v=` artırılır.

## 8) Rozetler (Abzeichen) ve karakter ödülleri
- Rozetler kayıtlardan hesaplanır, ayrıca saklanmaz (`abzCalc`): canlı quiz sayısı (`hw/who` raporundaki `s.g`) ve okunan kitaplar.
  Her 3 quiz → 1 rozet (Bronze, Silber, Gold, Platin, Diamant, Legende…), her kitap → küçük rozet, her 5 kitap → büyük "Leseratte" rozeti.
- Büyük rozetler karakter için ödül eşyası açar (`AV_REW`, `ABZ_QR`, `ABZ_BR`, `ABZ_B1`): aksesuar 10–15, zemin 10–13. Rastgele karakter sadece herkese açık parçaları kullanır (`AV_BASE`).
- Karakter öğrenciye bağlıdır: `hw/res/avatar/<sınıf>/<no>/<token>` (`wrong` = karakter kodu). Öğrenci sayfasında **🎨 Avatar**, canlı quizde şifreyle giren telefonda **🎨 Karakterini düzenle**.
- Telefon, oyun bitince (bu oyunda cevap verdiyse) quiz sayısını bir artırır; 3'ün katıysa bitiş ekranında "Neues Abzeichen" görünür.

## 9) Mini oyunlar: Erklär's! ve Dialog-Duell
- **Erklär's!** (`ERKG`): öğretmen tahtada ifadeleri yazar ya da "Bu konudan al" ile dersin Almanca ifadelerini alır (`ifade | ipucu`).
  Her turda bir öğrenci seçilir, ifade sadece onun telefonunda görünür; diğerleri 🔔'ya basar, öğretmen ✅/❌ ile karar verir (doğru bilen +2, anlatan +1).
- **Dialog-Duell** (`DLGG`): elemeli turnuva. Biri kelimeleri dizerek soruyu kurar, öteki cevabı seçer; hata yapan ya da süresi biten elenir.
  Sorular: açık dersin soru–cevap çiftleri (resmiyle), hazır temalar (`DLG_POOL`) ya da öğretmenin yazdığı `Frage? = Antwort.` satırları.

## 10) Öğretmen girişi (okul tahtası)
- Varsayılan: giriş sadece o sekmede kalır (sessionStorage), sekme kapanınca biter; 15 dk dokunulmazsa (canlı ders sürerken 60 dk) çıkış yapılır, son 60 sn uyarı çıkar.
- "Bu cihazda açık kalsın" işaretlenirse (ev bilgisayarı) giriş kalıcıdır. Şifre kutusu gerçek bir şifre alanı olmadığı için tarayıcı şifreyi kaydetmeyi önermez.

## 11) Öğretmen paneli (Panom · Sınıflar · İstatistikler)
- Öğretmen girişinden sonra ana sayfa `dshShell()` çerçevesidir: üstte arama, 🔥 aktif ödev sayısı, 🔔 yaklaşan teslimler (bugün/yarın son gün olanlar kırmızı rozetle), ⚙️ Ayarlar, Yeni Oluştur, Çıkış; altında üç sekme. Klasör sayfaları da bu çerçevenin içinde açılır. Kütüphane sekmesi yok.
- **Panom**: karşılama + sayılar, 5/6/7. sınıf kartları ("işlendi" çubuğu = canlı derste en az bir kez oynanan konular, `gn` adlarından), Mini Oyunlar, Ev Ödevi, Lesezeit; altta yaklaşan teslimler, son canlı dersler, kısayollar.
- **Sınıflar** (`#siniflar`, `#siniflar/6a`): şube kartları; sınıfa dokununca her öğrencinin canlı ders sayısı, doğruluk, ödev (bitirdiği/verilen) ve davranış (+/−) tablosu.
- **İstatistikler** (`#istatistikler`): 5./6./7. sınıf süzgeci, canlı ders/katılım/doğruluk/ödev teslimi, sınıflara ve becerilere göre doğruluk, en çok zorlanılan kelimeler, ödev teslim oranları, son canlı dersler.
- **Sınıf klasörleri** (5./6./7. sınıf): başlık kartı (quiz, toplam soru, öğrenci, ortalama başarı, son ders), konu kartları (soru sayısı, kaç kez oynandı, ortalama doğruluk, ✓ İşlendi / Yeni, ▶ Oynat, İstatistik) ve sağda sınıf özeti (işlenen konular, şubeler, zorlanılan kelimeler, aktif ödevler).
- **Konu istatistiği** (`#6-sinif/<konu>/istatistik`): canlı ders, katılım, doğruluk, boş bırakılan; şubelere ve becerilere göre doğruluk; en çok zorlanılan sorular (en sık yanlış cevapla); öğrenciler en çok zorlanandan başlayarak; ders geçmişi. Konu, oyun adından (`gn`) eşleşir.
- Sınıflar ve İstatistikler canlı ders kayıtlarını (`logs`, `blogs`) sadece açılınca okur (5 dk önbellek, 🔄 Yenile). TEST adlı hesaplar ve anket/fikir etkinlikleri sayılmaz. Sınıf seviyesi etiketleri `DSH_LV` içinde.

## 12) Yeni müfredat: Emre hikâyesi (5. sınıf · Ünite 1 …)
- Karakterler ve hikâye kareleri `img/ch/*.svg` dosyalarıdır; `node tools/ch/gen.js` üretir (çizimler `tools/ch/chars.js`, kareler `gen.js` içindeki `S` listesi). Resimlerde yazı yoktur.
- Derste resimli hikâye adımı: `{t:'story',sg,title,frames:[{img,l:[[kim,'metin *yeni*','Türkçe onay','l'|'r']]}],note,mute}`. Kareler tek tek açılır (Weiter ▶), her karede konuşmalar karakterin ses perdesiyle okunur; 🖼️ Alle Bilder hepsini gösterir; 🇹🇷 Türkçe onay balonların altına kısa Türkçe ekler (sadece tahtada).
- Kalıp kartlarında `trh:1` Türkçeyi gizler, 🇹🇷 düğmesiyle açılır. Afiş adımı (`banner`) `note` ve konuşulabilir `pat` alabilir.
- Ödev motorunda `IM('img/ch/emre.svg')` (hikâye karesi için `IM(src,'',true)`), seçeneklerde `'im:img/ch/…'`, dinleme için `mc(…,{hear:'cümle'})`, kendi konuşanlar için `ODEV.spk`.
- Öğretme adımlarında (hikâye, kartlar, afiş…) telefonda **✅ Anladım** ve **✋ Sorum var** düğmeleri çıkar (`{t:'tr',k:'ok'|'q',n:adım}`). Tahtada üst çubukta sayaç (✅ 12/20 · ✋ 2), sağda eli kalkanların adları; öğretmen ada dokununca el iner ve telefona "Öğretmenin sorunu gördü" gider. Puana etkisi yoktur, her adımda sıfırlanır.

## 13) Davranış notları: anlık kart ve ders yıldızları
- Öğretmen 👥 Davranış panelinden not verince öğrencinin telefonunda hemen bir kart çıkar: olumlu → yeşil "⭐ Super! +1" (tahtada da kısa övgü şeridi + konfeti); olumsuz → sadece kendi telefonunda sakin bir kart ve ipucu (`BEH_TIP`); time out → "⏸ Time out". Olumsuzlar tahtada görünmez.
- **Ders yıldızları:** her ders 3 yıldızla başlar; olumsuz not / time out bir yıldızı söndürür, olumlu not geri yakar (en fazla 3). Raporda her dersin `st` alanı, özette `st3` (⭐⭐⭐ ders sayısı). Notlar zamanla derse bağlanır (`hwStars`: ilk cevaptan 45 dk önce – son cevaptan 20 dk sonra). `STAR_FROM` öncesi derslere yıldız verilmez.
- ⭐⭐⭐ dersler karakter ödülü açar (`STAR_R`): 3 → 🌠 Sternschnuppe, 6 → ✨ Sternenreif, 10 → 💫 Sternenregen, 15 → 🏅 Goldmedaille, 20 → 🤩 Superstar-Brille. Öğrenme rozetlerine dokunmaz, kazanılan eşya geri alınmaz.
- Öğrenci/veli sayfasında "🌟 Meine Sterne" kartı: ⭐⭐⭐ ders sayısı, seri (🔥), son dersler, sıradaki ödül. Telefonda oyun sonunda o günün yıldızı görünür.

## 14) Oluştur: 💬 Dialog-Duell adımı
- Oluştur'da "Oyun" grubunda **Dialog-Duell** türü: başlık + her satıra `Frage? = Antwort.` (en az 3). Derste adım `{t:'duel',title,L}` olur; tahtada **▶ Turnuvayı başlat** mini oyunu açar (`mgOpen('teach','dlg')`), kurulumda bu adımın soruları (✏️) seçili gelir. Turnuva bitince ders kaldığı yerden sürer.
- Her turun başında 5 sn **"⚡ Zeit zum Reden!"** gösterisi (`DLG_VS`): tahtada bütün eşleşmeler (avatarlar iki yandan gelir, ortada VS), telefonda öğrencinin kendisi ile rakibi ve ilk kimin soru kuracağı. Sonra sorular başlar.
- Ping Pong'da da aynı gösteri: oyunun başındaki ilk eşleşmeler tahtada 5 sn büyük ekranda ("🏓 Bereit? Los geht's!"), sonraki rövanşlarda telefonda 3 sn VS ekranı ve tahtadaki maç kartında küçük VS (`PP_VS1`, `PP_VS2`).

## 15. Avatar 2.0 (Aralık 2026)

- Çizim artık yumuşak gölgeli "3D" görünümde: ten, saç, kıyafet ve zemin gradyanlı; saç alına gölge düşürür, saç parlaklığı saç şekline kırpılır. Zayıf akıllı tahtalar için SVG filtresi kullanılmaz (gölgeler gradyanla).
- Her çizim önbellekte `§` önekiyle durur; `avSVG` her kullanımda yeni bir kimlik öneki verir (aynı sayfadaki avatarların gradyan kimlikleri çakışmaz).
- Kod 14 parça: `[ten, yüz, saç stili, saç rengi, göz, kaş, ağız, yüz süsü, aksesuar, kıyafet stili, kıyafet rengi, zemin, göz rengi, gözlük]`.
- Eski 12 parçalı kodlar `avParse` içinde çevrilir: eski aksesuar 1–3 (yuvarlak / kare / güneş gözlüğü) yeni gözlük parçasına taşınır, göz rengi kahverengi olur.
- Seçenekler: ten 8, saç stili 16 (kısa kazıma, dalgalı uzun, tepe topuz, örgü, mohawk, perçemli yeni), saç rengi 14, göz 9 (kirpikli, kararlı yeni), göz rengi 6, ağız 8, yüz süsü 6 (ben, yara bandı yeni), gözlük 6 (kalp, pilot yeni), kıyafet 7 (gömlek yakası, ceket, forma yeni), kıyafet rengi 14, zemin 22 (6 iki renkli geçiş yeni).
- Aksesuar: 1 fiyonk, 2 çiçek taç, 3 bandana, 4 şapka, 5 bere, 6 kulaklık, 7 saç bandı, 8 kedi kulağı, 9 taç, 19 tavşan kulağı, 20 parti şapkası, 21 yıldız tokalar. 10–18 ödül eşyaları (değişmedi).
- Kilit: `AV_LOCK` (ac 10–18, bg 10–15) = `AV_REW` anahtarları. Yeni ödül eklenirse ikisine birden eklenmeli.
- Düzenleyici: Göz sekmesinde "Göz rengi", Takı sekmesinde "Gözlük" satırı. Saç ve aksesuar küçük resimleri baş odaklı (`avHead`). Önce herkese açık seçenekler, sonra ödüller sıralanır.

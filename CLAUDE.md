# Deutsch mit Herr Hercan (herrhercan.com) — düzenleme kılavuzu

Tek sayfalık sınıf quiz sitesi. Sunucu yok: canlı oyunu tahtadaki tarayıcı yönetir, telefonlar ile tahta
Firebase Realtime Database üzerinden haberleşir (`js/fb.js`). Derleme adımı yok; dosyalar olduğu gibi yayınlanır.

## Dosyalar
- `index.html` — sadece iskelet + yükleyici (birkaç KB). Yüklenecek dosyaların listesi buradadır (`LIBS`, `APP`).
- `css/app.css` — bütün stil.
- `js/fb.js` — Firebase katmanı: giriş (AUTH), oda bağlantısı (PeerJS arayüzüyle), `FBX.get/getq/put/del`.
- `js/lib/qrcode.js`, `js/lib/fflate.js` — QR kodu ve Excel (zip) kütüphaneleri.
- `js/app/NN-*.js` — uygulama, konuya göre parçalar:
  `00` kelime listesi (RAW) · `01` araçlar, soru üreticileri · `02` canlı quiz ortak ayarlar · `03` avatar · `03b` 🎭 canlı karakterler (CHARS, chHTML/chPlay, #karakterler deneme sayfası) ·
  `04` sınıf listesi, kayıt, Excel raporu, kayıt önbelleği · `05` tahta (öğretmen) · `06` telefon (öğrenci) ·
  `07` mini oyunlar · `08` klasörler, `QUIZZES`, `LINKS` · `09` ders ekranı araçları · `10/11/12` 6./5./7. sınıf ders içerikleri ·
  `13` konu sayfası, oyun türü seçimi · `13b` 🏃 kendi hızında modu (telefonda kartlar+sorular, tahtada ilerleme, Memory) · `14` yan panel, ayarlar, davranış notları · `15` ev ödevi, öğrenci girişi, Lesezeit, rozetler ·
  `16` Meine Wörter, seri simgesi (3 tema: ağaç · şimşek · mikrofon — SER_TH, `img/seri/<tema>-01…10.webp`; seçim Profil’de, `seri-tema` kaydı) · `17` Oluştur (editör) · `18` öğretmen paneli (Panom, Sınıflar, İstatistikler) · `19` olaylar, adres çubuğu, başlangıç.
- `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` — siteyi uygulama olarak yükleme (bilgisayar, iPhone, Android).
  `sw.js` hiçbir dosyayı önbelleğe almaz (güncellemeler hemen gelir); sadece internet yokken sayfa açılışında "bağlantı yok" ekranı gösterir.
  "Uygulamayı indir" düğmesi ve penceresi: `js/app/15` (`instOpen`, `instHTML`).
- `img/kelime/NNNN.webp` — müfredat kelime resimleri (256×256). NNNN = "Almanca 1000 kelime müfredatı" tablosunun Kelime bankası sayfasındaki No.
  `img/kelime/index.json`: resmi olan numaralar. Bazı soyut kelimelerin resmi bilerek yok (tabloda "Resim notu" sütununda nedeni yazılı).
- `img/kelime/NNNN-in.webp` — mesleklerde kadın biçiminin resmi (ör. 0046 der Lehrer · 0046-in die Lehrerin).
- `img/bg/<APxx>/` — hikâye arka planları (tablodaki "Arka planlar" sayfası, AP01–AP13 + AP07-ayna). `tools/bg/gen.py` üretir ve
  `js/app/09`daki `BGL` listesini günceller. Katmanlar: L (sol kenar), R (sağ kenar), C (orta), F (duvar/gök + zemin, yatay tekrar);
  her biri gündüz / `-abend` / `-nacht`. Kullanım: `story(…,{bg:'AP01'})`, tek kare için `[cast, satırlar, {bg:'AP05-nacht'}]`.
  Sahne efekti: cast öğesinin 3. elemanı `'glow'` → başın arkasında ışık (Sterni gece).
- `img/sahne/*.svg` — ünite çizimleri (`tools/sahne/gen.py`): Sterni'nin pili (pil-super … pil-schlecht, pil-skala),
  günün saatleri (zeit-morgen/tag/abend/nacht, zeit-streifen), Max'in makinesi (sortiermaschine, kiste-der/die/das), sternland-ruecken.
  Hikâye karesinde eşya: cast'te karakterden sonra `['p:pil-schlecht']` → pil o karakterin başının yanında çıkar;
  `['p:k0057']` → kelime resmi (img/kelime/0057.webp) kart gibi. Boyanmış karakter: cast'in 3. elemanı `'gruen'` / `'rot'`.
  Ders kartlarında `svg:ph_pil-…` / `svg:ph_zeit-…`, kelime resmi için `KC('0047')` / soruda `SV(KP('0047'),…)` (`js/app/11`, N1 içinde).
  Harf kartları: `teach(…,{abc:1})` küçük ızgara.
- `audio/` — hazır sesler; `audio/index.json`: sadeleştirilmiş metin (küçük harf, noktalama/emoji yok) → dosya. `w5/w6/w7` kelimeler,
  `s5` sahne kartları (karakter sesleri, `s5/index.json`), `d5` ders sorularındaki cümleler (ElevenLabs, Carla Blum sesi). Dosya yoksa tarayıcı sesi okur;
  ev ödevleri (`games/odev.js`) de aynı dosyaları kullanır.
- `games/` — ev ödevi ve Lesezeit uygulamaları (ayrı HTML, iframe içinde açılır; bkz. `ODEV-UYGULAMASI.md`).

## Yükleyici nasıl çalışır
`index.html` bütün dosyaları `cache:'no-cache'` ile ister (değişmeyen dosya 304 ile hızlı gelir; eski/yeni dosyalar karışmaz).
`js/app/` parçaları listedeki sırayla **birleştirilip tek script olarak** çalıştırılır — eskiden tek dosyadaki gibi:
her fonksiyon her parçadan görünür. Yani parçalar arası bağımlılık sorun değildir; sadece dosyanın en üst düzeyinde
hemen çalışan kod (ör. `QUIZZES.push(...)`, `const X=f()`) kullandığı şeylerden **sonra** gelmelidir.

## Kurallar
- Bir özelliği değiştirirken ilgili `js/app/` parçasını düzenle. Yeni parça eklersen `index.html` içindeki `APP` listesine ekle.
- Göndermeden önce: `node tools/kontrol.js` (sözdizimi + eksik dosya kontrolü, ek paket gerekmez).
- Değişiklikler doğrudan `main`'e gönderilir (canlı site). GitHub Pages `main`'den yayınlar; Firebase Hosting iş akışı
  `FIREBASE_SERVICE_ACCOUNT` secret'ı eklenene kadar yayını atlar.
- Öğrenci soyadları uygulamada ve raporlarda asla görünmez. Öğretmen oturumu okul tahtasında kalıcı saklanmaz.

## Oyun kayıtları (logs · mlogs · blogs)
- Yazarken doğrudan `FBX.put` değil `logPut(tür, anahtar, metin)` kullan: düğümü yazar, sonra `lat/<tür>/<anahtar>` altına
  sunucu saatiyle damga koyar.
- Okurken `fetchAllRows / fetchAllMRows / fetchAllBRows` → `logSync(tür)`: anahtar listesi (shallow) + damgalar çekilir,
  sadece yeni/değişmiş düğümler indirilir. Önbellek sekme hafızasında; öğretmen "Bu cihazda açık kalsın" dediyse
  IndexedDB'de (`hq-logc`) de saklanır. Çıkışta ve "tüm kayıtları sil"de temizlenir.

## Oyun kurtarma (yarım kalan oyun)
- Canlı oyun sırasında her adım değişince durum tahtanın tarayıcısına yazılır (`localStorage 'hq.live'`, `gsTick` → render içinde).
  Öğretmen ana sayfasında "Yarım kalan oyun" kartı (`gsOfferHTML`) çıkar; devam edilince aynı oyun kodu yeniden açılır (`gsResume`/`gsHost`),
  tahtada bekleme ekranı (`H.phase='resume'`) kimin geri geldiğini gösterir, "Kaldığımız yerden devam" ile `nextQ()` sürer.
- Telefonlar gelen kutuları (`dn/<sid>`) silinince (oda yeniden açıldı/kapandı) hemen yeniden bağlanır (`js/fb.js`).
- Kayıt oyun bitince, lobiye dönünce, yeni oyun başlayınca, "Sil"de, çıkışta ya da 3 saat sonra silinir.

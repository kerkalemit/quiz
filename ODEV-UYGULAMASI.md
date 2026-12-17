# Ev ödevi uygulaması nasıl eklenir

Ev ödevleri, `games/` klasöründeki ayrı HTML uygulamalarıdır. Öğretmen girişi yapılmamış her cihazda site
doğrudan öğrenci girişini açar (quiz klasörleri sadece öğretmen girişi yapılmış cihazda görünür). Öğrenci
sınıf, numara ve şifresiyle girer; ev ödevlerini ve derslerdeki kendi quiz sonuçlarını görür; ödev uygulaması bir iframe içinde açılır. Giriş ve kayıt `index.html` yapar,
uygulamanın şifre ya da Firebase ile işi yoktur.

## 1) Listeye ekle
`index.html` içindeki `LINKS` dizisine bir satır ekle (`folder` mutlaka `'odev'`, `id` sadece `a-z 0-9 -`):

```js
{id:'odev-5-u1-d2',folder:'odev',e:'🍎',n:'Essen, Tiere, Dinge',d:'5. sınıf · 1. Ünite · Ders 2',url:'games/odev-5-u1-d2.html'}
```
Ödevi bir konuya bağlamak için o konunun `QUIZZES` kaydına `hw:'odev-5-u1-d2'` ekle. Konunun açılış (lobi) ekranında
**📚 Ev ödevi** düğmesi çıkar: öğretmen sınıfları ve son günü seçip ödevi verir (`hw/h/asg/<ödev>/<sınıf> = {due, at}`).
Öğrenci sadece kendi sınıfına verilmiş ödevleri görür. Son günden sonra yapılanlar raporda "Geç yaptı" görünür.

## 2) Uygulama bitince sonucu bildir
Ödev uygulamasında, çocuk bitirdiğinde:

```js
parent.postMessage({hq:'hw-done', score:8, total:10, wrong:['die Jacke','der Hut']}, location.origin);
```
- `score`: doğru sayısı, `total`: soru sayısı, `wrong`: (isteğe bağlı) yanlış yapılanlar.
- Çocuk aynı ödevi tekrar yaparsa deneme sayısı artar, en iyi puan korunur.

Örnek: `games/odev-deneme.html`.

## 3) Öğretmen paneli
Panelde **4 · Ev ödevi** bölümünden: öğrenci listesi ya da şifre değişince **Öğrenci girişini ve raporları güncelle**
(öğrenci raporları her canlı oyunun sonunda kendiliğinden de güncellenir),
sonra ödevi seçip **Sonuçları göster** (yapan/yapmayan) ya da **Excel** (tam tablo).

## 4) Sınıf sınıf takip (öğretmen cihazı)
Ana sayfadaki **📚 Ev ödevi** klasörü öğretmen girişiyle açılınca sınıf düğmeleri çıkar (yanında güncel ödev sayısı).
Sınıfa basınca o sınıfa verilen ödevler listelenir: süresi devam edenler üstte (açık), süresi bitenler altta (kapalı, dokununca açılır).
Her ödevde ilerleme çubuğu, **✅ Yaptı** (en iyi puan, ⏰ Geç, deneme sayısı) ve **❌ Yapmadı** listeleri vardır.
**🔄 Yenile** verileri yeniden çeker, **👀 Öğrenci gibi dene** öğrencinin gördüğü ekranı açar.

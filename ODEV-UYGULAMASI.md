# Ev ödevi uygulaması nasıl eklenir

Ev ödevleri, `games/` klasöründeki ayrı HTML uygulamalarıdır. Öğretmen girişi yapılmamış her cihazda site
doğrudan öğrenci girişini açar (quiz klasörleri sadece öğretmen girişi yapılmış cihazda görünür). Öğrenci
sınıf, numara ve şifresiyle girer; ev ödevlerini ve derslerdeki kendi quiz sonuçlarını görür; ödev uygulaması bir iframe içinde açılır. Giriş ve kayıt `index.html` yapar,
uygulamanın şifre ya da Firebase ile işi yoktur.

## 1) Listeye ekle
`index.html` içindeki `LINKS` dizisine bir satır ekle (`folder` mutlaka `'odev'`, `id` sadece `a-z 0-9 -`):

```js
{id:'zeit-odev-1',folder:'odev',e:'📝',n:'Zeit ödevi 1',d:'Saat ve günler',url:'games/zeit-odev-1.html',due:'2026-12-23'}
```
`due` (son gün) isteğe bağlıdır. Süre geçtikten sonra yapılanlar raporda "Geç yaptı" görünür.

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

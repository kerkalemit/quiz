// ===== Herr Hercan: uygulama olarak yüklenebilmek için küçük service worker =====
// Hiçbir dosyayı önbelleğe ALMAZ: site (uygulama da) her açılışta sunucudan en yeni hâliyle gelir.
// Tek işi: sayfa açılırken internet yoksa tarayıcının hata sayfası yerine "bağlantı yok" ekranı göstermek.
const OFFLINE=`<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Deutsch mit Herr Hercan</title>
<style>html,body{margin:0;height:100%;background:#141a42;color:#fff;font:600 1.05rem system-ui,"Segoe UI",Roboto,Arial,sans-serif}
body{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;text-align:center;padding:1.5rem;box-sizing:border-box}
.e{font-size:3rem}small{opacity:.7;font-weight:400}button{font:inherit;padding:.75rem 1.5rem;border:0;border-radius:.8rem;background:#52ed9a;color:#14284c;font-weight:800;cursor:pointer}</style></head>
<body><div class="e">📡</div><div>İnternet bağlantısı yok<br><small>Keine Internetverbindung</small></div><button onclick="location.reload()">Tekrar dene · Nochmal</button></body></html>`;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  if(self.registration.navigationPreload)await self.registration.navigationPreload.enable();
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.mode!=='navigate')return;          // resimler, kodlar, Firebase: tarayıcı normal şekilde yükler
  e.respondWith((async()=>{
    try{const p=await e.preloadResponse;if(p)return p;return await fetch(e.request)}
    catch(x){return new Response(OFFLINE,{headers:{'Content-Type':'text/html; charset=utf-8'}})}
  })());
});

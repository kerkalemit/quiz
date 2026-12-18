// ===== Kütüphane: klasörler ve quizler =====
// Yeni bir quiz eklemek için QUIZZES dizisine bir kayıt eklenir:
//   {id:'ben-ve-ailem', folder:'5'|'6'|'7', e:'👨‍👩‍👧', n:'Ben ve ailem', d:'kısa açıklama',
//    topics:[kelime üniteleri]|null,   // eski kelime motoruyla oynanacaksa
//    build:n=>[soru,…]}                // kendi sorularını üretecekse (verilirse motor yerine bu kullanılır)
// Mini oyunlar klasörü kendiliğinden MG_GAMES listesinden dolar (k_mg.js).
const FOLDERS=[
  {id:'5',n:'5. sınıf',num:'5'},
  {id:'6',n:'6. sınıf',num:'6'},
  {id:'7',n:'7. sınıf',num:'7'},
  {id:'mini',n:'Mini oyunlar',e:'🎮'},
  {id:'odev',n:'Ev ödevi',e:'📚'},
  {id:'lesen',n:'Lesezeit',e:'📖'}
];
const fIcon=f=>f.num?`<span class="fo-e fo-num">${f.num}</span>`:`<span class="fo-e">${f.e}</span>`;
const QUIZZES=[];
// Alt klasörler: parent = üst klasörün id'si. İçindeki oyunlar LINKS'ten gelir (ayrı bir HTML sayfası, uygulama içinde açılır).
const SUBFOLDERS=[{id:'6-mini',parent:'6',n:'Mini games',e:'🎮'}];
const LINKS=[
  {id:'odev-5-n1-k1',folder:'odev',e:'👋',n:'Hallo! Ich heiße …',d:'5. sınıf · Ünite 1 (yeni) · Konu 1 · 4 etap · 18 soru',url:'games/odev-5-n1-k1.html'},
  {id:'odev-5-u1-d2',folder:'odev',e:'🍎',n:'Essen, Tiere, Dinge',d:'5. sınıf · 1. Ünite · Ders 2 · 20 soru',url:'games/odev-5-u1-d2.html'},
  {id:'odev-6-u3-d1',folder:'odev',e:'🌦️',n:'Jahreszeiten & Wetter',d:'6. sınıf · 3. Ünite · Ders 1 · 6 etap · 36 soru',url:'games/odev-6-u3-d1.html'},
  {id:'odev-6-u3-d2',folder:'odev',e:'🧥',n:'Kleidung & Farben',d:'6. sınıf · 3. Ünite · Ders 2 · 6 etap · 37 soru',url:'games/odev-6-u3-d2.html'},
  {id:'odev-deneme',folder:'odev',e:'🧪',n:'Ödev denemesi (test)',d:'3 soruluk deneme · sistemi denemek için',url:'games/odev-deneme.html'},
  {id:'lesen-bello',folder:'lesen',lv:'start',q:8,img:'img/lesen/bello.svg',e:'🐶',n:'Bello und die Wurst',d:'⭐ Start · 8 Fragen',url:'games/lesen-bello.html'},
  {id:'lesen-anna',folder:'lesen',lv:'start',q:8,img:'img/lesen/anna.svg',e:'🎂',n:'Annas Geburtstag',d:'⭐ Start · 8 Fragen',url:'games/lesen-anna.html'},
  {id:'lesen-monster',folder:'lesen',lv:'start',q:8,img:'img/lesen/monster.svg',e:'👻',n:'Ein Monster im Schrank?',d:'⭐ Start · 8 Fragen',url:'games/lesen-monster.html'},
  {id:'lesen-markus',folder:'lesen',lv:'a1',q:12,img:'img/lesen/markus.svg',e:'👨‍🍳',n:'Markus und seine Gäste',d:'⭐⭐ A1 · 12 Fragen',url:'games/lesen-markus.html'},
  {id:'lesen-lena',folder:'lesen',lv:'a1',q:12,img:'img/lesen/lena.svg',e:'🌷',n:'Lenas Samstag auf dem Markt',d:'⭐⭐ A1 · 12 Fragen',url:'games/lesen-lena.html'},
  {id:'zeit-wetter-kleidung',folder:'6-mini',e:'🕒',n:'Zeit, Wetter & Kleidung',d:'Sınıf meydan okuması · saat, günler, aylar, mevsimler, hava durumu, kıyafet · 40 soru',url:'games/zeit-wetter-kleidung.html'}
];
const LIB={open:null,qd:null,ms:null};
const folderOf=id=>FOLDERS.find(f=>f.id===id)||SUBFOLDERS.find(f=>f.id===id);
const folderItems=id=>id==='mini'?MG_GAMES.slice():QUIZZES.filter(q=>q.folder===id).sort((a,b)=>(a.u||99)-(b.u||99)||(a.o||0)-(b.o||0));
const subsOf=id=>SUBFOLDERS.filter(f=>f.parent===id);
const linksOf=id=>LINKS.filter(l=>l.folder===id);

function libHTML(){
  return `<div class="fo-grid">${FOLDERS.map(f=>{
    const n=folderItems(f.id).length,sn=subsOf(f.id).length;
    const k=f.id==='odev'?(linksOf('odev').length?linksOf('odev').length+' ödev':''):f.id==='lesen'?(linksOf('lesen').length?linksOf('lesen').length+' metin':''):f.id==='mini'?(n?n+' oyun':''):[sn?sn+' klasör':'',n?n+' quiz':''].filter(Boolean).join(' · ');
    return `<button class="fo-card" data-a="lopen" data-f="${f.id}">${fIcon(f)}<span class="fo-n">${esc(f.n)}</span><span class="fo-k">${k||'Henüz boş'}</span></button>`;
  }).join('')}</div>`;
}
function folderHTML(id){
  const f=folderOf(id);if(!f){LIB.open=null;return homeHTML()}
  if(id==='odev')return hwHTML();
  if(id==='olustur')return ozListHTML();
  const its=folderItems(id);
  const subs=subsOf(id).map(x=>`<button class="fo-item" data-a="lopen" data-f="${esc(x.id)}"><span class="fo-e">${x.e}</span><span class="fo-n">${esc(x.n)}</span><span class="fo-k">${linksOf(x.id).length} oyun</span></button>`).join('');
  const lks=linksOf(id).map(x=>`<button class="fo-item" data-a="lgame" data-u="${esc(x.url)}" data-n="${esc(x.n)}"><span class="fo-e">${x.e}</span><span class="fo-n">${esc(x.n)}</span><span class="fo-k">${esc(x.d||'')}</span></button>`).join('');
  const cards=subs+lks+its.map(x=>id==='mini'
    ?`<button class="fo-item" data-a="msolo0" data-g="${esc(x.id)}"><span class="fo-e">${x.e}</span><span class="fo-n">${esc(x.n)}</span><span class="fo-k">${esc(x.t||x.d||'')}</span></button>`
    :`<button class="fo-item" data-a="lquiz" data-q="${esc(x.id)}">${x.ul?`<span class="fo-u">${esc(x.ul)}</span>`:''}<span class="fo-e">${x.e}</span><span class="fo-n">${esc(x.n)}</span><span class="fo-k">${esc(x.d||'')}</span></button>`).join('');
  return `<div class="fo-page"><div class="fo-head"><button class="btn ghost" data-a="lback">← Geri</button><div class="fo-title">${fIcon(f)} ${esc(f.n)}</div><span class="fo-sp"></span></div>
  ${(its.length||subs||lks)?`<div class="fo-items">${cards}</div>`:`<div class="fo-empty"><div class="fo-ei">📂</div><div class="fo-et">Bu klasör şimdilik boş</div><div class="fo-es">Yeni bir quiz eklenince burada görünecek.</div></div>`}</div>`;
}
function libStart(id){
  const q=QUIZZES.find(x=>x.id===id);if(!q)return;
  LIB.pv=null;H.solo=null;H.quiz=q;TOPIC=q.topics&&q.topics.length?new Set(q.topics):null;TOPICN=q.e+' '+q.n;MODE='host';hostStart();
}

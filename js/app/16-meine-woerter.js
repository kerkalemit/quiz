// ===== MW:BEGIN Meine Wörter (derste yanlış yapılan kelimelerin tekrarı) + Serie (günlük alev) =====
// Kayıt, mevcut Firebase kurallarına uyan iki yolda durur (sadece o öğrencinin kendi token yolu):
//   hw/res/woerter/<sınıf>/<no>/<token>: n=tur sayısı, best=toplam öğrenilen, last=son turdaki doğru, total=kart sayısı,
//       wrong=JSON {d:[[anahtar,seviye,tekrar günü,(Lesezeit: Almanca,Türkçe)]], L:[[öğrenilenin kısa kodu,gün]], lc:toplam öğrenilen}
//   hw/res/serie/<sınıf>/<no>/<token>: n=şu anki seri (gün), best=en uzun seri, last=son aktif gün (2026-01-01'den beri), total=toplam aktif gün
// Kart anahtarları: i:<kelime bankasındaki kelime>, q:<ders sorusunun kısa kodu> (soru aynen tekrar sorulur), l:<Lesezeit'ta ⭐ ile kaydedilen>
// Seviye 0→1→2→3: her doğru cevapta kart 1, 3, 7 gün sonraya kayar; seviye 3'teyken bir doğru daha → öğrenildi (✅, sayaç artar).
// Müfredattaki aralıklı tekrar (3 hafta, 2 ay) için öğrenilen kart desteden hemen çıkmaz: seviye 4'te 21, seviye 5'te 60 gün sonra
// birer tazeleme sorusu gelir; ikisi de bilinince desteden çıkar. Yanlış → seviye 0, ertesi gün (tazelemedeyse öğrenilen sayısı bir azalır).
// MW_MAX (60) yalnız öğrenilmekte olan kartları sayar; kayıt büyürse önce tazeleme kartları düşer.
// Alev: o gün bir Meine Wörter turu, bir ödev ya da bir okuma metni bitince yanar; üst üste günlerde seri büyür ve rengi değişir.
const MW={d:[],L:[],lc:0,n:0,last:0,first:0,loaded:false,err:false,stale:false};
const SER={n:0,best:0,last:-9,total:0,first:0,loaded:false,err:false};
const MW_MAX=60,MW_INT=[0,1,3,7,21,60],MW_LEARN=4;
const mwAct=()=>MW.d.reduce((n,c)=>n+(c[1]<MW_LEARN?1:0),0);   // öğrenilmekte olan (tazeleme olmayan) kart sayısı
const dayIdx=t=>{const d=t?new Date(t):new Date();return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,0,1))/864e5)};
const mwHash=s=>{let h=5381;for(const ch of String(s))h=(Math.imul(h,33)^ch.codePointAt(0))>>>0;return h.toString(36)};
const mwShort=s=>{s=String(s||'');const x=s.replace(/\s*\(.*$/,'').trim();return x||s};
const mwNorm=s=>String(s||'').toLowerCase().replace(/^(der|die|das|ein|eine) /,'').replace(/[^\p{L}\p{N} ]/gu,'').trim();
const mwHasL=s=>/\p{L}/u.test(String(s||''));
const mwPl=(n,a,b)=>n+' '+uiText(a==='Wort'?'kelime':a==='Tag'?'gün':a,n===1?a:b);
const mwDeH=s=>esc(s).replace(/^(der|die|das) /,(x,a)=>`<span class="mwo-a ${a}">${a}</span> `);
let MWI=null,MWQ=null;
const mwIIdx=()=>{if(!MWI){MWI=new Map();ITEMS.forEach(it=>MWI.set('i:'+clean(it.de),it))}return MWI};
// ders sorularının dizini: sadece kelime/artikel becerisindeki seçmeli sorular (derste kaydedilen soru metniyle eşleşir)
function mwQIdx(){
  if(MWQ)return MWQ;MWQ=new Map();
  QUIZZES.forEach(z=>{if(typeof z.build!=='function')return;let st=[];try{st=z.build(0)||[]}catch(e){return}
    st.forEach(s=>{if(!s||s.t!=='cloze'||!Array.isArray(s.opts)||s.opts.length<2||!s.c||s.key==null)return;
      let sk='';try{sk=skillOf(s)}catch(e){}if(sk!=='kelime'&&sk!=='artikel')return;
      const k='q:'+mwHash(hwCut(s.key,60));if(!MWQ.has(k))MWQ.set(k,s)})});
  return MWQ;
}
function mwCard(c){
  const k=c[0],p=k.slice(0,2);
  if(p==='i:'){const it=mwIIdx().get(k);if(!it)return null;const de=clean(it.de);
    return{k,kind:'i',de,tr:it.tsx,em:it.em||'',art:it.noun&&it.art!=='pl'?it.art:'',noun:it.noun||'',st:it.noun?'art':'low',ex:Array.isArray(it.ex)&&mwNorm(it.ex[0])!==mwNorm(de)?it.ex:null,hint:mwShort(it.tsx)+(it.em?' '+it.em:'')}}
  if(p==='q:'){const s=mwQIdx().get(k);if(!s)return null;const pr=PR(s.c.pr),a=String(s.ans),w0=String(pr.w||pr.t2||'');
    const de=mwHasL(a)?(rpWord(a)||a):(rpWord(w0)||w0||'?');
    let hint=mwHasL(a)?w0.replace(/_{3,}/g,'…'):a;if(mwNorm(hint)===mwNorm(de))hint='';
    return{k,kind:'q',s,de,hint:hwCut(hint,32)}}
  if(p==='l:'&&c[3]){const de=String(c[3]),m=de.match(/^(der|die|das) (.+)$/);
    return{k,kind:'l',de,tr:String(c[4]||''),em:'',art:m?m[1]:'',noun:m?m[2]:'',st:m?'art':(/^\p{Lu}/u.test(de)?'cap':'low'),ex:null,hint:mwShort(c[4]||'')}}
  return null;
}
// derste yanlış yapılanları desteye ekler (öğrenilmiş bir kelime, öğrenildikten sonraki bir derste yine yanlış yapılırsa geri gelir)
function mwMerge(){
  if(!Array.isArray(HW.rep))return 0;
  const have=new Map(MW.d.map(c=>[c[0],c])),t=dayIdx(),I=mwIIdx();let Q=null,add=0,act=mwAct();
  for(const g of HW.rep){const gd=dayIdx(+g.t||Date.now());
    for(const w of (Array.isArray(g.w)?g.w:[])){
      if(act>=MW_MAX)return add;
      const q=String(w&&w[0]||'');if(!q)continue;
      let k='';
      if(q.includes(' = ')&&I.has('i:'+q.split(' = ')[0]))k='i:'+q.split(' = ')[0];
      else{if(w[3]&&w[3]!=='kelime'&&w[3]!=='artikel')continue;Q=Q||mwQIdx();k='q:'+mwHash(q);if(!Q.has(k))continue}
      const ex=have.get(k);
      if(ex){   // tazeleme bekleyen (öğrenilmiş) kart, öğrenildikten sonraki bir derste yine yanlış yapıldıysa baştan öğrenilir
        if(ex[1]>=MW_LEARN&&gd>ex[2]-MW_INT[ex[1]]){MW.lc=Math.max(0,MW.lc-1);ex[1]=0;ex[2]=t;act++;add++}
        continue}
      const h=mwHash(k),li=MW.L.findIndex(x=>x[0]===h);
      if(li>=0){if(gd<=(+MW.L[li][1]||0))continue;MW.L.splice(li,1)}
      const nc=[k,0,t];MW.d.push(nc);have.set(k,nc);act++;add++;
    }}
  return add;
}
const mwJSON=()=>JSON.stringify({v:1,d:MW.d,L:MW.L,lc:MW.lc});
function mwTrim(){
  while(MW.L.length>150)MW.L.shift();
  let s=mwJSON();
  while(s.length>3800&&(MW.L.length||MW.d.length)){
    if(MW.L.length>20)MW.L.shift();
    else{const j=mwDropIdx();if(j>=0)MW.d.splice(j,1);else if(MW.d.length)MW.d.pop();else MW.L.shift()}
    s=mwJSON()}
  return s;
}
// yer kalmazsa ilk düşecek kart: tazelemedeki kartlardan seviyesi en yüksek, sırası en uzak olan (öğrenilmekte olan kartlar korunur)
function mwDropIdx(){
  let j=-1;
  MW.d.forEach((c,i)=>{if(c[1]<MW_LEARN)return;const b=MW.d[j];if(j<0||c[1]>b[1]||(c[1]===b[1]&&c[2]>b[2]))j=i});
  return j;
}
let MW_SAVE=Promise.resolve(),MW_T=0;
function mwSave(){
  const run=async()=>{
    if(!HW.tok||!MW.loaded||MW.err||MW.stale)throw new Error('yüklenmedi');
    const now=Date.now(),s=mwTrim();
    const rec={n:Math.min(999,Math.max(1,MW.n)),best:Math.min(10000,MW.lc),last:Math.min(10000,Math.max(0,MW.last|0)),total:Math.min(10000,Math.max(1,MW.d.length)),ts:now,first:MW.first||now,wrong:s};
    const r=await FBX.put(hwPath('woerter'),rec);if(!r.ok)throw new Error('http '+r.status);
    MW.first=rec.first;mwCachePut(rec);return true;
  };
  const p=MW_SAVE.then(run,run);MW_SAVE=p.catch(()=>{});return p;
}
const mwSaveSoon=()=>{clearTimeout(MW_T);MW_T=setTimeout(()=>mwSave().catch(()=>{}),1200)};
// son bilinen durum cihazda saklanır: sayfa açılınca kartlar hemen görünür (MW.stale), taze veri gelince yerini alır
const mwCK=()=>'hq.mw.'+HW.cls+'.'+HW.no+'.'+String(HW.tok).slice(0,10);
function mwCachePut(a,b){try{if(!HW.tok)return;const c=JSON.parse(localStorage.getItem(mwCK())||'{}')||{};if(a!==undefined)c.a=a;if(b!==undefined)c.b=b;localStorage.setItem(mwCK(),JSON.stringify(c))}catch(e){}}
function mwCacheShow(){if(MW.loaded||!HW.tok)return;try{const c=JSON.parse(localStorage.getItem(mwCK())||'null');if(c&&typeof c==='object'){mwApply(c.a,c.b);MW.stale=true;MW.loaded=SER.loaded=true}}catch(e){}}
function mwApply(a,b){
  Object.assign(MW,{d:[],L:[],lc:0,n:0,last:0,first:0,err:false});
  if(a&&typeof a==='object'){MW.n=+a.n||0;MW.last=+a.last||0;MW.first=+a.first||0;
    try{const j=JSON.parse(typeof a.wrong==='string'?a.wrong:'{}')||{};
      if(Array.isArray(j.d))MW.d=j.d.filter(c=>Array.isArray(c)&&typeof c[0]==='string').map(c=>[c[0],Math.min(MW_INT.length-1,Math.max(0,c[1]|0)),c[2]|0].concat(c[0].slice(0,2)==='l:'?[String(c[3]||''),String(c[4]||'')]:[]));
      if(Array.isArray(j.L))MW.L=j.L.filter(x=>Array.isArray(x)&&typeof x[0]==='string');
      MW.lc=Math.max(+j.lc||0,MW.L.length)}catch(e){}}
  Object.assign(SER,{n:0,best:0,last:-9,total:0,first:0,err:false});
  if(b&&typeof b==='object'){SER.n=+b.n||0;SER.best=+b.best||0;SER.last=Number.isFinite(+b.last)?+b.last:-9;SER.total=+b.total||0;SER.first=+b.first||0}
}
let MW_LP=null,MW_LT=0;
function mwLoad(){
  if(MW_LP)return MW_LP;
  if(MW.loaded&&!MW.stale&&!MW.err&&Date.now()-MW_LT<15000)return Promise.resolve();
  const p=MW_LP=mwLoad0();p.then(()=>{MW_LP=null;MW_LT=Date.now()},()=>{MW_LP=null});return p;
}
async function mwLoad0(){
  const tok=HW.tok;if(!tok)return;
  mwCacheShow();
  let a=null,b=null;
  try{[a,b]=await Promise.all([FBX.get(hwPath('woerter')),FBX.get(hwPath('serie'))])}
  catch(e){if(HW.tok!==tok)return;if(!MW.loaded){MW.err=SER.err=true;MW.loaded=SER.loaded=true}if(hwVisible())render();return}
  if(HW.tok!==tok)return;
  mwApply(a,b);MW.stale=false;MW.loaded=SER.loaded=true;mwCachePut(a,b);
  if(mwMerge())mwSave().catch(()=>{});
  if(hwVisible())render();
  // seri: öğrencinin siteye girdiği her gün ilerler (günün ilk girişinde kısa bir kutlama)
  serHit().then(x=>{if(x&&HW.tok===tok&&hwVisible())setTimeout(()=>serCel(x),500)}).catch(()=>{});
}
function mwReset(){
  MW.stale=false;
  Object.assign(MW,{d:[],L:[],lc:0,n:0,last:0,first:0,loaded:false,err:false});
  Object.assign(SER,{n:0,best:0,last:-9,total:0,first:0,loaded:false,err:false});
  MWO=null;['mwOv','serc'].forEach(id=>{const o=document.getElementById(id);if(o)o.remove()});
}
// Lesezeit'tan gelen "⭐ Merken": kelime temel hâliyle (ör. der Apfel / aufstehen) desteye girer
function mwAddL(m){
  if(!HW.tok)return uiText('Önce giriş yap.','Melde dich zuerst an.');
  if(!MW.loaded||MW.err||MW.stale)return uiText('Bir saniye, tekrar dene.','Versuche es gleich noch einmal.');
  const de=String(m.de||'').replace(/\s+/g,' ').trim().slice(0,40);let tr=String(m.tr||'').replace(/\s+/g,' ').trim();if(tr.length>40)tr=mwShort(tr);tr=tr.slice(0,40);
  if(!de||!tr)return uiText('Kaydedilemedi.','Speichern fehlgeschlagen.');
  const k='l:'+de.toLowerCase();
  if(MW.d.some(c=>c[0]===k))return true;
  if(mwAct()>=MW_MAX)return uiText('Listen dolu. Önce biraz tekrar et!','Deine Liste ist voll. Übe zuerst ein paar Wörter!');
  const h=mwHash(k),li=MW.L.findIndex(x=>x[0]===h);if(li>=0)MW.L.splice(li,1);
  MW.d.push([k,0,dayIdx(),de,tr]);mwSaveSoon();return true;
}
// ---- Serie: büyüyen simge, 10 aşama (img/seri/<tema>-01…10.webp) ----
// Öğrenci profilinden 3 temadan birini seçer (ağaç · şimşek · mikrofon); seçim 'seri-tema' kaydında saklanır.
// Her aşama: tr/de adı · h: resmin göreli yüksekliği (merdivende büyüme görünsün) · a/b: parıltı renkleri
const SER_D=[1,3,7,15,30,60,100,180,270,365];
const SER_TH={
  agac:{tr:'Ağaç',de:'Baum',e:'🌳',s:['Tohumdan altın ağaca','Vom Samen zum goldenen Baum'],
    first:['Tohumun ekildi! 🌱 Yarın da gir, büyümeye başlasın.','Dein Samen ist gepflanzt! 🌱 Komm morgen wieder, damit er wächst.'],
    go:['Harika! Ağacın büyümeye devam ediyor.','Super! Dein Baum wächst weiter.'],
    lv:[['Tohum','Der Samen',.68,'#b45309','#fde68a'],['İlk Filiz','Der Keimling',.65,'#15803d','#bbf7d0'],['Küçük Bitki','Die Pflanze',.71,'#15803d','#d9f99d'],
      ['Yapraklanma','Die Blätter',.75,'#166534','#86efac'],['Genç Fidan','Der Setzling',.77,'#166534','#4ade80'],['Tomurcuk','Die Knospe',.87,'#be185d','#f9a8d4'],
      ['Çiçek Açma','Die Blüte',.9,'#db2777','#fbcfe8'],['Meyve Verme','Die Früchte',.93,'#b91c1c','#fca5a5'],['Büyük Ağaç','Der Baum',1,'#15803d','#fde68a'],
      ['Altın Şampiyon Ağaç','Der goldene Baum',1,'#ca8a04','#fef08a']]},
  simsek:{tr:'Şimşek',de:'Blitz',e:'⚡',s:['Kıvılcımdan altın şimşeğe','Vom Funken zum goldenen Blitz'],
    first:['İlk kıvılcımın çaktı! ⚡ Yarın da gir, gücü artsın.','Dein erster Funke! ⚡ Komm morgen wieder, damit er stärker wird.'],
    go:['Harika! Şimşeğin güçleniyor.','Super! Dein Blitz wird stärker.'],
    lv:[['Kıvılcım','Der Funke',.71,'#ca8a04','#fde047'],['Elektrik','Der Strom',.71,'#ca8a04','#fef08a'],['Şimşek','Der Blitz',.74,'#0284c7','#fde047'],
      ['Kristal Şimşek','Der Kristallblitz',.77,'#0369a1','#7dd3fc'],['Sihirli Şimşek','Der Zauberblitz',.79,'#7e22ce','#e9d5ff'],['Buz Şimşeği','Der Eisblitz',.96,'#1d4ed8','#93c5fd'],
      ['Doğa Şimşeği','Der Naturblitz',.98,'#4d7c0f','#d9f99d'],['Ateş Şimşeği','Der Feuerblitz',.99,'#c2410c','#fdba74'],['Fırtına','Der Sturm',.98,'#1e40af','#bfdbfe'],
      ['Altın Şampiyon Şimşek','Der goldene Blitz',1,'#ca8a04','#fef08a']]},
  mikrofon:{tr:'Mikrofon',de:'Mikrofon',e:'🎤',s:['İlk sözden konuşma şampiyonluğuna','Vom ersten Wort zum Sprech-Champion'],
    first:['Mikrofonun hazır! 🎤 Yarın da gir, sesin güçlensin.','Dein Mikrofon ist bereit! 🎤 Komm morgen wieder, damit deine Stimme stärker wird.'],
    go:['Harika! Sesin güçleniyor.','Super! Deine Stimme wird stärker.'],
    lv:[['Mikrofon','Das Mikrofon',.89,'#db2777','#fbcfe8'],['İlk Kayıt','Die Aufnahme',.86,'#7e22ce','#e9d5ff'],['Konuşmaya Başla','Das Sprechen',.86,'#a21caf','#f5d0fe'],
      ['Sesini Geliştir','Die Stimme',.83,'#4f46e5','#c7d2fe'],['Akıcı Konuş','Das flüssige Sprechen',.9,'#db2777','#fbcfe8'],['Kendini İfade Et','Der Ausdruck',1,'#db2777','#f9a8d4'],
      ['Özgüvenle Konuş','Das Selbstvertrauen',1,'#ca8a04','#fde68a'],['Sunum Yap','Die Präsentation',.98,'#be185d','#fbcfe8'],['Tartış ve Paylaş','Die Diskussion',.98,'#7c3aed','#ddd6fe'],
      ['Konuşma Şampiyonu','Der Sprech-Champion',1,'#ca8a04','#fef08a']]}
};
const SER_THK=Object.keys(SER_TH);
const serBuild=k=>SER_TH[k].lv.map((x,i)=>({d:SER_D[i],tr:x[0],de:x[1],h:x[2],a:x[3],b:x[4]}));
let SER_T='agac',SER_LV=serBuild('agac');
const serTx=k=>{const t=SER_TH[SER_T][k];return uiText(t[0],t[1])};
function serThApply(k){SER_T=SER_TH[k]?k:'agac';SER_LV=serBuild(SER_T)}
const serLv=n=>{let i=-1;SER_LV.forEach((l,j)=>{if(n>=l.d)i=j});return i};
const serName=i=>{const L=SER_LV[Math.max(0,i)];return uiText(L.tr,L.de)};
function serNow(){const t=dayIdx(),lit=SER.last===t,alive=lit||SER.last===t-1,cur=alive?SER.n:0;return{t,lit,cur,lv:serLv(cur)}}
let SER_BUSY=null;
const serSrc=(i,k)=>'img/seri/'+(k||SER_T)+'-'+String(Math.max(0,Math.min(SER_D.length-1,i))+1).padStart(2,'0')+'.webp';
// lv: aşama (-1 = seri yok → soluk tohum) · on: bugün tamamlandı (renkli) · c: ek sınıf
function serTree(lv,on,c,k){return `<img class="tr th-${k||SER_T}${lv<0?' none':on?'':' dim'}${c?' '+c:''}" src="${serSrc(lv,k)}" alt="" draggable="false" decoding="async">`}
// yazı içinde küçük ağaç (eski 🔥 yerine)
const serMini=n=>`<img class="ser-mi${n?'':' none'}" src="${serSrc(serLv(n))}" alt="${uiText('Seri','Serie')}" draggable="false">`;
// bir etkinlik bitince çağrılır; o gün ilk kez ise seriyi bir artırır
function serHit(){
  if(SER_BUSY)return SER_BUSY;
  SER_BUSY=(async()=>{
    if(!HW.tok||!SER.loaded||SER.err||MW.stale)return null;
    const t=dayIdx();if(SER.last===t)return null;
    const prev=serNow().cur,n=SER.last===t-1?SER.n+1:1,now=Date.now();
    const rec={n:Math.min(999,n),best:Math.min(10000,Math.max(SER.best,n)),last:Math.max(0,t),total:Math.min(10000,(SER.total||0)+1),ts:now,first:SER.first||now};
    const r=await FBX.put(hwPath('serie'),rec);if(!r.ok)throw new Error('http '+r.status);
    Object.assign(SER,rec);mwCachePut(undefined,rec);
    return{n:rec.n,lv:serLv(rec.n),up:serLv(rec.n)>serLv(prev)};
  })();
  const p=SER_BUSY;p.then(()=>{SER_BUSY=null},()=>{SER_BUSY=null});return p;
}
function serCel(x){
  if(!x)return;const L=SER_LV[Math.max(0,x.lv)],up=x.up&&x.n>1&&x.lv>0;
  let o=document.getElementById('serc');if(o)o.remove();
  o=document.createElement('div');o.id='serc';o.className='serc';
  // yeni aşama: eski bitki küçülüp kaybolur, yenisi ışık huzmeleri arasında büyüyerek çıkar
  o.innerHTML=`<div class="serc-b${up?' up':''}"><div class="ser-f on grow" style="--fa:${L.a};--fb:${L.b}">${up?'<i class="rays"></i>'+serTree(x.lv-1,true,'old'):''}${serTree(x.lv,true,'new')}<i class="sp"></i><i class="sp"></i><i class="sp"></i><i class="sp"></i><i class="sp"></i></div><div class="serc-t">${mwPl(x.n,'Tag','Tage')} ${uiText(' üst üste!',' in Folge!')}</div><div class="serc-s">${x.n===1?serTx('first'):up?`${uiText('Yeni aşama','Neue Stufe')}: <b>${serName(x.lv)}</b>! 🎉`:serTx('go')}</div>${x.lv<SER_LV.length-1?`<div class="serc-n">${uiText('Sonraki aşama','Nächste Stufe')}: ${serTree(x.lv+1,false,'nx')} <b>${serName(x.lv+1)}</b> · ${uiText(SER_LV[x.lv+1].d+'. gün','Tag '+SER_LV[x.lv+1].d)}</div>`:''}<button class="mwo-nx" data-a="sercx">${uiText('Devam et ▶','Weiter ▶')}</button></div>`;
  o.addEventListener('click',e=>{if(e.target===o)o.remove()});
  document.body.appendChild(o);if(up)confetti(30);
  if(hwVisible())render();
}
function serHTML(){
  if(!SER.loaded)return `<div class="sx ser"><div class="ser-f">${serTree(-1,false)}</div><div class="ser-i"><div class="ser-n">…</div></div></div>`;
  const s=serNow(),L=SER_LV[Math.max(0,s.lv)],nx=SER_LV[s.lv+1];
  const st=SER.err?'⚠️':s.lit?uiText('✅ Bugün tamamlandı','✅ Heute geschafft'):s.cur?uiText('⏳ Bugün henüz tamamlanmadı','⏳ Heute noch nicht'):uiText('🌱 Bugün başla!','🌱 Heute starten!');
  return `<div class="sx ser${s.lit?' lit':''}" style="--fa:${L.a};--fb:${L.b}"><div class="ser-f${s.lit?' on':' off'}">${serTree(s.cur?s.lv:-1,s.lit)}${s.lit?'<i class="sp"></i><i class="sp"></i><i class="sp"></i>':''}</div>
  <div class="ser-i"><div class="ser-n"><b>${s.cur}</b><small>${uiText('gün',s.cur===1?'Tag':'Tage')}<br>${uiText('üst üste','in Folge')}</small></div><div class="ser-s">${st}</div>
  <div class="ser-st">${s.cur?`<b>${serName(s.lv)}</b>`:''}${nx?`<span>${s.cur?' · ':''}${uiText('Sonraki aşama','Nächste Stufe')}: ${uiText(nx.d+'. gün','Tag '+nx.d)}</span>`:''}</div>
  <div class="ser-lad">${SER_LV.map((l,i)=>`<i class="${i<=s.lv?'':'off'}${i===s.lv&&s.cur?' cur':''}" style="--h:${l.h}" title="${uiText(l.d+'. gün','Tag '+l.d)}: ${uiText(l.tr,l.de)}"><img src="${serSrc(i)}" alt="" loading="lazy" draggable="false"></i>`).join('')}</div></div></div>`;
}
// ---- seri simgesi seçimi (Profil) ----
async function serThLoad(){
  const tok=HW.tok;if(!tok)return;
  try{const r=await FBX.get(hwPath('seri-tema'));const k=r&&typeof r==='object'?r.wrong:'';if(HW.tok===tok&&SER_TH[k])serThApply(k)}catch(e){}
}
async function serThSet(k){
  if(!SER_TH[k]||k===SER_T||!HW.tok)return;
  const prev=SER_T;serThApply(k);render();
  try{const now=Date.now(),r=await FBX.put(hwPath('seri-tema'),{n:1,best:0,last:0,total:1,ts:now,first:now,wrong:k});if(!r.ok)throw new Error('http '+r.status);
    toast(SER_TH[k].e+' '+uiText('Seri simgen: ','Dein Serien-Symbol: ')+uiText(SER_TH[k].tr,SER_TH[k].de))}
  catch(e){serThApply(prev);render();toast(uiText('Kaydedilemedi, internetini kontrol et','Speichern fehlgeschlagen. Prüfe deine Verbindung.'))}
}
function serThHTML(){
  const s=SER.loaded?serNow():{cur:0,lv:-1,lit:false},lv=Math.max(0,s.lv);
  return `<div class="sx sth"><div class="sx-h">🎨 ${uiText('Seri simgem','Mein Serien-Symbol')}</div>
  <div class="sth-o" role="radiogroup" aria-label="${uiText('Seri simgem','Mein Serien-Symbol')}">${SER_THK.map(k=>{const T=SER_TH[k],on=k===SER_T,L=T.lv[lv];return `<button type="button" class="sth-b${on?' on':''}" role="radio" aria-checked="${on}" data-a="serth" data-k="${k}" style="--fa:${L[3]};--fb:${L[4]}"><span class="ser-f${on?' on':''}">${serTree(s.cur?lv:0,true,'',k)}</span><b>${T.e} ${uiText(T.tr,T.de)}</b><small>${uiText(T.s[0],T.s[1])}</small>${on?`<i>✓ ${uiText('Seçili','Ausgewählt')}</i>`:''}</button>`}).join('')}</div>
  <div class="sth-l">${SER_D.map((d,i)=>`<span class="${i<=s.lv?'':'off'}${i===s.lv&&s.cur?' cur':''}" title="${uiText(d+'. gün','Tag '+d)}: ${uiText(SER_LV[i].tr,SER_LV[i].de)}"><img src="${serSrc(i)}" alt="" loading="lazy" draggable="false"><small>${d}</small></span>`).join('')}</div>
  <div class="abz-k">${uiText('Her gün çalıştıkça seçtiğin simge büyür: 1, 3, 7, 15, 30, 60, 100, 180, 270 ve 365. günde yeni aşamaya geçer. Simgeni istediğin zaman değiştirebilirsin; serin kaybolmaz.','Dein Symbol wächst mit jedem Lerntag und erreicht an Tag 1, 3, 7, 15, 30, 60, 100, 180, 270 und 365 eine neue Stufe. Du kannst es jederzeit wechseln, deine Serie bleibt erhalten.')}</div></div>`;
}
function mwHTML(){
  const h=`<div class="sx-h">⭐ ${uiText('Kelimelerim','Meine Wörter')}</div>`;
  if(!MW.loaded)return `<div class="sx">${h}<div class="mw-e">${uiText('Yükleniyor…','Wird geladen …')}</div></div>`;
  if(MW.err)return `<div class="sx">${h}<div class="mw-e">${uiText('Bağlanılamadı. İnternetini kontrol edip sayfayı yenile.','Keine Verbindung. Prüfe dein Internet und lade die Seite neu.')}</div></div>`;
  const cards=MW.d.map(c=>[c,mwCard(c)]).filter(x=>x[1]),t=dayIdx(),due=cards.filter(x=>x[0][2]<=t).length,fr=cards.filter(x=>x[0][1]>=MW_LEARN).length;
  if(!cards.length)return `<div class="sx">${h}<div class="mw-e">${MW.lc?`✅ ${mwPl(MW.lc,'Wort','Wörter')}${uiText(' öğrenildi',' gelernt')}! ${uiText('Şu an tekrar edilecek kelime yok.','Zurzeit gibt es keine Wörter zum Wiederholen.')} `:uiText('<b>Henüz kelime yok.</b> ','<b>Noch keine Wörter.</b> ')}${uiText('Quizlerde yanlış yaptığın ve okuma sırasında ⭐ Kaydet ile seçtiğin kelimeler burada birikir.','Hier findest du Wörter aus Quizfehlern und Wörter, die du beim Lesen mit ⭐ Merken gespeichert hast.')}</div></div>`;
  return `<div class="sx">${h}<div class="mw-st"><span>📚 ${mwPl(cards.length-fr,'Wort','Wörter')}</span>${fr?`<span>🔁 ${fr} ${uiText('tazeleme','zum Auffrischen')}</span>`:''}${due?`<span class="due">⏰ ${due}${uiText(' bugün',' heute')}</span>`:''}${MW.lc?`<span class="ok">✅ ${MW.lc}${uiText(' öğrenildi',' gelernt')}</span>`:''}</div>
  ${due?`<button class="btn go mw-go" data-a="mwgo">${uiText('Çalış ▶','Üben ▶')}</button>`:`<div class="mw-e">✅ ${uiText('Bugünlük bitti! Yarın yeni tekrarlar var.','Für heute fertig! Morgen gibt es neue Wiederholungen.')}</div><button class="btn ghost mw-go" data-a="mwextra">${uiText('Yine de çalış','Trotzdem üben')}</button>`}
  <details class="mw-ls"><summary>${uiText('Kelime listesi','Wortliste')}</summary><div class="mw-e">${uiText('Her kelimeyi farklı günlerde 4 kez doğru bilince ✅ öğrenilmiş olur.','Ein Wort gilt als gelernt, wenn du es an vier verschiedenen Tagen richtig beantwortest.')} ${uiText('3 hafta ve 2 ay sonra birer kez daha sorulur (🔁). İkisini de bilirsen listeden çıkar.','Nach 3 Wochen und nach 2 Monaten wiederholst du es noch einmal (🔁). Sind beide Antworten richtig, verschwindet es aus der Liste.')}</div><div class="mw-li">${cards.map(([c,C])=>`<div><b>${mwDeH(C.de)}</b><span>${esc(C.hint)}</span>${c[1]>=MW_LEARN?`<em title="${uiText('Öğrenildi · Tazeleme','Gelernt · Auffrischen')} ${c[1]-MW_LEARN+1}/2">✅🔁</em>`:`<em title="${c[1]}/4">${'●'.repeat(c[1])}${'○'.repeat(4-c[1])}</em>`}</div>`).join('')}</div></details></div>`;
}
// ---- tekrar turu ----
let MWO=null;
const mwTag=k=>uiText(MW_TAG[k],({q:'🔁 Eine Frage aus dem Unterricht',de:'Wie heißt das auf Türkisch?',tr:'Wie heißt das auf Deutsch?',hear:'🔊 Hör zu. Was hörst du?',art:'der, die oder das?'})[k]);
const MW_TAG={q:'🔁 Derste yanlış yaptığın soru',de:'Türkçesi hangisi?',tr:'Almancası hangisi?',hear:'🔊 Dinle: Hangisini duydun?',art:'der, die ya da das?'};
function mwSay(t){if(!t)return;const k=ST.set.voice;ST.set.voice=true;try{say(t)}finally{ST.set.voice=k}}
const mwDePool=st=>ITEMS.filter(it=>st==='low'?!it.noun:(!!it.noun&&it.art!=='pl')).map(it=>st==='art'?clean(it.de):st==='cap'?it.noun:sd(it));
const mwTrPool=isN=>ITEMS.filter(it=>!!it.noun===isN).map(it=>mwShort(it.tsx));
function mwOpts(ans,pool){
  const A=mwNorm(ans),out=[ans],seen=new Set([A]);
  for(const x of shuffle(pool)){const k=mwNorm(x);if(!k||seen.has(k))continue;if(k.length>2&&A.length>2&&(k.includes(A)||A.includes(k)))continue;seen.add(k);out.push(x);if(out.length>=4)break}
  return shuffle(out);
}
function mwMode(c,C){
  if(C.kind==='q')return 'q';
  const lv=c[1],hear=voiceAvail();
  if(lv>=MW_LEARN)return lv>MW_LEARN&&hear?'hear':'tr';   // tazeleme: Türkçeden Almancaya, son tazelemede dinleyerek
  if(lv===0)return 'de';
  if(lv===2){if(C.art&&(!hear||parseInt(mwHash(C.k),36)%2===0))return 'art';return hear?'hear':'de'}
  return 'tr';
}
function mwMake(c,C){
  const m=mwMode(c,C);
  if(m==='q'){const s=C.s,a=String(s.ans);return{m,pr:PR(s.c.pr),sub:s.c.sub||'',opts:shuffle(s.opts.map(String)),ans:a,say:s.c.say||(mwHasL(a)?rpWord(a):'')}}
  if(m==='art')return{m,opts:['der','die','das'],ans:C.art,say:C.de};
  if(m==='de'){const a=mwShort(C.tr);return{m,opts:mwOpts(a,mwTrPool(C.st!=='low')),ans:a,say:C.de}}
  return{m,opts:mwOpts(C.de,mwDePool(C.st)),ans:C.de,say:C.de};
}
function mwPromptH(Q,C){
  switch(Q.m){
    case'q':{const p=Q.pr;let h='';
      if(p.svg)h+=`<div class="mwo-pic">${picSVG(p.svg)}</div>`;
      else if(p.big)h+=`<div class="mwo-em">${esc(p.w)}</div>`;
      else if(p.w)h+=`<div class="mwo-w${String(p.w).length>22?' sm':''}">${esc(p.w).replace(/_{3,}/g,'<span class="mwo-bl"></span>')}</div>`;
      if(p.t2)h+=`<div class="mwo-sub">${esc(p.t2)}</div>`;if(Q.sub)h+=`<div class="mwo-sub">${esc(Q.sub)}</div>`;return h}
    case'de':return `<div class="mwo-w${C.de.length>22?' sm':''}">${mwDeH(C.de)}</div><button class="mwo-say" data-a="mwsay">${uiText('🔊 Dinle','🔊 Hör zu')}</button>`;
    case'tr':return `${C.em?`<div class="mwo-em">${esc(C.em)}</div>`:''}<div class="mwo-w${C.tr.length>22?' sm':''}">${esc(C.tr)}</div>`;
    case'hear':return `<button class="mwo-hear" data-a="mwsay" aria-label="${uiText('Tekrar dinle','Noch einmal hören')}">🔊</button><div class="mwo-sub">${uiText('Dokun, tekrar dinle','Tippe zum erneuten Anhören')}</div>`;
    case'art':return `${C.em?`<div class="mwo-em">${esc(C.em)}</div>`:''}<div class="mwo-w">___ ${esc(C.noun)}</div><div class="mwo-sub">${esc(mwShort(C.tr))}</div>`;
  }
  return '';
}
const mwOptH=(x,m)=>m==='de'||m==='art'?esc(x):(mwHasL(x)||/\p{N}/u.test(x))?mwDeH(x):`<span class="eo">${esc(x)}</span>`;
function mwStart(extra){
  if(MW.stale){toast(uiText('Bir saniye…','Einen Moment …'));return}
  if(!MW.loaded||MW.err)return;
  const t=dayIdx();
  let pool=MW.d.map(c=>({c,C:mwCard(c),re:false})).filter(x=>x.C);
  if(!extra)pool=pool.filter(x=>x.c[2]<=t);
  if(!pool.length){toast(uiText('Tekrar edilecek kelime yok','Keine Wörter zum Wiederholen'));return}
  pool=shuffle(pool);if(!extra)pool.sort((a,b)=>a.c[1]-b.c[1]||a.c[2]-b.c[2]);
  pool=pool.slice(0,10);
  MWO={q:pool,i:-1,ok:0,g:0,n0:pool.length,extra:!!extra,end:false,pick:null,cur:null,learned:0,ser:null,saving:false,msg:''};
  mwNextQ();
}
function mwGrade(c,ok){
  const t=dayIdx();
  if(!ok){if(c[1]>=MW_LEARN)MW.lc=Math.max(0,MW.lc-1);c[1]=0;c[2]=t+1;return}   // yanlış: başa döner (tazelemedeki kart öğrenilenlerden düşer)
  if(c[2]>t)return;                                                               // vakti gelmemiş kart (Trotzdem üben): doğru cevap seviyeyi değiştirmez
  if(c[1]>=MW_INT.length-1){const j=MW.d.indexOf(c);if(j>=0)MW.d.splice(j,1);MW.L.push([mwHash(c[0]),t]);return}   // son tazeleme de bilindi: desteden çıkar
  c[1]++;c[2]=t+MW_INT[c[1]];
  if(c[1]===MW_LEARN){MW.lc++;if(MWO)MWO.learned++}                               // 4. doğru: öğrenildi ✅ (tazelemeler 21 ve 60 gün sonra)
}
function mwNextQ(){
  const R=MWO;if(!R||R.end)return;
  R.i++;R.pick=null;
  if(R.i>=R.q.length){mwEnd();return}
  R.cur=mwMake(R.q[R.i].c,R.q[R.i].C);R.cur.fr=R.q[R.i].c[1]>=MW_LEARN;mwDraw();
  if(R.cur.m==='hear')mwSay(R.cur.say);
}
function mwPick(i){
  const R=MWO;if(!R||R.end||R.pick!=null||!R.cur)return;
  const it=R.q[R.i],Q=R.cur;if(!(i>=0&&i<Q.opts.length))return;
  const ok=Q.opts[i]===Q.ans;R.pick=i;
  if(!it.re){mwGrade(it.c,ok);R.g++;if(ok)R.ok++;else R.q.push({c:it.c,C:it.C,re:true})}
  if(Q.say)mwSay(Q.say);
  mwDraw();
}
async function mwEnd(){
  const R=MWO;if(!R)return;R.end=true;R.saving=true;mwDraw();
  MW.n++;MW.last=R.ok;
  try{await mwSave();try{R.ser=await serHit()}catch(e){}}catch(e){R.msg=uiText('Kaydedilemedi. İnternetini kontrol et.','Speichern fehlgeschlagen. Prüfe deine Verbindung.')}
  R.saving=false;if(MWO===R){mwDraw();if(R.ser&&R.ser.up&&R.ser.n>1)confetti(30)}
}
function mwClose(){
  const R=MWO;MWO=null;const o=document.getElementById('mwOv');if(o)o.remove();
  try{speechSynthesis.cancel()}catch(e){}
  if(R&&!R.end&&R.g>0)mwSave().catch(()=>{});
  if(hwVisible())render();
}
function mwEndH(){
  const R=MWO,pc=R.n0?R.ok/R.n0:0,t=dayIdx(),due=MW.d.filter(c=>c[2]<=t&&mwCard(c)).length,s=serNow(),L=SER_LV[Math.max(0,s.lv)];
  let ser='';
  if(R.saving)ser=uiText('<div class="mwo-sub">Kaydediliyor…</div>','<div class="mwo-sub">Wird gespeichert …</div>');
  else if(R.msg)ser=`<div class="mwo-fb bad"><span>${esc(R.msg)}</span></div>`;
  else if(s.lit)ser=`<div class="mwo-ser" style="--fa:${L.a};--fb:${L.b}"><div class="ser-f on">${serTree(s.lv,true)}</div><div><b>${mwPl(s.cur,'Tag','Tage')} ${uiText(' üst üste!',' in Folge!')}</b>${R.ser?(s.cur===1?`<div>${serTx('first')}</div>`:R.ser.up?`<div>${uiText('Yeni aşama','Neue Stufe')}: <b>${serName(s.lv)}</b>! 🎉</div>`:`<div>${serTx('go')}</div>`):uiText('<div>Bugün tamamlandı ✅</div>','<div>Heute schon geschafft ✅</div>')}</div></div>`;
  return `<div class="mwo-end"><div class="mwo-big">${pc>=.8?'🎉':pc>=.5?'👍':'💪'}</div><div class="mwo-w">${R.ok} / ${R.n0}${uiText(' doğru',' richtig')}</div>
  ${R.learned?`<div class="mwo-tag ok">✅ ${mwPl(R.learned,'Wort','Wörter')}${uiText(' öğrenildi',' gelernt')}!</div>`:''}${ser}
  <div class="mwo-btns">${!R.saving&&MW.d.length?`<button class="mwo-nx" data-a="${due?'mwgo':'mwextra'}">🔁 ${due?uiText('Çalışmaya devam et (','Weiter üben (')+due+')':uiText('Bir tur daha','Noch eine Runde')}</button>`:''}<button class="mwo-x" data-a="mwx">${uiText('Bitir ✓','Fertig ✓')}</button></div></div>`;
}
function mwDraw(){
  const R=MWO;if(!R)return;
  let o=document.getElementById('mwOv');
  if(!o){o=document.createElement('div');o.id='mwOv';o.className='mwo';document.body.appendChild(o)}
  const tot=R.q.length,pos=R.end?tot:Math.max(0,R.i)+(R.pick!=null?1:0);
  const top=`<div class="mwo-t"><button class="mwo-x" data-a="mwx" aria-label="Kapat">✕</button><div class="mwo-bar"><i style="width:${tot?Math.round(pos/tot*100):0}%"></i></div><span class="mwo-p">⭐ ${R.ok}</span></div>`;
  if(R.end){o.innerHTML=top+`<div class="mwo-b">${mwEndH()}</div>`;return}
  const it=R.q[R.i],C=it.C,Q=R.cur,ans=R.pick!=null;
  const opts=Q.opts.map((x,i)=>{let cl=Q.m==='art'?x:'';if(ans)cl+=x===Q.ans?' ok':i===R.pick?' bad':' dim';return `<button data-a="mwpick" data-i="${i}" class="${cl.trim()}"${ans?' disabled':''}>${mwOptH(x,Q.m)}</button>`}).join('');
  let fb='';
  if(ans){
    const ok=Q.opts[R.pick]===Q.ans,f1=C.kind==='q'?String(C.s.c.f1||''):'';
    const info=C.kind==='q'?(!ok?`${uiText('Doğrusu: ','Richtige Antwort: ')}<b>${mwOptH(Q.ans,'q')}</b>`:'')+(f1&&f1!==Q.ans?`<div>${esc(f1)}</div>`:''):`<b>${mwDeH(C.de)}</b> = ${esc(C.tr)} ${esc(C.em||'')}${C.ex?`<div class="mwo-ex">${esc(C.ex[0])}<br><i>${esc(C.ex[1])}</i></div>`:''}`;
    fb=`<div class="mwo-fb ${ok?'ok':'bad'}"><span><b>${ok?uiText('✅ Doğru!','✅ Richtig!'):uiText('❌ Yanlış.','❌ Leider falsch.')}</b>${info?`<div class="mwo-inf">${info}</div>`:''}</span><button class="mwo-nx" data-a="mwnext">${uiText('Devam et ▶','Weiter ▶')}</button></div>`;
  }
  o.innerHTML=top+`<div class="mwo-b"><div class="mwo-tag">${it.re?uiText('🔁 Tekrar · ','🔁 Noch einmal ·'):Q.fr?uiText('✨ Tazeleme · ','✨ Auffrischen · '):''}${mwTag(Q.m)}</div><div class="mwo-c">${mwPromptH(Q,C)}</div><div class="mwo-o${Q.m==='art'?' art':''}">${opts}</div>${fb}</div>`;
  if(ans){const b=o.querySelector('.mwo-fb');if(b&&b.scrollIntoView)b.scrollIntoView({block:'nearest'})}
}
document.addEventListener('keydown',e=>{
  if(!MWO||/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||''))return;
  if(e.key==='Escape'){e.preventDefault();mwClose();return}
  if(MWO.end)return;
  if(MWO.pick==null&&/^[1-4]$/.test(e.key)){e.preventDefault();mwPick(+e.key-1)}
  else if(MWO.pick!=null&&e.key==='Enter'){e.preventDefault();mwNextQ()}
});
// Lesezeit penceresiyle haberleşme: kayıtlı kelimeleri sorar, "⭐ Merken" ile kelime ekler
window.addEventListener('message',e=>{
  try{
    if(e.origin!==location.origin)return;
    const m=e.data;if(!m||typeof m!=='object'||(m.hq!=='mw-keys?'&&m.hq!=='mw-add'))return;
    const f=document.querySelector('#gmOv iframe');if(!f||e.source!==f.contentWindow)return;
    if(m.hq==='mw-keys?'){e.source.postMessage({hq:'mw-keys',on:!!HW.tok&&MW.loaded&&!MW.err,keys:MW.d.filter(c=>c[0].slice(0,2)==='l:').map(c=>c[0].slice(2))},location.origin);return}
    const r=mwAddL(m);
    e.source.postMessage({hq:'mw-ok',k:String(m.k||''),ok:r===true,m:r===true?'':r},location.origin);
  }catch(x){}
});
if(HW.tok)mwCacheShow();
// ===== MW:END =====

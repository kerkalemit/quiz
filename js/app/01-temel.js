// ---------- araçlar ----------
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rnd=n=>Math.floor(Math.random()*n);
const pickOne=a=>a[rnd(a.length)];
const clean=s=>s.replace(/ \(Pl\.\)$/,'');
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const wordRe=k=>new RegExp('(?<![\\wäöüÄÖÜß])'+reEsc(k)+'(?![\\wäöüÄÖÜß])');
const fold=s=>s.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim();
const stripEnd=s=>s.replace(/[.!?]+$/,'');

// ---------- emoji desteği (eski bilgisayarlarda kutu çıkmasın) ----------
const EMO=new Map();
let _cx=null,_tofu=null,_blank=null;
function _sig(s){_cx.clearRect(0,0,48,48);_cx.font='36px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';_cx.textBaseline='top';_cx.fillText(s,2,2);const d=_cx.getImageData(0,0,48,48).data;let h=0;for(let i=0;i<d.length;i+=4){h=(h*31+d[i]+d[i+1]*3+d[i+2]*7+d[i+3])>>>0}return h}
function emojiOK(e){
  if(!e)return false;if(EMO.has(e))return EMO.get(e);
  let ok=true;
  try{
    if(!_cx){const c=document.createElement('canvas');c.width=c.height=48;_cx=c.getContext('2d',{willReadFrequently:true});_tofu=_sig('\u{10FFFF}');_blank=_sig('')}
    const h=_sig(e);ok=h!==_tofu&&h!==_blank;
  }catch(x){ok=true}
  EMO.set(e,ok);return ok;
}
const emo=e=>emojiOK(e)?e:'';

// ---------- öğeler ----------
const ITEMS=RAW.map((r,i)=>{
  const it=Object.assign({},r);it.id=i;
  const m=it.de.match(/^(der|die|das) (.+)$/);
  it.art=m?((it.pl||/\(Pl\.\)$/.test(it.de))?'pl':m[1]):null;
  it.noun=m?m[2].replace(/ \(Pl\.\)$/,''):null;
  it.th=parseInt(it.u);
  it.ds=it.ds||(it.noun?null:it.de);
  it.tsx=it.ts||it.tr;
  return it;
});
const isNoun=it=>!!it.noun;
const sd=it=>clean(it.noun?it.de:it.ds);
const TC={};ITEMS.forEach(it=>{TC[it.tsx]=(TC[it.tsx]||0)+1});
function diffOf(it){
  const toks=clean(it.de).split(' ').length;let d;
  if(it.noun)d=1+(it.art==='pl'?.4:0)+(it.noun.length>=9?.5:0);
  else if(toks<=2&&!/[…–\/]/.test(it.de))d=2;
  else if(toks<=5)d=3;
  else d=4;
  return d+(it.th-1)/13+(it.x?.3:0);
}
ITEMS.forEach(it=>{it.df=diffOf(it)});
const STOP=new Set(['ve','bir','de','da','mi','mı','mu','mü','ne','nedir','o','için']);
const tkn=s=>new Set((s.toLowerCase().replace(/\([^)]*\)/g,'').match(/[a-zçğıöşü]+/g)||[]).filter(w=>!STOP.has(w)&&w.length>=3));
// iki maddenin Türkçesi birbirinin içindeyse (ör. "adım" / "benim adım") aynı soruda birlikte kullanılmaz
function clash(a,b){
  const x=tkn(a.tsx),y=tkn(b.tsx);if(!x.size||!y.size)return false;
  const inter=[...x].filter(w=>y.has(w)).length;
  return inter===Math.min(x.size,y.size)||inter>=2;
}
// artikel renkli gösterim
function deHtml(it,txt){
  txt=txt==null?clean(it.de):txt;
  if(!it.noun)return esc(txt);
  const m=txt.match(/^(der|die|das) (.+)$/);if(!m)return esc(txt);
  return `<span class="a ${it.art==='pl'?'pl':m[1]}">${m[1]}</span>\u00a0${esc(m[2])}`;
}

// ---------- kayıt (localStorage) ----------
const KEY='deutschreise6.sinifoyunu.v1';
const CLASSES=['5A','5B','5C','5D','5E','6A','6B','6C','6D','6E','7A','7B','7C','7D','7E'];
let ST,storeOK=true;
function loadST(){
  let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){storeOK=false}
  ST=Object.assign({rec:{},set:{}},o||{});
  ST.set=Object.assign({sfx:1,voice:1,star:2},ST.set);
  CLASSES.forEach(c=>{ST.rec[c]=Object.assign({best:0,games:0,total:0,last:''},ST.rec[c]||{})});
}
function saveST(){try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){storeOK=false}}

// ---------- ses efektleri ----------
let AC=null;
function beep(seq){
  if(!ST.set.sfx)return;
  try{
    AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
    let t=AC.currentTime;
    for(const [f,d,type,v] of seq){
      const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.value=f;
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v||.16,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);
      o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.03);t+=d*.85;
    }
  }catch(e){}
}
const SND={coin:[[988,.06,'square',.06],[1319,.16,'square',.06]],swap:[[420,.06,'sine',.12],[620,.06,'sine',.12],[840,.09,'sine',.12]],punch:[[170,.07,'square',.24],[95,.18,'sawtooth',.24]],ok:[[660,.1],[880,.18]],bad:[[220,.18,'sawtooth',.1],[165,.3,'sawtooth',.1]],lose:[[330,.14,'square',.08],[247,.14,'square',.08],[165,.34,'square',.08]],lvl:[[523,.1],[659,.1],[784,.1],[1047,.28]],win:[[523,.12],[659,.12],[784,.12],[1047,.12],[784,.1],[1047,.4]],tap:[[520,.035,'sine',.08]]};

// ---------- Almanca ses ----------
let deVoices=[];
function loadVoices(){try{deVoices=(speechSynthesis.getVoices()||[]).filter(v=>/^de/i.test(v.lang))}catch(e){deVoices=[]}}
try{if('speechSynthesis' in window){loadVoices();speechSynthesis.onvoiceschanged=loadVoices}}catch(e){}
const voiceAvail=()=>deVoices.length>0;
const voiceOK=()=>!!ST.set.voice&&voiceAvail();
function sayList(a){
  if(!voiceOK()||!a||!a.length)return;
  spkStop();
  try{
    speechSynthesis.cancel();
    const v=deVoices.find(v=>v.lang==='de-DE'&&v.localService)||deVoices.find(v=>v.lang==='de-DE')||deVoices[0];
    setTimeout(()=>{a.forEach(x=>{try{const u=new SpeechSynthesisUtterance(String(x[0]).replace(/…/g,''));u.lang='de-DE';u.rate=.85;u.pitch=x[1]||1;if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}})},60);
  }catch(e){}
}
// Hazır ses dosyaları (audio/index.json: sadeleştirilmiş metin → dosya). Dosya yoksa tarayıcı sesi okur.
let AUD={},audEl=null;
const audKey=t=>String(t||'').replace(/\u00AD/g,'').toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]+/gu,' ').replace(/\s+/g,' ').trim();   // noktalama ve emoji sayılmaz
try{fetch('audio/index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(j=>{AUD=j&&typeof j==='object'?j:{}}).catch(()=>{})}catch(e){}
function playFile(text){
  const f=AUD[audKey(text)];
  if(!f||!ST.set.voice)return false;
  try{
    spkStop();
    const a=new Audio('audio/'+f);audEl=a;
    a.onerror=()=>{if(audEl===a){audEl=null;sayTTS(text)}};
    const p=a.play();if(p&&p.catch)p.catch(()=>{});
    return true;
  }catch(e){return false}
}
function say(text,pitch){
  text=String(text||'').replace(/\u00AD/g,'');
  if(pitch){if(playFile(text))return;return sayList([[text,pitch]])}
  if(!text)return;
  if(playFile(text))return;
  sayTTS(text);
}
function sayTTS(text){
  if(!voiceOK()||!text)return;
  try{
    spkStop();
    const u=new SpeechSynthesisUtterance(text.replace(/…/g,'').replace(/\s*\/\s*/g,', '));
    u.lang='de-DE';u.rate=.85;
    const v=deVoices.find(v=>v.lang==='de-DE'&&v.localService)||deVoices.find(v=>v.lang==='de-DE')||deVoices[0];
    if(v)u.voice=v;
    setTimeout(()=>{try{speechSynthesis.speak(u)}catch(e){}},60);
  }catch(e){}
}
// ---- karakter sesleri: audio/s5/index.json (satır → {f: dosya, k: konuşan, t: cümle}) ----
// Aynı cümleyi birden çok karakter söyleyebilir ("Hallo!"): hikâyede konuşanın KENDİ sesi çalar (AUDK["mia|hallo"]).
let AUDK={},AUDL={};
const audKeyX=t=>audKey(String(t||'').replace(/\*/g,'').replace(/[^\p{L}\p{N}\s.,!?:\-]/gu,' '));
try{fetch('audio/s5/index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(j=>{Object.values(j||{}).forEach(x=>{if(!x||!x.f||!x.k)return;const n=x.k.toLowerCase(),k=audKeyX(x.t);if(!AUDK[n+'|'+k]){AUDK[n+'|'+k]=x.f;(AUDL[n]=AUDL[n]||[]).push(x)}})}).catch(()=>{})}catch(e){}
const spkName=who=>String((typeof STN!=='undefined'&&STN[who])||(CHARS[who]&&CHARS[who].n)||who||'').toLowerCase();
const audFile=(t,who)=>(who&&AUDK[spkName(who)+'|'+audKeyX(t)])||AUD[audKey(t)]||null;
// Sıralı okuma (hikâye kareleri): [{t: cümle, p: tarayıcı sesi perdesi, who: karakter, on(), off()}]
// Önce konuşanın ses dosyası, yoksa genel dosya, o da yoksa tarayıcı sesi. Konuşurken on() → karakter "konuşur", bitince off().
let SQ=0,SPKN=null;
function spkStop(){SQ++;try{speechSynthesis.cancel()}catch(e){}if(audEl){audEl.onerror=null;audEl.onended=null;audEl.pause();audEl=null}spkClear()}
function spkClear(){const n=SPKN;SPKN=null;if(n&&n.off)try{n.off()}catch(e){}document.querySelectorAll('.chr-say').forEach(e=>e.classList.remove('chr-say'));document.querySelectorAll('.stl.spk').forEach(e=>e.classList.remove('spk'))}
function sayQ(a){
  if(!ST.set.voice||!a||!a.length)return;
  spkStop();const my=SQ;let i=0;
  const next=()=>{
    if(my!==SQ)return;const x=a[i++];if(!x){spkClear();return}
    let fin=false;const done=()=>{if(fin)return;fin=true;clearTimeout(safe);if(my!==SQ)return;spkClear();setTimeout(next,280)};
    const safe=setTimeout(done,2500+String(x.t).length*140);   // tarayıcı "bitti" demezse takılmasın
    SPKN=x;if(x.on)try{x.on()}catch(e){}
    const f=audFile(x.t,x.who);
    if(f){const el=new Audio('audio/'+f);audEl=el;el.onended=done;el.onerror=()=>{if(audEl===el){audEl=null;ttsOne(x,done)}};const p=el.play();if(p&&p.catch)p.catch(()=>{if(audEl===el)done()})}
    else ttsOne(x,done);
  };
  next();
}
function ttsOne(x,done){
  if(!voiceOK()){setTimeout(done,500+String(x.t).length*60);return}
  try{
    const u=new SpeechSynthesisUtterance(String(x.t).replace(/…/g,''));u.lang='de-DE';u.rate=.85;u.pitch=x.p||1;
    const v=deVoices.find(v=>v.lang==='de-DE'&&v.localService)||deVoices.find(v=>v.lang==='de-DE')||deVoices[0];if(v)u.voice=v;
    u.onend=done;u.onerror=done;speechSynthesis.speak(u);
  }catch(e){done()}
}

// ---------- seviyeler (kolaydan zora, 8 x 5 = 40 soru) ----------
const LEVELS=[
 {n:'Isınma',e:'🌱',tip:'Kelime ve artikel',lo:1.4,hi:3.0,s:['mean','art','pic','mean','art']},
 {n:'Kelime avı',e:'🔤',tip:'Almancasını bul, dinle, tamamla',lo:1.6,hi:3.4,s:['rev','cloze','listen','art','rev']},
 {n:'Bulmaca',e:'🧩',tip:'Eşleştir, doğru mu yanlış mı, farklıyı bul',lo:1.8,hi:3.7,s:['match','tf','cloze','odd','rev']},
 {n:'Hızlanıyoruz',e:'🚀',tip:'Cümle diz, harfleri sırala',lo:1.9,hi:4.0,s:['order','scramble','listen','cloze','tf']},
 {n:'Zorlaşıyor',e:'🔥',tip:'Yaz, eşleştir, sırala',lo:2.1,hi:4.4,s:['match','type','order','odd','rev']},
 {n:'Uzman',e:'⚡',tip:'Boşluğu yaz, dinle, sırala',lo:2.3,hi:4.8,s:['typec','listen','order','tf','match']},
 {n:'Usta',e:'💎',tip:'Hepsi bir arada',lo:2.6,hi:5.2,s:['type','order','scramble','cloze','typec']},
 {n:'Final',e:'👑',tip:'Son 5 soru!',lo:2.9,hi:5.6,s:['type','order','typec','match','type']}
];
const NQ=LEVELS.length*5;
const TAG={mean:'Türkçesi hangisi?',rev:'Almancası hangisi?',art:'Hangi artikel?',pic:'Bu resim hangi kelime?',cloze:'Boşluğa ne gelir?',listen:'🔊 Dinle ve seç',match:'Eşleştir: Almanca ↔ Türkçe',tf:'Doğru mu, yanlış mı?',odd:'Hangisi gruba uymuyor?',order:'Cümleyi sıraya diz',scramble:'Harfleri sıraya diz',type:'Almancasını yaz',typec:'Boşluğu yaz'};
const SEEN={};
const markSeen=it=>{SEEN[it.id]=(SEEN[it.id]||0)+1};

// ---------- uygunluk ----------
const orderToks=it=>it.ex[0].replace(/[.!?]+$/,'').split(' ');
const canOrder=it=>{const n=orderToks(it).length;return n>=3&&n<=9};
const hasCloze=it=>!it.nc&&!!it.k&&!!it.d&&wordRe(it.k).test(it.ex[0]);
const tcWord=it=>it.tk||it.k;
const hasTypec=it=>!it.x&&!it.nc&&!!tcWord(it)&&wordRe(tcWord(it)).test(it.ex[0]);
const scrWord=it=>it.noun?it.noun:(clean(it.de).split(' ').length===1?clean(it.de):null);
const sayText=it=>it.noun?clean(it.de):it.ds;
const typeAnsOf=it=>it.noun?it.noun:(it.ty||it.de);
function typeOk(it){
  if(it.noun)return it.noun.length<=14;
  if(typeof it.ty==='string')return true;
  if(it.ty===null)return false;
  return it.de.split(' ').length<=4&&!/[…–\/]/.test(it.de);
}
const matchOk=it=>sd(it).length<=30&&it.tsx.length<=34;
const ELIG={
  mean:()=>true,
  rev:it=>TC[it.tsx]===1,
  art:it=>!!it.noun&&it.art!=='pl',
  pic:it=>!!it.pe&&emojiOK(it.pe),
  cloze:hasCloze,
  listen:it=>voiceOK()&&!/[…–\/]/.test(sayText(it)),
  tf:()=>true,
  order:canOrder,
  scramble:it=>{const w=scrWord(it);return !!w&&w.length>=4&&w.length<=11&&/^[A-Za-zäöüÄÖÜß]+$/.test(w)},
  type:typeOk,
  typec:hasTypec
};
const STAR_OK={mean:1,rev:1,art:1,pic:1,cloze:1,listen:1,tf:1,order:1,scramble:1,type:1};
const FB={listen:['pic','mean'],pic:['mean'],cloze:['mean'],order:['cloze','mean'],scramble:['cloze','mean'],type:['scramble','rev'],typec:['cloze','type'],match:['rev'],odd:['mean'],tf:['mean'],art:['mean'],rev:['mean'],mean:['rev']};

// ---------- çeldirici üretimi ----------
function distract(it,n,mode){
  const kind=isNoun(it),rk=new Map();
  const base=ITEMS.filter(o=>o.id!==it.id&&isNoun(o)===kind);
  base.forEach(o=>rk.set(o.id,(!!o.x===!!it.x?0:2)+(o.th===it.th?0:1)+Math.random()*1.2));
  base.sort((a,b)=>rk.get(a.id)-rk.get(b.id));
  const out=[];
  for(const o of base){
    if(mode==='tsx'){if(o.tsx===it.tsx||clash(o,it)||out.some(p=>p.tsx===o.tsx||clash(p,o)))continue}
    else{if(sd(o)===sd(it)||out.some(p=>sd(p)===sd(o)))continue}
    out.push(o);if(out.length===n)break;
  }
  return out;
}
function picDistract(it,n){
  const pool=ITEMS.filter(o=>o.id!==it.id&&o.pe&&o.pe!==it.pe&&emojiOK(o.pe));
  const rk=new Map();pool.forEach(o=>rk.set(o.id,(!!o.x===!!it.x?0:2)+(o.th===it.th?0:1)+Math.random()*1.2));
  return pool.sort((a,b)=>rk.get(a.id)-rk.get(b.id)).slice(0,n);
}

// ---------- soru üreticileri ----------
const MK={
  mean(it){return{t:'mean',id:it.id,opts:shuffle([it,...distract(it,3,'tsx')]).map(x=>x.id),ans:it.id}},
  rev(it){return{t:'rev',id:it.id,opts:shuffle([it,...distract(it,3,'sd')]).map(x=>x.id),ans:it.id}},
  art(it){return{t:'art',id:it.id,ans:it.art}},
  pic(it){return{t:'pic',id:it.id,opts:shuffle([it,...picDistract(it,3)]).map(x=>x.id),ans:it.id}},
  cloze(it){const ds=[...new Set(it.d.split('|').filter(x=>x&&x!==it.k))].slice(0,3);return{t:'cloze',id:it.id,opts:shuffle([it.k,...ds]),ans:it.k}},
  listen(it){
    const word=!!it.noun||clean(sayText(it)).split(' ').length<=2;
    if(word)return{t:'listen',m:'w',id:it.id,opts:shuffle([it,...distract(it,3,'sd')]).map(x=>x.id),ans:it.id};
    return{t:'listen',m:'s',id:it.id,opts:shuffle([it,...distract(it,3,'tsx')]).map(x=>x.id),ans:it.id};
  },
  tf(it){
    const truth=Math.random()<.5;let shown=it.tsx;
    if(!truth){const d=distract(it,1,'tsx')[0];if(d)shown=d.tsx;else return{t:'tf',id:it.id,shown:it.tsx,truth:true}}
    return{t:'tf',id:it.id,shown,truth};
  },
  order(it){
    const w=orderToks(it).map((x,i)=>({w:x,i}));let s=shuffle(w);
    for(let n=0;n<8&&s.every((x,i)=>x.i===i);n++)s=shuffle(w);
    return{t:'order',id:it.id,toks:s,goods:[stripEnd(it.ex[0]),...(it.oa||[]).map(stripEnd)]};
  },
  scramble(it){
    const word=scrWord(it);const L=[...word.toLowerCase()].map((c,i)=>({c,i}));let s=shuffle(L);
    for(let n=0;n<10&&s.every((x,i)=>x.i===i);n++)s=shuffle(L);
    return{t:'scramble',id:it.id,letters:s,word};
  },
  type(it){return{t:'type',id:it.id,m:it.noun?'n':'p'}},
  typec(it){return{t:'typec',id:it.id,w:tcWord(it)}}
};
function pickItem(t,lv,star,used){
  const ok=ELIG[t];const pool=ITEMS.filter(it=>TOPICOK(it)&&!!it.x===star&&!used.has(it.id)&&ok(it));
  if(!pool.length)return null;
  let c=[];
  for(let w=0;w<=3.2;w+=.4){c=pool.filter(it=>it.df>=lv.lo-w&&it.df<=lv.hi+w);if(c.length>=4)break}
  if(!c.length)c=pool;
  return c.map(it=>[it,(SEEN[it.id]||0)+Math.random()*1.2]).sort((a,b)=>a[1]-b[1])[0][0];
}
function mkMatch(lv,used){
  const pool=ITEMS.filter(it=>TOPICOK(it)&&!it.x&&!used.has(it.id)&&matchOk(it)&&TC[it.tsx]===1);
  let c=[];for(let w=0;w<=3.2;w+=.4){c=pool.filter(it=>it.df>=lv.lo-w&&it.df<=lv.hi+w);if(c.length>=14)break}
  c=c.map(it=>[it,(SEEN[it.id]||0)+Math.random()*1.5]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
  const sel=[];for(const it of c){if(sel.some(s=>clash(s,it)))continue;sel.push(it);if(sel.length===4)break}
  if(sel.length<4)return null;
  sel.forEach(it=>{used.add(it.id);markSeen(it)});
  return{t:'match',id:sel[0].id,ids:sel.map(i=>i.id),rt:shuffle(sel.map(i=>i.id))};
}
// farklı olanı bul: kategoriler
const CATDEF={
  ay:{n:'aylar',g:'t',m:['der Januar','der Februar','der März','der April','der Mai','der Juni','der Juli','der August','der September','der Oktober','der November','der Dezember']},
  gun:{n:'haftanın günleri',g:'t',m:['der Montag','der Dienstag','der Mittwoch','der Donnerstag','der Freitag','der Samstag','der Sonntag']},
  mevsim:{n:'mevsimler',g:'t',m:['der Frühling','der Sommer','der Herbst','der Winter']},
  zaman:{n:'günün bölümleri',g:'t',m:['der Morgen','der Vormittag','der Mittag','der Nachmittag','der Abend','die Nacht']},
  yemek:{n:'yiyecekler',g:'y',m:['der Reis','der Fisch','das Gemüse','die Kartoffel','die Pommes (Pl.)','die Mantı','die Suppe','die Spaghetti (Pl.)','die Pizza','der Kuchen']},
  hava:{n:'hava durumu',g:'h',m:['die Sonne','der Regen','der Schnee','der Wind','die Wolke','der Regenbogen','das Gewitter']},
  giysi:{n:'giysiler',g:'k',m:['die Jacke','der Schal','die Mütze','die Handschuhe (Pl.)','die Stiefel (Pl.)','der Anorak','der Pulli','der Mantel','die Socken (Pl.)','das Sweatshirt','das T-Shirt','der Hut','die Sonnenbrille','die Sandalen (Pl.)','der Rock','das Kleid','die Hose','die Schuhe (Pl.)','das Hemd','die Shorts (Pl.)','die Sportschuhe (Pl.)']}
};
const BYDE={};ITEMS.forEach(it=>{if(!it.x)BYDE[it.de]=it});
Object.values(CATDEF).forEach(c=>{c.items=c.m.map(d=>BYDE[d]).filter(Boolean)});
function mkOdd(li,used){
  const cats=Object.keys(CATDEF);
  for(let k=0;k<40;k++){
    const A=pickOne(cats),pa=CATDEF[A].items.filter(i=>!used.has(i.id));if(pa.length<3)continue;
    let Bs=cats.filter(c=>c!==A);
    if(li>=4&&CATDEF[A].g==='t'){const near=Bs.filter(c=>CATDEF[c].g==='t');if(near.length)Bs=near}
    const B=pickOne(Bs),pb=CATDEF[B].items.filter(i=>!used.has(i.id));if(!pb.length)continue;
    const three=shuffle(pa).slice(0,3),odd=pickOne(pb);
    [...three,odd].forEach(i=>{used.add(i.id);markSeen(i)});
    return{t:'odd',id:odd.id,opts:shuffle([...three,odd]).map(i=>i.id),ans:odd.id,A:CATDEF[A].n,B:CATDEF[B].n};
  }
  return null;
}
function makeQ(t,li,star,used){
  const lv=LEVELS[li];
  const tries=[t,...(FB[t]||[])];
  for(const tt of tries){
    let q=null;
    if(tt==='match')q=mkMatch(lv,used);
    else if(tt==='odd')q=mkOdd(li,used);
    else{
      const st=star&&STAR_OK[tt]&&tt===t;
      let it=st?pickItem(tt,lv,true,used):null;
      if(!it)it=pickItem(tt,lv,false,used);
      if(it){used.add(it.id);markSeen(it);q=MK[tt](it);q.star=!!it.x}
    }
    if(q){q.lv=li;return q}
  }
  return null;
}
const STARN=[[],[0,0,1,0,1,0,1,1],[0,1,1,1,1,1,2,1],[1,1,2,2,2,2,2,2]];
function slotOrder(li){
  const s=LEVELS[li].s.slice();
  if(li===0||li===LEVELS.length-1)return s;
  for(let k=0;k<30;k++){const a=shuffle(s);if(a.every((x,i)=>i===0||x!==a[i-1]))return a}
  return s;
}
function buildLadder(){
  const used=new Set(),qs=[],dens=ST.set.star|0;
  LEVELS.forEach((lv,li)=>{
    let types=slotOrder(li).map(t=>(t==='listen'&&!voiceOK())?'pic':t);
    const cand=types.map((t,i)=>STAR_OK[t]?i:-1).filter(i=>i>=0);
    const starIdx=new Set(dens?shuffle(cand).slice(0,STARN[dens][li]):[]);
    types.forEach((t,si)=>{
      const q=makeQ(t,li,starIdx.has(si),used);
      if(q)qs.push(q);
    });
  });
  return qs;
}

// ---------- cevap değerlendirme ----------
const fullOf=it=>`${clean(it.de)} = ${it.tr}`;
const exOf=it=>it.ex?`${it.ex[0]} — ${it.ex[1]}`:'';
function evalQ(q,ui){
  if(q.c)return evalC(q,ui);
  const it=ITEMS[q.id];let ok=false,f1='',f2='',say=null;
  switch(q.t){
    case'mean':case'rev':case'pic':case'listen':
      ok=ui.sel===q.ans;f1=(ok?'':'Doğrusu: ')+fullOf(it);f2=exOf(it);say=sayText(it);break;
    case'art':
      ok=ui.sel===q.ans;{const a=it.art==='pl'?'die':it.art;f1=(ok?'':'Doğrusu: ')+`${a} ${it.noun} = ${it.tr}`}f2=exOf(it);say=clean(it.de);break;
    case'cloze':
      ok=ui.sel===q.ans;f1=(ok?'':'Doğrusu: ')+it.ex[0].replace(wordRe(it.k),it.k);f2=it.ex[1]+(!ok&&it.why?' · '+it.why:'');say=it.ex[0];break;
    case'tf':{
      ok=(ui.sel==='t')===q.truth;f1=((ok&&q.truth)?'':'Doğrusu: ')+fullOf(it);
      if(!q.truth)f2=ok?`“${q.shown}” bu kelimenin anlamı değil.`:'';
      f2=f2||exOf(it);say=sayText(it);break;}
    case'odd':{
      ok=ui.sel===q.ans;f1=`${clean(it.de)} → ${q.B}; diğerleri ${q.A}.`;f2=q.opts.filter(i=>i!==q.ans).map(i=>clean(ITEMS[i].de)).join(' · ');say=clean(it.de);break;}
    case'match':{
      const bad=ui.badIds||[];ok=bad.length===0;
      f1=(ok?'Hepsi doğru!':'Eşleşmeler:');f2=q.ids.map(i=>`${sd(ITEMS[i])} = ${ITEMS[i].tsx}`).join(' · ');break;}
    case'order':{
      const got=(ui.chosen||[]).map(i=>q.toks.find(t=>t.i===i).w).join(' ');
      ok=q.goods.includes(got);f1=(ok?'':'Doğrusu: ')+it.ex[0];f2=it.ex[1];say=it.ex[0];break;}
    case'scramble':{
      const got=(ui.chosen||[]).map(i=>q.letters.find(t=>t.i===i).c).join('');
      ok=fold(got)===fold(q.word);f1=(ok?'':'Doğrusu: ')+(it.noun?`${it.art==='pl'?'die':it.art} ${it.noun}`:q.word)+` = ${it.tr}`;f2=exOf(it);say=sayText(it);break;}
    case'type':{
      const inp=(ui.text||'').trim();
      if(q.m==='n'){
        const want=it.art==='pl'?'die':it.art;
        const sameW=fold(inp)===fold(it.noun);
        if(sameW&&ui.art===want){ok=true}
        f1=(ok?'':(sameW?'Kelime doğru ama artikel yanlış. Doğrusu: ':'Doğrusu: '))+`${want} ${it.noun}`;
      }else{
        const cands=ITEMS.filter(o=>o.tsx===it.tsx&&!o.noun&&typeOk(o));
        ok=cands.some(o=>fold(inp)===fold(typeAnsOf(o)));
        f1=(ok?'':'Doğrusu: ')+typeAnsOf(it);
      }
      f2=`${it.tr}`+(it.ex?` · ${it.ex[0]}`:'');say=sayText(it);break;}
    case'typec':{
      ok=fold(ui.text||'')===fold(q.w);f1=(ok?'':'Doğrusu: ')+it.ex[0].replace(wordRe(q.w),q.w);f2=it.ex[1]+(!ok&&it.why?' · '+it.why:'');say=it.ex[0];break;}
  }
  return{ok,f1,f2,say};
}

// ===== Canlı quiz: ortak ayarlar =====
ST={rec:{},set:{sfx:1,voice:1,star:0}};
// ekrandaki eşleştirme sorusu telefonda zor olduğu için başka türle değiştirilir
(function(){const R={2:'mean',4:'cloze',5:'rev',7:'scramble'};LEVELS.forEach((lv,i)=>{lv.s=lv.s.map(t=>t==='match'?(R[i]||'mean'):t)})})();
const CODE_PRE='dr6q-';
const QS=new URLSearchParams(location.search);
const TIME={mean:15,rev:15,art:12,pic:12,cloze:18,listen:20,tf:10,odd:15,order:35,scramble:30,type:35,typec:35};
const optVals=q=>q.t==='art'?['der','die','das']:(q.t==='tf'?['t','f']:(q.opts||[]));
const sizeCls=s=>s.length>34?'sm':(s.length>18?'mid':'');
function peerOpts(){
  const o={debug:0};const s=QS.get('srv');
  if(s){const a=s.split(':');o.host=a[0];o.port=+a[1]||9000;o.path='/';o.secure=false}
  return o;
}
function artSplit(it,txt){const m=it.noun&&txt.match(/^(der|die|das) (.+)$/);return m?{a:m[1],c:it.art==='pl'?'pl':m[1],w:m[2]}:{w:txt}}
const lbl=o=>(o.img?`<img class="oimg" src="${esc(o.img)}" alt="">`:'')+lblT(o);
const lblT=o=>o.a?`<span class="a ${o.c}">${esc(o.a)}</span> ${esc(o.w)}`:(o.w&&!/[\p{L}\p{N}_]/u.test(o.w)?`<span class="eo">${esc(o.w)}</span>`:esc(o.w));
const pw=o=>lblT(o).replace('_____','<span class="blank"></span>');
let WL=null;
async function wake(){try{if('wakeLock' in navigator&&!WL){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>{WL=null})}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
const sendSafe=(c,m)=>{try{c&&c.open&&c.send(m);return true}catch(e){return false}};
function qrSvg(url){
  try{const q=qrcode(0,'M');q.addData(url);q.make();return q.createSvgTag({cellSize:4,margin:2,scalable:true})}catch(e){return ''}
}

// ---- konu seçimi ----
const TOPICS=[{"n": 1, "tr": "Saatler", "em": "⏰", "c": 13}, {"n": 2, "tr": "Sabah", "em": "🌅", "c": 19}, {"n": 3, "tr": "Öğle yemeği", "em": "🍽️", "c": 21}, {"n": 4, "tr": "Öğleden sonra", "em": "🎸", "c": 21}, {"n": 5, "tr": "Akşam", "em": "🌙", "c": 16}, {"n": 6, "tr": "Mevsimler", "em": "🌸", "c": 14}, {"n": 7, "tr": "Aylar 1", "em": "🎂", "c": 12}, {"n": 8, "tr": "Aylar 2", "em": "📅", "c": 15}, {"n": 9, "tr": "Haftanın günleri", "em": "🌈", "c": 18}, {"n": 10, "tr": "Hava durumu 1", "em": "🌦️", "c": 15}, {"n": 11, "tr": "Hava durumu 2", "em": "☀️", "c": 14}, {"n": 12, "tr": "Kış giysileri", "em": "🧣", "c": 15}, {"n": 13, "tr": "Yaz giysileri", "em": "👕", "c": 14}, {"n": 14, "tr": "Giyinme", "em": "👟", "c": 10}];
let TOPIC=null,TOPICN='';
const TOPICOK=it=>!TOPIC||TOPIC.has(it.th);

const APP_NAME='Deutsch mit Herr\u00a0Hercan';
const LOGO='img/logo.jpg';
const logoImg=c=>`<img class="logo ${c||''}" src="${LOGO}" alt="">`;
const EMOS=['😀','😂','😍','👏','🔥','😮','🎉','💪'];

// ===== Yeni soru / etkinlik türleri =====
const NEWT=new Set(['slider','pin','poll','cloud','open','brain','scale','nps','drop']);
const ACTT=new Set(['poll','cloud','open','brain','scale','nps','drop']);
Object.assign(TIME,{slider:25,pin:20,poll:25,cloud:40,open:90,brain:60,scale:20,nps:20,drop:30});
const ATYPES=[
 {k:'slider',n:'Kaydırıcı',e:'🎚️',d:'Sayıyı kaydırarak bul · puanlı'},
 {k:'pin',n:'Nokta işaretleme',e:'🎯',d:'Resimde doğru yere dokun · puanlı'},
 {k:'poll',n:'Anket',e:'📊',d:'Seçeneklerden birine oy ver'},
 {k:'cloud',n:'Kelime bulutu',e:'☁️',d:'Kısa kelimeler yaz, bulut oluşsun'},
 {k:'open',n:'Açık uçlu',e:'✍️',d:'Cümle yaz, tahtada görünsün'},
 {k:'brain',n:'Beyin fırtınası',e:'💡',d:'Fikir yaz, sonra oylayın'},
 {k:'scale',n:'Ölçek',e:'📏',d:'1–5 arası derecelendir'},
 {k:'nps',n:'NPS ölçeği',e:'📈',d:'0–10 arası tavsiye puanı'},
 {k:'drop',n:'Görüş işaretleme',e:'📍',d:'Resimde istediğin yere işaret koy'}];
const TAGN={slider:'🎚️ Kaydırıcı: Sayıyı bul',pin:'🎯 Resimde bul ve dokun',poll:'📊 Anket',cloud:'☁️ Kelime bulutu',open:'✍️ Açık uçlu soru',brain:'💡 Beyin fırtınası',scale:'📏 Ölçek',nps:'📈 NPS ölçeği',drop:'📍 Görüşünü işaretle'};
// --- kaydırıcı soruları ---
const SL=[
 {q:'Der Oktober ist der wievielte Monat?',g:'Ekim yılın kaçıncı ayı?',min:1,max:12,a:10},
 {q:'Der Mittwoch ist der wievielte Tag der Woche?',g:'Çarşamba haftanın kaçıncı günü? (Pazartesi = 1)',min:1,max:7,a:3},
 {q:'Wie viele Monate hat ein Jahr?',g:'Bir yılda kaç ay var?',min:0,max:24,a:12},
 {q:'Wie viele Tage hat eine Woche?',g:'Bir haftada kaç gün var?',min:0,max:14,a:7},
 {q:'Wie viele Jahreszeiten gibt es?',g:'Kaç mevsim var?',min:1,max:10,a:4},
 {q:'Welche Zahl ist „siebzehn“?',g:'„siebzehn“ kaçtır?',min:0,max:30,a:17},
 {q:'Welche Zahl ist „zwölf“?',g:'„zwölf“ kaçtır?',min:0,max:30,a:12},
 {q:'Welche Zahl ist „fünfzehn“?',g:'„fünfzehn“ kaçtır?',min:0,max:30,a:15},
 {q:'Welche Zahl ist „dreizehn“?',g:'„dreizehn“ kaçtır?',min:0,max:30,a:13},
 {q:'Welche Zahl ist „zwanzig“?',g:'„zwanzig“ kaçtır?',min:0,max:40,a:20},
 {q:'Welche Zahl ist „dreißig“?',g:'„dreißig“ kaçtır?',min:0,max:100,a:30},
 {q:'Welche Zahl ist „fünfzig“?',g:'„fünfzig“ kaçtır?',min:0,max:100,a:50},
 {q:'Es ist Viertel nach drei. Wie viele Minuten nach drei?',g:'Saat üçü çeyrek geçiyor. Kaç dakika geçiyor?',min:0,max:60,a:15,st:5},
 {q:'Es ist halb vier. Wie viele Minuten nach drei?',g:'Saat üç buçuk. Üçü kaç dakika geçiyor?',min:0,max:60,a:30,st:5},
 {q:'Wie viele Tage hat der Februar normalerweise?',g:'Şubat normalde kaç gün çeker?',min:20,max:35,a:28,tol:0},
 {q:'Wie viele Buchstaben hat das Wort „Montag“?',g:'„Montag“ kelimesi kaç harflidir?',min:1,max:15,a:6}
];
const SLSEEN={};
function mkSlider(b){b=b||pickOne(SL.filter(x=>!SLSEEN[x.q])||SL);if(!b){b=pickOne(SL)}SLSEEN[b.q]=1;if(Object.keys(SLSEEN).length>=SL.length)for(const k in SLSEEN)delete SLSEEN[k];
  return{t:'slider',key:b.q,gl:b.g,min:b.min,max:b.max,ans:b.a,tol:b.tol||0,step:b.st||1}}
// --- sahneler (resim) ---
const CELLS=[[17,14],[50,14],[83,14],[17,30],[50,30],[83,30],[17,46],[50,46],[83,46]];
function emoScene(list){const c=shuffle(CELLS).slice(0,list.length);return{k:'emo',items:list.map((e,i)=>({e,x:Math.round(c[i][0]+rnd(9)-4),y:Math.round(c[i][1]+rnd(7)-3)}))}}
function mkPin(){
  const seen=new Set(),pool=shuffle(ITEMS.filter(it=>it.pe&&it.noun&&emojiOK(it.pe))).filter(it=>!seen.has(it.pe)&&seen.add(it.pe)).slice(0,6);
  const sc=emoScene(pool.map(it=>it.pe));
  const ti=rnd(pool.length);
  return{t:'pin',id:pool[ti].id,scene:sc,tx:sc.items[ti].x,ty:sc.items[ti].y,R:11};
}
const DROPS={weather:['☀️','🌧️','❄️','💨','⛈️','🌈'],food:['🍕','🍟','🥟','🍲','🍝','🍰'],clothes:['🧥','🧣','🧢','👕','👗','👟']};
function mkDrop(q,g,sc){return{t:'drop',q,g,scene:sc==='room'?{k:'room'}:emoScene(DROPS[sc])}}
// --- hazır etkinlikler ---
const PRE={
 poll:[
  {q:'Was isst du am liebsten?',g:'En sevdiğin yemek hangisi?',o:['Pizza','Pommes','Mantı','Suppe']},
  {q:'Welches Wetter magst du?',g:'Hangi havayı seversin?',o:['Sonne ☀️','Regen 🌧️','Schnee ❄️','Wind 💨']},
  {q:'Welche Jahreszeit magst du?',g:'Hangi mevsimi seversin?',o:['Frühling','Sommer','Herbst','Winter']},
  {q:'Welcher Tag ist der beste?',g:'En güzel gün hangisi?',o:['Freitag','Samstag','Sonntag','Montag']},
  {q:'Was trägst du gern?',g:'Ne giymeyi seversin?',o:['Jeans','Kleid','Jacke','Mütze']}],
 cloud:[
  {q:'Was trägst du im Winter?',g:'Kışın ne giyersin? (1–3 kelime)'},
  {q:'Was isst du zum Frühstück?',g:'Kahvaltıda ne yersin? (1–3 kelime)'},
  {q:'Was gehört zum Wetter?',g:'Hava durumu denince aklına ne geliyor?'},
  {q:'Schreib ein deutsches Wort!',g:'Bildiğin bir Almanca kelime yaz!'}],
 open:[
  {q:'Was machst du am Wochenende?',g:'Hafta sonu ne yaparsın? Bir cümle yaz.'},
  {q:'Stell dich vor!',g:'Kendini tanıt: Ich heiße … Ich bin … Jahre alt.'},
  {q:'Wie ist das Wetter heute?',g:'Bugün hava nasıl? Bir cümle yaz.'}],
 brain:[
  {q:'Wie lernt man gut Deutsch?',g:'Almanca nasıl iyi öğrenilir?'},
  {q:'Was kann man im Supermarkt kaufen?',g:'Markette neler satın alınır?'},
  {q:'Was brauchst du für die Schule?',g:'Okul için neye ihtiyacın var?'}],
 scale:[
  {q:'Wie schwer war der Unterricht heute?',g:'Bugünkü ders ne kadar zordu?',lo:'çok kolay',hi:'çok zor'},
  {q:'Wie gut kennst du die Wörter?',g:'Kelimeleri ne kadar biliyorsun?',lo:'hiç',hi:'çok iyi'},
  {q:'Wie hat dir das Quiz gefallen?',g:'Quiz hoşuna gitti mi?',lo:'😞',hi:'😍'}],
 nps:[
  {q:'Möchtest du das Quiz wieder spielen?',g:'Bu quizi tekrar oynamak ister misin?',lo:'hiç',hi:'kesinlikle'},
  {q:'Würdest du Deutsch einem Freund empfehlen?',g:'Almancayı bir arkadaşına önerir misin?',lo:'hayır',hi:'evet'}],
 drop:[
  {q:'Wo sitzt du im Klassenzimmer?',g:'Sınıfta nerede oturuyorsun?',sc:'room'},
  {q:'Welches Wetter magst du?',g:'Hangi havayı seversin? Dokun!',sc:'weather'},
  {q:'Was isst du gern?',g:'Ne yemeyi seversin? Dokun!',sc:'food'},
  {q:'Was trägst du gern?',g:'Ne giymeyi seversin? Dokun!',sc:'clothes'}]
};
function specFrom(k,p){
  switch(k){
    case'slider':return p&&p.q?mkSlider(p):mkSlider();
    case'pin':return mkPin();
    case'poll':return{t:'poll',q:p.q,g:p.g,o:p.o};
    case'cloud':case'open':case'brain':return{t:k,q:p.q,g:p.g};
    case'scale':return{t:'scale',q:p.q,g:p.g,lo:p.lo,hi:p.hi};
    case'nps':return{t:'nps',q:p.q,g:p.g,lo:p.lo,hi:p.hi};
    case'drop':return mkDrop(p.q,p.g,p.sc);
  }
}
const specName=s=>{const a=ATYPES.find(x=>x.k===s.t);return a.e+' '+(s.t==='slider'?(s.key||'').slice(0,28):s.t==='pin'?'Nokta işaretleme':(s.q||'').slice(0,28))};
// --- sahne HTML ---
function sceneHTML(sc,opt){
  opt=opt||{};
  let inner='';
  if(sc.k==='room'){
    let d='';for(let r=0;r<3;r++)for(let c=0;c<5;c++)d+=`<rect x="${9+c*17}" y="${24+r*11}" width="12" height="6.5" rx="1.2" fill="#e9d5a4" stroke="#b8975a" stroke-width=".5"/>`;
    inner=`<svg viewBox="0 0 100 60" preserveAspectRatio="none"><rect width="100" height="60" fill="#f4efe1"/><rect x="26" y="2.5" width="48" height="6" rx="1.5" fill="#1f5f3f"/><text x="50" y="7" text-anchor="middle" font-size="3.6" fill="#fff" font-family="sans-serif" font-weight="700">TAFEL</text><rect x="44" y="12" width="12" height="6" rx="1.2" fill="#c9a66b"/><text x="50" y="16.3" text-anchor="middle" font-size="2.8" fill="#5b4220" font-family="sans-serif" font-weight="700">Lehrer</text>${d}<rect x="91" y="46" width="7" height="12" fill="#a16207"/><text x="94.5" y="53" text-anchor="middle" font-size="2.6" fill="#fff" font-family="sans-serif">Tür</text></svg>`;
  }else{
    inner=sc.k==='svg'?(SCN[sc.id]||''):sc.k==='img'?`<img class="scimg" src="${esc(sc.src)}" alt="">`:sc.items.map(o=>`<span class="se" style="left:${o.x}%;top:${o.y/60*100}%">${o.e}</span>`).join('');
  }
  const dots=(opt.dots||[]).map(d=>`<i class="dot ${d.c||''}" style="left:${d.x}%;top:${d.y/60*100}%"></i>`).join('');
  const tgt=opt.target?`<i class="tgt" style="left:${opt.target.x}%;top:${opt.target.y/60*100}%;width:${opt.target.r*2}%"></i>`:'';
  return `<div class="scene${sc.k==='room'?' room':''}${opt.tap?' tap':''}"${opt.tap?' data-a="scene"':''}>${inner}${tgt}${dots}${opt.tap?'<i class="pinm" id="pinm"></i>':''}</div>`;
}
const dotCls={'6A':'ca','6B':'cb','6C':'cc','6D':'cd','6E':'ce'};
const cleanTxt=(s,n)=>String(s==null?'':s).replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,n);

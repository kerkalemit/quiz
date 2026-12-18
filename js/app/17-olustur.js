// ===== OZ:BEGIN Oluştur: öğretmenin kendi quiz / slayt editörü (Kahoot benzeri) =====
// Ana sayfada sağ üstte "✏️ Oluştur" → kendi quizlerinin listesi → editör (sol: adımlar, orta: tuval, sağ: ayarlar).
// Kayıt (yalnızca öğretmen okur/yazar): rooms/ogretmen-<kod>/oz/ix/<id> = {n,e,d,c,q,up,de}  ·  rooms/ogretmen-<kod>/oz/doc/<id> = JSON metni (resimler içinde)
// Oynatma: her quiz QUIZZES'e {folder:'olustur', build} olarak eklenir; ozSteps() editördeki öğeleri derslerin adım biçimine çevirir.
// Böylece konu sayfası, önizleme, canlı sunum (Klasik / Hız yarışı / Telefonsuz), rapor ve mini oyun molası aynen çalışır.
const OZ={ix:null,busy:false,err:'',docs:{},ed:null,pvBack:0,arm:'',armT:0,loading:''};
SUBFOLDERS.push({id:'olustur',n:'Oluştur',e:'✏️'});
const ozBase=()=>tp()+'/oz';
const ozUid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const ozClone=o=>JSON.parse(JSON.stringify(o));
const ozTx=v=>String(v==null?'':v).trim();
const ozOK=()=>!AUTH.secure||AUTH.teacher;

// ---- türler: g = k (bilgiyi sına, puanlı) · o (görüş topla, puansız) · s (sunum) ----
const OZT={
  quiz:{g:'k',e:'🔷',n:'Quiz',d:'Çoktan seçmeli · 2–6 şık · şıklar resimli olabilir',T:20},
  tf:{g:'k',e:'✅',n:'Doğru / Yanlış',d:'Bir ifade: doğru mu, yanlış mı?',T:15},
  multi:{g:'k',e:'☑️',n:'Çoklu seçim',d:'Birden çok doğru var · hepsini seçen bilir',T:30},
  type:{g:'k',e:'⌨️',n:'Cevabı yaz',d:'Öğrenci cevabı telefonuna yazar · 4 kabul edilen cevap',T:30},
  gap:{g:'k',e:'✍️',n:'Boşluğu yaz',d:'Cümledeki boşluğa gelen kelimeyi yazar',T:30},
  order:{g:'k',e:'🧩',n:'Sıraya diz (Puzzle)',d:'Kelimelerden cümle kur ya da parçaları sırala',T:40},
  scramble:{g:'k',e:'🔠',n:'Harfleri diz',d:'Karışık harflerden kelimeyi kur',T:30},
  pair:{g:'k',e:'🔗',n:'Eşleştir',d:'Sol ve sağ sütunu eşleştir · 2–5 çift',T:45},
  art:{g:'k',e:'🎨',n:'der · die · das',d:'Kelimenin artikelini seç',T:12},
  listen:{g:'k',e:'🔊',n:'Dinle ve seç',d:'Tahtadan Almanca ses gelir, duyduğunu seçer',T:20},
  slider:{g:'k',e:'🎚️',n:'Kaydırıcı',d:'Sayıyı kaydırarak bulur · yaklaşana kısmi puan',T:20},
  pin:{g:'k',e:'🎯',n:'Resimde bul',d:'Resimde doğru yere dokunur (Pin answer)',T:25},
  poll:{g:'o',e:'📊',n:'Anket',d:'Seçeneklere oy verilir · puansız',T:25},
  cloud:{g:'o',e:'☁️',n:'Kelime bulutu',d:'1–3 kısa kelime yazılır, bulut oluşur',T:40},
  open:{g:'o',e:'💬',n:'Açık uçlu',d:'Cümle yazılır, cevaplar tahtada görünür',T:90},
  brain:{g:'o',e:'💡',n:'Beyin fırtınası',d:'Fikirler toplanır, sonra sınıf oylar',T:60},
  scale:{g:'o',e:'📏',n:'Ölçek (1–5)',d:'1 ile 5 arasında derecelendirme',T:20},
  nps:{g:'o',e:'📈',n:'0–10 puan',d:'0 ile 10 arasında puan verilir',T:20},
  drop:{g:'o',e:'📍',n:'Görüş işaretle',d:'Resimde istediği yere işaret koyar (Drop pin)',T:30},
  slide:{g:'s',e:'🖼️',n:'Slayt',d:'Başlık, metin, madde, alıntı, büyük resim · 5 düzen'},
  cards:{g:'s',e:'🃏',n:'Kelime kartları',d:'Resim + Almanca kelime · dokununca okunur'},
  dialog:{g:'s',e:'🗨️',n:'Diyalog',d:'Konuşma balonları · *kelime* sarı vurgulanır'},
  mola:{g:'s',e:'☕',n:'Mola',d:'3 dk mola · mini oyun oylaması · ders kaldığı yerden sürer'},
  duell:{g:'g',e:'💬',n:'Dialog-Duell',d:'İkili eşleşme turnuvası · biri soruyu kurar, öteki cevabı seçer · eşleşmeler tahtada'}
};
const OZG=[['k','Bilgiyi sına','puanlı sorular'],['o','Görüş topla','puansız etkinlikler'],['s','Sunum','anlatım ekranları'],['g','Oyun','ikili eşleşme · turnuva']];
const ozStepG=g=>g==='s'||g==='g';   // soru değil: süre / puan / numara yok
// tür seçicide görünenler (bazıları hazır şablon: aynı motor, hazır soru cümlesi)
const OZPICK=[
  {k:'quiz'},{k:'tf'},{k:'multi'},{k:'type'},{k:'gap'},
  {k:'gapc',base:'quiz',e:'🔤',n:'Boşluk doldur (şıklı)',d:'Cümledeki boşluğa uyan şıkkı seç',ph:'Ich ___ aus der Türkei.'},
  {k:'order'},{k:'scramble'},{k:'pair'},{k:'art'},{k:'listen'},
  {k:'pic',base:'quiz',e:'🖼️',n:'Resim → kelime',d:'Resmi göster, doğru kelimeyi seçsin',q:'Was ist das?',img:1},
  {k:'odd',base:'quiz',e:'🧐',n:'Farklı olanı bul',d:'Dört kelimeden biri gruba uymuyor',q:'Was passt nicht?'},
  {k:'slider'},{k:'pin'},
  {k:'poll'},{k:'cloud'},{k:'open'},{k:'brain'},{k:'scale'},{k:'nps'},{k:'drop'},
  {k:'slide'},{k:'cards'},{k:'dialog'},{k:'mola'},{k:'duell'}
];
const OZTAG={quiz:['Hangisi doğru?','Was ist richtig?'],tf:['Doğru mu, yanlış mı?','Richtig oder falsch?'],multi:['☑️ Hepsini seç','☑️ Wähle alle richtigen'],type:['⌨️ Cevabı yaz','⌨️ Schreib die Antwort'],gap:['✍️ Boşluğu yaz','✍️ Ergänze'],order:['🧩 Sıraya diz','🧩 Ordne'],scramble:['🔠 Harfleri diz','🔠 Ordne die Buchstaben'],pair:['🔗 Eşleştir','🔗 Verbinde'],art:['der · die · das?','der · die · das?'],listen:['🔊 Dinle ve seç','🔊 Hör zu und wähle'],slider:['🎚️ Kaydır','🎚️ Schiebe'],pin:['🎯 Resimde bul','🎯 Tippe auf das Bild'],poll:['📊 Anket','📊 Umfrage'],cloud:['☁️ Kelime bulutu','☁️ Wortwolke'],open:['💬 Açık uçlu','💬 Schreib deine Meinung'],brain:['💡 Beyin fırtınası','💡 Ideen sammeln'],scale:['📏 Ölçek','📏 Skala'],nps:['📈 0–10','📈 0–10'],drop:['📍 İşaretle','📍 Markiere']};
const OZSH=['▲','◆','●','■','⬟','★'];
const OZTIMES=[5,10,12,15,20,25,30,40,45,60,90,120,180,240];
const OZLAY=[['classic','Klasik','Başlık + metin + resim'],['title','Büyük başlık','Bölüm girişi'],['bullets','Maddeler','Başlık + madde listesi'],['quote','Alıntı','Büyük alıntı + yazar'],['media','Büyük resim','Resim + alt yazı']];
const OZEMO='😀 😂 😍 🤔 😮 😢 😡 😴 🥳 👍 👋 👏 🙏 💪 👀 ❤️ ⭐ ✅ ❌ ❓ ❗ 🔊 👨 👩 👦 👧 👴 👵 🧑‍🏫 👨‍⚕️ 👮 👩‍🍳 👨‍🌾 👷 🍎 🍌 🍇 🍓 🍊 🥕 🍅 🥔 🍕 🍔 🍟 🌭 🥪 🥗 🍝 🍲 🍚 🍞 🧀 🥚 🥛 ☕ 🍵 🧃 🍰 🎂 🍫 🍦 🐶 🐱 🐭 🐰 🦊 🐻 🐼 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐦 🐟 🐢 🐴 🏠 🏫 🏥 🏪 🏦 🏨 🏛️ ⛪ 🕌 🚗 🚌 🚲 🚆 ✈️ 🚢 🚕 ☀️ 🌤️ ☁️ 🌧️ ⛈️ ❄️ 🌈 💨 🌡️ 🌸 🍂 ⛄ 📚 📖 ✏️ 📏 🎒 🖊️ 📱 💻 ⏰ 📅 🗓️ 🎁 🎉 ⚽ 🏀 🎸 🎨 🎮 🎵 👕 👖 👗 🧥 🧣 🧤 👟 🧢 🔴 🟠 🟡 🟢 🔵 🟣 ⚫ ⚪ 🟤 1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣ 🇩🇪 🇹🇷'.split(' ');

// ---- yeni öğe ----
function ozNew(pk,de){
  const P=OZPICK.find(x=>x.k===pk)||{k:pk},k=P.base||pk,T=OZT[k];
  const it={id:ozUid(),k,q:'',m:{}};
  if(!ozStepG(T.g)){it.T=T.T||20}
  if(T.g==='k')it.p=1;
  switch(k){
    case'quiz':it.opts=[{w:'',ok:1},{w:''},{w:''},{w:''}];break;
    case'multi':it.opts=[{w:'',ok:1},{w:'',ok:1},{w:''},{w:''}];break;
    case'listen':it.say='';it.opts=[{w:'',ok:1},{w:''},{w:''},{w:''}];break;
    case'poll':it.opts=[{w:''},{w:''},{w:''}];break;
    case'tf':it.ans=1;break;
    case'type':case'gap':it.ans=[''];break;
    case'order':it.parts=['','',''];break;
    case'scramble':it.word='';break;
    case'slider':Object.assign(it,{min:0,max:100,ans:50,tol:0,unit:''});break;
    case'pin':Object.assign(it,{x:50,y:30,r:11,lab:'',sc:''});break;
    case'drop':it.sc='';break;
    case'pair':it.pairs=[['',''],['',''],['','']];break;
    case'art':it.ans='der';break;
    case'scale':Object.assign(it,de?{lo:'gar nicht',hi:'sehr'}:{lo:'hiç',hi:'çok'});break;
    case'nps':Object.assign(it,de?{lo:'gar nicht',hi:'sehr gern'}:{lo:'hiç',hi:'kesinlikle'});break;
    case'slide':Object.assign(it,{lay:'classic',title:'',text:'',items:['','','']});break;
    case'cards':Object.assign(it,{title:'',cards:[{p:'',w:'',x:''},{p:'',w:'',x:''},{p:'',w:'',x:''}]});break;
    case'dialog':Object.assign(it,{title:'',spk:[['🧒','Max'],['👧','Elif']],lines:[[0,''],[1,''],[0,'']],note:''});break;
    case'duell':Object.assign(it,{title:'',lines:''});break;
  }
  if(P.q)it.q=P.q;
  if(P.ph)it.ph=P.ph;
  if(P.img)it.mimg=1;
  return it;
}
// türü değiştir: soru metni, resim, süre, bölüm, açıklama korunur; uyan şıklar taşınır
function ozConvert(it,k){
  const n=ozNew(k,OZ.ed&&OZ.ed.doc.de);
  ['id','q','m','sg','ex'].forEach(f=>{if(it[f]!=null)n[f]=it[f]});
  if(!ozStepG(OZT[k].g)&&!ozStepG(OZT[it.k].g)&&it.T)n.T=it.T;
  if(it.opts&&n.opts){n.opts=it.opts.map(o=>{const x={w:o.w||''};if(o.img&&k!=='poll')x.img=o.img;if(o.ok&&k!=='poll')x.ok=1;return x});if(k==='poll')n.opts.forEach(o=>{delete o.ok})}
  if(it.sc&&(k==='pin'||k==='drop'))n.sc=it.sc;
  if(ozStepG(OZT[k].g)&&!n.title&&k!=='mola'){n.title=it.q||'';n.q=''}
  if(ozStepG(OZT[it.k].g)&&!ozStepG(OZT[k].g)&&it.title&&!n.q)n.q=it.title;
  return n;
}

// ---- eksik kontrolü (eksik adım oyunda atlanır) ----
function ozErr(it){
  const T=OZT[it&&it.k];if(!T)return 'Bilinmeyen tür';
  const hasQ=!!(ozTx(it.q)||(it.m&&(it.m.img||it.m.e)));
  const fill=(it.opts||[]).filter(o=>ozTx(o.w)||o.img);
  switch(it.k){
    case'quiz':case'multi':
      if(!hasQ)return 'Soruyu yaz';if(fill.length<2)return 'En az 2 şık doldur';if(!fill.some(o=>o.ok))return 'Doğru cevabı ✓ ile işaretle';
      if(it.k==='multi'&&fill.every(o=>o.ok))return 'En az bir şık yanlış olmalı';return '';
    case'listen':if(!ozTx(it.say))return 'Okunacak Almanca metni yaz';if(fill.length<2)return 'En az 2 şık doldur';return fill.some(o=>o.ok)?'':'Doğru cevabı ✓ ile işaretle';
    case'tf':return ozTx(it.q)?'':'İfadeyi yaz';
    case'type':if(!hasQ)return 'Soruyu yaz';return (it.ans||[]).some(a=>ozTx(a))?'':'Doğru cevabı yaz';
    case'gap':if(!/_{2,}/.test(it.q||''))return 'Cümlede boşluğu ___ ile göster';return (it.ans||[]).some(a=>ozTx(a))?'':'Boşluğa gelecek kelimeyi yaz';
    case'order':return (it.parts||[]).filter(p=>ozTx(p)).length<2?'En az 2 parça yaz':'';
    case'scramble':{const w=ozTx(it.word).replace(/\s+/g,'');return w.length<2?'Kelimeyi yaz':(w.length>14?'Kelime en çok 14 harf olabilir':'')}
    case'pair':return (it.pairs||[]).filter(p=>ozTx(p[0])&&ozTx(p[1])).length<2?'En az 2 çift doldur':'';
    case'art':return ozTx(it.q)?'':'Kelimeyi yaz';
    case'slider':{const a=+it.min,b=+it.max,c=+it.ans,t=+it.tol||0;if(!hasQ)return 'Soruyu yaz';if(![a,b,c,t].every(Number.isFinite)||[it.min,it.max,it.ans].some(x=>ozTx(x)===''))return 'Sayıları yaz';
      if(a>=b)return 'En küçük sayı en büyükten küçük olmalı';if(c<a||c>b)return 'Doğru cevap aralığın içinde olmalı';if(b-a>10000)return 'Aralık en çok 10000 olabilir';if(t<0)return 'Tolerans 0 ya da daha büyük olmalı';return ''}
    case'pin':if(!it.sc)return 'Resim yükle';return ozTx(it.q)?'':'Soruyu yaz';
    case'drop':if(!it.sc)return 'Resim yükle';return ozTx(it.q)?'':'Soruyu yaz';
    case'poll':if(!hasQ)return 'Soruyu yaz';return fill.length<2?'En az 2 seçenek yaz':'';
    case'cloud':case'open':case'brain':case'scale':case'nps':return hasQ?'':'Soruyu yaz';
    case'slide':if(it.lay==='media')return (it.m&&(it.m.img||it.m.e))?'':'Resim ekle';
      return ozTx(it.title)||ozTx(it.text)||(it.items||[]).some(x=>ozTx(x))||(it.m&&(it.m.img||it.m.e))?'':'Başlık ya da metin yaz';
    case'cards':return (it.cards||[]).some(c=>ozTx(c.w))?'':'En az bir kartın kelimesini yaz';
    case'dialog':return (it.lines||[]).some(l=>ozTx(l[1]))?'':'En az bir satır yaz';
    case'duell':{const n=dlgParse(it.lines).length;return n>=3?'':(n?'En az 3 satır gerekli (şu an '+n+')':'En az 3 satır yaz: Frage? = Antwort.')}
  }
  return '';
}
// kenar çubuğundaki kısa yazı
function ozLabel(it){
  switch(it.k){
    case'slide':return ozTx(it.title)||ozTx(it.text)||ozTx((it.items||[]).find(x=>ozTx(x)))||'';
    case'cards':return ozTx(it.title)||(it.cards||[]).map(c=>ozTx(c.w)).filter(Boolean).join(', ');
    case'dialog':return ozTx(it.title)||ozTx(((it.lines||[]).find(l=>ozTx(l[1]))||[])[1]);
    case'listen':return ozTx(it.say)?'🔊 '+ozTx(it.say):ozTx(it.q);
    case'scramble':return ozTx(it.word)||ozTx(it.q);
    case'order':return ozTx(it.q)||(it.parts||[]).map(ozTx).filter(Boolean).join(' ');
    case'pair':return ozTx(it.q)||(it.pairs||[]).filter(p=>ozTx(p[0])).map(p=>ozTx(p[0])+'–'+ozTx(p[1])).join(', ');
    case'art':return ozTx(it.q)?it.ans+' '+ozTx(it.q):'';
    case'mola':return 'Mini oyun molası';
    case'duell':{const L=dlgParse(it.lines);return ozTx(it.title)||(L[0]?L[0].q:'')}
  }
  return ozTx(it.q);
}
const ozThumb=it=>{const m=it.m||{},src=m.img||it.sc||((it.cards||[]).find(c=>/^(data:|https?:)/.test(c.p||''))||{}).p;return src?`<img src="${esc(src)}" alt="">`:(m.e?`<b>${esc(m.e)}</b>`:'')};

// ---- öğe → ders adımı ----
const ozUniq=a=>{const seen=new Set();return a.map(x=>{let v=String(x);while(seen.has(v))v+='\u200b';seen.add(v);return v})};
const ozNm=l=>String(l).replace(/\u200b/g,'')||'🖼️';
function ozPr(it,txt){txt=txt!=null?txt:ozTx(it.q);const m=it.m||{};if(m.img)return{w:txt,img:m.img};if(m.e)return{w:m.e,big:1,t2:txt};return{w:txt}}
const ozSpeak=(doc,t)=>doc.tts===0?'':(/\p{L}/u.test(String(t||''))?String(t):'');
function ozSpk(e,n){const k='oz'+mwHash(e+'|'+n);SPK[k]=[e||'🙂',n||''];return k}
function ozStep(it,de,doc){
  const T=+it.T||OZT[it.k].T||20,ex=ozTx(it.ex),pr=ozPr(it);
  const fill=(it.opts||[]).filter(o=>ozTx(o.w)||o.img);
  switch(it.k){
    case'quiz':case'listen':case'multi':{
      const labs=ozUniq(fill.map(o=>ozTx(o.w))),im={};fill.forEach((o,i)=>{if(o.img)im[labs[i]]=o.img});
      const ok=labs.filter((l,i)=>fill[i].ok),no=labs.filter((l,i)=>!fill[i].ok);
      let q;
      if(it.k==='multi'){
        const opts=shuffle(labs);
        q={t:'multi',key:ozTx(it.q)||'☑️',c:{pr,sub:de?'Mehrere Antworten sind richtig.':'Birden çok doğru var · hepsini seç',f1:ok.map(ozNm).join(' · '),say:''},opts,ansI:ok.map(l=>opts.indexOf(l)),anss:ok,ans:ok[0],T};
      }else{
        q=mc('',pr,ok[0],ok.slice(1).concat(no),T,{f1:ok.map(ozNm).join(' / '),key:ozTx(it.q)||ozNm(ok[0]),say:ozSpeak(doc,ok.length===1?ozNm(ok[0]):'')});
        if(ok.length>1)q.anss=ok;
        if(it.k==='listen'){const h=ozTx(it.say);q.t='listen';q.c.pr={w:'🔊',big:1,t2:ozTx(it.q)};q.c.hear=h;q.c.say=h;q.c.sub=de?'Hör zu und wähle.':'Dinle ve duyduğunu seç';q.key='🔊 '+h}
      }
      if(Object.keys(im).length)q.oi=q.opts.map(l=>im[l]||'');
      q.c.f2=ex;return q;
    }
    case'tf':{const q=tf('',pr,!!it.ans,it.ans?(de?'✔ Richtig':'✔ Doğru'):(de?'✘ Falsch':'✘ Yanlış'),T);q.c.f2=ex;return q}
    case'type':{const A=(it.ans||[]).map(ozTx).filter(Boolean);const q=sa('',pr,A,T,{sub:de?'Schreib die Antwort. ✍️':'Cevabı yaz ✍️'});q.c.say=ozSpeak(doc,A[0]);q.c.f2=ex;q.key=ozTx(it.q)||A[0];return q}
    case'gap':{const A=(it.ans||[]).map(ozTx).filter(Boolean),raw=ozTx(it.q),full=raw.replace(/_{2,}/,A[0]);
      const q=sa('',ozPr(it,raw.replace(/_{2,}/,'_____')),A,T,{sub:de?'Ergänze. ✍️':'Boşluğa geleni yaz ✍️'});q.c.f1=full;q.c.say=ozSpeak(doc,full);q.c.f2=ex;q.key=raw;return q}
    case'order':{const P=(it.parts||[]).map(ozTx).filter(Boolean),full=P.join(' '),lead=ozTx(it.q)||(de?'Ordne.':'Doğru sıraya diz');
      const q=ordq('',P,T,{pr:lead,sub:de?'Tippe der Reihe nach. 👆':'Parçalara sırayla dokun 👆',f1:full,say:ozSpeak(doc,full)});q.c.pr=ozPr(it,lead);q.c.f2=ex;q.key=(ozTx(it.q)?ozTx(it.q)+' · ':'↕ ')+full;return q}
    case'scramble':{const w=ozTx(it.word).replace(/\s+/g,''),lead=ozTx(it.q)||(de?'Welches Wort ist das?':'Harfleri sıraya diz');
      const q=ordq('',[...w],T,{pr:lead,sep:'',f1:w,say:ozSpeak(doc,w),sub:de?'Tippe die Buchstaben der Reihe nach. 👆':'Harflere sırayla dokun 👆'});q.lt=1;q.c.pr=ozPr(it,lead);q.c.f2=ex;q.key='🔠 '+w;return q}
    case'pair':{const P=(it.pairs||[]).map(p=>[ozTx(p[0]),ozTx(p[1])]).filter(p=>p[0]&&p[1]);let idx=P.map((p,i)=>i),g=0;do{idx=shuffle(idx)}while(idx.length>1&&idx.every((v,i)=>v===i)&&++g<20);
      return{t:'pair',key:ozTx(it.q)||('🔗 '+P.map(p=>p[0]).join(', ')),L:P.map(p=>p[0]),R:idx.map(i=>P[i][1]),rk:idx,c:{pr:ozPr(it,ozTx(it.q)||(de?'Verbinde.':'Eşleştir')),sub:de?'Tippe links, dann rechts. 👆':'Önce soldan, sonra sağdan dokun 👆',f1:P.map(p=>p[0]+' = '+p[1]).join(' · '),f2:ex,say:''},T}}
    case'art':{const w=ozTx(it.q).replace(/^(der|die|das)\s+/i,'');return{t:'art',key:w,ans:it.ans,c:{pr:ozPr(it,w),sub:'der · die · das?',f1:it.ans+' '+w,f2:ex,say:ozSpeak(doc,it.ans+' '+w)},T}}
    case'slider':{const u=ozTx(it.unit),q=sld('',ozTx(it.q),(de?'Schiebe und sende.':'Kaydır ve gönder')+(u?' ('+u+')':''),+it.min,+it.max,+it.ans,+it.tol||0,T,String(+it.ans)+(u?' '+u:''));
      if(it.m&&it.m.img)q.pi=it.m.img;else if(it.m&&it.m.e)q.key=it.m.e+' '+q.key;return q}
    case'pin':return{t:'pin',key:ozTx(it.q),scene:{k:'img',src:it.sc},tx:+it.x,ty:+it.y,R:+it.r||11,c:{pr:{w:ozTx(it.q)},sub:de?'Tippe auf das Bild. 👆':'Resimde bul ve dokun 👆',f1:ozTx(it.lab)||ozTx(it.q),say:''},T};
    case'drop':return{t:'drop',q:ozTx(it.q),g:'',scene:{k:'img',src:it.sc},T};
    case'poll':case'cloud':case'open':case'brain':case'scale':case'nps':{
      const m=it.m||{},s={t:it.k,q:(m.e&&!m.img?m.e+' ':'')+ozTx(it.q),g:'',T};
      if(m.img)s.pi=m.img;
      if(it.k==='poll')s.o=ozUniq(fill.map(o=>ozTx(o.w)));
      if(it.k==='scale'||it.k==='nps'){s.lo=ozTx(it.lo);s.hi=ozTx(it.hi)}
      return s}
    case'slide':return{t:'slide',lay:it.lay||'classic',title:ozTx(it.title),text:String(it.text||'').trim(),items:(it.items||[]).map(ozTx).filter(Boolean),img:(it.m||{}).img||'',e:(it.m||{}).e||''};
    case'cards':return teach('',ozTx(it.title),(it.cards||[]).filter(c=>ozTx(c.w)).map(c=>[c.p||'',ozTx(c.w),ozTx(c.x)]));
    case'dialog':{const K=(it.spk||[]).map(s=>ozSpk(s[0],s[1]));const L=(it.lines||[]).filter(l=>ozTx(l[1])).map(l=>[K[l[0]]||K[0],ozTx(l[1])]);
      return ctx('',ozTx(it.title),L,ozTx(it.note)||(de?'Hört zu und lest mit. 🔊':'Önce dinleyin, sonra sınıfa sorun: sarı kelimeler ne demek olabilir?'))}
    case'mola':return{t:'mola'};
    case'duell':return{t:'duel',title:ozTx(it.title),L:dlgParse(it.lines)};
  }
  return null;
}
function ozSteps(doc){
  if(!doc||!Array.isArray(doc.items))return [];
  const de=!!doc.de,out=[];
  doc.items.forEach(it=>{
    if(!OZT[it.k]||ozErr(it))return;
    let s=null;try{s=ozStep(it,de,doc)}catch(e){console.warn('oz',e)}
    if(!s)return;
    s._oz=it.id;
    if(ozTx(it.sg))s.sg=ozTx(it.sg);
    if(!ozStepG(OZT[it.k].g)){const tg=OZTAG[it.k];if(tg)s.tg=tg[de?1:0];s.T=+it.T||s.T}
    if(OZT[it.k].g==='k'){if(+it.p===0)s.np=1;if(+it.p===2)s.x2u=1}
    out.push(s);
  });
  return out;
}

// ---- slayt (tahtada) ----
function slideBody(s){
  const md=s.img?`<div class="sl-m"><img src="${esc(s.img)}" alt=""></div>`:(s.e?`<div class="sl-e">${esc(s.e)}</div>`:'');
  const say=t=>esc(cxSay(t));
  const H1=(c,t)=>t?`<button class="${c}" data-a="tsay" data-w="${say(t)}">${cxMark(t)}</button>`:'';
  const txt=t=>t?`<div class="sl-t">${cxMark(t)}</div>`:'';
  switch(s.lay){
    case'title':return `<div class="sl sl-title">${md}${H1('sl-h1',s.title)}${s.text?`<div class="sl-sub">${cxMark(s.text)}</div>`:''}</div>`;
    case'bullets':return `<div class="sl sl-bul">${H1('sl-h',s.title)}<div class="sl-row"><div class="sl-ul">${s.items.map((x,i)=>`<button class="sl-li" data-a="tsay" data-w="${say(x)}"><b>${i+1}</b><span>${cxMark(x)}</span></button>`).join('')}</div>${md}</div></div>`;
    case'quote':return `<div class="sl sl-q">${md&&s.img?md:''}<div class="sl-qm">“</div><button class="sl-qt" data-a="tsay" data-w="${say(s.text||s.title)}">${cxMark(s.text||s.title)}</button>${s.text&&s.title?`<div class="sl-qa">— ${esc(s.title)}</div>`:''}</div>`;
    case'media':return `<div class="sl sl-big">${md}${H1('sl-cap',s.title)}${txt(s.text)}</div>`;
  }
  return `<div class="sl sl-cl">${H1('sl-h',s.title)}<div class="sl-row">${txt(s.text)}${md}</div></div>`;
}

// ---- telefon: çoklu seçim ve eşleştirme ----
function ozMultiHTML(q,u,dis){
  const s=u.ms||(u.ms=[]);
  return `<div class="popts">`+q.opts.map((x,i)=>`<button class="po ozmt${s.includes(i)?' on':''}" data-a="mTog" data-i="${i}"${dis}><b class="lt k${i}">${s.includes(i)?'✓':LET[i]}</b><span>${lbl(x)}</span></button>`).join('')+`</div><button class="btn go big" data-a="mSend"${s.length&&!u.over?'':' disabled'}>Gönder ✓${s.length?' ('+s.length+')':''}</button>`;
}
function ozPairHTML(q,u,dis){
  const pm=u.pm||(u.pm={}),n=q.L.length,lOf=j=>{for(const k in pm)if(pm[k]===j)return +k;return null};
  const left=q.L.map((w,i)=>`<button class="pr-b${u.pl===i?' sel':''}${pm[i]!=null?' done k'+i:''}" data-a="pL" data-i="${i}"${dis}><i>${i+1}</i><span>${esc(w)}</span></button>`).join('');
  const right=q.R.map((w,j)=>{const l=lOf(j);return `<button class="pr-b r${l!=null?' done k'+l:''}" data-a="pR" data-i="${j}"${dis}>${l!=null?`<i>${l+1}</i>`:''}<span>${esc(w)}</span></button>`}).join('');
  const k=Object.keys(pm).length;
  return `<div class="pr-w"><div class="pr-c">${left}</div><div class="pr-c">${right}</div></div><div class="prow"><button class="btn ghost" data-a="pClr"${k&&!u.over?'':' disabled'}>↺ Temizle</button><button class="btn go" data-a="pSend"${k===n&&!u.over?'':' disabled'}>Gönder ✓</button></div>`;
}
function ozPairL(i){
  if(P.scr!=='q'||!P.ui||P.ui.over||!P.q||!P.q.L)return;const u=P.ui,pm=u.pm||(u.pm={});
  if(pm[i]!=null)delete pm[i];u.pl=i;render();
}
function ozPairR(j){
  if(P.scr!=='q'||!P.ui||P.ui.over||!P.q||!P.q.L)return;const u=P.ui,pm=u.pm||(u.pm={}),n=P.q.L.length;
  if(u.pl==null){for(const k in pm)if(pm[k]===j){delete pm[k];render();return}const f=P.q.L.findIndex((x,i)=>pm[i]==null);if(f<0)return;u.pl=f}
  for(const k in pm)if(pm[k]===j)delete pm[k];
  pm[u.pl]=j;u.pl=null;for(let i=0;i<n;i++)if(pm[i]==null){u.pl=i;break}
  render();
}
// tahta: eşleştirme
function bPairHTML(m,rev){
  const q=H.q;
  if(rev&&q&&q.L&&q.rk)return `<div class="bpair rv">${q.L.map((l,i)=>`<div class="bpr"><span class="bp l">${esc(l)}</span><b>↔</b><span class="bp r">${esc(q.R[q.rk.indexOf(i)])}</span></div>`).join('')}</div>`;
  return `<div class="bpair"><div class="bpc">${m.L.map((l,i)=>`<span class="bp l"><i>${i+1}</i>${esc(l)}</span>`).join('')}</div><div class="bpc">${m.R.map(r=>`<span class="bp r">${esc(r)}</span>`).join('')}</div></div>`;
}
// soru resmi: tahtada görünür; telefona gönderilmez (yerine "tahtaya bak" işareti)
const prImgH=o=>o&&o.img?`<div class="qimg"><img src="${esc(o.img)}" alt=""></div>`:(o&&o.im?`<div class="qimn">📺 👀</div>`:'');
function phoneQ(m){if(!m||!m.pr||!m.pr.img)return m;return Object.assign({},m,{pr:Object.assign({},m.pr,{img:'',im:1})})}

// ---- kayıt / yükleme ----
function ozMeta(doc){return{n:ozTx(doc.n)||'Adsız quiz',e:doc.e||'📝',d:ozTx(doc.d),c:doc.items.length,q:doc.items.filter(it=>OZT[it.k]&&!ozStepG(OZT[it.k].g)&&!ozErr(it)).length,up:doc.up||0,de:doc.de?1:0}}
function ozReg(id,meta){
  const qid='oz-'+id;let q=QUIZZES.find(x=>x.id===qid);
  if(!q){q={id:qid,folder:'olustur',oz:id,lesson:1,off:1,topics:null,build:()=>ozSteps(OZ.docs[id])};QUIZZES.push(q)}
  Object.assign(q,{e:meta.e||'📝',n:meta.n||'Adsız quiz',d:(meta.q!=null?meta.q+' soru':'')+(meta.c&&meta.q!=null&&meta.c>meta.q?' · '+(meta.c-meta.q)+' ekran':''),de:meta.de?1:0});
  return q;
}
async function ozLoadIx(){
  if(OZ.busy)return;
  if(!ozOK()||!TQ.code||!window.FBX){OZ.err='Oluştur bölümü için öğretmen girişi gerekiyor.';return}
  OZ.busy=true;OZ.err='';
  try{const r=await FBX.get(ozBase()+'/ix');OZ.ix=r&&typeof r==='object'?r:{};Object.keys(OZ.ix).forEach(id=>ozReg(id,OZ.ix[id]||{}))}
  catch(e){OZ.err='Liste alınamadı ('+(e&&e.message||e)+'). İnterneti ve öğretmen girişini kontrol et.'}
  OZ.busy=false;
  if(MODE==='home'&&!TPN.on&&!LIB.qd)render();
  ozRoute();
}
// sayfa #olustur/oz-… adresiyle yenilendiyse quiz yüklenince konu sayfasını aç
function ozRoute(){
  const m=String(location.hash).match(/^#\/?olustur\/oz-([a-z0-9]+)(\/canli)?$/);
  if(!m||MODE!=='home'||LIB.qd||!OZ.ix||!OZ.ix[m[1]])return;
  ozLoadDoc(m[1]).then(()=>{if(MODE==='home'&&!LIB.qd){applyRoute(location.hash);render()}}).catch(()=>{});
}
async function ozLoadDoc(id){
  if(OZ.docs[id])return OZ.docs[id];
  const s=await FBX.get(ozBase()+'/doc/'+id);
  const d=typeof s==='string'?JSON.parse(s):s;
  if(!d||!Array.isArray(d.items))throw new Error('Quiz bulunamadı');
  OZ.docs[id]=d;return d;
}
async function ozPut(doc){
  const s=JSON.stringify(doc);
  if(s.length>9e6)throw new Error('quiz çok büyük ('+(s.length/1e6).toFixed(1)+' MB). Birkaç resmi kaldır.');
  const r=await FBX.put(ozBase()+'/doc/'+doc.id,s);if(!r.ok)throw new Error('http '+r.status);
  const meta=ozMeta(doc);
  const r2=await FBX.put(ozBase()+'/ix/'+doc.id,meta);if(!r2.ok)throw new Error('http '+r2.status);
  OZ.docs[doc.id]=ozClone(doc);(OZ.ix||(OZ.ix={}))[doc.id]=meta;ozReg(doc.id,meta);
}
async function ozOpen(id){
  if(OZ.loading)return;OZ.loading=id;render();
  try{await ozLoadDoc(id);OZ.loading='';qdOpen('oz-'+id)}
  catch(e){OZ.loading='';toast('Açılamadı: '+(e&&e.message||e));render()}
}
async function ozCopy(id){
  try{const d=ozClone(await ozLoadDoc(id));d.id=ozUid();d.n=(ozTx(d.n)||'Adsız quiz')+' (kopya)';d.at=d.up=Date.now();d.items.forEach(it=>{it.id=ozUid()});await ozPut(d);toast('Kopyası oluşturuldu');render()}
  catch(e){toast('Kopyalanamadı: '+(e&&e.message||e))}
}
async function ozDel(id){
  if(OZ.arm!==id||Date.now()-OZ.armT>4000){OZ.arm=id;OZ.armT=Date.now();render();setTimeout(()=>{if(OZ.arm===id&&Date.now()-OZ.armT>=4000){OZ.arm='';if(MODE==='home'&&LIB.open==='olustur')render()}},4100);return}
  OZ.arm='';
  try{const r=await FBX.del(ozBase()+'/doc/'+id),r2=await FBX.del(ozBase()+'/ix/'+id);if(!r.ok||!r2.ok)throw new Error('http '+(r.ok?r2.status:r.status));
    if(OZ.ix)delete OZ.ix[id];delete OZ.docs[id];const k=QUIZZES.findIndex(x=>x.id==='oz-'+id);if(k>=0)QUIZZES.splice(k,1);toast('Silindi');render()}
  catch(e){toast('Silinemedi: '+(e&&e.message||e))}
}
const ozAgo=t=>{if(!t)return '';const s=(Date.now()-t)/1000;if(s<90)return 'az önce';if(s<3600)return Math.round(s/60)+' dk önce';if(s<86400)return Math.round(s/3600)+' sa önce';const d=new Date(t);return pad2(d.getDate())+'.'+pad2(d.getMonth()+1)+'.'+d.getFullYear()};

// ---- liste sayfası ----
function ozListHTML(){
  if(!OZ.ix&&!OZ.busy&&!OZ.err)setTimeout(ozLoadIx,0);
  const L=OZ.ix?Object.keys(OZ.ix).map(id=>Object.assign({id},OZ.ix[id])).sort((a,b)=>(b.up||0)-(a.up||0)):[];
  const card=x=>`<div class="ozc${OZ.loading===x.id?' ld':''}"><button class="ozc-m" data-a="ozopen" data-id="${esc(x.id)}"><span class="ozc-e">${esc(x.e||'📝')}</span><span class="ozc-n">${esc(x.n||'Adsız quiz')}</span><span class="ozc-k">${x.q!=null?x.q+' soru':''}${x.c>x.q?' · '+(x.c-x.q)+' ekran':''}${x.up?' · '+ozAgo(x.up):''}</span>${OZ.loading===x.id?'<span class="ozc-l">Açılıyor…</span>':''}</button>
    <div class="ozc-b"><button data-a="ozedit" data-id="${esc(x.id)}">✏️ Düzenle</button><button data-a="ozcopy" data-id="${esc(x.id)}" title="Kopyasını oluştur">⧉</button><button class="${OZ.arm===x.id?'warn':''}" data-a="ozdel" data-id="${esc(x.id)}" title="Sil">${OZ.arm===x.id?'Silinsin mi?':'🗑'}</button></div></div>`;
  const body=OZ.err?`<div class="oz-er">${esc(OZ.err)} <button class="btn ghost" data-a="ozrl">Tekrar dene</button></div>`
    :(!OZ.ix?`<div class="oz-ld"><div class="spin"></div></div>`
    :(L.length?`<div class="oz-lh">Oluşturduklarım · ${L.length}</div><div class="oz-grid">${L.map(card).join('')}</div>`
    :`<div class="fo-empty"><div class="fo-ei">✏️</div><div class="fo-et">Henüz bir şey oluşturmadın</div><div class="fo-es">“Yeni oluştur”a bas; soru ve slayt ekle, kaydet. Burada durur, konu sayfasından canlı sunulur.</div></div>`));
  return `<div class="fo-page oz-pg"><div class="fo-head"><button class="btn ghost" data-a="lback">← Geri</button><div class="fo-title"><span class="fo-e">✏️</span> Oluştur</div><span class="fo-sp"></span></div>
  <button class="oz-nb" data-a="oznew"><b>＋</b><span><strong>Yeni oluştur</strong><small>Quiz, slayt, anket, eşleştirme… hepsi bir arada</small></span></button>
  ${body}</div>`;
}

// ===================== EDİTÖR =====================
async function ozEdit(id){
  if(!ozOK()){toast('Önce öğretmen girişi yap');return}
  let doc;
  if(id){try{doc=ozClone(await ozLoadDoc(id))}catch(e){toast('Açılamadı: '+(e&&e.message||e));return}}
  else doc={id:ozUid(),v:1,n:'',d:'',e:'📝',de:0,tts:1,at:Date.now(),up:0,items:[ozNew('quiz',0)]};
  let dr=null;try{dr=JSON.parse(localStorage.getItem('oz.dr.'+doc.id)||'null')}catch(e){}
  OZ.ed={doc,cur:0,dirty:false,st:'',stc:'',mod:null,isNew:!id,draft:(dr&&Array.isArray(dr.items)&&(dr.sv||0)>(doc.up||0))?dr:null,arm:-1,ft:null,drag:-1};
  ozShow();
}
function ozShow(){
  let o=document.getElementById('oz');
  if(!o){o=document.createElement('div');o.id='oz';document.body.appendChild(o);ozBind(o)}
  o.style.display='';document.documentElement.classList.add('ozon');ozDraw();
}
function ozHide(){const o=document.getElementById('oz');if(o)o.style.display='none';document.documentElement.classList.remove('ozon')}
function ozClose(force){
  const E=OZ.ed;if(!E)return ozHide();
  if(E.dirty&&!force){E.mod='close';ozDraw();return}
  try{localStorage.removeItem('oz.dr.'+E.doc.id)}catch(e){}
  OZ.ed=null;ozHide();
  if(MODE==='home'){if(LIB.qd&&LIB.qd.q&&LIB.qd.q.oz){const v=qdMake(LIB.qd.id);if(v){LIB.qd=v}else LIB.qd=null}render()}
}
const ozCur=()=>OZ.ed&&OZ.ed.doc.items[OZ.ed.cur];
function ozDirty(){
  const E=OZ.ed;if(!E)return;E.dirty=true;E.st='Kaydedilmedi';E.stc='';
  const s=document.getElementById('oz-st');if(s){s.textContent=E.st;s.className='oz-st'}
  clearTimeout(E.dt);E.dt=setTimeout(()=>{if(OZ.ed!==E)return;try{localStorage.setItem('oz.dr.'+E.doc.id,JSON.stringify(Object.assign({},E.doc,{sv:Date.now()})))}catch(e){}},1500);
}
function ozSetPath(o,path,v){const p=path.split('.');let x=o;for(let i=0;i<p.length-1;i++){x=x[/^\d+$/.test(p[i])?+p[i]:p[i]];if(x==null)return}x[p[p.length-1]]=v}
function ozGetPath(o,path){return path.split('.').reduce((x,k)=>x==null?x:x[k],o)}

// ---- çizim ----
function ozDraw(){
  const o=document.getElementById('oz'),E=OZ.ed;if(!o||!E)return;
  const a=document.activeElement,fk=a&&o.contains(a)?(a.dataset.f?'f:'+a.dataset.f:(a.dataset.d?'d:'+a.dataset.d:'')):'';
  let ss=null,se=null;try{if(fk&&a.selectionStart!=null){ss=a.selectionStart;se=a.selectionEnd}}catch(e){}
  const sc={};o.querySelectorAll('[data-keep]').forEach(x=>{sc[x.dataset.keep]=x.scrollTop});
  if(E.cur>=E.doc.items.length)E.cur=Math.max(0,E.doc.items.length-1);
  o.innerHTML=ozTopHTML()+`<div class="oz-body">${ozSideHTML()}<div class="oz-main" data-keep="main">${ozMainHTML()}</div><div class="oz-rt" data-keep="rt">${ozPanelHTML()}</div></div>${ozModHTML()}<input type="file" id="oz-file" accept="image/*" hidden>`;
  o.querySelectorAll('[data-keep]').forEach(x=>{if(sc[x.dataset.keep])x.scrollTop=sc[x.dataset.keep]});
  if(fk){const [t,k]=[fk.slice(0,1),fk.slice(2)];const el=o.querySelector(t==='f'?`[data-f="${CSS.escape(k)}"]`:`[data-d="${CSS.escape(k)}"]`);if(el){try{el.focus({preventScroll:true});if(ss!=null&&el.setSelectionRange)el.setSelectionRange(ss,se)}catch(e){}}}
  const cur=o.querySelector('.oz-it.on');if(cur&&E.scrollSide){E.scrollSide=0;cur.scrollIntoView({block:'nearest'})}
}
function ozTopHTML(){
  const E=OZ.ed,d=E.doc;
  return `<div class="oz-top"><div class="oz-lg">✏️ <b>Oluştur</b></div>
  <div class="oz-tw"><button class="oz-cov" data-z="set" title="Kapak emojisi">${esc(d.e||'📝')}</button><input class="oz-ti" data-d="n" maxlength="60" placeholder="Quiz adını yaz…" value="${esc(d.n||'')}"><button class="oz-tb" data-z="set">⚙️ Ayarlar</button></div>
  <span class="oz-sp"></span><span class="oz-st ${E.stc||''}" id="oz-st">${esc(E.st||'')}</span>
  <button class="oz-b2" data-z="pv">👁 Önizle</button><button class="oz-b2" data-z="close">Çık</button><button class="oz-b1" data-z="save"${E.saving?' disabled':''}>${E.saving?'Kaydediliyor…':'💾 Kaydet'}</button></div>
  ${E.draft?`<div class="oz-dr">💾 Bu quizin kaydedilmemiş bir taslağı var (${esc(ozAgo(E.draft.sv))}). <button data-z="drok">Taslağı geri yükle</button><button data-z="drno">Yok say</button></div>`:''}`;
}
function ozSideHTML(){
  const E=OZ.ed,its=E.doc.items;let qn=0;
  return `<div class="oz-side"><div class="oz-sl" data-keep="side">${its.map((it,i)=>{
    const T=OZT[it.k],err=ozErr(it),on=i===E.cur,isq=!ozStepG(T.g);if(isq)qn++;
    return `<div class="oz-it${on?' on':''}${err?' bad':''}" data-z="sel" data-i="${i}" draggable="true" data-di="${i}">
      <div class="oz-itn">${i+1}</div><div class="oz-itc"><div class="oz-itt">${T.e} ${esc(T.n)}${isq?'':' <small>· ekran</small>'}</div><div class="oz-itx" id="ozx${i}">${esc(ozLabel(it))||'<i>boş</i>'}</div></div>
      <div class="oz-ith">${ozThumb(it)}</div>${err?`<span class="oz-w" title="${esc(err)}">⚠</span>`:''}
      ${on?`<div class="oz-ita"><button data-z="mv" data-d="-1" title="Yukarı"${i?'':' disabled'}>▲</button><button data-z="mv" data-d="1" title="Aşağı"${i<its.length-1?'':' disabled'}>▼</button><button data-z="dup" title="Kopyala">⧉</button><button data-z="del" class="${E.arm===i?'warn':''}" title="Sil">${E.arm===i?'Sil?':'🗑'}</button></div>`:''}
    </div>`}).join('')}</div>
    <button class="oz-add" data-z="add">＋ Ekle</button><div class="oz-cnt">${qn} soru · ${its.length-qn} ekran</div></div>`;
}
// ---- orta tuval ----
function ozMediaBox(it,big){
  const m=it.m||{};
  if(m.img)return `<div class="oz-md has${big?' big':''}"><img src="${esc(m.img)}" alt=""><div class="oz-mdb"><button data-z="mup" data-t="m">🔄 Değiştir</button><button data-z="mrm" data-t="m">✕ Kaldır</button></div></div>`;
  if(m.e)return `<div class="oz-md has e${big?' big':''}"><span class="oz-mde">${esc(m.e)}</span><div class="oz-mdb"><button data-z="memo" data-t="m">😀 Değiştir</button><button data-z="mrm" data-t="m">✕ Kaldır</button></div></div>`;
  return `<div class="oz-md${big?' big':''}${it.mimg?' want':''}" data-drop="m"><div class="oz-mdi">🖼️</div><div class="oz-mdt">${it.mimg?'Resmi ekle':'Resim ya da emoji ekle (isteğe bağlı)'}</div><div class="oz-mdb"><button data-z="mup" data-t="m">⬆️ Resim yükle</button><button data-z="memo" data-t="m">😀 Emoji</button><button data-z="murl" data-t="m">🔗 Bağlantı</button></div><div class="oz-mdh">Resmi buraya sürükle ya da kopyalayıp <b>Ctrl+V</b> ile yapıştır</div></div>`;
}
function ozQBox(it,ph,rows){return `<div class="oz-qw"><textarea class="oz-q" data-f="q" rows="${rows||2}" maxlength="220" placeholder="${esc(it.ph||ph||'Sorunu yaz…')}">${esc(it.q||'')}</textarea></div>`}
function ozOptTiles(it,mode){
  const n=it.opts.length,poll=mode==='poll';
  return `<div class="oz-ans${n>4?' six':''}">${it.opts.map((o,i)=>`<div class="oz-a k${i}${o.ok&&!poll?' ok':''}">
    <span class="oz-sh">${OZSH[i]}</span>
    ${o.img?`<span class="oz-ai"><img src="${esc(o.img)}" alt=""><button data-z="mrm" data-t="opt:${i}" title="Resmi kaldır">✕</button></span>`:''}
    <input class="oz-ain" data-f="opts.${i}.w" maxlength="80" value="${esc(o.w||'')}" placeholder="${poll?'Seçenek':'Cevap'} ${i+1}${i>=2?' (isteğe bağlı)':''}">
    ${poll?'':`<button class="oz-ib" data-z="mup" data-t="opt:${i}" title="Şıkka resim ekle">🖼️</button><button class="oz-ck" data-z="ok" data-i="${i}" title="${o.ok?'Doğru cevap':'Doğru cevap olarak işaretle'}">${o.ok?'✓':''}</button>`}
    ${n>2?`<button class="oz-x" data-z="opt-" data-i="${i}" title="Sil">✕</button>`:''}
  </div>`).join('')}</div>${n<6?`<button class="oz-more" data-z="opt+">＋ ${poll?'Seçenek':'Şık'} ekle</button>`:''}`;
}
const ozHint=t=>`<div class="oz-hint">${t}</div>`;
const ozList=(arr,f,ph,max,add,rm,extra)=>`<div class="oz-ls">${arr.map((v,i)=>`<div class="oz-lr"><span class="oz-ln">${i+1}</span><input data-f="${f}.${i}" maxlength="80" value="${esc(v||'')}" placeholder="${esc(ph(i))}">${extra?extra(i):''}${arr.length>1?`<button class="oz-x2" data-z="${rm}" data-i="${i}" title="Sil">✕</button>`:''}</div>`).join('')}</div>${arr.length<max?`<button class="oz-more" data-z="${add}">＋ Ekle</button>`:''}`;
function ozMainHTML(){
  const E=OZ.ed,it=ozCur();
  if(!it)return `<div class="oz-cv"><div class="oz-empty"><div>📭</div><b>Henüz adım yok</b><button class="oz-b1" data-z="add">＋ İlk soruyu ekle</button></div></div>`;
  const err=ozErr(it),T=OZT[it.k];
  let b='';
  switch(it.k){
    case'quiz':b=ozQBox(it)+ozMediaBox(it)+ozOptTiles(it,'one')+ozHint('✓ ile doğru cevabı işaretle. Birden çok şıkkı doğru işaretlersen herhangi birini seçen doğru sayılır. Hepsinin seçilmesi gerekiyorsa türü <b>☑️ Çoklu seçim</b> yap.');break;
    case'multi':b=ozQBox(it)+ozMediaBox(it)+ozOptTiles(it,'multi')+ozHint('Doğru olan bütün şıkları ✓ ile işaretle. Öğrenci hepsini seçip yanlış olanı seçmezse doğru sayılır.');break;
    case'listen':b=`<div class="oz-say"><label>🔊 Tahtada okunacak Almanca metin</label><div class="oz-row"><input data-f="say" maxlength="120" value="${esc(it.say||'')}" placeholder="ör. der Apfel"><button class="oz-b2" data-z="say">▶ Dinle</button></div></div>`+ozQBox(it,'Yönerge (isteğe bağlı) · ör. Was hörst du?',1)+ozOptTiles(it,'one')+ozHint('Metin, soru tahtada açılınca Almanca okunur; tahtadaki “🔊 Tekrar dinle” ile tekrar çalınır.');break;
    case'tf':b=ozQBox(it,'Bir ifade yaz · ör. Der Apfel ist rot.')+ozMediaBox(it)+`<div class="oz-tf"><button class="oz-tfb t${it.ans?' ok':''}" data-z="tf" data-v="1"><span>✔</span>${E.doc.de?'Richtig':'Doğru'}${it.ans?'<i>✓</i>':''}</button><button class="oz-tfb f${!it.ans?' ok':''}" data-z="tf" data-v="0"><span>✘</span>${E.doc.de?'Falsch':'Yanlış'}${!it.ans?'<i>✓</i>':''}</button></div>`+ozHint('Doğru cevaba dokun.');break;
    case'type':b=ozQBox(it)+ozMediaBox(it)+`<div class="oz-sec"><label>✅ Kabul edilen cevaplar</label>${ozList(it.ans,'ans',i=>i?'Başka doğru yazım (isteğe bağlı)':'Doğru cevap',4,'ans+','ans-')}</div>`+ozHint('Büyük/küçük harf, ä = ae, ß = ss ve başta der/die/das farkı önemsenmez.');break;
    case'gap':b=`<div class="oz-qw"><textarea class="oz-q" data-f="q" rows="2" maxlength="220" placeholder="Cümleyi yaz, boşluk yerine ___ koy · ör. Ich ___ Ali.">${esc(it.q||'')}</textarea><button class="oz-gap" data-z="gapins" title="İmlecin olduğu yere boşluk koy">＋ Boşluk ___</button></div>`+ozMediaBox(it)+`<div class="oz-sec"><label>✅ Boşluğa gelecek kelime</label>${ozList(it.ans,'ans',i=>i?'Başka doğru yazım (isteğe bağlı)':'ör. heiße',4,'ans+','ans-')}</div>`+ozHint('Boşluğu üç alt çizgiyle (___) göster. Öğrenci yalnızca boşluğa geleni yazar.');break;
    case'order':b=ozQBox(it,'Yönerge (isteğe bağlı) · ör. Bilde einen Satz.',1)+ozMediaBox(it)+`<div class="oz-sec"><label>🧩 Parçalar · doğru sırayla yaz</label><div class="oz-row oz-split"><input id="oz-sent" maxlength="160" placeholder="Bütün cümleyi yaz, kelimelere ayırayım · ör. Ich spiele gern Fußball."><button class="oz-b2" data-z="split">✂️ Kelimelere ayır</button></div>${ozList(it.parts,'parts',i=>'Parça '+(i+1),10,'part+','part-',i=>`<button class="oz-x2" data-z="pmv" data-i="${i}" title="Yukarı"${i?'':' disabled'}>▲</button>`)}</div>`+ozHint('Öğrenciye parçalar karışık gelir; sırayla dokunarak doğru sırayı kurar.');break;
    case'scramble':{const w=ozTx(it.word).replace(/\s+/g,'');b=ozQBox(it,'Yönerge ya da ipucu (isteğe bağlı) · ör. Ein Tier.',1)+ozMediaBox(it)+`<div class="oz-sec"><label>🔠 Kelime</label><input class="oz-big" data-f="word" maxlength="16" value="${esc(it.word||'')}" placeholder="ör. Katze"></div><div class="oz-prev">${w?shuffle([...w]).map(c=>`<span>${esc(c)}</span>`).join(''):'<i>Harfler burada karışık görünecek</i>'}</div>`;break}
    case'pair':b=ozQBox(it,'Yönerge (isteğe bağlı) · ör. Verbinde.',1)+`<div class="oz-sec"><label>🔗 Çiftler · öğrenciye sağ sütun karışık gelir</label><div class="oz-pairs">${it.pairs.map((p,i)=>`<div class="oz-pr"><span class="oz-ln">${i+1}</span><input data-f="pairs.${i}.0" maxlength="40" value="${esc(p[0]||'')}" placeholder="Sol · ör. der Hund"><b>↔</b><input data-f="pairs.${i}.1" maxlength="40" value="${esc(p[1]||'')}" placeholder="Sağ · ör. köpek ya da 🐶">${it.pairs.length>2?`<button class="oz-x2" data-z="pair-" data-i="${i}">✕</button>`:''}</div>`).join('')}</div>${it.pairs.length<5?`<button class="oz-more" data-z="pair+">＋ Çift ekle</button>`:''}</div>`;break;
    case'art':b=`<div class="oz-sec"><label>Kelime (artikelsiz)</label><input class="oz-big" data-f="q" maxlength="30" value="${esc(it.q||'')}" placeholder="ör. Tisch"></div>`+ozMediaBox(it)+`<div class="oz-art">${['der','die','das'].map(a=>`<button class="oz-arb ${a}${it.ans===a?' ok':''}" data-z="art" data-v="${a}">${a}${it.ans===a?'<i>✓</i>':''}</button>`).join('')}</div>`+ozHint('Doğru artikele dokun.');break;
    case'slider':b=ozQBox(it,'Soruyu yaz · ör. Wie viele Tage hat eine Woche?')+ozMediaBox(it)+`<div class="oz-sl4"><label>En küçük<input data-f="min" type="number" value="${esc(it.min)}"></label><label>En büyük<input data-f="max" type="number" value="${esc(it.max)}"></label><label class="g">Doğru cevap<input data-f="ans" type="number" value="${esc(it.ans)}"></label><label>Tolerans ±<input data-f="tol" type="number" min="0" value="${esc(it.tol)}"></label><label>Birim<input data-f="unit" maxlength="12" value="${esc(it.unit||'')}" placeholder="ör. °C"></label></div>`+ozHint('Tolerans içindeki cevaplar tam puan alır; yaklaşan cevaplar kısmi puan alır. Yalnızca tam sayılar.');break;
    case'pin':b=ozQBox(it,'Soruyu yaz · ör. Wo ist der Hund?',1)+ozPinBox(it,true)+`<div class="oz-sl4"><label class="w">Doğru yer · cevapta görünür<input data-f="lab" maxlength="60" value="${esc(it.lab||'')}" placeholder="ör. Der Hund ist unter dem Tisch."></label><label>Hedef büyüklüğü<input data-f="r" data-rr="1" type="range" min="4" max="25" value="${esc(it.r||11)}"></label></div>`+ozHint('Resme tıklayarak doğru yeri seç. Yeşil dairenin içine dokunan doğru sayılır.');break;
    case'drop':b=ozQBox(it,'Soruyu yaz · ör. Wo möchtest du wohnen?',1)+ozPinBox(it,false)+ozHint('Öğrenciler resimde istedikleri yere işaret koyar; tahtada hepsi birlikte görünür. Puansız.');break;
    case'poll':b=ozQBox(it)+ozMediaBox(it)+ozOptTiles(it,'poll')+ozHint('Doğru cevap yok; sonuçlar tahtada çubuklarla görünür.');break;
    case'cloud':b=ozQBox(it,'Soruyu yaz · ör. Was isst du gern?')+ozMediaBox(it)+ozHint('Her öğrenci 1–3 kısa kelime yazar; tahtada kelime bulutu oluşur.');break;
    case'open':b=ozQBox(it,'Soruyu yaz · ör. Was machst du am Wochenende?')+ozMediaBox(it)+ozHint('Öğrenciler bir cümle yazar; cevaplar tahtada görünür.');break;
    case'brain':b=ozQBox(it,'Konuyu yaz · ör. Was kann man im Winter machen?')+ozMediaBox(it)+ozHint('Önce fikirler toplanır, sonra herkes en beğendiği 3 fikre oy verir.');break;
    case'scale':case'nps':b=ozQBox(it,'Soruyu yaz · ör. Wie gut kannst du die Zahlen?')+ozMediaBox(it)+`<div class="oz-sl4"><label class="w">${it.k==='scale'?'1':'0'} = <input data-f="lo" maxlength="24" value="${esc(it.lo||'')}"></label><label class="w">${it.k==='scale'?'5':'10'} = <input data-f="hi" maxlength="24" value="${esc(it.hi||'')}"></label></div><div class="oz-prev sc">${(it.k==='scale'?[1,2,3,4,5]:[0,1,2,3,4,5,6,7,8,9,10]).map(i=>`<span>${i}</span>`).join('')}</div>`;break;
    case'slide':b=ozSlideEd(it);break;
    case'cards':b=`<div class="oz-sec"><label>Başlık (isteğe bağlı)</label><input class="oz-big" data-f="title" maxlength="60" value="${esc(it.title||'')}" placeholder="ör. Tiere"></div><div class="oz-cards">${it.cards.map((c,i)=>`<div class="oz-card"><div class="oz-cp" data-drop="card:${i}">${/^(data:|https?:)/.test(c.p||'')?`<img src="${esc(c.p)}" alt=""><button class="oz-x" data-z="mrm" data-t="card:${i}">✕</button>`:`<input class="oz-ce" data-f="cards.${i}.p" maxlength="12" value="${esc(c.p||'')}" placeholder="😀"><button class="oz-ib" data-z="mup" data-t="card:${i}" title="Resim yükle">🖼️</button>`}</div><input class="oz-cw" data-f="cards.${i}.w" maxlength="40" value="${esc(c.w||'')}" placeholder="ör. der Hund"><input class="oz-cx" data-f="cards.${i}.x" maxlength="40" value="${esc(c.x||'')}" placeholder="küçük not (isteğe bağlı)">${it.cards.length>1?`<button class="oz-x" data-z="card-" data-i="${i}" title="Kartı sil">✕</button>`:''}</div>`).join('')}${it.cards.length<8?`<button class="oz-card add" data-z="card+">＋<small>Kart ekle</small></button>`:''}</div>`+ozHint('Kart resmine emoji yaz ya da 🖼️ ile resim yükle. der/die/das renkli görünür; tahtada karta dokununca kelime Almanca okunur.');break;
    case'dialog':b=`<div class="oz-sec"><label>Başlık (isteğe bağlı)</label><input class="oz-big" data-f="title" maxlength="60" value="${esc(it.title||'')}" placeholder="ör. Im Café"></div><div class="oz-dl">${it.lines.map((l,i)=>{const s=it.spk[l[0]]||it.spk[0];return `<div class="oz-dln${l[0]%2?' r':''}"><button class="oz-dsp" data-z="lspk" data-i="${i}" title="Konuşanı değiştir">${esc(s[0])}<small>${esc(s[1])}</small></button><input data-f="lines.${i}.1" maxlength="140" value="${esc(l[1]||'')}" placeholder="ör. Hallo! Wie *heißt* du?">${it.lines.length>1?`<button class="oz-x2" data-z="line-" data-i="${i}">✕</button>`:''}</div>`}).join('')}</div>${it.lines.length<12?`<button class="oz-more" data-z="line+">＋ Satır ekle</button>`:''}`+ozHint('Konuşanı değiştirmek için soldaki kişiye tıkla. Yeni kelimeyi *yıldızlar* arasına yazarsan tahtada sarı vurgulanır.');break;
    case'duell':{const L=dlgParse(it.lines);b=`<div class="oz-sec"><label>Başlık (isteğe bağlı)</label><input class="oz-big" data-f="title" maxlength="60" value="${esc(it.title||'')}" placeholder="ör. Kennenlernen"></div>
      <div class="oz-sec"><label>Sorular ve cevaplar · her satıra bir tane: <b>Frage? = Antwort.</b></label><textarea class="oz-dta" data-f="lines" rows="9" spellcheck="false" placeholder="Wie heißt du? = Ich heiße Anna.&#10;Wo wohnst du? = Ich wohne in Izmir.&#10;Wie alt bist du? = Ich bin elf Jahre alt.">${esc(it.lines||'')}</textarea><div class="oz-dtn">${L.length?`✓ ${L.length} soru okunuyor`:'Soru 2–9 kelime olmalı ve ? ile bitmeli. Yanlış şıklar diğer cevaplardan seçilir.'}</div></div>
      ${ozHint('Derste bu adıma gelince tahtada 💬 Dialog-Duell açılır. Öğrenciler ikişer eşleşir: biri karışık kelimeleri dizerek soruyu kurar, öteki cevabı seçer. Hata yapan elenir, son kalan şampiyon olur. Kimin kimle eşleştiği ve turlar tahtada görünür; bitince ders kaldığı yerden devam eder. En az 2 öğrenci gerekir.')}`;break}
    case'mola':b=`<div class="oz-mola"><div>☕</div><b>Mola</b><p>Tahtada 3 dakikalık mola sayacı açılır, sınıf mini oyunu oylar ve oynar; sonra ders kaldığı yerden devam eder. Telefonsuz modda sadece mola ekranı görünür.</p></div>`;break;
  }
  return `<div class="oz-cv k-${it.k}"><div class="oz-cvh"><span>${T.e} ${esc(T.n)}</span>${err?`<span class="oz-wn" id="oz-wn">⚠ ${esc(err)}</span>`:`<span class="oz-wn ok" id="oz-wn">✓ Hazır</span>`}</div>${b}</div>`;
}
function ozPinBox(it,tgt){
  if(!it.sc)return `<div class="oz-md big" data-drop="sc"><div class="oz-mdi">🖼️</div><div class="oz-mdt">Resim yükle</div><div class="oz-mdb"><button data-z="mup" data-t="sc">⬆️ Resim yükle</button></div><div class="oz-scn"><input id="oz-scn" maxlength="40" placeholder="ya da emojileri yaz: 🍎🍌🐶🐱"><button class="oz-b2" data-z="scn">🎨 Emojilerden resim yap</button></div><div class="oz-mdh">Resim 5:3 oranına sığdırılır. Sürükleyip bırakabilir ya da Ctrl+V ile yapıştırabilirsin.</div></div>`;
  return `<div class="oz-pin${tgt?' tg':''}"${tgt?' data-z="pinset"':''}><img src="${esc(it.sc)}" alt="" draggable="false">${tgt?`<i class="oz-tg" style="left:${+it.x}%;top:${(+it.y)/60*100}%;width:${(+it.r||11)*2}%"></i>`:''}</div><div class="oz-pinb"><button class="oz-b2" data-z="mup" data-t="sc">🔄 Resmi değiştir</button><button class="oz-b2" data-z="mrm" data-t="sc">✕ Kaldır</button></div>`;
}
function ozSlideEd(it){
  const lay=it.lay||'classic',ti=(ph,lab)=>`<div class="oz-sec"><label>${lab||'Başlık'}</label><input class="oz-big" data-f="title" maxlength="80" value="${esc(it.title||'')}" placeholder="${esc(ph)}"></div>`;
  const tx=(ph,lab,r)=>`<div class="oz-sec"><label>${lab}</label><textarea class="oz-tx" data-f="text" rows="${r||4}" maxlength="600" placeholder="${esc(ph)}">${esc(it.text||'')}</textarea></div>`;
  let b='';
  if(lay==='title')b=ti('ör. Lektion 3: Meine Familie')+tx('Alt başlık (isteğe bağlı)','Alt başlık',2)+ozMediaBox(it);
  else if(lay==='bullets')b=ti('ör. Heute lernen wir …')+`<div class="oz-sec"><label>Maddeler · tahtada tıklanınca okunur</label>${ozList(it.items||[],'items',i=>'Madde '+(i+1),8,'bul+','bul-')}</div>`+ozMediaBox(it);
  else if(lay==='quote')b=tx('ör. Übung macht den Meister.','Alıntı',3)+ti('ör. Sprichwort','Kimden (isteğe bağlı)');
  else if(lay==='media')b=ozMediaBox(it,true)+ti('Alt yazı (isteğe bağlı)','Alt yazı')+tx('Kısa açıklama (isteğe bağlı)','Açıklama',2);
  else b=ti('ör. Das Wetter')+tx('Metni yaz… Satır atlamak için Enter. *kelime* sarı vurgulanır.','Metin')+ozMediaBox(it);
  return b+ozHint('Slaytta puan yok; telefonlarda “Tahtaya bak” görünür. *yıldız* arasındaki kelime sarı vurgulanır.');
}
// ---- sağ panel ----
function ozPanelHTML(){
  const E=OZ.ed,it=ozCur();if(!it)return '';
  const T=OZT[it.k],opt=(v,l,c)=>`<option value="${v}"${String(c)===String(v)?' selected':''}>${l}</option>`;
  const types=OZG.map(g=>`<optgroup label="${g[1]}">${Object.keys(OZT).filter(k=>OZT[k].g===g[0]).map(k=>opt(k,OZT[k].e+' '+OZT[k].n,it.k)).join('')}</optgroup>`).join('');
  let x='';
  if(it.k==='slide')x=`<label class="oz-pl">🧱 Düzen</label><div class="oz-lays">${OZLAY.map(l=>`<button class="oz-lay${(it.lay||'classic')===l[0]?' on':''}" data-z="lay" data-v="${l[0]}"><i class="ly-${l[0]}"><u></u><u></u><u></u></i><b>${l[1]}</b><small>${l[2]}</small></button>`).join('')}</div>`;
  if(it.k==='dialog')x=`<label class="oz-pl">🗣️ Konuşanlar</label>${it.spk.map((s,i)=>`<div class="oz-spk"><input class="oz-spe" data-f="spk.${i}.0" maxlength="8" value="${esc(s[0])}"><input data-f="spk.${i}.1" maxlength="14" value="${esc(s[1])}" placeholder="Ad">${it.spk.length>1?`<button class="oz-x2" data-z="spk-" data-i="${i}">✕</button>`:''}</div>`).join('')}${it.spk.length<3?`<button class="oz-more sm" data-z="spk+">＋ Konuşan ekle</button>`:''}<label class="oz-pl">👩‍🏫 Öğretmen notu (tahtanın altında)</label><textarea data-f="note" rows="3" maxlength="200" placeholder="ör. Önce dinleyin, sonra sorun: *heißt* ne demek?">${esc(it.note||'')}</textarea>`;
  return `<div class="oz-pn">
    <label class="oz-pl">Tür</label><select class="oz-sel" data-zc="k">${types}</select>
    <div class="oz-pd">${esc(T.d)}</div>
    ${!ozStepG(T.g)?`<label class="oz-pl">⏱ Süre</label><select class="oz-sel" data-f="T" data-n="1">${[...new Set(OZTIMES.concat(+it.T||[]))].sort((x,y)=>x-y).map(t=>opt(t,t<60?t+' saniye':(t%60?Math.floor(t/60)+' dk '+(t%60)+' sn':(t/60)+' dakika'),it.T)).join('')}</select>`:''}
    ${T.g==='k'?`<label class="oz-pl">⭐ Puan</label><select class="oz-sel" data-f="p" data-n="1">${opt(1,'Standart',it.p)}${opt(2,'Çift puan ×2',it.p)}${opt(0,'Puansız',it.p)}</select>`:''}
    ${x}
    ${it.k!=='mola'?`<label class="oz-pl">🏷️ Bölüm etiketi <small>(isteğe bağlı)</small></label><input class="oz-in" data-f="sg" maxlength="24" value="${esc(it.sg||'')}" placeholder="ör. Isınma · Wiederholung">`:''}
    ${T.g==='k'?`<label class="oz-pl">💡 Cevaptan sonra not <small>(isteğe bağlı)</small></label><textarea data-f="ex" rows="2" maxlength="160" placeholder="ör. Tisch → der: der Tisch">${esc(it.ex||'')}</textarea>`:''}
    <div class="oz-pf"><button data-z="dup">⧉ Kopyala</button><button data-z="del" class="${E.arm===E.cur?'warn':''}">${E.arm===E.cur?'Silinsin mi?':'🗑 Sil'}</button></div>
  </div>`;
}
// ---- pencereler ----
function ozModHTML(){
  const E=OZ.ed,d=E.doc;if(!E.mod)return '';
  let b='';
  if(E.mod==='pick'){
    b=`<div class="oz-mh"><b>Ne eklemek istersin?</b><button class="oz-mx" data-z="mclose">✕</button></div><div class="oz-pk">${OZG.map(g=>`<div class="oz-pg"><div class="oz-pgh">${g[1]} <small>${g[2]}</small></div><div class="oz-pgg">${OZPICK.filter(p=>OZT[p.base||p.k].g===g[0]).map(p=>{const T=OZT[p.base||p.k];return `<button class="oz-pi" data-z="pick" data-k="${p.k}"><span>${p.e||T.e}</span><b>${esc(p.n||T.n)}</b><small>${esc(p.d||T.d)}</small></button>`}).join('')}</div></div>`).join('')}</div>`;
  }else if(E.mod==='set'){
    b=`<div class="oz-mh"><b>⚙️ Quiz ayarları</b><button class="oz-mx" data-z="mclose">✕</button></div><div class="oz-set">
      ${E.need?`<div class="oz-er2">Kaydetmeden önce quize bir ad ver.</div>`:''}
      <label class="oz-pl">Ad</label><input class="oz-in" data-d="n" maxlength="60" value="${esc(d.n||'')}" placeholder="ör. Meine Familie · Tekrar">
      <label class="oz-pl">Açıklama <small>(konu sayfasında görünür)</small></label><textarea class="oz-in" data-d="d" rows="2" maxlength="160">${esc(d.d||'')}</textarea>
      <label class="oz-pl">Kapak emojisi</label><div class="oz-row"><input class="oz-in oz-ce" data-d="e" maxlength="8" value="${esc(d.e||'')}"><div class="oz-eg">${['📝','📘','🇩🇪','👨‍👩‍👧','🍎','🐶','🌦️','🧥','🏫','⏰','🔢','🎨','🎉','🧩','⭐','🚀'].map(e=>`<button data-z="cov" data-e="${e}">${e}</button>`).join('')}</div></div>
      <label class="oz-pl">Tahtadaki yazılar <small>(soru etiketleri, düğmeler)</small></label><div class="oz-seg"><button class="${d.de?'':'on'}" data-z="dset" data-k="de" data-v="0">🇹🇷 Türkçe</button><button class="${d.de?'on':''}" data-z="dset" data-k="de" data-v="1">🇩🇪 Almanca (Türkçesiz ders)</button></div>
      <label class="oz-pl">Sesli okuma</label><div class="oz-seg"><button class="${d.tts===0?'':'on'}" data-z="dset" data-k="tts" data-v="1">🔊 Cevaptan sonra doğru cevabı Almanca oku</button><button class="${d.tts===0?'on':''}" data-z="dset" data-k="tts" data-v="0">🔇 Okuma</button></div>
      <div class="oz-mf"><button class="oz-b1" data-z="${E.need?'save':'mclose'}">${E.need?'💾 Kaydet':'Tamam'}</button></div></div>`;
  }else if(E.mod==='emo'){
    b=`<div class="oz-mh"><b>😀 Emoji seç</b><button class="oz-mx" data-z="mclose">✕</button></div><div class="oz-set"><div class="oz-row"><input class="oz-in oz-ce" id="oz-emi" maxlength="12" placeholder="Yapıştır ya da yaz"><button class="oz-b1" data-z="emook">Ekle</button></div><div class="oz-emg">${OZEMO.map(e=>`<button data-z="emo" data-e="${e}">${e}</button>`).join('')}</div><div class="oz-hint">Windows’ta <b>Win + .</b> tuşlarıyla bütün emojiler açılır.</div></div>`;
  }else if(E.mod==='url'){
    b=`<div class="oz-mh"><b>🔗 Resim bağlantısı</b><button class="oz-mx" data-z="mclose">✕</button></div><div class="oz-set"><input class="oz-in" id="oz-url" maxlength="800" placeholder="https://…/resim.jpg"><div class="oz-hint">Okuldaki tahta bazı siteleri engelleyebilir. En güvenlisi resmi bilgisayara kaydedip “Resim yükle” ile eklemek.</div><div class="oz-mf"><button class="oz-b1" data-z="urlok">Ekle</button></div></div>`;
  }else if(E.mod==='close'){
    b=`<div class="oz-mh"><b>Kaydedilmemiş değişiklikler var</b><button class="oz-mx" data-z="mclose">✕</button></div><div class="oz-set"><p>Çıkmadan önce kaydetmek ister misin?</p><div class="oz-mf"><button class="oz-b2" data-z="mclose">Vazgeç</button><button class="oz-b2 warn" data-z="closeno">Kaydetmeden çık</button><button class="oz-b1" data-z="closesave">💾 Kaydet ve çık</button></div></div>`;
  }
  return `<div class="oz-mod" data-z="mback"><div class="oz-mb${E.mod==='pick'?' wide':''}">${b}</div></div>`;
}

// ---- olaylar ----
function ozBind(o){
  o.addEventListener('input',e=>{
    const t=e.target,E=OZ.ed;if(!E)return;
    if(t.dataset.d){E.doc[t.dataset.d]=t.value;ozDirty();if(t.dataset.d==='e'){const c=o.querySelector('.oz-cov');if(c)c.textContent=t.value||'📝'}if(t.dataset.d==='n'){o.querySelectorAll('[data-d="n"]').forEach(x=>{if(x!==t)x.value=t.value})}return}
    if(!t.dataset.f||t.tagName==='SELECT')return;
    const it=ozCur();if(!it)return;
    ozSetPath(it,t.dataset.f,t.type==='range'?+t.value:t.value);ozDirty();
    if(t.dataset.rr){const g=o.querySelector('.oz-tg');if(g)g.style.width=(+t.value*2)+'%';return}
    if(t.dataset.f==='lines'&&it.k==='duell'){const n=o.querySelector('.oz-dtn'),L=dlgParse(it.lines);if(n)n.textContent=L.length?'✓ '+L.length+' soru okunuyor':'Soru 2–9 kelime olmalı ve ? ile bitmeli. Yanlış şıklar diğer cevaplardan seçilir.'}
    if(t.dataset.f==='word'&&it.k==='scramble'){const pv=o.querySelector('.oz-prev'),w=ozTx(it.word).replace(/\s+/g,'');if(pv)pv.innerHTML=w?shuffle([...w]).map(c=>`<span>${esc(c)}</span>`).join(''):'<i>Harfler burada karışık görünecek</i>'}
    ozLite();
  });
  o.addEventListener('change',e=>{
    const t=e.target,E=OZ.ed;if(!E)return;
    if(t.id==='oz-file'){const f=t.files&&t.files[0];t.value='';if(f&&E.ft)ozPutFile(f,E.ft);return}
    if(t.dataset.zc==='k'){const it=ozCur();if(it&&t.value!==it.k){E.doc.items[E.cur]=ozConvert(it,t.value);ozDirty();ozDraw()}return}
    if(t.tagName==='SELECT'&&t.dataset.f){const it=ozCur();if(!it)return;ozSetPath(it,t.dataset.f,t.dataset.n?+t.value:t.value);ozDirty();ozDraw()}
  });
  o.addEventListener('click',e=>{
    const el=e.target.closest('[data-z]');if(!el||el.disabled||!o.contains(el))return;
    if(el.dataset.z==='mback'&&e.target!==el)return;
    ozAct(el.dataset.z,el,e);
  });
  o.addEventListener('keydown',e=>{
    if(!OZ.ed)return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();ozSave();return}
    if(e.key==='Escape'&&OZ.ed.mod){e.preventDefault();OZ.ed.mod=null;OZ.ed.need=0;ozDraw();return}
    if(e.key==='Enter'&&e.target.id==='oz-sent'){e.preventDefault();ozAct('split');return}
    if(e.key==='Enter'&&e.target.id==='oz-emi'){e.preventDefault();ozAct('emook');return}
    if(e.key==='Enter'&&e.target.id==='oz-url'){e.preventDefault();ozAct('urlok');return}
    if(e.key==='Enter'&&e.target.id==='oz-scn'){e.preventDefault();ozAct('scn');return}
  });
  o.addEventListener('paste',e=>{
    const E=OZ.ed;if(!E||!e.clipboardData)return;
    const f=[...(e.clipboardData.files||[])].find(x=>/^image\//.test(x.type));if(!f)return;
    e.preventDefault();const it=ozCur();if(!it)return;
    ozPutFile(f,(it.k==='pin'||it.k==='drop')?'sc':'m');
  });
  o.addEventListener('dragstart',e=>{const it=e.target.closest&&e.target.closest('.oz-it');if(!it||!OZ.ed)return;OZ.ed.drag=+it.dataset.di;try{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','oz')}catch(x){}});
  o.addEventListener('dragover',e=>{const E=OZ.ed;if(!E)return;const it=e.target.closest&&e.target.closest('.oz-it'),dz=e.target.closest&&e.target.closest('[data-drop]');
    if((it&&E.drag>=0)||(dz&&e.dataTransfer&&[...(e.dataTransfer.types||[])].includes('Files'))){e.preventDefault();o.querySelectorAll('.dov').forEach(x=>x.classList.remove('dov'));(it||dz).classList.add('dov')}});
  o.addEventListener('dragleave',e=>{const x=e.target.closest&&e.target.closest('.dov');if(x&&!x.contains(e.relatedTarget))x.classList.remove('dov')});
  o.addEventListener('drop',e=>{
    const E=OZ.ed;if(!E)return;o.querySelectorAll('.dov').forEach(x=>x.classList.remove('dov'));
    const it=e.target.closest&&e.target.closest('.oz-it');
    if(it&&E.drag>=0){e.preventDefault();const to=+it.dataset.di,fr=E.drag;E.drag=-1;if(to!==fr){const a=E.doc.items,[x]=a.splice(fr,1);a.splice(to,0,x);E.cur=to;ozDirty();ozDraw()}return}
    const dz=e.target.closest&&e.target.closest('[data-drop]');const f=e.dataTransfer&&[...(e.dataTransfer.files||[])].find(x=>/^image\//.test(x.type));
    if(dz&&f){e.preventDefault();ozPutFile(f,dz.dataset.drop)}else if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length)e.preventDefault();
  });
  o.addEventListener('dragend',()=>{if(OZ.ed)OZ.ed.drag=-1;o.querySelectorAll('.dov').forEach(x=>x.classList.remove('dov'))});
}
// yazarken sadece küçük yerler güncellenir (odak kaybolmasın)
function ozLite(){
  const E=OZ.ed,it=ozCur(),o=document.getElementById('oz');if(!E||!it||!o)return;
  const x=o.querySelector('#ozx'+E.cur);if(x)x.innerHTML=esc(ozLabel(it))||'<i>boş</i>';
  const err=ozErr(it),row=o.querySelector('.oz-it.on');
  if(row){row.classList.toggle('bad',!!err);let w=row.querySelector('.oz-w');if(err&&!w){w=document.createElement('span');w.className='oz-w';w.textContent='⚠';row.insertBefore(w,row.querySelector('.oz-ita'))}if(w){if(err)w.title=err;else w.remove()}}
  const wn=o.querySelector('#oz-wn');if(wn){wn.className='oz-wn'+(err?'':' ok');wn.textContent=err?'⚠ '+err:'✓ Hazır'}
}
function ozAct(z,el,ev){
  const E=OZ.ed;if(!E)return;const d=(el&&el.dataset)||{},it=ozCur(),its=E.doc.items;
  const redraw=()=>{ozDirty();ozDraw()};
  if(z!=='del')E.arm=-1;
  switch(z){
    case'add':E.mod='pick';ozDraw();break;
    case'pick':{const n=ozNew(d.k,E.doc.de);its.splice(E.cur+1,0,n);E.cur=its.length===1?0:E.cur+1;E.mod=null;E.scrollSide=1;redraw();setTimeout(()=>{const q=document.querySelector('#oz .oz-q,#oz .oz-big');if(q)q.focus()},30);break}
    case'sel':E.cur=+d.i;ozDraw();break;
    case'mv':{const to=E.cur+(+d.d);if(to<0||to>=its.length)break;const [x]=its.splice(E.cur,1);its.splice(to,0,x);E.cur=to;E.scrollSide=1;redraw();break}
    case'dup':{if(!it)break;const c=ozClone(it);c.id=ozUid();its.splice(E.cur+1,0,c);E.cur++;E.scrollSide=1;redraw();break}
    case'del':{if(!it)break;if(E.arm!==E.cur){E.arm=E.cur;ozDraw();setTimeout(()=>{if(OZ.ed===E&&E.arm>=0){E.arm=-1;ozDraw()}},4000);break}E.arm=-1;its.splice(E.cur,1);if(E.cur>=its.length)E.cur=its.length-1;if(E.cur<0)E.cur=0;redraw();break}
    case'ok':{const o=it.opts[+d.i];if(!o)break;if(o.ok)delete o.ok;else o.ok=1;redraw();break}
    case'opt+':if(it.opts.length<6){it.opts.push({w:''});redraw()}break;
    case'opt-':if(it.opts.length>2){it.opts.splice(+d.i,1);redraw()}break;
    case'tf':it.ans=+d.v;redraw();break;
    case'art':it.ans=d.v;redraw();break;
    case'ans+':if(it.ans.length<4){it.ans.push('');redraw()}break;
    case'ans-':if(it.ans.length>1){it.ans.splice(+d.i,1);redraw()}break;
    case'part+':if(it.parts.length<10){it.parts.push('');redraw()}break;
    case'part-':if(it.parts.length>1){it.parts.splice(+d.i,1);redraw()}break;
    case'pmv':{const i=+d.i;if(i>0){const p=it.parts;[p[i-1],p[i]]=[p[i],p[i-1]];redraw()}break}
    case'split':{const s=document.getElementById('oz-sent'),v=s?ozTx(s.value):'';if(!v)break;const w=v.split(/\s+/).filter(Boolean).slice(0,10);if(w.length<2){toast('En az iki kelime yaz');break}it.parts=w;redraw();break}
    case'pair+':if(it.pairs.length<5){it.pairs.push(['','']);redraw()}break;
    case'pair-':if(it.pairs.length>2){it.pairs.splice(+d.i,1);redraw()}break;
    case'bul+':if((it.items||[]).length<8){(it.items||(it.items=[])).push('');redraw()}break;
    case'bul-':if(it.items.length>1){it.items.splice(+d.i,1);redraw()}break;
    case'card+':if(it.cards.length<8){it.cards.push({p:'',w:'',x:''});redraw()}break;
    case'card-':if(it.cards.length>1){it.cards.splice(+d.i,1);redraw()}break;
    case'line+':if(it.lines.length<12){const l=it.lines[it.lines.length-1];it.lines.push([l?(l[0]+1)%it.spk.length:0,'']);redraw()}break;
    case'line-':if(it.lines.length>1){it.lines.splice(+d.i,1);redraw()}break;
    case'lspk':{const l=it.lines[+d.i];if(l){l[0]=(l[0]+1)%it.spk.length;redraw()}break}
    case'spk+':if(it.spk.length<3){it.spk.push(['👩','Mama']);redraw()}break;
    case'spk-':if(it.spk.length>1){const i=+d.i;it.spk.splice(i,1);it.lines.forEach(l=>{if(l[0]===i)l[0]=0;else if(l[0]>i)l[0]--});redraw()}break;
    case'lay':it.lay=d.v;redraw();break;
    case'gapins':{const t=document.querySelector('#oz .oz-q');if(!t)break;const a=t.selectionStart!=null?t.selectionStart:t.value.length,b=t.selectionEnd!=null?t.selectionEnd:a;const pre=t.value.slice(0,a),post=t.value.slice(b);const ins=(pre&&!/\s$/.test(pre)?' ':'')+'___'+(post&&!/^[\s.,!?]/.test(post)?' ':'');it.q=pre+ins+post;ozDirty();ozDraw();const t2=document.querySelector('#oz .oz-q');if(t2){t2.focus();const p=(pre+ins).length;t2.setSelectionRange(p,p)}break}
    case'say':{const t=ozTx(it.say);if(!t)break;const k=ST.set.voice;ST.set.voice=true;try{if(!voiceAvail())toast('Bu tarayıcıda Almanca ses bulunamadı');say(t)}finally{ST.set.voice=k}break}
    case'mup':{E.ft=d.t;const f=document.getElementById('oz-file');if(f)f.click();break}
    case'memo':E.ft=d.t;E.mod='emo';ozDraw();setTimeout(()=>{const i=document.getElementById('oz-emi');if(i)i.focus()},30);break;
    case'murl':E.ft=d.t;E.mod='url';ozDraw();setTimeout(()=>{const i=document.getElementById('oz-url');if(i)i.focus()},30);break;
    case'mrm':ozSetMedia(d.t,null);break;
    case'emo':ozSetMedia(E.ft,{e:d.e});E.mod=null;ozDraw();break;
    case'emook':{const v=ozTx((document.getElementById('oz-emi')||{}).value);if(!v)break;ozSetMedia(E.ft,{e:v});E.mod=null;ozDraw();break}
    case'urlok':{const v=ozTx((document.getElementById('oz-url')||{}).value);if(!/^https:\/\/\S+$/i.test(v)){toast('https:// ile başlayan bir resim bağlantısı yapıştır');break}ozSetMedia(E.ft,{img:v});E.mod=null;ozDraw();break}
    case'scn':{const v=ozTx((document.getElementById('oz-scn')||{}).value);const L=ozGraph(v).slice(0,9);if(!L.length){toast('Önce emojileri yaz');break}it.sc=ozEmoScene(L);redraw();break}
    case'pinset':{if(ev&&ev.target.closest('button'))break;const r=el.getBoundingClientRect();it.x=Math.round(Math.min(100,Math.max(0,(ev.clientX-r.left)/r.width*100))*10)/10;it.y=Math.round(Math.min(60,Math.max(0,(ev.clientY-r.top)/r.height*60))*10)/10;redraw();break}
    case'set':E.mod='set';E.need=0;ozDraw();break;
    case'cov':E.doc.e=d.e;redraw();break;
    case'dset':E.doc[d.k]=+d.v;redraw();break;
    case'mclose':E.mod=null;E.need=0;ozDraw();break;
    case'mback':E.mod=null;E.need=0;ozDraw();break;
    case'drok':E.doc=Object.assign(ozClone(E.draft),{up:E.doc.up});delete E.doc.sv;E.draft=null;E.cur=0;redraw();break;
    case'drno':E.draft=null;try{localStorage.removeItem('oz.dr.'+E.doc.id)}catch(e){}ozDraw();break;
    case'save':ozSave();break;
    case'close':ozClose(false);break;
    case'closeno':ozClose(true);break;
    case'closesave':ozSave().then(ok=>{if(ok)ozClose(true)});break;
    case'pv':ozPreview();break;
  }
}
function ozSetMedia(t,v){
  const E=OZ.ed,it=ozCur();if(!E||!it||!t)return;
  if(t==='m'){it.m=v||{}}
  else if(t==='sc'){it.sc=v&&v.img||''}
  else if(t.indexOf('opt:')===0){const o=it.opts[+t.slice(4)];if(o){if(v&&v.img)o.img=v.img;else if(v&&v.e)o.w=((o.w||'')+' '+v.e).trim();else delete o.img}}
  else if(t.indexOf('card:')===0){const c=it.cards[+t.slice(5)];if(c)c.p=v?(v.img||v.e||''):''}
  ozDirty();ozDraw();
}
async function ozPutFile(f,t){
  const E=OZ.ed;if(!E)return;
  const mode=t==='sc'?'pin':(t==='m'?'q':'o');
  E.st='Resim hazırlanıyor…';E.stc='';const s=document.getElementById('oz-st');if(s)s.textContent=E.st;
  try{const img=await ozImg(f,mode);if(OZ.ed!==E)return;ozSetMedia(t,{img})}
  catch(e){toast(String(e&&e.message||e));E.st='';ozDraw()}
}
// resim: küçültülür ve JPEG yapılır (veritabanında az yer tutsun, tahtada hızlı açılsın)
function ozLoadImg(src){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(new Error('Resim açılamadı'));im.src=src})}
async function ozImg(file,mode){
  if(!file||!/^image\//.test(file.type||''))throw new Error('Bu bir resim dosyası değil');
  const u=URL.createObjectURL(file);
  try{return ozPack(await ozLoadImg(u),mode)}finally{URL.revokeObjectURL(u)}
}
function ozPack(im,mode){
  const W=im.naturalWidth||im.width,Hh=im.naturalHeight||im.height,c=document.createElement('canvas'),x=c.getContext('2d');
  if(mode==='pin'){c.width=800;c.height=480;x.fillStyle='#ffffff';x.fillRect(0,0,800,480);const s=Math.min(800/W,480/Hh),w=W*s,h=Hh*s;x.drawImage(im,(800-w)/2,(480-h)/2,w,h)}
  else{const mx=mode==='o'?360:960,s=Math.min(1,mx/Math.max(W,Hh));c.width=Math.max(1,Math.round(W*s));c.height=Math.max(1,Math.round(Hh*s));x.fillStyle='#ffffff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height)}
  const lim=mode==='o'?45000:(mode==='pin'?130000:180000);let q=.82,d=c.toDataURL('image/jpeg',q);
  while(d.length>lim&&q>.35){q-=.12;d=c.toDataURL('image/jpeg',q)}
  return d;
}
const ozGraph=s=>{s=String(s||'').replace(/\s+/g,'');try{if(window.Intl&&Intl.Segmenter)return [...new Intl.Segmenter('tr',{granularity:'grapheme'}).segment(s)].map(x=>x.segment)}catch(e){}return Array.from(s)};
function ozEmoScene(L){
  const c=document.createElement('canvas');c.width=800;c.height=480;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,480);g.addColorStop(0,'#fef9c3');g.addColorStop(1,'#fde68a');x.fillStyle=g;x.fillRect(0,0,800,480);
  const cells=shuffle(CELLS).slice(0,L.length);x.textAlign='center';x.textBaseline='middle';x.font='104px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  L.forEach((e,i)=>{const p=cells[i];x.fillText(e,(p[0]+rnd(7)-3)/100*800,(p[1]+rnd(5)-2)/60*480)});
  return c.toDataURL('image/jpeg',.85);
}
async function ozSave(){
  const E=OZ.ed;if(!E||E.saving)return false;
  if(!ozTx(E.doc.n)){E.mod='set';E.need=1;ozDraw();setTimeout(()=>{const i=document.querySelector('#oz .oz-set [data-d="n"]');if(i)i.focus()},30);return false}
  E.need=0;if(E.mod==='set')E.mod=null;
  E.saving=true;E.st='Kaydediliyor…';E.stc='';ozDraw();
  const doc=E.doc;doc.up=Date.now();doc.v=1;
  try{
    await ozPut(doc);
    if(OZ.ed!==E)return true;
    E.saving=false;E.dirty=false;E.isNew=false;E.draft=null;try{localStorage.removeItem('oz.dr.'+doc.id)}catch(e){}
    const bad=doc.items.filter(ozErr).length;const t=new Date();
    E.st='✓ Kaydedildi '+pad2(t.getHours())+':'+pad2(t.getMinutes())+(bad?' · '+bad+' eksik adım oyunda atlanır ⚠':'');E.stc=bad?'warn':'ok';ozDraw();
    if(MODE==='home'&&LIB.open==='olustur'&&!LIB.qd)render();
    return true;
  }catch(e){
    if(OZ.ed!==E)return false;
    E.saving=false;E.st='Kaydedilemedi: '+(e&&e.message||e);E.stc='err';ozDraw();return false;
  }
}
function ozPreview(){
  const E=OZ.ed;if(!E)return;
  const doc=ozClone(E.doc),q={id:'oz-pv',folder:'olustur',oz:'',e:doc.e||'📝',n:ozTx(doc.n)||'Önizleme',lesson:1,de:doc.de?1:0,topics:null,build:()=>ozSteps(doc)};
  const steps=q.build(0);if(!steps.length){toast('Önizlenecek tamamlanmış adım yok (⚠ olanlar atlanır)');return}
  const cid=(ozCur()||{}).id;let i=steps.findIndex(s=>s._oz===cid);if(i<0)i=0;
  LIB.pv={id:'oz-pv',q,steps,i,noLive:1};OZ.pvBack=1;ozHide();
  if(MODE!=='home'){MODE='home'}
  render();
}
// sayfa kapanırken kaydedilmemiş değişiklik varsa uyar
window.addEventListener('beforeunload',e=>{if(OZ.ed&&OZ.ed.dirty){e.preventDefault();e.returnValue=''}});
// öğretmen girişi hazır olunca listeyi arka planda al (konu sayfası adresinden açılabilsin)
AUTH.ready.then(()=>{if(ozOK()&&TQ.code&&MODE==='home'&&/^#\/?olustur/.test(location.hash))ozLoadIx()});
// ===== OZ:END =====


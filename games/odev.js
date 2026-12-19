const gameLanguage=(()=>{
 const language=new URLSearchParams(location.search).get('ui');
 if(language==='de'||language==='tr')return language;
 try{return localStorage.getItem('hq.slg.lang')==='de'?'de':'tr'}catch(e){return 'tr'}})();
const uiText=(tr,de)=>gameLanguage==='de'?de:tr;
document.documentElement.lang=gameLanguage;
// Ev ödevi ortak motoru. Her ödev sayfası önce ODEV'i tanımlar, sonra bu dosyayı yükler:
//   const ODEV={id:'odev-6-u3-d1',ver:1,icon:'🌦️',title:'…',neu:['der Schneemann',…],
//               stages:[{e:'🌸',n:'Die Jahreszeiten',tasks:()=>[ mc(…), pic(…), ctx(…), … ]}, …]};
// Görev kurucuları: ctx (keşfet: küçük konuşma, puansız) · mc (seçmeli) · pic (kelime → resim) · tf (richtig/falsch)
//                   ord (sırala / cümle kur) · wr (yaz) · match (eşleştir).  Resim: PH, SW, EM, TX, WK.  Rastgele: sh, pick.
// Akış: etap haritası → etap (yanlışlar etabın sonunda tekrar sorulur) → sonuç. Puan yalnızca ilk denemeyi sayar.
// Kayıt: her cevaptan sonra üst sayfaya {hq:'hw-prog'} gider (yarıda kalan ödev kaldığı yerden açılır);
//        bitince {hq:'hw-done',score,total,wrong}. Site dışında tek başına açılırsa ilerleme bu cihazda (localStorage) tutulur.

// ---- rastgele (etap içeriği tohumdan üretilir: sayfa yeniden açılınca aynı sorular gelir) ----
let RND=Math.random;
function rng(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function sh(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(RND()*(i+1));const x=a[i];a[i]=a[j];a[j]=x}return a}
function pick(a){return a[Math.floor(RND()*a.length)]}

// ---- resim / uyaran ----
function PH(n,cap){return{ph:n,cap:cap||''}}            // fotoğraf (img/ph/<n>.jpg) + alt satır
function SW(hex,cap){return{sw:hex,cap:cap||''}}        // renk karesi
function EM(e,cap){return{emo:e,cap:cap||''}}           // büyük emoji
function TX(t){return{txt:t}}                           // büyük yazı ( _____ boşluk olur)
function WK(hl,cap){return{wk:hl||[],cap:cap||''}}      // hafta şeridi Mo…So, hl: vurgulanan günler (0–6)
function IM(src,cap,wide){return{im:src,cap:cap||'',wide:!!wide}}   // site resmi (ör. img/ch/emre.svg); wide: 8:5 hikâye karesi

// ---- görev kurucuları ----
function ctx(title,lines,stim){return{k:'ctx',title:title,lines:lines,stim:stim||null}}
function mc(task,stim,ans,wrong,o){return Object.assign({k:'mc',task:task,stim:stim,ans:ans,opts:sh([ans].concat(wrong)),key:ans},o||{})}
function pic(word,ans,wrong,o){return Object.assign({k:'pic',task:'Tippe auf das Bild 👆',word:word,ans:ans,opts:sh([ans].concat(wrong)),key:word},o||{})}
function tf(stim,satz,ans,fix,o){return Object.assign({k:'tf',task:'Richtig ✔ oder falsch ✘?',stim:stim,satz:satz,ans:!!ans,fix:fix||satz,key:fix||satz},o||{})}
function ord(task,stim,parts,o){
  o=o||{};const sep=o.sep||' ';let tiles=parts.map((w,i)=>i);
  for(let n=0;n<8;n++){tiles=sh(tiles);if(tiles.some((x,i)=>x!==i))break}
  const full=parts.join(sep)+(o.dot?'.':'');
  return Object.assign({k:'ord',task:task,stim:stim,parts:parts,tiles:tiles,full:full,key:full},o);
}
function wr(stim,answers,show,o){return Object.assign({k:'wr',task:'Schreib das Wort ✍️',stim:stim,answers:answers,show:show||answers[0],key:show||answers[0]},o||{})}
function match(pairs,o){const ix=pairs.map((p,i)=>i);return Object.assign({k:'match',task:'Verbinde 🔗',pairs:pairs,L:sh(ix),Rr:sh(ix),key:pairs.map(p=>p[1]).join(' · ')},o||{})}

(function(){
'use strict';
const O=window.ODEV||(typeof ODEV!=='undefined'?ODEV:null);if(!O)return;
const $=s=>document.querySelector(s);
document.body.insertAdjacentHTML('afterbegin',`<div id="top"><button id="home" hidden aria-label="${uiText('Etaplar','Etappen')}">‹</button><div id="bar"><i></i></div><div id="cnt"></div><button id="snd" aria-label="${uiText('Ses','Ton')}"></button></div><div id="app"><div class="load">…</div></div>`);
const app=$('#app');
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const P=n=>'../img/ph/'+n+'.jpg';
const SPK=Object.assign({M:['🧒','Max'],E:['👧','Elif'],A:['👩','Mama'],P:['👨','Papa']},O.spk||{});
const DAYS=['Mo','Di','Mi','Do','Fr','Sa','So'];
const NST=O.stages.length,VER=O.ver||1,LK='odev:'+O.id;
const IN=!!(window.parent&&window.parent!==window);
function post(m){try{if(IN)parent.postMessage(m,location.origin)}catch(e){}}

// ---- ses ----
let mute=false;try{mute=localStorage.getItem('odev.mute')==='1'}catch(e){}
const SS=window.speechSynthesis;let VO=null;
function pickVoice(){try{const v=SS.getVoices();VO=v.find(x=>/^de(-|_)DE/i.test(x.lang))||v.find(x=>/^de/i.test(x.lang))||null}catch(e){}}
if(SS){pickVoice();try{SS.onvoiceschanged=pickVoice}catch(e){}}
const sayTxt=t=>String(t||'').replace(/\*/g,'').replace(/_{3,}/g,' … ').replace(/[^\p{L}\p{N}\s.,!?:\-…]/gu,' ').replace(/\s+/g,' ').trim();
// Hazır ses dosyaları (sitedeki audio/index.json ve audio/s5/index.json — sitenin kendi sesleriyle aynı): varsa dosya çalar, yoksa tarayıcı sesi.
const audKey=t=>String(t||'').replace(/\u00AD/g,'').toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]+/gu,' ').replace(/\s+/g,' ').trim();
let AUD={},audEl=null;
try{fetch('../audio/index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(j=>{Object.assign(AUD,j||{})}).catch(()=>{})}catch(e){}
try{fetch('../audio/s5/index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(j=>{Object.values(j||{}).forEach(x=>{if(x&&x.f&&x.t){const k=audKey(x.t);if(!AUD[k])AUD[k]=x.f}})}).catch(()=>{})}catch(e){}
function sayTTS(t){if(!SS)return;try{SS.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';if(VO)u.voice=VO;u.rate=.88;SS.speak(u)}catch(e){}}
function say(t,force){if(mute&&!force)return;t=sayTxt(t);if(!/\p{L}/u.test(t))return;
  try{SS&&SS.cancel()}catch(e){}if(audEl){audEl.onerror=null;audEl.pause();audEl=null}
  const f=AUD[audKey(t)];
  if(f){try{const a=new Audio('../audio/'+f);audEl=a;a.onerror=()=>{if(audEl===a){audEl=null;sayTTS(t)}};const p=a.play();if(p&&p.catch)p.catch(()=>{if(audEl===a){audEl=null;sayTTS(t)}});return}catch(e){}}
  sayTTS(t)}
let AC=null;
function beep(ok){
  if(mute)return;
  try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime;
    (ok?[[660,0],[990,.09]]:[[196,0]]).forEach(x=>{const o=AC.createOscillator(),g=AC.createGain();o.type=ok?'sine':'triangle';o.frequency.value=x[0];
      g.gain.setValueAtTime(.0001,t+x[1]);g.gain.exponentialRampToValueAtTime(.1,t+x[1]+.012);g.gain.exponentialRampToValueAtTime(.0001,t+x[1]+(ok?.17:.3));
      o.connect(g);g.connect(AC.destination);o.start(t+x[1]);o.stop(t+x[1]+.36)})}catch(e){}
}
function sndDraw(){$('#snd').textContent=mute?'🔇':'🔊'}
sndDraw();

// ---- durum ----
let S=null,STG=[],INFO={},booted=false,view='',cur=null,phase=1,lock=false,X={},introShown=false,sent=false;
const fresh=()=>({v:1,c:VER,seed:(Math.random()*2147483647)|0,done:O.stages.map(()=>null),cur:null,w:[],fin:0,t:Date.now()});
function valid(s){
  if(!s||typeof s!=='object'||s.v!==1||s.c!==VER||!Number.isInteger(s.seed)||!Array.isArray(s.done)||s.done.length!==NST||!Array.isArray(s.w))return false;
  if(s.done.some(d=>d!==null&&!(d&&Number.isInteger(d.sc)&&Number.isInteger(d.n))))return false;
  const c=s.cur;if(c==null){s.cur=null;return true}
  return Number.isInteger(c.s)&&c.s>=0&&c.s<NST&&!s.done[c.s]&&Number.isInteger(c.i)&&c.i>=0&&Number.isInteger(c.sc)&&Array.isArray(c.r)&&Array.isArray(c.w);
}
function buildAll(){
  STG=O.stages.map((st,k)=>{RND=rng(S.seed+k*7919+1);let a=[];try{a=st.tasks()||[]}finally{RND=Math.random}return a});
  const c=S.cur;if(c){const n=STG[c.s].length;c.i=Math.min(c.i,n);c.r=c.r.filter(x=>Number.isInteger(x)&&x>=0&&x<n&&STG[c.s][x].k!=='ctx')}
}
const scored=t=>t.k!=='ctx';
const nSc=k=>STG[k].filter(scored).length;
function totals(){
  let done=0,score=0,total=0;
  for(let k=0;k<NST;k++){const n=nSc(k);total+=n;const d=S.done[k];
    if(d){done+=n;score+=Math.min(d.sc,n)}else if(S.cur&&S.cur.s===k){done+=STG[k].slice(0,S.cur.i).filter(scored).length;score+=S.cur.sc}}
  return{done:done,score:Math.min(score,done),total:Math.max(total,1)};
}
function save(flush){
  S.t=Date.now();
  if(IN){const T=totals();post({hq:'hw-prog',id:O.id,done:T.done,total:T.total,score:T.score,st:S,flush:!!flush})}
  else try{localStorage.setItem(LK,JSON.stringify(S))}catch(e){}
}
const bar=f=>{$('#bar i').style.width=Math.round(Math.max(0,Math.min(1,f))*100)+'%'};
const cnt=t=>{$('#cnt').textContent=t};
const stars=pc=>{const n=pc>=.9?3:pc>=.7?2:pc>=.4?1:0;return '⭐'.repeat(n)+'☆'.repeat(3-n)};
const uniq=a=>[...new Set(a)];

// ---- çizim yardımcıları ----
const gapH=t=>esc(t).replace(/_{3,}/g,'<u class="gp">&nbsp;</u>').replace(/\n/g,'<br>');
const mark=t=>esc(t).replace(/\*([^*]+)\*/g,'<mark>$1</mark>');
const wkHTML=hl=>`<div class="wk">${DAYS.map((d,i)=>`<span${hl.indexOf(i)>=0?' class="hl"':''}>${d}</span>`).join('')}</div>`;
function stimHTML(s,small){
  if(!s)return '';let h='';
  if(s.ph)h=`<img class="ph${small?' sm':''}" src="${P(s.ph)}" alt="">`;
  else if(s.im)h=`<img class="ph im${s.wide?' wd':''}${small?' sm':''}" src="../${esc(s.im)}" alt="">`;
  else if(s.sw)h=`<div class="sw" style="background:${esc(s.sw)}"></div>`;
  else if(s.emo)h=`<div class="emo${s.cap?' c':''}">${esc(s.emo)}</div>`;
  else if(s.txt)h=`<div class="txt">${gapH(s.txt)}</div>`;
  else if(s.wk)h=wkHTML(s.wk);
  if(s.cap)h+=`<div class="cap">${gapH(s.cap)}</div>`;
  return h;
}
const optPic=o=>o.indexOf('im:')===0?`<img class="im" src="../${esc(o.slice(3))}" alt="">`:o.indexOf('sw:')===0?`<i style="background:${esc(o.slice(3))}"></i>`:`<img src="${P(o.replace(/^ph:/,''))}" alt="">`;
const mtSide=x=>x.indexOf('im:')===0?`<img class="im" src="../${esc(x.slice(3))}" alt="">`:x.indexOf('ph:')===0?`<img src="${P(x.slice(3))}" alt="">`:x.indexOf('sw:')===0?`<i style="background:${esc(x.slice(3))}"></i>`:esc(x);
const FB='<div class="fb" id="fb"></div>';
function preload(t){if(!t)return;const a=[];if(t.stim&&t.stim.ph)a.push(t.stim.ph);(t.opts||[]).forEach(o=>{if(t.k==='pic'&&o.indexOf('sw:')!==0&&o.indexOf('im:')!==0)a.push(o.replace(/^ph:/,''))});(t.pairs||[]).forEach(p=>{if(p[0].indexOf('ph:')===0)a.push(p[0].slice(3))});a.forEach(n=>{try{new Image().src=P(n)}catch(e){}})}

// ---- harita ----
function map(){
  view='map';cur=null;introShown=false;
  const T=totals(),nx=S.done.findIndex(d=>!d),started=T.done>0||!!S.cur;
  $('#home').hidden=true;bar(T.done/T.total);cnt(started?T.done+' / '+T.total:'');
  const rows=O.stages.map((st,k)=>{
    const d=S.done[k],now=k===nx,n=nSc(k);
    const part=now&&S.cur&&S.cur.s===k?STG[k].slice(0,S.cur.i).filter(scored).length:0;
    return `<li class="${d?'done':now?'now':'lock'}"${now?' id="node"':''}><span class="nd">${d?'✔':now?esc(st.e):'🔒'}</span><b>${esc(st.n)}</b><small>${d?d.sc+' / '+d.n:now?(part?part+' / '+n+' ▶':'▶'):''}</small></li>`;
  }).join('');
  const dn=INFO.done&&INFO.done.total?`<p>${uiText('✅ Bitti · En iyi:','✅ Fertig · Rekord:')} ${esc(INFO.done.best)} / ${esc(INFO.done.total)}</p>`:'';
  app.innerHTML=`<div class="hd"><h1><span>${esc(O.icon||'📝')}</span>${esc(O.title)}</h1>${INFO.name?`<p class="hi">${uiText('Merhaba, ','Hallo, ')}${esc(INFO.name)}! 👋</p>`:''}<p>${uiText('Ödev · ','Hausaufgabe · ')}${NST}${uiText(' etap',' Etappen')}</p>${dn}</div>
  <ol class="path">${rows}</ol>
  <div class="foot"><button class="o big" id="go">${started?`${uiText('Devam et ▶','Weiter ▶')}`:uiText('Başla ▶','Los! ▶')}</button>
  <p class="hint">${!IN?uiText('💾 İlerlemen bu cihazda saklanır.','💾 Dein Fortschritt wird auf diesem Gerät gespeichert.'):INFO.sv?uiText('💾 İlerlemen kendiliğinden kaydedilir. Çıkıp sonra kaldığın yerden devam edebilirsin.','💾 Dein Fortschritt wird automatisch gespeichert. Du kannst später weitermachen.'):uiText('👀 Önizleme: ilerleme ve sonuç kaydedilmez.','👀 Vorschau: Fortschritt und Ergebnis werden nicht gespeichert.')}</p></div>`;
  preload(STG[nx>=0?nx:0][S.cur&&S.cur.s===nx?S.cur.i:0]);
}
function openStage(){
  const k=S.done.findIndex(d=>!d);if(k<0)return end(false);
  if(!S.cur||S.cur.s!==k)S.cur={s:k,i:0,sc:0,w:[],r:[]};
  view='task';introShown=false;show();
}

// ---- etap akışı ----
function show(){
  const c=S.cur,T=STG[c.s];
  if(c.i>=T.length){
    if(!c.r.length)return stageDone();
    if(!introShown){introShown=true;return interlude()}
    phase=2;cur=T[c.r[0]];
  }else{phase=1;cur=T[c.i]}
  draw(cur);
}
const taskTR={
 'Tippe auf das Bild 👆':'Resme dokun 👆','Tippe auf die Farbe 👆':'Renge dokun 👆','Verbinde 🔗':'Eşleştir 🔗',
 'Richtig ✔ oder falsch ✘?':'Doğru ✔ mu yanlış ✘ mı?', 'Schreib das Wort ✍️':'Kelimeyi yaz ✍️',
 'Baue den Satz.':'Cümleyi kur.', 'Baue den Satz. 👆':'Cümleyi kur. 👆','Ordne den Dialog. 👆':'Diyaloğu sırala. 👆',
 'Ordne die Monate. 1 → 2 → 3':'Ayları sırala. 1 → 2 → 3','Ordne die Tage. 1 → 2 → 3':'Günleri sırala. 1 → 2 → 3',
 'Hör zu! 👂 Was hörst du?':'Dinle! 👂 Ne duyuyorsun?', 'Hör zu! 👂 Wer sagt das?':'Dinle! 👂 Bunu kim söylüyor?',
 'Was passt?':'Hangisi uygun?','Was passt nicht? 🤔':'Hangisi uymuyor? 🤔'
};
function draw(t){
  lock=false;X={};view='task';
  const c=S.cur,T=STG[c.s];
  $('#home').hidden=false;
  if(phase===1){bar(c.i/T.length);cnt((c.i+1)+' / '+T.length)}else{bar(1);cnt('🔁 '+c.r.length)}
  let h='';
  if(t.k==='ctx'){
    const left=t.lines[0][0];
    h=`<div class="neu">${uiText('⭐ Sarı kelimeler yeni','⭐ Neue Wörter sind gelb')}</div>${t.title?`<div class="task">${esc(t.title)}</div>`:''}
    <div class="stage">${stimHTML(t.stim,true)}<div class="cx">${t.lines.map(l=>`<button class="cxl${l[0]===left?'':' r'}" data-say="${esc(sayTxt(l[1]))}"><span class="cxa">${SPK[l[0]][0]}<small>${SPK[l[0]][1]}</small></span><span class="cxb">${mark(l[1])}<i>🔊</i></span></button>`).join('')}</div></div>
    <div class="opts"><button class="o" id="cgo">${uiText('Devam et ▶','Weiter ▶')}</button></div>`;
  }else if(t.k==='mc'){
    h=`<div class="task">${esc(uiText(taskTR[t.task]||t.task,t.task))}</div><div class="stage">${stimHTML(t.stim)}${t.hear?`<button class="spk big" data-say="${esc(sayTxt(t.hear))}">${uiText('🔊 Dinle','🔊 Hören')}</button>`:''}</div>
    <div class="opts${t.two?' two':''}">${t.opts.map(o=>`<button class="o${t.two?' big':''}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>${FB}`;
  }else if(t.k==='pic'){
    h=`<div class="task">${esc(uiText(taskTR[t.task]||t.task,t.task))}</div><div class="word">${esc(t.word)} <button class="spk" data-say="${esc(sayTxt(t.word))}">🔊</button></div>
    <div class="opts pics">${t.opts.map(o=>`<button class="po${o.indexOf('sw:')===0?' sq':''}" data-v="${esc(o)}">${optPic(o)}</button>`).join('')}</div>${FB}`;
  }else if(t.k==='tf'){
    h=`<div class="task">${esc(uiText(taskTR[t.task]||t.task,t.task))}</div><div class="stage">${stimHTML(t.stim,true)}<div class="txt">„${esc(t.satz)}“</div></div>
    <div class="opts two"><button class="o big" data-tf="1">${uiText('✔ Doğru','✔ Richtig')}</button><button class="o big" data-tf="0">${uiText('✘ Yanlış','✘ Falsch')}</button></div>${FB}`;
  }else if(t.k==='ord'){
    X.built=[];
    h=`<div class="task">${esc(uiText(taskTR[t.task]||t.task,t.task))}</div><div class="stage">${stimHTML(t.stim,true)}<div class="built" id="built"></div><div class="tiles" id="tiles"></div></div>
    <div class="opts"><button class="o" id="chk" disabled>${uiText('✔ Tamam','✔ OK')}</button></div>${FB}`;
  }else if(t.k==='wr'){
    h=`<div class="task">${esc(uiText(taskTR[t.task]||t.task,t.task))}</div><div class="stage">${stimHTML(t.stim,true)}<input class="w" id="w" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="…" enterkeyhint="done">
    <div class="keys">${['ä','ö','ü','ß'].map(k=>`<button data-key="${k}">${k}</button>`).join('')}</div></div>
    <div class="opts"><button class="o" id="chk">${uiText('✔ Tamam','✔ OK')}</button></div>${FB}`;
  }else if(t.k==='match'){
    X.left=t.pairs.length;X.miss=0;X.bad=[];X.sel=null;
    let g='';for(let r=0;r<t.pairs.length;r++){const l=t.L[r],rr=t.Rr[r];g+=`<button data-ml="${l}">${mtSide(t.pairs[l][0])}</button><button data-mr="${rr}">${esc(t.pairs[rr][1])}</button>`}
    h=`<div class="task">${esc(uiText(taskTR[t.task]||t.task,t.task))}</div><div class="mt" id="mt">${g}</div>${FB}`;
  }
  app.innerHTML=h;app.scrollTop=0;
  if(t.k==='ord')ordDraw();
  if(t.hear)setTimeout(()=>{if(cur===t)say(t.hear)},350);
  preload(phase===1?T[c.i+1]:null);
}
function ordDraw(){
  const t=cur;
  $('#built').innerHTML=X.built.map((ti,n)=>`<button class="t" data-un="${n}">${esc(t.parts[ti])}</button>`).join('');
  $('#tiles').innerHTML=t.tiles.map(ti=>`<button class="t${X.built.indexOf(ti)>=0?' used':''}" data-ti="${ti}">${esc(t.parts[ti])}</button>`).join('');
  $('#chk').disabled=X.built.length!==t.parts.length;
}
const norm=s=>String(s||'').trim().toLowerCase().replace(/\u0307/g,'').replace(/\s+/g,' ').replace(/^(der|die|das|ein|eine|einen)\s+/,'');
const fold=s=>norm(s).replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss').replace(/ı/g,'i').replace(/ş/g,'s').replace(/ç/g,'c').replace(/ğ/g,'g').replace(/ae/g,'a').replace(/oe/g,'o').replace(/ue/g,'u');
function wrCheck(){
  const t=cur,w=$('#w'),v=norm(w.value);if(!v||lock)return;
  const exact=t.answers.some(a=>norm(a)===v),near=!exact&&t.answers.some(a=>fold(a)===fold(v));
  w.disabled=true;$('#chk').disabled=true;document.querySelectorAll('.keys button').forEach(b=>b.disabled=true);try{w.blur()}catch(e){}
  result(exact||near,near?'✍️ '+t.show:t.show,t.show);
}
// ok: doğru mu · detail: geri bildirimde gösterilen doğru cevap · sayText: seslendirilecek metin · keys: yanlış listesine yazılacaklar
function result(ok,detail,sayText,keys){
  if(lock)return;lock=true;
  const c=S.cur,t=cur;
  if(phase===1){if(ok)c.sc++;else{(keys&&keys.length?keys:[t.key]).forEach(k=>c.w.push(String(k).slice(0,48)));c.r.push(c.i)}c.i++}
  else{const ix=c.r.shift();if(!ok)c.r.push(ix)}
  save(false);
  const fb=$('#fb');fb.className='fb on '+(ok?'ok':'bad');
  fb.innerHTML=`<span>${ok?uiText('✔ Doğru!','✔ Richtig!')+(detail&&t.k!=='mc'&&t.k!=='pic'||t.fb?' <small>'+esc(t.fb||detail)+'</small>':''):'✘ '+esc(t.fb||detail||'')}</span><button id="nx">${uiText('Devam et ▶','Weiter ▶')}</button>`;
  beep(ok);if(sayText)setTimeout(()=>say(t.say||sayText),ok?260:380);
  if(phase===1)bar(c.i/STG[c.s].length);else cnt('🔁 '+c.r.length);
  try{$('#nx').focus({preventScroll:true})}catch(e){}
  try{fb.scrollIntoView({block:'nearest'})}catch(e){}
}
function interlude(){
  bar(1);cnt('🔁 '+S.cur.r.length);
  app.innerHTML=`<div class="card"><div class="ico">🔁</div><h1>${uiText('Tekrar deneyelim!','Noch einmal!')}</h1><p>${S.cur.r.length} ✘ → ✔</p><button class="o" id="nx">${uiText('Devam et ▶','Weiter ▶')}</button></div>`;
}
function stageDone(){
  const c=S.cur,k=c.s,n=nSc(k),st=O.stages[k];
  S.done[k]={sc:Math.min(c.sc,n),n:n};S.w=uniq(S.w.concat(c.w)).slice(-40);S.cur=null;
  if(S.done.every(Boolean)){S.fin=1;save(true);return end(true)}
  save(true);view='card';
  $('#home').hidden=true;const T=totals();bar(T.done/T.total);cnt(T.done+' / '+T.total);beep(true);
  app.innerHTML=`<div class="card"><div class="ico">${esc(st.e)}</div><h1>${uiText('Etap ','Etappe ')}${k+1} ✔</h1><div class="stars">${stars(S.done[k].sc/Math.max(n,1))}</div><div class="score">${S.done[k].sc} / ${n}</div><p>${esc(st.n)}</p><button class="o big" id="tomap">${uiText('Devam et ▶','Weiter ▶')}</button></div>`;
}
function end(send){
  view='end';cur=null;
  const T=totals(),w=uniq(S.w);
  $('#home').hidden=true;bar(1);cnt('✔');
  app.innerHTML=`<div class="card"><div class="ico">🎉</div><h1>${uiText('Bitti!','Fertig!')}</h1><div class="stars">${stars(T.score/T.total)}</div><div class="score">${T.score} / ${T.total}</div>
  ${w.length?`<p>${uiText('Tekrar çalış:','Übe noch:')}</p><div class="list">${w.slice(0,14).map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:uiText('<p>Hepsi doğru! 👏</p>','<p>Alles richtig! 👏</p>')}
  ${O.neu&&O.neu.length?`<p>${uiText('⭐ Yeni öğrendiklerin:','⭐ Neu gelernt:')}</p><div class="list nw">${O.neu.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:''}
  <button class="o sec" id="again">${uiText('🔁 Tekrarla','🔁 Nochmal')}</button>
  <p class="hint">${!IN?'':INFO.sv?uiText('✅ Sonucun öğretmenine gönderildi.','✅ Dein Ergebnis wurde an deine Lehrkraft gesendet.'):uiText('👀 Önizleme: sonuç kaydedilmedi.','👀 Vorschau: Das Ergebnis wurde nicht gespeichert.')}</p></div>`;
  if(send&&!sent){sent=true;INFO.done={best:Math.max(T.score,INFO.done&&+INFO.done.best||0),total:T.total};
    if(IN)post({hq:'hw-done',score:T.score,total:T.total,wrong:w.slice(0,40)});
    else try{localStorage.removeItem(LK)}catch(e){}
    if(!mute)setTimeout(()=>beep(true),200);
  }
}

// ---- olaylar ----
document.addEventListener('click',e=>{
  if(e.target.closest('#node')){openStage();return}
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.id==='snd'){mute=!mute;try{localStorage.setItem('odev.mute',mute?'1':'0')}catch(x){}if(mute)try{SS&&SS.cancel()}catch(x){}sndDraw();return}
  if(b.id==='home'){try{SS&&SS.cancel()}catch(x){}map();return}
  if(b.id==='go'){openStage();return}
  if(b.id==='tomap'){map();return}
  if(b.id==='again'){S=fresh();sent=false;buildAll();map();return}
  if(b.id==='nx'){show();return}
  if(b.dataset.say&&!b.dataset.v){say(b.dataset.say,true);return}
  const t=cur,c=S&&S.cur;if(!t||!c||view!=='task')return;
  if(b.id==='cgo'){if(phase===1)c.i++;save(false);show();return}
  if(lock)return;
  if(b.dataset.key){const w=$('#w');if(w&&!w.disabled){const s=w.selectionStart==null?w.value.length:w.selectionStart,en=w.selectionEnd==null?s:w.selectionEnd;w.value=w.value.slice(0,s)+b.dataset.key+w.value.slice(en);w.focus();try{w.setSelectionRange(s+1,s+1)}catch(x){}}return}
  if(b.dataset.ti!=null){const ti=+b.dataset.ti;if(X.built.indexOf(ti)<0){X.built.push(ti);ordDraw()}return}
  if(b.dataset.un!=null){X.built.splice(+b.dataset.un,1);ordDraw();return}
  if(b.id==='chk'){
    if(t.k==='wr'){wrCheck();return}
    const ok=X.built.every((ti,n)=>t.parts[ti]===t.parts[n]);
    $('#built').classList.add(ok?'ok':'bad');b.disabled=true;document.querySelectorAll('#tiles .t,#built .t').forEach(x=>x.disabled=true);
    result(ok,t.full,t.sayOff?'':t.full);return;
  }
  if(b.dataset.tf!=null){
    const pickd=b.dataset.tf==='1',ok=pickd===t.ans;
    document.querySelectorAll('.opts button').forEach(x=>{x.disabled=true;if((x.dataset.tf==='1')===t.ans)x.classList.add('ok')});
    if(!ok)b.classList.add('bad');
    result(ok,t.fix,t.fix);return;
  }
  if(b.dataset.ml!=null||b.dataset.mr!=null){
    if(b.classList.contains('ok'))return;
    const side=b.dataset.ml!=null?'l':'r',ix=+(side==='l'?b.dataset.ml:b.dataset.mr);
    if(!X.sel||X.sel.side===side){document.querySelectorAll('#mt .sel').forEach(x=>x.classList.remove('sel'));X.sel={side:side,ix:ix,el:b};b.classList.add('sel');return}
    const o=X.sel;X.sel=null;o.el.classList.remove('sel');
    const l=side==='l'?ix:o.ix,r=side==='r'?ix:o.ix;
    if(l===r){[b,o.el].forEach(x=>{x.classList.add('ok');x.disabled=true});X.left--;say(t.pairs[l][1]);
      if(X.left===0)result(X.miss<=1,X.miss<=1?'':X.miss+' Fehler 🔁',null,uniq(X.bad));
      else beep(true);
    }else{X.miss++;X.bad.push(t.pairs[l][1]);[b,o.el].forEach(x=>{x.classList.add('bad');setTimeout(()=>x.classList.remove('bad'),420)});beep(false)}
    return;
  }
  if(b.dataset.v!=null){
    const ok=b.dataset.v===t.ans;
    document.querySelectorAll('.opts button').forEach(x=>{x.disabled=true;if(x.dataset.v===t.ans)x.classList.add('ok')});
    if(!ok)b.classList.add('bad');
    const u=document.querySelector('u.gp');if(u){u.textContent=t.ans;if(ok)u.classList.add('ok')}
    if(t.k==='pic')result(ok,t.word,t.word);
    else result(ok,t.ans,/\p{L}{2}/u.test(t.say||t.ans)?(t.say||t.ans):'');
  }
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter')return;
  const nx=$('#nx');if(nx){e.preventDefault();nx.click();return}
  if(cur&&cur.k==='wr'&&view==='task'&&!lock){e.preventDefault();wrCheck()}
});

let DBG=/[?&]debug\b/.test(location.search);try{DBG=DBG||localStorage.getItem('odev.debug')==='1'}catch(e){}
if(DBG)window.__odev=()=>({cur:cur,S:S,STG:STG,phase:phase,view:view,lock:lock,X:X});   // otomatik test için
// ---- başlangıç: kayıtlı ilerleme varsa oradan devam ----
function boot(st,info){
  if(booted)return;booted=true;INFO=info||{};
  S=valid(st)?st:fresh();
  try{buildAll()}catch(e){S=fresh();buildAll()}
  if(S.fin||S.done.every(Boolean)){S.fin=1;end(true)}else map();
}
if(IN){
  window.addEventListener('message',e=>{
    try{
      if(e.origin!==location.origin||e.source!==window.parent)return;
      const m=e.data;if(!m||m.hq!=='hw-state'||m.id!==O.id)return;
      const info={name:m.name||'',sv:!!m.sv,done:m.done||null};
      if(!booted){boot(m.st,info);return}
      // cevap geç geldiyse ve öğrenci henüz başlamadıysa kayıtlı ilerlemeyi yine de al
      INFO=info;
      if(view==='map'&&!S.cur&&!S.done.some(Boolean)){if(valid(m.st)){S=m.st;try{buildAll()}catch(x){S=fresh();buildAll()}}
        if(S.fin||S.done.every(Boolean)){S.fin=1;end(true)}else map()}
    }catch(x){}
  });
  post({hq:'hw-state?',id:O.id});
  setTimeout(()=>boot(null,{}),3500);
}else{
  let st=null;try{st=JSON.parse(localStorage.getItem(LK)||'null')}catch(e){}
  boot(st,{});
}
})();

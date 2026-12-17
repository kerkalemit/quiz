// Lesezeit ortak motoru: her hikâye dosyası TITLE, TEXT, TEST ve G (sözlük) tanımlar, sonra bu dosyayı yükler.
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function tw(text){
  return String(text).split(/(\s+|[.,?!:;„“"]+)/).map(t=>{
    if(!t||/^\s+$/.test(t)||/^[.,?!:;„“"]+$/.test(t))return esc(t);
    const k=t.toLowerCase(),g=G[k];
    return g?`<span class="w${g[2]?' v':''}" data-k="${esc(k)}" data-t="${esc(t)}">${esc(t)}</span>`:esc(t);
  }).join('');
}
// ---- ses ----
const SS=window.speechSynthesis;let VO=null;
function pickVoice(){try{const v=SS.getVoices();VO=v.find(x=>/^de(-|_)DE/i.test(x.lang))||v.find(x=>/^de/i.test(x.lang))||null}catch(e){}}
if(SS){pickVoice();SS.onvoiceschanged=pickVoice}
function say(t,rate){if(!SS)return;try{SS.cancel()}catch(e){}const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';if(VO)u.voice=VO;u.rate=rate||.85;SS.speak(u)}
let reading=false;
function stopRead(){reading=false;try{SS&&SS.cancel()}catch(e){}document.querySelectorAll('.say').forEach(x=>x.classList.remove('say'));const b=document.getElementById('rd');if(b)b.textContent='🔊 Vorlesen'}
function readAll(btn){
  if(!SS){alert('Bu cihazda sesli okuma yok.');return}
  if(reading){stopRead();return}
  try{SS.cancel()}catch(e){}
  const ps=[...document.querySelectorAll('.lines p')];let i=0;reading=true;btn.textContent='⏹ Stopp';
  const next=()=>{document.querySelectorAll('.say').forEach(x=>x.classList.remove('say'));if(!reading||i>=ps.length){stopRead();return}const p=ps[i++];p.classList.add('say');p.scrollIntoView({block:'nearest',behavior:'smooth'});
    const u=new SpeechSynthesisUtterance(p.textContent);u.lang='de-DE';if(VO)u.voice=VO;u.rate=.85;u.onend=u.onerror=()=>{if(reading)setTimeout(next,250)};SS.speak(u)};
  next();
}
// ---- Meine Wörter: bilinmeyen kelimeyi "⭐ Merken" ile öğrencinin tekrar listesine ekler (sadece sitede, öğrenci girişliyken) ----
const IN_FRAME=window.parent&&window.parent!==window;let MK=new Set(),MK_ON=false;
function mkBase(w,g){   // sözlükte temel biçim varsa onu (der Apfel: elma / aufstehen: kalkmak), yoksa metindeki kelimeyi kaydeder
  const m=String(g[1]||'').match(/^([^:·]+?):\s*([^·]+)/);if(m)return[m[1].trim(),m[2].trim()];
  let t=w.dataset.t;const p=w.parentNode,first=p&&p.firstElementChild===w&&!String(p.textContent).slice(0,String(p.textContent).indexOf(t)).trim();
  if(first)t=t.charAt(0).toLowerCase()+t.slice(1);
  return[t,String(g[0]||'')];
}
if(IN_FRAME){
  window.addEventListener('message',e=>{
    if(e.origin!==location.origin||e.source!==window.parent)return;const m=e.data||{};
    if(m.hq==='mw-keys'){MK=new Set(Array.isArray(m.keys)?m.keys:[]);MK_ON=!!m.on}
    else if(m.hq==='mw-ok'){if(m.ok)MK.add(m.k);const b=[...document.querySelectorAll('.tip .mk')].find(x=>x.dataset.k===m.k);if(b){b.textContent=m.ok?'✅ In Meine Wörter':(m.m||'Kaydedilemedi');b.classList.toggle('on',!!m.ok)}}
  });
  try{parent.postMessage({hq:'mw-keys?'},location.origin)}catch(e){}
}
// ---- kelime balonu ----
let tipEl=null;
function closeTip(){if(tipEl){tipEl.remove();tipEl=null}document.querySelectorAll('.w.on').forEach(x=>x.classList.remove('on'))}
document.addEventListener('click',e=>{
  const w=e.target.closest('.w');
  if(!w){if(!e.target.closest('.tip'))closeTip();return}
  e.stopPropagation();e.preventDefault();
  if(w.classList.contains('on')){closeTip();return}
  closeTip();w.classList.add('on');
  const g=G[w.dataset.k];if(!g)return;
  tipEl=document.createElement('div');tipEl.className='tip';
  const [bd,bt]=mkBase(w,g),bk=bd.toLowerCase();
  tipEl.innerHTML=`<b>${esc(w.dataset.t)}</b>${g[1]?`<i>${esc(g[1])}</i><br>`:''}${esc(g[0])}<br><button type="button" class="hz">🔊 Hör zu</button>${MK_ON?`<button type="button" class="mk${MK.has(bk)?' on':''}" data-k="${esc(bk)}">${MK.has(bk)?'✅ In Meine Wörter':'⭐ Merken'}</button>`:''}`;
  document.body.appendChild(tipEl);
  const r=w.getBoundingClientRect(),tr=tipEl.getBoundingClientRect();
  let x=r.left+window.scrollX,y=r.bottom+window.scrollY+6;
  if(x+tr.width>window.scrollX+innerWidth-8)x=window.scrollX+innerWidth-tr.width-8;
  tipEl.style.left=Math.max(8,x)+'px';tipEl.style.top=y+'px';
  tipEl.querySelector('.hz').onclick=ev=>{ev.stopPropagation();say(w.dataset.t,.8)};
  const mk=tipEl.querySelector('.mk');
  if(mk)mk.onclick=ev=>{ev.stopPropagation();if(MK.has(bk))return;mk.textContent='…';try{parent.postMessage({hq:'mw-add',k:bk,de:bd,tr:bt},location.origin)}catch(e){mk.textContent='Kaydedilemedi'}};
  if(!reading)say(w.dataset.t,.8);
},true);
// ---- ekranlar ----
const A=document.getElementById('app');
const S={i:0,score:0,wrong:[],res:[],order:[]};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function readView(){
  stopRead();closeTip();window.scrollTo(0,0);A.classList.remove('wide');
  A.innerHTML=`<div class="top"><h1>📖 ${esc(TITLE)}</h1><button class="btn l" id="rd">🔊 Vorlesen</button></div>
  <div class="sub">Bilmediğin kelimeye dokun, Türkçesi çıksın. Sarı kelimeler fiil.</div>
  <div class="card lines">${TEXT.map(s=>`<p>${tw(s)}</p>`).join('')}</div>
  <button class="btn g big" id="go">Sorulara başla ▶</button>
  ${SS?'':'<div class="note">Bu cihazda sesli okuma desteklenmiyor.</div>'}`;
  A.querySelector('#rd').onclick=e=>readAll(e.currentTarget);
  A.querySelector('#go').onclick=()=>{stopRead();S.i=0;S.score=0;S.wrong=[];S.res=[];qView()};
}
function qView(){
  stopRead();closeTip();window.scrollTo(0,0);
  if(S.i>=TEST.length)return endView();
  const q=TEST[S.i],rf=q[0]==='rf';
  const opts=rf?[['Richtig',q[2]===true],['Falsch',q[2]===false]]:shuffle([[q[2],true],...q[3].map(x=>[x,false])]);
  S.order=opts;
  A.classList.add('wide');
  A.innerHTML=`<div class="hud"><div class="num">${S.i+1}</div><span class="of">/ ${TEST.length}</span><span class="pts">⭐ ${S.score}</span></div>
  <div class="dots">${TEST.map((_,i)=>`<i class="${i<S.i?(S.res[i]?'ok':'bad'):i===S.i?'cur':''}"></i>`).join('')}</div>
  <div class="qwrap"><div class="tpanel"><div class="tt">📖 ${esc(TITLE)}</div>${TEXT.map((x,i)=>`<p data-i="${i}">${esc(x)}</p>`).join('')}</div>
  <div class="card"><div class="kind">${rf?'Richtig oder falsch?':'Wähle die richtige Antwort.'}</div><div class="qq">${esc(q[1])}</div>
  <div class="opts${rf?' two':''}">${opts.map((o,i)=>`<button class="opt" data-i="${i}">${rf?(o[0]==='Richtig'?'✅ ':'❌ ')+o[0]:esc(o[0])}</button>`).join('')}</div><div id="fb"></div></div></div>`;
  A.querySelectorAll('.opt').forEach(b=>b.addEventListener('click',()=>{
    if(b.disabled)return;
    const i=+b.dataset.i,ok=!!S.order[i][1];
    A.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(S.order[+x.dataset.i][1])x.classList.add('ok')});
    if(!ok)b.classList.add('bad');
    S.res[S.i]=ok;
    if(ok)S.score++;else S.wrong.push(q[1]+' → '+(rf?(q[2]?'Richtig':'Falsch'):q[2]));
    A.querySelector('.pts').textContent='⭐ '+S.score;
    const hl=A.querySelector('.tpanel p[data-i="'+q[4]+'"]'),tp=A.querySelector('.tpanel');
    if(hl){hl.classList.add('hl');tp.scrollTop=Math.max(0,hl.offsetTop-tp.offsetTop-30)}
    A.querySelector('#fb').innerHTML=`${ok?'<div class="pop">🎉</div>':''}<div class="fb ${ok?'ok':'bad'}"><b>${ok?'Richtig!':'Leider falsch.'}</b> <span class="note">Sarı cümleye bak.</span></div><button class="btn big" id="nx">${S.i+1<TEST.length?'Weiter ▶':'Ergebnis ▶'}</button>`;
    A.querySelector('#nx').onclick=()=>{S.i++;qView()};
    A.querySelector('#nx').scrollIntoView({block:'nearest',behavior:'smooth'});
  }));
}
function endView(){
  A.classList.remove('wide');
  const pc=Math.round(S.score/TEST.length*100),st=pc>=90?'⭐⭐⭐':pc>=70?'⭐⭐':pc>=50?'⭐':'💪';
  A.innerHTML=`<div class="card res"><h1>${pc>=70?'Super gemacht! 🎉':'Gut gemacht! Lies noch einmal. 💪'}</h1><div class="sc">${S.score} / ${TEST.length}</div><div style="font-size:1.8rem">${st}</div>
  <div class="note">Sonucun kaydedildi.</div>
  ${S.wrong.length?`<div class="wl"><b>Noch einmal ansehen:</b>${S.wrong.map(w=>`<div>${esc(w)}</div>`).join('')}</div>`:''}
  <div style="display:flex;gap:.6rem;justify-content:center;flex-wrap:wrap;margin-top:1rem"><button class="btn l" id="rt">📖 Text noch einmal lesen</button><button class="btn" id="ag">🔁 Noch einmal spielen</button></div></div>`;
  A.querySelector('#rt').onclick=readView;
  A.querySelector('#ag').onclick=()=>{S.i=0;S.score=0;S.wrong=[];S.res=[];qView()};
  try{if(parent!==window)parent.postMessage({hq:'hw-done',score:S.score,total:TEST.length,wrong:S.wrong},location.origin)}catch(e){}
}
readView();

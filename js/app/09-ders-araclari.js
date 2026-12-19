// ===== Dersler: tahtada öğretme ekranları + telefonda sorular (plan sırasıyla) =====
// Bir ders, adımlardan oluşan bir listedir. Adım türleri:
//   teach = tahtada kelime kartları · banner = bölüm başlığı · mola = 3 dk mola (+ mini oyun) · miss = hata analizi
//   diğerleri soru/etkinliktir. Özel sorular "c" alanı taşır ve kelime listesine (ITEMS) bağlı değildir.
// Öğretme içeriği yalnızca tahtada gösterilir; telefona sadece "Tahtaya bak" ekranı gider.
// bölüm etiketi (s.sg) → renkli hap: 📖 Geschichte · 📘 Wörter · 🏆 Runde · 📊 Fehleranalyse · 🚪 Ausgang
const SG_K=sg=>/Geschichte/.test(sg)?['📖','sgp-g']:/Wörter/.test(sg)?['📘','sgp-w']:/Runde|Finale/.test(sg)?['🏆','sgp-r']:/Fehler/.test(sg)?['📊','sgp-f']:/Ausgang/.test(sg)?['🚪','sgp-a']:['','sgp-x'];
const sgName=sg=>String(sg||'').replace(/^[^\wÄÖÜäöü]+/u,'').trim();
function sgPill(sg,on,extra,attrs){const k=SG_K(sg);return `<${attrs?'button':'span'} class="sgp ${k[1]}${on?' on':''}"${attrs||''}>${k[0]?k[0]+' ':''}${esc(sgName(sg))}${extra?` <i>•</i> ${esc(extra)}`:''}</${attrs?'button':'span'}>`}
const STEPT=new Set(['teach','ctx','banner','mola','miss','slide','story','duel']);
const isQ=x=>!STEPT.has(x.t);
const isDe=()=>!!(H.quiz&&H.quiz.de);
const CTAG_DE={cloze:'Was ist richtig?',tf:'Richtig oder falsch?',order:'Ordne.',type:'✍️ Schreib.',pin:'🎯 Tippe auf das Bild.',slider:'🎚️ Schiebe.',poll:'📊 Umfrage',cloud:'☁️ Wortwolke',scale:'📏',nps:'📈'};
const CTAG={cloze:'Hangisi doğru?',tf:'Doğru mu, yanlış mı?',order:'Sıraya diz',type:'✍️ Almanca yaz',pin:'🎯 Resimde bul ve dokun'};

// ---- kendi çizimlerimiz (yayınevi görseli yok) ----
const PK='stroke="#1e293b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const PICS={
  tshirt:c=>`<path d="M30 15 L15 25 L8 42 L22 48 L28 40 L28 88 L72 88 L72 40 L78 48 L92 42 L85 25 L70 15 Q50 28 30 15 Z" fill="${c||'#ef4444'}" ${PK}/>`,
  hose:c=>`<path d="M30 10 H70 L76 92 H56 L50 40 L44 92 H24 Z" fill="${c||'#3b82f6'}" ${PK}/><path d="M30 20 H70" fill="none" ${PK}/>`,
  rock:c=>`<path d="M36 22 H64 L84 82 H16 Z" fill="${c||'#ec4899'}" ${PK}/><rect x="34" y="14" width="32" height="9" rx="3" fill="#be185d" ${PK}/><path d="M42 30 L36 76 M58 30 L64 76 M50 30 V78" fill="none" stroke="#be185d" stroke-width="2"/>`,
  pulli:c=>`<path d="M32 18 Q50 30 68 18 L80 26 L94 78 L80 82 L72 50 L72 88 H28 L28 50 L20 82 L6 78 L20 26 Z" fill="${c||'#f97316'}" ${PK}/><path d="M28 80 H72 M9 70 L23 74 M91 70 L77 74 M36 21 Q50 34 64 21" fill="none" ${PK}/><path d="M30 44 H70 M30 56 H70 M30 68 H70" fill="none" stroke="#fed7aa" stroke-width="3" stroke-dasharray="4 5"/>`,
  jacke:c=>`<path d="M34 14 L50 26 L66 14 L82 24 L94 76 L80 80 L74 50 L74 90 H26 L26 50 L20 80 L6 76 L18 24 Z" fill="${c||'#2563eb'}" ${PK}/><path d="M50 26 V90 M34 14 L42 34 L50 26 L58 34 L66 14" fill="none" ${PK}/><circle cx="56" cy="46" r="2.6" fill="#fde68a"/><circle cx="56" cy="60" r="2.6" fill="#fde68a"/><circle cx="56" cy="74" r="2.6" fill="#fde68a"/>`,
  anorak:c=>`<path d="M30 22 Q50 -8 70 22 Z" fill="#7f1d1d" ${PK}/><path d="M34 20 Q50 4 66 20" fill="none" stroke="#fef3c7" stroke-width="5" stroke-linecap="round"/><path d="M30 22 L50 28 L70 22 L84 30 L95 78 L80 83 L75 54 L75 92 H25 L25 54 L20 83 L5 78 L16 30 Z" fill="${c||'#dc2626'}" ${PK}/><path d="M25 44 H75 M25 60 H75 M25 76 H75 M12 50 L23 53 M88 50 L77 53 M9 66 L21 69 M91 66 L79 69" fill="none" stroke="#7f1d1d" stroke-width="2.5"/><path d="M50 28 V92" fill="none" stroke="#fef3c7" stroke-width="3"/>`,
  muetze:c=>`<circle cx="50" cy="16" r="11" fill="#fff" ${PK}/><path d="M20 64 Q20 24 50 24 Q80 24 80 64 Z" fill="${c||'#0ea5e9'}" ${PK}/><rect x="15" y="60" width="70" height="20" rx="7" fill="#0369a1" ${PK}/><path d="M28 64 V76 M39 64 V76 M50 64 V76 M61 64 V76 M72 64 V76" fill="none" stroke="#7dd3fc" stroke-width="2.5"/>`,
  sq:c=>`<rect x="12" y="12" width="76" height="76" rx="14" fill="${c||'#ef4444'}" ${PK}/>`
};
function picSVG(key){
  const a=String(key||'').split(':'),f=PICS[a[0]];if(!f)return '';
  const c=/^#[0-9a-f]{3,8}$/i.test(a[1]||'')?a[1]:'';
  return `<svg viewBox="0 0 100 100"${/^(ph|ch)_/.test(a[0])?' class="ph"':''} aria-hidden="true">${f(c)}</svg>`;
}
const t2H=o=>o.t2?`<div class="qm mid t2">${pw({w:o.t2})}</div>`:'';
const picH=o=>`<div class="qm pic">${picSVG(o.svg)}</div>${t2H(o)}`;

// ---- nokta işaretleme için sabit sahneler (koordinatlar 100 × 60) ----
const CALX=[9.5,23,36.5,50,63.5,77,90.5],COLS=[['#3b82f6',20],['#facc15',40],['#111827',60],['#ffffff',80]];
const SCN={
  cal:`<svg viewBox="0 0 100 60" preserveAspectRatio="none"><rect width="100" height="60" fill="#eef2ff"/><rect x="2" y="6" width="96" height="9" rx="2" fill="#4338ca"/><text x="50" y="12.6" text-anchor="middle" font-size="5.5" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">DIE WOCHE</text>${['Mo','Di','Mi','Do','Fr','Sa','So'].map((d,i)=>`<rect x="${CALX[i]-4.5}" y="23" width="9" height="14" rx="1.6" fill="#fff" stroke="#6366f1" stroke-width=".6"/><text x="${CALX[i]}" y="32.2" text-anchor="middle" font-size="5.2" font-weight="900" fill="#1e1b4b" font-family="system-ui,sans-serif">${d}</text>`).join('')}</svg>`,
  col:`<svg viewBox="0 0 100 60" preserveAspectRatio="none"><rect width="100" height="60" fill="#e2e8f0"/>${COLS.map(([c,x])=>`<rect x="${x-7}" y="23" width="14" height="14" rx="2.4" fill="${c}" stroke="#1e293b" stroke-width=".7"/>`).join('')}</svg>`
};

// ---- soru kurucuları ----
const PR=p=>typeof p==='string'?{w:p}:p;
const EM=(e,t2)=>({w:e,big:1,t2:t2||''});          // büyük emoji (+ alt satır)
const SV=(k,t2)=>({w:'',svg:k,t2:t2||''});          // kendi çizimimiz (+ alt satır)
const keyOf=p=>[p.svg?'['+p.svg.split(':')[0]+']':p.w,p.t2].filter(Boolean).join(' ')||p.svg||'';
function mc(sg,pr,right,wrong,T,o){pr=PR(pr);o=o||{};return{t:'cloze',sg,key:o.key||keyOf(pr),c:{pr,sub:o.sub||'',f1:o.f1||right,say:o.say||''},opts:shuffle([right].concat(wrong)),ans:right,T:T||20}}
function tf(sg,pr,truth,f1,T,o){pr=PR(pr);o=o||{};return{t:'tf',sg,key:keyOf(pr),truth:!!truth,c:{pr,sub:o.sub||'',f1,say:o.say||''},T:T||15}}
function ordq(sg,parts,T,o){
  o=o||{};let idx=parts.map((w,i)=>i),g=0;do{idx=shuffle(idx)}while(idx.every((v,i)=>v===i)&&++g<20);
  const full=o.f1||parts.join(o.sep||' ');
  return{t:'order',sg,key:'↕ '+full,c:{pr:{w:o.pr||'Doğru sıraya diz'},sub:o.sub||'Parçalara sırayla dokun',f1:full,say:o.say||''},toks:idx.map(i=>({i,w:parts[i]})),goods:[parts.join(' ')],T:T||30}}
function sa(sg,pr,answers,T,o){pr=PR(pr);o=o||{};return{t:'type',m:'w',sg,key:keyOf(pr),w:answers[0],alts:answers,c:{pr,sub:o.sub||'Almancasını yaz',f1:answers[0],say:answers[0]},T:T||25}}
function sld(sg,key,gl,min,max,ans,tol,T,fa){return{t:'slider',sg,key,gl,min,max,ans,tol:tol||0,step:1,fa:fa||'',T:T||20}}
function pinE(sg,q,list,ti,f1,T){const sc=emoScene(list);return{t:'pin',sg,key:q,scene:sc,tx:sc.items[ti].x,ty:sc.items[ti].y,R:11,c:{pr:{w:q},sub:'Resimde bul ve dokun 👆',f1,say:''},T:T||20}}
function pinS(sg,q,id,tx,ty,R,f1,T){return{t:'pin',sg,key:q,scene:{k:'svg',id},tx,ty,R,c:{pr:{w:q},sub:'Resimde bul ve dokun 👆',f1,say:''},T:T||20}}
const teach=(sg,title,cards,o)=>Object.assign({t:'teach',sg,title,cards},o||{});
const banner=(e,title,sub)=>({t:'banner',e,title,sub});
const blk=(g,opt,steps)=>steps.map(s=>Object.assign(s,{g},opt?{opt:1}:{}));

function evalC(q,ui){
  let ok=false;
  switch(q.t){
    case'cloze':case'listen':case'art':ok=q.anss?q.anss.includes(ui.sel):ui.sel===q.ans;break;
    case'multi':{const st=new Set(ui.is||[]);ok=st.size===q.ansI.length&&q.ansI.every(i=>st.has(i));break}
    case'pair':ok=Array.isArray(ui.pm)&&ui.pm.length===q.L.length&&q.L.every((x,i)=>q.rk[ui.pm[i]]===i);break;
    case'tf':ok=(ui.sel==='t')===q.truth;break;
    case'order':ok=q.goods.includes((ui.chosen||[]).map(i=>q.toks.find(t=>t.i===i).w).join(' '));break;
    case'type':{const x=fold(ui.text||''),y=x.replace(/^(der|die|das|ein|eine) /,'');ok=q.alts.some(a=>{const f=fold(a);return f===x||f===y});break}
  }
  return{ok,f1:(q.t==='tf'||ok?'':(isDe()?'✔ ':'Doğrusu: '))+q.c.f1,f2:q.c.f2||'',say:q.c.say||null};
}
function qMsgC(q){
  const m={t:'q',n:H.qi,N:H.qs.length,ty:q.t,T:H.T,star:false,tag:(isDe()?CTAG_DE:CTAG)[q.t]||'',lv:0,pr:q.c.pr};
  if(q.c.sub)m.sub=q.c.sub;
  switch(q.t){
    case'cloze':case'listen':case'multi':m.opts=q.opts.map((w,i)=>q.oi&&q.oi[i]?{w,img:q.oi[i]}:{w});break;
    case'art':m.opts=['der','die','das'].map(w=>({w,c:w}));break;
    case'pair':m.L=q.L;m.R=q.R;break;
    case'tf':m.opts=isDe()?[{w:'✔ RICHTIG',c:'t'},{w:'✘ FALSCH',c:'f'}]:[{w:'✔ DOĞRU',c:'t'},{w:'✘ YANLIŞ',c:'f'}];break;
    case'order':if(q.lt)m.lets=q.toks.map(t=>({i:t.i,c:t.w}));else m.toks=q.toks.map(t=>({i:t.i,w:t.w}));break;
    case'type':m.m='w';break;
    case'pin':m.scene=q.scene;break;
  }
  return qFin(q,m);
}
// soru numarası yalnızca soruları sayar (öğretme ekranları sayılmaz); etikete dersin aşaması eklenir
function qFin(q,m){
  m.N=H.qs.filter(isQ).length;m.k=H.qs.slice(0,H.qi+1).filter(isQ).length;
  if(q.sg)m.tag=isDe()?q.sg+(CTAG_DE[q.t]?' · '+CTAG_DE[q.t]:''):q.sg+' · '+String(m.tag||'').replace(/:.*$/,'');
  if(q.tg)m.tag=(q.sg?q.sg+' · ':'')+q.tg;
  if(q.pi)m.pr=Object.assign({},m.pr||{w:''},{img:q.pi});
  if(ACTT.has(q.t))m.act=1;
  if(q.x2)m.x2=1;
  return m;
}
// ---- Çift puan (DOUBLE POINTS): her oyunda birkaç puanlı soru ×2 sayılır; sorudan önce tahtada ve telefonda duyurulur ----
const x2De=()=>!!(H.quiz&&(H.quiz.de||H.quiz.lesson));
function x2Mark(){
  // puanlı sorular; ilk iki soru ve keşfet (diyalogdan bulma) soruları hariç. Yaklaşık her 8 soruda bir, en az 2, en çok 6.
  const sc=H.qs.filter(q=>isQ(q)&&!ACTT.has(q.t));sc.forEach(q=>{delete q.x2});
  if(H.quiz&&H.quiz.oz){sc.forEach(q=>{if(q.x2u)q.x2=1});return}
  const c=sc.slice(2).filter(q=>!q.cx);if(c.length<4)return;
  const n=Math.max(2,Math.min(6,Math.round(c.length/8))),seg=c.length/n;
  for(let k=0;k<n;k++){const a=Math.floor(k*seg),b=Math.max(a+1,Math.floor((k+1)*seg));c[a+rnd(b-a)].x2=1}
}
function x2Body(de){
  return `<div class="x2s"><div class="x2r"></div><div class="x2n">×2</div><div class="x2t">DOUBLE POINTS!</div><div class="x2u">${de?'Doppelte Punkte! 🚀':'Bu soru çift puan! 🚀'}</div></div>`;
}
const x2HTML=()=>x2Body(x2De());
function x2Show(){
  const qi=H.qi;H.x2At=qi;H.q=H.qs[qi];
  clearInterval(H.timer);clearTimeout(H.allT);H.allT=null;advStop();
  H.phase='x2';H.ev=null;H.menu=null;
  bcast({t:'x2',de:x2De()});render();
  beep([[523,.08,'square',.09],[659,.08,'square',.09],[784,.08,'square',.09],[1047,.1,'square',.09],[784,.07,'square',.09],[1047,.3,'square',.1]]);
  try{confetti(28)}catch(e){}
  setTimeout(()=>{if(MODE==='host'&&H.phase==='x2'&&H.qi===qi){H.qi--;nextQ()}},2800);
}
function qStat(q){const a=plist().filter(p=>p.online||p.ans);q._st={n:a.length,ok:a.filter(p=>p.ans&&p.ans.ok).length}}

// ---- adım ekranları (tahta) ----
const MOLA_S=180;
const teachMsg=()=>{const s=H.q||{};return{t:'teach',mola:s.t==='mola'?1:0,n:H.qi}};
function stepShow(){
  const s=H.q=H.qs[H.qi];
  clearInterval(H.timer);clearTimeout(H.allT);H.allT=null;advStop();
  H.phase='teach';H.ev=null;H.menu=null;H.sub='';H.stepT0=Date.now();BTR=false;
  if(s.t==='story'){s._k=0;s._all=0;if(!s.mute)setTimeout(()=>{if(H.q===s&&H.phase==='teach')stSay(s)},600)}
  plist().forEach(p=>{p.ans=null;p.last=null;p.jq=null;p.tr=null});
  bcast(teachMsg());render();
  if(s.t==='banner'&&/Runde|Finale/.test(s.title||''))beep([[196,.09,'triangle',.1],[220,.09,'triangle',.1],[247,.09,'triangle',.11],[262,.09,'triangle',.12],[294,.09,'triangle',.13],[330,.09,'triangle',.14],[370,.09,'triangle',.15],[392,.09,'triangle',.16],[523,.16,'square',.09],[659,.16,'square',.09],[784,.42,'square',.1]]);   // heyecan: yükselen davul + fanfar
  if(s.t==='mola'){beep(SND.lvl);H.timer=setInterval(()=>{if(H.phase!=='teach'||H.q!==s)return;const e=$('#molat');if(e)e.textContent=mgFmt(MOLA_S-(Date.now()-H.stepT0)/1000)},500);
    if(MG_GAMES.length&&!s._mg&&!H.off){s._mg=1;mgOpen('teach')}}
}
function stepPrev(){if(H.phase==='teach'&&H.qi>0&&STEPT.has(H.qs[H.qi-1].t)){H.qi-=2;nextQ()}}
function stepSkip(){if(H.phase!=='teach'||!H.q||!H.q.g)return;let j=H.qi;while(j+1<H.qs.length&&H.qs[j+1].g===H.q.g)j++;H.qi=j;nextQ()}
const deH=s=>{const m=String(s).match(/^(der|die|das) (.+)$/);return m?`<span class="a ${m[1]}">${m[1]}</span> ${esc(m[2])}`:esc(s)};
const tPic=p=>!p?'':(/^(data:image|https?:)/.test(p)?`<div class="lp im"><img src="${esc(p)}" alt=""></div>`:p.indexOf('svg:')===0?`<div class="lp sv${/^svg:(ph|ch)_/.test(p)?' ph':''}">${picSVG(p.slice(4))}</div>`:`<div class="lp${/^[A-Za-z]{1,3}$/.test(p)?' tx':(Array.from(p).length>=5||Array.from(p.replace(/\uFE0F/g,'').replace(/\u200D\p{Extended_Pictographic}/gu,'')).length>=3?' mu':'')}">${esc(p)}</div>`);
function stepFoot(s){
  const prev=H.qi>0&&STEPT.has(H.qs[H.qi-1].t);
  const last=H.qi+1>=H.qs.length,nx=last?'Sonuçlar 🏆':(isQ(H.qs[H.qi+1])?'Sorulara geç ▶':'Sonraki ▶');
  return `<div class="bq-foot">${endBtn()}${dockHTML()}<span class="sp"></span>${prev?`<button class="btn ghost" data-a="tprev">◀ Önceki</button>`:''}${s.t==='teach'&&s.opt?`<button class="btn ghost" data-a="tskip" title="Süre yetmezse bu blok sonraki derse kalır">⏭ Bu bloğu atla</button>`:''}${s.t==='mola'&&MG_GAMES.length&&!H.off?`<button class="btn y" data-a="mgopen">🎮 Mini oyun</button>`:''}<button class="btn go" data-a="next">${nx}</button></div>`;
}
function stepBodyHTML(s){
  let body='';
  if(s.t==='story'){body=storyBody(s)}
  else if(s.t==='duel'){body=`<div class="tc-b"><div class="tb-e">💬</div><div class="tb-t">Dialog-Duell</div><div class="tb-s">${esc(s.title||'')}${s.title?' · ':''}${(s.L||[]).length} soru · ikili eşleşme turnuvası</div>
    <div class="tc-p">${MODE==='host'&&!LIB.pv?`<button class="tpp" data-a="duelgo"><b>▶ Turnuvayı başlat</b></button>`:''}</div>
    <div class="tc-n">👩‍🏫 Öğrenciler ikişer eşleşir: biri karışık kelimeleri dizerek soruyu kurar, öteki cevabı seçer. Hata yapan elenir, son kalan 🏆 şampiyon. Bitince ders kaldığı yerden devam eder.</div></div>`}
  else if(s.t==='ctx'){body=ctxBody(s)}
  else if(s.t==='teach'&&s.year){body=yearBody(s)}
  else if(s.t==='teach'){
    const n=s.cards.length;
    body=`<div class="tc-t">${esc(s.title)}</div>
    <div class="tc-g${n<=4?' big':''}${s.abc?' abc':''}">${s.cards.map((c,ci)=>`<button class="tc${c[3]==='bonus'?' bn':''}${s.tap&&s._sh&&s._sh[ci]?' shw':''}" data-a="tsay" data-w="${esc(c[1])}"${s.tap?` data-ci="${ci}"`:''}>${c[3]==='bonus'?'<i class="tb">⭐ bonus</i>':''}${tPic(c[0])}${c[3]&&c[3]!=='bonus'?`<small class="tf">${esc(c[3])} →</small>`:''}<b class="td${c[1].replace(/^(der|die|das) /,'').length>9?' lg':''}">${deH(c[1])}</b>${s.tap?(c[2]?`<span class="tt tap">${esc(c[2])}</span>`:''):s.trh&&!BTR?'':`<span class="tt${s.trh?' trh':''}">${esc(c[2])}</span>`}</button>`).join('')}</div>
    ${s.trh?`<div class="tc-p">${trBtn()}</div>`:''}
    ${s.pat?`<div class="tc-p">${s.pat.map(p=>`<button class="tpp" data-a="tsay" data-w="${esc(p[0])}"><b>${esc(p[0])}</b>${p[1]?`<span>${esc(p[1])}</span>`:''}</button>`).join('')}</div>`:''}
    ${s.note?`<div class="tc-n">👩‍🏫 ${esc(s.note)}</div>`:''}`;
  }else if(s.t==='mola'){
    body=`<div class="tc-b"><div class="tb-e">☕</div><div class="tb-t">Mola!</div><div class="tb-c" id="molat">${mgFmt(MOLA_S-(Date.now()-H.stepT0)/1000)}</div><div class="tb-s">${H.off?'Kurze Pause · Stifte weg ✋':'Mini oyun bitti, kaldığımız yerden devam ediyoruz. Mini oyun puanı quizden ayrıdır.'}</div></div>`;
  }else if(s.t==='slide'){body=slideBody(s)
  }else if(s.t==='miss'){
    const L=H.qs.filter(q=>q._st&&q._st.n>0&&q._st.ok<q._st.n).sort((a,b)=>a._st.ok/a._st.n-b._st.ok/b._st.n).slice(0,3);
    body=`<div class="tc-t">🔎 Hata analizi · en çok zorlanılan sorular</div>`+(L.length?`<div class="ms">${L.map(q=>`<div class="mr"><div class="mq">${q.c&&q.c.pr&&q.c.pr.svg?`<span class="mp">${picSVG(q.c.pr.svg)}</span>`:''}${esc(q.key||'')}</div><div class="ma">✔ ${esc(q.fa||(q.c&&q.c.f1)||String(q.ans))}</div><div class="mn">${q._st.ok}/${q._st.n} doğru</div></div>`).join('')}</div>`:`<div class="tc-b"><div class="tb-e">🎉</div><div class="tb-t">Harika!</div><div class="tb-s">Bu derste herkesin yanlış yaptığı bir soru yok.</div></div>`);
  }else{
    body=`<div class="tc-b${/Runde|Finale/.test(s.title||'')?' rnd':''}">${/Runde|Finale/.test(s.title||'')?'<i class="rnd-r"></i>':''}<div class="tb-e">${esc(s.e||'')}</div><div class="tb-t">${esc(s.title)}</div>${s.sub?`<div class="tb-s">${esc(s.sub)}</div>`:''}${s.pat?`<div class="tc-p">${s.pat.map(p=>`<button class="tpp" data-a="tsay" data-w="${esc(cxSay(p[0]))}"><b>${esc(p[0])}</b>${p[1]?`<span>${esc(p[1])}</span>`:''}</button>`).join('')}</div>`:''}${s.note?`<div class="tc-n">👩‍🏫 ${esc(s.note)}</div>`:''}</div>`;
  }
  return body;
}
function teachHTML(){
  const s=H.q;if(!s)return '';
  const top=`<div class="bq-top"><span class="pill">${esc(H.quiz?H.quiz.n:'')}</span>${s.sg?sgPill(s.sg,1):''}<span class="sp"></span>${trBarHTML()}<span class="pill">👥 ${onl().length}</span></div>`;
  return `<div class="bq tch">${top}${trHandsHTML()}<div class="tc-m">${stepBodyHTML(s)}</div>${stepFoot(s)}</div>`;
}
const teachPlayHTML=()=>P.tch&&P.tch.mola
  ?`<div class="center"><div class="em2">☕</div><div class="big2">Mola!</div><div class="msg2">Birazdan kaldığımız yerden devam ediyoruz.</div>${emoRow()}</div>`
  :`<div class="center"><div class="em2">${P.tr==='q'?'✋':'👀'}</div><div class="big2">${P.tr==='q'?'Elin kalktı!':'Tahtaya bak!'}</div><div class="msg2">${P.tr==='q'?'Öğretmenin seni tahtada görüyor. Sırası gelince sorunu sor.':P.tr==='ok'?'Süper! Öğretmenini dinlemeye devam et. 🎧':'Öğretmenini dinle ve sesli tekrar et. Anladıysan ✅, sorun varsa ✋ bas.'}</div>
    <div class="ptr"><button class="pok${P.tr==='ok'?' on':''}" data-a="ptr" data-k="ok">✅ Anladım<small>Verstanden</small></button>${P.tr==='q'?`<button class="px" data-a="ptr" data-k="">Elimi indir</button>`:`<button class="pq" data-a="ptr" data-k="q">✋ Sorum var<small>Ich habe eine Frage</small></button>`}</div></div>`;

// kelime kartı: s.tap → Türkçe gizli, karta dokununca (ses çalarken) altında açılır (yeni müfredat dersleri)
function tcShow(el,d){const ci=d&&d.ci;if(ci==null||!el.classList.contains('tc'))return;const s=LIB.pv?LIB.pv.steps[LIB.pv.i]:H.q;if(s&&s.t==='teach'){s._sh=s._sh||{};s._sh[ci]=1}el.classList.add('shw')}
// ---- resimli hikâye (tahtada kare kare) ----
// {t:'story',sg,title,frames:[{img,l:[[kim,'metin *yeni*','Türkçe onay','l'|'r']]}],note,mute}
// Kareler tek tek açılır, her yeni karede konuşmalar sesli okunur (mute: ses kendiliğinden çalmaz).
// 🇹🇷 düğmesi balonların altında kısa Türkçe onayı gösterir (yalnız tahtada). Resimler img/ch/ (tools/ch/gen.js).
let BTR=false;
const trBtn=()=>`<button class="tpp trb${BTR?' on':''}" data-a="trtog"><span>🇹🇷 ${BTR?'Türkçeyi gizle':'Türkçe onay'}</span></button>`;
const STC={fraubecker:'#b45309',mama:'#0f766e',papa:'#15803d',timo:'#dc2626',mia:'#9333ea',max:'#ea580c',clara:'#db2777',sterni:'#2563eb',opahans:'#0d9488',emre:'#dc2626',lena:'#16a34a',tim:'#ca8a04',elif:'#db2777',anna:'#2563eb',zeynep:'#9333ea',murat:'#0d9488',meyer:'#ea580c',schmidt:'#57534e'};
const STN={fraubecker:'Frau Becker',mama:'Mama',papa:'Papa',timo:'Timo',mia:'Mia',max:'Max',clara:'Clara',sterni:'Sterni',opahans:'Opa Hans',emre:'Emre',lena:'Lena',tim:'Tim',elif:'Elif',anna:'Frau Becker',zeynep:'Mama',murat:'Papa',meyer:'Frau Meyer',schmidt:'Herr Schmidt'};
const STP={fraubecker:1,mama:1.05,papa:.8,timo:1.15,mia:1.3,max:1.4,clara:1.5,sterni:1.8,opahans:.7,emre:1.1,lena:1.2,tim:1.35,elif:1.5,anna:.95,zeynep:.95,murat:.75,meyer:1,schmidt:.7};
// ---- hikâye arka planları (img/bg/<APxx>/, tools/bg/gen.py üretir; liste "Arka planlar" sayfasıyla aynı) ----
// Katmanlar: L sol kenara, R sağ kenara yaslanır; C ortada; F (duvar/gök + zemin) yatay tekrar eder; gece açık havada yıldız.
// Sahne ne kadar geniş olursa olsun hiçbir şey kırpılmaz, karakterler ortadaki düz alanda durur.
// Kullanım: story(...,{bg:'AP01'}) ya da tek kare için [[cast],[satırlar],{bg:'AP05-nacht'}] (-abend · -nacht · AP07-ayna)
// BGL:START
const BGL={"AP01":{"l":"LRCFS","day":["#dcebfa","#cdd6e1"],"abend":["#b3b1c7","#a9a4b7"],"nacht":["#4c5677","#485070"]},"AP02":{"l":"LRF","day":["#e3eee4","#e2d6ba"],"abend":["#b8b4b8","#b7a49d"],"nacht":["#4e5771","#4e5065"]},"AP03":{"l":"LRF","day":["#fff1c9","#f3e4c2"],"abend":["#cab6a6","#c2ada2"],"nacht":["#565869","#525467"]},"AP04":{"l":"LRCFS","day":["#ddf3d3","#b2dc9d"],"abend":["#b3b7ae","#97a78a"],"nacht":["#4c586c","#40525d"]},"AP05":{"l":"LRF","day":["#fce3cc","#e0cbb6"],"abend":["#c8aca8","#b69d9a"],"nacht":["#55546a","#4d4d64"]},"AP06":{"l":"LRCF","day":["#f1e6d6","#d2b190"],"abend":["#c1afb0","#ac8b81"],"nacht":["#52556d","#494659"]},"AP07":{"l":"LRF","day":["#fbf3e4","#e0c29f"],"abend":["#c8b7b8","#b6968b"],"nacht":["#555871","#4d4a5d"]},"AP07-ayna":{"l":"LRF","day":["#fbf3e4","#dee2e2"],"abend":["#c8b7b8","#b4acb8"],"nacht":["#555871","#4d5370"]},"AP08":{"l":"LRFS","day":["#e9ebee","#d5d8de"],"abend":["#bbb1c0","#afa5b5"],"nacht":["#505674","#4a516f"]},"AP09":{"l":"LRFS","day":["#dde4ee","#d1d6de"],"abend":["#b3adc0","#aca4b5"],"nacht":["#4c5474","#49506f"]},"AP10":{"l":"LRFS","day":["#f6e9c8","#eddaac"],"abend":["#c4b0a6","#bea694"],"nacht":["#535569","#515161"]},"AP11":{"l":"LRCFS","day":["#e6f2cf","#c3de99"],"abend":["#b9b6ab","#a2a987"],"nacht":["#4f586b","#45525c"]},"AP12":{"l":"LRCF","day":["#e9ddf7","#d0a680"],"abend":["#bba8c5","#ab8376"],"nacht":["#505276","#494355"]},"AP13":{"l":"LRCF","day":["#d9def2","#8684a5"],"abend":["#b0a9c2","#7a6d8e"],"nacht":["#4b5275","#34395f"]}};
// BGL:END
function bgCSS(id){
  const m=/^(AP\d\d(?:-ayna)?)(?:-(abend|nacht))?$/.exec(id||''),k=m&&m[1],b=k&&BGL[k];if(!b)return '';
  const md=m[2]||'day',v=m[2]?'-'+m[2]:'',u=x=>`url(img/bg/${k}/${x}${v}.svg)`,a=[];
  if(b.l.includes('L'))a.push(u('L')+' left bottom/auto 100% no-repeat');
  if(b.l.includes('R'))a.push(u('R')+' right bottom/auto 100% no-repeat');
  if(b.l.includes('C'))a.push(u('C')+' center bottom/auto 100% no-repeat');
  if(md==='nacht'&&b.l.includes('S'))a.push('url(img/bg/sterne.svg) left top/auto 100% repeat-x');
  a.push(u('F')+' left bottom/auto 100% repeat-x');
  a.push(`linear-gradient(${b[md][0]} 77.8%,${b[md][1]} 77.8%)`);
  return a.join(',');
}
const bgAttr=id=>{const c=bgCSS(id);return c?` style="background:${c}"`:''};
const stLines=s=>(s.frames||[]).reduce((a,f)=>a.concat(f.l),[]);
// Konuşmalar sırayla, her karakter KENDİ sesiyle (audio/s5, sayQ). O an konuşan karakter sahnede "konuşur", balonu parlar.
const stLineEl=(fi,li)=>{const fr=document.querySelector(`.stf[data-fi="${fi}"]`);return{fr,b:fr&&fr.querySelector(`.stl[data-li="${li}"]`)}};
function stMark(fi,li,who,on){const{fr,b}=stLineEl(fi,li);if(b)b.classList.toggle('spk',!!on);if(fr)chSpeak(who,on,fr)}
const stQ=(s,fi)=>{const f=s.frames[fi];return f?f.l.map((l,li)=>({t:cxSay(l[1]),p:STP[l[0]]||1,who:l[0],fi,li,on:()=>stMark(fi,li,l[0],1),off:()=>stMark(fi,li,l[0],0)})):[]};
function stSay(s,k){sayQ(stQ(s,k==null?(s._k||0):k))}
function stSayLine(el,d){const fr=el.closest('.stf'),fi=fr?+fr.dataset.fi:0,li=+d.li;sayQ([{t:d.w,p:+d.p||1,who:d.k,fi,li,on:()=>stMark(fi,li,d.k,1),off:()=>stMark(fi,li,d.k,0)}])}
const stNow=(fi,li)=>SPKN&&SPKN.fi===fi&&(li==null||SPKN.li===li);   // tahta yeniden çizilse de konuşan belli kalsın
// sahne karesi: {cast:[[karakter,hareket(,efekt)],…] (soldan sağa), l:[…]} · efekt 'glow': başı karanlıkta parlar (Sterni, gece sahneleri) · 'gruen' / 'rot': boyanmış karakter (Max'in boya makinesi) → canlı karakterler (03b) + altta balonlar.
// Hareket kare ilk açıldığında bir kez oynar; tahta yeniden çizilince (telefondan gelen dokunuşlar) karakterler sadece nefes alır.
// eşya (prop): cast öğesi 'p:<ad>' → img/sahne/<ad>.svg, soldaki karakterin başının yanında (3+ kişilik karede en sağdaki karakterde başın solunda) (ör. Sterni'nin pili: ['sterni','sad'],['p:pil-schlecht'])
// 'p:k0048' → kelime resmi img/kelime/0048.webp (kart gibi, beyaz çerçeveli)
const stProp=id=>{const m=/^p:(.+)$/.exec(id||'');if(!m)return '';const k=/^k(\d{4}(?:-in)?)$/.exec(m[1]);return k?'img/kelime/'+k[1]+'.webp':'img/sahne/'+m[1]+'.svg'};
function stStage(f,fi){
  const still=!!f._seen;f._seen=1;const out=[],nc=f.cast.filter(c=>!stProp(c[0])).length;
  f.cast.forEach(([id,a,fx],k)=>{
    if(stProp(id)){const b=`<i class="chr-bt${k===f.cast.length-1&&nc>2?' lf':''}${/^p:k\d/.test(id)?' kw':''}${/^p:sternland/.test(id)?' big':''}${still?'':' in'}"><img src="${stProp(id)}" alt="" draggable="false"></i>`;
      if(out.length)out[out.length-1]=out[out.length-1].replace(/<\/span>$/,b+'</span>');else out.push(`<span class="stp">${b}</span>`);return}
    let h=chHTML(id,{a,s:'var(--chs)',still});if(fx)h=h.replace('class="chr ','class="chr chr-'+fx+' ');
    out.push(stNow(fi)&&SPKN.who===id?h.replace('class="chr ','class="chr chr-say '):h)});
  return `<div class="stg n${f.cast.filter(c=>!stProp(c[0])).length}${f.bg?' bgd':''}"${bgAttr(f.bg)}>${out.join('')}</div>`}
const stBub=(f,fi)=>f.l.map((l,li)=>`<button class="stl ${l[3]==='r'?'r':'l'}${stNow(fi,li)?' spk':''}" style="--c:${STC[l[0]]||'#475569'}" data-a="tsay" data-w="${esc(cxSay(l[1]))}" data-p="${STP[l[0]]||1}" data-k="${esc(l[0])}" data-li="${li}"><b>${esc(STN[l[0]]||l[0])}</b><span>${cxMark(l[1])}</span>${BTR&&l[2]?`<small>🇹🇷 ${esc(l[2])}</small>`:''}</button>`).join('');
function stFrame(f,fi){
  fi=fi|0;
  if(f.cast)return `<div class="stf stc" data-fi="${fi}">${stStage(f,fi)}<div class="stb">${stBub(f,fi)}</div></div>`;
  return `<div class="stf" data-fi="${fi}"><img src="${esc(f.img)}" alt=""><div class="stb">${stBub(f,fi)}</div></div>`;
}
function storyBody(s){
  const N=s.frames.length,k=Math.max(0,Math.min(s._k||0,N-1));
  const dots=`<div class="st-d">${s.frames.map((f,i)=>`<button class="${i===k&&!s._all?'on':''}" data-a="stgo" data-i="${i}">${i+1}</button>`).join('')}</div>`;
  const main=s._all?`<div class="st-a n${N}">${s.frames.map((f,i)=>stFrame(f,i)).join('')}</div>`:stFrame(s.frames[k],k);
  const ctl=`<div class="st-c">${s._all?'':`<button class="tpp" data-a="stpv"${k?'':' disabled'}><span>◀</span></button>`}${dots}${s._all?'':(k<N-1?`<button class="tpp" data-a="stnx"><span>Weiter ▶</span></button>`:'')}<button class="tpp" data-a="sthear"><span>🔊 ${s._all?'Alles hören':'Hören'}</span></button><button class="tpp" data-a="stall"><span>${s._all?'🔍 Ein Bild':'🖼️ Alle Bilder'}</span></button>${s.ntr?'':trBtn()}</div>`;
  return `<div class="st">${s.title?`<div class="tc-t">${esc(s.title)}</div>`:''}${main}${ctl}${s.note?`<div class="tc-n">👩‍🏫 ${esc(s.note)}</div>`:''}</div>`;
}
function stAct(a,d){
  const s=LIB.pv?LIB.pv.steps[LIB.pv.i]:H.q;if(!s||s.t!=='story')return;
  const N=s.frames.length;
  const fresh=i=>{const f=s.frames[i];if(f)f._seen=0};   // açılan kare hareketini yeniden oynatsın
  if(a==='stnx'){s._all=0;s._k=Math.min(N-1,(s._k||0)+1);fresh(s._k);render();stSay(s)}
  else if(a==='stpv'){s._all=0;s._k=Math.max(0,(s._k||0)-1);fresh(s._k);render()}
  else if(a==='stgo'){s._all=0;s._k=Math.max(0,Math.min(N-1,+d.i||0));fresh(s._k);render();stSay(s)}
  else if(a==='stall'){s._all=s._all?0:1;if(s._all)s.frames.forEach(f=>f._seen=0);render()}
  else if(a==='sthear'){if(s._all)sayQ(s.frames.reduce((q,f,i)=>q.concat(stQ(s,i)),[]));else stSay(s)}
}

// ---- bağlam (diyalog) ekranı: kelimeler önce bir konuşmanın içinde görülür, anlamı öğrenci çıkarır ----
const SPK={M:['🧒','Max'],E:['👧','Elif'],A:['👩','Mama'],emre:['🧒','Emre'],lena:['👧','Lena'],tim:['👦','Tim'],elif:['👧','Elif'],anna:['👩','Frau Becker']};
const cxMark=t=>esc(t).replace(/\*([^*]+)\*/g,'<mark>$1</mark>');
const cxSay=t=>String(t).replace(/\*/g,'').replace(/[^\p{L}\p{N}\s.,!?:\-]/gu,' ').replace(/\s+/g,' ').trim();
function ctxBody(s){
  const left=s.lines[0][0];
  return `<div class="tc-t">${esc(s.title)}</div>
  <div class="cx">${s.lines.map(l=>`<button class="cxl${l[0]===left?'':' r'}" data-a="tsay" data-w="${esc(cxSay(l[1]))}"><span class="cxa">${SPK[l[0]][0]}<small>${SPK[l[0]][1]}</small></span><span class="cxb">${cxMark(l[1])}</span></button>`).join('')}</div>
  <div class="tc-p"><button class="tpp" data-a="tsay" data-w="${esc(s.lines.map(l=>cxSay(l[1])).join(' '))}"><span>🔊 ${isDe()||(LIB.pv&&LIB.pv.q.de)?'Alles hören':'Hepsini dinle'}</span></button></div>
  <div class="tc-n">👩‍🏫 ${esc(s.note||'Önce dinleyin, sonra sınıfa sorun: Sarı kelimeler ne demek olabilir? Cevabı söylemeyin; resimlerden ve bildikleri kelimelerden bulsunlar.')}</div>`;
}
// keşfet sorularında diyalog tahtada görünür kalır (öğrenci ipucunu oradan bulur)
const cxStrip=q=>q&&q.cx?`<div class="cxs">${q.cx.map(l=>`<span><b>${SPK[l[0]][1]}:</b> ${cxMark(l[1])}</span>`).join('')}</div>`:'';
const kq=(cx,pr,right,wrong,o)=>Object.assign(mc('🔍 Keşfet',pr,right,wrong,25,o),{cx});
// ---- yıl takvimi: 12 ay sırayla, numaralı, mevsim renginde ----
const MONS=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const SEAS=[['🌸','Frühling','ilkbahar'],['☀️','Sommer','yaz'],['🍂','Herbst','sonbahar'],['❄️','Winter','kış']];
const seaOf=i=>[3,3,0,0,0,1,1,1,2,2,2,3][i];
function yearBody(s){
  return `<div class="tc-t">${esc(s.title)}</div>
  <div class="yr">${MONS.map((m,i)=>`<button class="ym s${seaOf(i)}" data-a="tsay" data-w="${m}"><i>${i+1}</i><span class="ye">${SEAS[seaOf(i)][0]}</span><b>${m}</b>${i===11?'<em>🎄 Weihnachten ⭐</em>':''}</button>`).join('')}</div>
  <div class="yl">${SEAS.map((x,k)=>`<span class="s${k}">${x[0]} <b>${x[1]}</b>: ${MONS.filter((m,i)=>seaOf(i)===k).sort((p,q)=>((MONS.indexOf(p)+1)%12)-((MONS.indexOf(q)+1)%12)).join(' · ')}</span>`).join('')}</div>
  ${s.note?`<div class="tc-n">👩‍🏫 ${esc(s.note)}</div>`:''}`;
}

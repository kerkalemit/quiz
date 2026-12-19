// ---- Önizleme: konuya basınca içerik telefonsuz, adım adım gezilir (bağlantı kurulmaz) ----
const PV_IC={duel:'💬',story:'📖',slide:'🖼️',multi:'☑️',pair:'🔗',art:'🎨',listen:'🔊',open:'💬',brain:'💡',drop:'📍',ctx:'💬',teach:'🃏',banner:'🚩',mola:'☕',miss:'🔎',cloze:'🔤',tf:'✔',order:'🔢',type:'✍️',slider:'🎚️',pin:'🎯',poll:'📊',cloud:'☁️',scale:'📏',nps:'📈'};
function pvOpen(id){const q=QUIZZES.find(x=>x.id===id);if(!q||typeof q.build!=='function')return libStart(id);LIB.pv={id,q,steps:q.build(0),i:0};render()}
function pvGo(i){const v=LIB.pv;if(!v)return;v.i=Math.max(0,Math.min(v.steps.length-1,i));render();const c=document.querySelector('.pv-o .on');if(c&&c.scrollIntoView)c.scrollIntoView({block:'nearest',inline:'center'})}
function pvQ(s,v){
  // soru: tahtadaki kart + şıklar; doğru cevap işaretli
  const keep={qs:H.qs,qi:H.qi,q:H.q,T:H.T,quiz:H.quiz};let out='';
  try{
    H.qs=v.steps;H.qi=v.i;H.q=s;H.T=s.T||TIME[s.t]||15;H.quiz=v.q;
    const m=qMsg(s);let ans='',mid='';
    if(m.opts&&!ACTT.has(s.t)){const oks=okSet();mid=`<div class="bopts${(m.opts.length===3||m.opts.length>4)?' c3':(m.opts.length===2?' c2':'')}">`+m.opts.map((o,i)=>`<div class="bo ${m.ty==='tf'?'tf '+o.c:(m.ty==='art'?'art '+o.c:'k'+i)}${oks.has(i)?' ok':' dim'}">${(m.ty==='tf'||m.ty==='art')?'':`<b class="lt">${LET[i]}</b>`}<span>${m.ty==='art'?esc(o.w):lbl(o)}</span></div>`).join('')+`</div>`;ans=s.c?s.c.f1:''}
    else if(m.L){mid=bPairHTML(m,true);ans=''}
    else if(m.lets){mid=`<div class="btoks">${m.lets.map(t=>`<span class="btok lt">${esc(t.c)}</span>`).join('')}</div>`;ans=s.c?s.c.f1:''}
    else if(m.opts){mid=`<div class="bopts${(m.opts.length===3||m.opts.length>4)?' c3':''}">`+m.opts.map((o,i)=>`<div class="bo k${i}"><b class="lt">${LET[i]}</b><span>${lbl(o)}</span></div>`).join('')+`</div>`;ans='Anket · puansız'}
    else if(m.toks){mid=`<div class="btoks">${m.toks.map(t=>`<span class="btok">${esc(t.w)}</span>`).join('')}</div>`;ans=s.c?s.c.f1:''}
    else if(s.t==='type'){mid=`<div class="typehint">✍️ Öğrenci cevabı telefonuna yazar</div>`;ans=(s.alts||[]).join(' / ')}
    else if(s.t==='slider'){mid=bNewHTML(m);ans=String(s.fa||s.ans)}
    else if(s.t==='pin'){mid=`<div class="scenew">${sceneHTML(s.scene,{target:{x:s.tx,y:s.ty,r:s.R}})}</div>`;ans=s.c?s.c.f1:''}
    else{mid=bNewHTML(m);ans='Etkinlik · puansız'}
    out=`<div class="pv-q">${cxStrip(s)}${cardHTML(m)}<div class="bq-mid">${mid}</div>${ans?`<div class="ansbox"><div class="a1">✔ ${esc(ans)}</div></div>`:''}<div class="pv-i">⏱ ${H.T} sn${ACTT.has(s.t)?'':' · puanlı'}</div></div>`;
  }catch(e){out=`<div class="empty">Bu adım önizlenemedi.</div>`}
  Object.assign(H,keep);
  return out;
}
function pvHTML(){
  const v=LIB.pv,s=v.steps[v.i],N=v.steps.length;
  let body;
  if(s.t==='mola')body=`<div class="tc-m"><div class="tc-b"><div class="tb-e">☕</div><div class="tb-t">Mola</div><div class="tb-s">Mini oyun kendiliğinden açılır (oylama → oyun → puanlar), sonra ders kaldığı yerden devam eder.</div></div></div>`;
  else if(s.t==='miss')body=`<div class="tc-m"><div class="tc-b"><div class="tb-e">🔎</div><div class="tb-t">Hata analizi</div><div class="tb-s">Derste en çok yanlış yapılan 3 soru, doğru cevaplarıyla burada listelenir.</div></div></div>`;
  else if(STEPT.has(s.t))body=`<div class="tc-m">${stepBodyHTML(s)}</div>`;
  else body=pvQ(s,v);
  let last=null;
  const gid=[];{let g=0,l=null;v.steps.forEach((x,i)=>{if(x.sg&&x.sg!==l){g++;l=x.sg}gid[i]=g})}   // aynı adlı bölümler (iki Geschichte) ayrı sayılır
  const chips=v.steps.map((x,i)=>{const act=gid[i]===gid[v.i]&&!!s.sg;const h=x.sg&&x.sg!==last?sgPill(x.sg,act,act&&isQ(s)?(TAGN[s.t]||TAG[s.t]||''):'',` data-a="pvgo" data-i="${i>0&&v.steps[i-1].t==='banner'&&!v.steps[i-1].sg?i-1:i}"`):'';if(x.sg)last=x.sg;return h+`<button class="pv-c${i===v.i?' on':''}${isQ(x)?'':' st'}" data-a="pvgo" data-i="${i}" title="${esc(x.title||x.key||x.q||'')}">${PV_IC[x.t]||'•'}</button>`}).join('');
  const nq=v.steps.filter(isQ).length;
  return `<div class="bq tch pv"><div class="bq-top"><button class="btn ghost" data-a="pvclose">← ${MODE==='host'?'Lobiye dön':(v.noLive?'Editöre dön':'Geri')}</button><span class="pill">👁 ${esc(v.q.n)}</span>${s.sg?sgPill(s.sg,1):''}<span class="sp"></span><span class="pill"><b>${v.i+1}</b>/${N} · ${nq} soru</span>${MODE==='host'||v.noLive?'':`<button class="btn go" data-a="pvstart">▶ Canlı sun</button>`}</div>
  <div class="pv-o">${chips}</div>
  ${body}
  <div class="bq-foot"><span class="pv-h">⚠ Doğru cevaplar görünür · ← → tuşlarıyla da gezebilirsiniz · şıkların sırası derste karışır</span><span class="sp"></span><button class="btn ghost" data-a="pvprev"${v.i?'':' disabled'}>◀ Önceki</button><button class="btn y" data-a="pvnext"${v.i<N-1?'':' disabled'}>Sonraki ▶</button></div></div>`;
}
document.addEventListener('keydown',e=>{if(!LIB.pv||!(MODE==='home'||(MODE==='host'&&H.phase==='lobby'))||document.getElementById('gmOv'))return;if(e.key==='ArrowRight'){e.preventDefault();pvGo(LIB.pv.i+1)}else if(e.key==='ArrowLeft'){e.preventDefault();pvGo(LIB.pv.i-1)}else if(e.key==='Escape'){LIB.pv=null;render();if(OZ.pvBack){OZ.pvBack=0;ozShow()}}});

// ---- Mini oyunlar klasöründen tek başına oyun (quiz yok): lobi → oyun → sonuç ----
function soloStart(id){
  if(!mgGet(id))return;
  H.solo=id;TOPIC=null;TOPICN='';MODE='host';hostStart();
}
function soloGo(){
  if(MODE!=='host'||H.phase!=='lobby'||!H.solo||!onl().length)return;
  if(!H.gid||H.soloGid!==H.gid){H.gid=Date.now();H.soloGid=H.gid;H.rows=[];H.mrows=[];H.mgAll=new Map();H.mgN=0;H.rep=null}
  mgOpen('lobby',H.solo);
}

// ===== LIVE:BEGIN Konu sayfası → oyun türü seçimi (→ lobi) + arka plan rengi =====
// Akış: klasörde bir konuya dokun → konu sayfası (sorular ızgarada, cevaplar gizlenebilir) → "Canlı sun" → oyun türü → lobi.
// Arka plan rengi: öğretmen ⚙️ Ayarlar'dan seçer; tahta ve bağlı bütün telefonlar aynı renge geçer ({t:'bg'} mesajı).
const BGS=[['Lacivert','#13122f'],['Mor','#3b1a78'],['Mavi','#0f3d7a'],['Turkuaz','#0b4f5c'],['Yeşil','#14532d'],['Bordo','#6b1530'],['Kahve','#6b3410'],['Antrasit','#1f2430']];
const bgOf=i=>(BGS[i]||BGS[0])[1];
function bgApply(){
  const c=MODE==='host'?bgOf(H.set.bg):(MODE==='play'&&P.bg!=null?bgOf(P.bg):''),s=document.documentElement.style;
  if(c)s.setProperty('--bg',c);else s.removeProperty('--bg');
}
function bgSet(i){H.set.bg=Math.max(0,Math.min(BGS.length-1,i|0));saveSet();bcast({t:'bg',c:H.set.bg});bgApply();sideRender()}
// oyun türleri: klasik (hız önemsiz) · hız yarışı · kendi hızında (hazırlanıyor) · telefonsuz
const GMODES=[
  {k:'klasik',e:'🧠',n:'Klasik',s:'Hız önemsiz',tags:['Yarışma','Düşünerek'],d:'Soru tahtada, cevap telefonda. Her doğru cevap aynı puanı alır; acele etmek kazandırmaz, doğru düşünen kazanır. Üst üste doğrular küçük bir seri bonusu getirir.'},
  {k:'hiz',e:'⚡',n:'Hız yarışı',s:'Hızlı olan kazanır',tags:['Yarışma','Hız'],d:'Soru tahtada, cevap telefonda. Doğru cevap 500 puan + ne kadar hızlıysa 500 puana kadar hız bonusu. Yanlış cevap 0 puan: rastgele basmak kazandırmaz.'},
  {k:'solo',e:'🏃',n:'Kendi hızında',s:'Sorular telefonda',tags:['Bireysel','Yarış yok'],d:'Her öğrenci anlatım kartlarını ve soruları kendi telefonunda, kendi hızında geçer. Tahtada herkesin avatarı ve ilerlemesi görünür; sıralama yok. En az %70 doğru yapıp bitiren telefonunda mini oyun oynar; yapamayan yanlışlarının doğrularını görür.'},
  {k:'off',e:'📝',n:'Telefonsuz',s:'Cevap deftere',tags:['Telefon yok','Defter'],d:'Sorular tahtada görünür, öğrenciler cevabı defterine yazar (ör. 7 A). Telefon, puan ve sıralama yok.'}
];
const gmOf=k=>GMODES.find(m=>m.k===k)||GMODES[0];
const msOk=(m,q)=>!m.soon&&(m.k!=='off'||!!(q&&q.off));
H.mode='klasik';

// ---- konu sayfası ----
const QD={gn:null,st:null,at:0,busy:false,view:'grid'};
try{const v=localStorage.getItem('dr6q.qdv');if(v==='grid'||v==='list'||v==='mini')QD.view=v}catch(e){}
function qdMake(id){
  const q=QUIZZES.find(x=>x.id===id);if(!q||typeof q.build!=='function')return null;
  let steps=[];try{steps=q.build(0)||[]}catch(e){}
  return{id,q,steps,hide:false};
}
function qdOpen(id){
  const v=qdMake(id);if(!v)return libStart(id);
  LIB.qd=v;LIB.ms=null;LIB.pv=null;render();qdStats();
  const a=$('#app');if(a)a.scrollTop=0;
}
function qdClose(){LIB.qd=null;LIB.ms=null;hwAsgClose();render()}
// kaç kez oynandı / kaç katılım: küçük iki liste (oyun adları + oyun başına katılımcı sayısı), oturumda bir kez okunur
async function qdStats(){
  if(!TQ.code||!window.FBX||(AUTH.secure&&!AUTH.teacher)||QD.busy||(QD.gn&&Date.now()-QD.at<120000))return;
  QD.busy=true;
  try{
    const r=await Promise.all([FBX.get(tp()+'/gn').catch(()=>null),FBX.get(tp()+'/st').catch(()=>null)]);
    QD.gn=r[0]&&typeof r[0]==='object'?r[0]:{};QD.st=r[1]&&typeof r[1]==='object'?r[1]:{};QD.at=Date.now();
  }catch(e){}
  QD.busy=false;
  if(MODE==='home'&&LIB.qd&&!LIB.pv)render();
}
function qdStatHTML(q){
  if(!QD.gn)return '';
  const nm=String(q.e+' '+q.n).slice(0,60);let plays=0,kids=0;
  for(const k in QD.gn)if(QD.gn[k]===nm)plays++;
  const st=QD.st&&QD.st[q.id];if(st&&typeof st==='object')for(const k in st)kids+=+st[k]||0;
  return plays||kids?`<span>▶ ${plays} kez oynandı</span>${kids?`<span>👤 ${kids} katılım</span>`:''}`:'';
}
function qdCard(s,k,v){
  const keep={qs:H.qs,qi:H.qi,q:H.q,T:H.T,quiz:H.quiz};let out='';
  try{
    H.qs=v.steps;H.qi=v.steps.indexOf(s);H.q=s;H.T=s.T||TIME[s.t]||15;H.quiz=v.q;
    const m=qMsg(s),o=m.pr||{w:''},act=ACTT.has(s.t),show=!v.hide;
    const t2=o.t2?`<div class="qd-t2">${pw({w:o.t2})}</div>`:'';
    const main=prImgH(o)+((o.img&&!o.w)?'':o.svg?`<div class="qd-pic">${picSVG(o.svg)}</div>${t2}`:(o.big?`<div class="qd-em">${esc(o.w)}</div>${t2}`:`<div class="qd-w${String(o.w||'').length>40?' sm':''}">${pw(o)}</div>${t2}`));
    let body='',ans='';
    if(m.opts){
      const oks=act?new Set():okSet(),ci=act?-1:(oks.size?[...oks][0]:-1);
      body=`<div class="qd-o${(m.opts.length===3||m.opts.length>4)?' c3':''}">`+m.opts.map((x,i)=>{
        const col=m.ty==='tf'?'tf '+x.c:(m.ty==='art'?'art '+x.c:'k'+i);
        return `<div class="qd-b ${col}${show&&!act?(oks.has(i)?' ok':' no'):''}">${(m.ty==='tf'||m.ty==='art')?'':`<b>${LET[i]}</b>`}<span>${m.ty==='art'?esc(x.w):lbl(x)}</span>${show&&oks.has(i)?'<i>✓</i>':''}</div>`}).join('')+`</div>`;
      if(act)ans='Anket · puansız';
      else if(ci>=0){ans=m.ty==='tf'?(s.truth?'Richtig':'Falsch'):[...oks].map(i=>String(m.opts[i].w||'').replace(/\u200b/g,'')||'🖼️').join(' · ')}
    }
    else if(m.toks){body=`<div class="qd-tk">${m.toks.map(t=>`<span>${esc(t.w)}</span>`).join('')}</div>`;ans=s.c?s.c.f1:''}
    else if(m.lets){body=`<div class="qd-tk">${m.lets.map(t=>`<span>${esc(t.c)}</span>`).join('')}</div>`;ans=s.c?s.c.f1:''}
    else if(m.L){body=`<div class="qd-tk qd-pr">${(show?s.L.map((l,i)=>esc(l)+' ↔ '+esc(s.R[s.rk.indexOf(i)])):m.L.map(esc)).map(x=>`<span>${x}</span>`).join('')}</div>`;ans=show?'':''}
    else if(s.t==='type'||s.t==='typec'){body=`<div class="qd-h">✍️ Öğrenci cevabı yazar</div>`;ans=(s.alts||[]).join(' / ')||(s.c?s.c.f1:'')}
    else if(s.t==='slider'){body=`<div class="qd-h">🎚️ ${m.min} … ${m.max}</div>`;ans=String(s.fa||s.ans)}
    else if(s.t==='drop'){body=`<div class="qd-sc">${sceneHTML(s.scene)}</div>`;ans='Etkinlik · puansız'}
    else if(s.t==='pin'){body=`<div class="qd-sc">${sceneHTML(s.scene,show?{target:{x:s.tx,y:s.ty,r:s.R}}:undefined)}</div>`;ans=s.c?s.c.f1:(ITEMS[s.id]?clean(ITEMS[s.id].de):'')}
    else{body=`<div class="qd-h">${PV_IC[s.t]||'💬'} Etkinlik</div>`;ans='Etkinlik · puansız'}
    const optQ=!!m.opts&&!act;
    const al=act?`<div class="qd-a n">${esc(ans)}</div>`:(ans?`<div class="qd-a${optQ?' mo':''}${show?'':' hid'}">${show?'✓ '+esc(ans):'Cevap gizli'}</div>`:'');
    out=`<div class="qd-c"><div class="qd-ct"><b>${k}</b><span>${esc(m.tag||'')}</span><em>⏱ ${H.T} sn</em></div><div class="qd-q">${main}${m.sub?`<div class="qd-s">${esc(m.sub)}</div>`:''}</div>${body}${al}</div>`;
  }catch(e){out=`<div class="qd-c"><div class="qd-ct"><b>${k}</b></div><div class="qd-h">Bu soru önizlenemedi.</div></div>`}
  Object.assign(H,keep);
  return out;
}
// hikâye kartı: kareler küçük karakter resimleri (ya da kare resmi) + konuşma satırları
function qdStoryCard(s){
  const fr=(f,i)=>{
    const pic=f.cast?`<div class="qds-p${f.bg?' bgd':''}"${bgAttr(f.bg)}>${f.cast.map(([id,a])=>`<img${stProp(id)?' class="pp"':''} src="${stProp(id)||chImg(id,a)}" alt="">`).join('')}</div>`:(f.img?`<div class="qds-p im"><img src="${esc(f.img)}" alt=""></div>`:'');
    return `<div class="qds-f"><b>${i+1}</b>${pic}<div class="qds-l">${f.l.map(l=>`<div><em style="color:${STC[l[0]]||'#475569'}">${esc(STN[l[0]]||l[0])}</em> ${cxMark(l[1])}</div>`).join('')}</div></div>`};
  return `<div class="qd-c qd-sty"><div class="qd-ct"><b>📖</b><span>${esc(s.title||'Geschichte')}</span><em>${s.frames.length} kare</em></div><div class="qds">${s.frames.map(fr).join('')}</div></div>`;
}
function qdHTML(){
  const v=LIB.qd,q=v.q,f=folderOf(q.folder),qs=v.steps.filter(isQ),nT=v.steps.length-qs.length;
  let last=null,k=0;
  // sorular + hikâyeler ders sırasıyla (diğer anlatım ekranları sayılır)
  const cards=v.steps.filter(s=>isQ(s)||s.t==='story').map(s=>{const g=s.sg&&s.sg!==last?`<div class="qd-g">${esc(s.sg)}</div>`:'';if(s.sg)last=s.sg;return g+(s.t==='story'?qdStoryCard(s):qdCard(s,++k,v))}).join('');
  if(!QD.gn&&!QD.busy)setTimeout(qdStats,0);
  const vb=(id,ic,t)=>`<button class="${QD.view===id?'on':''}" data-a="qdview" data-v="${id}" title="${t}">${ic}</button>`;
  const st=qdStatHTML(q);
  return `<div class="qd"><div class="qd-in">
  <div class="qd-nav"><button class="btn ghost" data-a="qdclose">← ${f?esc(f.n):'Geri'}</button></div>
  <div class="qd-main">
    <div class="qd-head"><div class="qd-cov">${esc(q.e||'📘')}</div><div class="qd-hd">${q.ul?`<div class="qd-k">${esc(q.ul)}</div>`:''}<h1>${esc(q.n)}</h1>${q.d?`<div class="qd-d">${esc(q.d)}</div>`:''}${st?`<div class="qd-st">${st}</div>`:''}</div></div>
    <div class="qd-bar"><b>Sorular (${qs.length})</b>${nT?`<span class="qd-x">+ ${nT} anlatım ekranı</span>`:''}<span class="sp"></span><button class="qd-hide" data-a="qdhide">${v.hide?'👁 Cevapları göster':'🙈 Cevapları gizle'}</button><div class="qd-vw">${vb('list','▭','Tek sütun')}${vb('grid','▦','Izgara')}${vb('mini','☰','Kısa liste')}</div></div>
    <div class="qd-grid v-${QD.view}">${cards||'<div class="qd-h">Bu konuda soru yok.</div>'}</div>
  </div>
  <aside class="qd-side"><div class="qd-sh">Derste oyna</div>
    <button class="qd-act go" data-a="qdlive"><span>▶</span><div><b>Canlı sun</b><small>Tahtada aç, öğrenciler QR kodla katılır</small></div><i>›</i></button>
    <button class="qd-act" data-a="qdasg"><span>📚</span><div><b>Ödev ver</b><small>Sınıfları ve son günü seç</small></div><i>›</i></button>
    <div class="qd-sh">İncele</div>
    <button class="qd-act" data-a="qdpv"><span>👁</span><div><b>Adım adım önizle</b><small>Anlatım ekranlarıyla birlikte, sırayla</small></div><i>›</i></button>
    ${q.oz?`<div class="qd-sh">Oluştur</div><button class="qd-act" data-a="ozedit" data-id="${esc(q.oz)}"><span>✏️</span><div><b>Düzenle</b><small>Soruları ve slaytları değiştir</small></div><i>›</i></button>`:''}
  </aside></div></div>`;
}

// ---- oyun türü seçimi ----
function msOpen(id){
  if(!LIB.qd||LIB.qd.id!==id){const v=qdMake(id);if(!v)return libStart(id);LIB.qd=v}
  let sel='klasik';try{const s=localStorage.getItem('dr6q.mode');if(s&&msOk(gmOf(s),LIB.qd.q)&&gmOf(s).k===s)sel=s}catch(e){}
  LIB.ms={id,sel};LIB.pv=null;hwAsgClose();render();
  const a=$('#app');if(a)a.scrollTop=0;
}
function msGo(){
  const v=LIB.ms,d=LIB.qd;if(!v||!d)return;const m=gmOf(v.sel),q=d.q;if(!msOk(m,q))return;
  try{localStorage.setItem('dr6q.mode',m.k)}catch(e){}
  LIB.ms=null;H.mode=m.k==='hiz'?'hiz':(m.k==='solo'?'solo':'klasik');
  if(m.k==='off'){LIB.pv=null;H.solo=null;H.quiz=q;TOPIC=q.topics&&q.topics.length?new Set(q.topics):null;TOPICN=q.e+' '+q.n;offStart();return}
  libStart(v.id);
}
// küçük çizim: tahta + telefon (türü tek bakışta anlatır)
function msMock(k){
  const o4=`<i class="k0"></i><i class="k1"></i><i class="k2"></i><i class="k3"></i>`;
  const board=(inner)=>`<div class="gmm-board">${inner}</div>`;
  const phone=(inner)=>`<div class="gmm-phone"><u></u>${inner}</div>`;
  const q=`<div class="gmm-q">Was ist das? 🍎</div>`;
  if(k==='hiz')return `<div class="gmm">${board(`<div class="gmm-t lo">3</div>${q}<div class="gmm-o">${o4}</div>`)}${phone(`<div class="gmm-o">${o4}</div>`)}<div class="gmm-bd y">⚡ +940</div></div>`;
  if(k==='solo')return `<div class="gmm">${board(`<div class="gmm-pr"><i style="--w:92%"></i><i style="--w:64%"></i><i style="--w:78%"></i><i style="--w:41%"></i><i style="--w:100%" class="fin"></i></div>`)}${phone(`${q.replace('gmm-q','gmm-q s')}<div class="gmm-o">${o4}</div>`)}<div class="gmm-bd">🏁 7 / 15</div></div>`;
  if(k==='off')return `<div class="gmm">${board(`${q}<div class="gmm-o l"><i class="k0">A</i><i class="k1">B</i><i class="k2">C</i><i class="k3">D</i></div>`)}<div class="gmm-note">📓<b>7 A</b></div><div class="gmm-bd">📵 Telefon yok</div></div>`;
  return `<div class="gmm">${board(`<div class="gmm-t">12</div>${q}<div class="gmm-o">${o4}</div>`)}${phone(`<div class="gmm-o">${o4}</div>`)}<div class="gmm-bd g">✓ +100</div></div>`;
}
function msHTML(){
  const v=LIB.ms,q=LIB.qd.q,m=gmOf(v.sel),ok=msOk(m,q);
  const why=m.soon?'Bu tür hazırlanıyor':(m.k==='off'&&!q.off?'Bu konuda telefonsuz mod yok':'');
  return `<div class="gms"><div class="ms-in">
  <div class="qd-nav"><button class="btn ghost" data-a="msback">← ${esc(q.n)}</button></div>
  <div class="ms-hero"><div class="ms-pv">${msMock(m.k)}</div>
    <div class="ms-info"><h1>${m.e} ${esc(m.n)}</h1><div class="ms-tags">${m.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div><p>${esc(m.d)}</p>${m.k==='solo'?spMgPickHTML():''}
      <div class="ms-go"><span class="ms-gq">${esc(q.e||'')} ${esc(q.n)}</span><button class="btn go" data-a="msgo"${ok?'':' disabled'}>${ok?'Başlat ▶':esc(why)}</button></div></div></div>
  <div class="ms-sel">Oyun türünü seç</div>
  <div class="ms-cards">${GMODES.map(x=>{const dis=x.k==='off'&&!q.off;return `<button class="ms-card${x.k===m.k?' on':''}${x.soon||dis?' soon':''}" data-a="mssel" data-k="${x.k}"><span class="ms-ce">${x.e}</span><b>${esc(x.n)}</b><small>${esc(x.s)}</small>${x.soon?'<em>Yakında</em>':(dis?'<em>Bu konuda yok</em>':'')}</button>`}).join('')}</div>
  </div></div>`;
}
// ===== LIVE:END =====

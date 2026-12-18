// ---- Klasördeki ayrı HTML oyunlarını (LINKS) uygulamanın üstünde açar ----
function gameOpen(url,name){
  if(!url||document.getElementById('gmOv'))return;
  if(stuView()&&HW.tok&&/^games\/(odev|lesen)-/.test(url))url+=(url.includes('?')?'&':'?')+'ui='+SLG.lang;
  const o=document.createElement('div');o.id='gmOv';
  o.style.cssText='position:fixed;inset:0;z-index:9999;background:#0b1026;display:flex;flex-direction:column';
  o.innerHTML='<div style="flex:none;height:34px;display:flex;align-items:center;gap:10px;padding:0 10px;background:#1e1b4b;color:#fff;font:700 14px system-ui,sans-serif"><button id="gmX" style="background:#ffffff22;color:#fff;border:0;border-radius:8px;padding:4px 12px;font:inherit;cursor:pointer">← Klasöre dön</button><span style="opacity:.8">'+esc(name||'')+'</span></div><iframe src="'+esc(url+(url.indexOf('?')<0?'?':'&')+'v='+Date.now())+'" allow="fullscreen; autoplay" style="flex:1;width:100%;border:0;background:#0b1026"></iframe>';
  if(stuView()&&HW.tok)o.querySelector('#gmX').textContent=uiText('← Geri','← Zurück');
  document.body.appendChild(o);
  const close=()=>{o.remove();document.removeEventListener('keydown',kd);try{hwPFlush()}catch(e){}if(HW.tok&&hwVisible())render()};
  const kd=e=>{if(e.key==='Escape')close()};
  document.addEventListener('keydown',kd);
  o.querySelector('#gmX').onclick=close;
}

// ===== Öğretmen paneli: Panom · Sınıflar · İstatistikler =====
// Öğretmen girişinden sonra açılan ana sayfa. Üst çubuk: kimlik, arama, aktif ödev sayısı, zil (yaklaşan teslimler),
// Ayarlar, Yeni Oluştur, Çıkış. Altında üç sekme (Kütüphane bilerek yok). Klasör sayfaları da bu çerçevenin içinde açılır.
// Panom ucuz verilerle dolar: sınıf listesi, ödev atamaları (hw/h/asg), oynanan dersler (gn: g<zaman> → konu adı).
// Sınıflar ve İstatistikler canlı ders kayıtlarını (logs) yalnızca bu sekmeler açılınca okur (5 dk önbellek, 🔄 Yenile).
const DSH={tab:'panom',cls:'',qs:'',qall:false,tm:null,q:'',sOpen:false,sFocus:false,bell:false,init:false,busy:false,p:null,sg:''};
const DST={rows:null,brows:null,at:0,busy:false,err:''};
const DSH_LV={5:'Başlangıç Seviyesi',6:'A1 Seviye',7:'A2 Seviye'};
const dshOn=()=>!AUTH.secure||AUTH.teacher;
const DSH_IC={
  house:'<path d="M2 11 12 2l10 9h-3v10h-5v-7h-4v7H5V11Z"/>',
  cap:'<path d="m1 9 11-5 11 5-11 5zM5 11v6q7 5 14 0v-6M22 10v8"/>',
  person:'<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  mask:'<path d="M3 3q9 5 18 0v8c0 5-4 9-9 11-5-2-9-6-9-11Z M7 10l2 1m6 0 2-1m-8 5q3 3 6 0"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  gear:'<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  pen:'<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
  out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  grid:'<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  chart:'<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  chev:'<path d="m9 18 6-6-6-6"/>',
  back:'<path d="m15 18-6-6 6-6"/>',
  arrow:'<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  refresh:'<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  bars:'<path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  play:'<polygon points="7 4 19 12 7 20 7 4"/>',
  zap:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  trend:'<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  layers:'<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/>'
};
const DSH_STAR='<svg class="dsh-sp %" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z" fill="currentColor"/></svg>';
const dshIc=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DSH_IC[k]||''}</svg>`;
const dshFold=s=>String(s||'').toLocaleLowerCase('tr').replace(/[çğıöşüäß]/g,c=>({'ç':'c','ğ':'g','ı':'i','ö':'o','ş':'s','ü':'u','ä':'a','ß':'ss'})[c]).replace(/[^a-z0-9]+/g,' ').trim();
const dshPad=n=>String(n).padStart(2,'0');
const dshDate=t=>{const d=new Date(t);return dshPad(d.getDate())+'.'+dshPad(d.getMonth()+1)};
const dshDays=a=>{const t=new Date();t.setHours(0,0,0,0);return Math.round((new Date(a.due+'T00:00:00').getTime()-t.getTime())/864e5)};
const dshKids=c=>(H.roster[c]||[]).filter(x=>x&&!isTestName(x.n));
const dshRosterN=()=>CLASSES.reduce((s,c)=>s+dshKids(c).length,0);
const dshQName=q=>String(q.e+' '+q.n).slice(0,60);
const dshQByName=nm=>QUIZZES.find(q=>folderOf(q.folder)&&dshQName(q)===nm);
function dshPlayed(q){if(!QD.gn)return false;const nm=dshQName(q);for(const k in QD.gn)if(QD.gn[k]===nm)return true;return false}
function dshAsg(){   // bütün ödev atamaları: {l: ödev, c: sınıf, a: {due,at}, due, open}
  const out=[];if(!HWA.asg)return out;
  hwLinks().forEach(l=>{const m=HWA.asg[l.id];if(!m||typeof m!=='object')return;Object.keys(m).forEach(c=>{const a=hwAsgOf(l.id,c);if(a&&CLASSES.includes(c))out.push({l,c,a,due:hwtDue(a),open:hwtOpenOf(a)})})});
  return out;
}
const dshOpenAsg=()=>dshAsg().filter(x=>x.open).sort((p,q)=>(p.due||9e15)-(q.due||9e15)||CLASSES.indexOf(p.c)-CLASSES.indexOf(q.c));
function dshClsList(){
  const s=new Set(CLASSES.filter(c=>dshKids(c).length));dshAsg().forEach(x=>s.add(x.c));
  return s.size?CLASSES.filter(c=>s.has(c)):CLASSES.slice();
}
function dshLast(n){   // son canlı dersler (gn anahtarı oyunun başladığı zamanı taşır)
  if(!QD.gn)return [];
  return Object.keys(QD.gn).map(k=>({t:+k.replace(/^g/,'')||0,n:String(QD.gn[k]||'')})).filter(x=>x.t&&x.n).sort((a,b)=>b.t-a.t).slice(0,n)
    .map(x=>Object.assign(x,{d:dshDate(x.t),q:dshQByName(x.n)}));
}
function dshRe(){   // panel görünüyorsa yeniden çiz (oluştur editörü açıksa dokunma)
  if(MODE!=='home'||TPN.on||!dshOn()||LIB.qd||LIB.pv)return;
  const o=document.getElementById('oz');if(o&&o.style.display!=='none')return;
  render();
}
function dshInit(force){
  if(!window.FBX)return Promise.resolve();
  if(DSH.busy)return DSH.p;
  if(DSH.init&&!force)return Promise.resolve();
  DSH.busy=true;
  DSH.p=(async()=>{
    try{
      await Promise.all([
        CLASSES.some(c=>(H.roster[c]||[]).length)&&!force?null:loadRoster(),
        hwAsgLoad(),
        TQ.code?Promise.all([FBX.get(tp()+'/gn').catch(()=>null),FBX.get(tp()+'/st').catch(()=>null)]).then(r=>{QD.gn=r[0]&&typeof r[0]==='object'?r[0]:{};QD.st=r[1]&&typeof r[1]==='object'?r[1]:{};QD.at=Date.now()}):null
      ]);
    }catch(e){}
    DSH.init=true;DSH.busy=false;dshRe();
  })();
  return DSH.p;
}
async function dstLoad(force){
  if(DST.busy||!window.FBX)return;
  if(!force&&DST.rows&&Date.now()-DST.at<5*60000)return;
  if(!TQ.code){DST.err='Kayıtlar bu sitede kapalı.';dshRe();return}
  DST.busy=true;DST.err='';dshRe();
  try{
    const r=await Promise.all([fetchAllRows(),fetchAllBRows().catch(()=>[]),dshInit(true)]);
    DST.rows=r[0]||[];DST.brows=r[1]||[];
    const cs=[...new Set(dshAsg().map(x=>x.c))];
    await Promise.all(cs.map(c=>hwtLoadCls(c).catch(()=>{})));
    DST.at=Date.now();
  }catch(e){DST.err='Veriler alınamadı ('+(e&&e.message||e)+'). İnterneti kontrol edip 🔄 Yenile’ye bas.'}
  DST.busy=false;dshRe();
}
function dshReset(){Object.assign(DSH,{profile:false,tab:'panom',cls:'',qs:'',qall:false,tm:null,q:'',sOpen:false,bell:false,init:false,busy:false,p:null,sg:''});Object.assign(DST,{rows:null,brows:null,at:0,busy:false,err:''})}
{const lo=AUTH.logout;AUTH.logout=function(){dshReset();logcClear();gsClear();return lo.apply(this,arguments)}}   // çıkışta kayıt önbelleği de silinir

// ---- canlı ders kayıtlarından sayılar ----
// satır: [zaman, sınıf, no, ad, tür, soru, doğru, cevapladı, verilen, doğrusu, süre, grup, misafir, beceri, oyun]
const dstOK=r=>Array.isArray(r)&&r[1]&&!isTestName(r[3])&&!ACTT.has(r[4]);
const dstKid=r=>r[1]+'|'+(hwNo(r[2])||'~'+String(r[3]||'').trim().toLowerCase());
const dstPc=(ok,n)=>n?Math.round(ok/n*100):0;
function dstCalc(g){
  const R=(DST.rows||[]).filter(r=>dstOK(r)&&(!g||String(r[1])[0]===g));
  const G=new Map(),K=new Set(),C=new Map(),S=new Map(),W=new Map();let ok=0,ans=0;
  R.forEach(r=>{
    const gid=String(r[r.length-1]),k=dstKid(r),o=r[6]?1:0;ok+=o;if(r[7])ans++;K.add(k);
    let x=G.get(gid);if(!x){x={id:gid,t:+gid.replace(/^g/,'')||+r[0]||0,c:new Set(),k:new Set(),q:0,ok:0};G.set(gid,x)}
    x.c.add(r[1]);x.k.add(k);x.q++;x.ok+=o;
    let c=C.get(r[1]);if(!c){c={g:new Set(),k:new Set(),q:0,ok:0};C.set(r[1],c)}
    c.g.add(gid);c.k.add(k);c.q++;c.ok+=o;
    const sk=rowSkill(r);if(sk){const s=S.get(sk)||[0,0];s[0]+=o;s[1]++;S.set(sk,s)}
    if(sk==='kelime'||sk==='artikel'){
      const t=rpWord(r[9])||rpWord(r[5]);
      if(t&&!t.includes(',')&&!/^[\d\s:.]+$/.test(t)&&!/[.?!…]$/.test(t)&&skWords(t)<=3&&t.length<=28){const w=W.get(t)||[0,0];w[1]++;if(!o)w[0]++;W.set(t,w)}
    }
  });
  const words=[...W.entries()].filter(([t,w])=>w[0]>=2).sort((a,b)=>b[1][0]-a[1][0]||b[1][0]/b[1][1]-a[1][0]/a[1][1]).slice(0,8);
  return {n:R.length,ok,ans,G,K,C,S,words};
}

// ---- üst çubuk + sekmeler ----
// Görünüm tercihi bu tarayıcıya özeldir. Görsel yüklenemezse klasik panel çalışmaya devam eder.
const panoKey='hq.pano.classic';
let panoClassic=false, panoImage=null, panoMobile=null;
const panoNarrow=window.matchMedia('(max-width:700px)');
function panoMobileReady(){
  if(!panoNarrow.matches)return false;
  if(!panoMobile){
    panoMobile=new Image();
    panoMobile.onload=()=>document.querySelector('.dsh')?.classList.add('mobile-art');
    panoMobile.src='pano-mobil.webp';
  }
  return panoMobile.naturalWidth>0;
}
panoNarrow.addEventListener?.('change',()=>{
  const panel=document.querySelector('.dsh');
  if(panel&&!panoClassic)panel.classList.toggle('mobile-art',panoMobileReady());
});
try{panoClassic=localStorage.getItem(panoKey)==='1'}catch(e){}
function panoReady(){
  if(panoClassic || !window.CSS || !CSS.supports('width','1cqw'))return false;
  if(!panoImage){
    panoImage=new Image();
    panoImage.onload=()=>{if(!panoClassic)document.querySelector('.dsh')?.classList.add('illustrated')};
    panoImage.src='pano.webp';
  }
  return panoImage.naturalWidth>0;
}
document.addEventListener('keydown',e=>{
  if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('.dsh-c[role=button]')){
    e.preventDefault();
    if(!e.repeat)e.target.click();
  }
});
function dshShell(inner){
  if(!DSH.init&&!DSH.busy)setTimeout(()=>dshInit(),0);
  DSH.sFocus=!!(document.activeElement&&document.activeElement.id==='dsq');
  const op=DSH.init?dshOpenAsg():[],soon=op.filter(x=>dshDays(x.a)<=1),warn=Date.now()-TPN.armOut<4000;
  const tab=(k,i,n)=>`<button class="dsh-tab${DSH.tab===k?' on':''}" data-a="dtab" data-t="${k}">${dshIc(i)}<span>${n}</span></button>`;
  const sq=DSH.q.trim();
  const profile=!!DSH.profile;
  const mobileNav=`<nav class="pano-nav" aria-label="Öğretmen menüsü">
    ${tab('panom','house','Panom')}${tab('siniflar','cap','Sınıflar')}${tab('istatistik','chart','İstatistikler')}
    <button class="dsh-tab" data-a="chg">${dshIc('mask')}Karakterler</button>
    <button class="dsh-tab" data-a="panoProfile" aria-expanded="${profile}">${dshIc('person')}Profil</button>
  </nav>`;
  return `<div class="dsh${panoReady()?' illustrated':''}${!panoClassic&&panoMobileReady()?' mobile-art':''}${profile?' profile-open':''}"><div class="dsh-hd"><header class="dsh-top">
    <button class="dsh-id" data-a="dtab" data-t="panom" title="Panom">${logoImg('dsh-lg')}<span class="dsh-nm"><b>${APP_NAME}<span class="dsh-de"><i class="dsh-flag"></i>DE</span></b><small>Öğretmen paneli · <i>● Aktif</i></small></span></button>
    <div class="dsh-srch"><label>${dshIc('search')}<input id="dsq" type="search" autocomplete="off" spellcheck="false" placeholder="Ara… (sınıf, konu, ödev, oyun)" value="${esc(DSH.q)}"></label><div id="dsr" class="dsh-res${DSH.sOpen&&sq?' on':''}">${sq?dshSrHTML():''}</div></div>
    <div class="dsh-act">
      <button class="dsh-pill" data-a="dhw" data-c="" title="Süresi devam eden ödevler"><span class="dsh-fl">🔥</span><span><b>${DSH.init?op.length:'…'}</b><small>Aktif ödev</small></span></button>
      <div class="dsh-bw"><button class="dsh-ib" data-a="dbell" title="Yaklaşan teslimler">${dshIc('bell')}${soon.length?`<span class="dsh-dot">${soon.length}</span>`:''}</button><div class="dsh-bell${DSH.bell?' on':''}">${dshBellHTML(op)}</div></div>
      <button class="dsh-ib" data-a="tpanel" title="Ayarlar">${dshIc('gear')}<span class="pano-settings">Ayarlar</span></button>
      <button class="dsh-b gh" data-a="chg" title="Karakterler">🎭<span>Karakterler</span></button>
      <button class="dsh-b new" data-a="lopen" aria-label="Yeni Oluştur" data-f="olustur">${dshIc('pen')}<span>Yeni Oluştur</span></button>
      ${AUTH.secure?`<button class="dsh-b out${warn?' arm':''}" data-a="hout" aria-label="${warn?'Emin misin? Tekrar bas':'Çıkış'}">${dshIc('out')}<span>${warn?'Emin misin? Tekrar bas':'Çıkış'}</span></button>`:''}
    </div></header>
    <nav class="dsh-tabs">${tab('panom','grid','Panom')}${tab('siniflar','users','Sınıflar')}${tab('istatistik','chart','İstatistikler')}<button type="button" data-a="panoStyle" class="pano-switch">${panoClassic?'Yeni görünümü aç':'↶ Eski görünüme dön'}</button></nav></div>
    <main class="dsh-main${LIB.open&&!dshIsGrade(LIB.open)?' fo':''}">${inner}</main>${mobileNav}</div>`;
}
const dshAsgLi=x=>{const hot=dshDays(x.a)<=1;return `<button class="dsh-li" data-a="dhw" data-c="${x.c}"><span class="dsh-lc">${x.c}</span><span class="dsh-lt"><b>${esc(x.l.e||'📝')} ${esc(x.l.n)}</b><small>Son gün ${esc(hwDmy(x.a.due))}</small></span><span class="dsh-lb${hot?' hot':''}">${esc(hwtLeft(x.a)||'')}</span></button>`};
function dshBellHTML(op){
  if(!DSH.init)return '<div class="dsh-e">Yükleniyor…</div>';
  return `<div class="dsh-bh"><b>Yaklaşan teslimler</b><small>${op.length} aktif ödev</small></div>${op.length?op.slice(0,6).map(dshAsgLi).join(''):'<div class="dsh-e">Süresi devam eden ödev yok 🎉</div>'}${op.length?`<button class="dsh-more" data-a="dhw" data-c="">Ev ödevi takibini aç ${dshIc('arrow')}</button>`:''}`;
}

// ---- arama: klasörler, konular, ödevler, Lesezeit, mini oyunlar, sınıflar ----
function dshIndex(){
  const L=[];
  FOLDERS.concat(SUBFOLDERS).forEach(f=>L.push({k:'Klasör',eh:f.num?`<span class="dsr-n">${f.num}</span>`:'',e:f.e,n:f.n,d:f.parent?((folderOf(f.parent)||{}).n||''):'',a:`data-a="lopen" data-f="${esc(f.id)}"`}));
  QUIZZES.forEach(q=>{if(!folderOf(q.folder)||q.id==='oz-pv')return;L.push({k:'Konu',e:q.e,n:q.n,d:[(folderOf(q.folder)||{}).n,q.ul].filter(Boolean).join(' · '),x:q.d||'',a:`data-a="dsrq" data-q="${esc(q.id)}"`})});
  LINKS.forEach(l=>{
    if(l.folder==='odev')L.push({k:'Ödev',e:l.e,n:l.n,d:l.d||'',a:'data-a="dhw" data-c=""'});
    else L.push({k:l.folder==='lesen'?'Lesezeit':'Oyun',e:l.e,n:l.n,d:l.d||'',a:`data-a="lgame" data-u="${esc(l.url)}" data-n="${esc(l.n)}"`});
  });
  MG_GAMES.forEach(g=>L.push({k:'Mini oyun',e:g.e,n:g.n,d:g.t||g.d||'',a:`data-a="msolo0" data-g="${esc(g.id)}"`}));
  dshClsList().forEach(c=>{const n=dshKids(c).length;L.push({k:'Sınıf',e:'🏫',n:c,d:n?n+' öğrenci':'',x:c[0]+'. sınıf '+c[0]+' '+c[1],a:`data-a="dcls" data-c="${c}"`})});
  return L;
}
function dshSrHTML(){
  const q=dshFold(DSH.q);if(!q)return '';
  const ws=q.split(' ');
  const hits=dshIndex().map(x=>{
    const n=dshFold(x.n),h=n+' '+dshFold(x.d)+' '+dshFold(x.x)+' '+dshFold(x.k);
    if(!ws.every(w=>h.includes(w)))return null;
    return [n===q?0:n.startsWith(q)?1:n.includes(q)?2:3,x];
  }).filter(Boolean).sort((a,b)=>a[0]-b[0]).slice(0,8);
  if(!hits.length)return `<div class="dsr-0">“${esc(DSH.q.trim())}” için sonuç yok</div>`;
  return hits.map(([s,x],i)=>`<button class="dsr-i${i?'':' k'}" ${x.a}><span class="dsr-e">${x.eh||esc(x.e||'')}</span><span class="dsr-t"><b>${esc(x.n)}</b>${x.d?`<small>${esc(x.d)}</small>`:''}</span><span class="dsr-k">${x.k}</span></button>`).join('');
}
function dshSrUpd(){const r=$('#dsr');if(!r)return;const on=DSH.sOpen&&!!DSH.q.trim();r.innerHTML=on?dshSrHTML():'';r.classList.toggle('on',on)}
function dshAfter(){   // yeniden çizimden sonra arama kutusundaki imleç kaybolmasın
  if(!DSH.sFocus)return;const i=$('#dsq');if(!i)return;
  try{i.focus({preventScroll:true});const n=i.value.length;i.setSelectionRange(n,n)}catch(e){}
}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='dsq'){DSH.q=e.target.value;DSH.sOpen=true;dshSrUpd()}});
document.addEventListener('focusin',e=>{if(e.target&&e.target.id==='dsq'&&!DSH.sOpen){DSH.sOpen=true;dshSrUpd()}});
document.addEventListener('keydown',e=>{
  if(!e.target||e.target.id!=='dsq')return;
  if(e.key==='Enter'){e.preventDefault();const b=document.querySelector('#dsr .dsr-i');if(b)b.click()}
  else if(e.key==='Escape'){DSH.q='';e.target.value='';DSH.sOpen=false;dshSrUpd();e.target.blur()}
});
document.addEventListener('pointerdown',e=>{
  const t=e.target,in_=s=>!!(t&&t.closest&&t.closest(s));
  if(DSH.sOpen&&!in_('.dsh-srch')){DSH.sOpen=false;dshSrUpd()}
  if(DSH.bell&&!in_('.dsh-bw')){DSH.bell=false;const b=$('.dsh-bell');if(b)b.classList.remove('on')}
},true);
document.addEventListener('click',e=>{   // sonuca dokununca arama temizlenir
  const t=e.target;if(!(t&&t.closest&&t.closest('#dsr .dsr-i')))return;
  DSH.q='';DSH.sOpen=false;DSH.sFocus=false;const i=$('#dsq');if(i){i.value='';i.blur()}dshSrUpd();
},true);

// ---- Panom ----
function dshPanomHTML(){
  const nQ=['5','6','7'].reduce((s,f)=>s+folderItems(f).length,0),nS=dshRosterN(),op=DSH.init?dshOpenAsg():[];
  const k=(v,t)=>`<div class="dsh-k"><b>${v}</b><small>${t}</small></div>`;
  const wel=`<section class="dsh-wel"><div class="dsh-wt"><h1>Willkommen, Herr Hercan! 👋</h1><p>Almanca öğretim paneline hoş geldin. Bugün sınıflarının durumuna göz at.</p></div>
    <div class="dsh-ks">${k(DSH.init?(nS||'–'):'…','Öğrenci')}${k(nQ,'Toplam quiz')}${k(linksOf('odev').length,'Ödev')}${k(MG_GAMES.length,'Mini oyun')}</div></section>`;
  const grade=n=>{
    const f=folderOf(String(n));if(!f)return '';
    const its=folderItems(f.id),sn=subsOf(f.id).length,un=new Set(its.map(q=>q.u).filter(Boolean)).size;
    const pl=its.filter(dshPlayed).length,pc=its.length?Math.round(pl/its.length*100):0;
    return `<div class="dsh-c g${n}" role="button" tabindex="0" data-a="lopen" data-f="${f.id}">
      <div class="dsh-art"><span class="dsh-num">${n}</span>${DSH_STAR.replace('%','sp1')}${DSH_STAR.replace('%','sp2')}${DSH_STAR.replace('%','sp3')}</div>
      <div class="dsh-cn">${n}. Sınıf Almanca</div>
      <div class="dsh-ch">${sn?`<span>📁 ${sn} Klasör · ${its.length} Quiz</span>`:`<span>⭐ ${its.length} Quiz</span>`}${un?`<span>${un} Ünite</span>`:''}<span>${DSH_LV[n]||''}</span></div>
      <div class="dsh-cf" title="Canlı derste en az bir kez oynanan konular">${dshIc('bars')}<span class="dsh-pb"><i style="width:${pc}%"></i></span><span class="dsh-pt">${QD.gn?`${pl}/${its.length} işlendi`:'…'}</span><span class="dsh-go">${dshIc('chev')}</span></div></div>`;
  };
  const nm=MG_GAMES.length,nh=linksOf('odev').length,nl=linksOf('lesen').length;
  const mini=`<div class="dsh-c mini" role="button" tabindex="0" data-a="lopen" data-f="mini"><div class="dsh-art"><span class="dsh-big">🎮</span></div><div class="dsh-cn">Mini Oyunlar</div>
    <div class="dsh-ch"><span>${nm} Oyun</span><span>Eğitici &amp; Eğlenceli</span><button class="dsh-play" data-a="lopen" data-f="mini">Hemen Oyna ${dshIc('arrow')}</button></div></div>`;
  const hw=`<div class="dsh-c hw" role="button" tabindex="0" data-a="dhw" data-c=""><div class="dsh-art"><span class="dsh-big">📚</span></div><div class="dsh-cn">Ev Ödevi</div>
    <div class="dsh-ch"><span>${nh} Ödev</span><span>${DSH.init?op.length+' aktif teslim':'Teslim tarihleri'}</span><span>Öğrenci takibi</span></div></div>`;
  const ls=`<div class="dsh-c ls" role="button" tabindex="0" data-a="lopen" data-f="lesen"><div class="dsh-art"><span class="dsh-big">📖</span></div><div class="dsh-cn">Lesezeit <span>(Okuma Saati)</span></div>
    <div class="dsh-ch"><span>${nl} Metin</span><span>Okuma &amp; Anlama</span><span>Kelime Dağarcığı</span></div></div>`;
  const up=op.slice(0,4),last=dshLast(4),nG=QD.gn?Object.keys(QD.gn).length:0;
  const p1=`<section class="dsh-p"><div class="dsh-ph">${dshIc('clock')}<b>Yaklaşan teslimler</b><small>${DSH.init?op.length+' aktif':''}</small></div>
    ${!DSH.init?'<div class="dsh-e">Yükleniyor…</div>':up.length?up.map(dshAsgLi).join('')+(op.length>up.length?`<button class="dsh-more" data-a="dhw" data-c="">+${op.length-up.length} ödev daha ${dshIc('arrow')}</button>`:''):'<div class="dsh-e">Süresi devam eden ödev yok. Bir konuyu açıp <b>📚 Ödev ver</b>’e basabilirsin.</div>'}</section>`;
  const p2=`<section class="dsh-p"><div class="dsh-ph">${dshIc('play')}<b>Son canlı dersler</b><small>${nG?nG+' ders':''}</small></div>
    ${!QD.gn?`<div class="dsh-e">${DSH.init?'Kayıtlar okunamadı.':'Yükleniyor…'}</div>`:last.length?last.map(x=>`<${x.q?`button class="dsh-li" data-a="dqs" data-q="${esc(x.q.id)}" title="Bu dersin sonuçları"`:'div class="dsh-li"'}><span class="dsh-ld">${esc(x.d)}</span><span class="dsh-lt"><b>${esc(x.n)}</b>${x.q?`<small>${esc((folderOf(x.q.folder)||{}).n||'')}${x.q.ul?' · '+esc(x.q.ul):''}</small>`:''}</span>${x.q?`<span class="dsh-go">${dshIc('chev')}</span>`:''}</${x.q?'button':'div'}>`).join(''):'<div class="dsh-e">Henüz canlı ders oynanmadı.</div>'}</section>`;
  const sc=(a,ic,t,s,x)=>`<button class="dsh-li" data-a="${a}"${x||''}><span class="dsh-si">${ic}</span><span class="dsh-lt"><b>${t}</b><small>${s}</small></span><span class="dsh-go">${dshIc('chev')}</span></button>`;
  const p3=`<section class="dsh-p"><div class="dsh-ph">${dshIc('zap')}<b>Kısayollar</b></div>
    ${sc('lopen','✏️','Oluşturduklarım','Kendi slayt ve soruların',' data-f="olustur"')}
    ${sc('drep','📊','Excel raporu','Bütün canlı ders sonuçları')}
    ${sc('tpanel','👥','Öğrenci listesi ve şifreler','Ayarlar · Excel’den yükle')}
    ${sc('dtab','📈','İstatistikler','Sınıf ve beceri başarısı',' data-t="istatistik"')}</section>`;
  return `${wel}<div class="dsh-grid">${grade(5)}${grade(6)}${grade(7)}${mini}${hw}${ls}</div><div class="dsh-row3">${p1}${p2}${p3}</div>`;
}

// ---- Sınıflar ----
const dshHead=(t,s,right)=>`<div class="dsh-hr"><div class="dsh-hrt"><h2>${t}</h2>${s?`<p>${s}</p>`:''}</div>${right||''}<button class="dsh-b gh" data-a="dstrf"${DST.busy?' disabled':''}>${dshIc('refresh')}<span>${DST.busy?'Yükleniyor…':'Yenile'}</span></button></div>`;
function dshClassesHTML(){
  if(DSH.cls)return dshClassHTML(DSH.cls);
  const cls=dshClsList(),op=DSH.init?dshOpenAsg():[],st=DST.rows?dstCalc(''):null;
  const card=c=>{
    const n=dshKids(c).length,a=op.filter(x=>x.c===c).length,s=st&&st.C.get(c),pc=s?dstPc(s.ok,s.q):0;
    return `<button class="dcl" data-a="dcls" data-c="${c}"><b class="dcl-nm">${c}</b><span class="dsh-go">${dshIc('chev')}</span>
      <span class="dcl-m"><span>${dshIc('users')}${DSH.init?(n?n+' öğrenci':'liste yok'):'…'}</span><span class="${a?'on':''}">📚 ${DSH.init?(a?a+' aktif ödev':'aktif ödev yok'):'…'}</span></span>
      <span class="dcl-f">${st?(s?`<span class="dsh-pb"><i style="width:${pc}%"></i></span><small>%${pc} doğru · ${s.g.size} ders</small>`:'<small>Henüz canlı ders yok</small>'):`<small>${DST.busy?'Yükleniyor…':'–'}</small>`}</span></button>`;
  };
  const groups=`<div class="dcl-cols">${['5','6','7'].map(g=>{const cs=cls.filter(c=>c[0]===g);return cs.length?`<section class="dcl-g"><div class="dsh-sec"><span class="dcl-n">${g}</span><b>${g}. sınıflar</b><small>${cs.length} şube</small></div><div class="dcl-grid">${cs.map(card).join('')}</div></section>`:''}).join('')}</div>`;
  const info=DSH.init&&!CLASSES.some(c=>dshKids(c).length)?`<div class="dsh-note">Henüz öğrenci listesi yüklenmedi. <b>⚙️ Ayarlar → Öğrenci listesi (Excel)</b> bölümünden yükleyebilirsin.</div>`:'';
  return `${dshHead('Sınıflar','Bir sınıfa dokun: her öğrencinin canlı ders, ödev ve davranış özeti açılır.')}${DST.err?`<div class="dsh-err">${esc(DST.err)}</div>`:''}${info}${groups}`;
}
function dshClassHTML(c){
  const kids=dshKids(c),asg=DSH.init?hwtList(c):[];
  const P=new Map(),get=(key,no,n)=>{let p=P.get(key);if(!p){p={no,n:n||'',g:new Set(),q:0,ok:0,hw:0,pl:0,mi:0};P.set(key,p)}if(!p.n&&n)p.n=n;return p};
  kids.forEach(x=>{const no=hwNo(x.no);get(no||'~'+x.n,no,x.n)});
  const rows=DST.rows?DST.rows.filter(r=>dstOK(r)&&r[1]===c):[];
  const games=new Set();let ok=0;
  rows.forEach(r=>{const no=hwNo(r[2]),gid=String(r[r.length-1]),p=get(no||'~'+String(r[3]||'').trim(),no,String(r[3]||''));p.g.add(gid);p.q++;if(r[6]){p.ok++;ok++}games.add(gid)});
  const asgL=asg.filter(x=>HWT.res[c]&&HWT.res[c][x.l.id]);let hwDone=0;
  asgL.forEach(x=>hwtRows(c,x.l.id,x.a).forEach(r=>{if(r.rec){const p=P.get(r.no);if(p){p.hw++;hwDone++}}}));
  (DST.brows||[]).forEach(r=>{if(!Array.isArray(r)||r[1]!==c||isTestName(r[3]))return;const no=hwNo(r[2]);const p=P.get(no);if(!p)return;if(+r[4]>0)p.pl++;else p.mi++});
  const L=[...P.values()].sort((a,b)=>(a.no?0:1)-(b.no?0:1)||(+a.no||0)-(+b.no||0)||a.n.localeCompare(b.n,'tr'));
  const nK=kids.length||L.length,pc=dstPc(ok,rows.length),hwPc=asgL.length&&nK?Math.round(hwDone/(asgL.length*nK)*100):null;
  const op=asg.filter(x=>hwtOpenOf(x.a)).length;
  const k=(v,t,s)=>`<div class="dst-k"><b>${v}</b><small>${t}</small>${s?`<i>${s}</i>`:''}</div>`;
  const kp=`<div class="dst-ks">${k(nK||'–','Öğrenci')}${k(DST.rows?games.size:'…','Canlı ders')}${k(DST.rows&&rows.length?'%'+pc:'–','Ortalama doğruluk',DST.rows&&rows.length?rows.length+' cevap':'')}${k(hwPc==null?'–':'%'+hwPc,'Ödev teslimi',asg.length?asg.length+' ödev · '+op+' aktif':'ödev verilmedi')}</div>`;
  const cell=p=>{
    const a=p.q?dstPc(p.ok,p.q):null;
    return `<tr><td class="dtb-no">${esc(p.no||'–')}</td><td class="dtb-nm">${esc(p.n||'(listede yok)')}</td><td>${p.g.size||'–'}</td>
      <td>${a==null?'–':`<span class="dtb-pc"><i style="background:${rpCol(a)}"></i>%${a}</span><span class="dtb-bar"><i style="width:${a}%"></i></span>`}</td>
      <td>${asgL.length?`<b class="${p.hw>=asgL.length?'ok':p.hw?'':'no'}">${p.hw}/${asgL.length}</b>`:'–'}</td>
      <td>${p.pl||p.mi?[p.pl?`<span class="dtb-pl">+${p.pl}</span>`:'',p.mi?`<span class="dtb-mi">−${p.mi}</span>`:''].filter(Boolean).join(' '):'–'}</td></tr>`;
  };
  const body=!DST.rows?`<div class="dsh-e big">${DST.busy?'⏳ Kayıtlar yükleniyor…':DST.err?esc(DST.err):'–'}</div>`
    :L.length?`<div class="dtb-w"><table class="dtb"><thead><tr><th>No</th><th>Ad</th><th>Canlı ders</th><th>Doğruluk</th><th>Ödev</th><th>Davranış</th></tr></thead><tbody>${L.map(cell).join('')}</tbody></table></div>`
    :`<div class="dsh-e big">Bu sınıfın öğrenci listesi ve kaydı yok.</div>`;
  const right=`<button class="dsh-b gh" data-a="dhw" data-c="${c}">📚 <span>Ev ödevleri</span></button>`;
  return `<div class="dsh-hr"><button class="dsh-b gh" data-a="dclsx">${dshIc('back')}<span>Sınıflar</span></button><div class="dsh-hrt"><h2 class="dcl-t"><span class="dcl-n">${c[0]}</span>${c}</h2></div>${right}<button class="dsh-b gh" data-a="dstrf"${DST.busy?' disabled':''}>${dshIc('refresh')}<span>${DST.busy?'Yükleniyor…':'Yenile'}</span></button></div>
    ${DST.err&&DST.rows?`<div class="dsh-err">${esc(DST.err)}</div>`:''}${kp}${body}
    <div class="dsh-note sm">Doğruluk: canlı derslerdeki puanlı soruların doğru oranı (anket ve fikir etkinlikleri sayılmaz). Ödev: verilen ödevlerden bitirdikleri. Davranış: artı / eksi notlar (yalnızca öğretmen görür).</div>`;
}

// ---- İstatistikler ----
const dbar=(lab,sub,pc,val,tip,cls)=>`<div class="dbar" title="${esc(tip||'')}"><span class="dbar-l"><b>${lab}</b>${sub?`<small>${sub}</small>`:''}</span><span class="dbar-t"><i class="${cls||''}" style="width:${Math.max(1.5,Math.min(100,pc))}%"></i></span><b class="dbar-v">${val}</b></div>`;
function dshStatsHTML(){
  const g=DSH.sg;
  const flt=`<div class="dst-f">${[['','Tümü'],['5','5. sınıflar'],['6','6. sınıflar'],['7','7. sınıflar']].map(([v,t])=>`<button class="dst-fb${g===v?' on':''}" data-a="dsg" data-g="${v}">${t}</button>`).join('')}</div>`;
  const head=dshHead('İstatistikler','Canlı derslerden ve ev ödevlerinden çıkan özet. TEST adlı hesaplar sayılmaz.');
  if(!DST.rows)return `${head}<div class="dsh-e big">${DST.busy?'⏳ Kayıtlar yükleniyor…':DST.err?esc(DST.err):'–'}</div>`;
  const s=dstCalc(g),pc=dstPc(s.ok,s.n);
  // ödev teslim oranı: verilen her (ödev, sınıf) için bitiren / sınıf mevcudu
  const hw=dshAsg().filter(x=>(!g||x.c[0]===g)&&HWT.res[x.c]&&HWT.res[x.c][x.l.id]).map(x=>{const rs=hwtRows(x.c,x.l.id,x.a),d=rs.filter(r=>r.rec).length;return Object.assign(x,{d,N:rs.length})}).filter(x=>x.N).sort((p,q)=>(q.due||0)-(p.due||0)||CLASSES.indexOf(p.c)-CLASSES.indexOf(q.c));
  const hwD=hw.reduce((a,x)=>a+x.d,0),hwN=hw.reduce((a,x)=>a+x.N,0);
  const k=(v,t,sub)=>`<div class="dst-k"><b>${v}</b><small>${t}</small>${sub?`<i>${sub}</i>`:''}</div>`;
  const kp=`<div class="dst-ks">${k(s.G.size,'Canlı ders')}${k(s.K.size,'Katılan öğrenci')}${k(s.ans,'Cevaplanan soru')}${k(s.n?'%'+pc:'–','Ortalama doğruluk')}${k(hwN?'%'+dstPc(hwD,hwN):'–','Ödev teslimi',hw.length?hw.length+' ödev':'')}</div>`;
  if(!s.n&&!hw.length)return `${head}${flt}${kp}<div class="dsh-e big">Bu seçimde henüz canlı ders ya da ödev kaydı yok.</div>`;
  const byC=[...s.C.entries()].sort((a,b)=>CLASSES.indexOf(a[0])-CLASSES.indexOf(b[0])).map(([c,x])=>{const p=dstPc(x.ok,x.q);return dbar(c,`${x.g.size} ders · ${x.k.size} öğrenci`,p,'%'+p,`${c}: ${x.ok} doğru / ${x.q} soru`)}).join('');
  const byS=SK_ORDER.filter(sk=>s.S.has(sk)).map(sk=>{const x=s.S.get(sk),p=dstPc(x[0],x[1]);return dbar(SK_TR[sk],`${x[1]} cevap`,p,'%'+p,`${SK_TR[sk]}: ${x[0]} doğru / ${x[1]}`)}).join('');
  const words=s.words.map(([t,w])=>{const p=dstPc(w[0],w[1]);return dbar(esc(t),'',p,`${w[0]}/${w[1]}`,`${t}: ${w[0]} yanlış / ${w[1]} cevap (%${p})`,'bad')}).join('');
  const hwB=hw.slice(0,8).map(x=>{const p=dstPc(x.d,x.N);return dbar(`${x.c} · ${esc(x.l.n)}`,`son gün ${esc(hwDmy(x.a.due))}${x.open?'':' · bitti'}`,p,`${x.d}/${x.N}`,`${x.c} · ${x.l.n}: ${x.d} öğrenci bitirdi / ${x.N}`,'hw')}).join('');
  const rec=[...s.G.values()].sort((a,b)=>b.t-a.t).slice(0,8).map(x=>{const p=dstPc(x.ok,x.q),nm=(QD.gn&&QD.gn[x.id])||'—',tq=dshQByName(nm);
    return `<tr><td class="dtb-no">${x.t?dshDate(x.t):'–'}</td><td class="dtb-nm">${tq?`<button class="dtb-lk" data-a="dqs" data-q="${esc(tq.id)}">${esc(nm)}</button>`:esc(nm)}</td><td>${[...x.c].sort((a,b)=>CLASSES.indexOf(a)-CLASSES.indexOf(b)).join(', ')}</td><td>${x.k.size}</td><td><span class="dtb-pc"><i style="background:${rpCol(p)}"></i>%${p}</span></td></tr>`}).join('');
  const pnl=(t,ic,body,sub)=>`<section class="dsh-p"><div class="dsh-ph">${ic}<b>${t}</b>${sub?`<small>${sub}</small>`:''}</div>${body}</section>`;
  return `${head}${flt}${kp}
    <div class="dst-2">${pnl('Sınıflara göre doğruluk','🏫',byC||'<div class="dsh-e">Canlı ders yok.</div>','canlı dersler')}${pnl('Becerilere göre doğruluk','🧩',byS||'<div class="dsh-e">Canlı ders yok.</div>','bütün sorular')}</div>
    <div class="dst-2">${pnl('En çok zorlanılan kelimeler','🧠',words||'<div class="dsh-e">Henüz belirgin bir zorluk yok.</div>','yanlış / cevap')}${pnl('Ev ödevi teslimi','📚',hwB||'<div class="dsh-e">Verilmiş ödev yok.</div>','bitiren / sınıf')}</div>
    ${rec?pnl('Son canlı dersler','▶️',`<div class="dtb-w"><table class="dtb"><thead><tr><th>Tarih</th><th>Konu</th><th>Sınıf</th><th>Katılım</th><th>Doğruluk</th></tr></thead><tbody>${rec}</tbody></table></div>`):''}`;
}

// ---- Sınıf klasörü (5./6./7. sınıf): konu kartları + sınıf özeti; konuya dokununca konu istatistiği ----
// Canlı ders kayıtları konuya oyun adından bağlanır (gn[g<zaman>] = "emoji ad", konu kartındaki ad ile aynı).
const DSH_QN=new Map();
function dshQn(q){   // konudaki soru ve anlatım ekranı sayısı (ders bir kez kurulur, sonuç saklanır)
  if(DSH_QN.has(q.id))return DSH_QN.get(q.id);
  let n=0,t=0;try{const st=q.build(0)||[];n=st.filter(isQ).length;t=st.length-n}catch(e){}
  const o={n,t};DSH_QN.set(q.id,o);return o;
}
const dshName=(c,no,fb)=>{const x=(H.roster[c]||[]).find(y=>hwNo(y.no)===no);return x&&x.n?x.n:fb};
function dstTopics(){   // konu adı → bütün canlı ders sonuçlarının özeti
  if(!DST.rows||!QD.gn)return new Map();
  const key=DST.at+'|'+QD.at;if(DSH.tm&&DSH.tm.k===key)return DSH.tm.m;
  const m=new Map();
  DST.rows.forEach(r=>{
    if(!dstOK(r))return;const gid=String(r[r.length-1]),nm=QD.gn[gid];if(!nm)return;
    let T=m.get(nm);if(!T){T={G:new Map(),K:new Set(),q:0,ok:0,bl:0,C:new Map(),Q:new Map(),P:new Map(),S:new Map(),last:0};m.set(nm,T)}
    const o=r[6]?1:0,k=dstKid(r),ts=+gid.replace(/^g/,'')||+r[0]||0;
    T.q++;T.ok+=o;if(!r[7])T.bl++;T.K.add(k);if(ts>T.last)T.last=ts;
    let g=T.G.get(gid);if(!g){g={t:ts,c:new Set(),k:new Set(),q:0,ok:0};T.G.set(gid,g)}g.c.add(r[1]);g.k.add(k);g.q++;g.ok+=o;
    let c=T.C.get(r[1]);if(!c){c={g:new Set(),k:new Set(),q:0,ok:0,t:0};T.C.set(r[1],c)}c.g.add(gid);c.k.add(k);c.q++;c.ok+=o;if(ts>c.t)c.t=ts;
    const qk=r[4]+'|'+String(r[5]||'').slice(0,140);
    let Q=T.Q.get(qk);if(!Q){Q={w:String(r[5]||''),t:r[4],n:0,ok:0,bl:0,wa:new Map(),f:String(r[9]||'')};T.Q.set(qk,Q)}
    Q.n++;Q.ok+=o;if(!r[7])Q.bl++;else if(!o){const a=String(r[8]||'').trim().slice(0,60);if(a)Q.wa.set(a,(Q.wa.get(a)||0)+1)}
    let p=T.P.get(k);if(!p){const no=hwNo(r[2]);p={cls:r[1],no,n:dshName(r[1],no,String(r[3]||'')),q:0,ok:0,bl:0,g:new Set()};T.P.set(k,p)}
    p.q++;p.ok+=o;if(!r[7])p.bl++;p.g.add(gid);
    const sk=rowSkill(r);if(sk){const x=T.S.get(sk)||[0,0];x[0]+=o;x[1]++;T.S.set(sk,x)}
  });
  DSH.tm={k:key,m};return m;
}
const dshPlays=q=>{if(!QD.gn)return 0;const nm=dshQName(q);let n=0;for(const k in QD.gn)if(QD.gn[k]===nm)n++;return n};
const dshShort=s=>String(s||'').replace(/\s*\(Seite[^)]*\)\s*$/,'').replace(/\s*·\s*\d+\s*dk\s*$/,'');
function dshGradeHTML(id){
  const f=folderOf(id),n=f.num||id;
  if(DSH.qs){const q=QUIZZES.find(x=>x.id===DSH.qs&&x.folder===id);if(q)return dshQStatHTML(q);DSH.qs=''}
  if(!DST.rows&&!DST.busy&&!DST.err&&TQ.code)setTimeout(()=>dstLoad(false),0);
  const its=folderItems(id),subs=subsOf(id),lks=linksOf(id),TM=dstTopics(),ld=!!(DST.rows&&QD.gn);
  const tq=its.map(q=>({q,qn:dshQn(q),T:TM.get(dshQName(q))||null}));
  const totQ=tq.reduce((a,x)=>a+x.qn.n,0),pt=tq.filter(x=>x.T),gq=pt.reduce((a,x)=>a+x.T.q,0),gok=pt.reduce((a,x)=>a+x.T.ok,0);
  const last=pt.reduce((a,x)=>Math.max(a,x.T.last),0),played=its.filter(dshPlayed).length,units=new Set(its.map(q=>q.u).filter(Boolean)).size;
  const nS=CLASSES.filter(c=>c[0]===String(n)).reduce((a,c)=>a+dshKids(c).length,0),gpc=gq?dstPc(gok,gq):null;
  const chip=(ic,t)=>`<span>${dshIc(ic)}${t}</span>`;
  const head=`<div class="dsh-bc"><button data-a="dtab" data-t="panom">${dshIc('back')}Panom</button><i>/</i><b>${n}. Sınıf Almanca</b></div>
    <section class="dfh"><div class="dfh-art"><span class="dsh-num">${n}</span>${DSH_STAR.replace('%','sp1')}${DSH_STAR.replace('%','sp2')}${DSH_STAR.replace('%','sp3')}</div>
    <div class="dfh-t"><h1>${n}. Sınıf Almanca Klasörü</h1><p>${DSH_LV[n]||''}${units?` · ${units} ünite`:''} · ${its.length} konu${subs.length?` · ${subs.length} klasör`:''}</p>
      <div class="dfh-ch">${chip('layers',its.length+' Quiz')}${chip('file',totQ+' Toplam soru')}${chip('users',(DSH.init?(nS||'–'):'…')+' Öğrenci')}${chip('trend','Ort. başarı: '+(gpc==null?(ld?'–':'…'):'%'+gpc))}${chip('clock','Son ders: '+(last?dshDate(last):(ld?'henüz yok':'…')))}</div></div>
    <div class="dfh-b"><button class="dsh-b new" data-a="oznew">${dshIc('plus')}<span>Yeni Oluştur</span></button><button class="dsh-b gh" data-a="dgst" data-g="${n}">${dshIc('chart')}<span>İstatistikler</span></button><button class="dsh-b gh" data-a="dhw" data-c="">📚 <span>Ev ödevi</span></button></div></section>`;
  const card=x=>{
    const {q,qn,T}=x,pl=dshPlayed(q),np=dshPlays(q),pc=T?dstPc(T.ok,T.q):null,dk=(String(q.d||'').match(/(\d+)\s*dk/)||[])[1];
    return `<div class="dqz" data-a="lquiz" data-q="${esc(q.id)}" title="Konuyu aç">
      <div class="dqz-h"><span class="dqz-e">${esc(q.e||'📝')}</span><div class="dqz-t">${q.ul?`<small>${esc(q.ul)}</small>`:''}<b>${esc(q.n)}</b><span title="${esc(q.d||'')}">${esc(dshShort(q.d))}</span></div>
        ${pl?'<span class="dqz-st ok">✓ İşlendi</span>':'<span class="dqz-st nw">Yeni</span>'}</div>
      <div class="dqz-m"><span>${qn.n} soru</span>${dk?`<span>${dk} dk</span>`:''}${np?`<span>${np} kez oynandı</span>`:''}${pc!=null?`<span class="dqz-pc" style="color:${rpCol(pc)}">%${pc} ortalama</span>`:''}${q.hw?'<span>📚 ödevi var</span>':''}</div>
      <div class="dqz-f"><button class="dsh-b sm go" data-a="lquiz" data-q="${esc(q.id)}">${dshIc('play')}<span>Oynat</span></button><button class="dsh-b sm gh" data-a="dqs" data-q="${esc(q.id)}">${dshIc('chart')}<span>İstatistik</span></button>
        <span class="dqz-bar" title="${pc==null?'Henüz canlı derste oynanmadı':'Ortalama doğruluk %'+pc}">${dshIc('bars')}<span class="dsh-pb"><i style="width:${pc||0}%;background:${pc==null?'transparent':rpCol(pc)}"></i></span></span></div></div>`;
  };
  const extra=subs.map(x=>`<button class="dsh-li" data-a="lopen" data-f="${esc(x.id)}"><span class="dsh-si">${x.e}</span><span class="dsh-lt"><b>${esc(x.n)}</b><small>${linksOf(x.id).length} oyun</small></span><span class="dsh-go">${dshIc('chev')}</span></button>`).join('')
    +lks.map(x=>`<button class="dsh-li" data-a="lgame" data-u="${esc(x.url)}" data-n="${esc(x.n)}"><span class="dsh-si">${x.e}</span><span class="dsh-lt"><b>${esc(x.n)}</b><small>${esc(x.d||'')}</small></span><span class="dsh-go">${dshIc('chev')}</span></button>`).join('');
  // sağ sütun: konu ilerlemesi, şubeler, zorlanılan kelimeler, aktif ödevler
  const gs=DST.rows?dstCalc(String(n)):null;
  const cls=[...new Set(dshClsList().filter(c=>c[0]===String(n)).concat(gs?[...gs.C.keys()]:[]))].sort((a,b)=>CLASSES.indexOf(a)-CLASSES.indexOf(b));
  const clsL=cls.map(c=>{const x=gs&&gs.C.get(c),p=x?dstPc(x.ok,x.q):null;
    return `<button class="dfs-c" data-a="dcls" data-c="${c}"><b>${c}</b><span class="dsh-pb"><i style="width:${p||0}%"></i></span><small>${p==null?(gs?'ders yok':'…'):`%${p} · ${x.g.size} ders`}</small></button>`}).join('');
  const words=gs?gs.words.slice(0,5).map(([t,w])=>`<div class="dfs-w"><b>${esc(t)}</b><small>${w[0]} yanlış / ${w[1]}</small></div>`).join(''):'';
  const op=DSH.init?dshOpenAsg().filter(x=>x.c[0]===String(n)):[];
  const side=`<aside class="dfo-r">
    <section class="dsh-p"><div class="dsh-ph">${dshIc('trend')}<b>Sınıf Özeti &amp; İlerleme</b></div>
      <div class="dfs-row"><span>Derste işlenen konular</span><b>${QD.gn?played+'/'+its.length:'…'}</b></div><span class="dsh-pb big"><i style="width:${its.length?Math.round(played/its.length*100):0}%"></i></span>
      <div class="dfs-row"><span>Ortalama doğruluk</span><b${gpc!=null?` style="color:${rpCol(gpc)}"`:''}>${gpc==null?'–':'%'+gpc}</b></div><span class="dsh-pb big acc"><i style="width:${gpc||0}%"></i></span>
      <div class="dfs-sub">Şubeler</div>${clsL||'<div class="dsh-e">Şube yok.</div>'}</section>
    <section class="dsh-p"><div class="dsh-ph">🧠<b>Zorlanılan kelimeler</b></div>${!gs?`<div class="dsh-e">${DST.busy?'Yükleniyor…':DST.err?esc(DST.err):'–'}</div>`:words||'<div class="dsh-e">Henüz belirgin bir zorluk yok.</div>'}</section>
    <section class="dsh-p"><div class="dsh-ph">${dshIc('clock')}<b>Aktif ev ödevleri</b><small>${op.length||''}</small></div>${op.length?op.slice(0,4).map(dshAsgLi).join(''):'<div class="dsh-e">Bu sınıf düzeyinde süresi devam eden ödev yok.</div>'}</section>
  </aside>`;
  const main=`<div class="dfo-l">${its.length?`<div class="dqz-grid">${tq.map(card).join('')}</div>`:'<div class="dsh-e big">Bu klasör şimdilik boş.</div>'}
    ${extra?`<section class="dsh-p"><div class="dsh-ph">🎮<b>Bu sınıfın oyunları</b></div>${extra}</section>`:''}</div>`;
  return `${head}<div class="dfo">${main}${side}</div>`;
}
function dshQStatHTML(q){
  const f=folderOf(q.folder),n=f.num||f.n,T=dstTopics().get(dshQName(q)),qn=dshQn(q);
  if(!DST.rows&&!DST.busy&&!DST.err&&TQ.code)setTimeout(()=>dstLoad(false),0);
  const head=`<div class="dsh-bc"><button data-a="dtab" data-t="panom">${dshIc('back')}Panom</button><i>/</i><button data-a="dqsx">${f.num?n+'. Sınıf Almanca':esc(f.n)}</button><i>/</i><b>${esc(q.n)}</b></div>
    <section class="dfh"><div class="dfh-art sm"><span class="dqz-e xl">${esc(q.e||'📝')}</span></div>
    <div class="dfh-t">${q.ul?`<small class="dfh-u">${esc(q.ul)}</small>`:''}<h1>${esc(q.n)}</h1><p>${esc(dshShort(q.d))}</p></div>
    <div class="dfh-b"><button class="dsh-b go" data-a="lquiz" data-q="${esc(q.id)}">${dshIc('play')}<span>Oynat</span></button><button class="dsh-b gh" data-a="dstrf"${DST.busy?' disabled':''}>${dshIc('refresh')}<span>${DST.busy?'Yükleniyor…':'Yenile'}</span></button></div></section>`;
  if(!DST.rows||!QD.gn)return `${head}<div class="dsh-e big">${DST.busy||!QD.gn?'⏳ Kayıtlar yükleniyor…':DST.err?esc(DST.err):'–'}</div>`;
  if(!T)return `${head}<div class="dsh-e big">Bu konu henüz canlı derste oynanmadı. Oynandıktan sonra burada sınıfların ve öğrencilerin sonuçları görünür.</div>`;
  const pc=dstPc(T.ok,T.q);
  const k=(v,t,s)=>`<div class="dst-k"><b>${v}</b><small>${t}</small>${s?`<i>${s}</i>`:''}</div>`;
  const kp=`<div class="dst-ks">${k(T.G.size,'Canlı ders','son: '+dshDate(T.last))}${k(T.K.size,'Katılan öğrenci')}${k('%'+pc,'Ortalama doğruluk',T.q+' cevap')}${k(qn.n,'Soru',qn.t?qn.t+' anlatım ekranı':'')}${k('%'+dstPc(T.bl,T.q),'Boş bırakılan','süre bitti / cevapsız')}</div>`;
  const byC=[...T.C.entries()].sort((a,b)=>CLASSES.indexOf(a[0])-CLASSES.indexOf(b[0])).map(([c,x])=>{const p=dstPc(x.ok,x.q);return dbar(c,`${x.g.size} ders · ${x.k.size} öğrenci · ${dshDate(x.t)}`,p,'%'+p,`${c}: ${x.ok} doğru / ${x.q}`)}).join('');
  const byS=SK_ORDER.filter(s=>T.S.has(s)).map(s=>{const x=T.S.get(s),p=dstPc(x[0],x[1]);return dbar(SK_TR[s],`${x[1]} cevap`,p,'%'+p,`${SK_TR[s]}: ${x[0]} doğru / ${x[1]}`)}).join('');
  const qs=[...T.Q.values()].filter(x=>x.n>=3).sort((a,b)=>a.ok/a.n-b.ok/b.n||b.n-a.n).slice(0,10);
  const qRows=qs.map(x=>{const p=dstPc(x.ok,x.n),wa=[...x.wa.entries()].sort((a,b)=>b[1]-a[1])[0];
    return `<tr><td class="dtb-nm dtb-q">${esc(x.w.slice(0,90))}</td><td><span class="dtb-tg">${esc(TYPE_TR[x.t]||x.t)}</span></td><td><span class="dtb-pc"><i style="background:${rpCol(p)}"></i>%${p}</span><span class="dtb-bar"><i style="width:${p}%;background:${rpCol(p)}"></i></span></td>
      <td class="dtb-wa">${wa?`<b>${esc(wa[0])}</b> <small>${wa[1]}×</small>`:'–'}</td><td class="dtb-wa ok">${x.f&&x.f!==x.w?esc(x.f.slice(0,60)):'<small>soruyla aynı</small>'}</td><td>${x.bl||'–'}</td></tr>`}).join('');
  const P=[...T.P.values()].filter(p=>p.q>=2).sort((a,b)=>a.ok/a.q-b.ok/b.q||(CLASSES.indexOf(a.cls)-CLASSES.indexOf(b.cls))||(+a.no||0)-(+b.no||0));
  const PL=DSH.qall?P:P.slice(0,12);
  const pRows=PL.map(p=>{const a=dstPc(p.ok,p.q);return `<tr${a<50?' class="low"':''}><td class="dtb-no">${esc(p.cls)}</td><td class="dtb-no">${esc(p.no||'–')}</td><td class="dtb-nm">${esc(p.n||'–')}</td><td>${p.ok}/${p.q}${p.bl?` <small class="dtb-bl">${p.bl} boş</small>`:''}</td><td><span class="dtb-pc"><i style="background:${rpCol(a)}"></i>%${a}</span><span class="dtb-bar"><i style="width:${a}%;background:${rpCol(a)}"></i></span></td></tr>`}).join('');
  const gh=[...T.G.values()].sort((a,b)=>b.t-a.t).map(g=>{const p=dstPc(g.ok,g.q);return `<tr><td class="dtb-no">${dshDate(g.t)}</td><td>${[...g.c].sort((a,b)=>CLASSES.indexOf(a)-CLASSES.indexOf(b)).join(', ')}</td><td>${g.k.size}</td><td><span class="dtb-pc"><i style="background:${rpCol(p)}"></i>%${p}</span></td></tr>`}).join('');
  const pnl=(t,ic,body,sub)=>`<section class="dsh-p"><div class="dsh-ph">${ic}<b>${t}</b>${sub?`<small>${sub}</small>`:''}</div>${body}</section>`;
  const tbl=(h,rows)=>`<div class="dtb-w"><table class="dtb"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  return `${head}${kp}
    <div class="dst-2">${pnl('Şubelere göre doğruluk','🏫',byC)}${pnl('Becerilere göre doğruluk','🧩',byS||'<div class="dsh-e">–</div>')}</div>
    ${pnl('En çok zorlanılan sorular','🧠',qRows?tbl(['Soru','Tür','Doğru','En sık yanlış cevap','Doğrusu','Boş'],qRows):'<div class="dsh-e">Yeterli cevap yok.</div>','en düşük doğrudan başlayarak')}
    ${pnl('Öğrenciler','👥',(pRows?tbl(['Sınıf','No','Ad','Doğru','Doğruluk'],pRows):'<div class="dsh-e">Yeterli cevap yok.</div>')+(P.length>12?`<button class="dsh-more" data-a="dqall">${DSH.qall?'Daha az göster':`Tümünü göster (${P.length} öğrenci)`} ${dshIc('chev')}</button>`:''),'en çok zorlanandan başlayarak · %50 altı kırmızı')}
    ${pnl('Ders geçmişi','▶️',tbl(['Tarih','Sınıf','Katılım','Doğruluk'],gh))}
    <div class="dsh-note sm">Sonuçlar bu konunun canlı derslerinden gelir. Aynı soru birden çok derste sorulduysa birlikte sayılır. TEST adlı hesaplar ve anket/fikir etkinlikleri sayılmaz.</div>`;
}
// ---- sayfa seçimi + olaylar ----
const dshIsGrade=id=>['5','6','7'].includes(String(id));
const dshFolder=id=>dshIsGrade(id)?dshGradeHTML(id):folderHTML(id);
function dshBody(){
  if(DSH.tab==='siniflar')return dshClassesHTML();
  if(DSH.tab==='istatistik')return dshStatsHTML();
  return dshPanomHTML();
}
const dshRoute=()=>DSH.tab==='siniflar'?'siniflar'+(DSH.cls?'/'+DSH.cls.toLowerCase():''):DSH.tab==='istatistik'?'istatistikler':'';
async function dshRep(){
  if(!TQ.code)return;
  toast('📊 Excel raporu hazırlanıyor…');
  try{
    if(!CLASSES.some(c=>(H.roster[c]||[]).length))await loadRoster();
    const r=await Promise.all([fetchAllRows(),fetchAllMRows(),fetchAllBRows()]);
    if(!r[0].length&&!r[1].length&&!r[2].length){toast('Henüz kayıtlı oyun yok.');return}
    dlXlsx(r[0],H.roster,r[1],r[2]);toast('✅ Rapor indirildi');
  }catch(e){toast('Rapor alınamadı: '+(e&&e.message||e))}
}
function dshAct(a,el){
  if(a==='panoProfile'&&dshOn()){
    DSH.profile=!DSH.profile;
    DSH.bell=false;
    DSH.sOpen=false;
    render();
    const app=document.getElementById('app');
    if(DSH.profile&&app)app.scrollTop=0;
    return true;
  }
  if(DSH.profile&&a!=='hout')DSH.profile=false;
  if(a==='panoStyle'){
    if(!dshOn())return true;
    panoClassic=!panoClassic;
    try{localStorage.setItem(panoKey,panoClassic?'1':'0')}catch(e){}
    render();
    document.querySelector('.pano-switch')?.focus({preventScroll:true});
    return true;
  }
  if(!/^d(tab|cls|clsx|bell|srq|hw|strf|sg|rep|qs|qsx|qall|gst)$/.test(a))return false;
  if(stuView())return true;
  const d=el.dataset;
  DSH.bell=a==='dbell'?!DSH.bell:false;
  if(!/^d(qs|qall|bell|strf)$/.test(a))DSH.qs='';
  switch(a){
    case'dtab':DSH.tab=d.t||'panom';DSH.cls='';LIB.open=null;LIB.qd=null;LIB.ms=null;render();if(DSH.tab!=='panom')dstLoad(false);{const ap=$('#app');if(ap)ap.scrollTop=0}break;
    case'dcls':DSH.tab='siniflar';DSH.cls=d.c||'';LIB.open=null;LIB.qd=null;LIB.ms=null;render();dstLoad(false);{const ap=$('#app');if(ap)ap.scrollTop=0}break;
    case'dclsx':DSH.cls='';render();break;
    case'dbell':render();if(!DSH.init)dshInit();break;
    case'dsrq':{const q=QUIZZES.find(x=>x.id===d.q);if(!q)break;DSH.tab='panom';DSH.cls='';LIB.open=folderOf(q.folder)?q.folder:null;qdOpen(q.id);break}
    case'dhw':{
      const c=d.c||'';LIB.open='odev';LIB.qd=null;LIB.ms=null;HWT.stu=false;HWT.cls=c;render();
      if(c&&HWT.init&&!HWT.busy){HWT.busy=true;hwtLoadCls(c).catch(()=>{}).then(()=>{HWT.busy=false;HWT.at=Date.now();render()})}
      {const ap=$('#app');if(ap)ap.scrollTop=0}break}
    case'dstrf':if(DSH.tab==='panom'&&!LIB.open)dshInit(true);else dstLoad(true);break;
    case'dsg':DSH.sg=d.g||'';render();break;
    case'drep':dshRep();break;
    case'dqs':{const q=QUIZZES.find(x=>x.id===d.q);if(!q)break;LIB.open=folderOf(q.folder)?q.folder:LIB.open;LIB.qd=null;LIB.ms=null;DSH.qs=q.id;DSH.qall=false;render();dstLoad(false);{const ap=$('#app');if(ap)ap.scrollTop=0}break}
    case'dqsx':render();{const ap=$('#app');if(ap)ap.scrollTop=0}break;
    case'dqall':DSH.qall=!DSH.qall;render();break;
    case'dgst':DSH.tab='istatistik';DSH.cls='';DSH.sg=d.g||'';LIB.open=null;LIB.qd=null;LIB.ms=null;render();dstLoad(false);{const ap=$('#app');if(ap)ap.scrollTop=0}break;
  }
  return true;
}

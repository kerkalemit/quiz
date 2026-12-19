// ===== HW:BEGIN Ev ödevi: şifre doğrulama (token), giriş, sonuç kaydı, öğretmen raporu =====
// Şifre listesi çocuklara hiç gönderilmez. Telefon "sınıf|no|şifre"den bir kod (token) üretir ve
// hw/who/<sınıf>/<no>/<token> yolunu okumayı dener: yol varsa şifre doğrudur (içinde ilk ad yazar).
// Sonuçlar hw/res/<ödev>/<sınıf>/<no>/<token> yoluna yazılır; Firebase kuralları aynı yolun var olduğunu kontrol eder.
const HW={cls:'',no:'',tok:'',name:'',msg:'',busy:false,done:{},prog:{},cur:'',fail:0,lock:0,rep:null};
try{const s=JSON.parse(sessionStorage.getItem('hq.hw')||'null');if(s&&s.tok){HW.cls=s.cls;HW.no=s.no;HW.tok=s.tok;HW.name=s.name}}catch(e){}
// Öğrenci görünümü: öğretmen girişi yapılmamış her cihaz (ev bilgisayarı, telefon) sadece giriş + ev ödevi + kendi raporunu görür.
// Quiz klasörleri yalnızca öğretmen girişi yapılmış cihazda (tahta) açılır. Canlı quize katılma (?k=KOD) bundan etkilenmez.
const GATE={pend:false};
try{GATE.pend=AUTH.secure&&!AUTH.done&&!!((AUTH.rem&&localStorage.getItem('hq.auth.t'))||sessionStorage.getItem('hq.auth.t'))}catch(e){}
const stuView=()=>AUTH.secure&&!AUTH.teacher;
const hwVisible=()=>MODE==='home'&&!TPN.on&&(LIB.open==='odev'||stuView());
// ?ogretmen ile açılırsa (öğretmen kısayolu) ve giriş yapılmamışsa doğrudan öğretmen girişi açılır
AUTH.ready.then(()=>{const p=GATE.pend;GATE.pend=false;const t=MODE==='home'&&QS.get('ogretmen')!=null&&stuView()&&!TPN.on;if(t){TPN.on=true;TPN.msg='';TPN.draft={}}if((p||t)&&MODE==='home')render();try{routeSync()}catch(e){}});
const hwNo=s=>String(s==null?'':s).replace(/\D/g,'').replace(/^0+(?=\d)/,'').slice(0,6);
async function hwToken(cls,no,pw){
  const b=new TextEncoder().encode('hq1|'+cls+'|'+hwNo(no)+'|'+String(pw).trim());
  const d=await crypto.subtle.digest('SHA-256',b);
  return Array.from(new Uint8Array(d)).slice(0,16).map(x=>x.toString(16).padStart(2,'0')).join('');
}
// ---- öğrencinin kendi raporu (derste oynanan quizler) ----
// Öğretmen cihazı kayıtlardan her öğrenci için kısa bir özet çıkarır ve hw/who/<sınıf>/<no>/<token> içine {n:ad, r:rapor} yazar.
// Bu yolu sadece doğru numara + şifreyi bilen okuyabilir; rapor cihaza değil öğrenciye bağlıdır (telefon, PC fark etmez).
const hwCut=(v,n)=>String(v==null?'':v).slice(0,n);
function hwRepBuild(rows,names){
  const M=new Map(),C=new Map();   // C: sınıf|oyun -> [doğru,toplam] (sınıf ortalaması; TEST hesapları hariç)
  (rows||[]).forEach(r=>{
    const no=hwNo(r[2]);if(!no||!r[1])return;
    const gid=String(r[r.length-1]),k=r[1]+'|'+no,sk=rowSkill(r);
    let s=M.get(k);if(!s){s=new Map();M.set(k,s)}
    let g=s.get(gid);if(!g){g={id:gid,t:r[0],n:hwCut((names||{})[gid],60),q:0,ok:0,w:[],sk:{}};s.set(gid,g)}
    if(r[0]<g.t)g.t=r[0];if(!(r[0]<=g.te))g.te=r[0];
    g.q++;
    if(sk){const a=g.sk[sk]||(g.sk[sk]=[0,0]);a[1]++;if(r[6])a[0]++}
    if(r[6])g.ok++;else if(g.w.length<30)g.w.push([hwCut(r[5],60),hwCut(r[9],60),r[7]?hwCut(r[8]||'(yanlış)',60):'',sk||'']);
    if(!isTestName(r[3])){const ck=r[1]+'|'+gid,c=C.get(ck)||[0,0];c[1]++;if(r[6])c[0]++;C.set(ck,c)}
  });
  M.forEach((s,k)=>{const cls=k.split('|')[0];s.forEach((g,gid)=>{const c=C.get(cls+'|'+gid);if(c&&c[1])g.a=Math.round(c[0]/c[1]*100)})});
  return M;
}
// tüm dersler boyunca özet (rapor kartları için): ders sayısı, doğru/toplam, beceriler, en çok yanlış yapılan kelimeler
function hwRepSum(games,lim){   // lim: saklanacak kelime sayısı (ekranda ilk 12'si görünür)
  const s={g:0,q:0,ok:0,sk:{},tw:{},st3:0};
  games.forEach(x=>{
    s.g++;s.q+=x.q||0;s.ok+=x.ok||0;if(x.st===3)s.st3++;
    for(const k in (x.sk||{})){const a=s.sk[k]||(s.sk[k]=[0,0]);a[0]+=x.sk[k][0];a[1]+=x.sk[k][1]}
    (x.w||[]).forEach(w=>{if(w[3]&&w[3]!=='kelime'&&w[3]!=='artikel')return;const t=rpWord(w[1])||rpWord(w[0]);if(t&&!t.includes(',')&&!/^[\d\s:.]+$/.test(t)&&!/[.?!…]$/.test(t)&&skWords(t)<=3&&t.length<=28)s.tw[t]=(s.tw[t]||0)+1});
  });
  s.tw=Object.entries(s.tw).sort((a,b)=>b[1]-a[1]).slice(0,lim||12);
  return s;
}
// ders yıldızları: davranış notları zamanına göre o öğrencinin dersine bağlanır (öğretme kısmı ilk cevaptan önce olduğu için
// dersin ilk cevabından 45 dk önce ile son cevabından 20 dk sonrası). Not yoksa 3 yıldız.
function hwStars(R,brows){
  const B=new Map();
  (brows||[]).forEach(r=>{if(!r||!r[1]||!r[4])return;const no=hwNo(r[2]);if(!no)return;const k=r[1]+'|'+no;(B.get(k)||B.set(k,[]).get(k)).push(r)});
  R.forEach((games,k)=>{
    const L=[...games.values()].filter(g=>g.t>=STAR_FROM);if(!L.length)return;
    const pn=new Map(L.map(g=>[g,[0,0]]));
    (B.get(k)||[]).forEach(r=>{
      let best=null,bd=1e15;
      L.forEach(g=>{const a=g.t-45*60000,b=(g.te||g.t)+20*60000;if(r[0]<a||r[0]>b)return;const d=r[0]<g.t?g.t-r[0]:(r[0]>(g.te||g.t)?r[0]-(g.te||g.t):0);if(d<bd){bd=d;best=g}});
      if(best){const c=pn.get(best);if(r[4]>0)c[0]++;else c[1]++}
    });
    L.forEach(g=>{const c=pn.get(g);g.st=Math.max(0,Math.min(3,3-c[1]+c[0]))});
  });
}
const bRowKey=r=>[r[0],r[1],r[2],r[5]].join('|');
const bMerge=(a,b)=>{const k=new Set((a||[]).map(bRowKey));return (a||[]).concat((b||[]).filter(r=>!k.has(bRowKey(r))))};
// davranış notlarından sadece olumlular (veliye açık raporda; olumsuzlar ve time out sadece öğretmenin Excel raporunda)
function hwPosBuild(brows){
  const M=new Map();
  (brows||[]).forEach(r=>{if(!(r&&r[4]>0&&r[5]&&r[6]!=='to'))return;const no=hwNo(r[2]);if(!no||!r[1])return;const k=r[1]+'|'+no,o=M.get(k)||{};o[hwCut(r[5],40)]=(o[hwCut(r[5],40)]||0)+1;M.set(k,o)});
  return M;
}
function hwRepNode(name,g,b){
  const node={n:String(name).slice(0,24),r:g?hwRepStr(g):'[]'};
  if(g)node.s=JSON.stringify(hwRepSum(g,40));
  if(b&&Object.keys(b).length)node.b=JSON.stringify(b);
  return node;
}
const hwRepStr=g=>JSON.stringify([...g.values()].sort((a,b)=>b.t-a.t).slice(0,15));
const hwJ=(v,k)=>{try{return JSON.parse(v&&typeof v==='object'&&typeof v[k]==='string'?v[k]:'null')}catch(e){return null}};
function hwRepParse(v){
  try{const a=JSON.parse(v&&typeof v==='object'&&typeof v.r==='string'?v.r:'null');return Array.isArray(a)?a.filter(x=>x&&typeof x==='object'):[]}catch(e){return[]}
}
async function hwRepData(){
  if(!TQ.code)return new Map();
  const rows=await fetchAllRows();
  let gn=null;try{gn=await FBX.get(tp()+'/gn')}catch(e){}
  const R=hwRepBuild(rows,gn||{});
  try{const br=await fetchAllBRows();R.B=hwPosBuild(br);hwStars(R,br)}catch(e){R.B=new Map()}
  return R;
}
// öğretmen: sınıf listesinden giriş kodlarını ve raporları üretip yayınlar (sadece ilk ad + kod, soyad yok)
async function hwPublish(roster){
  const R=await hwRepData();
  const who={};let n=0;
  for(const c of CLASSES){
    for(const x of (roster[c]||[])){
      const no=hwNo(x.no);if(!no||!x.pw||!x.n)continue;
      const t=await hwToken(c,no,x.pw);
      const node=hwRepNode(x.n,R.get(c+'|'+no),R.B&&R.B.get(c+'|'+no));
      (who[c]=who[c]||{});(who[c][no]=who[c][no]||{});who[c][no][t]=node;n++;
    }
  }
  const r=await FBX.put('hw/who',who);
  if(!r.ok)throw new Error('http '+r.status);
  return n;
}
// oyun bitince: sadece bu oyuna katılan öğrencilerin raporu güncellenir. Eski kayıtların hepsi indirilmez (kota):
// her öğrencinin mevcut rapor düğümü okunur, bu dersin sonucu eklenir; aynı ders ikinci kez gelirse eskisinin yerine geçer.
// Tam yeniden hesap Ayarlar'daki "Öğrenci girişini ve raporları güncelle" düğmesiyle yapılır (hwPublish).
function hwRepMerge(old,name,g,b){
  const games=hwRepParse(old);let s=hwJ(old,'s');
  if(!s||typeof s!=='object')s={g:0,q:0,ok:0,sk:{},tw:[]};
  s.g=+s.g||0;s.q=+s.q||0;s.ok=+s.ok||0;if(!s.sk||typeof s.sk!=='object')s.sk={};
  const tw=new Map(Array.isArray(s.tw)?s.tw.filter(x=>Array.isArray(x)):[]);
  const add=(x,sg)=>{const o=hwRepSum([x],999);s.g+=sg*o.g;s.q+=sg*o.q;s.ok+=sg*o.ok;s.st3=Math.max(0,(+s.st3||0)+sg*o.st3);
    for(const k in o.sk){const a=Array.isArray(s.sk[k])?s.sk[k]:(s.sk[k]=[0,0]);a[0]=Math.max(0,a[0]+sg*o.sk[k][0]);a[1]=Math.max(0,a[1]+sg*o.sk[k][1]);if(!a[1])delete s.sk[k]}
    o.tw.forEach(([w,n])=>{const v=(tw.get(w)||0)+sg*n;if(v>0)tw.set(w,v);else tw.delete(w)})};
  const i=g&&g.id?games.findIndex(x=>x.id===g.id):-1;
  if(i>=0){add(games[i],-1);games.splice(i,1)}
  if(g){add(g,1);games.push(g)}
  s.g=Math.max(0,s.g);s.q=Math.max(0,s.q);s.ok=Math.max(0,Math.min(s.ok,s.q));
  s.tw=[...tw.entries()].sort((a,b)=>b[1]-a[1]).slice(0,40);
  const node={n:String(name).slice(0,24),r:JSON.stringify(games.sort((a,b)=>(b.t||0)-(a.t||0)).slice(0,15)),s:JSON.stringify(s)};
  const bb=b!==undefined?b:hwJ(old,'b');
  if(bb&&typeof bb==='object'&&Object.keys(bb).length)node.b=JSON.stringify(bb);
  return node;
}
async function hwRepPushGame(){
  if(!TQ.code||!H.gid||!window.FBX)return 0;
  const cur='g'+H.gid,R=hwRepBuild(H.rows.map(r=>r.concat(cur)),{[cur]:TOPICN||''});
  if(!R.size)return 0;
  let B=null,BR=null;try{BR=await fetchAllBRows();B=hwPosBuild(bMerge(BR,H.brows))}catch(e){}   // övgüler küçük bir liste; okunamazsa eskisi kalır
  hwStars(R,bMerge(BR||[],H.brows));
  const jobs=[];
  for(const [k,games] of R){
    const c=k.split('|')[0],no=k.split('|')[1],g=games.get(cur);
    const x=(H.roster[c]||[]).find(y=>hwNo(y.no)===no);if(!g||!x||!x.pw||!x.n)continue;
    jobs.push((async()=>{
      const p='hw/who/'+c+'/'+no+'/'+(await hwToken(c,no,x.pw));
      let old;try{old=await FBX.get(p)}catch(e){return}            // okunamazsa dokunma: eski rapor bozulmasın
      const r=await FBX.put(p,hwRepMerge(old,x.n,g,B?(B.get(k)||{}):undefined));
      if(!r.ok)throw new Error('http '+r.status);
    })().catch(e=>console.warn(e)));
  }
  await Promise.all(jobs);
  return jobs.length;
}
async function hwLogin(cls,no,pw){
  if(Date.now()<HW.lock)throw new Error('Çok fazla yanlış deneme. '+Math.ceil((HW.lock-Date.now())/1000)+' saniye bekle.');
  const n=hwNo(no);
  if(!/^[5-7][A-E]$/.test(cls)||!n)throw new Error('Sınıfı ve numarayı kontrol et.');
  const tok=await hwToken(cls,n,pw);
  let v;
  try{v=await FBX.get('hw/who/'+cls+'/'+n+'/'+tok)}catch(e){throw new Error('Bağlanılamadı. İnternetini kontrol edip tekrar dene.')}
  const name=typeof v==='string'?v:(v&&typeof v==='object'&&typeof v.n==='string'?v.n:'');
  if(!name){HW.fail++;if(HW.fail>=5){HW.fail=0;HW.lock=Date.now()+30000}throw new Error('Numara ya da şifre yanlış.')}
  HW.fail=0;HW.cls=cls;HW.no=n;HW.tok=tok;HW.name=name;HW.msg='';HW.rep=hwRepParse(v);HW.rs=hwJ(v,'s');HW.rb=hwJ(v,'b');
  try{sessionStorage.setItem('hq.hw',JSON.stringify({cls:cls,no:n,tok:tok,name:name}))}catch(e){}
}
function hwLogout(){
  try{if(HW.tok)localStorage.removeItem(mwCK())}catch(e){}
  STU.tab='home';try{sessionStorage.removeItem('stu.tab')}catch(e){}HW.cls=HW.no=HW.tok=HW.name=HW.msg=HW.cur='';HW.done={};HW.prog={};HW.rep=null;HW.rs=null;HW.rb=null;HW.av=null;HW.unl=null;AVH.on=false;
  try{sessionStorage.removeItem('hq.hw')}catch(e){}
  mwReset();serThApply('agac');
}
const hwPath=id=>'hw/res/'+id+'/'+HW.cls+'/'+HW.no+'/'+HW.tok;
const hwLinks=()=>LINKS.filter(l=>l.folder==='odev');
// ---- ödev verme: öğretmen bir ödevi seçtiği sınıflara son günüyle verir ----
// hw/h/asg/<ödev>/<sınıf> = {due:'2026-12-23', at:zaman}. Bu yolu giriş yapan herkes okur, sadece öğretmen yazar.
// Öğrenci yalnızca kendi sınıfına verilmiş ödevleri görür.
const HWA={asg:null,ov:null};
async function hwAsgLoad(){try{const o=await FBX.get('hw/h/asg');HWA.asg=o&&typeof o==='object'?o:{}}catch(e){if(!HWA.asg)HWA.asg={}}return HWA.asg}
const hwAsgOf=(id,cls)=>{const a=HWA.asg&&HWA.asg[id]&&HWA.asg[id][cls];return a&&typeof a==='object'?a:null};
const hwMine=()=>hwLinks().filter(l=>hwAsgOf(l.id,HW.cls));
const hwDmy=d=>String(d||'').split('-').reverse().join('.');
function hwAsgOpen(id,q){
  const l=LINKS.find(x=>x.id===id);if(!l&&!q)return;
  const d=new Date(Date.now()+7*864e5);
  HWA.ov={id:id,sel:new Set(),due:d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate()),msg:'Yükleniyor…',busy:false,nc:!l,q:q||null};
  hwAsgDraw();
  hwAsgLoad().then(()=>{if(HWA.ov&&HWA.ov.id===id){HWA.ov.msg='';hwAsgDraw()}});
}
function hwAsgClose(){HWA.ov=null;const o=document.getElementById('hwaOv');if(o)o.remove()}
function hwAsgDraw(){
  const v=HWA.ov;if(!v)return;
  let o=document.getElementById('hwaOv');
  if(!o){o=document.createElement('div');o.id='hwaOv';o.className='hwa';document.body.appendChild(o)}
  const l=LINKS.find(x=>x.id===v.id)||(v.q?{e:v.q.e,n:v.q.n,d:v.q.ul||''}:{}),di=o.querySelector('#hwad');if(di&&di.value)v.due=di.value;
  const withList=CLASSES.filter(c=>(H.roster[c]||[]).length),cls=withList.length?withList:CLASSES;
  const g=n=>cls.filter(c=>c[0]===n);
  const chip=c=>{const a=hwAsgOf(v.id,c);return `<button class="hwa-c${v.sel.has(c)?' on':''}${a?' as':''}" data-a="hwacls" data-c="${c}">${c}${a?`<small>✓ ${esc(hwDmy(a.due))}</small>`:''}</button>`};
  o.innerHTML=`<div class="hwa-b"><div class="hwa-h"><b>📚 Ev ödevi tanımla</b><button class="btn ghost" data-a="hwaclose">✕</button></div>
  <div class="hwa-n hwa-t"><span>${l.e||'📝'} <b>${esc(l.n||v.id)}</b> · ${esc(l.d||'')}</span>${l.url?`<button class="btn ghost" data-a="hwapv">👀 Ödevi dene</button>`:''}</div>
  <div class="hwa-l">1 · Sınıfları seç</div>
  ${['5','6','7'].map(n=>g(n).length?`<div class="hwa-r"><button class="hwa-all" data-a="hwaall" data-c="${n}">${n}. sınıflar</button>${g(n).map(chip).join('')}</div>`:'').join('')}
  <div class="hwa-l">2 · Son gün</div>
  <div class="hwa-r"><input type="date" id="hwad" value="${esc(v.due)}"><span class="hwa-n">O günün sonuna (23:59) kadar. Sonra yapan raporda "Geç yaptı" görünür.</span></div>
  <div class="hwa-r hwa-f"><button class="btn go" data-a="hwasave"${v.busy||!v.sel.size||v.nc?' disabled':''}>✅ Ödevi ver${v.sel.size?' ('+v.sel.size+' sınıf)':''}</button><button class="btn ghost" data-a="hwadel"${v.busy||![...v.sel].some(c=>hwAsgOf(v.id,c))?' disabled':''}>🗑 Seçili sınıflardan kaldır</button></div>
  ${v.nc?`<div class="hwa-m" style="background:#92400e">Bu konunun ödev içeriği henüz hazır değil. İçerik eklenince ödevi buradan verebileceksin.</div>`:''}${v.msg?`<div class="hwa-m">${esc(v.msg)}</div>`:''}
  <div class="hwa-n">✓ işaretli sınıflara bu ödev zaten verilmiş (yanında son günü). Yeniden verirsen son gün güncellenir; öğrencilerin yaptıkları silinmez.</div></div>`;
}
async function hwAsgSave(del){
  const v=HWA.ov;if(!v||v.busy||!v.sel.size||v.nc)return;
  const di=document.getElementById('hwad');if(di&&di.value)v.due=di.value;
  if(!del&&!/^\d{4}-\d{2}-\d{2}$/.test(v.due)){v.msg='Son günü seç.';hwAsgDraw();return}
  v.busy=true;v.msg=del?'Kaldırılıyor…':'Ödev veriliyor…';hwAsgDraw();
  const list=[...v.sel].filter(c=>!del||hwAsgOf(v.id,c));
  try{
    const rs=await Promise.all(list.map(c=>del?FBX.del('hw/h/asg/'+v.id+'/'+c):FBX.put('hw/h/asg/'+v.id+'/'+c,{due:v.due,at:Date.now()})));
    if(rs.some(r=>!r.ok))throw new Error('http '+(rs.find(r=>!r.ok)||{}).status);
    await hwAsgLoad();
    if(HWA.ov!==v)return;
    v.msg=del?'Kaldırıldı: '+list.join(', '):'Ödev verildi: '+list.join(', ')+' · son gün '+hwDmy(v.due);v.sel=new Set();
  }catch(e){if(HWA.ov!==v)return;v.msg='Kaydedilemedi ('+(e&&e.message||e)+'). Öğretmen girişini ve interneti kontrol et.'}
  v.busy=false;hwAsgDraw();
}
async function hwLoadStatus(){
  const tok=HW.tok;if(!tok)return;
  const mp=mwLoad().catch(()=>{});
  await hwAsgLoad();if(HW.tok!==tok)return;
  await Promise.all([...hwMine(),...linksOf('lesen')].map(async l=>{try{const r=await FBX.get(hwPath(l.id));if(HW.tok===tok&&r&&typeof r==='object')HW.done[l.id]=r}catch(e){}}));
  if(HW.tok!==tok)return;
  await Promise.all(hwMine().filter(l=>!HW.done[l.id]).concat(linksOf('lesen').filter(l=>!lsPass(HW.done[l.id]))).map(l=>hwPGet(l.id).catch(()=>{})));   // yarıda kalan ödevler ve Lesezeit denemeleri
  if(HW.tok!==tok)return;
  await Promise.all([abzAvLoad(),serThLoad()]);
  await mp;
  if(hwVisible())render();
}
// sayfa yenilenince (aynı sekmede oturum sürüyorsa) raporu ve ödev durumunu yeniden al
async function hwRefresh(){
  const tok=HW.tok;if(!tok)return;
  await null;                        // betiğin geri kalanı (Meine Wörter bölümü) yüklensin
  const mp=mwLoad().catch(()=>{});   // alev ve kelimeler raporla aynı anda istenir
  try{
    const v=await FBX.get('hw/who/'+HW.cls+'/'+HW.no+'/'+HW.tok);
    if(HW.tok!==tok)return;
    if(v==null){hwLogout();if(hwVisible())render();return}   // şifre değişmiş: yeniden giriş
    HW.rep=hwRepParse(v);HW.rs=hwJ(v,'s');HW.rb=hwJ(v,'b');
  }catch(e){}
  await mp;
  if(HW.tok!==tok)return;
  if(MW.loaded&&!MW.stale&&!MW.err&&mwMerge())mwSave().catch(()=>{});
  await hwLoadStatus();
}
if(HW.tok)hwRefresh();
// ödev uygulaması (iframe) bitince parent.postMessage({hq:'hw-done',score:8,total:10,wrong:[...]}) gönderir
async function hwSave(m){
  const id=HW.cur;if(!HW.tok||!id)return false;
  const total=Math.min(10000,Math.max(1,Math.round(+m.total||0)));
  const score=Math.min(total,Math.max(0,Math.round(+m.score||0)));
  let old=null;try{old=await FBX.get(hwPath(id))}catch(e){}
  if(old&&typeof old!=='object')old=null;
  const now=Date.now();
  const rec={n:Math.min(999,((old&&+old.n)||0)+1),best:Math.max(score,(old&&+old.best)||0),last:score,total:total,ts:now,first:(old&&+old.first)||now};
  if(m.wrong!=null){try{rec.wrong=(typeof m.wrong==='string'?m.wrong:JSON.stringify(m.wrong)).slice(0,3900)}catch(e){}}
  const r=await FBX.put(hwPath(id),rec);
  if(!r.ok)throw new Error('http '+r.status);
  HW.done[id]=rec;
  return rec;
}
// ---- yarıda kalan ödev: ilerleme kaydı ----
// Ödev uygulaması (games/odev.js) her cevaptan sonra {hq:'hw-prog',id,done,total,score,st} gönderir; st = kaldığı yer.
// Kayıt, mevcut Firebase kurallarına uyan ayrı bir yolda durur: hw/res/<ödev>-p/<sınıf>/<no>/<token>
//   n=1, best=cevaplanan soru sayısı, last=doğru sayısı, total=toplam soru, ts, first, wrong=JSON(st)
// Aynı kayıt bu cihazda da tutulur (internet kesilirse kaybolmasın). Ödev bitip sonucu kaydedilince silinir.
// Uygulama açılırken {hq:'hw-state?',id} sorar; cevap {hq:'hw-state',id,st,name,sv,done}: kaldığı yerden devam eder.
const HWP={q:{},t:0,run:Promise.resolve(),fail:0};
const hwPid=id=>id+'-p';
const hwPK=id=>'hq.hwp.'+id+'.'+HW.cls+'.'+HW.no+'.'+String(HW.tok).slice(0,10);
const hwPSt=r=>{try{const s=JSON.parse(r&&typeof r.wrong==='string'?r.wrong:'null');return s&&typeof s==='object'?s:null}catch(e){return null}};
const hwPOpen=r=>!!(r&&typeof r==='object'&&+r.total>0&&hwPSt(r));
const hwPNew=(a,b)=>!a?b:!b?a:((+b.ts||0)>(+a.ts||0)?b:a);
function hwPLocal(id){try{const r=JSON.parse(localStorage.getItem(hwPK(id))||'null');return hwPOpen(r)?r:null}catch(e){return null}}
function hwProg(m){
  const id=HW.cur;if(!HW.tok||!id||m.id!==id||!m.st)return;
  const total=Math.min(10000,Math.max(1,Math.round(+m.total||0))),done=Math.min(total,Math.max(0,Math.round(+m.done||0))),now=Date.now(),old=HW.prog[id];
  const rec={n:1,best:done,last:Math.min(done,Math.max(0,Math.round(+m.score||0))),total:total,ts:now,first:(old&&+old.first)||now};
  try{const s=JSON.stringify(m.st);if(!s||s.length>3900)return;rec.wrong=s}catch(e){return}
  HW.prog[id]=rec;
  try{localStorage.setItem(hwPK(id),JSON.stringify(rec))}catch(e){}
  HWP.q[id]={path:hwPath(hwPid(id)),rec:rec};
  if(m.flush)hwPFlush();else if(!HWP.t)HWP.t=setTimeout(hwPFlush,4000);   // en çok 4 saniyede bir yazılır; etap bitince hemen
}
function hwPFlush(){
  clearTimeout(HWP.t);HWP.t=0;
  const q=HWP.q;HWP.q={};
  Object.keys(q).forEach(id=>{HWP.run=HWP.run.then(async()=>{
    try{const r=await FBX.put(q[id].path,q[id].rec);if(!r.ok)throw new Error('http '+r.status);HWP.fail=0}
    catch(e){if(!HWP.q[id]&&++HWP.fail<=5){HWP.q[id]=q[id];if(!HWP.t)HWP.t=setTimeout(hwPFlush,15000)}}
  })});
  return HWP.run;
}
function hwPClear(id,path,key){   // ödev bitti ve sonucu kaydedildi: yarım kaydı sil
  delete HW.prog[id];delete HWP.q[id];
  try{localStorage.removeItem(key)}catch(e){}
  HWP.run=HWP.run.then(()=>FBX.del(path)).catch(()=>{});
}
async function hwPGet(id){   // en güncel ilerleme: bu cihazdaki ile sunucudakinden yeni olan
  const tok=HW.tok,key=hwPK(id);
  let loc=hwPNew(hwPOpen(HW.prog[id])?HW.prog[id]:null,hwPLocal(id)),rem=null,ok=false;
  try{rem=await Promise.race([FBX.get(hwPath(hwPid(id))),new Promise((y,n)=>setTimeout(()=>n(new Error('timeout')),2500))]);ok=true}catch(e){}
  if(HW.tok!==tok)return null;
  if(ok){
    if(hwPOpen(rem))loc=hwPNew(loc,rem);
    else if(loc&&HW.done[id]&&(+HW.done[id].ts||0)>(+loc.ts||0)){loc=null;try{localStorage.removeItem(key)}catch(e){}}   // başka cihazda bitirilmiş
  }
  if(loc)HW.prog[id]=loc;else delete HW.prog[id];
  return loc;
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&Object.keys(HWP.q).length)hwPFlush()});
window.addEventListener('message',e=>{
  try{
    if(e.origin!==location.origin)return;
    const m=e.data;if(!m||(m.hq!=='hw-done'&&m.hq!=='hw-prog'&&m.hq!=='hw-state?'))return;
    const f=document.querySelector('#gmOv iframe');if(!f||e.source!==f.contentWindow)return;
    if(m.hq==='hw-prog'){hwProg(m);return}
    if(m.hq==='hw-state?'){
      const id=HW.cur,src=e.source,tok=HW.tok,on=!!(tok&&id&&id===m.id),d=on?HW.done[id]:null;
      const ls=String(m.id||'').indexOf('lesen-')===0;
      const send=rec=>{try{src.postMessage({hq:'hw-state',id:m.id,st:rec?hwPSt(rec):null,name:on?HW.name:'',sv:on,done:d?{best:d.best,total:d.total,n:d.n,last:d.last}:null,ls:ls&&on?{ps:lsPass(d),lk:lsLock(d)}:null},location.origin)}catch(x){}};
      if(!on){send(null);return}
      hwPGet(id).then(rec=>{if(HW.tok===tok&&HW.cur===id)send(rec)},()=>send(null));
      return;
    }
    const id=HW.cur,pp=id&&HW.tok&&(HW.prog[id]||HWP.q[id]||hwPLocal(id))?[hwPath(hwPid(id)),hwPK(id)]:null;
    const isLs=String(HW.cur||'').indexOf('lesen-')===0,wasOk=isLs&&lsPass(HW.done[id]),nb0=isLs?lsBooks(HW.done).length:0;
    hwSave(m).then(r=>{if(r){if(pp)hwPClear(id,pp[0],pp[1]);toast((isLs?(lsPass(r)?uiText('✅ Okundu! ','✅ Gelesen! '):uiText('💾 Kaydedildi: ','💾 Gespeichert: ')):uiText('✅ Ödevin kaydedildi: ','✅ Aufgabe gespeichert: '))+r.last+'/'+r.total);
      const nb=isLs&&!wasOk&&lsPass(r)?nb0+1:0;
      serHit().then(x=>{if(x)setTimeout(()=>serCel(x),900);if(nb)setTimeout(()=>abzBookCel(id,nb),x?2600:700)}).catch(()=>{if(nb)abzBookCel(id,nb)})}}).catch(()=>toast(uiText('Kaydedilemedi, internetini kontrol et','Speichern fehlgeschlagen. Prüfe deine Verbindung.')));
  }catch(x){}
});
const hwDueT=d=>d?new Date(d+'T23:59:59+03:00').getTime():0;
const hwFmt=t=>{if(!t)return '';const d=new Date(t);return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())+' '+pad2(d.getHours())+':'+pad2(d.getMinutes())};
// ---- öğrenci giriş ekranı (yeni tasarım) ----
const SLG={lang:(()=>{try{return localStorage.getItem('hq.slg.lang')==='de'?'de':'tr'}catch(e){return 'tr'}})()};
// Öğrenci arayüzünün tek dil tercihi. Ders ve kişi adları çevrilmez.
const uiText=(tr,de)=>SLG.lang==='de'?de:tr;
const uiDays=n=>uiText(n+' gün',mwPl(n,'Tag','Tage'));
function uiLanguages(){
 return `<span class="ui-langs" role="group" aria-label="${uiText('Dil','Sprache')}">${['tr','de'].map(l=>`<button type="button" data-a="slglang" data-l="${l}" lang="${l}" aria-label="${l==='tr'?'Türkçe':'Deutsch'}" aria-pressed="${SLG.lang===l}">${slgFlag(l)} ${l.toUpperCase()}</button>`).join('')}</span>`;
}
const SLGT={
  tr:{h:'Öğrenci Girişi',lc:'Sınıf',pc:'Sınıfını seç',ln:'Okul Numarası',pn:'Örn. 428',lp:'Şifre',pp:'4 haneli şifren',hp:'Öğretmeninin verdiği şifreyi kullan.',go:'Giriş Yap',busy:'Kontrol ediliyor…',eye:'Şifreyi göster / gizle',tb:'Öğretmen Girişi'},
  de:{h:'Schüler-Login',lc:'Klasse',pc:'Wähle deine Klasse',ln:'Schulnummer',pn:'z. B. 428',lp:'Passwort',pp:'Dein 4-stelliges Passwort',hp:'Nimm das Passwort von deinem Lehrer.',go:'Anmelden',busy:'Wird geprüft …',eye:'Passwort zeigen / verbergen',tb:'Lehrer-Login'}
};
const SLGM={'Önce sınıfını seç.':'Wähle zuerst deine Klasse.','Okul numaranı rakamla yaz (adını değil).':'Schulnummer: Schreib deine Nummer in Ziffern (nicht deinen Namen).','4 haneli şifreni yaz.':'Passwort: Schreib dein 4-stelliges Passwort.','Sınıfı ve numarayı kontrol et.':'Prüfe Klasse und Schulnummer.','Bağlanılamadı. İnternetini kontrol edip tekrar dene.':'Keine Verbindung. Prüfe dein Internet und versuch es noch einmal.','Numara ya da şifre yanlış.':'Schulnummer oder Passwort ist falsch.'};
const slgT=()=>SLGT[SLG.lang]||SLGT.tr;
const slgI=(p,c)=>`<svg class="${c||'slg-ic'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const SLGIC={
  cls:'<path d="M3 21h18"/><path d="M5 21V9.5l7-4.5 7 4.5V21"/><path d="M10 21v-4.5h4V21"/><path d="M12 5V2.5h3"/><path d="M8.5 12h1.5M14 12h1.5"/>',
  id:'<rect x="3" y="5" width="18" height="14" rx="2.2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.7-1.4 1.7-2 3-2s2.3.6 3 2"/><path d="M14.5 10h4M14.5 13.5h3"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2.2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  eye:'<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff:'<path d="M3 3l18 18"/><path d="M10.6 6.1A9.7 9.7 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-2.7 3.4"/><path d="M6.6 6.6C3.8 8.4 2 12 2 12s3.6 6 10 6c1.6 0 3-.4 4.3-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  chev:'<path d="M6 9l6 6 6-6"/>',
  arr:'<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
  dl:'<path d="M12 3.5v11"/><path d="M7.5 10.5 12 15l4.5-4.5"/><path d="M4.5 15.5v2.8A2.2 2.2 0 0 0 6.7 20.5h10.6a2.2 2.2 0 0 0 2.2-2.2v-2.8"/>',
  share:'<path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M8.5 10H6.5a1.5 1.5 0 0 0-1.5 1.5v8A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 17.5 10h-2"/>',
  inst:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M12 7.5v5.5M9.5 10.5 12 13l2.5-2.5"/>',
  dots:'<circle cx="12" cy="5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="19" r="1.2" fill="currentColor"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
key:'<circle cx="8" cy="15" r="4"/><path d="M10.9 12.1 20 3"/><path d="M16.5 6.5l3 3"/><path d="M14 9l2.2 2.2"/>'
};
const slgFlag=l=>l==='de'
  ?'<svg class="slg-fl" viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="6.67" fill="#1f1f1f"/><rect y="6.67" width="30" height="6.67" fill="#dd2a2a"/><rect y="13.33" width="30" height="6.67" fill="#ffcc1f"/></svg>'
  :'<svg class="slg-fl" viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#e30a17"/><circle cx="11" cy="10" r="5" fill="#fff"/><circle cx="12.3" cy="10" r="4" fill="#e30a17"/><polygon fill="#fff" points="17.2,10 20.6,8.9 18.5,11.8 18.5,8.2 20.6,11.1"/></svg>';
// giriş ekranı logosu: açık kitap (tasarımdaki gibi). Arka plan resmi: img/giris.webp (geniş ekran), img/giris-m.webp (telefon)
const SLGBOOK=`<svg class="slg-book" viewBox="0 0 72 52" aria-hidden="true"><path d="M3 12 36 17 69 12V45L36 50 3 45Z" fill="#cf3530"/><path d="M3 42.5 36 47.5 69 42.5V45L36 50 3 45Z" fill="#9f2421"/><path d="M7 8C16 5 27 6 36 12V46C27 41 16 40 7 42Z" fill="#fdf1d8"/><path d="M65 8C56 5 45 6 36 12V46C45 41 56 40 65 42Z" fill="#f5e0b8"/><path d="M12 16c7-1.5 13-.8 19 2M12 22c7-1.5 13-.8 19 2M12 28c7-1.5 13-.8 19 2M12 34c7-1.5 13-.8 19 2M60 16c-7-1.5-13-.8-19 2M60 22c-7-1.5-13-.8-19 2M60 28c-7-1.5-13-.8-19 2M60 34c-7-1.5-13-.8-19 2" stroke="#e0bd85" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M36 12V46" stroke="#d6ae72" stroke-width="1.6"/></svg>`;
// ===== Uygulamayı indir (bilgisayar · iPhone · Android) =====
// Site "uygulama" olarak yüklenebilir (manifest.webmanifest + sw.js). Chrome/Edge (bilgisayar, Android) tek tıkla yükleme
// teklif ederse (index.html bunu window.HQBIP içinde saklar) "Şimdi yükle" çıkar; iPhone'da tarayıcı buna izin vermediği için adımlar gösterilir.
const INST={tab:''};
const instDev=()=>{const u=navigator.userAgent||'';if(/iPhone|iPad|iPod/i.test(u)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))return 'ios';if(/Android/i.test(u))return 'android';return 'pc'};
const instIsApp=()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}};
const instBtn=c=>instIsApp()?'':`<button type="button" class="slg-inst ${c}" data-a="inst">${slgI(SLGIC.dl)} ${uiText('Uygulamayı indir','App installieren')}</button>`;
const instIc=(k,t)=>`<span class="inst-k">${slgI(SLGIC[k],'inst-ic')}${t?' '+t:''}</span>`;
function instHTML(){
  const dev=instDev(),t=INST.tab||dev,can=!!window.HQBIP&&t===dev&&dev!=='ios';
  const tabs=[['pc','💻',uiText('Bilgisayar','Computer')],['ios','📱','iPhone'],['android','🤖','Android']];
  const S={
    pc:[uiText('Siteyi <b>Chrome</b> ya da <b>Edge</b> ile aç.','Öffne die Seite in <b>Chrome</b> oder <b>Edge</b>.'),
        uiText(`Adres çubuğunun sağındaki ${instIc('inst')} yükle simgesine tıkla. Görmüyorsan ${instIc('dots')} menüsünde <b>Yükle</b> / <b>Uygulama olarak yükle</b> seçeneğini bul.`,`Klicke rechts in der Adressleiste auf ${instIc('inst')} (Installieren). Falls nicht sichtbar: Menü ${instIc('dots')} → <b>Installieren</b> / <b>Als App installieren</b>.`),
        uiText('<b>Yükle</b>’ye bas. Masaüstünde ve Başlat menüsünde <b>Herr Hercan</b> simgesi çıkar.','Klicke auf <b>Installieren</b>. Auf dem Desktop erscheint <b>Herr Hercan</b>.')],
    ios:[uiText('Siteyi <b>Safari</b>’de aç.','Öffne die Seite in <b>Safari</b>.'),
        uiText(`${instIc('share','Paylaş')} düğmesine dokun (altta ya da üstte). Görmüyorsan önce <b>•••</b> düğmesine dokun.`,`Tippe auf ${instIc('share','Teilen')} (unten oder oben). Falls nicht sichtbar, zuerst auf <b>•••</b> tippen.`),
        uiText('Listeyi aşağı kaydır, <b>Ana Ekrana Ekle</b>’yi seç.','Scrolle nach unten und wähle <b>Zum Home-Bildschirm</b>.'),
        uiText('Sağ üstte <b>Ekle</b>’ye dokun. Ana ekranda <b>Herr Hercan</b> simgesi çıkar.','Tippe oben rechts auf <b>Hinzufügen</b>. <b>Herr Hercan</b> erscheint auf dem Home-Bildschirm.')],
    android:[uiText('Siteyi <b>Chrome</b>’da aç.','Öffne die Seite in <b>Chrome</b>.'),
        uiText(`Sağ üstteki ${instIc('dots')} menüsüne dokun.`,`Tippe oben rechts auf das Menü ${instIc('dots')}.`),
        uiText('<b>Uygulamayı yükle</b> ya da <b>Ana ekrana ekle</b>’yi seç.','Wähle <b>App installieren</b> oder <b>Zum Startbildschirm hinzufügen</b>.'),
        uiText('<b>Yükle</b>’ye dokun. Telefonunda <b>Herr Hercan</b> simgesi çıkar.','Tippe auf <b>Installieren</b>. <b>Herr Hercan</b> erscheint auf deinem Handy.')]
  };
  const url=location.origin+'/',qr=dev==='pc'&&t!=='pc'?qrSvg(url):'';
  return `<div class="inst-d" role="dialog" aria-modal="true" aria-labelledby="inst-h">
   <button type="button" class="inst-x" data-a="instX" aria-label="${uiText('Kapat','Schließen')}">${slgI(SLGIC.x)}</button>
   <h2 id="inst-h">📲 ${uiText('Uygulamayı indir','App installieren')}</h2>
   <p class="inst-s">${uiText('Herr Hercan’ı uygulama gibi ekle; simgesine dokununca hemen açılır.','Füge Herr Hercan wie eine App hinzu – ein Tipp aufs Symbol und los geht’s.')}</p>
   <div class="inst-t" role="tablist">${tabs.map(([k,e,n])=>`<button type="button" role="tab" aria-selected="${k===t}" data-a="instTab" data-t="${k}"><span aria-hidden="true">${e}</span> ${n}</button>`).join('')}</div>
   ${can?`<button type="button" class="inst-go" data-a="instGo">${slgI(SLGIC.dl,'inst-gi')} ${uiText('Şimdi yükle','Jetzt installieren')}</button><div class="inst-or">${uiText('ya da kendin ekle:','oder selbst hinzufügen:')}</div>`:''}
   ${qr?`<div class="inst-qr"><div class="inst-qi">${qr}</div><div>${uiText('Telefonunun kamerasıyla bu kodu okut, site telefonunda açılsın. Sonra şu adımları izle:','Scanne den Code mit der Handykamera, damit die Seite auf dem Handy öffnet. Dann:')}<b>${esc(url.replace(/^https?:\/\//,'').replace(/\/$/,''))}</b></div></div>`:''}
   <ol class="inst-ol">${S[t].map(x=>`<li>${x}</li>`).join('')}</ol>
   <p class="inst-n">✨ ${uiText('Uygulama siteyle aynıdır, her açılışta kendiliğinden en yeni hâli gelir. Ayrıca güncellemen gerekmez.','Die App ist die Website selbst und ist immer automatisch aktuell.')}</p>
  </div>`;
}
function instDraw(){const o=document.getElementById('inst');if(o)o.innerHTML=instHTML()}
function instOpen(){
  let o=document.getElementById('inst');
  if(!o){o=document.createElement('div');o.id='inst';o.className='inst';
    o.addEventListener('pointerdown',e=>{if(e.target===o)instClose()});
    o.addEventListener('keydown',e=>{if(e.key==='Escape')instClose()});
    document.body.appendChild(o)}
  INST.tab='';instDraw();const x=o.querySelector('.inst-x');if(x)x.focus({preventScroll:true});
}
function instClose(){const o=document.getElementById('inst');if(o)o.remove()}
function instGo(){
  const e=window.HQBIP;if(!e)return;window.HQBIP=null;
  try{e.prompt();e.userChoice.then(r=>{if(r&&r.outcome==='accepted')instClose();else instDraw()}).catch(()=>instDraw())}catch(x){instDraw()}
}
document.addEventListener('hq-bip',()=>{instDraw()});
addEventListener('appinstalled',()=>{window.HQBIP=null;instClose();try{toast(uiText('✅ Uygulama yüklendi','✅ App installiert'))}catch(e){}});
// sınıf seçici: dokununca 5–7. sınıfların hepsi tek kutuda görünür (uzun açılır liste ekranın altına taşıyordu).
// Seçim sayfayı yeniden çizmeden yapılır; değer gizli #hc alanında durur (giriş düğmesi oradan okur).
function slgCls(open){
  const w=document.getElementById('slgc');if(!w)return;
  const on=open===undefined?!w.classList.contains('open'):!!open;
  w.classList.toggle('open',on);
  const b=document.getElementById('slgcb');if(b)b.setAttribute('aria-expanded',on);
  if(w._f){document.removeEventListener('pointerdown',w._f,true);w._f=null}
  if(on){
    const s=w.querySelector('.slg-o.on');if(s)s.focus({preventScroll:true});
    w._f=e=>{if(!w.isConnected||!w.contains(e.target))slgCls(false)};
    document.addEventListener('pointerdown',w._f,true);
  }
}
function slgPick(c){
  const h=document.getElementById('hc'),v=document.getElementById('slgcv'),w=document.getElementById('slgc');if(!h||!w)return;
  h.value=c;HW.cls=c;if(v){v.textContent=c;v.classList.remove('ph')}
  w.querySelectorAll('.slg-o').forEach(o=>{const on=o.dataset.c===c;o.classList.toggle('on',on);o.setAttribute('aria-selected',on)});
  slgCls(false);
  const n=document.getElementById('hn');if(n&&!n.value){n.removeAttribute('readonly');n.focus()}
}
function hwLoginHTML(){
  const T=slgT(),wait=HW.msg.match(/^Çok fazla yanlış deneme\. (\d+) saniye bekle\.$/);
  const msg=SLG.lang==='tr'||!HW.msg?HW.msg:wait?'Zu viele Versuche. Warte '+wait[1]+' Sekunden.':SLGM[HW.msg]||'Anmeldung fehlgeschlagen. Versuche es erneut.';
  return `<div class="slg-card"><h1 class="slg-h">${T.h}</h1>
    <label class="slg-l" for="slgcb">${T.lc}</label>
    <div class="slg-cw" id="slgc" onkeydown="if(event.key==='Escape'){slgCls(false);document.getElementById('slgcb').focus()}"><button type="button" id="slgcb" class="slg-f slg-sel" aria-haspopup="listbox" aria-expanded="false" onclick="slgCls()">${slgI(SLGIC.cls)}<span class="slg-cv${HW.cls?'':' ph'}" id="slgcv">${esc(HW.cls||T.pc)}</span>${slgI(SLGIC.chev,'slg-ch')}</button><input type="hidden" id="hc" value="${esc(HW.cls)}">
      <div class="slg-pop" role="listbox" aria-label="${esc(T.lc)}">${['5','6','7'].map(g=>`<div class="slg-gr g${g}"><span>${uiText(g+'. Sınıf',g+'. Klasse')}</span><div>${'ABCDE'.split('').map(k=>{const c=g+k,on=c===HW.cls;return `<button type="button" class="slg-o${on?' on':''}" role="option" aria-selected="${on}" data-c="${c}" onclick="slgPick('${c}')">${c}</button>`}).join('')}</div></div>`).join('')}</div></div>
    <label class="slg-l" for="hn">${T.ln}</label>
    <div class="slg-f">${slgI(SLGIC.id)}<input id="hn" name="hq_no" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="${esc(T.pn)}" value="${esc(HW.no)}" readonly onfocus="this.removeAttribute('readonly')"></div>
    <label class="slg-l" for="hp">${T.lp}</label>
    <div class="slg-f">${slgI(SLGIC.lock)}<input id="hp" name="hq_pw" type="password" inputmode="numeric" maxlength="12" autocomplete="new-password" placeholder="${esc(T.pp)}" readonly onfocus="this.removeAttribute('readonly')"><button type="button" class="slg-eye" title="${esc(T.eye)}" aria-label="${esc(T.eye)}" onclick="const i=document.getElementById('hp');if(i){const s=i.type==='password';i.type=s?'text':'password';this.classList.toggle('on',s)}">${slgI(SLGIC.eye,'slg-ic e0')}${slgI(SLGIC.eyeoff,'slg-ic e1')}</button></div>
    <div class="slg-hint">${T.hp}</div>
    ${msg?`<div class="slg-m">⚠️ ${esc(msg)}</div>`:''}
    <button class="slg-go" data-a="hwlogin"${HW.busy?' disabled':''}>${HW.busy?T.busy:`${T.go} ${slgI(SLGIC.arr,'slg-ar')}`}</button>
    <button class="slg-tb" data-a="tpanel"><span>${slgI(SLGIC.key)} ${T.tb}</span></button></div>`;
}
const hwHelloHTML=()=>`<div class="tp-n stu-hi">${uiText('Merhaba ','Hallo ')}<b>${esc(HW.name)}</b> 👋 · ${esc(HW.cls)} · ${uiText("No","Nr.")} ${esc(HW.no)} · ${SER.loaded&&serNow().cur?`<span class="hi-f">${serMini(serNow().cur)} ${serNow().cur}</span> · `:''}<button class="btn ghost" data-a="hwout">${uiText("Çıkış","Abmelden")}</button></div>`;
function hwListHTML(){
  const ls=hwMine();
  const rows=ls.map(l=>{
    const r=HW.done[l.id],pg=!r&&hwPOpen(HW.prog[l.id])&&HW.prog[l.id].best>0?HW.prog[l.id]:null,dd=(hwAsgOf(l.id,HW.cls)||{}).due||'',due=hwDueT(dd);
    const title=l.id==='odev-deneme'?uiText('Deneme ödevi','Probeaufgabe'):l.n;
    const st=r?`✅ ${uiText('Yapıldı · en iyi','Erledigt · Bestwert')} ${r.best}/${r.total}`:pg?`⏳ ${uiText('Yarıda','Angefangen')}: ${pg.best}/${pg.total} ${uiText("soru · devam et","Fragen · weiter")} ▶`:(due&&Date.now()>due?uiText('⏰ Süre geçti','⏰ Frist abgelaufen'):uiText('📝 Yapılacak','📝 Offen'));
    return `<button class="fo-item" data-a="hwgame" data-id="${esc(l.id)}" data-u="${esc(l.url)}" data-n="${esc(title)}"><span class="fo-e">${l.e||'📝'}</span><span class="fo-n">${esc(title)}</span><span class="fo-k">${esc(st)}${dd?uiText(' · son gün ',' · Abgabe bis ')+esc(hwDmy(dd)):''}</span></button>`;
  }).join('');
  return ls.length?`<div class="fo-items">${rows}</div>`:`<div class="fo-empty"><div class="fo-ei">📚</div><div class="fo-et">${uiText('Şu anda ödev yok','Im Moment keine Hausaufgaben')}</div><div class="fo-es">${uiText('Öğretmenin ödev verince burada görünecek.','Neue Aufgaben deiner Lehrkraft erscheinen hier.')}</div></div>`;
}
// öğrencinin kendi quiz sonuçları: her ders bir satır, dokununca yanlışları açılır
function hwRepHTML(){
  const a=HW.rep||[];
  if(!a.length)return `<div class="srp-0">${uiText('Henüz sonuç yok. Derste quize <b>kendi adın ve şifrenle</b> katıldığında sonuçların burada görünür.','Noch keine Ergebnisse. Melde dich beim Quiz mit deinem Namen und Passwort an, um deine Ergebnisse hier zu sehen.')}</div>`;
  return repDashHTML(a,HW.rs,HW.rb)+`<div class="rp-h">📚 ${uiText('Ders ders sonuçlar','Ergebnisse pro Unterrichtsstunde')} <span>${uiText('(dokununca yanlışlar açılır)','(Tippe für die Fehlerübersicht)')}</span></div>`+hwRepListHTML(a);
}
// ---- öğrenci/veli raporu: özet kartları, gelişim, konular, beceriler, kelimeler, rozetler, övgüler ----
const rpCol=pc=>pc>=80?'#22c55e':pc>=60?'#f59e0b':'#ef4444';
const rpPc=(ok,q)=>q?Math.round(ok/q*100):0;
const rpBar=(l,ok,q)=>{const pc=rpPc(ok,q);return `<div class="rp-r"><div class="rp-rl"><span title="${esc(l)}">${esc(l)}</span><b style="color:${rpCol(pc)}">%${pc}</b></div><span class="rp-b"><i style="width:${pc}%;background:${rpCol(pc)}"></i></span></div>`};
function rpBadges(games,s,hw){
  const t=games.slice().sort((a,b)=>a.t-b.t),pcs=t.map(g=>rpPc(g.ok,g.q)),B=[];
  if(s.g>=1)B.push(['🚀',uiText('İlk quiz','Erstes Quiz')]);
  if(t.some(g=>g.q>=5&&g.ok===g.q))B.push(['💯',uiText('Hatasız ders','Fehlerfreie Stunde')]);
  let run=0,best=0;pcs.forEach(p=>{run=p>=80?run+1:0;best=Math.max(best,run)});if(best>=3)B.push(['🔥',best+uiText(' ders üst üste %80+',' Stunden in Folge über 80 %')]);
  if(pcs.length>=6){const f=(pcs[0]+pcs[1]+pcs[2])/3,l=(pcs[pcs.length-1]+pcs[pcs.length-2]+pcs[pcs.length-3])/3;if(l-f>=15)B.push(['📈',uiText('Gelişiyor','Fortschritt')])}
  if(hw.total>=1&&hw.done===hw.total)B.push(['⭐',uiText('Ödev yıldızı','Hausaufgabenstar')]);
  const ar=s.sk&&s.sk.artikel;if(ar&&ar[1]>=10&&rpPc(ar[0],ar[1])>=85)B.push(['🎯',uiText('Artikel ustası','Artikelprofi')]);
  return B;
}
function rpChart(games){
  const t=games.slice().sort((a,b)=>a.t-b.t);if(t.length<2)return '';
  const W=600,x=i=>30+i*(W-50)/(t.length-1),y=pc=>130-pc*1.1;
  const me=t.map((g,i)=>x(i)+','+y(rpPc(g.ok,g.q))).join(' ');
  const hasA=t.filter(g=>g.a!=null).length>=2;
  const av=hasA?t.map((g,i)=>g.a!=null?x(i)+','+y(g.a):null).filter(Boolean).join(' '):'';
  const dd=v=>{const d=new Date(+v||0);return pad2(d.getDate())+'.'+pad2(d.getMonth()+1)};
  const lab=t.length<=8?t.map((g,i)=>`<text x="${x(i)}" y="152" class="rp-tx" text-anchor="middle">${dd(g.t)}</text>`).join(''):[0,t.length-1].map(i=>`<text x="${x(i)}" y="152" class="rp-tx" text-anchor="middle">${dd(t[i].t)}</text>`).join('');
  return `<div class="rp-c"><div class="rp-t">${uiText('📈 Gelişim','📈 Fortschritt')} <span>${uiText('· her ders bir nokta','· ein Punkt pro Stunde')}</span></div>
  <svg viewBox="0 0 ${W} 160" width="100%" role="img" aria-label="${uiText('Ders ders başarı yüzdesi','Erfolgsquote pro Stunde')}">
  ${[0,50,100].map(v=>`<line x1="30" x2="${W-20}" y1="${y(v)}" y2="${y(v)}" stroke="#ffffff22"/><text x="0" y="${y(v)+4}" class="rp-tx">${v}</text>`).join('')}
  ${hasA?`<polyline fill="none" stroke="#ffffff70" stroke-width="2" stroke-dasharray="6 6" points="${av}"/>`:''}
  <polyline fill="none" stroke="#c4b5fd" stroke-width="3.5" points="${me}"/>
  ${t.map((g,i)=>`<circle cx="${x(i)}" cy="${y(rpPc(g.ok,g.q))}" r="5" fill="${rpCol(rpPc(g.ok,g.q))}"><title>${esc(g.n||'Quiz')} · %${rpPc(g.ok,g.q)}</title></circle>`).join('')}
  ${lab}</svg>
  <div class="rp-k">${uiText('Mor çizgi: senin sonucun','Violett: dein Ergebnis')}${hasA?uiText(' · kesikli çizgi: sınıf ortalaması (isimler görünmez)',' · gestrichelt: Klassendurchschnitt ohne Namen'):''}</div></div>`;
}
function repDashHTML(games,s,b){
  s=s&&typeof s==='object'&&s.g?s:hwRepSum(games);
  const mine=typeof hwMine==='function'?hwMine():[],hw={total:mine.length,done:mine.filter(l=>HW.done[l.id]).length};
  const pos=b&&typeof b==='object'?Object.entries(b).filter(e=>+e[1]>0).sort((x,y)=>y[1]-x[1]):[];
  const posN=pos.reduce((n,e)=>n+(+e[1]||0),0);
  const pc=rpPc(s.ok,s.q);
  const top=new Map();games.slice().sort((a,c)=>a.t-c.t).forEach(g=>{const k=g.n||'Quiz',o=top.get(k)||[0,0];o[0]+=g.ok;o[1]+=g.q;top.set(k,o)});
  const skills=SK_ORDER.filter(k=>s.sk&&s.sk[k]&&s.sk[k][1]>=3);
  const art=w=>/^der\s/i.test(w)?'rp-der':/^die\s/i.test(w)?'rp-die':/^das\s/i.test(w)?'rp-das':'rp-x';
  const bd=rpBadges(games,s,hw);
  return `<div class="rp">
  <div class="rp-m">
   <div class="rp-mi"><span>${uiText('Quiz başarısı','Quiz-Erfolg')}</span><b style="color:${rpCol(pc)}">%${pc}</b></div>
   <div class="rp-mi"><span>${uiText('Katıldığı ders','Unterrichtsstunden')}</span><b>${s.g}</b></div>
   <div class="rp-mi"><span>${uiText('Ödevler','Hausaufgaben')}</span><b>${hw.total?hw.done+' / '+hw.total:'—'}</b></div>
   <div class="rp-mi"><span>${uiText('Övgü','Lob')}</span><b>${posN||'—'}</b></div>
  </div>
  ${rpChart(games)}
  <div class="rp-2">
   <div class="rp-c"><div class="rp-t">${uiText('📚 Konulara göre','📚 Nach Themen')}</div>${[...top].slice(-6).map(([k,o])=>rpBar(k,o[0],o[1])).join('')}</div>
   <div class="rp-c"><div class="rp-t">${uiText('🎯 Becerilere göre','🎯 Nach Fähigkeiten')}</div>${skills.length?skills.map(k=>rpBar(uiText(SK_TR[k],({kelime:'Wortschatz',artikel:'Artikel',okuma:'Leseverstehen',cumle:'Satzbau',yazma:'Schreiben',dinleme:'Hörverstehen'})[k]||SK_TR[k]),s.sk[k][0],s.sk[k][1])).join(''):uiText('<div class="rp-k">Birkaç ders sonra burada beceri dağılımı görünecek.</div>','<div class="rp-k">Nach einigen Stunden siehst du hier deine Fähigkeiten.</div>')}</div>
  </div>
  ${s.tw&&s.tw.length?`<div class="rp-c"><div class="rp-t">${uiText('🔁 Tekrar etmesi gereken kelimeler','🔁 Wörter zum Wiederholen')}</div><div class="rp-chs">${s.tw.slice(0,12).map(([w,n])=>`<span class="rp-ch ${art(w)}">${esc(w)}${n>1?' <small>×'+n+'</small>':''}</span>`).join('')}</div><div class="rp-k">${uiText('Mavi der · kırmızı die · yeşil das','Blau der · Rot die · Grün das')}</div></div>`:''}
  <div class="rp-2">
   <div class="rp-c"><div class="rp-t">${uiText('🏆 Başarılar','🏆 Erfolge')}</div>${bd.length?'<div class="rp-chs">'+bd.map(x=>`<span class="rp-ch rp-bd">${x[0]} ${esc(x[1])}</span>`).join('')+'</div>':uiText('<div class="rp-k">Derslere katıldıkça başarı kazanırsın.</div>','<div class="rp-k">Mach im Unterricht mit und sammle Erfolge.</div>')}<div class="rp-k">${uiText('🏅 Rozetler:','🏅 Abzeichen:')} ${Math.floor((+s.g||0)/3)}${uiText(' quiz rozeti',' Quiz-Abzeichen')}${typeof lsBooks==='function'?' · '+lsBooks(HW.done).length+uiText(' kitap',' Bücher'):''}</div></div>
   <div class="rp-c"><div class="rp-t">${uiText('👏 Övgüler','👏 Lob')}</div>${pos.length?'<div class="rp-chs">'+pos.map(([k,n])=>`<span class="rp-ch rp-pr">${esc(k)}${n>1?' <small>×'+n+'</small>':''}</span>`).join('')+'</div>':uiText('<div class="rp-k">Öğretmenin derste verdiği övgüler burada görünür.</div>','<div class="rp-k">Hier siehst du das Lob deiner Lehrkraft.</div>')}</div>
  </div>
  </div>`;
}
function hwRepListHTML(a){
  const dd=t=>{const d=new Date(+t||0);return pad2(d.getDate())+'.'+pad2(d.getMonth()+1)+'.'+d.getFullYear()};
  return `<div class="srp-l">${a.map(g=>{
    const q=+g.q||0,ok=+g.ok||0,pc=q?Math.round(ok/q*100):0,w=Array.isArray(g.w)?g.w:[];
    return `<details class="srp"><summary><span class="srp-n">${esc(g.n||'Quiz')}</span><span class="srp-d">${dd(g.t)}</span><span class="srp-s${pc>=70?' ok':''}">${ok}/${q} · %${pc}</span></summary>
    ${w.length?`<div class="srp-w"><div class="srp-wt">${uiText('Yanlışların (','Deine Fehler (')}${q-ok})</div>${w.map(x=>`<div class="srp-i"><b>${esc(rpWord(x[0])||rpWord(x[1])||uiText('Soru','Frage'))}</b>${x[1]?`<span>✅ ${esc(rpWord(x[1])||uiText('(resim)','(Bild)'))}</span>`:''}<span class="bad">${x[2]?'❌ '+esc(rpWord(x[2])||uiText('(resim)','(Bild)')):uiText('⏳ boş bıraktın','⏳ Nicht beantwortet')}</span></div>`).join('')}</div>`:`<div class="srp-w"><div class="srp-wt">${uiText('Hepsi doğru 🎉','Alles richtig 🎉')}</div></div>`}</details>`;
  }).join('')}</div>`;
}
// ---- Lesezeit kuralı: kitap ancak soruların ~%90'ı doğru yapılınca "okundu" sayılır (8 soruda 7, 12 soruda 11) ----
// Geçemeyen öğrenci aynı gün yeniden deneyemez (günde 1 deneme); metni tekrar okuyabilir, sorular ertesi gün açılır.
// Yarıda bırakılan deneme kaldığı yerden sürer (baştan başlanamaz).
const LS_PASS=.9;
const lsNeed=t=>Math.max(1,Math.round(LS_PASS*(+t||0)));
const lsPass=r=>!!(r&&typeof r==='object'&&+r.total>0&&(+r.best||0)>=lsNeed(r.total));
const lsLock=r=>!!(r&&typeof r==='object'&&+r.total>0&&!lsPass(r)&&dayIdx(+r.ts||0)===dayIdx());
const lsBooks=done=>linksOf('lesen').filter(l=>lsPass((done||{})[l.id]));
// Lesezeit kitaplığı: kapaklı kartlar, seviyeye göre sekmeler (Tüm Hikayeler · Başlangıç · A1), en sonda "Yakında" kartı.
// Kitap bilgisi LINKS'te (08-kutuphane.js): lv ('start'|'a1'), q (soru sayısı), img (kapak, img/lesen/*.svg).
const LS_LV={start:['⭐','Start'],a1:['⭐⭐','A1']};
const LS_TABS=[['all','Tüm hikâyeler','Alle Geschichten'],['start','Başlangıç','Einstieg'],['a1','A1 seviyesi','Niveau A1']];
const lsLvOf=l=>l.lv||(/A1/.test(l.d||'')?'a1':'start');
function lsCardHTML(l){
  const r=HW.done[l.id],pg=!lsPass(r)&&hwPOpen(HW.prog[l.id])?HW.prog[l.id]:null,ok=lsPass(r),lock=lsLock(r);
  const q=l.q||(r&&r.total)||(String(l.d||'').match(/(\d+)\s*Fragen/)||[])[1]||'',lv=LS_LV[lsLvOf(l)]||LS_LV.start;
  const tag=ok?`<i class="lsb ok">${uiText('✅ Okundu','✅ Gelesen')} ${r.best}/${r.total}</i>`:pg?`<i class="lsb go">${uiText('⏳ Başlandı','⏳ Angefangen')}</i>`:r?`<i class="lsb rt">${uiText('🔁 En iyi','🔁 Bestwert')} ${r.best}/${r.total}</i>`:`<i class="lsb neu">${uiText('✨ Yeni','✨ Neu')}</i>`;
  const btn=ok?uiText('📖 Tekrar oku','📖 Noch einmal lesen'):pg?`${uiText('▶ Devam et · Soru','▶ Weiterlesen · Frage')} ${Math.min(pg.total,(+pg.best||0)+1)}/${pg.total}`:lock?`${uiText('🔒 Sorular yarın açılacak (bugün','🔒 Fragen morgen wieder (heute')} ${r.last}/${r.total})`:r?`${uiText('🔁 Tekrar dene (hedef','🔁 Noch einmal (Ziel')} ${lsNeed(r.total)}/${r.total})`:uiText('📖 Oku','📖 Lesen');
  return `<button class="lsc${ok?' ok':''}${lock?' lk':''}" data-a="hwgame" data-id="${esc(l.id)}" data-u="${esc(l.url)}" data-n="${esc(l.n)}">
  <span class="lsc-cv">${l.img?`<img src="${esc(l.img)}" alt="" loading="lazy">`:`<b>${l.e||'📖'}</b>`}</span>
  <span class="lsc-bd"><span class="lsc-t">${esc(l.n)}</span><span class="lsc-bs">${tag}<i class="lsb lv">${lv[0]} ${lv[1]==='Start'?uiText('Başlangıç','Einstieg'):lv[1]}</i>${q?`<i class="lsb fq">📘 ${q} ${uiText('soru','Fragen')}</i>`:''}</span>
  <span class="lsc-go">${esc(btn)}<em>›</em></span></span></button>`;
}
function lsListHTML(){
  const all=linksOf('lesen');
  if(!all.length)return `<div class="fo-empty"><div class="fo-ei">📖</div><div class="fo-et">${uiText('Metinler yakında burada','Bald gibt es Texte')}</div><div class="fo-es">${uiText('Öğretmenin okuma metni ekleyince burada görünecek.','Neue Lesetexte deiner Lehrkraft erscheinen hier.')}</div></div>`;
  const f=LS_TABS.some(t=>t[0]===STU.lsf)?STU.lsf:'all',ls=f==='all'?all:all.filter(l=>lsLvOf(l)===f);
  return `<div class="lst">${LS_TABS.map(t=>`<button class="${f===t[0]?'on':''}" data-a="lsf" data-f="${t[0]}">${uiText(t[1],t[2])}</button>`).join('')}</div>
  <div class="lsg">${ls.map(lsCardHTML).join('')}<div class="lsc soon"><span class="lsc-sb">📚<i>🔒</i></span><b>${uiText('Yakında Yeni Hikayeler!','Bald neue Geschichten!')}</b><small>${uiText('Çok yakında yeni metinler eklenecek','Neue Texte folgen in Kürze.')}</small></div></div>
  <div class="ls-rule">📏 ${uiText('Bir metin, soruların yaklaşık %90\'ını doğru yapınca <b>okundu</b> sayılır. Geçemezsen sorular ertesi gün tekrar açılır.','Ein Text gilt als gelesen, wenn du etwa 90 % der Fragen richtig beantwortest. Sonst kannst du es morgen erneut versuchen.')}</div>`;
}
// Öğrenci sayfası sekmeli: ilk açılışta ödevler; menü hep aynı yerde (telefonda altta, geniş ekranda solda).
const STU={tab:(()=>{try{return sessionStorage.getItem('stu.tab')||'home'}catch(e){return 'home'}})()};
const STU_T=[['home','🏠','Start'],['hw','📚','Aufgaben'],['ls','📖','Lesezeit'],['rep','📊','Ergebnisse'],['me','🏅','Ich']];
function stuTab(t){if(t!=='learn'&&!STU_T.some(x=>x[0]===t))t='home';STU.tab=t;try{sessionStorage.setItem('stu.tab',t)}catch(e){}render();const a=$('#app');if(a)a.scrollTop=0}
const stuOpenN=()=>{try{return hwMine().filter(l=>!HW.done[l.id]).length}catch(e){return 0}};
function stuNavHTML(){
  const n=stuOpenN();
  return `<nav class="stu-nav">${STU_T.map(t=>`<button class="${STU.tab===t[0]?'on':''}" data-a="stab" data-t="${t[0]}"><i>${t[1]}</i><span>${uiText(({home:'Ana sayfa',hw:'Ödevler',ls:'Okuma',rep:'Sonuçlar',me:'Profil'})[t[0]],t[2])}</span>${t[0]==='hw'&&n?`<b>${n}</b>`:''}</button>`).join('')}</nav>`;
}
// üstte küçük şerit: karakter + rozet/yıldız/seri sayıları (motivasyon) · ayrıntı "Mehr" ile
function stuMiniHTML(){
  let A=null;try{const games=HW.rep||[],s=HW.rs&&typeof HW.rs==='object'&&HW.rs.g!=null?HW.rs:hwRepSum(games);A=abzCalc({q:s.g,books:lsBooks(HW.done),games,s});HW.unl=A.unl}catch(e){}
  const av=avFix(HW.av||P.av,(A&&A.unl)||new Set()),sv=SER.loaded?serNow().cur:0;
  return `<button class="stu-mini" data-a="stab" data-t="me"><span class="stu-mav">${avSVG(av)}</span><span class="stu-mt"><b>${uiText('Merhaba ','Hallo ')}${esc(HW.name)}! 👋</b><span class="stu-mc"><i>🏅 ${A?A.n:0}</i><i>🌟 ${A?A.st3:0}</i>${sv?`<i>${serMini(sv)} ${sv}</i>`:''}</span></span><span class="stu-mm">${uiText("Daha fazla","Mehr")} ›</span></button>`;
}
function stuLsTeaser(){
  let L=[];try{L=linksOf('lesen')}catch(e){}
  const read=(()=>{try{return lsBooks(HW.done).length}catch(e){return 0}})();
  return `<button class="stu-tz" data-a="stab" data-t="ls"><span>📖</span><b>${uiText("Okuma","Lesezeit")}</b><small>${read}/${L.length} ${uiText("okundu · Devam et","gelesen · Weiterlesen")} ›</small></button>`;
}
function stuTabHTML(){
  switch(STU.tab){
    case'hw':return `<div class="stu-h">${uiText('📚 Ödevler','📚 Aufgaben')}</div>${hwListHTML()}`;
    case'ls':return `<div class="stu-h">${uiText('📖 Okuma','📖 Lesezeit')}</div>${lsListHTML()}`;
    case'rep':return `<div class="stu-top">${serHTML()}${mwHTML()}</div><div class="stu-h">${uiText('📊 Quiz sonuçların','📊 Deine Quiz-Ergebnisse')}</div>${hwRepHTML()}`;
    case'me':return `${hwHelloHTML()}${abzHTML()}${serThHTML()}${starHTML()}`;
  }
  return `${stuMiniHTML()}<div class="stu-h">${uiText('📚 Ödevler','📚 Aufgaben')}</div>${hwListHTML()}${stuLsTeaser()}`;
}
const hwBodyHTML=()=>!HW.tok?hwLoginHTML():AVH.on?`<div class="stu-h">${uiText('🎨 Avatarım','🎨 Mein Avatar')}</div>${avEditHTML()}`:`<div class="stu-body">${stuTabHTML()}</div>${stuNavHTML()}`;
// ===== Abzeichen (rozetler), başarımlar ve karakter ödülleri =====
// Rozetler kayıtlardan hesaplanır, ayrıca saklanmaz: derste katılınan canlı quiz sayısı (öğretmenin yayınladığı rapor: who.s.g)
// ve okunan kitaplar (Lesezeit, %90 kuralı). Her 3 quiz → 1 rozet (Bronze, Silber, Gold, Platin, Diamant, Legende…),
// her kitap → küçük rozet, her 5 kitap → büyük "Leseratte" rozeti. Büyük rozetler karakter için yeni eşya açar (AV_REW).
// Karakter cihaza değil öğrenciye bağlıdır: hw/res/avatar/<sınıf>/<no>/<token> (wrong = karakter kodu; mevcut kurallara uyar).
const uiRewardTR={'Erstes Buch':'İlk kitap',Bronze:'Bronz',Silber:'Gümüş',Gold:'Altın',Platin:'Platin',Diamant:'Elmas',Legende:'Efsane',Sternenhimmel:'Yıldızlı gökyüzü',Heldenmaske:'Kahraman maskesi',Doktorhut:'Mezuniyet kepi',Wikingerhelm:'Viking miğferi',Zauberhut:'Sihirbaz şapkası',Astronautenhelm:'Astronot kaskı',Regenbogen:'Gökkuşağı',Galaxie:'Galaksi',Lorbeerkranz:'Defne tacı',Sternschnuppe:'Kayan yıldız',Sternenreif:'Yıldızlı taç',Sternenregen:'Yıldız yağmuru',Goldmedaille:'Altın madalya','Superstar-Brille':'Yıldız gözlüğü'};
function uiReward(v){return uiText(uiRewardTR[v]||v.replace('Bücher','kitap').replace('Buch','kitap').replace('⭐⭐⭐-Stunden','üç yıldızlı ders'),v)}
const ABZ_T=[{n:'Bronze',c:'#d08a4a'},{n:'Silber',c:'#cbd5e1'},{n:'Gold',c:'#fbbf24'},{n:'Platin',c:'#67e8f9'},{n:'Diamant',c:'#c084fc'},{n:'Legende',c:'#f472b6'}];
const abzT=i=>ABZ_T[Math.min(Math.max(0,i),ABZ_T.length-1)];
const AV_REW={
  'bg:10':{e:'✨',n:'Sternenhimmel',why:'1. Buch'},
  'ac:12':{e:'🦸',n:'Heldenmaske',why:'3 Quiz'},
  'ac:10':{e:'🎓',n:'Doktorhut',why:'5 Bücher'},
  'bg:11':{e:'🌟',n:'Gold',why:'6 Quiz'},
  'ac:13':{e:'⚔️',n:'Wikingerhelm',why:'9 Quiz'},
  'ac:11':{e:'🧙',n:'Zauberhut',why:'10 Bücher'},
  'ac:15':{e:'🚀',n:'Astronautenhelm',why:'12 Quiz'},
  'bg:12':{e:'🌈',n:'Regenbogen',why:'15 Bücher'},
  'bg:13':{e:'🌌',n:'Galaxie',why:'15 Quiz'},
  'ac:14':{e:'🌿',n:'Lorbeerkranz',why:'20 Bücher'},
  'bg:14':{e:'🌠',n:'Sternschnuppe',why:'3 ⭐⭐⭐-Stunden'},
  'ac:16':{e:'✨',n:'Sternenreif',why:'6 ⭐⭐⭐-Stunden'},
  'bg:15':{e:'💫',n:'Sternenregen',why:'10 ⭐⭐⭐-Stunden'},
  'ac:17':{e:'🏅',n:'Goldmedaille',why:'15 ⭐⭐⭐-Stunden'},
  'ac:18':{e:'🤩',n:'Superstar-Brille',why:'20 ⭐⭐⭐-Stunden'}
};
// Ders yıldızları: her ders 3 yıldızla başlar, olumsuz not / time out bir yıldızı söndürür, olumlu not geri yakar (en fazla 3).
// 3 yıldızlı dersler (⭐⭐⭐-Stunden) sayılır ve karakter için ödül açar. Öğrenme rozetlerine dokunmaz; kazanılan bir şey geri alınmaz.
const STAR_R=[[3,'bg:14'],[6,'ac:16'],[10,'bg:15'],[15,'ac:17'],[20,'ac:18']];
const STAR_FROM=Date.UTC(2026,11,18);   // bu tarihten önceki derslere yıldız verilmez
const starsH=n=>`<span class="stz">${[0,1,2].map(i=>`<i class="${i<n?'':'off'}">⭐</i>`).join('')}</span>`;
const ABZ_QR=['ac:12','bg:11','ac:13','ac:15','bg:13'];   // 3, 6, 9, 12, 15 quiz
const ABZ_BR=['ac:10','ac:11','bg:12','ac:14'];           // 5, 10, 15, 20 kitap
const ABZ_B1='bg:10';                                      // ilk kitap
// x = {q: quiz sayısı, books: okunan kitaplar (LINKS kayıtları), games, s, hw (başarımlar için, isteğe bağlı)}
function abzCalc(x){
  const q=Math.max(0,Math.floor(+x.q||0)),bk=x.books||[],nb=bk.length,L=[],unl=new Set();
  for(let i=0;(i+1)*3<=q;i++){const t=abzT(i),r=ABZ_QR[i];L.push({g:'q',e:'⭐',n:((i+1)*3)+' Quiz',t:t.n,c:t.c,r});if(r)unl.add(r)}
  for(let i=0;(i+1)*5<=nb;i++){const t=abzT(i),r=ABZ_BR[i];L.push({g:'l',e:'📚',n:((i+1)*5)+uiText(' kitap',' Bücher'),t:uiText('Kitap kurdu ','Leseratte ')+uiReward(t.n),c:t.c,r});if(r)unl.add(r)}
  bk.forEach(l=>L.push({g:'b',e:l.e||'📗',n:l.n,t:uiText('Kitap okundu','Buch gelesen'),c:'#4ade80',sm:1}));
  if(nb>=1)unl.add(ABZ_B1);
  const st3=Math.max(0,Math.floor(+((x.s&&x.s.st3)||0)));STAR_R.forEach(([n,r])=>{if(st3>=n)unl.add(r)});
  const iq=Math.floor(q/3),ib=Math.floor(nb/5);
  const next=[{e:'⭐',u:'Quiz',have:q,need:(iq+1)*3,base:iq*3,t:abzT(iq),r:ABZ_QR[iq]||''},
    nb<1?{e:'📗',u:'Buch',have:0,need:1,base:0,t:{n:'Erstes Buch',c:'#4ade80'},r:ABZ_B1}:{e:'📚',u:'Bücher',have:nb,need:(ib+1)*5,base:ib*5,t:{n:uiText('Kitap kurdu ','Leseratte ')+uiReward(abzT(ib).n),c:abzT(ib).c},r:ABZ_BR[ib]||''}];
  const ach=x.games?rpBadges(x.games,x.s||hwRepSum(x.games),x.hw||{total:0,done:0}):[];
  return{L,unl,next,ach,q,nb,st3,n:L.length+ach.length};
}
const abzMd=b=>`<span class="abz-md${b.sm?' sm':''}" style="--c:${b.c}" title="${esc(uiReward(b.t)+' · '+b.n)}"><i>${b.e}</i><b>${esc(b.n)}</b><small>${esc(uiReward(b.t))}</small></span>`;
function abzNextHTML(A){
  return A.next.map(x=>{
    const f=Math.max(0,Math.min(1,(x.have-x.base)/Math.max(1,x.need-x.base))),rw=AV_REW[x.r];
    return `<div class="abz-nx"><div class="abz-nl"><span>${x.e} ${uiText('Kalan','Noch')} <b>${x.need-x.have}</b> ${uiText(x.u!=='Quiz'?'kitap':'quiz',x.need-x.have===1&&x.u==='Bücher'?'Buch':x.u)} → <b style="color:${x.t.c}">${esc(uiReward(x.t.n))}</b></span>${rw?`<em>🎁 ${rw.e} ${esc(uiReward(rw.n))}</em>`:''}</div><span class="abz-bar"><i style="width:${Math.round(f*100)}%;background:${x.t.c}"></i></span></div>`;
  }).join('');
}
// öğrencinin ana sayfasındaki kart: karakter + rozet rafı + sıradaki hedefler
function abzHTML(){
  const games=HW.rep||[],s=HW.rs&&typeof HW.rs==='object'&&HW.rs.g!=null?HW.rs:hwRepSum(games);
  const mine=hwMine(),hw={total:mine.length,done:mine.filter(l=>HW.done[l.id]).length};
  const A=abzCalc({q:s.g,books:lsBooks(HW.done),games,s,hw});HW.unl=A.unl;
  const av=avFix(HW.av||P.av,A.unl),big=A.L.filter(b=>!b.sm),sm=A.L.filter(b=>b.sm);
  return `<div class="sx abz"><div class="abz-l"><div class="avbig">${avSVG(av)}</div><button class="btn y abz-ed" data-a="savopen">🎨 Avatar</button></div>
  <div class="abz-r"><div class="sx-h">${uiText('🏅 Rozetlerim','🏅 Meine Abzeichen')} <span class="abz-n">${A.n}</span></div>
  ${A.n?`<div class="abz-sh">${big.map(abzMd).join('')}${sm.map(abzMd).join('')}${A.ach.map(a=>`<span class="abz-md sm ach" style="--c:#a78bfa" title="${esc(a[1])}"><i>${a[0]}</i><b>${esc(a[1])}</b></span>`).join('')}</div>`:`<div class="mw-e"><b>${uiText('Henüz rozetin yok.','Noch keine Abzeichen.')}</b> ${uiText('Quizlere katıl, okuma bölümündeki metinleri oku ve rozet kazan!','Mach bei Quizzen mit und lies Texte, um Abzeichen zu sammeln!')} 🏅</div>`}
  <div class="abz-nxs">${abzNextHTML(A)}</div>
  <div class="abz-k">${uiText('Her 3 quiz = 1 rozet · her okunan kitap = küçük rozet · her 5 kitap = büyük rozet · büyük rozetler karakterine 🎁 yeni eşya açar.','Für je 3 Quizrunden erhältst du ein Abzeichen. Jedes Buch bringt ein kleines, je 5 Bücher ein großes Abzeichen und neue Gegenstände für deinen Avatar.')}</div></div></div>`;
}
// ders yıldızları kartı (öğrenme rozetlerinden ayrı)
function starHTML(){
  const games=(HW.rep||[]).filter(g=>g&&g.st!=null).sort((a,b)=>(b.t||0)-(a.t||0));
  const s=HW.rs&&typeof HW.rs==='object'?HW.rs:{},st3=Math.max(+s.st3||0,games.filter(g=>g.st===3).length);
  let ser=0;for(const g of games){if(g.st===3)ser++;else break}
  const nx=STAR_R.find(x=>x[0]>st3),base=(STAR_R.filter(x=>x[0]<=st3).pop()||[0])[0],rw=nx&&AV_REW[nx[1]];
  const dt=t=>{try{return new Date(t).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})}catch(e){return ''}};
  return `<div class="sx sst"><div class="sx-h">${uiText('🌟 Ders yıldızlarım','🌟 Meine Sterne')}</div>
  <div class="sst-k"><div><b>${st3}</b><small>${uiText('Üç yıldızlı dersler','Drei-Sterne-Stunden')}</small></div><div><b>🔥 ${ser}</b><small${uiText('>Seri</small>','>Serie</small>')}</div></div>
  ${games.length?`<div class="sst-l">${games.slice(0,10).map(g=>`<span title="${esc(g.n||'')}">${starsH(g.st)}<small>${dt(g.t)}</small></span>`).join('')}</div>`:`<div class="mw-e">${uiText('Her ders 3 yıldızla başlar. ✨','Du startest jede Stunde mit 3 Sternen. ✨')}</div>`}
  ${nx?`<div class="abz-nx"><div class="abz-nl"><span>🌟 ${uiText('Kalan','Noch')} <b>${nx[0]-st3}</b> ${uiText('üç yıldızlı ders','Drei-Sterne-Stunden')}</span>${rw?`<em>🎁 ${rw.e} ${esc(uiReward(rw.n))}</em>`:''}</div><span class="abz-bar"><i style="width:${Math.round((st3-base)/Math.max(1,nx[0]-base)*100)}%;background:#fde047"></i></span></div>`:''}
  <div class="abz-k">${uiText('Her ders 3 yıldızla başlar. ⚠️ not alırsan bir yıldız söner, 👍 alırsan geri yanar. Her ⭐⭐⭐ ders sayılır ve karakterine 🎁 yeni eşyalar açar.','Du startest mit 3 Sternen. Bei ⚠️ verlierst du einen Stern, bei 👍 bekommst du ihn zurück. Stunden mit ⭐⭐⭐ schalten neue Gegenstände frei.')}</div></div>`;
}
// kayıtlı karakteri yükle (giriş yapınca)
async function abzAvLoad(){
  const tok=HW.tok;if(!tok)return;
  try{const r=await FBX.get(hwPath('avatar'));const a=avParse(r&&typeof r==='object'?r.wrong:null);if(a&&HW.tok===tok)HW.av=a}catch(e){}
}
const abzAvRec=(a,old)=>{const now=Date.now();return{n:1,best:0,last:0,total:1,ts:now,first:(old&&+old.first)||now,wrong:avCode(a)}};
async function abzAvSave(a){
  if(!HW.tok)return false;
  const r=await FBX.put(hwPath('avatar'),abzAvRec(a));
  if(!r.ok)throw new Error('http '+r.status);
  HW.av=a.slice();return true;
}
// kutlama penceresi (yeni rozet / yeni eşya)
function abzCel(em,title,sub,rews){
  const go=()=>{
    if(document.getElementById('serc')){setTimeout(go,700);return}   // önce alev kutlaması kapansın
    let o=document.getElementById('abzc');if(o)o.remove();
    o=document.createElement('div');o.id='abzc';o.className='serc abzc';
    const rw=(rews||[]).map(k=>AV_REW[k]).filter(Boolean);
    o.innerHTML=`<div class="serc-b"><div class="abzc-m">${em}</div><div class="serc-t">${title}</div><div class="serc-s">${sub}</div>${rw.length?`<div class="abzc-r">${uiText('🎁 Avatarın için yeni eşya:','🎁 Neu für deinen Avatar:')} ${rw.map(w=>`<b>${w.e} ${esc(uiReward(w.n))}</b>`).join(' ')}</div>`:''}<button class="mwo-nx" data-a="abzcx">${uiText('Devam et ▶','Weiter ▶')}</button></div>`;
    o.addEventListener('click',e=>{if(e.target===o)o.remove()});
    document.body.appendChild(o);confetti(30);try{beep(SND.win)}catch(e){}
    if(hwVisible())render();
  };
  go();
}
function abzBookCel(id,nb){
  const l=LINKS.find(x=>x.id===id)||{},r=[];
  if(nb===1)r.push(ABZ_B1);
  if(nb%5===0){const i=nb/5-1,T=abzT(i);if(ABZ_BR[i])r.push(ABZ_BR[i]);abzCel('📚',`${uiText('Kitap kurdu','Leseratte')} ${uiReward(T.n)}!`,`${nb} ${uiText('kitap okudun! Yeni büyük rozet','Bücher gelesen! Neues großes Abzeichen')} 🏅<br><small>${esc(l.n||'')}</small>`,r);return}
  abzCel(l.e||'📗',uiText('Kitap okudun! 🏅','Buch gelesen! 🏅'),`<b>${esc(l.n||'')}</b> ${uiText('· yeni rozet','· neues Abzeichen')}`+(nb===1?uiText('<br><small>İlk kitabın! Tebrikler 🎉</small>','<br><small>Dein erstes Buch! Glückwunsch 🎉</small>'):''),r);
}
// ---- canlı quizde telefon: şifreyle giren öğrencinin rozetleri ve kayıtlı karakteri ----
async function pAbzLoad(){
  try{
    if(P.grp&&P.grp.length)return;
    const cls=P.cls,no=hwNo(P.sno),pw=P.no;if(!cls||!no||!pw)return;
    const key=cls+'|'+no+'|'+pw;if(P.abz&&P.abz.key===key)return;
    const tok=await hwToken(cls,no,pw),base=id=>'hw/res/'+id+'/'+cls+'/'+no+'/'+tok;
    const who=await FBX.get('hw/who/'+cls+'/'+no+'/'+tok);
    if(!who||typeof who!=='object')return;
    const s=hwJ(who,'s')||{},games=hwRepParse(who);
    const recs=await Promise.all(linksOf('lesen').map(l=>FBX.get(base(l.id)).then(r=>[l,r],()=>[l,null])));
    let avr=null;try{avr=await FBX.get(base('avatar'))}catch(e){}
    const books=recs.filter(x=>lsPass(x[1])).map(x=>x[0]);
    P.abz={key,tok,cls,no,q:+s.g||0,books,games,s,path:base('avatar'),new:null};
    const A=abzCalc(P.abz);P.unl=A.unl;P.abz.n=A.n;
    const sv=avParse(avr&&typeof avr==='object'?avr.wrong:null);
    const a=avFix(sv||P.av,P.unl);
    if(avCode(a)!==avCode(P.av)){P.av=a;try{localStorage.setItem('dr6q.av',avCode(a))}catch(e){}sendSafe(P.conn,{t:'av',a:avCode(a)})}
    if(P.scr==='lobby'||P.scr==='end')render();
  }catch(e){}
}
function pAbzSaveAv(){
  if(!P.abz||!P.abz.path)return;
  FBX.put(P.abz.path,abzAvRec(P.av)).catch(()=>{});
}
// oyun bitince: bu oyunda cevap verdiyse quiz sayısı bir artar; 3'ün katıysa yeni rozet (ve varsa yeni eşya)
function pAbzGame(){
  if(!P.abz||!P.ansGame)return;
  P.ansGame=false;P.abz.q++;
  if((P.st==null?3:P.st)===3){const s0=P.abz.s||(P.abz.s={}),n=(+s0.st3||0)+1;s0.st3=n;const hit=STAR_R.find(x=>x[0]===n);if(hit){P.abz.snew=hit[1]}else P.abz.snew=null}
  const A=abzCalc(P.abz);P.unl=A.unl;P.abz.n=A.n;
  if(P.abz.q%3===0){const i=P.abz.q/3-1,T=abzT(i);P.abz.new={t:`⭐ ${P.abz.q} Quiz · ${T.n}`,c:T.c,r:ABZ_QR[i]||''};try{confetti(24,1)}catch(e){}}
  else P.abz.new=null;
}
function pAbzHTML(){
  const z=P.abz;if(!z)return '';
  const n=z.new,rw=n&&AV_REW[n.r];
  const sn=z.snew&&AV_REW[z.snew];
  return `${sn?`<div class="pabz-n" style="--c:#fde047"><b>🌟 ${STAR_R.find(x=>x[1]===z.snew)[0]} ⭐⭐⭐-Stunden!</b><small>🎁 Neu: ${sn.e} ${esc(sn.n)} · 🎨 Karakterinde dene!</small></div>`:''}${n?`<div class="pabz-n" style="--c:${n.c}"><b>🏅 Neues Abzeichen!</b><span>${esc(n.t)}</span>${rw?`<small>🎁 Neu: ${rw.e} ${esc(uiReward(rw.n))} · 🎨 Karakterinde dene!</small>`:''}</div>`:''}<div class="pabz"><span>🏅 ${z.n||0} Abzeichen</span><span>⭐ Noch ${3-(z.q%3)} Quiz bis zum nächsten</span></div>`;
}
// öğretmen cihazında "Ev ödevi" klasörü: sınıf seç → o sınıfa verilen ödevler ve kimin yaptığı.
// "Öğrenci gibi dene" ile öğrencinin gördüğü ekran (giriş + ödevler) açılır.
const HWT={cls:'',stu:false,busy:false,init:false,err:'',res:{},prg:{},at:0};
const hwtTeacher=()=>!AUTH.secure||AUTH.teacher;
const hwtDue=a=>hwDueT(a&&a.due);
const hwtOpenOf=a=>{const d=hwtDue(a);return !d||Date.now()<=d};
function hwtList(c){  // bu sınıfa verilmiş ödevler: süresi devam edenler önce (son güne göre), sonra bitenler (yeniden eskiye)
  const ls=hwLinks().map(l=>({l,a:hwAsgOf(l.id,c)})).filter(x=>x.a);
  const on=ls.filter(x=>hwtOpenOf(x.a)).sort((x,y)=>hwtDue(x.a)-hwtDue(y.a)),off=ls.filter(x=>!hwtOpenOf(x.a)).sort((x,y)=>hwtDue(y.a)-hwtDue(x.a));
  return on.concat(off);
}
async function hwtLoad(force){
  if(HWT.busy)return;HWT.busy=true;HWT.err='';
  try{
    const jobs=[hwAsgLoad()];
    if(force||!CLASSES.some(c=>(H.roster[c]||[]).length))jobs.push(loadRoster());
    await Promise.all(jobs);
    if(HWT.cls)await hwtLoadCls(HWT.cls);
    HWT.init=true;HWT.at=Date.now();
  }catch(e){HWT.err='Veriler alınamadı ('+(e&&e.message||e)+'). İnterneti kontrol et.'}
  HWT.busy=false;if(MODE==='home'&&LIB.open==='odev')render();
}
async function hwtLoadCls(c){
  const o={},pg={};
  await Promise.all(hwtList(c).map(async x=>{
    try{const r=await FBX.get('hw/res/'+x.l.id+'/'+c);o[x.l.id]=r&&typeof r==='object'?r:{}}catch(e){o[x.l.id]=null}
    try{const r=await FBX.get('hw/res/'+hwPid(x.l.id)+'/'+c);pg[x.l.id]=r&&typeof r==='object'?r:{}}catch(e){pg[x.l.id]={}}   // yarıda kalanlar
  }));
  HWT.res[c]=o;HWT.prg[c]=pg;
}
function hwtRows(c,id,a){  // sınıf listesindeki her öğrenci + listede olmayıp ödevi yapan numaralar
  const res=(HWT.res[c]||{})[id]||{},prg=(HWT.prg[c]||{})[id]||{},due=hwtDue(a);
  const newest=m=>m&&typeof m==='object'?Object.values(m).filter(v=>v&&typeof v==='object'&&v.total).sort((p,q)=>(q.ts||0)-(p.ts||0))[0]:null;
  const list=(H.roster[c]||[]).filter(x=>!isTestName(x.n)).map(x=>({no:hwNo(x.no),n:x.n}));
  const seen=new Set(list.map(x=>x.no));
  Object.keys(res).forEach(no=>{if(!seen.has(no)){seen.add(no);list.push({no,n:''})}});
  return list.map(x=>{
    const rec=newest(res[x.no])||null,p0=rec?null:newest(prg[x.no]);
    return Object.assign(x,{rec,pg:p0&&p0.best>0?p0:null,late:!!(rec&&due&&rec.first>due)});
  }).sort((p,q)=>(+p.no||0)-(+q.no||0));
}
function hwtLeft(a){
  const d=hwtDue(a);if(!d)return '';
  const t=new Date();t.setHours(0,0,0,0);
  const n=Math.round((new Date(a.due+'T00:00:00').getTime()-t.getTime())/864e5);
  return d<Date.now()?'Süresi doldu':n<=0?'Bugün son gün':n===1?'Yarın son gün':n+' gün kaldı';
}
function hwtCardHTML(c,x){
  const {l,a}=x,open=hwtOpenOf(a),loaded=HWT.res[c]&&(l.id in HWT.res[c]);
  const head=`<div class="hwt-ch"><span class="hwt-e">${l.e||'📝'}</span><div class="hwt-ct"><b>${esc(l.n)}</b><span>${esc(l.d||'')}</span></div>
    <span class="hwt-due${open?'':' off'}">📅 ${esc(hwDmy(a.due))}<small>${esc(hwtLeft(a))}</small></span></div>`;
  if(!loaded)return `<div class="hwt-card">${head}<div class="hwt-k">${HWT.busy?'Yükleniyor…':'Sonuçlar alınamadı.'}</div></div>`;
  if(HWT.res[c][l.id]===null)return `<div class="hwt-card">${head}<div class="hwt-k">Sonuçlar alınamadı. 🔄 Yenile'ye bas.</div></div>`;
  const rows=hwtRows(c,l.id,a),done=rows.filter(r=>r.rec),miss=rows.filter(r=>!r.rec),N=rows.length,pc=N?Math.round(done.length/N*100):0;
  const who=r=>`<span class="hwt-no">${esc(r.no||'?')}</span><span class="hwt-nm">${esc(r.n||'(listede yok)')}</span>`;
  const dl=done.map(r=>{const p=r.rec.total?Math.round(r.rec.best/r.rec.total*100):0;
    return `<li>${who(r)}<span class="hwt-sc" style="color:${rpCol(p)}">${r.rec.best}/${r.rec.total}</span>${r.late?'<span class="hwt-late">⏰ Geç</span>':''}${r.rec.n>1?`<span class="hwt-try">${r.rec.n}×</span>`:''}</li>`}).join('');
  const half=miss.filter(r=>r.pg).length;
  const ml=miss.map(r=>`<li>${who(r)}${r.pg?`<span class="hwt-pg" title="Başladı ama bitirmedi">⏳ ${r.pg.best}/${r.pg.total}</span>`:''}</li>`).join('');
  return `<details class="hwt-card"${open?' open':''}><summary>${head}
    <div class="hwt-pr"><span class="hwt-bar"><i style="width:${pc}%"></i></span><b>${done.length} / ${N}</b> yaptı${done.some(r=>r.late)?` · ${done.filter(r=>r.late).length} geç`:''}${half?` · ${half} yarıda`:''}</div></summary>
    <div class="hwt-2">
      <div class="hwt-col ok"><div class="hwt-h">✅ Yaptı (${done.length})</div>${dl?`<ul>${dl}</ul>`:'<div class="hwt-k">Henüz kimse yapmadı.</div>'}</div>
      <div class="hwt-col no"><div class="hwt-h">❌ Yapmadı (${miss.length})</div>${ml?`<ul>${ml}</ul>`:'<div class="hwt-k">Herkes yaptı 🎉</div>'}</div>
    </div></details>`;
}
function hwtHTML(){
  if(!HWT.init&&!HWT.busy)setTimeout(()=>hwtLoad(false),0);
  const top=`<div class="hwt-bar0"><button class="btn ghost" data-a="hwtrf"${HWT.busy?' disabled':''}>${HWT.busy?'⏳ Yükleniyor…':'🔄 Yenile'}</button><button class="btn ghost" data-a="hwtstu">👀 Öğrenci gibi dene</button></div>`;
  const err=HWT.err?`<div class="tp-m">${esc(HWT.err)}</div>`:'';
  if(!HWT.cls){
    const withList=CLASSES.filter(c=>(H.roster[c]||[]).length),cls=withList.length?withList:CLASSES;
    const chip=c=>{const ls=HWT.init?hwtList(c):[],on=ls.filter(x=>hwtOpenOf(x.a)).length;
      return `<button class="hwt-cls${on?' on':''}" data-a="hwtcls" data-c="${c}"><b>${c}</b><span>${!HWT.init?'…':ls.length?(on?on+' güncel ödev':'güncel ödev yok')+(ls.length>on?' · '+(ls.length-on)+' eski':''):'ödev yok'}</span></button>`};
    return `${top}${err}<div class="hwt-l">Sınıfı seç</div>${['5','6','7'].map(n=>{const g=cls.filter(c=>c[0]===n);return g.length?`<div class="hwt-row">${g.map(chip).join('')}</div>`:''}).join('')}
      <div class="hwt-k">Ödev vermek için bir konuyu aç, açılış ekranındaki <b>📚 Ev ödevi</b> düğmesine bas.</div>`;
  }
  const c=HWT.cls,ls=HWT.init?hwtList(c):[];
  const body=!HWT.init?'<div class="hwt-k">Yükleniyor…</div>':ls.length?ls.map(x=>hwtCardHTML(c,x)).join(''):
    `<div class="fo-empty"><div class="fo-ei">📭</div><div class="fo-et">${esc(c)} sınıfına henüz ödev verilmedi</div><div class="fo-es">Bir konuyu açıp 📚 Ev ödevi düğmesinden verebilirsin.</div></div>`;
  return `${top}${err}<div class="hwt-l"><button class="btn ghost" data-a="hwtback">← Sınıflar</button> <b class="hwt-cn">${esc(c)}</b> · Ev ödevleri${HWT.at?` <small>(güncellendi ${esc(hwFmt(HWT.at).slice(11))})</small>`:''}</div>${(H.roster[c]||[]).length?'':'<div class="hwt-k">Bu sınıfın öğrenci listesi yok: yalnızca ödevi yapanların numaraları görünür.</div>'}<div class="hwt-list">${body}</div>`;
}
function hwHTML(){
  const f=folderOf('odev'),t=hwtTeacher()&&!HWT.stu;
  return `<div class="fo-page stu stu-pv"><div class="fo-head"><button class="btn ghost" data-a="${HWT.stu?'hwtstu':'lback'}">← ${HWT.stu?'Öğretmen görünümü':'Geri'}</button><div class="fo-title">${fIcon(f)} ${esc(f.n)}${HWT.stu?' · öğrenci görünümü':''}</div><span class="fo-sp"></span></div>${t?hwtHTML():hwBodyHTML()}</div>`;
}
// öğrencinin ana sayfası: giriş → ev ödevi + kendi raporu (quiz klasörleri yok)
// Öğrenci panosu yalnızca doğrulanmış öğrenci görünümünde kullanılır.
let lernClassic=false;
try{lernClassic=localStorage.getItem('hq.lern.classic')==='1'}catch(e){}
const lernCards=[
 ['learn','📚','Öğren','Lernen','Yeni kelimeler öğren ve tekrar et.','Neue Wörter lernen und wiederholen.','Öğrenmeye Başla','Jetzt lernen'],
 ['hw','📋','Ödevler','Aufgaben','Verilen ödevleri tamamla.','Erledige deine Aufgaben.','Ödevlere Git','Zu den Aufgaben'],
 ['ls','📖','Okuma','Lesezeit','Metinleri oku ve anlamını keşfet.','Deutsch lesen und Texte verstehen.','Okumaya Başla','Jetzt lesen'],
 ['rep','📊','Sonuçlar','Ergebnisse','İlerlemeni ve başarılarını gör.','Deine Fortschritte und Erfolge sehen.','Sonuçları Gör','Zum Fortschritt']
];

function lernMenu(){
 const menu=[['home','🏠','Ana sayfa','Start'],...lernCards,['me','👤','Profil','Ich']],open=stuOpenN();
 return `<nav class="ln-nav" aria-label="${uiText('Öğrenci menüsü','Schülermenü')}"><div class="ln-brand">${logoImg('lg')}Deutsch mit<br>Herr Hercan</div>${menu.map(([tab,icon,tr,de])=>`<button data-a="stab" data-t="${tab}" ${STU.tab===tab?'aria-current="page"':''}><i aria-hidden="true"><span class="ln-wide">${icon}</span><span class="ln-small">${dshIc(({home:'house',learn:'layers',hw:'file',ls:'cap',rep:'chart',me:'person'})[tab])}</span></i>${uiText(tr,de)}${tab==='hw'&&open?`<b>${open}</b>`:''}</button>`).join('')}</nav>`;
}
function lernWords(){
 const words=ITEMS.filter(i=>i.de&&i.tr&&Array.isArray(i.ex)&&i.ex.length>1);
 const list=Array.from({length:Math.min(5,words.length)},(_,i)=>words[(dayIdx()*5+i)%words.length]);
 return `<section class="ln-words"><h2>📚 ${uiText('Günün kelimeleri','Wörter des Tages')}</h2><p>${uiText('Önce anlamını tahmin et. Sonra kelimeye dokun.','Rate zuerst die Bedeutung. Tippe dann auf das Wort.')}</p>${list.map(w=>`<details><summary>${esc(w.em||'')} ${esc(w.de)}</summary><strong>${esc(w.tr)}</strong><div>${esc(w.ex[0])}</div><small>${esc(w.ex[1])}</small></details>`).join('')}</section>${mwHTML()}`;
}
function lernStart(){
 const games=HW.rep||[],s=HW.rs&&HW.rs.g!=null?HW.rs:hwRepSum(games),mine=hwMine();
 const badges=abzCalc({q:s.g,books:lsBooks(HW.done),games,s,hw:{total:mine.length,done:mine.filter(l=>HW.done[l.id]).length}});
 HW.unl=badges.unl;
 const avatar=avFix(HW.av||P.av,badges.unl),ready=SER.loaded&&!SER.err;
 const days=ready?SER.total:0,streak=ready?serNow().cur:'–';
 const stage=days>=60?uiText('Ağaç','Der Baum'):days>=14?uiText('Fidan','Der Setzling'):days>=3?uiText('Filiz','Der Keimling'):uiText('Tohum','Der Samen');
 const today=dayIdx(),done=[...mine,...linksOf('lesen')].filter(l=>{
   const r=HW.done[l.id];return r&&r.ts&&dayIdx(r.ts)===today&&(l.folder!=='lesen'||lsPass(r));
 }).length;
 const goal=Math.min(3,done);
 return `<section class="ln-scene">
   <button class="ln-user" data-a="stab" data-t="me"><span class="ln-av">${avSVG(avatar)}</span>
   <span class="ln-name"><strong>${uiText('Merhaba ','Hallo ')}${esc(HW.name)}! 👋</strong><span>🏆 ${badges.n}　⭐ ${badges.st3}　${serMini(ready?serNow().cur:0)} ${streak}</span></span>
   <b>${uiText('Profilim','Profil')} ›</b></button>
   <span class="ln-speech">${uiText('Bugün ne yapmak istersin?','Was möchtest du heute machen?')}</span></section>
   <section class="ln-cards">${lernCards.map(([tab,icon,tr,de,desc,info,action,cta])=>`<button class="ln-card ln-${tab}" data-a="stab" data-t="${tab}"><i aria-hidden="true"></i><strong>${uiText(tr,de)}</strong><span>${uiText(desc,info)}</span><b>${uiText(action,cta)} ›</b></button>`).join('')}</section>
   <section class="ln-progress">
   <div class="ln-tree" style="--growth:${days>=60?1:days>=14 ? 0.92 : days>=3 ? 0.8 : 0.66}"><strong>🌱 ${uiText('Öğrenme ağacım','Mein Lernbaum')}</strong><span>${uiText('Her gün öğren, bilgini büyüt!','Lerne jeden Tag und lass dein Wissen wachsen!')}</span><div><b>${uiText('Şu anki seviyen','Aktuelle Stufe')}</b><strong>${ready?stage:'…'}</strong><b>📅 ${ready?uiDays(days):'–'}</b><span>${uiText('Çalıştığın her gün ağacın büyür.','Dein Baum wächst mit jedem Lerntag.')}</span></div></div>
   <button class="ln-goal" data-a="stab" data-t="${stuOpenN()?'hw':'ls'}"><i>🎯</i><span><strong>${uiText('Günlük Hedefin','Tagesziel')}</strong>${uiText(goal===3?'Hedefine ulaştın!':'Bugün 3 ödev veya okuma tamamla.',goal===3?'Ziel erreicht!':'Heute 3 Aufgaben oder Texte abschließen.')}<span class="ln-track"><span><i style="width:${goal*100/3}%"></i></span>${goal} / 3</span></span></button>
   <button class="ln-streak" data-a="stab" data-t="rep">${serTree(ready&&serNow().cur?serNow().lv:-1,ready&&serNow().lit,'ln-st')}<span>${uiText('Seri','Serie')}<b>${uiDays(streak)}</b></span></button></section>`;
}
function lernPage(){
 const count=stuOpenN(),stars=(HW.rep||[]).reduce((v,g)=>v+Math.max(0,Math.min(3,Number(g.st)||0)),0);
 return `<div class="lern">${lernMenu()}<div class="ln-wrap">
 <header class="ln-head"><div>${logoImg('lg')}<b>Deutsch mit <span>Herr Hercan</span></b></div>${uiLanguages()}
 <button data-a="stab" data-t="hw" aria-label="${count} ${uiText('açık ödev',count===1?'offene Aufgabe':'offene Aufgaben')}">${dshIc('bell')}${count?`<i>${count}</i>`:''}</button>
 <button data-a="stab" data-t="me" title="${uiText('Kayıtlı derslerdeki yıldızlar','Sterne aus deinen Unterrichtsstunden')}">⭐ ${stars}</button></header>
 ${STU.tab==='home'?lernStart():`<div class="stu-body ln-sub">${STU.tab==='learn'?lernWords():stuTabHTML()}</div>`}
 <button class="ln-switch" data-a="lernStyle">↶ ${uiText('Eski görünüme dön','Zur alten Ansicht')}</button></div></div>`;
}
function stuHTML(){
  document.documentElement.lang=SLG.lang;
  if(HW.tok&&!AVH.on&&!lernClassic)return lernPage();
  if(!HW.tok)return `<div class="fo-page stu slg-page"><header class="slg-top"><div class="slg-brand">${SLGBOOK}<b><span>Deutsch mit</span> <span class="b">Herr Hercan</span></b></div><div class="slg-tr">${instBtn('h')}${uiLanguages()}</div></header><div class="slg-art" role="img" aria-label="Willkommen! – Brandenburger Tor, Berlin"></div>${hwLoginHTML()}${instBtn('b')}</div>`;
  return `<div class="fo-page stu">${uiLanguages()}${lernClassic&&!AVH.on?`<button class="ln-switch" data-a="lernStyle">${uiText('Yeni görünümü aç','Neue Ansicht öffnen')}</button>`:''}<div class="brand">${logoImg('lg')}<div class="t"><b>${APP_NAME}</b></div></div>${hwBodyHTML()}${HW.tok?'':`<button class="stu-t" data-a="tpanel">${uiText('Öğretmen girişi','Lehrer-Login')}</button>`}</div>`;
}
// öğretmen: bir ödevin sonuçları (kimler yaptı / yapmadı)
async function hwFetch(id){
  const o=(await FBX.get('hw/res/'+id))||{};
  let pr={};try{pr=(await FBX.get('hw/res/'+hwPid(id)))||{}}catch(e){}   // yarıda kalanlar
  await hwAsgLoad();
  const l=LINKS.find(x=>x.id===id)||{};
  const rows=[],lines=[];
  CLASSES.forEach(c=>{
    const list=(H.roster[c]||[]).filter(x=>!isTestName(x.n));if(!list.length)return;
    const a=hwAsgOf(id,c);if(!a&&!o[c])return;   // bu sınıfa verilmemiş, yapan da yok
    const due=hwDueT(a&&a.due);
    let done=0;const miss=[];
    list.forEach(x=>{
      const no=hwNo(x.no),m=(o[c]||{})[no];
      const rec=m?Object.values(m).filter(v=>v&&typeof v==='object').sort((a,b)=>(b.ts||0)-(a.ts||0))[0]:null;
      const pm=!rec&&(pr[c]||{})[no],pg=pm&&typeof pm==='object'?Object.values(pm).filter(v=>v&&typeof v==='object'&&v.total&&v.best>0).sort((a,b)=>(b.ts||0)-(a.ts||0))[0]:null;
      let durum=pg?'Yarıda ('+pg.best+'/'+pg.total+')':'Yapmadı';
      if(rec){done++;durum=(due&&rec.first>due)?'Geç yaptı':'Yaptı'}else miss.push(no+' '+x.n+(pg?' (yarıda '+pg.best+'/'+pg.total+')':''));
      rows.push([c,x.no||'',x.n,durum,rec?rec.best:'',rec?rec.last:'',rec?rec.total:'',rec?rec.n:'',rec?hwFmt(rec.first):'',rec?hwFmt(rec.ts):'',a?hwDmy(a.due):'']);
    });
    lines.push(c+(a?' (son gün '+hwDmy(a.due)+')':' (ödev verilmemiş)')+': '+done+'/'+list.length+' yaptı'+(miss.length?'\n   Yapmayanlar: '+miss.join(', '):''));
  });
  return{rows:rows,txt:(l.n||id)+'\n'+(lines.join('\n')||'Bu ödev henüz hiçbir sınıfa verilmedi. Konunun açılış ekranındaki "📚 Ev ödevi" düğmesinden ver.')};
}
function hwTeacherHTML(){
  const ls=[...hwLinks(),...linksOf('lesen')];
  return `<div class="tp-s"><div class="tp-l">4 · Ev ödevi</div>
  <div class="tp-n">Öğrenciler siteyi evden açınca sınıf, numara ve şifreyle girer; sadece ev ödevlerini ve kendi quiz sonuçlarını görür. Sonuçlar her oyunun sonunda kendiliğinden güncellenir. Öğrenci listesi ya da şifre değişince bu düğmeye bas.</div>
  <div class="tp-r"><button class="btn y" data-a="hwpub">📚 Öğrenci girişini ve raporları güncelle</button></div>
  ${ls.length?`<div class="tp-r"><select id="hws">${ls.map(l=>`<option value="${esc(l.id)}"${l.id===TPN.hwSel?' selected':''}>${l.folder==='lesen'?'📖 ':''}${esc(l.n)}</option>`).join('')}</select><button class="btn ghost" data-a="hwrep">Sonuçları göster</button><button class="btn ghost" data-a="hwxls">📊 Excel</button></div>`:'<div class="tp-n">Henüz ödev eklenmedi.</div>'}
  ${TPN.hwTxt?`<pre class="tp-pre">${esc(TPN.hwTxt)}</pre>`:''}</div>`;
}
// ===== HW:END =====

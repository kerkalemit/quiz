// ===== Sınıf listesi, kayıt ve Excel raporu =====
const TQ={code:''};
const cleanCode=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,20);
// Öğretmen kodu artık sabit (liste ve raporların veritabanındaki adı). Güvenliği öğretmen girişi sağlar.
TQ.code='196570';
const tp=()=>'ogretmen-'+TQ.code;
// Öğretmen girişi kullanıcı adıyla: "hercan" -> hercan@herrhercan.com (Türkçe harfler sadeleşir). '@' yazılırsa olduğu gibi kullanılır.
const teacherEmail=v=>{v=String(v||'').trim();if(!v)return '';if(v.includes('@'))return v;const t={'ç':'c','ğ':'g','ı':'i','i̇':'i','ö':'o','ş':'s','ü':'u'};return v.toLocaleLowerCase('tr').replace(/i̇|[çğıöşü]/g,c=>t[c]).replace(/[^a-z0-9._-]/g,'')+'@herrhercan.com'};
// ---- beceri etiketleri (öğrenci/veli raporu için) ----
const SK_ORDER=['kelime','artikel','okuma','cumle','yazma','dinleme'];
const SK_TR={kelime:'Kelime',artikel:'Artikel',okuma:'Okuduğunu anlama',cumle:'Cümle kurma',yazma:'Yazma',dinleme:'Dinleme'};
const SK_ART=/^(der|die|das)\s/i;
const skNoLetters=v=>!/[A-Za-zÄÖÜäöüßÇĞİÖŞÜçğıöşü0-9]/.test(String(v||''));
const skWords=v=>String(v||'').trim().split(/\s+/).filter(Boolean).length;
// rapor için okunur metin: resim kodları (svg:…), emojiler, tırnaklar ve '→ Bild' ayıklanır
const rpSeg=v=>String(v||'').replace(/svg:\S+/g,' ').replace(/→\s*Bild/g,' ').replace(/[„“"«»↕✔]/g,' ').split(/\s+/).filter(t=>t&&!skNoLetters(t)).join(' ').trim();
// 'resim  kelime' ya da 'Almanca  Türkçe' gibi çift boşlukla ayrılmış parçalardan ilk anlamlı olanı al
const rpWord=v=>{for(const p of String(v||'').split(/\s{2,}|\s+=\s+/)){const t=rpSeg(p);if(t)return t}return ''};
function skillOf(q){
  if(!q)return '';
  if(q.sk&&SK_TR[q.sk])return q.sk;              // derste elle verilmişse o geçerli
  switch(q.t){
    case'tf':return'okuma';
    case'order':return q.lt?'yazma':'cumle';
    case'multi':case'pair':return'kelime';
    case'type':case'typec':case'scramble':return'yazma';
    case'listen':return'dinleme';
    case'art':return'artikel';
    case'pin':case'pic':case'mean':case'rev':case'odd':case'slider':return'kelime';
    case'cloze':{
      const o=(q.opts||[]).map(x=>String(x&&typeof x==='object'?(x.t!=null?x.t:x.w!=null?x.w:''):x));
      if(o.length&&o.every(skNoLetters))return'kelime';                       // kelime → resim
      if(o.length>1&&o.every(x=>SK_ART.test(x))&&new Set(o.map(x=>x.replace(SK_ART,'').trim().toLowerCase())).size===1)return'artikel';
      if(o.some(x=>/[.?!…]\s*$/.test(x.trim())||skWords(x)>=4))return'okuma';     // cümle seçme
      return'kelime';
    }
  }
  return '';
}
// eski kayıtlarda beceri yoksa türünden ve doğru cevaptan tahmin et
function rowSkill(r){
  if(r.length>=15&&SK_TR[r[13]])return r[13];
  const t=r[4];
  if(t==='cloze'){const f=String(r[9]||'').trim();return (/[.?!…]$/.test(f)||skWords(f)>=4)?'okuma':'kelime'}
  return skillOf({t});
}
const TYPE_TR={mean:'Anlam',rev:'Türkçe→Almanca',art:'Artikel',pic:'Resim',cloze:'Boşluk doldurma',listen:'Dinleme',tf:'Doğru/Yanlış',odd:'Farklı olanı bul',order:'Cümle sıralama',scramble:'Harf karıştırma',type:'Yazma',typec:'Yazma',slider:'Kaydırıcı',pin:'Nokta işaretleme'};
const TPN={on:false,msg:'',cls:'6A',draft:{},armClr:0,armOut:0,busy:false};
// ===== Öğretmen oturumu okul tahtasında açık kalmasın =====
// "Bu cihazda açık kalsın" seçilmediyse: 15 dk dokunulmazsa (canlı ders sürerken 60 dk) öğretmen çıkışı yapılır; son 60 sn uyarı çıkar.
const TIDLE={last:Date.now(),warn:false};
function tIdleMark(){TIDLE.last=Date.now();if(AUTH.teacher&&!AUTH.rem)AUTH.touch();if(TIDLE.warn)tIdleWarn(false)}
['pointerdown','keydown','wheel'].forEach(t=>document.addEventListener(t,tIdleMark,{capture:true,passive:true}));
const tLiveGame=()=>MODE==='host'&&!!H.phase&&H.phase!=='lobby';
function tIdleWarn(on,left){
  let o=document.getElementById('tidle');
  if(!on){TIDLE.warn=false;if(o)o.remove();return}
  TIDLE.warn=true;
  if(!o){o=document.createElement('div');o.id='tidle';o.className='tidle';document.body.appendChild(o)}
  o.innerHTML=`<div class="tidle-b"><div class="tidle-e">🔒</div><b>Öğretmen oturumu <span>${left}</span> sn sonra kapanacak</b><small>Uzun süredir dokunulmadı. Devam etmek için ekrana dokun.</small><button class="btn go">Devam et</button></div>`;
}
function tLogoutNow(why){
  try{hwAsgClose()}catch(e){}
  if(MODE==='host'){try{hostStop()}catch(e){}MODE='home'}
  LIB.pv=null;
  AUTH.logout().then(()=>{H.roster={};Object.assign(HWT,{cls:'',stu:false,init:false,res:{},at:0});TPN.on=false;TPN.msg='';LIB.open='';LIB.qd=null;LIB.ms=null;render();if(why)toast(why)});
}
setInterval(()=>{
  if(!AUTH.secure||!AUTH.teacher||AUTH.rem){if(TIDLE.warn)tIdleWarn(false);return}
  const lim=tLiveGame()?60*60000:AUTH.IDLE,idle=Date.now()-TIDLE.last;
  if(idle>=lim){tIdleWarn(false);tLogoutNow('🔒 Uzun süre dokunulmadığı için öğretmen oturumu kapatıldı.');return}
  if(idle>=lim-60000)tIdleWarn(true,Math.max(1,Math.ceil((lim-idle)/1000)));else if(TIDLE.warn)tIdleWarn(false);
},1000);

// ---- liste ----
function parseRoster(t){
  return String(t||'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean).map(l=>{
    if(l.includes(';')){const a=l.split(';').map(x=>x.trim());
      if(a.length>=3)return{no:a[0].replace(/\D/g,'').slice(0,6),n:a[1].slice(0,24),pw:a[2].replace(/\D/g,'').slice(0,6)};
      if(a.length===2&&/^\d+$/.test(a[0]))return{no:a[0].slice(0,6),n:a[1].slice(0,24)}}
    let m=l.match(/^(\d{1,6})[\s;,.\t-]+(.+)$/);if(m)return{no:m[1],n:m[2].trim().slice(0,24)};
    m=l.match(/^(.+?)[\s;,\t]+(\d{1,6})$/);if(m)return{no:m[2],n:m[1].trim().slice(0,24)};
    return{no:'',n:l.slice(0,24)};
  }).slice(0,60);
}
const rosterText=a=>(a||[]).map(x=>x.pw?[x.no||'',x.n,x.pw].join(';'):((x.no?x.no+' ':'')+x.n)).join('\n');
async function loadRoster(){
  if(!TQ.code||!window.FBX)return;
  try{const s=await FBX.get(tp()+'/roster');H.roster=s?JSON.parse(s):{}}catch(e){H.roster={}}
}
function rosterInfo(){
  const ks=CLASSES.filter(c=>(H.roster[c]||[]).length);
  if(ks.length)return '📋 Sınıf listesi açık: '+ks.map(c=>c+' ('+H.roster[c].length+')').join(' · ')+' · listesi olmayan sınıf serbest isim yazar';
  return TQ.code?'📋 Sınıf listesi yok. Öğretmen panelinden ekleyebilirsin (şimdilik isim serbest).':'📋 Sınıf listesi kapalı, öğrenciler ismini kendisi yazar.';
}
function releaseUid(uid){for(const k in H.claims)if(H.claims[k]===uid)delete H.claims[k]}

// ---- kayıt ----
function givenOf(q,ui){
  try{
    if(q.t==='tf')return ui.sel==='t'?'Doğru':'Yanlış';
    if(ui.is)return ui.is.map(i=>String(q.opts[i]||'').replace(/\u200b/g,'')||'🖼️').join(', ');
    if(ui.pm)return ui.pm.map((r,i)=>q.L[i]+' = '+q.R[r]).join(', ');
    if(typeof ui.sel==='number'&&ITEMS[ui.sel])return fullOf(ITEMS[ui.sel]);
    if(typeof ui.sel==='string')return ui.sel;
    if(q.t==='order')return (ui.chosen||[]).map(i=>q.toks.find(t=>t.i===i).w).join(q.lt?'':' ');
    if(q.t==='scramble')return (ui.chosen||[]).map(i=>q.letters.find(t=>t.i===i).c).join('');
    if(ui.text!=null)return ((ui.art?ui.art+' ':'')+ui.text).trim();
  }catch(e){}
  return '';
}
function logQ(q){
  qStat(q);
  if(!H.gid)return;
  const it=ITEMS[q.id],w=it?fullOf(it):(q.key||q.t),f=String((H.ev&&H.ev.f1)||'').replace(/^Doğrusu:\s*/,'');
  plist().forEach(p=>{
    if(!p.online&&!p.ans)return;
    const a=p.ans,ms=(p.members&&p.members.length)?p.members:[{cls:p.cls,no:p.no||'',rn:p.rn||p.name}];
    const sk=skillOf(q);
    ms.forEach((x,i)=>H.rows.push([Date.now(),x.cls,x.no||'',x.rn,q.t,w,a&&a.ok?1:0,a?1:0,(a&&a.g)||'',f,a?Math.round(a.el*10)/10:'',ms.length>1?p.name:'',i?1:0,sk]));
  });
  pushLogSoon();
}
function pushLogSoon(){if(!TQ.code)return;clearTimeout(H.pt);H.pt=setTimeout(pushLog,2500)}
function pushLog(){clearTimeout(H.pt);if(!TQ.code||!H.rows.length||!window.FBX)return Promise.resolve();if(H.gnAt!==H.gid&&TOPICN){H.gnAt=H.gid;FBX.put(tp()+'/gn/g'+H.gid,String(TOPICN).slice(0,60)).catch(()=>{})}return logPut('logs','g'+H.gid,JSON.stringify(H.rows))}
function pushMLog(){if(!TQ.code||!H.mrows.length||!window.FBX)return Promise.resolve();return logPut('mlogs','g'+H.gid,JSON.stringify(H.mrows))}

// ---- Excel ----
const pad2=n=>String(n).padStart(2,'0');
const dt=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())+' '+pad2(d.getHours())+':'+pad2(d.getMinutes())};
const colName=i=>{let s='';i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};
const xe=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function sheetXML(head,data,widths){
  const cell=(v,ci,ri,hd)=>{const ref=colName(ci)+ri;
    if(typeof v==='number'&&isFinite(v))return `<c r="${ref}"><v>${v}</v></c>`;
    return `<c r="${ref}" t="inlineStr"${hd?' s="1"':''}><is><t xml:space="preserve">${xe(v)}</t></is></c>`};
  const rows=[head].concat(data).map((r,i)=>`<row r="${i+1}">${r.map((v,ci)=>cell(v,ci,i+1,i===0)).join('')}</row>`).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows}</sheetData><autoFilter ref="A1:${colName(head.length-1)}${data.length+1}"/></worksheet>`;
}
// Deneme hesabı: adında "TEST" geçen öğrenci oyunlara ve ödevlere normal katılır,
// ama Excel raporlarında, ödev sonuçlarında ve şifre listesinde görünmez.
const isTestName=n=>/(^|[\s_-])TEST($|[\s_-])/i.test(String(n||''));
function rosterNoTest(r){const o={};for(const c in (r||{}))o[c]=(r[c]||[]).filter(x=>!isTestName(x&&x.n));return o}
function repSheets(rows,roster,mrows,brows){
  // rows: [ts,cls,no,ad,tür,kelime,doğru,cevapladı,verilen,doğrusu,sn,(grup,misafir,) oyunId] · oyunId hep sondadır
  // brows (davranış notları): [ts,cls,no,ad,+1/-1,yorum]
  {const tk=new Set();for(const c in (roster||{}))(roster[c]||[]).forEach(x=>{if(x&&isTestName(x.n))tk.add(c+'|'+hwNo(x.no))});
   const tst=r=>isTestName(r[3])||tk.has(r[1]+'|'+hwNo(r[2]));
   rows=(rows||[]).filter(r=>!tst(r));mrows=(mrows||[]).filter(r=>!tst(r));brows=(brows||[]).filter(r=>!tst(r));roster=rosterNoTest(roster)}
  const key=(c,no,n)=>c+'|'+(no||n);
  const gidOf=r=>r[r.length-1],grpOf=r=>r.length>=14?(r[11]||''):'',guestOf=r=>r.length>=14&&!!r[12];
  const S=new Map(),mk=(c,no,n)=>({c,no:no||'',n,g:new Set(),q:0,ok:0,bad:0,blank:0,last:0,bp:0,bn:0});
  CLASSES.forEach(c=>(roster[c]||[]).forEach(x=>S.set(key(c,x.no,x.n),mk(c,x.no,x.n))));
  rows.forEach(r=>{
    const k=key(r[1],r[2],r[3]);let s=S.get(k);
    if(!s){s=mk(r[1],r[2],r[3]);S.set(k,s)}
    s.g.add(gidOf(r));s.q++;if(r[6])s.ok++;else if(r[7])s.bad++;else s.blank++;if(r[0]>s.last)s.last=r[0];
  });
  (brows||[]).forEach(r=>{
    const k=key(r[1],r[2],r[3]);let s=S.get(k);
    if(!s){s=mk(r[1],r[2],r[3]);S.set(k,s)}
    if(r[4]>0)s.bp++;else s.bn++;
  });
  const cmp=(a,b)=>a.c.localeCompare(b.c)||(a.no&&b.no?(+a.no-+b.no):0)||a.n.localeCompare(b.n,'tr');
  const sum=[...S.values()].sort(cmp).map(s=>[s.c,s.no,s.n,s.g.size,s.q,s.ok,s.bad,s.blank,s.q?Math.round(s.ok/s.q*100):0,s.last?dt(s.last):'',s.q?'':'Katılmadı',s.bp,s.bn]);
  const wrong=rows.filter(r=>!r[6]).slice().sort((a,b)=>a[1].localeCompare(b[1])||String(a[3]).localeCompare(String(b[3]),'tr')||a[0]-b[0])
    .map(r=>[dt(r[0]),r[1],r[2],r[3],TYPE_TR[r[4]]||r[4],r[5],r[9],r[7]?(r[8]||'(yanlış)'):'Boş (süre bitti)',typeof r[10]==='number'?r[10]:'',grpOf(r)]);
  const G=new Map();
  rows.forEach(r=>{if(guestOf(r))return;const k=r[4]+'|'+r[5];let g=G.get(k);if(!g){g={w:r[5],t:TYPE_TR[r[4]]||r[4],n:0,bad:0,blank:0};G.set(k,g)}g.n++;if(!r[6]){if(r[7])g.bad++;else g.blank++}});
  const words=[...G.values()].filter(g=>g.bad+g.blank>0).map(g=>[g.w,g.t,g.n,g.bad,g.blank,Math.round((g.bad+g.blank)/g.n*100)]).sort((a,b)=>b[5]-a[5]||b[2]-a[2]);
  // mini oyunlar: quiz puanından ayrı, öğrenci başına toplam ([ts,sınıf,no,ad,oyun,G,B,M,puan,molaId])
  const MS=new Map();
  (mrows||[]).forEach(r=>{const k=key(r[1],r[2],r[3])+'|'+r[4];let s=MS.get(k);if(!s){s={c:r[1],no:r[2]||'',n:r[3],gm:r[4],g:new Set(),w:0,d:0,l:0,pts:0,last:0};MS.set(k,s)}s.g.add(r[9]);s.w+=r[5]||0;s.d+=r[6]||0;s.l+=r[7]||0;s.pts+=r[8]||0;if(r[0]>s.last)s.last=r[0]});
  const mini=[...MS.values()].sort((a,b)=>cmp(a,b)||String(a.gm).localeCompare(String(b.gm))).map(s=>[s.c,s.no,s.n,(typeof mgGet==='function'&&mgGet(s.gm)||{}).n||s.gm,s.g.size,s.w+s.d+s.l,s.w,s.d,s.l,s.pts,s.last?dt(s.last):'']);
  const sheets=[
    ['Özet',['Sınıf','No','Ad','Oyun','Soru','Doğru','Yanlış','Boş','Başarı %','Son oyun','Not','Olumlu davranış','Olumsuz davranış'],sum,[8,8,24,7,7,8,8,7,10,18,12,16,17]],
    ['Yanlışlar',['Tarih','Sınıf','No','Ad','Soru türü','Soru / Kelime','Doğru cevap','Öğrencinin cevabı','Süre (sn)','Ortak telefon grubu'],wrong,[17,8,8,24,20,34,30,30,10,18]],
    ['Kelime analizi',['Soru / Kelime','Soru türü','Sorulma','Yanlış','Boş','Hata %'],words,[40,20,10,9,7,9]],
  ];
  if(mini.length)sheets.push(['Mini oyunlar',['Sınıf','No','Ad','Oyun','Mola sayısı','Maç','Galibiyet','Beraberlik','Mağlubiyet','Puan','Son oyun'],mini,[8,8,24,10,11,7,11,12,13,8,18]]);
  // davranış notları: öğretmenin ders içinde verdiği olumlu / olumsuz yorumlar
  const beh=(brows||[]).slice().sort((a,b)=>String(a[1]).localeCompare(String(b[1]))||((a[2]&&b[2])?(+a[2]-+b[2]):0)||String(a[3]).localeCompare(String(b[3]),'tr')||a[0]-b[0])
    .map(r=>[dt(r[0]),r[1],r[2]||'',r[3],r[4]>0?'Olumlu':'Olumsuz',r[5]]);
  if(beh.length)sheets.push(['Davranış',['Tarih','Sınıf','No','Ad','Tür','Yorum'],beh,[17,8,8,24,11,36]]);
  return sheets;
}
function buildXlsx(rows,roster,mrows,brows){return xlsxFromSheets(repSheets(rows,roster,mrows,brows))}
function xlsxStatic(sheets){
  const ns='xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
  const f={};const e=fflate.strToU8;
  f['[Content_Types].xml']=e(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`);
  f['_rels/.rels']=e(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  f['xl/workbook.xml']=e(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook ${ns} xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s,i)=>`<sheet name="${xe(s[0])}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`);
  f['xl/_rels/workbook.xml.rels']=e(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
  f['xl/styles.xml']=e(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet ${ns}><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF4F46E5"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
  return f;
}
function xlsxFromSheets(sheets){
  const f=xlsxStatic(sheets);
  sheets.forEach((s,i)=>{f['xl/worksheets/sheet'+(i+1)+'.xml']=fflate.strToU8(sheetXML(s[1],s[2],s[3]))});
  return fflate.zipSync(f);
}
// arka plan için: adımlar arasında nefes alır, sıkıştırma worker'da yapılır (tahta takılmasın)
const rtick=()=>new Promise(r=>setTimeout(r,0));
async function buildXlsxAsync(rows,roster,mrows,brows){
  const sheets=repSheets(rows,roster,mrows,brows);await rtick();
  const f=xlsxStatic(sheets);
  for(let i=0;i<sheets.length;i++){const s=sheets[i];f['xl/worksheets/sheet'+(i+1)+'.xml']=fflate.strToU8(sheetXML(s[1],s[2],s[3]));await rtick()}
  return await new Promise((res,rej)=>{
    let done=false;
    const fb=setTimeout(()=>{if(done)return;done=true;try{res(fflate.zipSync(f))}catch(e){rej(e)}},20000);
    try{fflate.zip(f,{level:6},(err,d)=>{if(done)return;done=true;clearTimeout(fb);err?rej(err):res(d)})}
    catch(e){if(done)return;done=true;clearTimeout(fb);try{res(fflate.zipSync(f))}catch(e2){rej(e2)}}
  });
}

function xlsxName(){const d=new Date();return 'Quiz Raporu '+d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())+'.xlsx'}
function dlXlsx(rows,roster,mrows,brows){dlU8(buildXlsx(rows,roster,mrows,brows),xlsxName())}
function dlU8(u8,nm){
  const b=new Blob([u8],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nm;document.body.appendChild(a);a.click();
  setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},2000);
}
// ---- Kayıt önbelleği: logs (quiz) · mlogs (mini oyun) · blogs (davranış notları) ----
// Eskiden rapor, istatistik ve her oyun sonu TÜM kayıtları baştan indiriyordu; kayıtlar yıl boyunca büyür.
// Şimdi her kayıt düğümü yazılınca yanına sunucu saatiyle küçük bir damga konur: lat/<tür>/<anahtar>.
// Okurken önce anahtar listesi (shallow) ve damgalar çekilir (ikisi de küçük); sadece yeni ya da değişmiş düğümler iner.
// Silinen düğümler anahtar listesinde olmadığı için önbellekten de düşer.
// Önbellek bu sekmenin hafızasındadır. Öğretmen girişte "Bu cihazda açık kalsın" dediyse (kendi bilgisayarı) tarayıcıda da
// saklanır (IndexedDB); okul tahtasında öğrenci verisi cihazda kalmaz. Çıkış yapınca silinir.
const LOGC={m:{},db:null};
const LOGC_HOT=3*864e5;   // damgası olmayan (eski sürümün yazdığı) düğüm 3 gün boyunca her seferinde yeniden okunur
function logPut(kind,key,val){   // düğümü yaz, sonra damgasını yaz (sıra önemli: damga yeni ise düğüm de yenidir)
  const base=tp()+'/';
  return FBX.put(base+kind+'/'+key,val)
    .then(r=>r&&r.ok?FBX.put(base+'lat/'+kind+'/'+key,{'.sv':'timestamp'}).then(()=>r,()=>r):r)
    .catch(()=>{});
}
function logcDB(){
  if(!LOGC.db){LOGC.db=new Promise((ok,no)=>{try{const q=indexedDB.open('hq-logc',1);q.onupgradeneeded=()=>q.result.createObjectStore('c');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}catch(e){no(e)}});LOGC.db.catch(()=>{})}
  return LOGC.db;
}
async function logcLoad(id){
  try{const db=await logcDB();return await new Promise(ok=>{const q=db.transaction('c').objectStore('c').get(id);q.onsuccess=()=>ok(q.result||null);q.onerror=()=>ok(null)})}catch(e){return null}
}
async function logcSave(id,c){try{const db=await logcDB();db.transaction('c','readwrite').objectStore('c').put({v:c.v,s:c.s},id)}catch(e){}}
function logcClear(){
  LOGC.m={};const d=LOGC.db;LOGC.db=null;
  if(d)d.then(db=>{try{db.close()}catch(e){}},()=>{});
  try{indexedDB.deleteDatabase('hq-logc')}catch(e){}
}
async function logSync(kind){   // → {anahtar: kayıt metni}, Firebase'deki ile aynı
  const id=tp()+'|'+kind,base=tp()+'/'+kind;
  let c=LOGC.m[id];
  if(!c&&AUTH.rem)c=await logcLoad(id);
  if(!c||!c.v||typeof c.v!=='object')c={v:{},s:{}};
  if(!c.s||typeof c.s!=='object')c.s={};
  const [keys,lat]=await Promise.all([FBX.getq(base,'shallow=true'),FBX.get(tp()+'/lat/'+kind).catch(()=>null)]);
  const ks=keys&&typeof keys==='object'?Object.keys(keys):[],L=lat&&typeof lat==='object'?lat:{},now=Date.now(),has=new Set(ks);
  let ch=false;
  for(const k of Object.keys(c.v))if(!has.has(k)){delete c.v[k];delete c.s[k];ch=true}
  const need=ks.filter(k=>!(k in c.v)||(L[k]!=null?(+L[k]>(+c.s[k]||0)):(now-(+String(k).slice(1)||0)<LOGC_HOT)));
  if(need.length){
    let got={};
    if(need.length>6){   // çok düğüm: tek istekle en eski gerekenden sonrasını al
      const min=need.slice().sort()[0];
      got=await FBX.getq(base,'orderBy='+encodeURIComponent('"$key"')+'&startAt='+encodeURIComponent(JSON.stringify(min)))||{};
    }else await Promise.all(need.map(async k=>{got[k]=await FBX.get(base+'/'+k)}));
    for(const k of need){const v=got[k];if(v==null){delete c.v[k];delete c.s[k]}else{c.v[k]=v;c.s[k]=+L[k]||0}}
    ch=true;
  }
  LOGC.m[id]=c;
  if(ch&&AUTH.rem)logcSave(id,c);
  const o={};ks.slice().sort().forEach(k=>{if(k in c.v)o[k]=c.v[k]});   // Firebase'in verdiği sırayla
  return o;
}
async function fetchAllRows(){
  const o=await logSync('logs');const rows=[];
  Object.keys(o||{}).forEach(g=>{try{JSON.parse(o[g]).forEach(r=>rows.push(r.concat(g)))}catch(e){}});
  return rows;
}
async function fetchAllMRows(){
  const o=await logSync('mlogs');const rows=[];
  Object.keys(o||{}).forEach(g=>{try{JSON.parse(o[g]).forEach(r=>rows.push(r))}catch(e){}});
  return rows;
}
async function makeReport(){
  if(TQ.code){await pushLog();await pushMLog();await pushBLog();const rows=await fetchAllRows(),mrows=await fetchAllMRows(),brows=await fetchAllBRows();dlXlsx(rows,H.roster,mrows,brows);return rows.length+mrows.length+brows.length}
  const rows=H.rows.map(r=>r.concat('g'+H.gid));dlXlsx(rows,H.roster,H.mrows,H.brows);return rows.length+H.mrows.length+H.brows.length;
}

// ---- oyun bitince arka planda rapor ----
// "Oyunu bitir" → sonuç ekranı hemen açılır; Excel arka planda hazırlanır, düğme "Rapor hazır · İndir" olur.
function repBtnHTML(){
  const st=H.rep?H.rep.st:'idle';
  if(st==='ready')return `<button class="btn y" id="repb" data-a="hrep">✅ Rapor hazır · İndir</button>`;
  if(st==='busy')return `<button class="btn ghost" id="repb" data-a="hrep">⏳ Rapor hazırlanıyor…</button>`;
  if(st==='err')return `<button class="btn ghost" id="repb" data-a="hrep">⚠️ Rapor · tekrar dene</button>`;
  if(st==='none')return `<button class="btn ghost" id="repb" data-a="hrep">📊 Rapor · kayıt yok</button>`;
  return `<button class="btn ghost" id="repb" data-a="hrep">📊 Rapor (Excel)</button>`;
}
function repUpd(){const b=$('#repb');if(b&&MODE==='host'&&(H.phase==='end'||(H.phase==='mg'&&H.mg&&H.mg.ph==='result')))b.outerHTML=repBtnHTML()}
function repReset(){H.rep=null;repUpd()}
function repSave(){
  const r=H.rep;if(!r||r.st!=='ready')return false;
  dlU8(r.u8,r.name);toast(r.local?'Rapor indirildi (sadece bu ders)':'Rapor indirildi');return true;
}
// oyun sonu: kayıtları kaydet + katılan öğrencilerin raporunu güncelle (az veri). Excel sadece öğretmen isteyince hazırlanır.
function repAuto(force){
  if(!TQ.code||!H.gid)return;
  const key=H.gid+':'+H.rows.length;if(!force&&H.repAutoKey===key)return;H.repAutoKey=key;
  (async()=>{try{await pushLog();await pushMLog();await pushBLog();await hwRepPushGame()}catch(e){console.warn(e)}})();
  // konu sayfasındaki "kaç kez oynandı / kaç katılım" sayacı: oyun başına tek küçük sayı
  try{const id=H.quiz&&H.quiz.id,n=new Set(H.rows.map(r=>r[1]+'|'+(r[2]||r[3]))).size;
    if(id&&n&&window.FBX){FBX.put(tp()+'/st/'+id+'/g'+H.gid,n).catch(()=>{});if(QD.st)(QD.st[id]=QD.st[id]||{})['g'+H.gid]=n;if(QD.gn&&TOPICN)QD.gn['g'+H.gid]=String(TOPICN).slice(0,60)}}catch(e){}
}
function repPrep(want,delay){
  if(H.rep&&H.rep.st==='busy'){if(want){H.rep.want=true;if(H.rep.go)H.rep.go()}return H.rep.p}
  if(H.rep&&(H.rep.st==='ready'||H.rep.st==='none'))return Promise.resolve(H.rep);
  const rep=H.rep={st:'busy',want:!!want},t0=Date.now();
  rep.p=(async()=>{
    try{
      const loc=()=>[H.rows.map(r=>r.concat('g'+H.gid)),H.mrows.slice(),H.brows.slice()];
      let rows,mrows,brows;
      // 1) ağ: kayıtları çek (işlemciyi yormaz)
      if(TQ.code){
        try{await pushLog();await pushMLog();await pushBLog();[rows,mrows,brows]=await Promise.all([fetchAllRows(),fetchAllMRows(),fetchAllBRows()]);repAuto()}
        catch(e){[rows,mrows,brows]=loc();rep.local=true}
      }else{[rows,mrows,brows]=loc();rep.local=true}
      if(H.rep!==rep)return rep;
      // 2) ağır iş: konfeti/podyum animasyonu bitene kadar bekle (öğretmen dokunduysa hemen başla)
      const w=(delay||0)-(Date.now()-t0);
      if(w>0&&!rep.want)await new Promise(r=>{rep.go=r;setTimeout(r,w)});
      rep.go=null;
      if(H.rep!==rep)return rep;
      rep.n=rows.length+mrows.length+brows.length;rep.name=xlsxName();
      if(rep.n){const u8=await buildXlsxAsync(rows,H.roster,mrows,brows);if(H.rep!==rep)return rep;rep.u8=u8;rep.st='ready'}else rep.st='none';
    }catch(e){console.warn(e);rep.st='err'}
    if(H.rep!==rep)return rep;
    repUpd();
    if(rep.want){rep.want=false;if(rep.st==='ready')repSave();else if(rep.st==='none')toast('Henüz kayıt yok');else toast('Rapor alınamadı')}
    return rep;
  })();
  return rep.p;
}
function repDownload(){
  const r=H.rep;
  if(r&&r.st==='ready'){repSave();return}
  if(r&&r.st==='none'){toast('Henüz kayıt yok');return}
  if(r&&r.st==='busy'){r.want=true;if(r.go)r.go();toast('Rapor hazırlanıyor, hazır olunca inecek…');return}
  toast('Rapor hazırlanıyor…');repPrep(true);repUpd();
}

// ---- öğretmen paneli ----
// Giriş kutuları tarayıcının "şifreyi kaydet" penceresini açmasın diye gerçek bir şifre alanı değildir: yazı noktalarla gizlenir
// (-webkit-text-security). Desteklemeyen tarayıcıda şifre alanı "new-password" olarak kalır. Okul tahtasında hiçbir şey kaydedilmez.
const PW_MASK=(()=>{try{return CSS.supports('-webkit-text-security','disc')}catch(e){return false}})();
const tLoginRow=()=>`<div class="tp-r"><input id="te" type="text" name="hq_u${rnd(1e6)}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="kullanıcı adı">${PW_MASK?`<input id="tpw" class="pwm" type="text" name="hq_k${rnd(1e6)}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="şifre">`:`<input id="tpw" type="password" name="hq_k${rnd(1e6)}" autocomplete="new-password" placeholder="şifre">`}<button class="btn go" data-a="tlogin">Giriş</button></div>
  <label class="trem"><input type="checkbox" id="trem"><span>Bu cihazda açık kalsın<small>Sadece kendi bilgisayarında işaretle. İşaretlemezsen sekme kapanınca ya da 15 dk dokunulmazsa çıkış yapılır (okul tahtası için).</small></span></label>`;
function teacherLoginHTML(){
  return `<div class="tp tlog"><div class="tp-h"><b>🔐 Öğretmen girişi</b><button class="btn ghost" data-a="tback">← Geri</button></div>
  <div class="tp-s">${tLoginRow()}${AUTH.err?`<div class="tp-n">(${esc(AUTH.err)})</div>`:''}</div>
  <div class="tp-s"><div class="tp-l">🔌 Bağlantı testi</div><div class="tp-r"><button class="btn ghost" data-a="tdiag">Bu cihazda test et</button></div>${TPN.diag?`<pre class="tp-pre">${esc(TPN.diag)}</pre>`:''}</div>
  ${TPN.msg?`<div class="tp-m">${esc(TPN.msg)}</div>`:''}</div>`;
}
function teacherHTML(){
  if(AUTH.secure&&!AUTH.teacher)return teacherLoginHTML();
  const c=TPN.cls,ta=TPN.draft[c]!=null?TPN.draft[c]:rosterText(H.roster[c]);
  const cnt=(H.roster[c]||[]).length;
  return `<div class="tp set"><div class="tp-h"><b>⚙️ Ayarlar</b><button class="btn ghost" data-a="tback">← Ana sayfa</button></div>
  <div class="tp-cols"><div class="tp-col">
  ${AUTH.secure?`<div class="tp-s"><div class="tp-l">1 · Hesap</div>${AUTH.teacher?`<div class="tp-n">✅ Öğretmen olarak giriş yapıldı. ${AUTH.rem?'🏠 Bu cihazda açık kalıyor (kendi bilgisayarın).':'🔒 Bu cihaza kaydedilmedi: sekme kapanınca ya da 15 dk dokunulmazsa çıkış yapılır.'}</div><div class="tp-r"><button class="btn ghost" data-a="tlogout">Çıkış yap</button></div>`:`${tLoginRow()}<div class="tp-n">Bu giriş olmadan sınıf listesi ve raporlar açılmaz, tahta oyun başlatamaz.${AUTH.err?' ('+esc(AUTH.err)+')':''}</div>`}</div>`:''}
  ${(TQ.code&&(!AUTH.secure||AUTH.teacher))?`<div class="tp-s"><div class="tp-l">3 · Rapor</div><div class="tp-r"><button class="btn y" data-a="trep">📊 Excel raporunu indir</button><button class="btn ghost" data-a="tclr">${Date.now()-TPN.armClr<4000?'Emin misin? Tekrar dokun':'🗑️ Tüm kayıtları sil'}</button></div></div>`:''}
  <div class="tp-s"><div class="tp-l">🔌 Bağlantı testi</div><div class="tp-r"><button class="btn ghost" data-a="tdiag">Bu cihazda test et</button></div>${TPN.diag?`<pre class="tp-pre">${esc(TPN.diag)}</pre>`:''}</div>
  </div><div class="tp-col">
  ${(TQ.code&&(!AUTH.secure||AUTH.teacher))?`<div class="tp-s"><div class="tp-l">2 · Öğrenci listesi (Excel)</div>
  <div class="tp-n">Excel'de sütunlar: <b>Sınıf, No, Ad, Soyad</b> (ya da her sınıf ayrı sayfa). Soyadlar Firebase'e gönderilmez; sadece ad ve numara kaydedilir. Her öğrenciye otomatik 4 haneli şifre verilir ve şifre listesi iner.</div>
  <div class="tp-r"><label class="btn y" for="xf" style="cursor:pointer">📂 Excel dosyasını seç</label><input type="file" id="xf" accept=".xlsx" style="display:none"><button class="btn ghost" data-a="tpw">🔑 Şifre listesini indir</button></div>
  <div class="tp-n">Kayıtlı: ${CLASSES.filter(x=>(H.roster[x]||[]).length).map(x=>x+' '+H.roster[x].length).join(' · ')||'yok'}</div>
  <details class="tp-d"${TPN.dOpen?' open':''} ontoggle="TPN.dOpen=this.open"><summary>Elle düzenle (isteğe bağlı)</summary>
  <div class="tp-r">${CLASSES.map(x=>`<button class="cb2${x===c?' on':''}" data-a="tcls" data-c="${x}">${x}${(H.roster[x]||[]).length?' ·'+H.roster[x].length:''}</button>`).join('')}</div>
  <textarea id="tt" rows="8" placeholder="Her satır: no;ad;şifre">${esc(ta)}</textarea>
  <div class="tp-r"><button class="btn go" data-a="tsave">${c} listesini kaydet</button><span class="tp-n">${c}: ${cnt} öğrenci</span></div></details></div>`:''}
  ${(TQ.code&&(!AUTH.secure||AUTH.teacher))?hwTeacherHTML():''}
  </div></div>
  ${TPN.msg?`<div class="tp-m">${esc(TPN.msg)}</div>`:''}</div>`;
}

// ---- Excel'den öğrenci listesi içe aktarma ----
const colIdx=r=>{let n=0;for(const ch of r.replace(/[0-9]/g,''))n=n*26+ch.charCodeAt(0)-64;return n-1};
function readXlsx(u8){
  const z=fflate.unzipSync(u8),td=new TextDecoder(),X=t=>new DOMParser().parseFromString(t,'application/xml'),get=n=>z[n]?td.decode(z[n]):'';
  const ss=[];const sx=get('xl/sharedStrings.xml');
  if(sx)[...X(sx).getElementsByTagName('si')].forEach(si=>ss.push([...si.getElementsByTagName('t')].map(t=>t.textContent).join('')));
  const rels={};[...X(get('xl/_rels/workbook.xml.rels')).getElementsByTagName('Relationship')].forEach(r=>{let t=r.getAttribute('Target').replace(/^\//,'');if(!t.startsWith('xl/'))t='xl/'+t;rels[r.getAttribute('Id')]=t});
  const out=[];
  [...X(get('xl/workbook.xml')).getElementsByTagName('sheet')].forEach(sh=>{
    const path=rels[sh.getAttribute('r:id')]||rels[sh.getAttribute('id')];if(!path||!z[path])return;
    const rows=[];[...X(get(path)).getElementsByTagName('row')].forEach(row=>{
      const a=[];[...row.getElementsByTagName('c')].forEach(c=>{
        const ci=colIdx(c.getAttribute('r')||'A1'),t=c.getAttribute('t'),v=c.getElementsByTagName('v')[0];
        let val='';
        if(t==='s'&&v)val=ss[+v.textContent]||'';
        else if(t==='inlineStr')val=[...c.getElementsByTagName('t')].map(x=>x.textContent).join('');
        else if(v)val=v.textContent;
        val=String(val).trim();if(/^-?\d+\.0+$/.test(val))val=val.replace(/\.0+$/,'');a[ci]=val;
      });
      if(a.some(x=>x))rows.push(Array.from(a,x=>x||''));
    });
    out.push({name:sh.getAttribute('name')||'',rows});
  });
  return out;
}
const normCls=s=>{const m=String(s||'').toUpperCase().replace(/\s/g,'').match(/([5-7])[\/\-.]?([A-E])/);return m?m[1]+m[2]:''};
const hn=s=>String(s||'').toLocaleLowerCase('tr').replace(/[^a-zçğıöşü ]/g,'').trim();
function genPw(used){for(let k=0;k<500;k++){const v=String(1000+Math.floor(Math.random()*9000));if(used.has(v)||/^(\d)\1{3}$/.test(v)||'01234567890'.includes(v)||'9876543210'.includes(v))continue;used.add(v);return v}return String(Math.floor(Math.random()*9000+1000))}
function importSheets(sheets,old){
  const out={},sur={};const used=new Set();let n=0,skip=0;
  CLASSES.forEach(c=>(old[c]||[]).forEach(x=>{if(x.pw)used.add(x.pw)}));
  const pwOf=(c,no)=>{const o=(old[c]||[]).find(x=>x.no===no&&x.pw);return o?o.pw:''};
  sheets.forEach(sh=>{
    if(!sh.rows.length)return;
    const hdr=sh.rows[0].map(hn);
    const find=re=>hdr.findIndex(h=>re.test(h));
    let iC=find(/^(sınıf|sinif|şube|sube)/),iNo=find(/^(no|numara|okul no|öğrenci no|ogrenci no|okul numarası|okul numarasi)$/),iS=find(/soyad/),iN=hdr.findIndex(h=>/^(ad|adı|adi|isim|öğrenci adı|ogrenci adi)$/.test(h)),iCb=hdr.findIndex((h,i)=>i!==iNo&&/(ad.*soyad|öğrenci|ogrenci|isim soyisim)/.test(h)&&!/\bno$|numara/.test(h)&&!/^(ad|adı|adi)$/.test(h));
    let rows=sh.rows,hasHdr=iNo>=0||iN>=0||iCb>=0;
    if(hasHdr)rows=rows.slice(1);
    else{ // başlıksız: sayısal sütun=no, ardından ad, soyad
      const f=sh.rows[0];iNo=f.findIndex(x=>/^\d{1,6}$/.test(x));const rest=f.map((x,i)=>i).filter(i=>i!==iNo&&f[i]);iN=rest[0]??-1;iS=rest[1]??-1;iC=-1;
    }
    rows.forEach(r=>{
      let cls=normCls(iC>=0?r[iC]:'')||normCls(sh.name);if(!cls)return void skip++;
      const no=String(iNo>=0?r[iNo]:'').replace(/\D/g,'').slice(0,6);
      let name='',sn='';
      if(iN>=0){name=r[iN]||'';sn=iS>=0?(r[iS]||''):''}
      else if(iCb>=0){const w=(r[iCb]||'').split(/\s+/).filter(Boolean);sn=w.length>1?w.pop():'';name=w.join(' ')}
      name=name.replace(/\s+/g,' ').trim().slice(0,24);if(!name||!no)return void skip++;
      (out[cls]=out[cls]||[]).push({no,n:name,pw:pwOf(cls,no)||''});sur[cls+'|'+no]=sn;n++;
    });
  });
  CLASSES.forEach(c=>{if(out[c]){out[c].sort((a,b)=>+a.no-+b.no);out[c].forEach(x=>{if(!x.pw)x.pw=genPw(used)})}});
  return{out,sur,n,skip};
}
function pwSheet(roster,sur){
  const rows=[];CLASSES.forEach(c=>(roster[c]||[]).forEach(x=>rows.push([c,x.no||'',x.n,(sur&&sur[c+'|'+x.no])||'',x.pw||''])));
  return xlsxFromSheets([['Şifreler',['Sınıf','No','Ad','Soyad','Şifre'],rows,[8,8,20,20,10]]]);
}
async function connDiag(){
  const L=[];await AUTH.ready;const u=FB_URL+'/rooms/diag-'+Date.now()+'/t.json'+(AUTH.tok?'?auth='+encodeURIComponent(AUTH.tok):'');
  const step=async(n,f)=>{try{const r=await f();L.push((r.ok?'✅ ':'❌ ')+n+' → '+r.status)}catch(e){L.push('❌ '+n+' → '+(e.message||e))}};
  L.push('Adres: '+FB_URL);
  L.push('Giriş: '+(AUTH.secure?(AUTH.teacher?'✅ öğretmen':(AUTH.tok?'✅ öğrenci (anonim)':'❌ giriş yok '+AUTH.err)):'kapalı (eski mod)'));
  if(AUTH.secure){try{await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp',{method:'POST',mode:'no-cors'});L.push('✅ Giriş servisine ulaşılıyor')}catch(e){L.push('❌ Giriş servisi (googleapis.com) engelli olabilir')}}
  await step('Okuma',()=>fetch(u));await step('Yazma',()=>fetch(u,{method:'PUT',body:'1'}));await step('Silme',()=>fetch(u,{method:'DELETE'}));
  await new Promise(res=>{try{const es=new EventSource(u);const t=setTimeout(()=>{L.push('❌ Canlı akış → zaman aşımı');es.close();res()},6000);es.onopen=()=>{clearTimeout(t);L.push('✅ Canlı akış açıldı');es.close();res()};es.onerror=()=>{clearTimeout(t);L.push('❌ Canlı akış hata');es.close();res()}}catch(e){L.push('❌ Canlı akış: '+e.message);res()}});
  return L.join('\n');
}

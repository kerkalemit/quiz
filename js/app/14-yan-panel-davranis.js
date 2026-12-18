// ===== Köşe araçları ve yan panel: 🔑 oyun kodu · ⚙️ ayarlar · 👥 davranış notları =====
// Yan panel #app'in dışında durur: oyun ekranı yeniden çizilse de açık kalır ve oyunu durdurmaz.
const SIDE={open:null,cls:'',sel:null,man:0};
Object.assign(H,{brows:[],bt:null,bPushed:0,advAt:0,advT:null,repT:null});
// Hazır davranış yorumları (ClassDojo benzeri). Liste buradan değiştirilir.
const BEH={
  pos:['Derse iyi katılıyor','Arkadaşına yardım ediyor','Çok gayretli','Söz alarak konuşuyor','Telaffuzu çok iyi','Ödevini yapmış'],
  neg:['Ders düzenini bozuyor','İzinsiz konuşuyor','Dersi dinlemiyor','Arkadaşını rahatsız ediyor','Telefonu amaç dışı kullanıyor','Ödevini yapmamış']
};

// ---------- köşe araçları (her tahta ekranının alt çubuğunda) ----------
// kind: 'lob' = lobi (kod zaten büyük yazıyor; yerine ⛶ tam ekran) · 'end' = oyun bitti (kod gerekmez) · boş = oyun içi (🔑 kod)
function dockHTML(kind){
  const n=H.brows.length,k=kind||'';
  const first=k==='lob'?`<button class="dk" data-a="full" title="Tam ekran">⛶</button>`:(k==='end'?'':`<span class="dk-code" title="Oyun kodu">🔑 ${H.code}</span>`);
  return `<span class="dock" data-k="${k}">${first}<button class="dk${SIDE.open==='gear'?' on':''}" data-a="gear" title="Ayarlar">⚙️</button><button class="dk w${SIDE.open==='beh'?' on':''}" data-a="beh" title="Davranış notu">👥 Davranış${n?`<i>${n}</i>`:''}</button></span>`;
}
function dockUpd(){document.querySelectorAll('#app .dock').forEach(e=>{e.outerHTML=dockHTML(e.dataset.k)})}

// ---------- yan panel ----------
const sideOK=()=>MODE==='host'&&H.status==='ready';
function sideRender(){
  let el=$('#side');
  if(!SIDE.open||!sideOK()){SIDE.open=null;if(el){el.className='';el.innerHTML=''}return}
  if(!el){el=document.createElement('div');el.id='side';document.body.appendChild(el)}
  const sc=el.querySelector('.sd-b'),y=sc?sc.scrollTop:0;
  el.className='on '+SIDE.open+(H.phase==='lobby'?' lb':'');
  el.innerHTML=SIDE.open==='gear'?gearHTML():behHTML();
  const s2=el.querySelector('.sd-b');if(s2)s2.scrollTop=y;
}
// oyun ekranı her çizildiğinde: tahta modundan çıkıldıysa paneli kapat
function sideSync(){if(!SIDE.open)return;if(!sideOK())return sideRender();const el=$('#side');if(el)el.classList.toggle('lb',H.phase==='lobby')}
function sideToggle(w){
  SIDE.open=(w&&SIDE.open!==w)?w:null;
  if(SIDE.open==='beh'&&!SIDE.man)SIDE.cls=behDefCls(behClasses());
  sideRender();dockUpd();
}

// ---------- ⚙️ ayarlar ----------
function gearHTML(){
  const s=H.set;
  return `<div class="sd-h"><b>⚙️ Ayarlar</b><button class="sd-x" data-a="sclose">✕</button></div>
  <div class="sd-b">
  ${seg('⏭ Otomatik geç','adv',[[0,'Kapalı'],[8,'8 sn'],[15,'15 sn']],s.adv)}
  <div class="sd-n">${s.adv>0?'Sonuç ekranından sonraki soruya kendiliğinden geçer.':'Sonraki soruya sen dokununca geçilir.'}</div>
  ${seg('👀 Okuma anı','rd',[[0,'Yok'],[3,'3 sn'],[5,'5 sn']],s.rd)}
  <div class="sd-n">Önce sadece soru görünür, sonra şıklar gelir ve süre başlar.</div>
  ${seg('⏱ Soru süresi','tm',[[0,'Kısa'],[1,'Normal'],[2,'Uzun']],s.tm)}
  ${seg('🔢 Soru sayısı','n',[[10,'10'],[15,'15'],[20,'20']],s.n)}
  <div class="sd-n">Soru sayısı yeni oyunda geçerli olur.</div>
  ${seg('🃏 Jokerler','jk',[[1,'Açık'],[0,'Kapalı']],s.jk)}
  <div class="sd-n">Yarı yarıya ve Çift cevap · her öğrenciye oyun başına birer hak.</div>
  ${seg('🎮 Mola','mg',[[0,'Yok'],[10,'10dk'],[20,'20dk'],[30,'30dk']],s.mg)}
  ${seg('🔊 Ses','sfx',[[1,'Açık'],[0,'Kapalı']],s.sfx)}
  <div class="sd-l">🎨 Arka plan rengi</div><div class="bgsw">${BGS.map((b,i)=>`<button class="bgc${i===s.bg?' on':''}" style="background:${b[1]}" data-a="setbg" data-v="${i}" title="${b[0]}"></button>`).join('')}</div>
  <div class="sd-n">Öğrencilerin telefonunda da aynı renk olur.</div>
  <button class="btn ghost sd-full" data-a="full">⛶ Tam ekran</button>
  </div>`;
}

// ---------- otomatik geçiş (sonuç ekranı → sonraki soru) ----------
const advTxt=()=>H.advAt?' '+Math.max(0,Math.ceil((H.advAt-Date.now())/1000)):'';
function advStop(){clearInterval(H.advT);H.advT=null;H.advAt=0}
function advArm(){
  advStop();
  if(MODE!=='host'||H.phase!=='rev'||!(H.set.adv>0))return;
  H.advAt=Date.now()+H.set.adv*1000;H.advT=setInterval(advTick,250);
}
function advTick(){
  if(MODE!=='host'||H.phase!=='rev'||!H.advAt){advStop();return}
  const e=$('#advn');if(e)e.textContent=advTxt();
  if(Date.now()>=H.advAt){advStop();if(mgDue())mgOpen('rev');else nextQ()}
}
function advPause(){advStop();if(MODE==='host'&&H.phase==='rev')render()}

// ---------- 👥 davranış notları ----------
// Satır: [zaman, sınıf, no, ad, +1/-1, yorum]. Sayfa açıkken tek anahtar altında saklanır (BKEY).
const BKEY='s'+Date.now();
const behKey=(c,no,n)=>c+'|'+(no||n);
function behClasses(){
  const s=new Set();
  plist().forEach(p=>{if(p.members&&p.members.length)p.members.forEach(m=>s.add(m.cls));else s.add(p.cls)});
  CLASSES.forEach(c=>{if((H.roster[c]||[]).length)s.add(c)});
  H.brows.forEach(r=>s.add(r[1]));
  return CLASSES.filter(c=>s.has(c));
}
function behDefCls(cs){
  const cnt={};
  plist().forEach(p=>{if(!p.online)return;((p.members&&p.members.length)?p.members:[p]).forEach(m=>{cnt[m.cls]=(cnt[m.cls]||0)+1})});
  return cs.slice().sort((a,b)=>(cnt[b]||0)-(cnt[a]||0))[0]||'';
}
// Sınıf listesi varsa bütün sınıf (telefonu olmayan da not alabilsin); yoksa oyuna katılanlar.
function behList(cls){
  const R=H.roster[cls]||[];
  if(R.length)return R.map((x,i)=>({k:behKey(cls,x.no,x.n),cls,no:x.no||'',n:x.n,on:!!H.claims[cls+':'+i]}));
  const m=new Map();
  plist().forEach(p=>{
    if((p.members&&p.members.length)||p.cls!==cls)return;
    const n=p.rn||p.name,k=behKey(cls,p.no,n);m.set(k,{k,cls,no:p.no||'',n,on:p.online});
  });
  H.brows.forEach(r=>{if(r[1]!==cls)return;const k=behKey(r[1],r[2],r[3]);if(!m.has(k))m.set(k,{k,cls,no:r[2]||'',n:r[3],on:false})});
  return [...m.values()].sort((a,b)=>a.n.localeCompare(b.n,'tr'));
}
function behCnt(k){let p=0,n=0;H.brows.forEach(r=>{if(behKey(r[1],r[2],r[3])===k){if(r[4]>0)p++;else n++}});return{p,n}}
function behOptsHTML(s){
  const mine=H.brows.map((r,i)=>({r,i})).filter(x=>behKey(x.r[1],x.r[2],x.r[3])===s.k);
  return `<div class="bh-o"><div class="bh-g"><div class="bh-c"><div class="bh-t p">👍 Olumlu</div>${BEH.pos.map((t,i)=>`<button class="bh-b p" data-a="badd" data-s="1" data-i="${i}">${esc(t)}</button>`).join('')}</div>
  <div class="bh-c"><div class="bh-t n">⚠️ Olumsuz</div>${BEH.neg.map((t,i)=>`<button class="bh-b n" data-a="badd" data-s="-1" data-i="${i}">${esc(t)}</button>`).join('')}</div></div>
  ${(()=>{const p=behPlayer(s);return `<button class="bh-b to" data-a="bto"${p?'':' disabled'}>⏸ Time out · sıradaki sorudan puan alamaz${p&&p.to>0?` (bekleyen: ${p.to})`:''}${p?'':' · oyunda değil'}</button>`})()}
  ${mine.length?`<div class="bh-m">${mine.map(x=>`<span class="${x.r[4]>0?'p':'n'}">${x.r[4]>0?'👍':'⚠️'} ${esc(x.r[5])}<b data-a="bdel" data-i="${x.i}" title="Notu sil">✕</b></span>`).join('')}</div>`:''}</div>`;
}
function behHTML(){
  const cs=behClasses();
  if(!cs.includes(SIDE.cls))SIDE.cls=behDefCls(cs);
  const list=SIDE.cls?behList(SIDE.cls):[];
  if(SIDE.sel&&!list.some(s=>s.k===SIDE.sel))SIDE.sel=null;
  const tabs=cs.length>1?`<div class="sd-tabs">${cs.map(c=>`<button class="sb${c===SIDE.cls?' on':''}" data-a="bcls" data-c="${c}">${c}</button>`).join('')}</div>`:'';
  const rows=list.map(s=>{
    const c=behCnt(s.k),open=SIDE.sel===s.k;
    return `<div class="bh-s${open?' open':''}"><button class="bh-r" data-a="bsel" data-k="${esc(s.k)}">${s.no?`<small>${esc(s.no)}</small>`:''}<span class="nm">${esc(s.n)}</span>${s.on?'<i class="on" title="Oyunda"></i>':''}${c.p?`<b class="p">+${c.p}</b>`:''}${c.n?`<b class="n">−${c.n}</b>`:''}</button>${open?behOptsHTML(s):''}</div>`;
  }).join('');
  return `<div class="sd-h"><b>👥 Davranış notu</b><button class="sd-x" data-a="sclose">✕</button></div>${tabs}
  <div class="sd-b" id="bhl">${rows||'<div class="sd-e">Henüz öğrenci yok. Öğrenciler oyuna katılınca ya da sınıf listesi yüklenince burada görünür.</div>'}
  ${rows?`<div class="sd-n">Öğrenciye dokun, yorumu seç. Notlar ders sonu raporunda görünür${TQ.code?'':' (öğretmen kodu olmadığı için yalnızca bu dersin raporunda)'}.</div>`:''}</div>`;
}
function behAdd(sign,i){
  const s=behList(SIDE.cls).find(x=>x.k===SIDE.sel),t=(sign>0?BEH.pos:BEH.neg)[i];
  if(!s||!t)return;
  H.brows.push([Date.now(),s.cls,s.no,s.n,sign>0?1:-1,t]);
  behChanged();toast((sign>0?'👍 ':'⚠️ ')+s.n+': '+t);
  behNotify(s,sign>0?1:-1,i);
  if(sign>0)bPraise(s.n,t);
}
// olumsuz notta öğrencinin telefonunda görünen sakin ipucu (tahtada görünmez)
const BEH_TIP=['Derse odaklan, birlikte başarırız 💪','Konuşmak için parmak kaldır ✋','Tahtaya bak, öğretmenini dinle 👀','Arkadaşına saygı göster 🤝','Telefon şimdi sadece ders için 📱','Ödevini bu hafta tamamla 📚'];
// bu dersteki yıldızlar (her ders 3 yıldızla başlar)
function behStarsLive(k){let p=0,n=0;H.brows.forEach(r=>{if(r[0]>=(H.gid||0)&&behKey(r[1],r[2],r[3])===k){if(r[4]>0)p++;else n++}});return Math.max(0,Math.min(3,3-n+p))}
function behNotify(s,v,i){
  if(MODE!=='host')return;const p=behPlayer(s);if(!p||!p.online)return;
  const grp=!!(p.members&&p.members.length);
  sendSafe(p.conn,{t:'beh',v,i:i==null?-1:i,n:grp?s.n:'',st:grp?null:behStarsLive(s.k)});
}
// tahtada herkesin önünde kısa övgü (yalnız olumlu notlar)
function bPraise(name,t){
  if(MODE!=='host')return;
  const d=document.createElement('div');d.className='bpr';d.innerHTML='⭐ <span></span><small></small>';d.children[0].textContent=name;d.children[1].textContent=t;
  document.querySelectorAll('.bpr').forEach(x=>x.remove());document.body.appendChild(d);
  beep([[784,.07,'sine',.08],[1047,.12,'sine',.08]]);try{confetti(14)}catch(e){}
  setTimeout(()=>d.remove(),3800);
}
function behDel(i){if(Number.isInteger(i)&&i>=0&&i<H.brows.length){const r=H.brows[i];
  if(r[6]==='to'){const p=behPlayer({k:behKey(r[1],r[2],r[3])});if(p&&p.to>0)p.to--}   // henüz uygulanmadıysa time out da geri alınır
  H.brows.splice(i,1);behChanged();
  {const k=behKey(r[1],r[2],r[3]),p=behPlayer({k});if(p&&p.online&&!(p.members&&p.members.length))sendSafe(p.conn,{t:'bst',st:behStarsLive(k)})}}}
// öğrencinin oynadığı telefon (ortak telefondaysa o grup)
function behPlayer(s){return plist().find(p=>(p.members&&p.members.length)?p.members.some(m=>behKey(m.cls,m.no,m.rn)===s.k):behKey(p.cls,p.no,p.rn||p.name)===s.k)}
const TO_TXT='Time out (1 soru puansız)';
function behTimeout(){
  const s=behList(SIDE.cls).find(x=>x.k===SIDE.sel),p=s&&behPlayer(s);
  if(!p)return;
  p.to=(p.to||0)+1;
  H.brows.push([Date.now(),s.cls,s.no,s.n,-1,TO_TXT,'to']);
  behChanged();toast('⏸ '+s.n+': time out · sıradaki sorudan puan yok');
  behNotify(s,'to');
}
const repScreen=()=>MODE==='host'&&(H.phase==='end'||(H.phase==='mg'&&!!H.solo&&H.mg&&H.mg.ph==='result'));
function behChanged(){
  sideRender();dockUpd();pushBLogSoon();
  {const e=document.querySelector('#side .bh-s.open');if(e)e.scrollIntoView({block:'nearest'})}
  // hazır Excel eskidi (bir dahaki indirmede yeniden hazırlanır); bitiş ekranındaysak öğrenci raporlarındaki övgüleri güncelle
  if(H.rep&&H.rep.st!=='busy'){H.rep=null;repUpd()}
  clearTimeout(H.repT);
  if(repScreen())H.repT=setTimeout(()=>{if(repScreen())repAuto(true)},3000);
}
function pushBLog(){
  clearTimeout(H.bt);
  if(!TQ.code||!window.FBX)return Promise.resolve();
  if(!H.brows.length)return H.bPushed?FBX.del(tp()+'/blogs/'+BKEY).then(()=>FBX.del(tp()+'/lat/blogs/'+BKEY)).catch(()=>{}):Promise.resolve();
  H.bPushed=1;
  return logPut('blogs',BKEY,JSON.stringify(H.brows));
}
function pushBLogSoon(){if(!TQ.code)return;clearTimeout(H.bt);H.bt=setTimeout(pushBLog,1500)}
async function fetchAllBRows(){
  const o=await logSync('blogs');const rows=[];
  Object.keys(o||{}).forEach(g=>{try{JSON.parse(o[g]).forEach(r=>rows.push(r))}catch(e){}});
  return rows;
}

// ===== TAHTA (öğretmen) =====
const H={sub:'',ideas:[],plan:[],menu:null,status:'idle',phase:'home',code:'',peer:null,err:'',players:new Map(),set:{n:15,tm:1,star:1,sfx:1,auto:1,mg:20,adv:0,jk:1},qs:[],qi:-1,q:null,qm:null,T:0,t0:0,timer:null,counts:[],endArm:0,ev:null,conTo:null,roster:{},claims:{},tries:{},rows:[],gid:0,pt:null};
try{Object.assign(H.set,JSON.parse(localStorage.getItem('dr6q.set')||'{}'))}catch(e){}
if(typeof H.set.rd!=='number')H.set.rd=3;if(!(H.set.bg>=0))H.set.bg=0;
const saveSet=()=>{try{localStorage.setItem('dr6q.set',JSON.stringify(H.set))}catch(e){}};
const plist=()=>[...H.players.values()];
const onl=()=>plist().filter(p=>p.online);
const newCode=()=>String(10000+rnd(90000));
const ERRS={network:'Bağlantı sunucusuna ulaşılamadı.','server-error':'Bağlantı sunucusuna ulaşılamadı.','socket-error':'Bağlantı sunucusuna ulaşılamadı.','socket-closed':'Bağlantı sunucusu bağlantıyı kapattı.','browser-incompatible':'Bu tarayıcı desteklenmiyor.',auth:'Tahta için öğretmen girişi gerekiyor. Geri dön, 📋 Öğretmen paneli bölümünden e-posta ve şifrenle giriş yap.'};

function hostStart(){
  H.off=0;H.status='connecting';H.err='';H.phase='home';render();
  H.code=newCode();
  let peer;
  try{peer=new Peer(CODE_PRE+H.code,peerOpts())}catch(e){H.status='error';H.err='Bağlantı kurulamadı.';render();return}
  H.peer=peer;
  clearTimeout(H.conTo);H.conTo=setTimeout(()=>{if(H.status==='connecting'){H.status='error';H.err='Sunucuya 15 saniyede ulaşılamadı. Okul ağı bağlantı sitesini (firebasedatabase.app) engelliyor olabilir.';try{peer.destroy()}catch(e){}render()}},15000);
  peer.on('open',()=>{clearTimeout(H.conTo);H.status='ready';H.phase='lobby';render();wake();loadRoster().then(()=>{if(H.phase==='lobby'&&MODE==='host')render()})});
  peer.on('connection',onConn);
  peer.on('disconnected',()=>{setTimeout(()=>{try{if(H.peer===peer&&!peer.destroyed)peer.reconnect()}catch(e){}},1500)});
  peer.on('error',e=>{
    if(e.type==='unavailable-id'){try{peer.destroy()}catch(x){}hostStart();return}
    if(H.status==='connecting'){clearTimeout(H.conTo);H.status='error';H.err=(ERRS[e.type]||'Bağlantı hatası.')+(e.type==='server-error'||e.type==='socket-error'||e.type==='network'?' Okul ağı bağlantı sitesini (firebasedatabase.app) engelliyor olabilir.':'');render()}
  });
}
function hostStop(){H.off=0;rdStop();clearInterval(H.timer);advStop();mgKill();H.rep=null;H.solo=null;H.soloGid=null;H.quiz=null;clearTimeout(H.conTo);try{H.peer&&H.peer.destroy()}catch(e){}H.peer=null;H.players=new Map();H.status='idle';H.phase='home';H.q=null;render()}

function onConn(c){
  c.on('data',m=>{try{onMsg(c,m)}catch(e){console.warn(e)}});
  c.on('close',()=>dropConn(c));c.on('error',()=>dropConn(c));
}
function dropConn(c){
  let hit=false;
  plist().forEach(p=>{if(p.conn===c){p.online=false;p.conn=null;p.offAt=Date.now();hit=true}});
  if(hit){upd();if(H.phase==='q')checkAll()}
}
function onMsg(c,m){
  if(!m||typeof m!=='object')return;
  if(m.t==='join')return Array.isArray(m.grp)?joinGrp(c,m):join(c,m);
  if(m.t==='vfy')return vfy(c,m);
  const p=plist().find(x=>x.conn===c);if(!p)return;
  if(m.t==='ans'){if(H.phase==='sp')spAns(p,m);else answer(p,m)}
  else if(m.t==='spn'||m.t==='spb')spNav(p,m);
  else if(m.t==='jk')joker(p,m);
  else if(m.t==='emo')hEmo(p,m);
  else if(m.t==='tr')hTr(p,m);
  else if(m.t==='mgc'||m.t==='mgv')mgOnMsg(p,m);
  else if(m.t==='av'){if(avParse(m.a)&&!(p.members&&p.members.length)){p.av=m.a;upd()}}
}
// ---- öğretme ekranı: telefondan ✅ Anladım / ✋ Sorum var (yalnız tahtada görünür, puana etkisi yok) ----
function hTr(p,m){
  if(MODE!=='host'||H.phase!=='teach'||!H.q||H.q.t==='mola'||m.n!==H.qi)return;
  const k=m.k==='ok'||m.k==='q'?m.k:null,was=p.tr;p.tr=k;p.trAt=Date.now();
  if(k==='q'&&was!=='q')beep([[660,.07,'sine',.08],[880,.12,'sine',.08]]);
  trSync();
}
function trSync(){
  const a=$('#trbar'),b=$('#trh');
  if(a)a.outerHTML=trBarHTML();if(b)b.outerHTML=trHandsHTML();
  if(!a&&!b&&H.phase==='teach')render();
}
function trBarHTML(){
  const s=H.q;if(!s||s.t==='mola'||H.off)return '<span id="trbar"></span>';
  const L=onl(),ok=L.filter(p=>p.tr==='ok').length,q=L.filter(p=>p.tr==='q').length;
  return `<span id="trbar" class="trbar"><span class="trp ok" title="Anladım diyenler">✅ ${ok}/${L.length}</span><span class="trp q${q?' on':''}" title="Sorusu olanlar">✋ ${q}</span></span>`;
}
function trHandsHTML(){
  const s=H.q;if(!s||s.t==='mola')return '<div id="trh"></div>';
  const L=onl().filter(p=>p.tr==='q').sort((x,y)=>(x.trAt||0)-(y.trAt||0));
  return `<div id="trh" class="trhd">${L.map(p=>`<button data-a="trclr" data-u="${esc(p.uid)}" title="Cevaplandı: eli indir">✋ ${esc(p.name)}<small>✓ cevaplandı</small></button>`).join('')}</div>`;
}
function trClear(uid){const p=H.players.get(uid);if(!p)return;p.tr=null;sendSafe(p.conn,{t:'trc'});trSync()}
let whoT=0;
function whoSoon(){clearTimeout(whoT);whoT=setTimeout(()=>{if(H.phase!=='lobby')return;const l=onl().map(p=>p.name).slice(0,80);bcast({t:'who',l})},500)}
function hEmo(p,m){
  if(!EMOS.includes(m.e)||H.phase==='q')return;
  const now=Date.now();if(now-(p.eAt||0)<2800)return;p.eAt=now;
  if(MODE!=='host'||document.querySelectorAll('.fe').length>=40)return;
  const d=document.createElement('div');d.className='fe';d.style.left=(80+Math.random()*13)+'vw';d.innerHTML=m.e+'<small></small>';d.lastChild.textContent=p.name;
  document.body.appendChild(d);setTimeout(()=>d.remove(),4200);
}
const cleanName=s=>String(s||'').replace(/[\u0000-\u001f<>&"]/g,'').replace(/\s+/g,' ').trim().slice(0,12);
function chkMem(uid,cls,i,pw){
  if(!CLASSES.includes(cls))return{e:'Sınıfını seç.'};
  const R=H.roster[cls];i=Number(i);const r=R&&R[i];
  if(!Number.isInteger(i)||!r)return{e:'Listede bulunamadı.'};
  const secret=r.pw||r.no||'',key=cls+':'+i;
  if(secret){const tr=H.tries[key]||(H.tries[key]={n:0,u:0});
    if(Date.now()<tr.u)return{e:'Çok fazla deneme. 1 dakika bekle.'};
    if(String(pw||'').trim()!==secret){if(++tr.n>=5){tr.n=0;tr.u=Date.now()+60000}return{e:'Şifre yanlış.'}}
    tr.n=0}
  const cur=H.claims[key];
  if(cur&&cur!==uid&&!secret)return{e:r.n+' başka bir telefonda seçildi. Öğretmene söyle.'};
  return{r,key,i};
}
// Tahtada gerçek isim görünmez: herkes takma adla oynar (raporda gerçek isim kalır).
function nickFor(uid,want,pre){
  const taken=n=>plist().some(x=>x.uid!==uid&&x.name.toLowerCase()===n.toLowerCase());
  const base=cleanName(want);
  if(!base){let k=1,n;do{n=(pre||'Oyuncu')+' '+k++}while(taken(n));return n}
  let nm=base,k=2;while(taken(nm))nm=base.slice(0,10)+' '+k++;
  return nm;
}
function takeOver(key,uid){
  const cur=H.claims[key];if(!cur||cur===uid)return null;
  delete H.claims[key];const old=H.players.get(cur);if(!old)return null;
  if(old.members&&old.members.length>1){const gone=old.members.find(x=>x.key===key);old.members=old.members.filter(x=>x.key!==key);if(gone)sendSafe(old.conn,{t:'drop',cls:gone.cls,rid:gone.rid});old.cls=old.members[0].cls;return null}
  const oc=old.conn;sendSafe(oc,{t:'kick',m:'Başka bir telefonda giriş yapıldı.'});old.conn=null;old.online=false;try{oc&&oc.close()}catch(e){}H.players.delete(cur);return old;
}
function vfy(c,m){
  const uid=String(m.uid||'').slice(0,32);if(!uid)return;
  const x=chkMem(uid,m.cls,m.rid,m.no);
  if(x.e){sendSafe(c,{t:'err',m:x.e,pick:1});return}
  sendSafe(c,{t:'vok',cls:m.cls,rid:x.i,name:x.r.n,no:x.r.no||''});
}
function joinGrp(c,m){
  const uid=String(m.uid||'').slice(0,32);if(!uid)return;
  if(spOutJoin(c,uid))return;
  const seen=new Set(),ms=[];
  for(const x of m.grp.slice(0,6)){
    const r=chkMem(uid,x&&x.cls,x&&x.rid,x&&x.no);
    if(r.e){sendSafe(c,{t:'err',m:r.e});return}
    if(seen.has(r.key))continue;seen.add(r.key);
    ms.push({cls:x.cls,rid:r.i,no:r.r.no||'',rn:r.r.n,key:r.key});
  }
  if(!ms.length){sendSafe(c,{t:'err',m:'Önce en az bir öğrenci ekle.'});return}
  ms.forEach(x=>takeOver(x.key,uid));releaseUid(uid);ms.forEach(x=>{H.claims[x.key]=uid});
  const label=nickFor(uid,m.name,'Takım');
  let p=H.players.get(uid);
  if(p){if(p.conn&&p.conn!==c){const o=p.conn;p.conn=null;try{o.close()}catch(e){}}p.name=label}
  else{
    if(H.players.size>=100){sendSafe(c,{t:'err',m:'Oyun dolu.'});return}
    p={uid,name:label,cls:ms[0].cls,conn:c,online:true,score:0,streak:0,ans:null,last:null,right:0,rid:null,no:'',rn:''};H.players.set(uid,p);
  }
  p.members=ms;p.av='';p.cls=ms[0].cls;p.conn=c;p.online=true;p.rid=null;p.no='';p.rn='';
  sendSafe(c,{t:'ok',name:p.name,cls:p.cls,rid:null,grp:ms.length});
  sendState(p);upd();
  if(H.phase==='lobby')sendSafe(p.conn,{t:'who',l:onl().map(x=>x.name).slice(0,80)});
}
function join(c,m){
  const uid=String(m.uid||'').slice(0,32),cls=m.cls;
  if(spOutJoin(c,uid))return;
  if(!uid||!CLASSES.includes(cls)){sendSafe(c,{t:'err',m:'Sınıfını seç.'});return}
  const R=H.roster[cls];let name,rid=null,no='',rn='';
  if(R&&R.length){
    if(m.rid==null){sendSafe(c,{t:'roster',cls,list:R.map((x,i)=>{const cur=H.claims[cls+':'+i];return{i,n:x.n,no:x.no||'',h:(x.pw||x.no)?1:0,t:(cur&&cur!==uid&&!(x.pw||x.no))?1:0}})});return}
    const i=Number(m.rid),r=R[i];
    if(!Number.isInteger(i)||!r){sendSafe(c,{t:'err',m:'Listede bulunamadı.',pick:1});return}
    const secret=r.pw||r.no||'',key=cls+':'+i,cur=H.claims[key];
    if(secret){
      const tr=H.tries[key]||(H.tries[key]={n:0,u:0});
      if(Date.now()<tr.u){sendSafe(c,{t:'err',m:'Çok fazla deneme. 1 dakika bekle.',pick:1});return}
      if(String(m.no||'').trim()!==secret){if(++tr.n>=5){tr.n=0;tr.u=Date.now()+60000}sendSafe(c,{t:'err',m:'Şifre yanlış.',pick:1});return}
      tr.n=0;
    }
    if(cur&&cur!==uid){
      if(!secret){sendSafe(c,{t:'err',m:'Bu isim başka bir telefonda seçildi. Öğretmene söyle.',pick:1});return}
      const old=takeOver(key,uid);
      if(old&&!H.players.has(uid)){old.uid=uid;H.players.set(uid,old)}
    }
    H.claims[key]=uid;name=cleanName(m.name);rid=i;no=r.no||'';rn=r.n;
  }else{
    if(m.gm){sendSafe(c,{t:'err',m:'Ortak telefon için bu sınıfın öğrenci listesi gerekli.'});return}
    name=cleanName(m.name);
    if(!name){sendSafe(c,{t:'err',m:'Takma adını yaz.'});return}
  }
  let p=H.players.get(uid);
  if(p){
    if(p.conn&&p.conn!==c){const o=p.conn;p.conn=null;try{o.close()}catch(e){}}
    if(rid!=null){if(p.rid!=null&&p.rid!==rid)delete H.claims[p.cls+':'+p.rid];if(name||!p.name)p.name=nickFor(uid,name);p.cls=cls;p.rid=rid;p.no=no;p.rn=rn}
    p.conn=c;p.online=true;p.members=null;if(avParse(m.av))p.av=m.av;
  }else{
    if(H.players.size>=100){sendSafe(c,{t:'err',m:'Oyun dolu.'});return}
    p={uid,name:nickFor(uid,name),cls,conn:c,online:true,score:0,streak:0,ans:null,last:null,right:0,rid,no,rn,av:avParse(m.av)?m.av:''};H.players.set(uid,p);
  }
  sendSafe(c,{t:'ok',name:p.name,cls:p.cls,rid});
  sendState(p);upd();
  if(H.phase==='lobby')sendSafe(p.conn,{t:'who',l:onl().map(x=>x.name).slice(0,80)});
}
function ranked(){
  const a=plist().sort((x,y)=>y.score-x.score||x.name.localeCompare(y.name,'tr'));
  let r=0,pv=null;a.forEach((p,i)=>{if(p.score!==pv){r=i+1;pv=p.score}p.rank=r});return a;
}
function resMsg(p){return{t:'res',ok:!!(p.last&&p.last.ok),pts:p.last?p.last.pts:0,score:p.score,rank:p.rank||1,of:H.players.size,streak:p.streak,ans:!!(p.last&&p.last.answered),right:H.ev?H.ev.f1:'',to:!!(p.last&&p.last.to),info:!!(H.q&&ACTT.has(H.q.t)),el:(H.mode==='hiz'&&p.ans&&p.last&&p.last.ok&&p.ans.el!=null)?Math.round(p.ans.el*10)/10:null}}
function sendState(p){
  sendSafe(p.conn,{t:'bg',c:H.set.bg});
  if(H.phase==='lobby'||H.phase==='resume')sendSafe(p.conn,{t:'lobby'});
  else if(H.phase==='q'&&H.rd)sendSafe(p.conn,rdMsg(Math.max(300,H.rdEnd-Date.now())));
  else if(H.phase==='q'){
    const left=Math.max(0,H.T-(Date.now()-H.t0)/1000);
    if(H.sub==='vote'){sendSafe(p.conn,voteMsg(left));if(p.voted)sendSafe(p.conn,{t:'got'})}
    else{sendSafe(p.conn,Object.assign({},phoneQ(H.qm),{left},qExtra(p)));if(p.ans)sendSafe(p.conn,{t:'got'})}}
  else if(H.phase==='rev'){ranked();sendSafe(p.conn,resMsg(p))}
  else if(H.phase==='end'){ranked();sendSafe(p.conn,{t:'end',score:p.score,rank:p.rank,of:H.players.size,sum:H.mode==='solo'?null:sumMine(p)})}
  else if(H.phase==='mg')mgSync(p);
  else if(H.phase==='teach')sendSafe(p.conn,teachMsg());
  else if(H.phase==='x2')sendSafe(p.conn,{t:'x2',de:x2De()});
  else if(H.phase==='sp')spSend(p);
}
const bcast=m=>plist().forEach(p=>p.online&&sendSafe(p.conn,m));

// ---- oyun akışı ----
// Puan: hızlı cevap ödüllendirilmez. Doğru cevap PTS, üst üste doğrularda küçük seri bonusu.
const PTS=100;
const streakBonus=n=>n>=2?Math.min(n-1,5)*10:0;
// Hız yarışı türünde: doğru cevap 500 + kalan süreye göre 500'e kadar hız bonusu (seri bonusu yok)
const ptsBase=p=>H.mode==='hiz'?Math.round(500+500*Math.max(0,1-((p.ans&&p.ans.el)||0)/Math.max(1,H.T))):PTS;
const ptsBonus=p=>H.mode==='hiz'?0:streakBonus(p.streak);
// Jokerler (oyun başına birer hak): h = yarı yarıya (iki yanlış şık elenir), d = çift cevap (iki şık seçilir)
const jkElig=q=>!!q&&H.set.jk>0&&!NEWT.has(q.t)&&q.t!=='tf'&&q.t!=='multi'&&!q.anss&&optVals(q).length>=3;
const jkOf=p=>p.jk||(p.jk={h:1,d:1});
const jkInfo=p=>jkElig(H.q)?{jk:{h:jkOf(p).h,d:jkOf(p).d},jq:p.jq||null}:{};
const qExtra=p=>Object.assign({},jkInfo(p),p.toNow?{to:1}:{});
const jkSend=p=>sendSafe(p.conn,{t:'jk',n:H.qi,jk:{h:jkOf(p).h,d:jkOf(p).d},jq:p.jq||null});
function joker(p,m){
  const q=H.q;
  if(H.phase!=='q'||m.n!==H.qi||H.sub==='vote'||H.rd||!jkElig(q))return;
  if(p.ans||p.jq)return jkSend(p);
  const J=jkOf(p),v=optVals(q);
  if(m.k==='h'&&J.h>0){
    const ci=correctIdx();if(ci<0)return;
    const wrong=shuffle(v.map((x,i)=>i).filter(i=>i!==ci));
    p.jq={k:'h',hide:wrong.slice(0,v.length-2).sort()};J.h--;
  }else if(m.k==='d'&&J.d>0){p.jq={k:'d',first:null};J.d--}
  jkSend(p);
}
function qMsg(q){
  if(q.c)return qMsgC(q);
  const it=ITEMS[q.id]||{},m={t:'q',n:H.qi,N:H.qs.length,ty:q.t,T:H.T,star:!!q.star,tag:TAG[q.t],lv:q.lv};
  const A=id=>artSplit(ITEMS[id],sd(ITEMS[id]));
  switch(q.t){
    case'mean':m.pr=artSplit(it,sd(it));m.opts=q.opts.map(id=>({w:ITEMS[id].tsx}));break;
    case'rev':m.pr={w:it.tsx};m.opts=q.opts.map(A);break;
    case'pic':m.pr={w:it.pe,big:1};m.opts=q.opts.map(A);break;
    case'cloze':m.pr={w:it.ex[0].replace(wordRe(it.k),'_____')};if(!q.star&&q.lv<=2)m.sub=it.ex[1];m.opts=q.opts.map(w=>({w}));break;
    case'listen':m.pr={w:'🔊',big:1};m.sub=q.m==='w'?'Duyduğun kelime hangisi?':'Duyduğun cümlenin Türkçesi hangisi?';m.tag=q.m==='w'?'🔊 Dinle: Hangisini duydun?':'🔊 Dinle: Türkçesi hangisi?';m.opts=q.m==='w'?q.opts.map(A):q.opts.map(id=>({w:ITEMS[id].tsx}));break;
    case'art':m.pr={w:it.noun};m.sub='der · die · das?';m.opts=['der','die','das'].map(w=>({w,c:w}));break;
    case'tf':m.pr=artSplit(it,sd(it));m.sub='= '+q.shown;m.opts=[{w:'✔ DOĞRU',c:'t'},{w:'✘ YANLIŞ',c:'f'}];break;
    case'odd':m.pr={w:'Üçü aynı gruptan, biri farklı!'};m.opts=q.opts.map(A);break;
    case'order':m.pr={w:it.ex[1]};m.sub='Almanca cümleyi kur';m.toks=q.toks.map(t=>({i:t.i,w:t.w}));break;
    case'scramble':m.pr={w:it.tsx};m.sub=`${q.word.length} harf`+(it.noun?' · '+(it.art==='pl'?'çoğul':'isim'):'');m.lets=q.letters.map(t=>({i:t.i,c:t.c}));break;
    case'type':m.pr={w:it.tp||it.tsx};m.sub=q.m==='n'?'Artikeli seç, sonra kelimeyi yaz':'Almancasını yaz';m.m=q.m;break;
    case'typec':m.pr={w:it.ex[0].replace(wordRe(q.w),'_____')};m.sub=it.ex[1];break;
    case'slider':m.pr={w:q.key};m.sub=q.gl;m.min=q.min;m.max=q.max;m.step=q.step;break;
    case'pin':{const pi=ITEMS[q.id];m.pr=artSplit(pi,sd(pi));m.sub='Resimde bul ve dokun 👆';m.scene=q.scene;break}
    case'poll':m.pr={w:q.q};m.sub=(q.gs!=null?q.gs:(/^b\d+$/.test(q.g||'')?'':q.g));m.opts=q.o.map((w,i)=>q.oi&&q.oi[i]?{w,img:q.oi[i]}:{w});break;   // q.oi: şık resimleri (ör. pil ölçeği)
    case'cloud':case'open':case'brain':m.pr={w:q.q};m.sub=(q.gs!=null?q.gs:(/^b\d+$/.test(q.g||'')?'':q.g));break;
    case'scale':m.pr={w:q.q};m.sub=(q.gs!=null?q.gs:(/^b\d+$/.test(q.g||'')?'':q.g));m.lo=q.lo;m.hi=q.hi;break;
    case'nps':m.pr={w:q.q};m.sub=(q.gs!=null?q.gs:(/^b\d+$/.test(q.g||'')?'':q.g));m.lo=q.lo;m.hi=q.hi;break;
    case'drop':m.pr={w:q.q};m.sub=(q.gs!=null?q.gs:(/^b\d+$/.test(q.g||'')?'':q.g));m.scene=q.scene;break;
  }
  if(TAGN[q.t])m.tag=TAGN[q.t];
  if(ACTT.has(q.t))m.act=1;
  return qFin(q,m);
}
const timeFor=q=>Math.round((q.T||TIME[q.t]||15)*[.7,1,1.5][H.set.tm]);
function pickN(all,n){
  const L=all.length;if(L<=n)return all;
  const idx=[];for(let k=0;k<n;k++)idx.push(Math.round(k*(L-1)/(n-1)));
  for(let k=1;k<n;k++){
    if(all[idx[k]].t!==all[idx[k-1]].t)continue;
    for(const d of [1,-1,2,-2]){
      const j=idx[k]+d;
      if(j<=idx[k-1]||j>=L||(k<n-1&&j>=idx[k+1]))continue;
      if(all[j].t===all[idx[k-1]].t||(k<n-1&&all[j].t===all[idx[k+1]].t))continue;
      idx[k]=j;break;
    }
  }
  return idx.map(i=>all[i]);
}
function startGame(){
  gsClear();H.gid=Date.now();H.rows=[];H.fxQ=-9;H.lbQ=-9;H.mrows=[];H.mgAll=new Map();H.mgN=0;mgKill();H.rep=null;
  if(!onl().length&&!H.off)return;H.mgT0=Date.now();
  ST.set.star=H.set.star?2:0;ST.set.sfx=H.set.sfx;
  let base=H.quiz&&typeof H.quiz.build==='function'?H.quiz.build(H.set.n):pickN(buildLadder(),H.set.n);
  if(H.off){base=offSteps(base);H.offKey=[]}
  const auto=[];if(H.set.auto&&!(H.quiz&&typeof H.quiz.build==='function')){const k=H.set.n>=20?2:1;for(let i=0;i<k;i++){auto.push(mkSlider());auto.push(mkPin())}}
  const ex=[];const pl=H.plan.slice(),au=shuffle(auto);while(pl.length||au.length){if(pl.length)ex.push(pl.shift());if(au.length)ex.push(au.shift())}
  H.qs=[];let bi=0;const m=ex.length;
  for(let j=0;j<=m;j++){const upto=j===m?base.length:Math.round((j+1)*base.length/(m+1));while(bi<upto)H.qs.push(base[bi++]);if(j<m)H.qs.push(ex[j])}
  plist().forEach(p=>{p.score=0;p.streak=0;p.ans=null;p.last=null;p.right=0;p.jk={h:1,d:1};p.jq=null});
  if(!H.off)x2Mark();
  H.qi=-1;nextQ();
}
// okuma anı: soru önce tek başına görünür (tahtada ve telefonda), süre işlemez; sonra şıklar gelir ve süre başlar
const rdMs=q=>(H.set.rd>0&&!H.off&&isQ(q)&&!ACTT.has(q.t)&&q.t!=='listen')?H.set.rd*1000:0;
const rdMsg=ms=>{const m=H.qm;return{t:'rd',n:m.n,k:m.k,N:m.N,tag:m.tag,pr:phoneQ(m).pr,sub:m.sub||'',x2:m.x2?1:0,ms}};
function rdStop(){clearTimeout(H.rdT);H.rdT=null;H.rd=false;H.rdGo=null}
function nextQ(){
  rdStop();
  H.qi++;
  if(H.qi>=H.qs.length)return endGame();
  if(STEPT.has(H.qs[H.qi].t))return stepShow();
  if(H.qs[H.qi].x2&&H.x2At!==H.qi)return x2Show();
  H.q=H.qs[H.qi];H.T=timeFor(H.q);H.qm=qMsg(H.q);H.ev=null;H.counts=[];H.sub=H.q.t==='brain'?'collect':'';H.ideas=[];H.menu=null;
  advStop();
  plist().forEach(p=>{p.ans=null;p.last=null;p.voted=false;p.votes=null;p.jq=null});
  H.phase='q';H.t0=Date.now();
  // time out: öğretmenin verdiği ceza, sıradaki puanlı soruda geçerli (cevaplar ama puan almaz)
  {const sc=!ACTT.has(H.q.t);plist().forEach(p=>{p.toNow=!!(sc&&p.to>0);if(p.toNow)p.to--})}
  const qi=H.qi,go=()=>{
    if(H.phase!=='q'||H.qi!==qi)return;
    rdStop();H.t0=Date.now();
    plist().forEach(p=>p.online&&sendSafe(p.conn,Object.assign({},phoneQ(H.qm),{left:H.T},qExtra(p))));
    render();
    if(H.q.t==='listen')say(H.q.c?H.q.c.hear:sayText(ITEMS[H.q.id]));
    clearInterval(H.timer);H.timer=setInterval(tick,150);
  };
  const ms=rdMs(H.q);
  if(!ms)return go();
  clearInterval(H.timer);H.rd=true;H.rdEnd=Date.now()+ms;H.rdGo=go;
  bcast(rdMsg(ms));render();
  H.rdT=setTimeout(go,ms);
}
function tick(){
  if(H.phase!=='q'||H.rd)return;
  const left=H.T-(Date.now()-H.t0)/1000;
  const b=$('#tbar'),n=$('#tnum');
  if(b)b.style.width=Math.max(0,left/H.T*100)+'%';
  if(n)n.textContent=Math.max(0,Math.ceil(left));
  if(b&&left<5)b.classList.add('lo');
  if(n&&left<5)n.classList.add('lo');
  if(left<=0)reveal();
}
function answer(p,m){
  const q=H.q;
  if(H.phase!=='q'||m.n!==H.qi||H.rd)return;
  if(H.sub==='vote')return voteAns(p,m);
  if(p.ans)return;
  if(NEWT.has(q.t))return answerNew(p,m);
  const ui={},v=optVals(q);let raw=null;
  if(q.t==='multi'){if(!Array.isArray(m.is)||m.is.length>v.length||m.is.some(x=>!Number.isInteger(x)||x<0||x>=v.length))return;ui.is=[...new Set(m.is)].sort((a,b)=>a-b)}
  else if(q.t==='pair'){const n=q.L.length;if(!Array.isArray(m.pm)||m.pm.length!==n||m.pm.some(x=>!Number.isInteger(x)||x<0||x>=n)||new Set(m.pm).size!==n)return;ui.pm=m.pm}
  else if(['mean','rev','pic','listen','odd','cloze','art','tf'].includes(q.t)){
    const jq=p.jq;
    if(jq&&jq.k==='d'&&m.part){jq.first=Number.isInteger(m.i)&&m.i>=0&&m.i<v.length?m.i:null;return}   // çift cevap: ilk seçim, henüz cevap sayılmaz
    if(!Number.isInteger(m.i)||m.i<0||m.i>=v.length)return;
    if(jq&&jq.k==='h'&&jq.hide.includes(m.i))return;   // yarı yarıya ile elenmiş şık
    ui.sel=v[m.i];raw=m.i;
    if(jq&&jq.k==='d'&&Number.isInteger(m.i2)&&m.i2>=0&&m.i2<v.length&&m.i2!==m.i){
      // çift cevap: iki şıktan biri doğruysa doğru sayılır
      const u2={sel:v[m.i2]},ok=evalQ(q,ui).ok||evalQ(q,u2).ok;
      p.ans={ok,el:Math.min(H.T,(Date.now()-H.t0)/1000),i:raw,i2:m.i2,g:givenOf(q,ui)+' / '+givenOf(q,u2)};
      sendSafe(p.conn,{t:'got'});upd();checkAll();return;
    }
  }else if(q.t==='order'||q.t==='scramble'){
    const tot=(q.toks||q.letters).length;
    if(!Array.isArray(m.ch)||m.ch.length>tot||m.ch.some(x=>!Number.isInteger(x)||x<0||x>=tot)||new Set(m.ch).size!==m.ch.length)return;
    ui.chosen=m.ch;
  }else{
    ui.text=String(m.text||'').slice(0,40);ui.art=['der','die','das'].includes(m.art)?m.art:null;
  }
  const ev=evalQ(q,ui);
  p.ans={ok:ev.ok,el:Math.min(H.T,(Date.now()-H.t0)/1000),i:raw,g:givenOf(q,ui)};if(ui.is)p.ans.is=ui.is;
  sendSafe(p.conn,{t:'got'});
  upd();checkAll();
}
function checkAll(){
  if(H.phase!=='q')return;
  const o=onl();
  if(o.length&&o.every(p=>H.sub==='vote'?p.voted:p.ans)&&!H.allT){H.allT=setTimeout(()=>{H.allT=null;reveal()},700)}
}
function wrongUi(q){
  if(q.t==='multi')return{is:[]};
  if(q.t==='pair')return{pm:[]};
  if(q.t==='tf')return{sel:q.truth?'f':'t'};
  if(q.t==='order'||q.t==='scramble')return{chosen:[]};
  if(q.t==='type'||q.t==='typec')return{text:'',art:null};
  return{sel:null};
}
function reveal(){
  if(H.phase!=='q')return;
  rdStop();clearInterval(H.timer);clearTimeout(H.allT);H.allT=null;
  const q=H.q;
  if(q.t==='brain'&&H.sub==='collect'&&startVote())return;
  H.phase='rev';H.revAt=Date.now();if(!H.off)advArm();
  if(NEWT.has(q.t))return revealNew(q);
  H.ev=evalQ(q,wrongUi(q));
  if(H.off)offNote(q);
  const ov=optVals(q),nOpt=ov.length;H.counts=Array(nOpt).fill(0);
  plist().forEach(p=>{
    // çift cevap jokerinde tek şık seçip süreyi dolduran: o tek şık cevabı sayılır
    const j=p.jq;if(!p.ans&&j&&j.k==='d'&&j.first!=null&&j.first<nOpt){const ui={sel:ov[j.first]};p.ans={ok:evalQ(q,ui).ok,el:H.T,i:j.first,g:givenOf(q,ui)}}
    if(p.ans&&p.ans.i!=null&&p.ans.i<nOpt)H.counts[p.ans.i]++;
    if(p.ans&&p.ans.i2!=null&&p.ans.i2<nOpt)H.counts[p.ans.i2]++;
    if(p.ans&&p.ans.is)p.ans.is.forEach(k=>{if(k<nOpt)H.counts[k]++});
    // puan hıza bağlı değil: her doğru cevap aynı puan + seri bonusu
    if(p.ans&&p.ans.ok){p.streak++;p.right++;p.last={ok:true,pts:ptsBase(p)+ptsBonus(p),answered:true}}
    else{p.streak=0;p.last={ok:false,pts:0,answered:!!p.ans}}
    if(p.toNow){p.last.pts=0;p.last.to=1}if(q.np)p.last.pts=0;
    if(q.x2)p.last.pts*=2;p.ps=p.score;p.score+=p.last.pts;
  });
  ranked();
  if(!H.off)logQ(q);
  plist().forEach(p=>p.online&&sendSafe(p.conn,resMsg(p)));
  render();
  beep(SND.ok);
  if(H.ev.say)setTimeout(()=>{if(H.phase==='rev')say(H.ev.say)},500);
}
function endGame(){
  if(H.phase==='mg'&&H.mg){if(H.mg.ph==='play'){try{mgFinish()}catch(e){console.warn(e)}}mgKill()}
  rdStop();clearInterval(H.timer);advStop();H.phase='end';ranked();gsClear();
  if(H.off){H.rep=null;render();beep(SND.win);confetti();return}
  pushLog();
  H.rep=null;repAuto();
  plist().forEach(p=>p.online&&sendSafe(p.conn,H.mode==='solo'?spDoneMsg(p,1):{t:'end',score:p.score,rank:p.rank,of:H.players.size,sum:sumMine(p)}));
  render();beep(SND.win);confetti();
}
function toLobby(){
  gsClear();rdStop();mgKill();advStop();H.rep=null;H.phase='lobby';H.q=null;plist().forEach(p=>{p.score=0;p.streak=0;p.ans=null;p.last=null;p.right=0});
  plist().filter(p=>!p.online).forEach(p=>{releaseUid(p.uid);H.players.delete(p.uid)});
  bcast({t:'lobby'});render();
}

// ---- yeni türler: cevap alma / sonuç ----
function answerNew(p,m){
  const q=H.q,el=Math.min(H.T,(Date.now()-H.t0)/1000);
  const num=x=>Number.isFinite(Number(x))?Number(x):null;
  switch(q.t){
    case'slider':{let v=num(m.v);if(v==null)return;v=Math.min(q.max,Math.max(q.min,Math.round(v/q.step)*q.step));
      const d=Math.abs(v-q.ans),spread=Math.max(2,Math.round((q.max-q.min)*.2)),ratio=d<=q.tol?1:Math.max(0,1-d/spread);
      p.ans={v,ok:ratio===1,ratio,el,g:String(v)};break}
    case'pin':{const x=num(m.x),y=num(m.y);if(x==null||y==null)return;const cx=Math.min(100,Math.max(0,x)),cy=Math.min(60,Math.max(0,y));
      const d=Math.hypot(cx-q.tx,cy-q.ty),ok=d<=q.R;p.ans={x:cx,y:cy,ok,ratio:ok?1:0,el};break}
    case'drop':{const x=num(m.x),y=num(m.y);if(x==null||y==null)return;p.ans={x:Math.min(100,Math.max(0,x)),y:Math.min(60,Math.max(0,y)),el};break}
    case'poll':if(!Number.isInteger(m.i)||m.i<0||m.i>=q.o.length)return;p.ans={i:m.i,el};break;
    case'scale':{const v=num(m.v);if(!Number.isInteger(v)||v<1||v>5)return;p.ans={v,el};break}
    case'nps':{const v=num(m.v);if(!Number.isInteger(v)||v<0||v>10)return;p.ans={v,el};break}
    case'open':{const t=cleanTxt(m.text,140);if(!t)return;p.ans={text:t,el};break}
    case'cloud':case'brain':{
      if(!Array.isArray(m.words))return;const n=q.t==='cloud'?20:40;
      const w=m.words.slice(0,3).map(x=>cleanTxt(x,n)).filter(Boolean);if(!w.length)return;p.ans={words:w,el};break}
  }
  if(!p.ans)return;
  sendSafe(p.conn,{t:'got'});upd();checkAll();
}
function startVote(){
  const seen=new Set(),ideas=[];
  plist().forEach(p=>{if(p.ans&&p.ans.words)p.ans.words.forEach(w=>{const k=w.toLocaleLowerCase('tr');if(!seen.has(k)){seen.add(k);ideas.push({id:0,text:w,uid:p.uid,v:0})}})});
  if(!ideas.length)return false;
  H.ideas=shuffle(ideas).slice(0,16).map((x,i)=>Object.assign(x,{id:i}));
  H.sub='vote';H.T=30;H.t0=Date.now();
  plist().forEach(p=>{p.voted=false;p.votes=null});
  bcast(voteMsg(H.T));
  render();
  clearInterval(H.timer);H.timer=setInterval(tick,150);
  return true;
}
const voteMsg=left=>({t:'vote',n:H.qi,N:H.qs.length,T:30,left,max:3,ideas:H.ideas.map(x=>({id:x.id,text:x.text,uid:x.uid}))});
function voteAns(p,m){
  if(p.voted||!Array.isArray(m.ids))return;
  const ids=[...new Set(m.ids)].filter(i=>Number.isInteger(i)&&H.ideas[i]&&H.ideas[i].uid!==p.uid).slice(0,3);
  p.voted=true;p.votes=ids;sendSafe(p.conn,{t:'got'});upd();checkAll();
}
function revealNew(q){
  const scored=q.t==='slider'||q.t==='pin';
  H.ev={f1:'',f2:'',say:''};H.counts=[];
  if(q.t==='slider')H.ev.f1=(isDe()?'✔ ':'Doğrusu: ')+(q.fa||q.ans);
  if(q.t==='pin'&&q.c){H.ev.f1=(isDe()?'✔ ':'Doğrusu: ')+q.c.f1}else if(q.t==='pin'){const it=ITEMS[q.id];H.ev.f1='Doğrusu: '+clean(it.de);H.ev.say=sayText(it)}
  if(q.t==='poll'){H.counts=q.o.map(()=>0);plist().forEach(p=>{if(p.ans)H.counts[p.ans.i]++})}
  if(q.t==='brain')plist().forEach(p=>{(p.votes||[]).forEach(i=>{if(H.ideas[i])H.ideas[i].v++})});
  plist().forEach(p=>{
    if(scored){
      const a=p.ans;
      if(a&&a.ratio>0){
        if(a.ok){p.streak++;p.right++}else p.streak=0;
        p.last={ok:a.ok,pts:Math.round(ptsBase(p)*a.ratio)+(a.ok?ptsBonus(p):0),answered:true};
      }else{p.streak=0;p.last={ok:false,pts:0,answered:!!a}}
      if(p.toNow){p.last.pts=0;p.last.to=1}if(q.np)p.last.pts=0;
      if(q.x2)p.last.pts*=2;p.ps=p.score;p.score+=p.last.pts;
    }else p.last={ok:true,pts:0,answered:!!p.ans};
  });
  ranked();
  if(scored)logQ(q);
  plist().forEach(p=>p.online&&sendSafe(p.conn,resMsg(p)));
  render();beep(SND.ok);
  if(H.ev.say)setTimeout(()=>{if(H.phase==='rev')say(H.ev.say)},500);
}
// ---- etkinlik ekleme ----
function addAct(spec){
  if(H.menu&&H.menu.where==='next'&&H.phase==='rev'){H.qs.splice(H.qi+1,0,spec);H.menu=null;render();toast('Sıradaki soru: '+specName(spec));return}
  H.plan.push(spec);H.menu=null;render();
}

// ===== TAHTA görünümleri =====
let MODE=QS.get('k')?'play':'home';
function confetti(n,sm){
  const E=['🎉','⭐','✨','🎊','🏆','🌟'];
  for(let i=0;i<(n||40);i++){const s=document.createElement('span');s.className='cf';s.textContent=pickOne(E);s.style.left=Math.random()*100+'vw';s.style.animationDuration=(2.2+Math.random()*2.2)+'s';s.style.animationDelay=(Math.random()*.8)+'s';s.style.fontSize=(sm?(.8+Math.random()*.9):(2+Math.random()*2))+'rem';document.body.appendChild(s);setTimeout(()=>s.remove(),6000)}
}
function render(){
  const wide=innerWidth>innerHeight*1.1;
  document.documentElement.className=((MODE==='host'||(MODE==='home'&&wide))?'host':'play')+((MODE==='home'&&!TPN.on)?' bgi':'');
  const app=$('#app');
  app.style.overflowY=(MODE==='home'||(MODE==='host'&&LIB.pv&&H.phase==='lobby'))?'auto':'';
  app.innerHTML=MODE==='play'?playHTML():(MODE==='home'?homeHTML():hostHTML()+menuHTML());
  if(MODE==='play')afterPlay();
  if(MODE==='host')gsTick();
  else if(MODE==='home'){const g=gsOfferHTML();if(g)app.insertAdjacentHTML('beforeend',g)}
  try{bgApply()}catch(e){}
  try{routeSync()}catch(e){}
  try{dshAfter()}catch(e){}
  {const pw=$('#tpw');if(pw)pw.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const b=document.querySelector('[data-a="tlogin"]');if(b)b.click()}}}
  {const hp=$('#hp'),hn=$('#hn');if(hp)hp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const b=document.querySelector('[data-a="hwlogin"]');if(b&&!b.disabled)b.click()}};if(hn&&hp)hn.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();hp.removeAttribute('readonly');hp.focus()}}}
  if(MODE==='host'&&H.phase==='rev'&&H.q&&!ACTT.has(H.q.t))lbAnim();
  sideSync();
  if(MODE==='host'&&H.phase==='rev'&&H.fxQ!==H.qi){H.fxQ=H.qi;const a=plist().filter(p=>p.ans),ok=a.filter(p=>p.last&&p.last.ok).length;if(a.length>=2&&ok/a.length>=.7)confetti(22)}
}
function homeHTML(){
  if(TPN.on)return teacherHTML();
  if(CHG.on&&(!AUTH.secure||AUTH.teacher))return chGalleryHTML();
  if(GATE.pend)return `<div class="center"><div class="spin"></div></div>`;
  if(stuView())return stuHTML();
  if(LIB.pv)return pvHTML();
  if(LIB.ms&&LIB.qd)return msHTML();
  if(LIB.qd)return qdHTML();
  if(LIB.open&&!folderOf(LIB.open))LIB.open=null;
  if(LIB.open)return dshOn()?dshShell(dshFolder(LIB.open)):folderHTML(LIB.open);
  if(dshOn())return dshShell(dshBody());
  return `<div class="home${(!AUTH.secure||AUTH.teacher)?' th':''}"><div class="brand">${logoImg('lg')}<div class="t"><b>${APP_NAME}</b></div></div>
  ${libHTML()}
  ${(!AUTH.secure||AUTH.teacher)?`<div class="hbar"><button class="btn ghost oz-hb" data-a="lopen" data-f="olustur">✏️ Oluştur</button><button class="btn ghost" data-a="tpanel">⚙️ Ayarlar</button>${AUTH.secure?`<button class="btn ghost${Date.now()-TPN.armOut<4000?' warn':''}" data-a="hout">${Date.now()-TPN.armOut<4000?'Emin misin? Tekrar bas':'🚪 Çıkış'}</button>`:''}</div>`:''}</div>`;
}
function hostHTML(){
  if(H.phase==='resume')return gsResumeHTML();
  const ofb=H.quiz&&H.quiz.off?`<button class="btn y" data-a="offstart">📝 Telefonsuz başlat</button>`:'';
  if(H.status==='connecting')return `<div class="center"><div class="spin"></div><div class="big2">Bağlanıyor…</div><div class="row"><button class="btn ghost" data-a="stop">← Geri</button></div></div>`;
  if(H.status==='error')return `<div class="center"><div class="em2">📡</div><div class="big2">Bağlanamadı</div><div class="msg2">${esc(H.err)}</div><div class="row"><button class="btn go" data-a="hoststart">Tekrar dene</button>${ofb}<button class="btn ghost" data-a="stop">Geri</button></div></div>`;
  if(LIB.pv&&H.phase==='lobby')return pvHTML();
  switch(H.phase){case'lobby':return lobbyHTML();case'q':return H.off?offQHTML():qHTML();case'teach':return teachHTML();case'x2':return x2HTML();case'rev':return H.off?offRevHTML():revHTML();case'end':return H.off?offEndHTML():(H.mode==='solo'?spEndHTML():endHTML());case'sp':return spHTML();case'mg':return mgHTML()}
  return '';
}
const planHTML=()=>H.plan.length?H.plan.map((x,i)=>`<span class="pl">${esc(specName(x))}<b data-a="planx" data-i="${i}">✕</b></span>`).join(''):'<span class="pl0">Henüz yok</span>';
const joinUrl=()=>location.origin+location.pathname+'?k='+H.code;
const rosterCls=()=>{const n=H.players.size;return n>30?' xs':(n>21?' sm':'')};
function rosterHTML(){
  const a=plist();
  if(!a.length)return `<div class="empty l2-e">Katılan öğrenciler burada görünecek…</div>`;
  return a.map(p=>`<span class="pt2${p.online?'':' off'}"><span class="pt2-a">${avImg(p.av)}</span><b>${esc(p.name)}</b><i>${p.cls}</i><u class="x" data-a="kick" data-u="${esc(p.uid)}" title="Oyundan çıkar">✕</u></span>`).join('');
}
function seg(label,k,vals,cur){return `<div class="seg"><span class="sl">${label}</span>${vals.map(([v,t])=>`<button class="sb${cur==v?' on':''}" data-a="set" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`}
function lobbyHTML(){
  const file=location.protocol==='file:';
  const url=(location.host+location.pathname.replace(/index\.html$/,'')).replace(/\/$/,'');
  const on=onl().length,solo=H.solo?mgGet(H.solo):null,gm=gmOf(H.mode);
  const title=solo?solo.e+' '+solo.n:(TOPICN||'Tüm konular · karışık');
  return `<div class="lob2">
  <div class="l2-top">
    <div class="l2-join"><div class="l2-s">Telefonundan katıl</div><div class="l2-url">${esc(url)}</div><div class="l2-s2">kodu yaz ya da QR kodu okut</div></div>
    <div class="l2-pin"><small>Oyun kodu</small><b>${H.code}</b></div>
    ${file?`<div class="warn">⚠ Bu sayfa bilgisayardaki dosyadan açıldı. Öğrencilerin bağlanabilmesi için sayfayı internetten açın.</div>`:`<div class="l2-qr">${qrSvg(joinUrl())}</div>`}
  </div>
  <div class="l2-body">
    <div class="l2-mid">
      <div class="l2-bar"><span class="tchip">${esc(title)}</span>${solo?'':`<span class="tchip m">${gm.e} ${esc(gm.n)}</span>`}<span class="sp"></span><span class="l2-cnt">👥 <b id="pc">${H.players.size}</b></span></div>
      <div class="roster${rosterCls()}" id="roster">${rosterHTML()}</div>
      <div class="rinfo">${esc(rosterInfo())}</div>
      ${solo?`<div class="solonote">${esc(solo.t||solo.d||'')}</div>`:''}
    </div>
    <div class="l2-side">
      <button class="btn go" data-a="${solo?'msolo':'start'}" id="gob"${on?'':' disabled'}>${solo?'Oyunu başlat ▶':'Başlat ▶'}</button>
      <button class="l2-t${SIDE.open==='gear'?' on':''}" data-a="gear">⚙️ Ayarlar</button>
      <button class="l2-t" data-a="full">⛶ Tam ekran</button>
      <button class="l2-t${SIDE.open==='beh'?' on':''}" data-a="beh">👥 Davranış notu</button>
      ${!solo&&H.quiz&&typeof H.quiz.build==='function'?`<button class="l2-t" data-a="pvopen">👁 Önizleme</button>`:''}
      <span class="sp"></span>
      <button class="l2-t" data-a="stop">← Geri</button>
    </div>
  </div></div>`;
}
function cardHTML(m){
  const o=m.pr;
  const main=prImgH(o)+(((o.img||o.im)&&!o.w)?'':(o.svg?picH(o):o.big?(m.ty==='listen'?`<button class="qm emo hearb" data-a="hearq" title="Dinle">${esc(o.w)}</button>`:`<div class="qm emo">${esc(o.w)}</div>`)+`${t2H(o)}`:`<div class="qm ${sizeCls(o.w+(o.a?' '+o.a:''))}">${pw(o)}</div>`));
  return `<div class="qcard"><span class="qtag">${esc(m.tag)}</span>${m.x2?`<span class="x2b">×2</span>`:''}${m.star?`<span class="starb">⭐ Yeni kelime · Hocaya sorun!</span>`:''}${main}${m.sub?`<div class="qs">${esc(m.sub)}</div>`:''}</div>`;
}
const correctIdx=()=>{const q=H.q,v=optVals(q);return v.indexOf(q.t==='tf'?(q.truth?'t':'f'):q.ans)};
const okSet=()=>{const q=H.q;if(!q)return new Set();const v=optVals(q);if(q.ansI)return new Set(q.ansI);if(q.anss)return new Set(q.anss.map(a=>v.indexOf(a)).filter(i=>i>=0));const c=correctIdx();return new Set(c>=0?[c]:[])};
function bOptsHTML(m,rev){
  if(m.L)return bPairHTML(m,rev);
  if(NEWT.has(m.ty)&&!m.opts)return rev?'':bNewHTML(m);
  if(m.opts){
    const oks=rev?okSet():new Set();
    const cols=(m.opts.length===3||m.opts.length>4)?' c3':(m.opts.length===2?' c2':'');
    return `<div class="bopts${cols}">`+m.opts.map((o,i)=>{
      const cls=m.ty==='art'?`art ${o.c}`:(m.ty==='tf'?`tf ${o.c}`:'k'+i);
      const st=rev?(oks.has(i)?' ok':' dim'):'';
      const lt=(m.ty==='art'||m.ty==='tf')?'':`<b class="lt">${LET[i]}</b>`;
      return `<div class="bo ${cls}${st}">${lt}<span>${m.ty==='art'?esc(o.w):lbl(o)}</span>${rev?`<em>${H.counts[i]||0}</em>`:''}</div>`;
    }).join('')+`</div>`;
  }
  if(m.toks)return `<div class="btoks">${m.toks.map(t=>`<span class="btok">${esc(t.w)}</span>`).join('')}</div>`;
  if(m.lets)return `<div class="btoks">${m.lets.map(t=>`<span class="btok lt">${esc(t.c)}</span>`).join('')}</div>`;
  return rev?'':`<div class="typehint">${H.off?'✍️ Schreib das Wort ins Heft':'✍️ Cevabı telefonuna yaz'}</div>`;
}
const LET=['A','B','C','D','E','F'];
const ansTxt=()=>`✋ ${onl().filter(p=>H.sub==='vote'?p.voted:p.ans).length}/${onl().length}`;
function revFoot(nextLbl){
  const due=mgDue();
  const cd=`<i class="advn" id="advn">${advTxt()}</i>`,ps=H.advAt?`<button class="btn ghost advp" data-a="advp" title="Bu soruda bekle">⏸</button>`:'';
  return `<div class="bq-foot">${endBtn()}${dockHTML()}<span class="sp"></span>${due?`<span class="pill mgdue">⏰ ${H.set.mg} dk doldu</span><button class="btn ghost" data-a="mgsnz">Sonra</button>`:`<button class="btn ghost" data-a="mgopen">🎮 Mini oyun</button>`}${ps}${due?`<button class="btn go" data-a="mgopen">🎮 Mola ▶${cd}</button>`:`<button class="btn go" data-a="next">${nextLbl}${cd}</button>`}</div>`;
}
function endBtn(){return `<button class="btn ghost" data-a="endg">${Date.now()-H.endArm<4000?'Emin misin? Tekrar dokun':'⏹ Oyunu bitir'}</button>`}
function qHTML(){
  const m=H.qm;
  if(H.sub==='vote')return voteBoardHTML();
  const top=`<div class="bq-top"><span class="pill">Soru <b>${m.k||m.n+1}</b>/${m.N}</span>${H.mode==='hiz'?'<span class="pill fast">⚡ Hız yarışı</span>':''}<span class="sp"></span></div>`;
  if(H.rd)return `<div class="bq rd" style="--rd:${H.set.rd}s">${top}${cxStrip(H.q)}<div class="rd-mid">${cardHTML(m)}<div class="rd-eye">👀 Soruyu oku<div class="dots"><i></i><i></i><i></i></div></div></div>
  <div class="bq-foot">${endBtn()}${dockHTML()}<span class="sp"></span><button class="btn y" data-a="rdskip">⏭ Şıkları göster</button></div></div>`;
  return `<div class="bq">${top}
  ${cxStrip(H.q)}<div class="q-row"><div class="tnc" id="tnum">${H.T}</div>${cardHTML(m)}<div class="anc"><b id="ansc">${ansTxt()}</b><small>cevap</small></div></div><div class="bq-mid">${bOptsHTML(m,false)}</div>
  <div class="bq-foot">${endBtn()}${dockHTML()}<span class="sp"></span>${m.ty==='listen'?`<button class="btn ghost" data-a="hear">🔊 Tekrar dinle</button>`:''}<button class="btn y" data-a="skip">⏭ Süreyi bitir</button></div></div>`;
}
const lbW=v=>{const mx=Math.max(1,...plist().map(p=>p.score));return Math.round(Math.max(0,v)/mx*100)};
const lbRow=p=>`<div class="lbr"><u class="lbf" style="width:${lbW(p.score)}%"></u><b>${p.rank}</b>${avImg(p.av)}<span class="nm">${esc(p.name)}</span><i>${p.cls}</i><span class="pt">${p.score}</span>${p.last&&p.last.pts?`<em>+${p.last.pts}</em>`:''}</div>`;
// ---------- 📝 Telefonsuz mod: sorular tahtada, öğrenciler yalnızca "soru no + cevap" yazar (ör. 7 A); puan, telefon, mini oyun yok ----------
function offStart(){
  const q=H.quiz;if(!q||typeof q.build!=='function')return;
  clearTimeout(H.conTo);try{H.peer&&H.peer.destroy()}catch(e){}H.peer=null;H.players=new Map();
  LIB.pv=null;H.solo=null;MODE='host';H.off=1;H.status='ready';H.err='';H.offKey=[];wake();startGame();
}
// ders adımlarını telefonsuz akışa uyarlar: telefon isteyen etkinlikler sözlü etkinliğe, "resme dokun" soruları resimli A–D sorusuna döner
function offSteps(S){
  const out=[];
  S.forEach(s=>{
    const keep=o=>{if(s.g)o.g=s.g;if(s.opt)o.opt=1;if(s.sg)o.sg=s.sg;return o};
    if(s.t==='miss')return;
    if(s.t==='poll')return out.push(keep(banner('✋',s.q,(s.o||[]).join('   ·   ')+'   —   Hand hoch!')));
    if(s.t==='scale'||s.t==='nps')return out.push(keep(banner('🖐️',s.q,'Zeig mit den Fingern: 1 · 2 · 3 · 4 · 5')));
    if(ACTT.has(s.t))return out.push(keep(banner('🗣️',s.q,'Sagt es laut! Wer weiß noch etwas? ✋')));
    if(s.t==='pin'&&s.scene&&s.scene.k==='emo'){
      const it=s.scene.items,ti=it.findIndex(x=>x.x===s.tx&&x.y===s.ty),r=it[ti<0?0:ti].e,w=it.filter((x,i)=>i!==(ti<0?0:ti)).slice(0,3).map(x=>x.e);
      const q=mc(s.sg,{w:s.key},r,w,(s.T||20)+8,{f1:(s.c&&s.c.f1)||r,say:(s.c&&s.c.say)||'',key:s.key+' → Bild'});
      return out.push(keep(q));
    }
    if(s.t==='order'){s.T=(s.T||35)+25;if(s.c)s.c.sub='Schreib den Satz ins Heft ✍️'}
    else if(s.t==='type'){s.T=(s.T||25)+15;if(s.c)s.c.sub='Schreib das Wort ins Heft ✍️'}
    else if(isQ(s))s.T=(s.T||20)+8;
    out.push(s);
  });
  let n=0;out.forEach(s=>{if(isQ(s))s.offN=++n});
  return out;
}
const offShort=q=>(q.t==='cloze'||q.t==='multi'||q.t==='listen')?([...okSet()].sort((a,b)=>a-b).map(i=>LET[i]).join(' ')||'?'):(q.t==='tf'?(q.truth?'R':'F'):String((H.ev&&H.ev.f1)||'').replace(/^[✔✘→\s]+/,'').replace(/^Doğrusu:\s*/,''));
function offNote(q){const f=String((H.ev&&H.ev.f1)||'').replace(/^✘ → |^✔ |^Doğrusu:\s*/,'');H.offKey=(H.offKey||[]).filter(x=>x.n!==q.offN);H.offKey.push({n:q.offN,a:offShort(q),f,long:q.t==='order'||q.t==='type'||q.t==='pair'})}
const offHint=q=>q.t==='multi'?'Mehrere: z. B. A C':q.t==='pair'?'1 = … · 2 = …':(q.t==='cloze'||q.t==='listen')?'A · B · C · D':(q.t==='tf'?'R (richtig) · F (falsch)':(q.t==='order'?'Satz schreiben':(q.t==='type'?'Wort schreiben':'Antwort')));
const offNum=m=>`<span class="pill offp">✍️ Nr. <b>${m.k}</b> / ${m.N}</span>`;
function offQHTML(){
  const m=H.qm,q=H.q;
  return `<div class="bq offm"><div class="bq-top">${offNum(m)}<div class="tm"><i id="tbar" style="width:100%"></i></div><span class="tn" id="tnum">${H.T}</span><span class="pill offh">📓 Ins Heft: <b>${m.k}</b> = ${offHint(q)}</span></div>
  ${cxStrip(q)}${cardHTML(m)}<div class="bq-mid">${bOptsHTML(m,false)}</div>
  <div class="bq-foot">${endBtn()}<span class="sp"></span><button class="btn ghost" data-a="offmore" title="Süreye 15 saniye ekle">＋15 sn</button><button class="btn y" data-a="skip">Cevabı göster ▶</button></div></div>`;
}
function offRevHTML(){
  const m=H.qm,ev=H.ev,q=H.q,K=(H.offKey||[]).slice().sort((a,b)=>a.n-b.n),cur=K.find(x=>x.n===q.offN)||{a:'',f:''};
  const last=K.slice(-9);
  return `<div class="bq rv offm"><div class="bq-top">${offNum(m)}<span class="pill g offh">✔ Lösung ${m.k}: <b>${esc(cur.long?'':cur.a)}</b>${cur.long?esc(cur.f):''}</span><span class="sp"></span><span class="pill">Richtig? ✓ &nbsp; Falsch? ✗</span></div>
  <div class="rv-body"><div class="rv-l">${cardHTML(m)}<div class="ansbox"><div class="a1">${esc(String(ev.f1).replace(/^Doğrusu:\s*/,'✔ '))}</div>${ev.f2?`<div class="a2">${esc(ev.f2)}</div>`:''}</div><div class="bq-mid">${bOptsHTML(m,true)}</div></div>
  <div class="rv-r"><div class="lb-h">📓 Lösungen</div><div class="offk">${last.map(x=>`<div class="offr${x.n===q.offN?' on':''}"><b>${x.n}</b><span>${esc(x.long?x.f:x.a)}</span></div>`).join('')}</div></div></div>
  <div class="bq-foot">${endBtn()}<span class="sp"></span><button class="btn go" data-a="next">${H.qi+1>=H.qs.length?'Ergebnis 🏁':'Weiter ▶'}</button></div></div>`;
}
function offEndHTML(){
  const K=(H.offKey||[]).slice().sort((a,b)=>a.n-b.n),N=K.length,t=p=>Math.ceil(N*p);
  return `<div class="bq en offm"><div class="en-t">🏁 Fertig! Zähl deine ✓</div>
  <div class="offe"><div class="offg">${K.map(x=>`<div class="offc${x.long?' lg':''}"><b>${x.n}</b><span>${esc(x.long?x.f:x.a)}</span></div>`).join('')||'<div class="empty">—</div>'}</div>
  ${N?`<div class="offs"><span>🏆 ${t(.9)}–${N} ✓ &nbsp;Super!</span><span>👍 ${t(.7)}–${Math.max(t(.7),t(.9)-1)} ✓ &nbsp;Gut!</span><span>💪 0–${Math.max(0,t(.7)-1)} ✓ &nbsp;Weiter üben!</span></div>`:''}</div>
  <div class="bq-foot"><button class="btn ghost" data-a="stop">← Ana sayfa</button><span class="sp"></span><button class="btn go" data-a="again">🔁 Tekrar (telefonsuz)</button></div></div>`;
}
// sonuç ekranı: her şıkkı kaç kişinin seçtiği yükselen çubuklarla gösterilir; doğru şık ✓ ile işaretlenir
function rbarsHTML(m){
  const oks=okSet(),mx=Math.max(1,...m.opts.map((o,i)=>H.counts[i]||0));
  return `<div class="rbars">`+m.opts.map((o,i)=>{
    const c=H.counts[i]||0,col=(m.ty==='art'||m.ty==='tf')?o.c:'k'+i;
    return `<div class="rbar${oks.has(i)?' ok':' no'}"><b>${oks.has(i)?'✓ ':''}${c}</b><i class="${col}" style="--h:${Math.round(c/mx*100)}"></i><u class="${col}">${m.ty==='art'?esc(o.w):(m.ty==='tf'?(o.c==='t'?'✔':'✘'):LET[i])}</u></div>`}).join('')+`</div>`;
}
function fastHTML(){
  if(H.mode!=='hiz')return '';
  const a=plist().filter(p=>p.ans&&p.last&&p.last.ok).sort((x,y)=>x.ans.el-y.ans.el)[0];
  return a?`<span class="pill fast">⚡ En hızlı: ${esc(a.name)} · ${a.ans.el.toFixed(1).replace('.',',')} sn</span>`:'';
}
// sonuç ekranında bir karakter sınıfın başarısına tepki verir (her soruda sıradaki karakter; dersin sahnesindekiler öncelikli).
// Hareket bu sonuç ilk çizildiğinde bir kez oynar; tahta yeniden çizilince karakter aynı pozda sadece nefes alır.
const RVM=[[.8,'happy',['Super! 🎉','Toll! 🎉','Prima! ⭐','Klasse! 🎉']],[.5,'proud',['Gut gemacht! 👍','Sehr gut! 👍']],[.25,'shrug',['Fast! 💪','Weiter so! 💪']],[0,'sad',['Oh nein… 😅','Nochmal! 💪']]];
function rvChHTML(ok,ans){
  if(!ans)return '';
  const fresh=H._rvcAt!==H.revAt;H._rvcAt=H.revAt;
  let ids=[];(H.qs||[]).forEach(s=>(s.frames||[]).forEach(f=>(f.cast||[]).forEach(([id])=>{if(CHARS[id]&&CHARS[id].poses&&!CHARS[id].yan&&!ids.includes(id))ids.push(id)})));
  if(!ids.length)ids=Object.keys(CHARS).filter(id=>CHARS[id].poses&&!CHARS[id].yan);
  const n=H.qi||0,id=ids[n%ids.length],m=RVM.find(x=>ok/ans>=x[0])||RVM[3];
  return `<div class="rv-ch">${chHTML(id,{a:m[1],s:'7.5rem',still:!fresh})}<div class="rv-chb${fresh?' pop':''}" style="--c:${STC[id]||'#475569'}"><b>${esc(CHARS[id].n)}</b>${m[2][n%m[2].length]}</div></div>`;
}
function revHTML(){
  if(ACTT.has(H.q.t))return actRevHTML();
  const m=H.qm,ev=H.ev,all=plist(),ans=all.filter(p=>p.ans).length,ok=all.filter(p=>p.last&&p.last.ok).length;
  const hb=!!(m.opts&&!NEWT.has(H.q.t));
  return `<div class="bq rv${hb?' hb':''}"><div class="bq-top"><span class="pill">Soru <b>${m.k||m.n+1}</b>/${m.N}</span><span class="pill g">✔ ${ok} doğru</span><span class="pill r">✘ ${ans-ok} yanlış</span><span class="pill">⏰ ${all.length-ans} boş</span>${fastHTML()}</div>
  <div class="rv-body"><div class="rv-l">${cardHTML(m)}<div class="ansbox"><div class="a1">${esc(ev.f1)}</div>${ev.f2?`<div class="a2">${esc(ev.f2)}</div>`:''}</div>${hb?rbarsHTML(m):''}<div class="bq-mid">${NEWT.has(H.q.t)?actResultHTML(H.q):bOptsHTML(m,true)}</div></div>
  <div class="rv-r">${rvChHTML(ok,ans)}<div class="lb-h" id="lbh">🏆 Sıralama</div>${lbBoxHTML()}</div></div>
  ${revFoot(H.qi+1>=H.qs.length?'Sonuçlar 🏆':'Sonraki soru ▶')}</div>`;
}
function endHTML(){
  const a=ranked();
  const cl=CLASSES.map(c=>{const ps=a.filter(p=>p.cls===c);return{c,n:ps.length,avg:ps.length?Math.round(ps.reduce((s,p)=>s+p.score,0)/ps.length):0}}).filter(x=>x.n).sort((x,y)=>y.avg-x.avg);
  const mx=Math.max(1,...cl.map(x=>x.avg));
  const pod=podiumHTML(a.filter(p=>p.score>0).map(p=>({rank:p.rank,av:p.av,name:p.name,cls:p.cls,pts:p.score})));
  const sm=sumHTML();
  return `<div class="bq en"><div class="en-t">🏁 Oyun bitti!</div>
  <div class="en-body${sm?' has-sum':''}">${sm}<div class="podium">${pod||`<div class="empty">${a.length?'Bu oyunda puan alan olmadı':'Oyuncu yok'}</div>`}</div>
  <div class="cls2"><div class="lb-h">🏫 Sınıflar (ortalama puan)</div>${cl.map((x,i)=>`<div class="cr"><b>${x.c}</b><div class="cbar"><i style="width:${Math.max(6,x.avg/mx*100)}%" class="${i===0?'top':''}"></i></div><span>${x.avg}</span><small>${x.n} öğr.</small></div>`).join('')||'<div class="empty">—</div>'}</div></div>
  <div class="bq-foot"><button class="btn ghost" data-a="stop">← Ana sayfa</button>${dockHTML('end')}<span class="sp"></span>${repBtnHTML()}<button class="btn ghost" data-a="mgopen">🎮 Mini oyun</button><button class="btn go" data-a="again">🔁 Yeni oyun</button></div></div>`;
}
// ---- ders özeti (oyun sonu): "Heute gelernt" = dersin kelime kartları (dokununca okunur) + sınıfın en çok zorlandığı sorular ----
function sumCards(){
  const seen=new Set(),out=[];
  (H.qs||[]).forEach(s=>{if(s.t==='teach'&&s.cards)s.cards.forEach(c=>{if(c[3]==='bonus'||seen.has(c[1]))return;seen.add(c[1]);out.push(c)})});
  return out;
}
function sumHard(){   // doğru oranı %70'in altında kalan en zor 2 soru (en az 2 cevap)
  return (H.qs||[]).filter(q=>isQ(q)&&q._st&&q._st.n>=2).map(q=>({q,r:q._st.ok/q._st.n})).filter(x=>x.r<.7).sort((a,b)=>a.r-b.r).slice(0,2)
    .map(x=>({t:String((x.q.c&&x.q.c.f1)||x.q.key||'').replace(/^Doğrusu:\s*/,''),r:Math.round(x.r*100)}));
}
function sumHTML(){
  const cs=sumCards();if(!cs.length)return '';
  const hd=H.off?[]:sumHard();
  return `<div class="sum"><div class="lb-h">📝 Heute gelernt</div>
  <div class="sum-g${cs.length>8?' sm':''}">${cs.map(c=>`<button class="sum-c" data-a="tsay" data-w="${esc(c[1])}">${tPic(c[0])}<b>${deH(c[1])}</b></button>`).join('')}</div>
  ${hd.length?`<div class="sum-h"><div class="lb-h">😓 Sınıfın en çok zorlandığı</div>${hd.map(x=>`<button class="sum-x" data-a="tsay" data-w="${esc(x.t)}"><span>${esc(x.t)}</span><em>%${x.r} doğru</em></button>`).join('')}</div>`:''}</div>`;
}
// telefona giden kişisel özet: doğru sayısı, yanlış yaptığı soruların doğrusu (en çok 4), karakter
function sumMine(p){
  const nq=(H.qs||[]).filter(isQ).length;if(!nq)return null;
  const rn=p.rn||p.name,seen=new Set(),rev=[];
  (H.rows||[]).forEach(r=>{if(r[1]===p.cls&&r[3]===rn&&r[7]&&!r[6]&&r[9]&&!seen.has(r[9])&&rev.length<4){seen.add(r[9]);rev.push(r[9])}});
  const cast=[];(H.qs||[]).forEach(s=>(s.frames||[]).forEach(f=>(f.cast||[]).forEach(([id])=>{if(CHARS[id]&&CHARS[id].poses&&!CHARS[id].yan&&!cast.includes(id))cast.push(id)})));
  return{ok:p.right||0,nq,rev,ch:cast.length?cast[(p.no?+p.no:rn.length)%cast.length]:''};
}
// Podyum: puanlar hıza bağlı olmadığı için eşitlik sık olur; aynı puandakiler aynı madalyayı paylaşır.
// list: sıralı [{rank,av,name,cls,pts}]
function podiumHTML(list){
  const med=['🥇','🥈','🥉'],top=list.filter(x=>x.rank<=3);
  if(!top.length)return '';
  if(top.length<=3){
    const ord=top.length===3?[1,0,2]:(top.length===2?[1,0]:[0]);
    return ord.map(i=>{const x=top[i];return `<div class="pod p${x.rank-1}"><div class="pav">${avImg(x.av)}</div><div class="pm">${med[x.rank-1]}</div><div class="pn">${esc(x.name)}</div><div class="pcl">${esc(x.cls)}</div><div class="pp">${x.pts}</div><div class="pb"></div></div>`}).join('');
  }
  const groups=[1,2,3].map(r=>top.filter(x=>x.rank===r)).filter(g=>g.length);
  return `<div class="medals">${groups.map(g=>`<div class="mrow r${g[0].rank}"><div class="mm"><span>${med[g[0].rank-1]}</span><b>${g[0].pts}</b><small>${g.length} kişi</small></div><div class="ml">${g.slice(0,14).map(x=>`<span class="mc">${avImg(x.av)}<b>${esc(x.name)}</b></span>`).join('')}${g.length>14?`<span class="mc more">+${g.length-14}</span>`:''}</div></div>`).join('')}</div>`;
}
// ---------- sıralama: puanlar sayılarak eklenir, sıra değişimi kayarak gösterilir, yeni lider eskisini 1.likten "vurarak" atar ----------
const lbPs=p=>p.ps==null?p.score:p.ps;
function lbOld(){const o=plist().sort((x,y)=>lbPs(y)-lbPs(x)||x.name.localeCompare(y.name,'tr'));let r=0,pv=null;o.forEach((p,i)=>{const v=lbPs(p);if(v!==pv){r=i+1;pv=v}p.pr=r});return o}
function lbBoxHTML(){
  const a=ranked();
  if(!a.length)return '<div class="empty">Oyuncu yok</div>';
  if(H.lbQ===H.qi)return `<div class="lbx">${a.slice(0,5).map(lbRow).join('')}</div>`;
  const old=lbOld(),show=new Set(a.slice(0,5).concat(old.slice(0,5)));
  return `<div class="lbx" id="lbx">${old.filter(p=>show.has(p)).map(p=>`<div class="lbr" data-u="${esc(p.uid)}"><u class="lbf" style="width:${lbW(lbPs(p))}%"></u><b>${p.pr}</b>${avImg(p.av)}<span class="nm">${esc(p.name)}</span><i>${p.cls}</i><span class="pt">${lbPs(p)}</span>${p.last&&p.last.pts?`<em>+${p.last.pts}</em>`:''}</div>`).join('')}</div>`;
}
function lbAnim(){
  if(H.lbQ===H.qi)return;
  H.lbQ=H.qi;
  const box=$('#lbx'),qi=H.qi;if(!box)return;
  const a=ranked(),old=lbOld();
  const live=()=>MODE==='host'&&H.phase==='rev'&&H.qi===qi&&document.body.contains(box);
  const rowOf=p=>[...box.children].find(r=>r.dataset&&r.dataset.u===p.uid);
  const oldL=old[0],newL=a[0];
  const ko=!!(oldL&&newL&&oldL!==newL&&lbPs(oldL)>0&&newL.score>oldL.score&&rowOf(oldL)&&rowOf(newL));
  // 1) puanlar sayılarak eklenir
  setTimeout(()=>{
    if(!live())return;
    const up=a.filter(p=>p.last&&p.last.pts>0&&rowOf(p));if(!up.length)return;
    beep(SND.coin);setTimeout(()=>{if(live())beep(SND.coin)},260);
    up.forEach(p=>{const r=rowOf(p),f=r&&r.querySelector('.lbf');if(f)f.style.width=lbW(p.score)+'%'});
    const t0=performance.now(),D=700;
    const step=t=>{if(!live())return;const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);
      up.forEach(p=>{const r=rowOf(p);if(r){r.querySelector('.pt').textContent=Math.round(lbPs(p)+(p.score-lbPs(p))*e);if(k>=1)r.classList.add('got')}});
      if(k<1)requestAnimationFrame(step)};
    requestAnimationFrame(step);
  },650);
  // 2) sıra değişir (kayarak)
  setTimeout(()=>{
    if(!live())return;
    const rows=[...box.children],first=new Map(rows.map(r=>[r,r.getBoundingClientRect().top]));
    const ord=a.filter(p=>rowOf(p)).map(p=>rowOf(p));
    const moved=ord.some((r,i)=>r!==rows[i]);
    ord.forEach((r,i)=>{box.appendChild(r);const p=a.find(x=>x.uid===r.dataset.u);r.querySelector('b').textContent=p.rank;r.querySelector('.pt').textContent=p.score;if(i>=5)r.classList.add('out')});
    ord.forEach(r=>{const d=first.get(r)-r.getBoundingClientRect().top;if(d){r.style.transition='none';r.style.transform=`translateY(${d}px)`;if(d>0)r.classList.add('upw')}});
    void box.offsetWidth;
    ord.forEach(r=>{r.style.transition='transform .6s cubic-bezier(.2,.9,.3,1.15),opacity .5s';r.style.transform=''});
    if(moved)beep(SND.swap);
    // 3) yeni lider eski lideri 1.likten atar
    if(ko)setTimeout(()=>{
      if(!live())return;
      const ro=rowOf(oldL),rn=rowOf(newL);if(!ro||!rn)return;
      ro.classList.add('ko');rn.classList.add('champ');
      const b=document.createElement('span');b.className='lbpow';b.textContent='💥';box.appendChild(b);setTimeout(()=>b.remove(),900);
      const h=$('#lbh');if(h)h.innerHTML='👑 Yeni lider: '+esc(newL.name);
      beep(SND.punch);setTimeout(()=>{if(live()){beep(SND.lvl);confetti(16)}},320);
    },430);
  },1750);
}
// kısmi güncelleme
function upd(){
  if(MODE!=='host')return;
  if(H.phase==='lobby'){
    whoSoon();
    const r=$('#roster');if(r){r.innerHTML=rosterHTML();r.className='roster'+rosterCls()}
    const c=$('#pc');if(c)c.textContent=H.players.size;
    const g=$('#gob');if(g)g.disabled=!onl().length;
  }else if(H.phase==='q'){const a=$('#ansc');if(a)a.textContent=ansTxt()}
  else if(H.phase==='resume')render();
  else if(H.phase==='sp')spBoard();
}

// ===== yeni türlerin tahta görünümleri =====
function bNewHTML(m){
  switch(m.ty){
    case'slider':return `<div class="hintbox"><div class="hb-big">🎚️ ${m.min} <span>…</span> ${m.max}</div><div class="typehint">Telefonunda kaydır, sonra gönder</div></div>`;
    case'pin':case'drop':return `<div class="scenew">${sceneHTML(m.scene)}</div>`;
    case'cloud':return `<div class="typehint">☁️ Telefonuna 1–3 kelime yaz</div>`;
    case'open':return `<div class="typehint">✍️ Telefonuna bir cümle yaz</div>`;
    case'brain':return `<div class="typehint">💡 Telefonuna en fazla 3 fikir yaz</div>`;
    case'scale':return `<div class="chips">${[1,2,3,4,5].map(i=>`<b>${i}</b>`).join('')}</div><div class="lohi"><span>${esc(m.lo)}</span><span>${esc(m.hi)}</span></div>`;
    case'nps':return `<div class="chips n">${[0,1,2,3,4,5,6,7,8,9,10].map(i=>`<b>${i}</b>`).join('')}</div><div class="lohi"><span>${esc(m.lo)}</span><span>${esc(m.hi)}</span></div>`;
  }
  return '';
}
function voteBoardHTML(){
  const m=H.qm;
  return `<div class="bq"><div class="bq-top"><span class="pill">Etkinlik <b>${m.k||m.n+1}</b>/${m.N}</span><div class="tm"><i id="tbar" style="width:100%"></i></div><span class="tn" id="tnum">${H.T}</span><span class="pill" id="ansc">${ansTxt()}</span></div>
  <div class="qcard"><span class="qtag">💡 Oylama</span><div class="qm mid">Beğendiğin fikirlere oy ver (en çok 3)</div><div class="qs">${esc(m.pr.w)}</div></div>
  <div class="bq-mid"><div class="ideas">${H.ideas.map(x=>`<div class="idea">${esc(x.text)}</div>`).join('')}</div></div>
  <div class="bq-foot">${endBtn()}${dockHTML()}<span class="sp"></span><button class="btn y" data-a="skip">⏭ Oylamayı bitir</button></div></div>`;
}
function actRevHTML(){
  const m=H.qm,q=H.q,all=plist(),ans=all.filter(p=>p.ans).length;
  return `<div class="bq rv"><div class="bq-top"><span class="pill">Etkinlik <b>${m.k||m.n+1}</b>/${m.N}</span><span class="pill g">✋ ${ans}/${all.length} katıldı</span></div>
  ${cardHTML(m)}<div class="bq-mid act">${actResultHTML(q)}</div>
  ${revFoot(H.qi+1>=H.qs.length?'Sonuçlar 🏆':'Sonraki ▶')}</div>`;
}
const PAL=['#f87171','#60a5fa','#fbbf24','#4ade80','#c084fc','#fb923c','#22d3ee','#f472b6'];
function barRows(rows,mx){return rows.map(r=>`<div class="hr${r.hl?' hl':''}"><b>${esc(r.l)}</b><div class="hbar"><i style="width:${mx?Math.max(r.n?3:0,r.n/mx*100):0}%"></i></div><span>${r.n}${r.p!=null?` <small>%${r.p}</small>`:''}</span></div>`).join('')}
function actResultHTML(q){
  const all=plist(),A=all.filter(p=>p.ans);
  switch(q.t){
    case'poll':{const tot=A.length||1,mx=Math.max(1,...H.counts);
      return `<div class="bars">${barRows(q.o.map((o,i)=>({l:o,n:H.counts[i]||0,p:Math.round((H.counts[i]||0)/tot*100),hl:H.counts[i]===mx&&mx>0})),mx)}</div>`}
    case'scale':{const c=[0,0,0,0,0,0];A.forEach(p=>c[p.ans.v]++);const avg=A.length?(A.reduce((s,p)=>s+p.ans.v,0)/A.length).toFixed(1):'–';
      return `<div class="avgbox"><small>Ortalama</small><b>${avg}</b></div><div class="bars">${barRows([1,2,3,4,5].map(i=>({l:String(i),n:c[i]})),Math.max(1,...c))}</div><div class="lohi"><span>1 = ${esc(q.lo)}</span><span>5 = ${esc(q.hi)}</span></div>`}
    case'nps':{const c=Array(11).fill(0);A.forEach(p=>c[p.ans.v]++);const pro=c[9]+c[10],det=c.slice(0,7).reduce((a,b)=>a+b,0),tot=A.length;
      const sc=tot?Math.round((pro-det)/tot*100):0,avg=tot?(A.reduce((s,p)=>s+p.ans.v,0)/tot).toFixed(1):'–';
      return `<div class="npsrow"><div class="avgbox"><small>NPS</small><b>${sc}</b></div><div class="avgbox"><small>Ortalama</small><b>${avg}</b></div><div class="avgbox g"><small>9–10</small><b>${pro}</b></div><div class="avgbox"><small>7–8</small><b>${c[7]+c[8]}</b></div><div class="avgbox r"><small>0–6</small><b>${det}</b></div></div><div class="vbars">${c.map((n,i)=>`<div class="vb"><span>${n}</span><i style="height:${n/Math.max(1,...c)*100}%"></i><b>${i}</b></div>`).join('')}</div>`}
    case'cloud':{const m=new Map();A.forEach(p=>p.ans.words.forEach(w=>{const k=w.toLocaleLowerCase('tr');const e=m.get(k)||{w,n:0};e.n++;m.set(k,e)}));
      const arr=[...m.values()].sort((a,b)=>b.n-a.n).slice(0,40),mx=Math.max(1,...arr.map(x=>x.n));
      return `<div class="cloud">${shuffle(arr).map((x,i)=>`<span class="cw" style="font-size:${(1.7+3.3*x.n/mx).toFixed(2)}rem;color:${PAL[(x.w.length+i)%PAL.length]}">${esc(x.w)}${x.n>1?`<sup>${x.n}</sup>`:''}</span>`).join('')||'<div class="empty">Kimse yazmadı</div>'}</div>`}
    case'open':{const arr=A.slice(0,30);const big=arr.length<=8;
      return `<div class="ocs${big?' big':''}">${arr.map(p=>`<div class="oc"><span>${esc(p.ans.text)}</span><i>${esc(p.name)} · ${p.cls}</i></div>`).join('')||'<div class="empty">Kimse yazmadı</div>'}</div>`}
    case'brain':{const arr=H.ideas.slice().sort((a,b)=>b.v-a.v).slice(0,8),mx=Math.max(1,...arr.map(x=>x.v));
      return `<div class="bars">${barRows(arr.map(x=>({l:x.text,n:x.v,hl:x.v===mx&&mx>0})),mx)||''}</div>${arr.length?'':'<div class="empty">Fikir yok</div>'}`}
    case'drop':{const cl=[...new Set(A.map(p=>p.cls))];
      return `<div class="scenew">${sceneHTML(q.scene,{dots:A.map(p=>({x:p.ans.x,y:p.ans.y,c:dotCls[p.cls]}))})}</div><div class="legend">${cl.map(c=>`<span><i class="dot ${dotCls[c]}"></i>${c}</span>`).join('')}</div>`}
    case'pin':return `<div class="scenew">${sceneHTML(q.scene,{target:{x:q.tx,y:q.ty,r:q.R},dots:A.map(p=>({x:p.ans.x,y:p.ans.y,c:p.ans.ok?'hit':'miss'}))})}</div>`;
    case'slider':{const c=new Map();A.forEach(p=>c.set(p.ans.v,(c.get(p.ans.v)||0)+1));const mx=Math.max(1,...c.values());const rg=q.max-q.min||1;
      return `<div class="strk"><div class="sline"></div>${[...c.entries()].map(([v,n])=>`<div class="sbar" style="left:${(v-q.min)/rg*100}%;height:${n/mx*100}%"><span>${n}</span></div>`).join('')}<div class="smark" style="left:${(q.ans-q.min)/rg*100}%"><b>${q.ans}</b></div><div class="sed"><span>${q.min}</span><span>${q.max}</span></div></div>`}
  }
  return '';
}
function menuHTML(){
  const mn=H.menu;if(!mn||MODE!=='host')return '';
  const types=ATYPES.map(a=>`<button class="mt${mn.k===a.k?' on':''}" data-a="mtype" data-k="${a.k}"><span>${a.e}</span><div><b>${a.n}</b><small>${a.d}</small></div></button>`).join('');
  let right='<div class="empty">Soldan bir tür seç</div>';
  if(mn.k){
    const a=ATYPES.find(x=>x.k===mn.k);
    const list=mn.k==='slider'?SL.map((b,i)=>b.q+' — '+b.g):(mn.k==='pin'?['🎲 Rastgele: kelimelerden bir resim hazırla']:PRE[mn.k].map(b=>b.q+' — '+b.g));
    const cust=['poll','cloud','open','brain','scale','nps'].includes(mn.k)?`<div class="mcu"><input id="mq" maxlength="80" placeholder="Kendi sorunu yaz…" autocomplete="off">${mn.k==='poll'?`<input id="mo" maxlength="80" placeholder="Seçenekler (virgülle ayır): evet, hayır, belki" autocomplete="off">`:''}<button class="btn go" data-a="mcustom">Ekle</button></div>`:'';
    right=`<div class="mp-h">${a.e} ${a.n}</div><div class="mp-l">${list.map((t,i)=>`<button class="mp" data-a="mpre" data-i="${i}">${esc(t)}</button>`).join('')}</div>${cust}`;
  }
  return `<div class="modal"><div class="mbox"><div class="mh"><b>➕ Etkinlik ekle</b><span>${mn.where==='next'?'Bu sorudan sonra hemen oynanır':'Oyunun içine karışık yerleştirilir'}</span><button class="btn ghost" data-a="mclose">✕ Kapat</button></div><div class="mb"><div class="mtl">${types}</div><div class="mpr">${right}</div></div></div></div>`;
}

// ===== Oyun kurtarma: tahta sekmesi yenilenir, kapanır ya da oyundan yanlışlıkla çıkılırsa kaldığı yerden devam =====
// Oyun sırasında her adım değişince oyunun durumu (adımlar, sıra, oyuncular, puanlar, kayıtlar) bu cihazın tarayıcısına
// yazılır (localStorage 'hq.live'). Öğretmen girişinden sonra ana sayfada "Yarım kalan oyun" kartı çıkar. Devam edilince aynı
// oyun kodu yeniden açılır; telefonlar zaten aynı koda yeniden bağlanmayı denediği için kendiliğinden geri gelir ve puanlarıyla
// oyuna döner. Soru sırasında kopan oyun o sorudan (cevaplar sıfırlanarak), sonuç ekranı / mini oyun sırasında kopan oyun
// sıradaki adımdan devam eder. Kayıt oyun bitince, lobiye dönünce, yeni oyun başlayınca, "Sil"e basınca, çıkış yapınca
// ya da 3 saat sonra silinir (öğrenci adları tahtada uzun süre kalmasın).
const GS_KEY='hq.live',GS_TTL=3*3600e3;
function gsRead(){
  try{const s=JSON.parse(localStorage.getItem(GS_KEY)||'null');if(!s||s.v!==1||!Array.isArray(s.qs))return null;
    if(Date.now()-s.at>GS_TTL||s.tp!==tp()){gsClear();return null}return s}catch(e){return null}
}
function gsClear(){H.gsKey='';try{localStorage.removeItem(GS_KEY)}catch(e){}}
function gsTick(){   // render() her çağrıldığında: durum değiştiyse kaydet
  if(MODE!=='host'||H.solo||!H.qs||!H.qs.length||!['q','teach','x2','rev','mg'].includes(H.phase))return;
  const next=(H.phase==='rev'||H.phase==='mg')?H.qi+1:H.qi;
  const key=next+'|'+H.phase+'|'+H.rows.length+'|'+H.players.size+'|'+plist().reduce((a,p)=>a+(+p.score||0)+(+p.to||0),0);
  if(key===H.gsKey)return;H.gsKey=key;
  try{
    const players=plist().map(p=>JSON.parse(JSON.stringify(p,(k,v)=>k==='conn'?undefined:v)));
    localStorage.setItem(GS_KEY,JSON.stringify({v:1,at:Date.now(),tp:tp(),code:H.code,off:H.off?1:0,mode:H.mode,
      quiz:H.quiz?H.quiz.id:null,topic:TOPIC?[...TOPIC]:null,topicn:TOPICN,gid:H.gid,qs:H.qs,next,
      rows:H.rows,mrows:H.mrows,mgN:H.mgN||0,offKey:H.offKey||null,claims:H.claims,players}));
  }catch(e){console.warn('Oyun durumu kaydedilemedi',e)}
}
function gsOfferHTML(){   // ana sayfadaki kart
  if(MODE!=='home'||TPN.on||(AUTH.secure&&!AUTH.teacher))return '';
  const s=gsRead();if(!s)return '';
  const N=s.qs.length,k=Math.min(s.next+1,N),min=Math.max(1,Math.round((Date.now()-s.at)/60000));
  return `<div class="gs-card"><div class="gs-t">⏸️ Yarım kalan oyun</div>
  <div class="gs-s">${esc(s.topicn||'Quiz')} · ${k}/${N}. adım · ${s.off?'telefonsuz':(s.players||[]).length+' öğrenci'} · ${min} dk önce</div>
  <div class="gs-b"><button class="btn go" data-a="gsgo">▶ Kaldığı yerden devam</button><button class="btn ghost" data-a="gsdel">Sil</button></div></div>`;
}
async function gsResume(){
  const s=gsRead();if(!s)return;
  clearTimeout(H.conTo);if(H.peer){try{H.peer.destroy()}catch(e){}H.peer=null}
  rdStop();clearInterval(H.timer);advStop();mgKill();
  LIB.pv=null;LIB.qd=null;LIB.ms=null;H.solo=null;
  H.quiz=s.quiz?(QUIZZES.find(x=>x.id===s.quiz)||null):null;
  TOPIC=s.topic?new Set(s.topic):null;TOPICN=s.topicn||'';
  H.mode=s.mode==='hiz'?'hiz':'klasik';H.off=s.off?1:0;H.offKey=s.offKey||[];
  H.gid=s.gid;H.rows=s.rows||[];H.mrows=s.mrows||[];H.mgAll=new Map();H.mgN=s.mgN||0;H.mgT0=Date.now();H.rep=null;
  H.qs=s.qs;H.qi=s.next-1;H.q=null;H.x2At=null;H.claims=s.claims||{};H.tries={};
  H.players=new Map();(s.players||[]).forEach(p=>{if(!p||!p.uid)return;p.conn=null;p.online=false;p.offAt=Date.now();p.ans=null;H.players.set(p.uid,p)});
  ST.set.star=H.set.star?2:0;ST.set.sfx=H.set.sfx;
  H.gsKey='';H.gsWait=false;H.gsNew=false;H.err='';MODE='host';H.phase='resume';
  if(H.off){H.status='ready';wake();render();return}
  H.code=s.code||newCode();H.status='connecting';render();
  try{await loadRoster()}catch(e){}      // gruplu telefonlar geri gelince liste lazım
  if(MODE==='host'&&H.phase==='resume')gsHost(0);
}
function gsHost(n){   // aynı oyun kodunu yeniden aç
  let peer;
  try{peer=new Peer(CODE_PRE+H.code,peerOpts())}catch(e){H.status='error';H.err='Bağlantı kurulamadı.';render();return}
  H.peer=peer;
  clearTimeout(H.conTo);H.conTo=setTimeout(()=>{if(H.peer===peer&&H.status==='connecting'){H.status='error';H.err='Sunucuya 15 saniyede ulaşılamadı.';try{peer.destroy()}catch(e){}render()}},15000);
  peer.on('open',()=>{if(H.peer!==peer)return;clearTimeout(H.conTo);H.status='ready';H.gsWait=false;render();wake()});
  peer.on('connection',onConn);
  peer.on('disconnected',()=>{setTimeout(()=>{try{if(H.peer===peer&&!peer.destroyed)peer.reconnect()}catch(e){}},1500)});
  peer.on('error',e=>{
    if(H.peer!==peer)return;
    if(e.type==='unavailable-id'){   // eski oda birkaç saniye daha "canlı" görünür: odayı silmeden bırak, biraz sonra yeniden dene
      clearTimeout(H.conTo);try{peer.isHost=false;peer.destroy()}catch(x){}
      if(n<12){H.gsWait=true;render();setTimeout(()=>{if(H.peer===peer&&MODE==='host'&&H.phase==='resume')gsHost(n+1)},3000);return}
      H.code=newCode();H.gsNew=true;gsHost(0);return;
    }
    if(H.status==='connecting'){clearTimeout(H.conTo);H.status='error';H.err=ERRS[e.type]||'Bağlantı hatası.';render()}
  });
}
function gsContinue(){
  if(MODE!=='host'||H.phase!=='resume'||(!H.off&&H.status!=='ready'))return;
  H.gsWait=false;H.gsNew=false;H.mgT0=Date.now();
  if(H.qi+1>=H.qs.length){endGame();return}
  nextQ();
}
function gsResumeHTML(){   // tahtada bekleme ekranı: kim geri geldi, devam düğmesi
  const N=H.qs.length,k=Math.min(H.qi+2,N),ps=plist(),on=ps.filter(p=>p.online).length;
  const head=`<div class="gs-ht">⏸️ ${esc(TOPICN||'Quiz')}</div><div class="gs-hs">Oyun ${k}/${N}. adımdan devam edecek</div>`;
  const out=`<button class="btn ghost" data-a="stop">← Çık</button>`;
  let body;
  if(H.off)body=`<div class="row"><button class="btn go" data-a="gscont">▶ Kaldığımız yerden devam</button>${out}</div>`;
  else if(H.status==='error')body=`<div class="msg2">📡 ${esc(H.err)}</div><div class="row"><button class="btn go" data-a="gsgo">Tekrar dene</button>${out}</div>`;
  else if(H.status!=='ready')body=`<div class="spin"></div><div class="msg2">Oyun yeniden açılıyor…${H.gsWait?'<br><small>Eski bağlantının kapanması bekleniyor (en fazla yarım dakika).</small>':''}</div><div class="row">${out}</div>`;
  else body=`<div class="gs-code">Oyun kodu <b>${H.code}</b>${H.gsNew?'<small>Kod değişti: öğrenciler bu kodla yeniden girsin.</small>':''}</div>
    <div class="gs-n">📱 <b>${on}</b> / ${ps.length} öğrenci geri bağlandı</div>
    ${ps.length?`<div class="gs-pl">${ps.map(p=>`<span class="${p.online?'on':''}">${esc(p.name)}</span>`).join('')}</div>`:''}
    <div class="row"><button class="btn go" data-a="gscont">▶ Kaldığımız yerden devam</button>${out}</div>`;
  return `<div class="center gs-r">${head}${body}</div>`;
}

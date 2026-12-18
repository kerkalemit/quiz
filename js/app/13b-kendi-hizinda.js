// ===== 🏃 Kendi hızında: her öğrenci anlatım kartlarını ve soruları KENDİ telefonunda, kendi hızında geçer =====
// Akışı yine tahta yönetir (her öğrencinin kendi sırası: p.si); telefon sadece kendine gelen adımı gösterir.
// Tahtada: herkesin avatarı, ilerleme çubuğu, doğru sayısı; yarış yok (sıralama, hız puanı yok).
// Sınıf etkinlikleri (anket, kelime bulutu…), mola, hata analizi ve düello bu türde atlanır.
// Bitiren: en az %70 doğru yaptıysa telefonunda tek başına oynadığı mini oyun açılır (kelime hafıza oyunu);
// yapamadıysa kaç doğru yaptığını ve yanlış yaptığı soruların doğrularını görür.
const SP_PASS=.7;
const spNeed=()=>Math.max(1,Math.ceil(SP_PASS*(H.spN||0)));
const spSkip=s=>ACTT.has(s.t)||s.t==='mola'||s.t==='miss'||s.t==='duel';
function spReset(p){p.si=0;p.score=0;p.streak=0;p.right=0;p.ans=null;p.last=null;p.jq=null;p.toNow=false;p.sdl=0;p.sqi=-1;p.sqm=null;p.sbusy=0;p.sdone=0;p.swr=[]}
function spStart(){
  gsClear();H.gid=Date.now();H.rows=[];H.fxQ=-9;H.lbQ=-9;H.mrows=[];H.mgAll=new Map();H.mgN=0;mgKill();H.rep=null;H.x2At=null;
  if(!onl().length)return;
  ST.set.star=H.set.star?2:0;ST.set.sfx=H.set.sfx;
  const base=H.quiz&&typeof H.quiz.build==='function'?H.quiz.build(H.set.n):pickN(buildLadder(),H.set.n);
  H.qs=base.filter(s=>!spSkip(s));H.spN=H.qs.filter(isQ).length;H.qi=-1;H.q=null;H.qm=null;
  plist().forEach(spReset);
  rdStop();advStop();clearInterval(H.timer);clearTimeout(H.allT);H.allT=null;
  H.phase='sp';H.spT0=Date.now();H.timer=setInterval(spTick,500);
  plist().forEach(p=>p.online&&spSend(p));
  render();
}
// soru fonksiyonları (qMsg, answer…) tek "şu anki soru" ile çalışır: bir öğrenci için kısa süreliğine onun sorusunu koyar
function spWith(p,fn){
  const sv={q:H.q,qi:H.qi,T:H.T,t0:H.t0,phase:H.phase,sub:H.sub,rd:H.rd,qm:H.qm,allT:H.allT};
  const s=H.qs[p.si];H.q=s;H.qi=p.si;H.T=timeFor(s)*2;H.t0=p.st0||Date.now();H.phase='q';H.sub='';H.rd=false;H.qm=p.sqm;
  try{return fn()}finally{clearTimeout(H.allT);Object.assign(H,sv)}
}
const spProg=p=>`${Math.min(p.si+1,H.qs.length)}/${H.qs.length}`;
function spSend(p){
  if(!p||!p.conn||H.phase!=='sp')return;
  if(p.si==null)spReset(p);
  if(p.si>=H.qs.length)return spFinish(p);
  if(p.sbusy)return;   // sonucu ekranda; sıradaki adım birazdan kendiliğinden gelir
  const s=H.qs[p.si];
  if(!isQ(s)){sendSafe(p.conn,{t:'sp',k:'teach',n:p.si,N:H.qs.length,back:p.si>0&&!isQ(H.qs[p.si-1])?1:0,s});spBoard();return}
  if(p.sqi!==p.si){p.sqi=p.si;p.st0=Date.now();p.ans=null;p.jq=null;p.sdl=p.st0+timeFor(s)*2000;p.sqm=spWith(p,()=>qMsg(s))}
  sendSafe(p.conn,Object.assign({},phoneQ(p.sqm),{left:Math.max(1,(p.sdl-Date.now())/1000),sp:1}));
  spBoard();
}
function spNav(p,m){   // anlatım kartında ▶ / ◀
  if(H.phase!=='sp'||p.si==null||m.n!==p.si||p.sbusy)return;
  const s=H.qs[p.si];if(!s||isQ(s))return;
  if(m.t==='spb'){if(p.si>0&&!isQ(H.qs[p.si-1]))p.si--}else p.si++;
  spSend(p);
}
function spAns(p,m){
  if(H.phase!=='sp'||p.si==null||m.n!==p.si||p.sbusy||p.ans)return;
  const s=H.qs[p.si];if(!s||!isQ(s))return;
  spWith(p,()=>answer(p,m));
  if(p.ans)spGrade(p);
}
function spRight(q){
  if(q.t==='slider')return String(q.fa||q.ans);
  if(q.t==='pin')return q.c?q.c.f1:clean(ITEMS[q.id].de);
  return String((evalQ(q,wrongUi(q))||{}).f1||'').replace(/^(Doğrusu:|✘ →|✔)\s*/,'');
}
function spGrade(p){   // cevabı (ya da süre bitişini) değerlendir, kaydet, telefona sonucu gönder, sonra sıradaki adım
  const s=H.qs[p.si],a=p.ans,ok=!!(a&&a.ok),f=spRight(s);p.sbusy=1;
  if(ok){p.right++;p.streak++;p.score+=PTS}else{p.streak=0;p.swr.push({q:String((p.sqm&&p.sqm.pr&&p.sqm.pr.w)||s.key||'').replace(/svg:\S+\s*/g,'').trim()||'🖼️',a:f})}
  p.last={ok,pts:0,answered:!!a};
  if(H.gid){
    const it=ITEMS[s.id],w=it?fullOf(it):(s.key||s.t),ms=(p.members&&p.members.length)?p.members:[{cls:p.cls,no:p.no||'',rn:p.rn||p.name}],sk=skillOf(s);
    ms.forEach((x,i)=>H.rows.push([Date.now(),x.cls,x.no||'',x.rn,s.t,w,ok?1:0,a?1:0,(a&&a.g)||'',f,a?Math.round(a.el*10)/10:'',ms.length>1?p.name:'',i?1:0,sk]));
    pushLogSoon();
  }
  sendSafe(p.conn,{t:'res',sp:1,ok,ans:!!a,pts:0,score:p.right,rank:1,of:1,streak:p.streak,right:ok?'':f,spk:spProg(p),N:H.spN});
  const si=p.si;
  setTimeout(()=>{if(H.phase!=='sp'||p.si!==si)return;p.si++;p.sbusy=0;p.ans=null;spSend(p)},ok?1400:2800);
  spBoard();
}
function spTick(){   // süresi dolan sorular: cevapsız (yanlış) sayılır, öğrenci sıradakine geçer
  if(H.phase!=='sp')return;const now=Date.now();
  plist().forEach(p=>{if(p.si!=null&&p.si<H.qs.length&&!p.sbusy&&!p.ans&&p.sqi===p.si&&p.sdl&&now>p.sdl&&isQ(H.qs[p.si]))spGrade(p)});
}
function spPairs(){   // hafıza oyunu: derste geçen kelimeler (emojili), yetmezse genel kelimelerden
  const seen=new Set(),out=[];
  const add=it=>{if(!it||!it.pe||!it.de||seen.has(it.de)||/[A-Za-z]/.test(it.pe))return;seen.add(it.de);out.push([clean(it.de),it.pe])};
  H.qs.forEach(s=>{if(s.id!=null)add(ITEMS[s.id]);(s.opts||[]).forEach(id=>typeof id==='number'&&add(ITEMS[id]))});
  shuffle(ITEMS.slice()).forEach(it=>{if(out.length<12)add(it)});
  return shuffle(out).slice(0,6);
}
function spDoneMsg(p,end){
  const need=spNeed(),pass=p.right>=need;
  return {t:'sp',k:'done',ok:p.right,n:H.spN,need,pass:pass?1:0,end:end?1:0,wr:(p.swr||[]).slice(0,15),pairs:pass?spPairs():null};
}
function spFinish(p){
  if(!p.sdone)p.sdone=Date.now();
  sendSafe(p.conn,spDoneMsg(p,0));spBoard();
}
let spBT=0;
function spBoard(){if(MODE!=='host'||H.phase!=='sp')return;clearTimeout(spBT);spBT=setTimeout(()=>{if(H.phase==='sp')render()},250)}
function spTile(p){
  const N=H.qs.length,done=p.si!=null&&p.si>=N,k=Math.min(p.si||0,N),pc=Math.round(k/Math.max(1,N)*100),pass=(p.right||0)>=spNeed();
  const s=!done&&H.qs[p.si||0],st=!p.online?'📡':done?(pass?'🎮':'🏁'):(s&&!isQ(s)?'📖':(p.sbusy?(p.last&&p.last.ok?'✅':'❌'):'✏️'));
  return `<div class="spt-c${done?(pass?' ok':' no'):''}${p.online?'':' off'}"><span class="spt-av">${avImg(p.av)}</span><span class="spt-tx"><b>${esc(p.name)}</b>
  <span class="spt-pb"><i style="width:${pc}%"></i></span><small>${done?(pass?'Bitti · mini oyun':'Bitti'):`Adım ${Math.min(k+1,N)}/${N}`} · ✓ ${p.right||0}</small></span><span class="spt-st">${st}</span></div>`;
}
function spHTML(){
  const ps=plist().sort((a,b)=>a.name.localeCompare(b.name,'tr')),N=H.qs.length,fin=ps.filter(p=>p.si!=null&&p.si>=N).length;
  const min=Math.floor((Date.now()-(H.spT0||Date.now()))/60000);
  return `<div class="bq spb"><div class="bq-top"><span class="pill">🏃 Kendi hızında</span><span class="pill">${esc(TOPICN||'')}</span><span class="sp"></span>
  <span class="pill g">🏁 ${fin}/${ps.length} bitirdi</span><span class="pill">⏱ ${min} dk</span></div>
  <div class="spt-g${ps.length>24?' sm':''}">${ps.map(spTile).join('')||'<div class="empty">Henüz kimse yok</div>'}</div>
  <div class="spt-l">📖 kart okuyor · ✏️ soruda · ✅/❌ cevap verdi · 🎮 bitirdi, mini oyunda · 🏁 bitirdi (en az ${spNeed()}/${H.spN} doğru gerekiyordu)</div>
  <div class="bq-foot">${endBtn()}${dockHTML()}</div></div>`;
}
function spEndHTML(){
  const ps=plist().sort((a,b)=>(b.right||0)-(a.right||0)||a.name.localeCompare(b.name,'tr')),need=spNeed();
  return `<div class="bq en spb"><div class="en-t">🏁 Herkesin sonucu</div>
  <div class="spt-g">${ps.map(p=>`<div class="spt-c ${(p.right||0)>=need?'ok':'no'}"><span class="spt-av">${avImg(p.av)}</span><span class="spt-tx"><b>${esc(p.name)}</b><small>✓ ${p.right||0}/${H.spN} doğru${p.si>=H.qs.length?'':' · yarım kaldı'}</small></span><span class="spt-st">${(p.right||0)>=need?'⭐':''}</span></div>`).join('')}</div>
  <div class="bq-foot"><button class="btn ghost" data-a="stop">← Ana sayfa</button><span class="sp"></span><button class="btn go" data-a="again">🔁 Lobiye dön</button></div></div>`;
}

// ---- telefon tarafı ----
function spPMsg(m){
  if(m.k==='teach'){H.q=m.s;P.sp=m;P.q=null;P.scr='spt';P.lost=false;render();const a=$('#app');if(a)a.scrollTop=0;return}
  if(m.k==='done'){P.spd=m;P.mm=null;P.q=null;P.scr='spd';P.lost=false;render();try{navigator.vibrate&&navigator.vibrate(m.pass?[40,40,40,40,160]:80)}catch(e){}if(m.pass&&!m.end)confetti(30,1)}
}
function spTeachPlayHTML(){
  const m=P.sp;if(!m||!H.q)return '';
  return `<div class="sp-ph"><div class="sp-top"><span>📖 ${m.n+1}/${m.N}</span><span class="sp-pb"><i style="width:${Math.round((m.n+1)/m.N*100)}%"></i></span></div>
  <div class="sp-body tc-m">${stepBodyHTML(H.q)}</div>
  <div class="sp-ft">${m.back?`<button class="btn ghost" data-a="spb">◀</button>`:''}<button class="btn go" data-a="spn">Weiter ▶</button></div></div>`;
}
function spDonePlayHTML(){
  const m=P.spd;if(!m)return '';
  if(P.mm)return mmHTML();
  const wr=(m.wr||[]).map(x=>`<div class="sp-wr"><span>❌ ${esc(x.q)}</span><b>✔ ${esc(x.a)}</b></div>`).join('');
  const head=m.end?'<div class="msg2">⏹ Öğretmen oyunu bitirdi.</div>':'';
  if(m.pass)return `<div class="center sp-dn">${head}<div class="em2">🎉</div><div class="big2">Super! Bitti!</div><div class="sp-sc">✓ ${m.ok} / ${m.n} doğru</div>
    ${m.end?'':`<div class="msg2">🎮 Mini oyun hakkı kazandın!</div><button class="btn go" data-a="mmgo">🎮 Memory oyna</button>`}${wr?`<details class="sp-wd"><summary>Yanlışlarım (${(m.wr||[]).length})</summary>${wr}</details>`:''}${emoRow()}</div>`;
  return `<div class="center sp-dn">${head}<div class="em2">💪</div><div class="big2">Bitti!</div><div class="sp-sc">✓ ${m.ok} / ${m.n} doğru</div>
  <div class="msg2">Mini oyun için en az <b>${m.need}</b> doğru gerekiyordu. Şunlara bir daha bak:</div><div class="sp-wl">${wr}</div>${emoRow()}</div>`;
}
// kelime hafıza oyunu (telefonda tek başına): Almanca kelime ↔ resmi eşleştir
function mmStart(){
  const pr=(P.spd&&P.spd.pairs)||[];if(!pr.length)return;
  P.mm={c:shuffle(pr.flatMap((x,i)=>[{k:i,t:x[0],w:1},{k:i,t:x[1],w:0}])),open:[],got:new Set(),mv:0,lock:false};render();
}
function mmTap(i){
  const M=P.mm;if(!M||M.lock||M.got.has(M.c[i].k)||M.open.includes(i))return;
  M.open.push(i);
  if(M.open.length===2){
    M.mv++;const [a,b]=M.open;
    if(M.c[a].k===M.c[b].k){M.got.add(M.c[a].k);M.open=[];beep(SND.ok);if(M.c[a].w)say(M.c[a].t);if(M.got.size*2===M.c.length){setTimeout(()=>{confetti(30,1);beep(SND.win)},300)}}
    else{M.lock=true;setTimeout(()=>{M.open=[];M.lock=false;if(P.mm===M)render()},900)}
  }
  render();
}
function mmHTML(){
  const M=P.mm,done=M.got.size*2===M.c.length;
  return `<div class="mm"><div class="mm-h">🎮 Memory · ${M.got.size}/${M.c.length/2} · ${M.mv} Züge</div>
  <div class="mm-g">${M.c.map((c,i)=>{const up=M.open.includes(i)||M.got.has(c.k);return `<button class="mm-c${up?' up':''}${M.got.has(c.k)?' got':''}${c.w?' w':' e'}" data-a="mmtap" data-i="${i}">${up?esc(c.t):'❓'}</button>`}).join('')}</div>
  ${done?`<div class="big2">🏆 Super! ${M.mv} Züge</div><button class="btn go" data-a="mmgo">🔁 Nochmal</button>`:''}
  <button class="btn ghost" data-a="mmx">← Sonuçlarım</button></div>`;
}

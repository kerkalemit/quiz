// ===== MİNİ OYUN MOLASI: soru arası dikkat toplama (şimdilik tek oyun: Düello) =====
// Puanlar quiz puanından ayrı tutulur (H.mg.st → rapordaki "Mini oyunlar" sayfası).
const MG_GAMES=[];
Object.assign(H,{mgT0:0,mg:null,mgAll:new Map(),mrows:[],mgN:0,mgTimer:null,revAt:0});
if(typeof H.set.mg!=='number')H.set.mg=20;
const mgFmt=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const mgGet=id=>MG_GAMES.find(g=>g.id===id);
const mgDue=()=>!(H.quiz&&H.quiz.lesson)&&MG_GAMES.length>0&&H.set.mg>0&&!!H.mgT0&&Date.now()-H.mgT0>=H.set.mg*60000;
const mgStat=(M,uid)=>{let s=M.st.get(uid);if(!s){s={w:0,d:0,l:0,pts:0};M.st.set(uid,s)}return s};
function mgKill(){clearInterval(H.mgTimer);H.mgTimer=null;H.mg=null}

// ---------- ortak kabuk (tahta tarafı) ----------
function mgOpen(back,only){
  if(MODE!=='host'||(H.phase!=='rev'&&H.phase!=='end'&&H.phase!=='lobby'&&H.phase!=='teach'&&H.phase!=='sp')||!MG_GAMES.length)return;
  const gs=only?MG_GAMES.filter(g=>g.id===only):MG_GAMES.slice();if(!gs.length)return;
  clearInterval(H.mgTimer);
  H.mg={id:Date.now(),n:(H.mgN=(H.mgN||0)+1),ph:'menu',back:back||H.phase,due:only?false:mgDue(),gs,votes:new Map(),t0:Date.now(),dur:(gs.length>1?14:8)*1000,game:null,st:new Map(),endArm:0,rk:null};
  H.phase='mg';H.menu=null;
  bcast(mgMenuMsg());
  render();beep(SND.lvl);
  H.mgTimer=setInterval(mgTick,250);
}
function mgMenuMsg(p){
  const M=H.mg,m={t:'mgm',one:M.gs.length===1,solo:M.back==='lobby'?1:0,left:Math.max(0,(M.t0+M.dur-Date.now())/1000),games:M.gs.map(g=>({id:g.id,n:g.n,e:g.e,d:g.d}))};
  if(p&&M.votes.has(p.uid))m.v=M.votes.get(p.uid);
  return m;
}
function mgVote(p,m){
  const M=H.mg;if(!M||M.ph!=='menu')return;
  const g=String(m.g||'');if(!M.gs.some(x=>x.id===g))return;
  M.votes.set(p.uid,g);
  sendSafe(p.conn,mgMenuMsg(p));
  const e=$('#mgg');if(e)e.innerHTML=mgGamesHTML(M);
}
function mgOnMsg(p,m){
  const M=H.mg;if(H.phase!=='mg'||!M)return;
  if(m.t==='mgv')return mgVote(p,m);
  if(m.t==='mgc'&&M.ph==='play'&&M.game&&M.game.msg)M.game.msg(M,p,m);
}
function mgPickGame(){
  const M=H.mg,cnt=new Map();M.votes.forEach(g=>cnt.set(g,(cnt.get(g)||0)+1));
  let best=-1,c=[];M.gs.forEach(g=>{const v=cnt.get(g.id)||0;if(v>best){best=v;c=[g]}else if(v===best)c.push(g)});
  return pickOne(c);
}
function mgStart(){
  const M=H.mg;if(!M||M.ph!=='menu')return;
  const g=mgPickGame();M.game=g;M.ph='play';M.t0=Date.now();M.dur=g.dur*1000;M.end=M.t0+M.dur;
  g.start(M);
  render();beep(SND.ok);
}
function mgTick(){
  const M=H.mg;if(H.phase!=='mg'||!M){clearInterval(H.mgTimer);H.mgTimer=null;return}
  const now=Date.now();
  if(M.ph==='menu'){
    const e=$('#mgc');if(e)e.textContent=Math.max(0,Math.ceil((M.t0+M.dur-now)/1000));
    if(now>=M.t0+M.dur)mgStart();
  }else if(M.ph==='play'){
    const done=M.game.tick(M,now);
    const left=Math.max(0,M.end-now),b=$('#mgt'),n=$('#mgtn');
    if(b)b.style.width=(left/M.dur*100)+'%';if(n)n.textContent=mgFmt(left/1000);
    if(done)mgFinish();
  }
}
function mgRank(M){
  const a=[...M.st.entries()].map(([uid,s])=>({uid,p:H.players.get(uid),w:s.w,d:s.d,l:s.l,pts:s.pts})).filter(x=>x.p);
  a.sort((x,y)=>y.pts-x.pts||y.w-x.w||x.l-y.l||x.p.name.localeCompare(y.p.name,'tr'));
  let r=0,pv=null;a.forEach((x,i)=>{const k=x.pts+'|'+x.w+'|'+x.l;if(k!==pv){r=i+1;pv=k}x.rank=r});
  return a;
}
function mgFinish(){
  const M=H.mg;if(!M||M.ph!=='play')return;
  try{M.game.stop(M)}catch(e){console.warn(e)}
  M.ph='result';
  const a=M.rk=mgRank(M),ts=Date.now(),mid=String(M.id);
  a.forEach(x=>{
    const p=x.p,ms=(p.members&&p.members.length)?p.members:[{cls:p.cls,no:p.no||'',rn:p.rn||p.name}];
    ms.forEach(m=>H.mrows.push([ts,m.cls,m.no||'',m.rn,M.game.id,x.w,x.d,x.l,x.pts,mid]));
    const t=H.mgAll.get(x.uid)||{w:0,d:0,l:0,pts:0};t.w+=x.w;t.d+=x.d;t.l+=x.l;t.pts+=x.pts;H.mgAll.set(x.uid,t);
  });
  pushMLog();H.rep=null;if(H.solo)repAuto();
  plist().forEach(p=>{if(p.online)mgEndMsg(M,p)});
  render();beep(SND.win);confetti(26);
}
function mgEndMsg(M,p){
  if(M.game&&M.game.endMsg){sendSafe(p.conn,M.game.endMsg(M,p));return}
  const x=(M.rk||[]).find(r=>r.uid===p.uid),t=H.mgAll.get(p.uid)||{pts:0};
  const so=M.back==='lobby'?1:0;sendSafe(p.conn,x?{t:'mg',k:'end',solo:so,rank:x.rank,of:M.rk.length,w:x.w,d:x.d,l:x.l,pts:x.pts,all:t.pts}:{t:'mg',k:'end',solo:so,none:1,all:t.pts});
}
function mgSync(p){
  const M=H.mg;if(!M||!p.online)return;
  if(M.ph==='menu')sendSafe(p.conn,mgMenuMsg(p));
  else if(M.ph==='play')M.game.sync(M,p);
  else mgEndMsg(M,p);
}
function mgBack(full){
  const M=H.mg;if(!M)return;
  if(M.ph==='play'){try{M.game.stop(M)}catch(e){}}
  clearInterval(H.mgTimer);H.mgTimer=null;
  if(M.ph!=='menu'||full)H.mgT0=Date.now();
  else if(M.due)H.mgT0=Date.now()-Math.max(0,H.set.mg-5)*60000;
  const back=M.back;H.mg=null;H.phase=back;
  if(back==='sp'){spAfterMg();return}   // kendi hızında: mini oyundan sonra sonuçlarH.revAt=Date.now();if(back==='end')repAuto();if(back==='rev')advArm();
  plist().forEach(p=>{if(!p.online)return;if(back==='rev'){ranked();sendSafe(p.conn,Object.assign(resMsg(p),{re:1}))}else sendState(p)});
  render();
}
function mgSnooze(){H.mgT0=Date.now()-Math.max(0,H.set.mg-5)*60000;render()}
// soru arası süre dolduysa sonuç ekranında kendiliğinden açılır
setInterval(()=>{
  if(MODE!=='host'||H.phase!=='rev'||H.menu||!mgDue())return;
  if(!document.querySelector('.mgdue')){render();return}
  if(Date.now()-(H.revAt||0)>=12000)mgOpen('rev');
},1000);

// ---------- tahta görünümü ----------
function mgHTML(){
  const M=H.mg;if(!M)return '';
  if(M.ph==='menu')return mgMenuHTML(M);
  if(M.ph==='play')return M.game.boardHTML(M);
  return mgResultHTML(M);
}
function mgGamesHTML(M){
  const cnt=new Map();M.votes.forEach(g=>cnt.set(g,(cnt.get(g)||0)+1));
  return M.gs.map(g=>`<div class="mgg"><div class="mge">${g.e}</div><b>${esc(g.n)}</b><small>${esc(g.d)}</small>${M.gs.length>1?`<span class="mgvc">🗳️ ${cnt.get(g.id)||0}</span>`:''}</div>`).join('');
}
function mgMenuHTML(M){
  const one=M.gs.length===1,left=Math.max(0,Math.ceil((M.t0+M.dur-Date.now())/1000));
  return `<div class="bq mgb"><div class="bq-top"><span class="pill">🎮 ${M.back==='lobby'?'Mini oyun':'Mini oyun molası'}</span><span class="sp"></span>${M.due?`<span class="pill">⏰ ${H.set.mg} dakika doldu</span>`:''}</div>
  <div class="mgmid${M.gs.length>3?' many':''}"><div class="mgh">${M.back==='lobby'?'Hazır mısınız?':'Dikkat molası!'}</div><div class="mgsub">${one?'Birazdan başlıyor · telefonlardan oynanacak 📱':'Telefonundan oyunu seç · en çok oy alan başlar 🗳️'}</div>
  <div class="mggs" id="mgg">${mgGamesHTML(M)}</div><div class="mgcd"><b id="mgc">${left}</b></div></div>
  <div class="bq-foot">${M.back==='lobby'?`<button class="btn ghost" data-a="mgskip">← Lobiye dön</button>`:(M.back==='end'?`<button class="btn ghost" data-a="mgskip">← Sonuçlara dön</button>`:(M.due?`<button class="btn ghost" data-a="mgskip">⏭ 5 dk sonra</button>`:(M.back==='teach'?`<button class="btn ghost" data-a="mgskip">☕ Oyunsuz mola</button>`:'')))}${dockHTML()}<span class="sp"></span>${M.back==='rev'?`<button class="btn y" data-a="mgcont">Oynamadan devam et ▶</button>`:''}<button class="btn go" data-a="mgnow">🎮 Şimdi başlat</button></div></div>`;
}
function mgResultHTML(M){
  const a=M.rk||[];
  const pod=podiumHTML(a.map(x=>({rank:x.rank,av:x.p.av,name:x.p.name,cls:x.p.cls,pts:x.pts})));
  const list=a.slice(0,8).map(x=>{const t=H.mgAll.get(x.uid);return `<div class="lbr"><b>${x.rank}</b>${avImg(x.p.av)}<span class="nm">${esc(x.p.name)}</span><i>🏆${x.w} 🤝${x.d} 💔${x.l}</i><span class="pt">${x.pts}</span>${t&&t.pts>x.pts?`<em>toplam ${t.pts}</em>`:''}</div>`}).join('');
  return `<div class="bq en"><div class="en-t">🏁 ${esc(M.game.n)} bitti!</div>
  ${M.game.resultBody?M.game.resultBody(M):`<div class="en-body"><div class="podium">${pod||'<div class="empty">Maç oynanmadı</div>'}</div>
  <div class="cls2 mgl2"><div class="lb-h">🏆 ${M.back==='lobby'?'Bu oyunun puanları':'Bu molanın puanları'}</div>${M.back==='lobby'?'':'<div class="mgnote">Quiz puanından ayrı tutulur</div>'}${list||'<div class="empty">—</div>'}</div></div>`}
  ${M.back==='lobby'?`<div class="bq-foot"><button class="btn ghost" data-a="stop">← Geri</button>${dockHTML('end')}<span class="sp"></span>${repBtnHTML()}<button class="btn ghost" data-a="mgback">Lobiye dön</button><button class="btn go" data-a="msolo">🔁 Yeniden oyna</button></div></div>`:`<div class="bq-foot">${endBtn()}${dockHTML(M.back==='end'?'end':'')}<span class="sp"></span><button class="btn go" data-a="mgback">${M.back==='end'?'Sonuçlara dön ▶':'Derse dön ▶'}</button></div></div>`}`;
}

// ---------- DÜELLO (kılıç ve kalkan) ----------
// Sırayla biri saldırır, öteki savunur. İkisi de bir yön seçer (↑ → ↓ ←).
// Aynı yön = vuruş engellenir. Farklı yön = savunan 1 ❤️ kaybeder. Hız gerekmez.
const DU={HP:3,MAXR:8,PICK:10000,REV:2600,FIN:3400,BOTWAIT:6000,GRACE:25000,FF:15000,W:3,D:1,L:0};
const BOT_AV='2.2.2.0.2.3.2.0.1.1.8.0';
const duHearts=n=>'❤️'.repeat(Math.max(0,n))+'🖤'.repeat(Math.max(0,DU.HP-n));
const duOn=uid=>{const p=H.players.get(uid);return !!(p&&p.online)};
function duOpp(u){
  if(u==='bot')return{n:'Hoca Bot 🤖',av:BOT_AV,bot:1};
  const p=H.players.get(u);
  return{n:p?p.name:'?',av:(p&&p.av)||'',g:p&&p.members&&p.members.length?1:0};
}
const duEnt=(M,uid)=>{let e=M.d.pl.get(uid);if(!e){e={mid:0,wait:Date.now(),last:null};M.d.pl.set(uid,e)}return e};
const duBase=(M,uid,k)=>({t:'mg',g:'duel',k,left:Math.max(0,(M.end-Date.now())/1000),tot:M.st.get(uid)||{w:0,d:0,l:0,pts:0}});
function duEnq(M,uid){
  const e=duEnt(M,uid);e.mid=0;e.wait=Date.now();
  const p=H.players.get(uid);if(p&&p.online)sendSafe(p.conn,duBase(M,uid,'wait'));
  M.d.dirty=true;
}
function duMsg(M,m,i){
  const b=duBase(M,m.u[i],m.st==='pick'?'duel':(m.st==='rev'?'rr':'fin'));
  Object.assign(b,{mid:m.id,r:m.r,R:DU.MAXR,hp:[m.hp[i],m.hp[1-i]],opp:duOpp(m.u[1-i])});
  const c=m.cur;
  if(m.st==='pick')Object.assign(b,{role:c.att===i?'a':'d',pl:Math.max(0,(c.dl-Date.now())/1000),ch:c.ch[i]});
  else if(m.st==='rev')Object.assign(b,{role:c.att===i?'a':'d',a:c.ch[c.att],dd:c.ch[1-c.att],blk:!!c.blk,mine:c.ch[i],auto:!!c.auto[i]});
  else Object.assign(b,{res:m.res[i],pts:m.pts[i],ff:m.ff===1-i});
  return b;
}
function duSend(M,m,only){
  [0,1].forEach(i=>{
    const u=m.u[i];if(u==='bot'||(only&&u!==only))return;
    const p=H.players.get(u);if(p&&p.online)sendSafe(p.conn,duMsg(M,m,i));
  });
}
function duRound(M,m){
  m.r++;
  const att=(m.r%2===1)?m.first:1-m.first;
  m.cur={r:m.r,att,ch:[null,null],auto:[0,0],blk:false,dl:Date.now()+DU.PICK,bAt:Date.now()+700+rnd(1600)};
  m.st='pick';m.ev='';
  duSend(M,m);M.d.dirty=true;
}
function duNew(M,a,b){
  const d=M.d,m={id:++d.seq,u:[a,b],hp:[DU.HP,DU.HP],r:0,first:rnd(2),st:'pick',cur:null,until:0,res:null,pts:null,ev:'',bot:b==='bot',ff:-1};
  d.mt.set(m.id,m);
  [a,b].forEach(u=>{if(u!=='bot'){const e=duEnt(M,u);e.mid=m.id;e.last=(u===a?b:a)}});
  duRound(M,m);
}
function duResolve(M,m){
  const c=m.cur;
  for(let i=0;i<2;i++)if(c.ch[i]==null){c.ch[i]=rnd(4);c.auto[i]=1}
  const a=c.att,df=1-a;c.blk=c.ch[a]===c.ch[df];
  if(!c.blk)m.hp[df]=Math.max(0,m.hp[df]-1);
  m.st='rev';m.until=Date.now()+DU.REV;m.ev=c.blk?'🛡️':'💥';
  duSend(M,m);M.d.dirty=true;
}
function duFinish(M,m,ff){
  const h=m.hp;let w=-1;
  if(ff>=0)w=1-ff;else if(h[0]!==h[1])w=h[0]>h[1]?0:1;
  m.res=[0,1].map(i=>w<0?'d':(w===i?'w':'l'));
  m.pts=m.res.map(r=>r==='w'?DU.W:(r==='d'?DU.D:DU.L));
  m.ff=ff;
  [0,1].forEach(i=>{const u=m.u[i];if(u==='bot')return;const s=mgStat(M,u),r=m.res[i];s[r]++;s.pts+=m.pts[i]});
  m.st='fin';m.until=Date.now()+DU.FIN;
  duSend(M,m);M.d.dirty=true;
}
const DUEL={id:'duel',n:'Düello',e:'⚔️',dur:180,
  d:'Kılıç ve kalkan! Saldırırken vuracağın yönü, savunurken kalkanını tutacağın yönü seç.',
  t:'Telefonda ▲ ▶ ▼ ◀ tuşlarıyla kılıç-kalkan düellosu · 3 dk · puanlar ayrı tutulur',
  start(M){
    M.d={mt:new Map(),pl:new Map(),seq:Math.floor(Math.random()*900000)+1000,up:0,dirty:true};
    plist().forEach(p=>{if(p.online)duEnq(M,p.uid)});
  },
  sync(M,p){
    const d=M.d,e=duEnt(M,p.uid),m=e.mid&&d.mt.get(e.mid);
    if(m&&m.u.includes(p.uid)){duSend(M,m,p.uid);return}
    if(Date.now()>=M.end){sendSafe(p.conn,duBase(M,p.uid,'up'));return}
    duEnq(M,p.uid);
  },
  msg(M,p,m){
    const d=M.d;if(!d||m.t!=='mgc')return;
    const e=d.pl.get(p.uid);if(!e||!e.mid)return;
    const mt=d.mt.get(e.mid);if(!mt||mt.st!=='pick'||mt.id!==m.m||mt.cur.r!==m.r)return;
    const i=mt.u.indexOf(p.uid);if(i<0||mt.cur.ch[i]!=null)return;
    const dir=m.d;if(!Number.isInteger(dir)||dir<0||dir>3)return;
    mt.cur.ch[i]=dir;
    if(mt.cur.ch[0]!=null&&mt.cur.ch[1]!=null)duResolve(M,mt);
  },
  stop(M){const d=M.d;if(!d)return;d.mt.forEach(m=>{if(m.st==='pick'||m.st==='rev')duFinish(M,m,-1)})},
  // true döndürürse mola biter
  tick(M,now){
    const d=M.d;
    d.mt.forEach(m=>{
      if(m.st==='pick'||m.st==='rev'){
        const gone=[0,1].filter(i=>{const u=m.u[i];if(u==='bot')return false;const p=H.players.get(u);return !p||(!p.online&&now-(p.offAt||0)>DU.FF)});
        if(gone.length===2){d.mt.delete(m.id);[0,1].forEach(i=>{const e=d.pl.get(m.u[i]);if(e)e.mid=0});d.dirty=true;return}
        if(gone.length===1){duFinish(M,m,gone[0]);return}
      }
      if(m.st==='pick'){
        const c=m.cur;
        if(m.bot){const bi=m.u[0]==='bot'?0:1;if(c.ch[bi]==null&&now>=c.bAt)c.ch[bi]=rnd(4)}
        if((c.ch[0]!=null&&c.ch[1]!=null)||now>=c.dl)duResolve(M,m);
      }else if(m.st==='rev'){
        if(now>=m.until){if(m.hp[0]<=0||m.hp[1]<=0||m.r>=DU.MAXR)duFinish(M,m,-1);else duRound(M,m)}
      }else if(m.st==='fin'){
        if(now>=m.until){
          d.mt.delete(m.id);
          m.u.forEach(u=>{
            if(u==='bot')return;
            const e=d.pl.get(u);if(e)e.mid=0;
            if(now<M.end&&duOn(u))duEnq(M,u);
            else{const p=H.players.get(u);if(p&&p.online)sendSafe(p.conn,duBase(M,u,'up'))}
          });
          d.dirty=true;
        }
      }
    });
    if(now<M.end){
      // eşleştirme: en uzun bekleyen önce; hemen aynı rakiple karşılaşma
      const W=[...d.pl.entries()].filter(([u,e])=>!e.mid&&duOn(u)).sort((a,b)=>a[1].wait-b[1].wait);
      const used=new Set();
      for(const [u,e] of W){
        if(used.has(u))continue;
        let o=W.find(([v,f])=>v!==u&&!used.has(v)&&v!==e.last&&u!==f.last);
        if(!o)o=W.find(([v,f])=>v!==u&&!used.has(v)&&(now-e.wait>4000||now-f.wait>4000));
        if(o){used.add(u);used.add(o[0]);duNew(M,u,o[0])}
        else if(now-e.wait>DU.BOTWAIT&&W.filter(x=>!used.has(x[0])).length===1){used.add(u);duNew(M,u,'bot')}
      }
    }else{
      if(!d.up){
        d.up=now;
        d.pl.forEach((e,u)=>{if(!e.mid){const p=H.players.get(u);if(p&&p.online)sendSafe(p.conn,duBase(M,u,'up'))}});
      }
      if(now-d.up>DU.GRACE)d.mt.forEach(m=>{if(m.st==='pick'||m.st==='rev')duFinish(M,m,-1)});
      if(!d.mt.size)return true;
    }
    if(d.dirty){d.dirty=false;DUEL.boardUpd(M)}
    return false;
  },
  boardUpd(M){
    const a=$('#mga'),l=$('#mgl'),q=$('#mgq'),t=$('#mgh');
    if(a){a.innerHTML=duArenaHTML(M);a.className='mga s'+duScale(M.d.mt.size)}if(l)l.innerHTML=duChampHTML(M);if(q)q.textContent=duQTxt(M);
    if(t)t.textContent=Date.now()>=M.end?'⏰ Süre doldu · son maçlar bitiyor…':'Telefonlarda yön tuşlarıyla oynanıyor 📱';
  },
  boardHTML(M){
    const left=Math.max(0,M.end-Date.now());
    return `<div class="bq mgb"><div class="bq-top"><span class="pill">⚔️ Düello</span><div class="tm"><i id="mgt" style="width:${left/M.dur*100}%"></i></div><span class="tn mgtn" id="mgtn">${mgFmt(left/1000)}</span><span class="pill" id="mgq">${duQTxt(M)}</span></div>
    <div class="mgbody"><div class="mga s${duScale(M.d.mt.size)}" id="mga">${duArenaHTML(M)}</div><div class="mgch"><div class="lb-h">🏆 Şampiyonlar</div><div id="mgl">${duChampHTML(M)}</div></div></div>
    <div class="bq-foot"><button class="btn ghost" data-a="mgstop">${Date.now()-M.endArm<4000?'Emin misin? Tekrar dokun':(M.back==='lobby'?'⏹ Oyunu bitir':'⏹ Molayı bitir')}</button>${dockHTML()}<span class="sp"></span><span class="mghint" id="mgh">Telefonlarda yön tuşlarıyla oynanıyor 📱</span></div></div>`;
  }};
MG_GAMES.push(DUEL);
const duScale=n=>n<=4?1:(n<=9?2:(n<=15?3:4));
function duQTxt(M){
  const d=M.d;if(!d)return '';
  const w=[...d.pl.entries()].filter(([u,e])=>!e.mid&&duOn(u)).length;
  return `⚔️ ${d.mt.size} maç · ⏳ ${w} bekliyor`;
}
function duSide(m,i){
  const o=duOpp(m.u[i]),win=m.st==='fin'&&m.res&&m.res[i]==='w';
  return `<div class="dcs${win?' win':''}">${avImg(o.av)}<b>${esc(o.n)}</b><span>${duHearts(m.hp[i])}</span></div>`;
}
function duArenaHTML(M){
  const all=[...M.d.mt.values()],ms=all.slice(0,18);
  if(!ms.length)return `<div class="empty">Maçlar kuruluyor…</div>`;
  return ms.map(m=>`<div class="dc ${m.st}">${duSide(m,0)}<div class="dcm">${m.st==='fin'?((m.res[0]==='w'||m.res[1]==='w')?'🏆':'🤝'):(m.st==='rev'?m.ev:'⚔️')}</div>${duSide(m,1)}</div>`).join('')+(all.length>18?`<div class="dcx">+${all.length-18} maç daha</div>`:'');
}
function duChampHTML(M){
  const a=mgRank(M).slice(0,8);
  if(!a.length)return `<div class="empty">İlk maçlar sürüyor…</div>`;
  return a.map(x=>`<div class="lbr"><b>${x.rank}</b>${avImg(x.p.av)}<span class="nm">${esc(x.p.name)}</span><i>🏆${x.w} 🤝${x.d} 💔${x.l}</i><span class="pt">${x.pts}</span></div>`).join('');
}

// ---------- Ping Pong (ikili maç, 3 olan kazanır; puan tablosuna yazılmaz) ----------
// Top, kendisine doğru gelen oyuncunun telefonunda hesaplanır (gecikme hissedilmez); tahta yalnızca
// eşleştirir, vuruşları karşıya aktarır ve skoru tutar. Tek kalan öğrenci telefonundaki botla oynar.
const PPG={WIN:3,FIN:3600,FF:6000,STALL:7000,GRACE:30000,BOTWAIT:5000};
const ppName=u=>duOpp(u).n;
const ppBase=(M,uid,k)=>({t:'mg',g:'pong',k,left:Math.max(0,(M.end-Date.now())/1000),wins:M.d.wn.get(uid)||0});
function ppEnq(M,uid,why){
  const e=duEnt(M,uid);e.mid=0;e.wait=Date.now();
  const p=H.players.get(uid);if(p&&p.online)sendSafe(p.conn,Object.assign(ppBase(M,uid,'wait'),why?{why}:{}));
  M.d.dirty=true;
}
function ppTo(M,m,i,o){
  const u=m.u[i];if(u==='bot')return;
  const p=H.players.get(u);if(p&&p.online)sendSafe(p.conn,Object.assign(ppBase(M,u,o.k),{mid:m.id,s:m.s,sc:[m.sc[i],m.sc[1-i]]},o));
}
function ppServe(M,m,first,w){
  m.act=Date.now();
  const vx=(Math.random()*.4+.12)*(rnd(2)?1:-1);
  [0,1].forEach(i=>ppTo(M,m,i,{k:first?'pong':'ps',opp:duOpp(m.u[1-i]),bot:m.bot?1:0,to:m.to===i?1:0,vx,w:w<0?-1:(w===i?1:0)}));
}
const PP_VS1=5000,PP_VS2=3000;
function ppNew(M,a,b){
  const d=M.d,now=Date.now(),m={id:++d.seq,u:[a,b],sc:[0,0],s:0,to:rnd(2),st:'vs',vsUntil:now+(d.intro?PP_VS1:PP_VS2),until:0,bot:b==='bot',act:now,w:-1};
  d.mt.set(m.id,m);
  [a,b].forEach(u=>{if(u!=='bot'){const e=duEnt(M,u);e.mid=m.id;e.last=(u===a?b:a)}});
  ppVsSend(M,m);M.d.dirty=true;
}
function ppVsSend(M,m){
  const pl=Math.max(0,(m.vsUntil-Date.now())/1000);
  [0,1].forEach(i=>ppTo(M,m,i,{k:'vs',opp:duOpp(m.u[1-i]),me:duOpp(m.u[i]),pl,T:pl}));
}
function ppFin(M,m,w){
  const d=M.d;m.st='fin';m.w=w;m.until=Date.now()+PPG.FIN;
  if(w>=0&&m.u[w]!=='bot'){
    d.res.push({w:m.u[w],wn:ppName(m.u[w]),wa:duOpp(m.u[w]).av,ln:ppName(m.u[1-w]),sc:[m.sc[w],m.sc[1-w]]});
    d.wn.set(m.u[w],(d.wn.get(m.u[w])||0)+1);
  }
  [0,1].forEach(i=>ppTo(M,m,i,{k:'fin',res:w<0?'d':(w===i?'w':'l'),opp:duOpp(m.u[1-i])}));
  d.dirty=true;
}
function ppPoint(M,m,w){
  m.sc[w]++;m.s++;M.d.dirty=true;
  if(m.sc[w]>=PPG.WIN)ppFin(M,m,w);else{m.to=1-w;ppServe(M,m,false,w)}
}
const ppLead=m=>m.sc[0]===m.sc[1]?-1:(m.sc[0]>m.sc[1]?0:1);
const PONG={id:'pong',n:'Ping Pong',e:'🏓',dur:180,
  d:'Rastgele bir rakiple ping pong! ◀ ▶ tuşlarıyla raketini oynat, 3 sayı yapan kazanır.',
  t:'Telefonda ◀ ▶ tuşlarıyla ikili ping pong · 3 olan kazanır · puan yok, sadece kazananlar',
  start(M){
    M.d={mt:new Map(),pl:new Map(),seq:Math.floor(Math.random()*900000)+1000,up:0,dirty:true,res:[],wn:new Map(),intro:true,vsAll:0};
    plist().forEach(p=>{if(p.online)ppEnq(M,p.uid)});
  },
  sync(M,p){
    const d=M.d,e=duEnt(M,p.uid),m=e.mid&&d.mt.get(e.mid);
    if(m&&m.u.includes(p.uid)){
      if(m.st==='vs')ppVsSend(M,m);
      else if(m.st==='play')ppServe(M,m,true,-1);
      else{const i=m.u.indexOf(p.uid);ppTo(M,m,i,{k:'fin',res:m.w<0?'d':(m.w===i?'w':'l'),opp:duOpp(m.u[1-i])})}
      return;
    }
    if(Date.now()>=M.end){sendSafe(p.conn,ppBase(M,p.uid,'up'));return}
    ppEnq(M,p.uid);
  },
  msg(M,p,m){
    const d=M.d;if(!d||m.t!=='mgc')return;
    const e=d.pl.get(p.uid);if(!e||!e.mid)return;
    const mt=d.mt.get(e.mid);if(!mt||mt.st!=='play'||mt.id!==m.m)return;
    const i=mt.u.indexOf(p.uid);if(i<0)return;
    const num=v=>typeof v==='number'&&isFinite(v);
    if(m.k==='d'){if(num(m.x)&&num(m.d))ppTo(M,mt,1-i,{k:'pd',x:Math.min(1,Math.max(0,m.x)),d:Math.sign(m.d)})}
    else if(m.k==='hit'){
      if(m.s!==mt.s||!num(m.x)||!num(m.vx)||!num(m.vy))return;
      mt.act=Date.now();
      ppTo(M,mt,1-i,{k:'pb',x:Math.min(1,Math.max(0,m.x)),vx:Math.max(-1,Math.min(1,m.vx)),vy:Math.max(.3,Math.min(1.4,Math.abs(m.vy)))});
    }else if(m.k==='miss'){
      if(m.s!==mt.s)return;
      ppPoint(M,mt,(m.bot&&mt.bot)?i:1-i);
    }
  },
  stop(M){const d=M.d;if(!d)return;d.mt.forEach(m=>{if(m.st==='play'||m.st==='vs')ppFin(M,m,ppLead(m))})},
  tick(M,now){
    const d=M.d;
    if(d.vsAll){const c=$('#vscd');if(c)c.textContent=Math.max(1,Math.ceil((d.vsAll-now)/1000));if(now>=d.vsAll){d.vsAll=0;render()}}
    d.mt.forEach(m=>{
      if(m.st==='vs'&&now>=m.vsUntil){m.st='play';ppServe(M,m,true,-1);d.dirty=true}
      if(m.st==='play'||m.st==='vs'){
        const gone=[0,1].filter(i=>{const u=m.u[i];if(u==='bot')return false;const p=H.players.get(u);return !p||(!p.online&&now-(p.offAt||0)>PPG.FF)});
        if(gone.length){
          d.mt.delete(m.id);
          [0,1].forEach(i=>{const u=m.u[i];if(u==='bot')return;const e=d.pl.get(u);if(e)e.mid=0;if(!gone.includes(i)){if(now<M.end)ppEnq(M,u,'left');else{const p=H.players.get(u);if(p&&p.online)sendSafe(p.conn,ppBase(M,u,'up'))}}});
          d.dirty=true;return;
        }
        if(m.st==='play'&&now-m.act>PPG.STALL)ppServe(M,m,true,-1);
      }else if(m.st==='fin'&&now>=m.until){
        d.mt.delete(m.id);
        m.u.forEach(u=>{
          if(u==='bot')return;
          const e=d.pl.get(u);if(e)e.mid=0;
          if(now<M.end&&duOn(u))ppEnq(M,u);
          else{const p=H.players.get(u);if(p&&p.online)sendSafe(p.conn,ppBase(M,u,'up'))}
        });
        d.dirty=true;
      }
    });
    if(now<M.end){
      const W=[...d.pl.entries()].filter(([u,e])=>!e.mid&&duOn(u)).sort((a,b)=>a[1].wait-b[1].wait);
      const used=new Set();
      for(const [u,e] of W){
        if(used.has(u))continue;
        let o=W.find(([v,f])=>v!==u&&!used.has(v)&&v!==e.last&&u!==f.last);
        if(!o)o=W.find(([v,f])=>v!==u&&!used.has(v)&&(now-e.wait>3000||now-f.wait>3000));
        if(o){used.add(u);used.add(o[0]);if(rnd(2))ppNew(M,u,o[0]);else ppNew(M,o[0],u)}
        else if(now-e.wait>PPG.BOTWAIT&&W.filter(x=>!used.has(x[0])).length===1){used.add(u);ppNew(M,u,'bot')}
      }
      // oyunun başındaki ilk eşleşmeler: tahtada 5 sn büyük gösteri
      if(d.intro&&d.mt.size){d.intro=false;d.vsAll=now+PP_VS1;render();try{beep([[98,.16,'sawtooth',.14],[98,.16,'sawtooth',.14],[131,.16,'sawtooth',.14],[196,.55,'square',.12]])}catch(e){}}
    }else{
      if(!d.up){
        d.up=now;
        d.pl.forEach((e,u)=>{if(!e.mid){const p=H.players.get(u);if(p&&p.online)sendSafe(p.conn,ppBase(M,u,'up'))}});
      }
      if(now-d.up>PPG.GRACE)d.mt.forEach(m=>{if(m.st==='play'||m.st==='vs')ppFin(M,m,ppLead(m))});
      if(!d.mt.size)return true;
    }
    if(d.dirty){d.dirty=false;PONG.boardUpd(M)}
    return false;
  },
  boardUpd(M){
    const a=$('#mga'),l=$('#mgl'),q=$('#mgq'),t=$('#mgh');
    if(a){a.innerHTML=ppArenaHTML(M);a.className='mga s'+duScale(M.d.mt.size)}if(l)l.innerHTML=ppWinHTML(M);if(q)q.textContent=ppQTxt(M);
    if(t)t.textContent=Date.now()>=M.end?'⏰ Süre doldu · son maçlar bitiyor…':'Telefonlarda ◀ ▶ tuşlarıyla oynanıyor 📱';
  },
  boardHTML(M){
    const left=Math.max(0,M.end-Date.now());
    if(M.d.vsAll&&Date.now()<M.d.vsAll)return ppVsHTML(M);
    return `<div class="bq mgb"><div class="bq-top"><span class="pill">🏓 Ping Pong</span><div class="tm"><i id="mgt" style="width:${left/M.dur*100}%"></i></div><span class="tn mgtn" id="mgtn">${mgFmt(left/1000)}</span><span class="pill" id="mgq">${ppQTxt(M)}</span></div>
    <div class="mgbody"><div class="mga s${duScale(M.d.mt.size)}" id="mga">${ppArenaHTML(M)}</div><div class="mgch"><div class="lb-h">🏆 Kazananlar</div><div id="mgl">${ppWinHTML(M)}</div></div></div>
    <div class="bq-foot"><button class="btn ghost" data-a="mgstop">${Date.now()-M.endArm<4000?'Emin misin? Tekrar dokun':(M.back==='lobby'?'⏹ Oyunu bitir':'⏹ Molayı bitir')}</button>${dockHTML()}<span class="sp"></span><span class="mghint" id="mgh">Telefonlarda ◀ ▶ tuşlarıyla oynanıyor 📱</span></div></div>`;
  },
  // sonuç ekranı: puan yok; kim kimi yendi
  resultBody(M){
    const g=new Map();
    (M.d.res||[]).forEach(r=>{let x=g.get(r.w);if(!x){x={n:r.wn,av:r.wa,l:[]};g.set(r.w,x)}x.l.push(r)});
    const a=[...g.values()].sort((x,y)=>y.l.length-x.l.length||x.n.localeCompare(y.n,'tr'));
    if(!a.length)return `<div class="en-body ppres"><div class="empty">Bu sefer kazanan çıkmadı 🏓</div></div>`;
    return `<div class="en-body ppres n${a.length>12?3:(a.length>6?2:1)}">${a.slice(0,24).map(x=>`<div class="ppw1">${avImg(x.av)}<div class="ppw2"><b>🏆 ${esc(x.n)}</b><span>${x.l.map(r=>`${esc(r.ln)} <i>${r.sc[0]}–${r.sc[1]}</i>`).join(' · ')}</span></div></div>`).join('')}${a.length>24?`<div class="dcx">+${a.length-24} kazanan daha</div>`:''}</div>`;
  },
  endMsg(M,p){
    return{t:'mg',g:'pong',k:'end',solo:M.back==='lobby'?1:0,ws:(M.d.res||[]).filter(r=>r.w===p.uid).map(r=>({n:r.ln,sc:r.sc}))};
  }};
MG_GAMES.push(PONG);
// oyun başı: tahtada bütün eşleşmeler, avatarlar iki yandan gelip çarpışır
function ppVsHTML(M){
  const ms=[...M.d.mt.values()].filter(m=>m.st==='vs'),n=ms.length,z=n<=2?1:n<=4?2:n<=8?3:4,st=Math.min(.16,1.4/Math.max(1,n));
  const side=(u,c)=>{const o=duOpp(u);return `<div class="vs-p ${c}">${avImg(o.av)}<b>${esc(o.n)}</b></div>`};
  return `<div class="bq mgb vsb"><div class="bq-top"><span class="pill">🏓 Ping Pong</span><span class="sp"></span><span class="pill vs-cd" id="vscd">${Math.max(1,Math.ceil((M.d.vsAll-Date.now())/1000))}</span></div>
  <div class="vs-h"><div class="vs-t">🏓 Bereit? Los geht's! 🏓</div><div class="vs-s">Kim kiminle oynuyor?</div></div>
  <div class="vs-g z${z}">${ms.map((m,k)=>`<div class="vs-c" style="--d:${(k*st).toFixed(2)}s">${side(m.u[0],'l')}<div class="vs-x">VS</div>${side(m.u[1],'r')}</div>`).join('')}</div>
  <div class="bq-foot">${dockHTML()}<span class="sp"></span><span class="mghint">📱 Rakibin telefonunda da görünüyor</span></div></div>`;
}
function ppQTxt(M){
  const d=M.d;if(!d)return '';
  const w=[...d.pl.entries()].filter(([u,e])=>!e.mid&&duOn(u)).length;
  return `🏓 ${d.mt.size} maç · ⏳ ${w} bekliyor`;
}
function ppSide(m,i){
  const o=duOpp(m.u[i]),win=m.st==='fin'&&m.w===i;
  return `<div class="dcs${win?' win':''}">${avImg(o.av)}<b>${esc(o.n)}</b><span class="ppn">${m.sc[i]}</span></div>`;
}
function ppArenaHTML(M){
  const all=[...M.d.mt.values()],ms=all.slice(0,18);
  if(!ms.length)return `<div class="empty">Maçlar kuruluyor…</div>`;
  return ms.map(m=>`<div class="dc ${m.st==='fin'?'fin':(m.st==='vs'?'pick ppvs':'pick')}">${ppSide(m,0)}<div class="dcm">${m.st==='fin'?(m.w>=0?'🏆':'🤝'):(m.st==='vs'?'<span class="vs-mini">VS</span>':'🏓')}</div>${ppSide(m,1)}</div>`).join('')+(all.length>18?`<div class="dcx">+${all.length-18} maç daha</div>`:'');
}
function ppWinHTML(M){
  const a=(M.d.res||[]).slice(-8).reverse();
  if(!a.length)return `<div class="empty">İlk maçlar sürüyor…</div>`;
  return a.map(r=>`<div class="lbr">${avImg(r.wa)}<span class="nm">${esc(r.wn)}</span><i>${r.sc[0]}–${r.sc[1]} · ${esc(r.ln)}</i></div>`).join('');
}

// ---------- telefon tarafı ----------
try{P.mgSeen=localStorage.getItem('dr6q.mgs')==='1'}catch(e){}
function mgPMsg(m){
  const now=performance.now();
  if(m.t==='mgm'){
    P.mg={ph:'menu',m,tEnd:now+(m.left||0)*1000,v:m.v!=null?m.v:(P.mg&&P.mg.ph==='menu'?P.mg.v:null)};P.mgSel=null;
  }else{
    if(m.g==='pong'){if(ppPMsg(m))return}else P.pp=null;
    if(m.k!=='duel'&&m.k!=='rr')P.mgSel=null;
    P.mg={ph:m.k,m,sEnd:now+(m.left||0)*1000,pEnd:now+(m.pl||0)*1000,tEnd:0};
    if(m.g==='erk'||m.g==='dlg')xPMsg(m);
    if(m.k==='duel'||m.k==='rr'){P.mgSeen=true;try{localStorage.setItem('dr6q.mgs','1')}catch(e){}}
    try{
      if(m.k==='rr')navigator.vibrate&&navigator.vibrate(m.blk?[20,30,20]:(m.role==='d'?[90,40,90]:50));
      if(m.k==='fin')navigator.vibrate&&navigator.vibrate(m.res==='w'?[40,40,40,40,80]:60);
    }catch(e){}
  }
  P.scr='mg';P.lost=false;render();
  if(m.k==='fin'&&m.res==='w'){try{confetti(18,1)}catch(e){}}
}
function mgPick(dir){
  const g=P.mg;if(!g||P.scr!=='mg'||g.ph!=='duel')return;
  const m=g.m;if(m.ch!=null||(P.mgSel&&P.mgSel.mid===m.mid&&P.mgSel.r===m.r))return;
  if(!sendSafe(P.conn,{t:'mgc',m:m.mid,r:m.r,d:dir})){toast('Bağlantı yok, tekrar dene');return}
  P.mgSel={mid:m.mid,r:m.r,d:dir};
  try{navigator.vibrate&&navigator.vibrate(25)}catch(e){}
  render();
}
const MG_ARR=['▲','▶','▼','◀'];
const mgKeys={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3,w:0,d:1,s:2,a:3};
document.addEventListener('keydown',e=>{
  if(MODE!=='play'||P.scr!=='mg'||!P.mg||P.mg.ph!=='duel'||/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))return;
  const k=mgKeys[e.key];if(k==null)return;
  e.preventDefault();mgPick(k);
});
setInterval(()=>{
  if(MODE!=='play'||P.scr!=='mg'||!P.mg)return;
  const g=P.mg,now=performance.now();
  const n=$('#mgn');if(n&&g.tEnd)n.textContent=Math.max(0,Math.ceil((g.tEnd-now)/1000));
  const s=$('#mgst');if(s&&g.sEnd)s.textContent=mgFmt((g.sEnd-now)/1000);
  const b=$('#mgpb');if(b&&g.pEnd){const f=Math.max(0,(g.pEnd-now)/DU.PICK);b.style.width=(f*100)+'%';b.classList.toggle('lo',f<.3)}
},200);
const mgRules=()=>`<div class="mgr"><div><b>⚔️ SALDIR</b> · rakibe hangi yönden vuracağını seç</div><div><b>🛡️ SAVUN</b> · kalkanını hangi yöne tutacağını seç</div><div>Aynı yönü seçersen vuruş <b>engellenir</b> 🛡️, farklıysa <b>isabet</b> 💥</div><div>3 canı ❤️ biten kaybeder · kazanana <b>3 puan</b>, beraberliğe 1</div></div>`;
const mgHeart=n=>duHearts(n);
const mgStatTxt=t=>t?`<div class="mgstat"><span>🏆 ${t.w}</span><span>🤝 ${t.d}</span><span>💔 ${t.l}</span><b>${t.pts} puan</b></div>`:'';
const mgExit=()=>`<button class="btn ghost" style="margin-top:.8rem" data-a="pexit">← Oyundan çık</button>`;
function mgTop(g,txt){return `<div class="mgtop"><span>${txt}</span><b id="mgst">${mgFmt(Math.max(0,((g.sEnd||0)-performance.now())/1000))}</b></div>`}
function mgFace(who,me,hp){
  const av=me?(P.grp&&P.grp.length?'':avCode(P.av)):who.av;
  return `<div class="mgfi${me?' me':' opp'}">${avImg(av)}<b>${me?esc(P.name):esc(who.n)}</b><span class="hp">${mgHeart(hp)}</span></div>`;
}
function mgPlayHTML(){
  const g=P.mg;
  if(!g)return `<div class="center"><div class="em2">🎮</div><div class="big2">Mini oyun</div></div>`;
  const m=g.m;
  if(m&&m.g==='pong')return ppPlayHTML(g);
  if(m&&m.g==='erk')return erkPlayHTML(g);
  if(m&&m.g==='dlg')return dlgPlayHTML(g);
  switch(g.ph){
    case'menu':{
      if(m.one){const x=m.games[0];return `<div class="center mgmn"><div class="em2">🎮</div><div class="big2">${m.solo?'Mini oyun!':'Mini oyun molası!'}</div><div class="mgone"><span>${x.e}</span><b>${esc(x.n)}</b></div>${x.id==='duel'?mgRules():`<div class="msg2">${esc(x.d)}</div>`}<div class="mgcnt">Başlıyor… <b id="mgn">${Math.max(0,Math.ceil((g.tEnd-performance.now())/1000))}</b></div>${emoRow()}${mgExit()}</div>`}
      return `<div class="center mgmn"><div class="em2">🎮</div><div class="big2">Hangi oyun?</div><div class="msg2">En çok oy alan başlar</div><div class="mgvl">${m.games.map(x=>`<button class="mgv${g.v===x.id?' on':''}" data-a="mgvote" data-g="${esc(x.id)}"><span>${x.e}</span><b>${esc(x.n)}</b><small>${esc(x.d)}</small></button>`).join('')}</div><div class="mgcnt"><b id="mgn">${Math.max(0,Math.ceil((g.tEnd-performance.now())/1000))}</b></div>${emoRow()}${mgExit()}</div>`;
    }
    case'wait':return `<div class="center mgw">${mgTop(g,'⚔️ Düello')}<div class="em2">⚔️</div><div class="big2">Rakip aranıyor…</div><div class="dots"><i></i><i></i><i></i></div>${P.mgSeen?'':mgRules()}${mgStatTxt(m.tot)}${emoRow()}${mgExit()}</div>`;
    case'duel':case'rr':return mgDuelHTML(g);
    case'fin':{
      const w=m.res==='w',d=m.res==='d';
      return `<div class="center mgf ${m.res}">${mgTop(g,'⚔️ Düello')}<div class="em2">${w?'🏆':(d?'🤝':'😅')}</div><div class="big2">${w?'KAZANDIN!':(d?'Berabere':'Bu sefer olmadı')}</div><div class="mgpts">${m.pts>0?'+'+m.pts+' puan':'0 puan'}</div>${m.ff?'<div class="msg2">Rakibin bağlantısı koptu</div>':''}${mgStatTxt(m.tot)}<div class="msg2">Yeni rakip aranıyor…</div>${emoRow()}${mgExit()}</div>`;
    }
    case'up':return `<div class="center mgw"><div class="em2">⏰</div><div class="big2">Süre doldu!</div>${mgStatTxt(m.tot)}<div class="msg2">Son maçlar bitince sonuçlar tahtada</div><div class="dots"><i></i><i></i><i></i></div>${emoRow()}${mgExit()}</div>`;
    case'end':{
      if(m.none)return `<div class="center"><div class="em2">🎮</div><div class="big2">${m.solo?'Oyun bitti':'Mola bitti'}</div><div class="msg2">${m.solo?'Bu oyunda maç oynamadın.':'Bu molada maç oynamadın.'}</div><div class="msg2">${m.solo?'Öğretmen yeni oyunu başlatınca devam…':'Öğretmen dersi başlatınca devam…'}</div>${emoRow()}${mgExit()}</div>`;
      const med=m.rank<=3?['🥇','🥈','🥉'][m.rank-1]:'🏁';
      return `<div class="center"><div class="em2">${med}</div><div class="big2">Düello bitti!</div><div class="rb"><div><small>${m.solo?'Puanın':'Mola puanın'}</small><b>${m.pts}</b></div><div><small>Sıran</small><b>${m.rank}<span>/${m.of}</span></b></div></div>${mgStatTxt({w:m.w,d:m.d,l:m.l,pts:m.pts})}<div class="msg2">${m.solo?'Öğretmen yeni oyunu başlatınca devam…':'Öğretmen dersi başlatınca devam…'}</div>${emoRow()}${mgExit()}</div>`;
    }
  }
  return '';
}
function mgDuelHTML(g){
  const m=g.m,rr=g.ph==='rr',att=m.role==='a';
  const sel=m.ch!=null?m.ch:(P.mgSel&&P.mgSel.mid===m.mid&&P.mgSel.r===m.r?P.mgSel.d:null);
  let role,msg='';
  if(!rr){
    role=att?`<div class="mgrole a">⚔️ SALDIR!<small>Rakibe hangi yönden vuracaksın?</small></div>`:`<div class="mgrole d">🛡️ SAVUN!<small>Kalkanını hangi yöne tutacaksın?</small></div>`;
    if(sel!=null)msg=`<div class="mgmsg">Seçtin ✓ Rakip bekleniyor…</div>`;
  }else{
    const blk=m.blk;
    role=att?(blk?`<div class="mgrole x">🛡️ Rakip engelledi!<small>Bir sonraki turda şansın var</small></div>`:`<div class="mgrole a">💥 İSABET!<small>Rakip −1 ❤️</small></div>`)
            :(blk?`<div class="mgrole d">🛡️ ENGELLEDİN!<small>Harika savunma</small></div>`:`<div class="mgrole x">💥 Vuruldun<small>−1 ❤️</small></div>`);
    if(m.auto)msg=`<div class="mgmsg">⏰ Süre doldu, yön rastgele seçildi</div>`;
  }
  const cell=d=>{
    if(!rr){
      const on=sel===d;
      return `<button class="dpb${on?' on':''}" data-a="mgdir" data-d="${d}"${sel!=null?' disabled':''}>${MG_ARR[d]}</button>`;
    }
    const isA=m.a===d,isD=m.dd===d;
    if(isA&&isD)return `<div class="dpb blk two">⚔️🛡️</div>`;
    if(isA)return `<div class="dpb hit">⚔️</div>`;
    if(isD)return `<div class="dpb shd">🛡️</div>`;
    return `<div class="dpb dim">${MG_ARR[d]}</div>`;
  };
  const cen=att?avImg(m.opp.av):avImg(P.grp&&P.grp.length?'':avCode(P.av));
  return `<div class="mgp">${mgTop(g,`⚔️ Tur ${m.r}/${m.R}`)}
  <div class="mgvs">${mgFace(null,true,m.hp[0])}<div class="mgvsx">VS</div>${mgFace(m.opp,false,m.hp[1])}</div>
  ${role}<div class="mgbar"><i id="mgpb" style="width:${rr?0:100}%"></i></div>
  <div class="dp ${att?'a':'d'}"><span></span>${cell(0)}<span></span>${cell(3)}<div class="dpc">${cen}</div>${cell(1)}<span></span>${cell(2)}<span></span></div>
  ${msg}</div>`;
}

// ---------- Ping Pong: telefon tarafı ----------
const PPC={PW:.26,PS:.95,R:.024,PYM:.905,PYO:.095,V0:.6,VMAX:1.12,BS:.68};
const ppFold=x=>{const R=PPC.R,w=1-2*R;let u=((x-R)/w)%2;if(u<0)u+=2;if(u>1)u=2-u;return R+u*w};
const ppClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function ppPos(b,now){const tt=Math.max(0,(now-b.t0)/1000)*b.f;return{x:ppFold(b.x0+b.vx*tt),y:b.y0+b.vy*tt}}
function ppSetServe(pp,m){
  pp.mode='cd';pp.ts=performance.now()+1300;pp.sv={to:m.to?1:0,vx:+m.vx||.2};pp.ball=null;pp.j=0;pp.miss=0;pp.be=(Math.random()-.5)*.38;
}
function ppPMsg(m){
  const now=performance.now();let pp=P.pp;
  if(m.k==='ps'&&(!pp||pp.mid!==m.mid||!P.mg||P.mg.ph!=='pong'))m.k='pong';
  if(m.k==='pong'){
    const old=pp&&pp.mid===m.mid?pp:null;
    pp=P.pp={mid:m.mid,s:m.s,sc:m.sc.slice(),opp:m.opp,bot:!!m.bot,px:old?old.px:.5,ox:old?old.ox:.5,od:0,fl:null,lt:now};
    ppSetServe(pp,m);P.ppDirs=new Map();P.ppDir=0;
    if(!P.ppRaf)P.ppRaf=requestAnimationFrame(ppFrame);
    return false;
  }
  if(m.k==='ps'){
    pp.s=m.s;pp.sc=m.sc.slice();
    if(m.w>=0){pp.fl={w:m.w,t:now};try{navigator.vibrate&&navigator.vibrate(m.w?[30,40,60]:70)}catch(e){}}
    ppSetServe(pp,m);
    const e=$('#ppsc');if(e)e.textContent=pp.sc[0]+' – '+pp.sc[1];
    return true;
  }
  if(m.k==='pb'){
    if(pp&&pp.mid===m.mid&&pp.s===m.s&&(pp.mode==='out'||pp.mode==='cd')){pp.ball={x0:m.x,y0:PPC.PYO,vx:m.vx,vy:Math.abs(m.vy),t0:now,f:1};pp.mode='in';pp.j=0;pp.miss=0}
    return true;
  }
  if(m.k==='pd'){if(pp&&pp.mid===m.mid){pp.ox=m.x;pp.od=m.d}return true}
  P.pp=null;return false;
}
function ppSend(o){const pp=P.pp;if(!pp)return;sendSafe(P.conn,Object.assign({t:'mgc',m:pp.mid,s:pp.s},o))}
function ppSetDir(){
  let d=0;P.ppDirs&&P.ppDirs.forEach(v=>{d=v});
  if(d===P.ppDir)return;P.ppDir=d;
  const pp=P.pp;if(pp)ppSend({k:'d',x:pp.px,d});
  document.querySelectorAll('.ppb').forEach(b=>b.classList.toggle('on',+b.dataset.d===d));
}
function ppFrame(now){
  const pp=P.pp;
  if(MODE!=='play'||P.scr!=='mg'||!P.mg||P.mg.ph!=='pong'||!pp){P.ppRaf=0;return}
  P.ppRaf=requestAnimationFrame(ppFrame);
  const C=PPC,dt=Math.min(.05,Math.max(0,(now-pp.lt)/1000));pp.lt=now;
  const lim=x=>ppClamp(x,C.PW/2,1-C.PW/2);
  pp.px=lim(pp.px+(P.ppDir||0)*C.PS*dt);
  let b=null;
  if(pp.mode==='cd'&&now>=pp.ts){
    const to=pp.sv.to;
    pp.ball={x0:.5,y0:.5,vx:pp.sv.vx,vy:to?C.V0:-C.V0,t0:pp.ts,f:(to||pp.bot)?1:.92};pp.mode=to?'in':'out';pp.j=0;pp.miss=0;
  }
  if(pp.mode==='in'){
    b=ppPos(pp.ball,now);
    if(!pp.j&&b.y>=C.PYM){
      pp.j=1;
      if(Math.abs(b.x-pp.px)<=C.PW/2+C.R){
        const off=ppClamp((b.x-pp.px)/(C.PW/2),-1,1),sp=Math.min(C.VMAX,Math.abs(pp.ball.vy)*1.06),vx=ppClamp(pp.ball.vx*.45+off*.62,-.85,.85);
        pp.ball={x0:b.x,y0:C.PYM,vx,vy:-sp,t0:now,f:pp.bot?1:.92};pp.mode='out';pp.j=0;pp.be=(Math.random()-.5)*.38;
        ppSend({k:'hit',x:b.x,vx,vy:sp});
        try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}
        b={x:b.x,y:C.PYM};
      }else pp.miss=1;
    }
    if(pp.miss&&b.y>1.08){ppSend({k:'miss'});pp.mode='w';b=null}
  }else if(pp.mode==='out'){
    b=ppPos(pp.ball,now);
    const B=pp.ball,th=(C.PYO-B.y0)/B.vy,hx=ppFold(B.x0+B.vx*th);
    if(pp.bot){
      const tx=hx+pp.be,dx=ppClamp(tx-pp.ox,-C.BS*dt,C.BS*dt);pp.ox=lim(pp.ox+dx);
      if(!pp.j&&b.y<=C.PYO){
        pp.j=1;
        if(Math.abs(b.x-pp.ox)<=C.PW/2+C.R){
          const sp=Math.min(C.VMAX,Math.abs(B.vy)*1.06),vx=ppClamp(B.vx*.45+(Math.random()*1.6-.8)*.62,-.85,.85);
          pp.ball={x0:b.x,y0:C.PYO,vx,vy:sp,t0:now,f:1};pp.mode='in';pp.j=0;pp.miss=0;b={x:b.x,y:C.PYO};
        }else pp.miss=1;
      }
      if(pp.mode==='out'&&pp.miss&&b.y<-.08){ppSend({k:'miss',bot:1});pp.mode='w';b=null}
    }else if(b.y<=C.PYO)b={x:hx,y:C.PYO};
  }
  if(pp.bot&&pp.mode!=='out'){const dx=ppClamp(.5-pp.ox,-C.BS*.6*dt,C.BS*.6*dt);pp.ox=lim(pp.ox+dx)}
  if(!pp.bot)pp.ox=lim(pp.ox+pp.od*C.PS*dt);
  ppDraw(pp,b,now);
}
function ppDraw(pp,b,now){
  const cv=$('#ppc');if(!cv)return;
  const dpr=Math.min(2,window.devicePixelRatio||1),W=Math.round(cv.clientWidth*dpr),Hh=Math.round(cv.clientHeight*dpr);
  if(!W||!Hh)return;
  if(cv.width!==W||cv.height!==Hh){cv.width=W;cv.height=Hh}
  const c=cv.getContext('2d'),C=PPC;
  c.fillStyle='#0f766e';c.fillRect(0,0,W,Hh);
  c.strokeStyle='#ffffff55';c.lineWidth=Math.max(2,W*.008);c.setLineDash([W*.04,W*.03]);c.beginPath();c.moveTo(0,Hh/2);c.lineTo(W,Hh/2);c.stroke();c.setLineDash([]);
  c.strokeStyle='#ffffff88';c.strokeRect(c.lineWidth/2,c.lineWidth/2,W-c.lineWidth,Hh-c.lineWidth);
  const pad=(x,y,col)=>{const w=C.PW*W,h=Math.max(8,Hh*.022),r=h/2,x0=x*W-w/2,y0=y*Hh-h/2;c.fillStyle=col;c.beginPath();c.moveTo(x0+r,y0);c.arcTo(x0+w,y0,x0+w,y0+h,r);c.arcTo(x0+w,y0+h,x0,y0+h,r);c.arcTo(x0,y0+h,x0,y0,r);c.arcTo(x0,y0,x0+w,y0,r);c.fill()};
  pad(pp.ox,C.PYO-.03,'#f87171');pad(pp.px,C.PYM+.03,'#fde047');
  c.textAlign='center';c.textBaseline='middle';
  if(pp.mode==='cd'){
    const left=Math.max(0,pp.ts-now);
    c.fillStyle='#fff';c.beginPath();c.arc(W/2,Hh/2,C.R*W*(1+.25*Math.sin(now/90)),0,7);c.fill();
    c.font=`900 ${Math.round(W*.075)}px system-ui,sans-serif`;c.fillStyle='#ffffffdd';
    c.fillText(pp.sv.to?'▼ Top sana geliyor':'▲ Top rakibe gidiyor',W/2,Hh*(pp.sv.to?.64:.36));
    if(pp.fl&&now-pp.fl.t<1300){c.font=`900 ${Math.round(W*.13)}px system-ui,sans-serif`;c.fillStyle=pp.fl.w?'#fde047':'#fecaca';c.fillText(pp.fl.w?'SAYI! 🎉':'Kaçtı 😅',W/2,Hh*(pp.sv.to?.36:.64))}
    void left;
  }else if(b){
    c.fillStyle='#fff';c.beginPath();c.arc(b.x*W,b.y*Hh,C.R*W,0,7);c.fill();
  }
}
const ppDown=(id,d)=>{if(!P.pp||P.scr!=='mg')return;(P.ppDirs||(P.ppDirs=new Map())).delete(id);P.ppDirs.set(id,d);ppSetDir()};
const ppUp=id=>{if(P.ppDirs&&P.ppDirs.delete(id))ppSetDir()};
document.addEventListener('pointerdown',e=>{const b=e.target&&e.target.closest&&e.target.closest('.ppb');if(!b)return;e.preventDefault();ppDown('p'+e.pointerId,+b.dataset.d)},{passive:false});
['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,e=>ppUp('p'+e.pointerId)));
document.addEventListener('contextmenu',e=>{if(e.target&&e.target.closest&&e.target.closest('.ppw'))e.preventDefault()});
window.addEventListener('blur',()=>{if(P.ppDirs&&P.ppDirs.size){P.ppDirs.clear();ppSetDir()}});
const ppKeys={ArrowLeft:-1,ArrowRight:1,a:-1,d:1};
document.addEventListener('keydown',e=>{if(MODE!=='play'||P.scr!=='mg'||!P.mg||P.mg.ph!=='pong')return;const k=ppKeys[e.key];if(k==null)return;e.preventDefault();if(!e.repeat)ppDown('k'+e.key,k)});
document.addEventListener('keyup',e=>{if(ppKeys[e.key]!=null)ppUp('k'+e.key)});
const ppWinsTxt=n=>n?`<div class="mgstat"><b>🏆 ${n} galibiyet</b></div>`:'';
function ppPlayHTML(g){
  const m=g.m,top=mgTop(g,'🏓 Ping Pong');
  switch(g.ph){
    case'vs':return `<div class="center mgw vsp">${top}<div class="vs-t">Bereit? Los geht's!</div><div class="vs-s">Rakibin belli oldu 🏓</div>
      <div class="vs-c" style="--d:0s"><div class="vs-p l">${avImg(m.me?m.me.av:avCode(P.av))}<b>Du</b></div><div class="vs-x">VS</div><div class="vs-p r">${avImg(m.opp.av)}<b>${esc(m.opp.n)}</b></div></div>
      <div class="vs-bar"><i style="animation-duration:${Math.max(.5,+m.pl||3)}s"></i></div><div class="msg2">◀ ▶ tuşlarına hazır ol!</div></div>`;
    case'wait':return `<div class="center mgw">${top}<div class="em2">🏓</div><div class="big2">Rakip aranıyor…</div>${m.why==='left'?'<div class="msg2">Rakibin bağlantısı koptu</div>':''}<div class="dots"><i></i><i></i><i></i></div><div class="mgr"><div><b>◀ ▶</b> tuşlarına basılı tutarak raketini oynat</div><div>Topu kaçıran sayı verir · <b>3 sayı yapan kazanır</b> 🏆</div><div>Senin raketin <b>aşağıdaki sarı</b> raket</div></div>${ppWinsTxt(m.wins)}${emoRow()}${mgExit()}</div>`;
    case'pong':{
      const pp=P.pp||{sc:m.sc};
      return `<div class="ppw">${top}<div class="pps"><span>🟡 ${esc(P.name)}</span><b id="ppsc">${pp.sc[0]} – ${pp.sc[1]}</b><span>${esc(m.opp.n)} 🔴</span></div><div class="ppcw"><canvas id="ppc"></canvas></div><div class="ppbs"><button class="ppb" data-d="-1">◀</button><button class="ppb" data-d="1">▶</button></div></div>`;
    }
    case'fin':{
      const w=m.res==='w',d=m.res==='d';
      return `<div class="center mgf ${m.res}">${top}<div class="em2">${w?'🏆':(d?'🤝':'😅')}</div><div class="big2">${w?'KAZANDIN!':(d?'Berabere':'Bu sefer olmadı')}</div><div class="mgpts">${m.sc[0]} – ${m.sc[1]}</div><div class="msg2">Rakip: <b>${esc(m.opp.n)}</b></div>${ppWinsTxt(m.wins)}<div class="msg2">Yeni rakip aranıyor…</div>${emoRow()}${mgExit()}</div>`;
    }
    case'up':return `<div class="center mgw"><div class="em2">⏰</div><div class="big2">Süre doldu!</div>${ppWinsTxt(m.wins)}<div class="msg2">Son maçlar bitince kazananlar tahtada</div><div class="dots"><i></i><i></i><i></i></div>${emoRow()}${mgExit()}</div>`;
    case'end':{
      const ws=m.ws||[],nx=m.solo?'Öğretmen yeni oyunu başlatınca devam…':'Öğretmen dersi başlatınca devam…';
      return `<div class="center"><div class="em2">${ws.length?'🏆':'🏓'}</div><div class="big2">Ping Pong bitti!</div><div class="msg2">${ws.length?`Yendiğin rakipler: <b>${ws.map(x=>`${esc(x.n)} (${x.sc[0]}–${x.sc[1]})`).join(', ')}</b>`:'Bu sefer maç kazanamadın, bir dahakine! 💪'}</div><div class="msg2">${nx}</div>${emoRow()}${mgExit()}</div>`;
    }
  }
  return '';
}

// ---------- Erklär's! (tahtada anlatma · buzzer + öğretmen onayı) ----------
// Öğretmen ifadeleri tahtada yazar ya da "Bu konudan al" ile dersin Almanca kelime/cümlelerini alır (her satıra bir ifade;
// istersen "ifade | ipucu"). Her turda sırayla bir öğrenci seçilir: ifade SADECE onun telefonunda görünür, tahtaya çıkıp Almanca
// anlatır ya da okur. Diğerleri telefonda 🔔'ya basar; tahtada basış sırası görünür, öğretmen ✅ / ❌ ile karar verir.
// Puan: doğru bilen +2, anlatan +1 (quiz puanından ayrı; rapordaki Mini oyunlar sayfası: Galibiyet = doğru tahmin, Beraberlik = başarılı anlatım).
const ERK={GP:2,EP:1,TS:[30,60,90,120],KEY:'hq.erk.list',KT:'hq.erk.t'};
const erkClean=v=>String(v==null?'':v).replace(/[\u0000-\u001f<>]/g,' ').replace(/\s+/g,' ').trim();
function erkTopic(){   // açık dersin Almanca kelime ve cümleleri (yeni içerik üretmez); sondaki emoji ipucu olur: "der Sommer | ☀️"
  const out=[],seen=new Set();
  const add=v=>{v=erkClean(v).replace(/^[✔✘✓]\s*/,'');if(!v||v.length>60||/→|[çğışİ]/.test(v)||!/[A-Za-zÄÖÜäöüß]/.test(v))return;
    const m=v.match(/^(.*?[A-Za-zÄÖÜäöüß.!?…])\s*([\p{Extended_Pictographic}\u200d\ufe0f\s]+)$/u),t=m?m[1].trim():v,h=m?m[2].replace(/\s+/g,''):'';
    const k=t.toLowerCase();if(seen.has(k))return;seen.add(k);out.push(h?t+' | '+h:t)};
  (H.qs||[]).forEach(q=>{if(!q)return;if(q.t==='teach'&&Array.isArray(q.cards))q.cards.forEach(c=>add(Array.isArray(c)?c[1]:''));else if(q.c){add(q.c.say);add(q.c.f1)}});
  return out.slice(0,80);
}
const erkParse=t=>String(t||'').split(/\n/).map(erkClean).filter(Boolean).slice(0,200).map(x=>{const i=x.indexOf('|');return i>=0?{p:x.slice(0,i).trim().slice(0,80),h:x.slice(i+1).trim().slice(0,60)}:{p:x.slice(0,80),h:''}}).filter(x=>x.p);
const erkNm=u=>{const p=H.players.get(u);return p?p.name:'?'};
const erkAv=u=>{const p=H.players.get(u);return p&&p.av||''};
function erkPickEx(M,not){
  const d=M.d,c=onl().map(p=>p.uid).filter(u=>u!==not);
  const pool=c.length>1?c.filter(u=>u!==d.last):c;if(!pool.length)return null;
  const mn=Math.min(...pool.map(u=>d.ex.get(u)||0));
  return pickOne(pool.filter(u=>(d.ex.get(u)||0)===mn));
}
function erkPickP(M){
  const d=M.d;if(!d.bag.length)d.bag=shuffle(d.L.map((_,i)=>i));
  return d.L[d.bag.pop()];
}
function erkMsg(M,p){
  const d=M.d,r=d.r,b={t:'mg',g:'erk',tot:M.st.get(p.uid)||{w:0,d:0,l:0,pts:0}};
  if(d.ph!=='play'||!r)return Object.assign(b,{k:'setup',wait:d.ph==='play'?1:0});
  const now=Date.now(),live=r.ph==='live'&&!r.tz;
  Object.assign(b,{id:r.id,st:r.ph,tz:r.tz?1:0,pl:live?Math.max(0,(r.until-now)/1000):0,T:d.T});
  if(r.ph==='over')Object.assign(b,{p:r.p,w:r.w?erkNm(r.w):'',me:r.w===p.uid?1:0,exn:erkNm(r.ex),exme:r.ex===p.uid?1:0});
  if(p.uid===r.ex)return Object.assign(b,{k:'ex',p:r.p,h:r.h,q:r.q.length});
  const i=r.q.indexOf(p.uid);
  return Object.assign(b,{k:'lis',ex:{n:erkNm(r.ex),av:erkAv(r.ex)},pos:i+1,no:r.no.has(p.uid)?1:0});
}
const erkSend=(M,only)=>plist().forEach(p=>{if(p.online&&(!only||only.includes(p.uid)))sendSafe(p.conn,erkMsg(M,p))});
function erkNew(M,o){   // o: {keepEx, keepP}
  const d=M.d,old=d.r;o=o||{};
  const ex=o.keepEx&&old&&duOn(old.ex)?old.ex:erkPickEx(M,o.keepP&&old?old.ex:null);
  if(!ex){d.r=null;erkSend(M);render();return}
  const ph=o.keepP&&old?{p:old.p,h:old.h}:erkPickP(M);
  d.r={id:++d.seq,ex,p:ph.p,h:ph.h||'',ph:'ready',q:[],no:new Set(o.keepP&&old?[old.ex]:[]),until:0,w:null,tz:false};
  d.ex.set(ex,(d.ex.get(ex)||0)+1);d.last=ex;if(!o.keepEx&&!o.keepP)d.n=(d.n||0)+1;
  erkSend(M);render();beep(SND.lvl);
}
function erkOver(M,w){
  const d=M.d,r=d.r;if(!r||r.ph==='over')return;
  r.ph='over';r.w=w||null;
  if(w){const g=mgStat(M,w);g.w++;g.pts+=ERK.GP;const e=mgStat(M,r.ex);e.d++;e.pts+=ERK.EP;beep(SND.win);confetti(24)}else beep(SND.lose);
  erkSend(M);render();
}
function erkAct(a,v){
  const M=H.mg;if(!M||M.ph!=='play'||!M.game||M.game.id!=='erk')return;
  const d=M.d,r=d.r;
  switch(a){
    case'erkgo':{const t=$('#erkta');if(t)d.txt=t.value;d.L=erkParse(d.txt);if(!d.L.length){toast('En az bir ifade yaz');break}
      try{localStorage.setItem(ERK.KEY,d.txt);localStorage.setItem(ERK.KT,String(d.T))}catch(e){}
      d.ph='play';d.bag=[];erkNew(M);break}
    case'erktopic':{const L=erkTopic();if(!L.length){toast('Bu konuda alınacak Almanca ifade bulunamadı');break}d.txt=L.join('\n');const t=$('#erkta');if(t)t.value=d.txt;toast(L.length+' ifade eklendi · istediğini silebilirsin');break}
    case'erkT':{const t=$('#erkta');if(t)d.txt=t.value;if(ERK.TS.includes(+v)){d.T=+v;render()}break}
    case'erkclr':{d.txt='';const t=$('#erkta');if(t){t.value='';t.focus()}break}
    case'erkstart':if(r&&r.ph==='ready'){r.ph='live';r.until=Date.now()+d.T*1000;erkSend(M);render();beep(SND.ok)}break;
    case'erkok':if(r&&r.ph==='live'&&r.q.length)erkOver(M,r.q[0]);break;
    case'erkno':if(r&&r.ph==='live'&&r.q.length){const u=r.q.shift();r.no.add(u);mgStat(M,u).l++;beep(SND.bad);
      if(r.tz&&!r.q.length){erkOver(M,null);break}
      erkSend(M,[u].concat(r.q));render()}break;
    case'erknext':if(!r||r.ph==='over')erkNew(M);break;
    case'erkskip':if(r&&r.ph!=='over')erkNew(M,{keepEx:1});break;
    case'erkswap':if(r&&r.ph!=='over')erkNew(M,{keepP:1});break;
    case'erkedit':{d.ph='setup';d.r=null;erkSend(M);render();break}
  }
}
function erkSetupHTML(M){
  const d=M.d,tp=erkTopic().length;
  return `<div class="erk-set">
    <div class="erk-sh"><b>📝 İfadeler</b><small>Her satıra bir ifade (kelime ya da kısa cümle). İstersen ipucu ekle: <code>der Apfel | 🍎</code> — ipucu sadece anlatanın telefonunda görünür.</small></div>
    <textarea id="erkta" rows="9" spellcheck="false" placeholder="Guten Morgen!&#10;Ich heiße Anna.&#10;der Apfel | 🍎">${esc(d.txt||'')}</textarea>
    <div class="erk-sr"><button class="btn ghost" data-a="erktopic"${tp?'':' disabled'}>📚 Bu konudan al${tp?' ('+tp+')':''}</button><button class="btn ghost" data-a="erkclr">🗑 Temizle</button><span class="sp"></span><span class="erk-tl">⏱ Tur süresi</span>${ERK.TS.map(t=>`<button class="sb${d.T===t?' on':''}" data-a="erkT" data-v="${t}">${t} sn</button>`).join('')}</div>
    <div class="erk-rl">🎤 Her turda bir öğrenci seçilir; ifade <b>sadece onun telefonunda</b> görünür. Tahtaya çıkıp Almanca anlatır ya da okur.
    Anlayanlar telefonda <b>🔔</b>'ya basar; basış sırası tahtada görünür, sen <b>✅ Richtig</b> ya da <b>❌ Falsch</b> ile karar verirsin.
    Doğru bilen <b>+${ERK.GP}</b>, anlatan <b>+${ERK.EP}</b> puan alır (quiz puanından ayrı).</div></div>`;
}
function erkQHTML(r){
  if(!r)return '';
  if(!r.q.length)return `<div class="erk-q0">${r.tz?'⏰ Süre bitti':'🔔 Anlayan telefonundan 🔔\'ya bassın!'}</div>`;
  return r.q.map((u,i)=>`<div class="erk-qi${i?'':' first'}"><b>${i+1}.</b>${avImg(erkAv(u))}<span>${esc(erkNm(u))}</span>${i?'':'<em>🗣️ cevap versin</em>'}</div>`).join('');
}
function erkScoreHTML(M){
  const a=mgRank(M).slice(0,8);
  if(!a.length)return `<div class="empty">Henüz puan yok</div>`;
  return a.map(x=>`<div class="lbr"><b>${x.rank}</b>${avImg(x.p.av)}<span class="nm">${esc(x.p.name)}</span><i>✅${x.w} 🎤${x.d}</i><span class="pt">${x.pts}</span></div>`).join('');
}
function erkMainHTML(M){
  const d=M.d,r=d.r;
  if(!r)return `<div class="erk-m"><div class="em2">⏳</div><div class="big2">Öğrenci bekleniyor…</div><div class="msg2">Telefonlar bağlanınca tur başlar.</div><button class="btn go big" data-a="erknext">🔄 Tekrar dene</button></div>`;
  const left=Math.max(0,Math.ceil((r.until-Date.now())/1000));
  if(r.ph==='ready')return `<div class="erk-m"><div class="erk-av">${avImg(erkAv(r.ex))}</div><div class="erk-call">🎤 <b>${esc(erkNm(r.ex))}</b> tahtaya gelsin!</div><div class="msg2">İfade sadece onun telefonunda 📱 Hazır olunca süreyi başlat.</div>
    <div class="erk-ctl"><button class="btn go big" data-a="erkstart">▶ Süreyi başlat (${d.T} sn)</button></div>
    <div class="erk-ctl sm"><button class="btn ghost" data-a="erkswap">🔀 Başka öğrenci</button><button class="btn ghost" data-a="erkskip">⏭ Başka ifade</button><button class="btn ghost erk-pk">👁 İfadeye bak (basılı tut)</button></div><div class="erk-pkv" id="erkpk"></div></div>`;
  if(r.ph==='live')return `<div class="erk-m live"><div class="erk-lt">${avImg(erkAv(r.ex))}<span>🎤 <b>${esc(erkNm(r.ex))}</b> erklärt…</span><b class="erk-t${left<=10?' lo':''}" id="erkt">${r.tz?'⏰':left}</b></div>
    <div class="erk-q" id="erkq">${erkQHTML(r)}</div>
    <div class="erk-ctl" id="erkc">${erkCtlHTML(r)}</div>
    <div class="erk-ctl sm"><button class="btn ghost erk-pk">👁 İfadeye bak (basılı tut)</button><button class="btn ghost" data-a="erkskip">⏭ Başka ifade</button></div><div class="erk-pkv" id="erkpk"></div></div>`;
  return `<div class="erk-m over"><div class="erk-rv">„${esc(r.p)}“</div>${r.w?`<div class="erk-wn">✅ <b>${esc(erkNm(r.w))}</b> bildi! <small>+${ERK.GP}</small> · 🎤 ${esc(erkNm(r.ex))} <small>+${ERK.EP}</small></div>`:`<div class="erk-wn no">⏰ Bu sefer kimse bilemedi</div>`}
    <div class="erk-ctl"><button class="btn go big" data-a="erknext">Sonraki tur ▶</button></div></div>`;
}
const erkCtlHTML=r=>r&&r.q.length?`<button class="btn go big" data-a="erkok">✅ Richtig · ${esc(erkNm(r.q[0]))}</button><button class="btn red big" data-a="erkno">❌ Falsch</button>`:'';
function erkUpd(M){
  const r=M.d.r,q=$('#erkq'),c=$('#erkc'),s=$('#erks');
  if(q)q.innerHTML=erkQHTML(r);if(c)c.innerHTML=erkCtlHTML(r);if(s)s.innerHTML=erkScoreHTML(M);
}
// "👁 İfadeye bak": öğretmen basılı tuttuğu sürece ifade küçük görünür (karar vermek için)
document.addEventListener('pointerdown',e=>{const b=e.target&&e.target.closest&&e.target.closest('.erk-pk');if(!b)return;const M=H.mg,r=M&&M.d&&M.d.r,v=$('#erkpk');if(r&&v){v.textContent='„'+r.p+'“'+(r.h?'  ·  '+r.h:'');v.classList.add('on')}});
['pointerup','pointercancel','pointerleave'].forEach(t=>document.addEventListener(t,()=>{const v=$('#erkpk');if(v&&v.classList.contains('on')){v.classList.remove('on');v.textContent=''}}));
document.addEventListener('input',e=>{if(e.target&&e.target.id==='erkta'&&H.mg&&H.mg.d)H.mg.d.txt=e.target.value});
const ERKG={id:'erk',n:"Erklär's!",e:'🎤',dur:45*60,
  d:'Bir öğrenci tahtaya çıkar, telefonundaki ifadeyi Almanca anlatır. Bilen 🔔\'ya basar, öğretmen onaylar.',
  t:'Tahtada anlatma oyunu · ifade sadece anlatanın telefonunda · bilen 🔔 basar · öğretmen ✅/❌ ile onaylar',
  start(M){
    let txt='',T=60;try{txt=localStorage.getItem(ERK.KEY)||'';T=+localStorage.getItem(ERK.KT)||60}catch(e){}
    if(!txt){const L=erkTopic();if(L.length)txt=L.join('\n')}
    M.d={ph:'setup',txt,L:[],bag:[],r:null,seq:Math.floor(Math.random()*9e5)+1000,T:ERK.TS.includes(T)?T:60,ex:new Map(),last:''};
    erkSend(M);
  },
  sync(M,p){sendSafe(p.conn,erkMsg(M,p))},
  msg(M,p,m){
    const d=M.d,r=d&&d.r;if(!r||m.t!=='mgc'||m.k!=='bz'||m.id!==r.id)return;
    if(r.ph!=='live'||r.tz||p.uid===r.ex||r.q.includes(p.uid)||r.no.has(p.uid))return;
    r.q.push(p.uid);beep(r.q.length===1?SND.coin:SND.tap);
    sendSafe(p.conn,erkMsg(M,p));erkUpd(M);
  },
  stop(M){},
  tick(M,now){
    const d=M.d,r=d&&d.r;
    if(r&&r.ph==='live'){
      if(!r.tz&&now>=r.until){r.tz=true;if(!r.q.length){erkOver(M,null);return false}erkSend(M);render();return false}
      const e=$('#erkt');if(e&&!r.tz){const s=Math.max(0,Math.ceil((r.until-now)/1000));e.textContent=s;e.classList.toggle('lo',s<=10)}
    }
    return now>=M.end&&!(r&&r.ph==='live');
  },
  boardHTML(M){
    const d=M.d,set=d.ph!=='play';
    return `<div class="bq mgb erk"><div class="bq-top"><span class="pill">🎤 Erklär's!</span>${set?'<span class="pill">Hazırlık</span>':`<span class="pill">Tur ${d.n||1}</span>`}<span class="sp"></span><span class="pill">👥 ${onl().length}</span></div>
    ${set?erkSetupHTML(M):`<div class="mgbody"><div class="erk-w">${erkMainHTML(M)}</div><div class="mgch"><div class="lb-h">🏆 Puanlar</div><div id="erks">${erkScoreHTML(M)}</div></div></div>`}
    <div class="bq-foot"><button class="btn ghost" data-a="mgstop">${Date.now()-M.endArm<4000?'Emin misin? Tekrar dokun':(M.back==='lobby'?'⏹ Oyunu bitir':'⏹ Molayı bitir')}</button>${dockHTML()}<span class="sp"></span>${set?`<button class="btn go" data-a="erkgo">▶ Başla</button>`:`<button class="btn ghost" data-a="erkedit">✏️ İfadeler</button>`}</div></div>`;
  },
  resultBody(M){
    const a=M.rk||[];
    if(!a.length)return `<div class="en-body"><div class="empty">Bu sefer puan alan olmadı 🎤</div></div>`;
    const pod=podiumHTML(a.map(x=>({rank:x.rank,av:x.p.av,name:x.p.name,cls:x.p.cls,pts:x.pts})));
    return `<div class="en-body"><div class="podium">${pod}</div><div class="cls2 mgl2"><div class="lb-h">🏆 Puanlar <small>✅ bildi · 🎤 anlattı</small></div>${a.slice(0,10).map(x=>`<div class="lbr"><b>${x.rank}</b>${avImg(x.p.av)}<span class="nm">${esc(x.p.name)}</span><i>✅${x.w} 🎤${x.d}</i><span class="pt">${x.pts}</span></div>`).join('')}</div></div>`;
  },
  endMsg(M,p){
    const x=(M.rk||[]).find(r=>r.uid===p.uid);
    return Object.assign({t:'mg',g:'erk',k:'end',solo:M.back==='lobby'?1:0},x?{rank:x.rank,of:M.rk.length,w:x.w,d:x.d,pts:x.pts}:{none:1});
  }};
MG_GAMES.push(ERKG);

// ---------- Dialog-Duell (elemeli turnuva) ----------
// Öğrenciler ikişer eşleşir. Sırayla biri karışık Almanca kelimeleri dizerek SORUYU kurar, öteki şıklardan doğru CEVABI seçer;
// ikisi de doğru yaparsa roller değişir ve konuşma sürer. Soruyu yanlış kuran ya da yanlış cevaplayan (ya da süresi biten) elenir.
// Kazananlar sonraki tura geçer (tek kalan "Freilos" ile bekler), son kalan şampiyon olur. Tahtada eşleşmeler, turlar ve ilerleme görünür.
// Sorular: açık dersin soru–cevap çiftleri, hazır temalar ya da öğretmenin yazdığı "Frage? = Antwort." satırları.
const DLG={MAXX:8,FF:15000,OK:1900,NEXT:4200,PTS:3,KEY:'hq.dlg.own'};
const DLG_POOL={
  kennen:{e:'👋',n:'Kennenlernen',L:[['Wie heißt du?','Ich heiße Elif.'],['Wie alt bist du?','Ich bin elf Jahre alt.'],['Woher kommst du?','Ich komme aus der Türkei.'],['Wo wohnst du?','Ich wohne in Istanbul.'],['Wie geht es dir?','Mir geht es gut, danke.'],['Was ist dein Hobby?','Mein Hobby ist Fußball.'],['Welche Sprachen sprichst du?','Ich spreche Türkisch und Deutsch.'],['Wann hast du Geburtstag?','Ich habe im Mai Geburtstag.']]},
  familie:{e:'👨‍👩‍👧',n:'Familie',L:[['Hast du Geschwister?','Ja, ich habe einen Bruder.'],['Wie heißt deine Mutter?','Meine Mutter heißt Ayşe.'],['Wie alt ist dein Vater?','Mein Vater ist vierzig Jahre alt.'],['Hast du ein Haustier?','Ja, ich habe eine Katze.'],['Wer ist das?','Das ist meine Oma.'],['Wie viele Personen hat deine Familie?','Meine Familie hat vier Personen.'],['Was ist dein Vater von Beruf?','Er ist Lehrer.']]},
  schule:{e:'🏫',n:'Schule',L:[['Was ist dein Lieblingsfach?','Mein Lieblingsfach ist Deutsch.'],['In welche Klasse gehst du?','Ich gehe in die fünfte Klasse.'],['Was ist das?','Das ist ein Kuli.'],['Wann beginnt die Schule?','Die Schule beginnt um acht Uhr.'],['Wie heißt dein Lehrer?','Mein Lehrer heißt Herr Hercan.'],['Was hast du in der Tasche?','Ich habe Bücher und Hefte.'],['Hast du einen Radiergummi?','Ja, hier bitte.']]},
  wetter:{e:'🌦️',n:'Wetter & Zeit',L:[['Wie ist das Wetter heute?','Heute ist es sonnig.'],['Welcher Tag ist heute?','Heute ist Montag.'],['Wie spät ist es?','Es ist drei Uhr.'],['Welche Jahreszeit magst du?','Ich mag den Sommer.'],['Ist es heute kalt?','Ja, es ist sehr kalt.'],['Was machst du im Winter?','Im Winter baue ich einen Schneemann.'],['In welchem Monat ist es heiß?','Im Juli ist es heiß.']]},
  kleidung:{e:'👕',n:'Kleidung',L:[['Was trägst du heute?','Ich trage eine Jeans und ein T-Shirt.'],['Welche Farbe hat deine Jacke?','Meine Jacke ist blau.'],['Was ist deine Lieblingsfarbe?','Meine Lieblingsfarbe ist Grün.'],['Was ziehst du im Winter an?','Ich ziehe einen Mantel an.'],['Wie viel kostet die Mütze?','Die Mütze kostet zehn Euro.'],['Trägst du gern Kleider?','Nein, ich trage lieber Hosen.']]}
};
const dlgClean=v=>String(v==null?'':v).replace(/[\u0000-\u001f<>]/g,' ').replace(/\s+/g,' ').trim();
const dlgOkQ=q=>{const n=q.split(' ').length;return /\?$/.test(q)&&n>=2&&n<=9&&q.length<=70};
function dlgTopic(){   // açık dersin soru–cevap çiftleri (ör. "Wie heißt du?" → "Ich heiße …"); dersin resmi de gelir
  const out=[],seen=new Set();
  (H.qs||[]).forEach(q=>{
    if(!q||q.t!=='cloze'||!q.c||!q.c.pr)return;
    const pr=q.c.pr,qq=dlgClean(pr.t2||(pr.big?'':pr.w)).replace(/^„|“$/g,''),a=dlgClean(q.ans);
    if(!dlgOkQ(qq)||!/[.!]$/.test(a)||/[çğışİ]/.test(qq+a))return;
    const e=pr.big&&pr.w?String(pr.w).slice(0,24):'',sv=pr.svg?String(pr.svg):'';
    const k=qq+'|'+a+'|'+e+sv;if(seen.has(k))return;seen.add(k);
    out.push({q:qq,a,w:(q.opts||[]).filter(o=>typeof o==='string'&&o!==a).slice(0,3),e,s:sv});
  });
  // aynı soru farklı cevaplarla geçiyorsa (ör. Wie ist das Wetter?) resimsiz olanlar belirsizdir: atılır
  const ans=new Map();out.forEach(x=>{const z=ans.get(x.q)||new Set();z.add(x.a);ans.set(x.q,z)});
  return out.filter(x=>ans.get(x.q).size<2||x.e||x.s);
}
const dlgPic=pr=>pr&&(pr.e||pr.s)?{e:pr.e||'',s:pr.s||''}:null;
const dlgParse=t=>String(t||'').split(/\n/).map(x=>{const i=x.indexOf('=');if(i<0)return null;const q=dlgClean(x.slice(0,i)),a=dlgClean(x.slice(i+1));return dlgOkQ(q)&&a?{q,a,w:[]}:null}).filter(Boolean).slice(0,80);
const dlgStepL=()=>{const q=H.q;return q&&q.t==='duel'&&Array.isArray(q.L)&&q.L.length>=3?q:null};
function dlgSrcs(){
  const a=[],tp=dlgTopic(),st=dlgStepL();
  if(st)a.push({k:'step',e:'✏️',n:st.title||'Bu adımın soruları',L:st.L.map(x=>({q:x.q,a:x.a,w:[]}))});
  if(tp.length>=3)a.push({k:'topic',e:'📚',n:'Bu konu',L:tp});
  Object.keys(DLG_POOL).forEach(k=>{const x=DLG_POOL[k];a.push({k,e:x.e,n:x.n,L:x.L.map(([q,an])=>({q,a:an,w:[]}))})});
  a.push({k:'mix',e:'🎲',n:'Karışık',L:[].concat(...Object.keys(DLG_POOL).map(k=>DLG_POOL[k].L.map(([q,an])=>({q,a:an,w:[]}))))});
  return a;
}
function dlgOpts(M,pr){   // doğru cevap + 2–3 yanlış (önce sorunun kendi yanlışları, yoksa başka soruların cevapları)
  const ws=pr.w.filter(w=>w!==pr.a).slice(0,3);
  if(ws.length<3){const o=shuffle(M.d.pool.map(x=>x.a).filter(a=>a!==pr.a&&!ws.includes(a)));while(ws.length<3&&o.length)ws.push(o.pop())}
  return shuffle([pr.a].concat(ws));
}
const dlgToks=q=>{const w=q.split(' ');let ix=w.map((_,i)=>i),g=0;if(w.length>1)do{ix=shuffle(ix)}while(ix.every((v,i)=>w[v]===w[i])&&++g<30);return ix.map(i=>({i,w:w[i]}))};
const dlgTO=x=>Math.max(15,36-3*x),dlgTA=x=>Math.max(8,20-2*x);
const dlgOpp=u=>duOpp(u);
function dlgBase(M,m,i,k){
  const o={t:'mg',g:'dlg',k,mid:m?m.id:0,rd:M.d.rd,alive:M.d.alive.size};
  if(m)Object.assign(o,{opp:dlgOpp(m.u[1-i]),x:m.x,X:DLG.MAXX});
  return o;
}
const DLG_VS=5000;
function dlgMsg(M,m,i){   // i: 0/1 = maçtaki taraf
  const ask=i===m.ask,now=Date.now(),pl=Math.max(0,(m.dl-now)/1000);
  if(m.st==='vs')return Object.assign(dlgBase(M,m,i,'vs'),{pl:Math.max(0,(M.d.vsUntil-now)/1000),T:DLG_VS/1000,me:dlgOpp(m.u[i]),first:ask?1:0});
  if(m.st==='ord')return Object.assign(dlgBase(M,m,i,ask?'ord':'ordw'),{pl,T:dlgTO(m.x)},ask?{toks:m.toks,s:m.ss||null,pic:dlgPic(m.pr)}:{});
  if(m.st==='ans')return Object.assign(dlgBase(M,m,i,ask?'answ':'ans'),{pl,T:dlgTA(m.x),q:m.pr.q,pic:dlgPic(m.pr)},ask?{}:{opts:m.opts});
  if(m.st==='ok')return Object.assign(dlgBase(M,m,i,'ok'),{q:m.pr.q,a:m.pr.a,nx:ask?'ans':'ask'});
  return Object.assign(dlgBase(M,m,i,'fin'),{res:m.w===i?'w':'l',why:m.why,q:m.pr?m.pr.q:'',a:m.pr?m.pr.a:'',got:m.got||'',me:(m.why==='ord'||m.why==='tord')?(m.ask===i?1:0):((m.why==='ans'||m.why==='tans')?(m.ask===i?0:1):0),last:M.d.alive.size<=1&&m.w===i?1:0});
}
function dlgSend(M,m,only){
  [0,1].forEach(i=>{const u=m.u[i];if(only&&u!==only)return;const p=H.players.get(u);if(p&&p.online)sendSafe(p.conn,dlgMsg(M,m,i))});
}
function dlgIdle(M,p){   // maçı olmayan oyuncu: ayar, freilos, elendi, izleyici, şampiyon
  const d=M.d,u=p.uid,b={t:'mg',g:'dlg',rd:d.rd,alive:d.alive.size};
  if(d.ph==='setup')return Object.assign(b,{k:'setup'});
  if(d.ph==='done')return Object.assign(b,{k:'champ',ch:d.champ?dlgOpp(d.champ):null,me:d.champ===u?1:0});
  if(d.out.has(u))return Object.assign(b,{k:'out',ro:d.out.get(u)});
  if(d.bye.has(u))return Object.assign(b,{k:'bye'});
  if(d.alive.has(u))return Object.assign(b,{k:'next'});
  return Object.assign(b,{k:'spec'});
}
function dlgAsk(M,m){
  const d=M.d;
  let c=d.pool.map((_,i)=>i).filter(i=>!m.seen.includes(i));if(!c.length){m.seen=[];c=d.pool.map((_,i)=>i)}
  const k=pickOne(c);m.seen.push(k);m.pr=d.pool[k];
  m.toks=dlgToks(m.pr.q);m.opts=null;m.ss=null;m.st='ord';m.t0=Date.now();m.dl=m.t0+dlgTO(m.x)*1000;
  dlgSend(M,m);d.dirty=true;
}
function dlgFin(M,m,w,why,got){
  if(m.st==='fin')return;
  const d=M.d;m.st='fin';m.w=w;m.why=why;m.got=got||'';m.until=Date.now()+DLG.OK;
  if(w>=0){const W=m.u[w],L=m.u[1-w],s=mgStat(M,W);s.w++;s.pts+=DLG.PTS;mgStat(M,L).l++;d.alive.delete(L);d.out.set(L,d.rd)}
  else m.u.forEach(u=>{mgStat(M,u).l++;d.alive.delete(u);d.out.set(u,d.rd)});
  dlgSend(M,m);d.dirty=true;try{beep(SND.punch)}catch(e){}
}
function dlgRound(M){
  const d=M.d,now=Date.now();
  // sıradakiler: bir önceki turun kazananları + freilos alanlar (sıra korunur)
  let L=d.order.filter(u=>d.alive.has(u)&&H.players.has(u));
  d.alive=new Set(L);
  if(L.length<=1){d.ph='done';d.champ=L[0]||null;d.endAt=now+6500;d.dirty=true;
    plist().forEach(p=>{if(p.online)sendSafe(p.conn,dlgIdle(M,p))});beep(SND.win);confetti(40);render();return}
  d.rd++;d.bye=new Set();d.cur=[];
  if(L.length%2){   // tek kalan: henüz freilos almamış biri bekler
    let j=-1;for(let k=L.length-1;k>=0;k--)if(!d.byes.has(L[k])){j=k;break}
    if(j<0)j=L.length-1;const u=L.splice(j,1)[0];d.bye.add(u);d.byes.add(u);mgStat(M,u).pts+=DLG.PTS;   // tur atlamak da ilerlemedir (sıralama: ulaşılan tur)
  }
  const nx=[];
  for(let k=0;k+1<L.length;k+=2){
    const m={id:++d.seq,u:[L[k],L[k+1]],ask:rnd(2),x:0,st:'vs',seen:[],pr:null,toks:null,opts:null,dl:0,t0:0,tm:[0,0],w:-1,why:'',got:'',until:0};
    d.mt.set(m.id,m);d.cur.push(m.id);nx.push(L[k],L[k+1]);
  }
  d.order=nx.concat([...d.bye]);
  // önce 5 sn "Zeit zum Reden!": tahtada bütün eşleşmeler, telefonda kendi rakibi; sonra sorular başlar
  d.vsUntil=d.cur.length?now+DLG_VS:0;
  d.cur.forEach(id=>dlgSend(M,d.mt.get(id)));
  d.bye.forEach(u=>{const p=H.players.get(u);if(p&&p.online)sendSafe(p.conn,dlgIdle(M,p))});
  plist().forEach(p=>{if(p.online&&!d.alive.has(p.uid))sendSafe(p.conn,dlgIdle(M,p))});
  d.next=0;d.dirty=true;render();
  try{beep([[98,.16,'sawtooth',.14],[98,.16,'sawtooth',.14],[131,.16,'sawtooth',.14],[196,.55,'square',.12]])}catch(e){}
}
function dlgStart(M){
  const d=M.d,cur=dlgSrcs().find(x=>x.k===d.src);
  let pool=d.src==='own'?dlgParse(d.own):(cur?cur.L:[]);
  if(pool.length<3){toast(d.src==='own'?'En az 3 satır yaz: Frage? = Antwort.':'Bu temada yeterli soru yok');return}
  const ps=shuffle(onl().map(p=>p.uid));
  if(ps.length<2){toast('Turnuva için en az 2 oyuncu gerekli');return}
  try{if(d.src==='own')localStorage.setItem(DLG.KEY,d.own||'')}catch(e){}
  d.pool=pool;d.ph='play';d.order=ps;d.alive=new Set(ps);d.rd=0;
  dlgRound(M);
}
function dlgAct(a,v){
  const M=H.mg;if(!M||M.ph!=='play'||!M.game||M.game.id!=='dlg')return;
  const d=M.d;
  if(a==='dlgsrc'){const t=$('#dlgta');if(t)d.own=t.value;d.src=String(v||'mix');render();return}
  if(a==='dlggo'&&d.ph==='setup'){const t=$('#dlgta');if(t)d.own=t.value;dlgStart(M)}
}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='dlgta'&&H.mg&&H.mg.d)H.mg.d.own=e.target.value});
function dlgSetupHTML(M){
  const d=M.d,S=dlgSrcs();
  if(!S.some(x=>x.k===d.src)&&d.src!=='own')d.src=S[0].k;
  return `<div class="erk-set dlg-set">
    <div class="erk-sh"><b>💬 Sorular nereden gelsin?</b><small>Seç, sonra turnuvayı başlat. Kendi sorularını da yazabilirsin.</small></div>
    <div class="dlg-src">${S.map(x=>`<button class="dlg-s${d.src===x.k?' on':''}" data-a="dlgsrc" data-v="${x.k}"><span>${x.e}</span><b>${esc(x.n)}</b><small>${x.L.length} soru</small></button>`).join('')}<button class="dlg-s${d.src==='own'?' on':''}" data-a="dlgsrc" data-v="own"><span>✏️</span><b>Kendi sorularım</b><small>${dlgParse(d.own).length} soru</small></button></div>
    ${d.src==='own'?`<textarea id="dlgta" rows="6" spellcheck="false" placeholder="Wie heißt du? = Ich heiße Anna.&#10;Wo wohnst du? = Ich wohne in Izmir.">${esc(d.own||'')}</textarea><div class="erk-rl">Her satır: <b>Frage? = Antwort.</b> (soru 2–9 kelime, sonunda ?) · yanlış şıklar diğer cevaplardan seçilir · en az 3 satır</div>`:`<div class="dlg-pv">${(S.find(x=>x.k===d.src)||S[0]).L.slice(0,4).map(x=>`<span>❓ ${esc(x.q)} <i>→ ${esc(x.a)}</i></span>`).join('')}</div>`}
    <div class="erk-rl">💬 Biri karışık kelimeleri dizerek <b>soruyu kurar</b>, öteki şıklardan <b>cevabı seçer</b>; ikisi de doğruysa roller değişir. Yanlış kuran, yanlış cevaplayan ya da süresi biten <b>elenir</b>. Kazananlar sonraki tura geçer, son kalan 🏆 şampiyon!</div></div>`;
}
function dlgSide(M,m,i){
  const o=dlgOpp(m.u[i]),fin=m.st==='fin',win=fin&&m.w===i,lose=fin&&m.w!==i,role=m.st==='fin'?'':(m.ask===i?(m.st==='ord'?'✍️':'❓'):(m.st==='ans'?'💬':'👂'));
  return `<div class="dcs${win?' win':''}${lose?' lose':''}">${avImg(o.av)}<b>${esc(o.n)}</b><span>${role}${win?'🏆':''}${lose?'😅':''}</span></div>`;
}
function dlgArenaHTML(M){
  const d=M.d,ms=d.cur.map(id=>d.mt.get(id)).filter(Boolean);
  if(!ms.length)return `<div class="empty">Eşleşmeler kuruluyor…</div>`;
  const ic=m=>m.st==='fin'?(m.why==='time'?'⚡':'🏁'):(m.st==='ok'?'✅':(m.st==='ans'?'💬':'✍️'));
  return ms.slice(0,18).map(m=>`<div class="dc ${m.st==='fin'?'fin':'pick'}">${dlgSide(M,m,0)}<div class="dcm">${ic(m)}<small class="dlg-x">${m.x}×</small></div>${dlgSide(M,m,1)}</div>`).join('')+
    [...d.bye].map(u=>`<div class="dc bye"><div class="dcs win">${avImg(dlgOpp(u).av)}<b>${esc(dlgOpp(u).n)}</b><span>✨ Freilos</span></div></div>`).join('')+(ms.length>18?`<div class="dcx">+${ms.length-18} maç daha</div>`:'');
}
function dlgSideHTML(M){
  const d=M.d,al=[...d.alive],run=d.cur.map(id=>d.mt.get(id)).filter(m=>m&&m.st!=='fin').length;
  return `<div class="dlg-st"><b>${al.length}</b> oyuncu yarışta · ${d.out.size} elendi</div>
  ${d.ph==='play'?`<div class="dlg-st">${run?`⚔️ ${run} maç sürüyor`:'✅ Tur bitti · sıradaki tur geliyor…'}</div>`:''}
  <div class="dlg-al">${al.slice(0,40).map(u=>`<span>${avImg(dlgOpp(u).av)}${esc(dlgOpp(u).n)}</span>`).join('')}</div>`;
}
function dlgChampHTML(M){
  const c=M.d.champ?dlgOpp(M.d.champ):null;
  return `<div class="dlg-ch">${c?`<div class="dlg-cha">${avImg(c.av)}</div><div class="mgh">🏆 ${esc(c.n)}</div><div class="mgsub">Dialog-Duell şampiyonu!</div>`:`<div class="mgh">Turnuva bitti</div>`}</div>`;
}
const DLGG={id:'dlg',n:'Dialog-Duell',e:'💬',dur:40*60,
  d:'İkili eşleş: biri Almanca soruyu kelimelerden kurar, öteki cevabı seçer. Hata yapan elenir, son kalan şampiyon!',
  t:'Elemeli turnuva · soru kur (kelime sırala) · cevap seç · hata yapan elenir · tahtada eşleşmeler ve turlar',
  start(M){
    let own='';try{own=localStorage.getItem(DLG.KEY)||''}catch(e){}
    M.d={ph:'setup',src:dlgStepL()?'step':(dlgTopic().length>=3?'topic':'mix'),own,pool:[],rd:0,order:[],alive:new Set(),out:new Map(),bye:new Set(),byes:new Set(),mt:new Map(),cur:[],seq:Math.floor(Math.random()*9e5)+1000,next:0,champ:null,endAt:0,dirty:true};
    plist().forEach(p=>{if(p.online)sendSafe(p.conn,dlgIdle(M,p))});
  },
  sync(M,p){
    const d=M.d,m=d.cur.map(id=>d.mt.get(id)).find(m=>m&&m.u.includes(p.uid)&&m.st!=='fin');
    if(m){dlgSend(M,m,p.uid);return}
    const f=d.cur.map(id=>d.mt.get(id)).find(m=>m&&m.u.includes(p.uid));
    if(f&&d.ph==='play'){dlgSend(M,f,p.uid);return}
    sendSafe(p.conn,dlgIdle(M,p));
  },
  msg(M,p,m){
    const d=M.d;if(!d||d.ph!=='play'||m.t!=='mgc')return;
    const mt=d.mt.get(m.m);if(!mt||!d.cur.includes(mt.id)||mt.x!==m.x)return;
    const i=mt.u.indexOf(p.uid);if(i<0)return;
    const now=Date.now();
    if(m.k==='ord'&&mt.st==='ord'&&i===mt.ask){
      const s=Array.isArray(m.s)?m.s:[];if(s.length!==mt.toks.length||new Set(s).size!==s.length)return;
      const ws=s.map(j=>{const t=mt.toks.find(x=>x.i===j);return t?t.w:null});if(ws.some(w=>w==null))return;
      const built=ws.join(' ');mt.tm[i]+=now-mt.t0;
      if(built!==mt.pr.q){dlgFin(M,mt,1-i,'ord',built);return}
      mt.ss=s;mt.st='ans';mt.opts=dlgOpts(M,mt.pr);mt.t0=now;mt.dl=now+dlgTA(mt.x)*1000;
      dlgSend(M,mt);d.dirty=true;try{beep(SND.tap)}catch(e){}
    }else if(m.k==='ans'&&mt.st==='ans'&&i!==mt.ask){
      const k=+m.i;if(!Number.isInteger(k)||!mt.opts||k<0||k>=mt.opts.length)return;
      mt.tm[i]+=now-mt.t0;
      if(mt.opts[k]!==mt.pr.a){dlgFin(M,mt,mt.ask,'ans',mt.opts[k]);return}
      mt.x++;mt.st='ok';mt.until=now+DLG.OK;dlgSend(M,mt);d.dirty=true;try{beep(SND.coin)}catch(e){}
    }
  },
  stop(M){},
  tick(M,now){
    const d=M.d;if(!d||d.ph==='setup')return false;
    if(d.ph==='done')return now>=d.endAt;
    if(d.vsUntil){
      const c=$('#vscd');if(c)c.textContent=Math.max(1,Math.ceil((d.vsUntil-now)/1000));
      if(now<d.vsUntil)return false;
      d.vsUntil=0;d.cur.forEach(id=>{const m=d.mt.get(id);if(m&&m.st==='vs')dlgAsk(M,m)});
      render();try{beep(SND.lvl)}catch(e){}return false;
    }
    d.cur.forEach(id=>{
      const m=d.mt.get(id);if(!m||m.st==='fin')return;
      const gone=[0,1].filter(i=>{const p=H.players.get(m.u[i]);return !p||(!p.online&&now-(p.offAt||0)>DLG.FF)});
      if(gone.length===2){dlgFin(M,m,-1,'gone');return}
      if(gone.length===1){dlgFin(M,m,1-gone[0],'gone');return}
      if(m.st==='ord'&&now>=m.dl)dlgFin(M,m,1-m.ask,'tord');
      else if(m.st==='ans'&&now>=m.dl)dlgFin(M,m,m.ask,'tans');
      else if(m.st==='ok'&&now>=m.until){
        if(m.x>=DLG.MAXX){const w=m.tm[0]<=m.tm[1]?0:1;dlgFin(M,m,w,'time')}   // çok uzarsa: toplamda daha hızlı olan geçer
        else{m.ask=1-m.ask;dlgAsk(M,m)}
      }
    });
    const ms=d.cur.map(id=>d.mt.get(id)).filter(Boolean);
    if(ms.length&&ms.every(m=>m.st==='fin')){
      if(!d.next){d.next=now+DLG.NEXT;d.dirty=true}
      else if(now>=d.next)dlgRound(M);
    }else if(!ms.length&&d.ph==='play'&&!d.next){d.next=now+1000}
    else if(!ms.length&&d.next&&now>=d.next)dlgRound(M);
    if(d.dirty){d.dirty=false;const a=$('#mga'),s=$('#dlgs'),t=$('#dlgr');if(a)a.innerHTML=dlgArenaHTML(M);if(s)s.innerHTML=dlgSideHTML(M);if(t)t.textContent=dlgRdTxt(M)}
    return false;
  },
  boardHTML(M){
    const d=M.d;
    if(d.ph==='setup')return `<div class="bq mgb erk"><div class="bq-top"><span class="pill">💬 Dialog-Duell</span><span class="pill">Hazırlık</span><span class="sp"></span><span class="pill">👥 ${onl().length}</span></div>
      ${dlgSetupHTML(M)}
      <div class="bq-foot"><button class="btn ghost" data-a="mgstop">${Date.now()-M.endArm<4000?'Emin misin? Tekrar dokun':(M.back==='lobby'?'⏹ Oyunu bitir':'⏹ Molayı bitir')}</button>${dockHTML()}<span class="sp"></span><button class="btn go" data-a="dlggo">🏆 Turnuvayı başlat</button></div></div>`;
    if(d.vsUntil)return dlgVsHTML(M);
    if(d.ph==='done')return `<div class="bq mgb"><div class="bq-top"><span class="pill">💬 Dialog-Duell</span><span class="sp"></span></div><div class="mgmid">${dlgChampHTML(M)}</div><div class="bq-foot">${dockHTML()}<span class="sp"></span><span class="mghint">Sonuçlar birazdan…</span></div></div>`;
    return `<div class="bq mgb"><div class="bq-top"><span class="pill">💬 Dialog-Duell</span><span class="pill" id="dlgr">${dlgRdTxt(M)}</span><span class="sp"></span><span class="mghint">✍️ soru kuruyor · 💬 cevaplıyor · ✅ ikisi de doğru</span></div>
    <div class="mgbody"><div class="mga s${duScale(d.cur.length+d.bye.size)}" id="mga">${dlgArenaHTML(M)}</div><div class="mgch"><div class="lb-h">🏆 Turnuva</div><div id="dlgs">${dlgSideHTML(M)}</div></div></div>
    <div class="bq-foot"><button class="btn ghost" data-a="mgstop">${Date.now()-M.endArm<4000?'Emin misin? Tekrar dokun':(M.back==='lobby'?'⏹ Oyunu bitir':'⏹ Molayı bitir')}</button>${dockHTML()}<span class="sp"></span><span class="mghint">Telefonlarda oynanıyor 📱</span></div></div>`;
  },
  resultBody(M){
    const d=M.d,a=M.rk||[];
    const c=d.champ?dlgOpp(d.champ):null;
    const rows=a.slice(0,12).map(x=>`<div class="lbr"><b>${x.rank}</b>${avImg(x.p.av)}<span class="nm">${esc(x.p.name)}</span><i>🏆${x.w} 💔${x.l}${d.out.has(x.uid)?' · '+d.out.get(x.uid)+'. tur':''}</i><span class="pt">${x.pts}</span></div>`).join('');
    return `<div class="en-body"><div class="podium dlg-ch">${c?`<div class="dlg-cha">${avImg(c.av)}</div><div class="mgh">🏆 ${esc(c.n)}</div><div class="mgsub">şampiyon!</div>`:'<div class="empty">Şampiyon çıkmadı</div>'}</div><div class="cls2 mgl2"><div class="lb-h">💬 Turnuva <small>🏆 kazanılan maç</small></div>${rows||'<div class="empty">—</div>'}</div></div>`;
  },
  endMsg(M,p){
    const x=(M.rk||[]).find(r=>r.uid===p.uid),d=M.d;
    return Object.assign({t:'mg',g:'dlg',k:'end',solo:M.back==='lobby'?1:0,champ:d.champ===p.uid?1:0,ch:d.champ?dlgOpp(d.champ).n:''},x?{rank:x.rank,of:M.rk.length,w:x.w,l:x.l}:{none:1});
  }};
// tahtada eşleşme gösterisi: avatarlar iki yandan gelip çarpışır, ortada VS
function dlgVsHTML(M){
  const d=M.d,ms=d.cur.map(id=>d.mt.get(id)).filter(Boolean),n=ms.length+d.bye.size,z=n<=2?1:n<=4?2:n<=8?3:4;
  const side=(u,c)=>{const o=dlgOpp(u);return `<div class="vs-p ${c}">${avImg(o.av)}<b>${esc(o.n)}</b></div>`},st=Math.min(.16,1.4/Math.max(1,n));
  const cards=ms.map((m,k)=>`<div class="vs-c" style="--d:${(k*st).toFixed(2)}s">${side(m.u[0],'l')}<div class="vs-x">VS</div>${side(m.u[1],'r')}</div>`).join('')
    +[...d.bye].map((u,k)=>`<div class="vs-c bye" style="--d:${((ms.length+k)*st).toFixed(2)}s">${side(u,'l')}<div class="vs-fl">✨ Freilos</div></div>`).join('');
  return `<div class="bq mgb vsb"><div class="bq-top"><span class="pill">💬 Dialog-Duell</span><span class="pill">Runde ${d.rd}</span><span class="sp"></span><span class="pill vs-cd" id="vscd">${Math.max(1,Math.ceil((d.vsUntil-Date.now())/1000))}</span></div>
  <div class="vs-h"><div class="vs-t">⚡ Zeit zum Reden! ⚡</div><div class="vs-s">İletişim zamanı · kim kiminle eşleşti?</div></div>
  <div class="vs-g z${z}">${cards}</div>
  <div class="bq-foot">${dockHTML()}<span class="sp"></span><span class="mghint">📱 Rakibin telefonunda da görünüyor</span></div></div>`;
}
function dlgRdTxt(M){const d=M.d;return d.rd?`Runde ${d.rd} · ${d.alive.size} dabei`:'—'}
MG_GAMES.push(DLGG);

// ---------- Erklär's! ve Dialog-Duell: telefon tarafı ----------
function xPMsg(m){   // mgPMsg içinden: g = erk / dlg
  try{
    if(m.g==='erk'){
      if(!P.erk||P.erk.id!==m.id){P.erk={id:m.id,show:false,bz:false};if(m.k==='ex'&&m.st==='ready')navigator.vibrate&&navigator.vibrate([80,60,80])}
      if(m.pos>0||m.no||m.st!=='live')P.erk.bz=false;
      if(m.k==='lis'&&m.pos===1)navigator.vibrate&&navigator.vibrate(60);
    }else if(m.g==='dlg'){
      const key=m.mid+'|'+m.x+'|'+m.k;
      if(!P.dlg||P.dlg.key!==key){P.dlg={key,sel:Array.isArray(m.s)?m.s.slice():[],sent:Array.isArray(m.s)&&!!m.s.length,pick:null};
        if(m.k==='ord'||m.k==='ans')navigator.vibrate&&navigator.vibrate(40);
        if(m.k==='vs')navigator.vibrate&&navigator.vibrate([60,50,60,50,220]);
        if(m.k==='fin')navigator.vibrate&&navigator.vibrate(m.res==='w'?[40,40,40,40,80]:120)}
    }
  }catch(e){}
}
setInterval(()=>{
  if(MODE!=='play'||P.scr!=='mg'||!P.mg||!P.mg.m||(P.mg.m.g!=='erk'&&P.mg.m.g!=='dlg'))return;
  const g=P.mg,now=performance.now(),left=Math.max(0,(g.pEnd-now)/1000);
  const e=$('#xtm');if(e){e.textContent=Math.ceil(left);e.classList.toggle('lo',left<=5)}
  const b=$('#xbar');if(b){const T=+b.dataset.t||10,f=Math.max(0,Math.min(1,left/T));b.style.width=(f*100)+'%';b.classList.toggle('lo',f<.3)}
},200);
const xTop=(t,pl)=>`<div class="mgtop"><span>${t}</span>${pl?`<b id="xtm">${Math.ceil(pl)}</b>`:''}</div>`;
const xBar=(m)=>m.pl&&m.T?`<div class="mgbar"><i id="xbar" data-t="${m.T}" style="width:${Math.max(0,Math.min(100,m.pl/m.T*100))}%"></i></div>`:'';
const xFace=(av,n,me)=>`<div class="mgfi${me?' me':' opp'}">${avImg(av)}<b>${esc(n)}</b></div>`;
const xMe=()=>xFace(P.grp&&P.grp.length?'':avCode(P.av),P.name,true);
function erkOverP(m,top,tot){
  return `<div class="center erk-p">${top}<div class="erk-rvp">„${esc(m.p||'')}“</div>${m.w?`<div class="big2">${m.me?'🎉 Richtig! +'+ERK.GP:(m.exme?'🎤 Gut erklärt! +'+ERK.EP:'✅ '+esc(m.w)+' wusste es!')}</div>`:`<div class="big2">⏰ Niemand wusste es</div>`}<div class="msg2">Sıradaki tur birazdan…</div>${tot}${emoRow()}</div>`;
}
function erkPlayHTML(g){
  const m=g.m,E=P.erk||{},live=m.st==='live'&&!m.tz;
  const top=xTop("🎤 Erklär's!",live?m.pl:0);
  const tot=m.tot&&(m.tot.pts||m.tot.w||m.tot.d)?`<div class="mgstat"><span>✅ ${m.tot.w}</span><span>🎤 ${m.tot.d}</span><b>${m.tot.pts} Punkte</b></div>`:'';
  switch(m.k){
    case'setup':return `<div class="center mgw">${top}<div class="em2">🎤</div><div class="big2">Erklär's!</div><div class="msg2">${m.wait?'Öğrenci bekleniyor…':'Öğretmen ifadeleri hazırlıyor…'}</div><div class="mgr"><div>🎤 Bir arkadaşın tahtaya çıkıp telefonundaki ifadeyi <b>Almanca</b> anlatacak.</div><div>🔔 Anladıysan zile bas; sıran gelince cevabını <b>sesli</b> söyle.</div><div>Doğru bilen <b>+${ERK.GP}</b>, anlatan <b>+${ERK.EP}</b> puan alır.</div></div>${tot}${emoRow()}${mgExit()}</div>`;
    case'ex':{
      if(m.st==='over')return erkOverP(m,top,tot);
      return `<div class="center erk-p">${top}<div class="erk-you">🎤 Du bist dran!</div><div class="msg2">${m.st==='ready'?'Tahtaya git! Öğretmen süreyi başlatınca anlat.':(m.tz?'⏰ Süre bitti · basanlar cevaplıyor':'Erkläre auf Deutsch! 🗣️')}</div>
        <button class="erk-card${E.show?' on':''}" data-a="erkshow">${E.show?`<b>${esc(m.p)}</b>${m.h?`<small>${esc(m.h)}</small>`:''}<i>🙈 gizle</i>`:'<b>👀</b><i>Dokun: ifadeyi gör<br><small>Sadece sen bak!</small></i>'}</button>
        ${m.st==='live'&&m.q?`<div class="msg2">🔔 ${m.q} kişi bastı</div>`:''}${tot}</div>`;
    }
    case'lis':{
      if(m.st==='over')return erkOverP(m,top,tot);
      let body;
      if(m.no)body=`<div class="erk-bell off">❌</div><div class="big2">Leider nicht</div><div class="msg2">Bu turda tekrar basamazsın. Sıradaki turu bekle!</div>`;
      else if(m.pos>0)body=`<div class="erk-bell on">${m.pos===1?'🙋':'✋'}</div><div class="big2">${m.pos===1?'Du bist dran!':m.pos+'. sıradasın'}</div><div class="msg2">${m.pos===1?'Cevabını <b>sesli</b> söyle! 🗣️':'Sıran gelince cevap vereceksin.'}</div>`;
      else if(E.bz)body=`<div class="erk-bell on">✋</div><div class="msg2">Gönderildi…</div>`;
      else if(live)body=`<button class="erk-bell" data-a="erkbz">🔔<small>Ich weiß es!</small></button><div class="msg2">Anladıysan zile bas!</div>`;
      else body=`<div class="erk-bell off">🔔</div><div class="msg2">${m.tz?'⏰ Süre bitti':'🎤 <b>'+esc(m.ex.n)+'</b> birazdan anlatacak… İyi dinle! 👂'}</div>`;
      return `<div class="center erk-p">${top}<div class="erk-who">${avImg(m.ex.av)}<span>🎤 ${esc(m.ex.n)}</span></div>${body}${tot}${emoRow()}</div>`;
    }
    case'end':{
      if(m.none)return `<div class="center"><div class="em2">🎤</div><div class="big2">Oyun bitti</div><div class="msg2">Bu sefer puan almadın, bir dahakine! 💪</div><div class="msg2">${m.solo?'Öğretmen yeni oyunu başlatınca devam…':'Öğretmen dersi başlatınca devam…'}</div>${emoRow()}${mgExit()}</div>`;
      const med=m.rank<=3?['🥇','🥈','🥉'][m.rank-1]:'🏁';
      return `<div class="center"><div class="em2">${med}</div><div class="big2">Erklär's! bitti</div><div class="rb"><div><small>Puanın</small><b>${m.pts}</b></div><div><small>Sıran</small><b>${m.rank}<span>/${m.of}</span></b></div></div><div class="mgstat"><span>✅ ${m.w} bildin</span><span>🎤 ${m.d} anlattın</span></div><div class="msg2">${m.solo?'Öğretmen yeni oyunu başlatınca devam…':'Öğretmen dersi başlatınca devam…'}</div>${emoRow()}${mgExit()}</div>`;
    }
  }
  return '';
}
const dlgPicH=pc=>pc&&(pc.e||pc.s)?`<div class="dlg-img">${pc.s?picSVG(pc.s):esc(pc.e)}</div>`:'';
const DLG_WHY_W={ord:'Rakip soruyu yanlış kurdu.',ans:'Rakip yanlış cevabı seçti.',tord:'Rakibin süresi bitti.',tans:'Rakibin süresi bitti.',time:'⚡ Toplamda daha hızlıydın!',gone:'Rakibin bağlantısı koptu.'};
function dlgPlayHTML(g){
  const m=g.m,D=P.dlg||{sel:[],sent:false,pick:null},vs=m.opp?`<div class="mgvs">${xMe()}<div class="mgvsx">VS</div>${xFace(m.opp.av,m.opp.n,false)}</div>`:'';
  const rd=m.rd?`Runde ${m.rd}`:'Dialog-Duell';
  const rules=`<div class="mgr"><div>✍️ Biri karışık kelimeleri dizip <b>soruyu kurar</b>, öteki <b>cevabı seçer</b>.</div><div>İkiniz de doğru yaparsanız roller değişir, konuşma sürer.</div><div>Yanlış yapan ya da süresi biten <b>elenir</b> · son kalan 🏆 şampiyon!</div></div>`;
  switch(m.k){
    case'vs':return `<div class="center mgw vsp">${xTop('⚔️ '+rd,m.pl)}${xBar(m)}<div class="vs-t">Zeit zum Reden!</div><div class="vs-s">İletişim zamanı</div>
      <div class="vs-c" style="--d:0s"><div class="vs-p l">${avImg(m.me?m.me.av:avCode(P.av))}<b>Du</b></div><div class="vs-x">VS</div><div class="vs-p r">${avImg(m.opp.av)}<b>${esc(m.opp.n)}</b></div></div>
      <div class="msg2">${m.first?'✍️ <b>Sen başlıyorsun:</b> soruyu sen kuracaksın!':'👂 <b>'+esc(m.opp.n)+'</b> soruyu kuracak, sen cevaplayacaksın.'}</div></div>`;
    case'setup':return `<div class="center mgw">${xTop('💬 Dialog-Duell')}<div class="em2">💬</div><div class="big2">Dialog-Duell</div><div class="msg2">Öğretmen turnuvayı hazırlıyor…</div>${rules}${emoRow()}${mgExit()}</div>`;
    case'ord':{
      const tk=i=>(m.toks.find(t=>t.i===i)||{}).w||'';
      return `<div class="mgp dlg-p">${xTop('✍️ '+rd,m.pl)}${xBar(m)}${vs}<div class="mgrole a">✍️ Baue die Frage!<small>Kelimelere doğru sırayla dokun · ${esc(m.opp.n)} cevaplayacak</small></div>${dlgPicH(m.pic)}
      <div class="dlg-built">${D.sel.map((i,k)=>`<button class="dlg-tk on" data-a="dlgdel" data-k="${k}"${D.sent?' disabled':''}>${esc(tk(i))}</button>`).join('')||'<span class="dlg-ph">…</span>'}</div>
      <div class="dlg-pool">${m.toks.map(t=>`<button class="dlg-tk${D.sel.includes(t.i)?' used':''}" data-a="dlgtok" data-i="${t.i}"${D.sel.includes(t.i)||D.sent?' disabled':''}>${esc(t.w)}</button>`).join('')}</div>
      <button class="btn go big" data-a="dlgsend"${D.sel.length===m.toks.length&&!D.sent?'':' disabled'}>${D.sent?'Gönderildi…':'Frage senden ✓'}</button></div>`;
    }
    case'ordw':return `<div class="mgp dlg-p">${xTop('💬 '+rd,m.pl)}${xBar(m)}${vs}<div class="mgrole d">👂 ${esc(m.opp.n)} soruyu kuruyor…<small>Hazır ol: cevabı sen seçeceksin!</small></div><div class="dots"><i></i><i></i><i></i></div></div>`;
    case'ans':return `<div class="mgp dlg-p">${xTop('💬 '+rd,m.pl)}${xBar(m)}${vs}<div class="mgrole d">💬 Antworte!<small>${esc(m.opp.n)} sana soruyor</small></div>${dlgPicH(m.pic)}<div class="dlg-qb">❓ ${esc(m.q)}</div>
      <div class="dlg-ops">${(m.opts||[]).map((o,i)=>`<button class="dlg-op${D.pick===i?' on':''}" data-a="dlgans" data-i="${i}"${D.pick!=null?' disabled':''}>${esc(o)}</button>`).join('')}</div></div>`;
    case'answ':return `<div class="mgp dlg-p">${xTop('✅ '+rd,m.pl)}${xBar(m)}${vs}<div class="mgrole a">✅ Frage gesendet!<small>${esc(m.opp.n)} cevaplıyor…</small></div><div class="dlg-qb">❓ ${esc(m.q)}</div><div class="dots"><i></i><i></i><i></i></div></div>`;
    case'ok':return `<div class="center mgf w">${xTop('✅ '+rd)}<div class="em2">✅</div><div class="big2">Richtig!</div><div class="dlg-qa"><span>❓ ${esc(m.q)}</span><span>💬 ${esc(m.a)}</span></div><div class="msg2">${m.nx==='ask'?'Şimdi <b>sen</b> soruyorsun ✍️':'Şimdi <b>sen</b> cevaplıyorsun 💬'}</div><div class="mgstat"><b>${m.x}× doğru</b></div></div>`;
    case'fin':{
      const w=m.res==='w';
      if(w)return `<div class="center mgf w">${xTop('🏁 '+rd)}<div class="em2">${m.last?'🏆':'🎉'}</div><div class="big2">${m.last?'CHAMPION!':'Gewonnen!'}</div><div class="msg2">${esc(DLG_WHY_W[m.why]||'')}</div>${m.last?'':`<div class="msg2">Sıradaki tura geçtin! ⏳ Diğer maçlar bitince devam…</div>`}${emoRow()}</div>`;
      const why=m.why==='ord'&&m.me?`Soru yanlış kuruldu.<div class="dlg-qa"><span>✅ ${esc(m.q)}</span>${m.got?`<span class="bad">❌ ${esc(m.got)}</span>`:''}</div>`
        :m.why==='ans'&&m.me?`Yanlış cevap.<div class="dlg-qa"><span>❓ ${esc(m.q)}</span><span>✅ ${esc(m.a)}</span>${m.got?`<span class="bad">❌ ${esc(m.got)}</span>`:''}</div>`
        :m.why==='tord'||m.why==='tans'?'⏰ Süre bitti.':m.why==='time'?'⚡ Rakibin toplamda daha hızlıydı.':m.why==='gone'?'Bağlantı koptu.':'';
      return `<div class="center mgf l">${xTop('🏁 '+rd)}<div class="em2">😅</div><div class="big2">Ausgeschieden</div><div class="msg2">${why}</div><div class="msg2">Turnuvayı tahtadan izle! 👀</div>${emoRow()}</div>`;
    }
    case'bye':return `<div class="center mgw">${xTop('✨ '+rd)}<div class="em2">✨</div><div class="big2">Freilos!</div><div class="msg2">Bu turda rakibin yok: doğrudan sonraki tura geçtin! 🎉</div><div class="dots"><i></i><i></i><i></i></div>${emoRow()}</div>`;
    case'next':return `<div class="center mgw">${xTop('⏳ '+rd)}<div class="em2">⏳</div><div class="big2">Nächste Runde…</div><div class="msg2">Yeni rakibin birazdan geliyor.</div><div class="dots"><i></i><i></i><i></i></div>${emoRow()}</div>`;
    case'out':return `<div class="center mgw">${xTop('👀 '+rd)}<div class="em2">👀</div><div class="big2">Ausgeschieden</div><div class="msg2">${m.ro?m.ro+'. turda elendin. ':''}Turnuvayı tahtadan izle! Noch <b>${m.alive}</b> dabei.</div>${emoRow()}${mgExit()}</div>`;
    case'spec':return `<div class="center mgw">${xTop('👀 Dialog-Duell')}<div class="em2">👀</div><div class="big2">Turnuva sürüyor</div><div class="msg2">Turnuva başladıktan sonra katıldın. Tahtadan izle, bir sonrakine katıl!</div>${emoRow()}${mgExit()}</div>`;
    case'champ':return `<div class="center mgf w">${xTop('🏆 Dialog-Duell')}<div class="em2">🏆</div><div class="big2">${m.me?'CHAMPION!':(m.ch?esc(m.ch.n)+' ist Champion!':'Turnuva bitti')}</div>${m.ch?`<div class="avbig">${m.me?avSVG(P.av):''}</div>`:''}<div class="msg2">Sonuçlar birazdan tahtada…</div>${emoRow()}</div>`;
    case'end':{
      if(m.none)return `<div class="center"><div class="em2">💬</div><div class="big2">Turnuva bitti</div>${m.ch?`<div class="msg2">🏆 Şampiyon: <b>${esc(m.ch)}</b></div>`:''}<div class="msg2">${m.solo?'Öğretmen yeni oyunu başlatınca devam…':'Öğretmen dersi başlatınca devam…'}</div>${emoRow()}${mgExit()}</div>`;
      const med=m.champ?'🏆':(m.rank<=3?['🥇','🥈','🥉'][m.rank-1]:'🏁');
      return `<div class="center"><div class="em2">${med}</div><div class="big2">${m.champ?'Du bist Champion!':'Turnuva bitti!'}</div>${!m.champ&&m.ch?`<div class="msg2">🏆 Şampiyon: <b>${esc(m.ch)}</b></div>`:''}<div class="rb"><div><small>Kazandığın maç</small><b>${m.w}</b></div><div><small>Sıran</small><b>${m.rank}<span>/${m.of}</span></b></div></div><div class="msg2">${m.solo?'Öğretmen yeni oyunu başlatınca devam…':'Öğretmen dersi başlatınca devam…'}</div>${emoRow()}${mgExit()}</div>`;
    }
  }
  return '';
}
function dlgPAct(a,d){
  const g=P.mg,m=g&&g.m;if(P.scr!=='mg'||!m||m.g!=='dlg')return;
  const D=P.dlg||(P.dlg={key:m.mid+'|'+m.x+'|'+m.k,sel:[],sent:false,pick:null});
  if(a==='dlgtok'&&m.k==='ord'&&!D.sent){const i=+d.i;if(!D.sel.includes(i)&&m.toks.some(t=>t.i===i)){D.sel.push(i);try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}render()}}
  else if(a==='dlgdel'&&m.k==='ord'&&!D.sent){D.sel.splice(+d.k,1);render()}
  else if(a==='dlgsend'&&m.k==='ord'&&!D.sent&&D.sel.length===m.toks.length){if(sendSafe(P.conn,{t:'mgc',k:'ord',m:m.mid,x:m.x,s:D.sel.slice()})){D.sent=true;render()}else toast('Bağlantı yok, tekrar dene')}
  else if(a==='dlgans'&&m.k==='ans'&&D.pick==null){const i=+d.i;if(sendSafe(P.conn,{t:'mgc',k:'ans',m:m.mid,x:m.x,i})){D.pick=i;try{navigator.vibrate&&navigator.vibrate(25)}catch(e){}render()}else toast('Bağlantı yok, tekrar dene')}
}
function erkPAct(a){
  const g=P.mg,m=g&&g.m;if(P.scr!=='mg'||!m||m.g!=='erk')return;
  const E=P.erk||(P.erk={id:m.id,show:false,bz:false});
  if(a==='erkshow'&&m.k==='ex'){E.show=!E.show;render()}
  else if(a==='erkbz'&&m.k==='lis'&&m.st==='live'&&!m.tz&&!m.pos&&!m.no&&!E.bz){if(sendSafe(P.conn,{t:'mgc',k:'bz',id:m.id})){E.bz=true;try{navigator.vibrate&&navigator.vibrate(50)}catch(e){}render()}else toast('Bağlantı yok, tekrar dene')}
}


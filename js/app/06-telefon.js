// ===== TELEFON (öğrenci) =====
const P={gmode:false,gl:[],grp:null,adding:false,vno:'',scr:'join',code:QS.get('k')||'',name:'',cls:'',uid:'',rid:null,no:'',roster:null,pickI:null,peer:null,conn:null,q:null,ui:null,res:null,end:null,tEnd:0,msg:'',lost:false,kicked:false,retry:null,tries:0};
try{
  P.uid=localStorage.getItem('dr6q.uid')||'';if(!P.uid){P.uid=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);localStorage.setItem('dr6q.uid',P.uid)}
  P.name=localStorage.getItem('dr6q.nick')||'';P.cls=localStorage.getItem('dr6q.cls')||'';
  try{const g=JSON.parse(localStorage.getItem('dr6q.grp')||'null');if(Array.isArray(g)&&g.length){P.grp=g;P.gmode=true}}catch(e){}
  const sr=localStorage.getItem('dr6q.rid');if(sr!==null&&sr!==''){P.rid=+sr;P.no=localStorage.getItem('dr6q.no')||'';P.sno=localStorage.getItem('dr6q.sno')||''}
}catch(e){if(!P.uid)P.uid=Math.random().toString(36).slice(2,12)}
P.av=(()=>{let a=null;try{a=avParse(localStorage.getItem('dr6q.av'))}catch(e){}if(!a){a=avRandom();try{localStorage.setItem('dr6q.av',avCode(a))}catch(e){}}return a})();
const freshP=()=>({ch:[],text:'',art:null,over:false,v:null,pin:null,words:[],sel:[],jq:null,first:null,jwait:false});
function pConnect(){
  clearTimeout(P.retry);
  try{P.conn&&P.conn.close()}catch(e){}try{P.peer&&P.peer.destroy()}catch(e){}
  P.conn=null;P.peer=null;
  let peer;
  try{peer=new Peer(peerOpts())}catch(e){pFail('Bu tarayıcıda bağlantı kurulamadı.');return}
  P.peer=peer;
  const to=setTimeout(()=>{if(P.peer===peer&&!P.conn){pFail(P.scr==='join'||P.scr==='conn'?'Sunucuya ulaşılamadı. İnternetini kontrol et.':null);pRetry()}},12000);
  peer.on('open',()=>{
    const c=peer.connect(CODE_PRE+P.code,{serialization:'json',reliable:true});
    c.on('open',()=>{clearTimeout(to);P.conn=c;P.tries=0;if(P.scr==='gm')return;
      if(P.grp&&P.grp.length&&!P.adding)sendSafe(c,{t:'join',uid:P.uid,name:P.name,cls:P.grp[0].cls,grp:P.grp.map(x=>({cls:x.cls,rid:x.rid,no:x.no}))});
      else sendSafe(c,{t:'join',uid:P.uid,name:P.name,cls:P.cls,rid:P.rid,no:P.no,av:avCode(P.av),gm:P.gmode&&P.adding?1:0})});
    c.on('data',pMsg);
    c.on('close',()=>{if(P.conn===c||!P.conn){P.conn=null;pLost()}});
    c.on('error',()=>{});
  });
  peer.on('error',e=>{
    clearTimeout(to);
    if(e.type==='peer-unavailable'){
      if(P.scr==='conn'||P.scr==='join'){pFail('Oyun bulunamadı. Kodu kontrol et.')}
      else{pLost()}
    }else{pLost()}
  });
  peer.on('disconnected',()=>{});
}
function pFail(m){if(m==null)return;P.scr='join';P.msg=m;render()}
function pLost(){
  if(P.kicked||P.scr==='join')return;
  P.lost=true;render();pRetry();
}
function pRetry(){clearTimeout(P.retry);if(P.kicked)return;P.tries++;P.retry=setTimeout(()=>{if(!P.kicked&&P.scr!=='join')pConnect()},Math.min(1500+P.tries*700,6000))}
function pMsg(m){
  if(!m||typeof m!=='object')return;
  switch(m.t){
    case'roster':P.roster=m;P.scr='pick';P.lost=false;render();break;
    case'ok':if(m.grp){if(P.gl.length)P.grp=P.gl.slice();try{localStorage.setItem('dr6q.grp',JSON.stringify(P.grp||[]))}catch(e){}}else{P.grp=null;P.gl=[];try{localStorage.removeItem('dr6q.grp')}catch(e){}}P.adding=false;P.name=m.name;P.cls=m.cls;P.lost=false;if(m.rid==null){P.rid=null;P.no=''}try{localStorage.setItem('dr6q.nick',P.name);localStorage.setItem('dr6q.cls',P.cls);localStorage.setItem('dr6q.last',P.code);if(m.rid!=null){localStorage.setItem('dr6q.rid',String(m.rid));localStorage.setItem('dr6q.no',P.no||'')}else{localStorage.removeItem('dr6q.rid');localStorage.removeItem('dr6q.no')}}catch(e){}
      if(P.scr==='join'||P.scr==='conn'){P.scr='lobby'}render();if(m.rid!=null&&P.no&&!m.grp)pAbzLoad();else{P.abz=null;P.unl=null}break;
    case'err':if(m.pick&&P.roster){P.scr='pick';P.msg=m.m||'';P.rid=null;P.no='';render();break}P.scr='join';P.msg=m.m||'Katılınamadı.';P.kicked=false;try{P.conn.close()}catch(e){}render();break;
    case'kick':P.grp=null;P.gl=[];P.gmode=false;P.adding=false;try{localStorage.removeItem('dr6q.grp')}catch(e){}P.kicked=true;try{localStorage.removeItem('dr6q.last');localStorage.removeItem('dr6q.rid');localStorage.removeItem('dr6q.no')}catch(e){}P.scr='join';P.msg=m.m||'Oyundan çıkarıldın.';try{P.conn&&P.conn.close()}catch(e){}render();break;
    case'lobby':P.scr='lobby';P.lost=false;P.st=null;render();break;
    case'beh':pBeh(m);break;
    case'bst':if(m.st!=null){P.st=m.st;if(P.scr==='end')render()}break;
    case'teach':if(!P.tch||P.tch.n!==m.n)P.tr=null;P.tch=m;P.q=null;P.scr='teach';P.lost=false;render();break;
    case'trc':if(P.tr==='q'){P.tr=null;if(P.scr==='teach')render();toast('👍 Öğretmenin sorunu gördü')}break;
    case'x2':P.x2=m;P.q=null;P.scr='x2';P.lost=false;render();try{navigator.vibrate&&navigator.vibrate([60,40,60,40,120])}catch(e){}break;
    case'vok':{if(!P.gl.some(x=>x.cls===m.cls&&x.rid===m.rid))P.gl.push({cls:m.cls,rid:m.rid,no:P.vno,n:m.name});P.vno='';P.scr='gm';P.msg='';P.lost=false;render();break}
    case'drop':{if(P.grp){P.grp=P.grp.filter(x=>!(x.cls===m.cls&&x.rid===m.rid));P.gl=P.gl.filter(x=>!(x.cls===m.cls&&x.rid===m.rid));try{localStorage.setItem('dr6q.grp',JSON.stringify(P.grp))}catch(e){}if(P.scr==='lobby')render()}break}
    case'who':P.who=Array.isArray(m.l)?m.l.map(String).slice(0,80):[];if(P.scr==='lobby'){const w=$('#who');if(w)w.innerHTML=whoHTML()}break;
    case'bg':P.bg=Number.isInteger(m.c)?m.c:null;bgApply();break;
    case'rd':P.rd=m;P.scr='rd';P.lost=false;render();try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}break;
    case'q':
      if(P.q&&P.q.n===m.n&&P.ui&&P.scr!=='lobby'&&P.scr!=='res'&&P.scr!=='end'){P.tEnd=performance.now()+m.left*1000;break}
      P.q=m;P.ui=freshP();P.ui.jq=m.jq||null;if(m.jq&&m.jq.k==='d'&&m.jq.first!=null)P.ui.first=m.jq.first;P.scr='q';P.tEnd=performance.now()+m.left*1000;P.lost=false;render();try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}break;
    case'vote':
      if(P.scr==='vote'&&P.vote&&P.vote.n===m.n){P.tEnd=performance.now()+m.left*1000;break}
      P.vote=m;P.ui=freshP();P.scr='vote';P.tEnd=performance.now()+m.left*1000;P.lost=false;render();break;
    case'got':if(P.scr==='q'||P.scr==='vote'){P.scr='got';render()}break;
    case'jk':if(P.q&&P.q.n===m.n&&P.ui){P.q.jk=m.jk;P.ui.jq=m.jq||null;P.ui.jwait=false;if(P.scr==='q')render()}break;
    case'res':m.up=(!m.sp&&P.prevRank&&m.rank<P.prevRank)?P.prevRank-m.rank:0;P.prevRank=m.rank;P.res=m;P.scr='res';P.lost=false;render();if(!m.re){rewardFx(m);try{navigator.vibrate&&navigator.vibrate(m.ok?[30,40,30]:90)}catch(e){}}break;
    case'end':P.end=m;P.scr='end';pAbzGame();render();break;
    case'mgm':case'mg':mgPMsg(m);break;
    case'sp':spPMsg(m);break;
  }
}
function pSend(o){if(sendSafe(P.conn,Object.assign({t:'ans',n:P.q.n},o))){P.ansGame=true;P.scr='got';render()}else{P.lost=true;render()}}
// ---- görünüm ----
function playHTML(){
  const net=P.lost&&P.scr!=='join'?`<div class="net">📡 Yeniden bağlanıyor…</div>`:'';
  switch(P.scr){
    case'join':return joinHTML();
    case'pick':return pickHTML();
    case'no':return noHTML();
    case'gm':return gmHTML();
    case'av':return avEditHTML();
    case'conn':return `<div class="center"><div class="spin"></div><div class="big2">Bağlanıyor…</div><div id="fbs" style="opacity:.6;margin-top:1rem;font-size:.9rem;max-width:90%;text-align:center">${window.FBSTAT||''}</div><button class="btn ghost" style="margin-top:1.4rem" data-a="pexit">← Vazgeç</button></div>`;
    case'lobby':return `${net}<div class="center lbp">${P.grp&&P.grp.length?'<div class="em2">👥</div>':`<div class="avbig">${avSVG(P.av)}</div>`}<div class="big2">Hazırsın, ${esc(P.name)}!</div>${P.grp&&P.grp.length?'':pAbzHTML()}<div class="msg2">Sınıf: <b>${esc(P.cls)}</b> · Öğretmen oyunu başlatınca soru gelecek.</div>${P.grp&&P.grp.length>1?`<div class="msg2">👥 ${P.grp.map(x=>esc(x.n)).join(', ')}</div>`:''}<div class="whobox"><div class="whoh">👥 Katılanlar</div><div id="who" class="who">${whoHTML()}</div></div>${emoRow()}${P.grp&&P.grp.length?'':'<button class="btn y" style="margin-top:.6rem" data-a="avopen">🎨 Karakterini düzenle</button>'}<button class="btn ghost" style="margin-top:.6rem" data-a="pexit">← Oyundan çık</button></div>`;
    case'rd':return net+rdPlayHTML();
    case'q':return net+qPlayHTML();
    case'vote':return net+votePlayHTML();
    case'teach':return net+teachPlayHTML();
    case'x2':return net+x2Body(P.x2&&P.x2.de);
    case'spt':return net+spTeachPlayHTML();
    case'spd':return net+spDonePlayHTML();
    case'got':return `${net}<div class="center"><div class="em2">✅</div><div class="big2">Cevabın alındı!</div><div class="msg2">${P.q&&P.q.sp?'Kontrol ediliyor…':'Diğerleri bekleniyor…'}</div><div class="dots"><i></i><i></i><i></i></div>${emoRow()}</div>`;
    case'res':return net+resPlayHTML();
    case'end':return net+endPlayHTML();
    case'mg':return net+mgPlayHTML();
  }
  return '';
}
const whoHTML=()=>(P.who&&P.who.length)?P.who.map(n=>`<span class="wc${n===P.name?' me':''}">${esc(n)}</span>`).join(''):'<span class="wc0">…</span>';
const EMO_CD=3000;
const emoRow=()=>`<div class="emr${Date.now()-(P.eAt||0)<EMO_CD?' cd':''}">${EMOS.map(e=>`<button data-a="emo" data-e="${e}">${e}</button>`).join('')}</div>`;
function gmHTML(){
  const n=P.gl.length;
  return `<div class="pj"><div class="pj-t">👥 <b>Ortak telefon</b></div>${P.msg?`<div class="perr">${esc(P.msg)}</div>`:''}
  <div class="gml">${P.gl.map((x,i)=>`<div class="gmr"><span><small>${esc(x.cls)}</small> ${esc(x.n)}</span><button data-a="gdel" data-i="${i}">✕</button></div>`).join('')}</div>
  <div class="msg2" style="margin:.4rem 0">Her arkadaş kendi adına dokunup kendi şifresini yazar.</div>
  <button class="btn y" data-a="gadd">➕ Arkadaş ekle</button>
  <button class="btn go big" data-a="gstart"${n?'':' disabled'}>▶ Hazırız (${n} kişi)</button>
  <button class="btn ghost" data-a="pexit">← Vazgeç</button></div>`;
}
function joinHTML(){
  return `<div class="pj"><div class="pj-t">${logoImg('sm')}<b>${APP_NAME}</b></div>${P.msg?`<div class="perr">${esc(P.msg)}</div>`:''}
  ${QS.get('k')?`<div class="pj-c">Oyun kodu: <b>${esc(P.code)}</b></div>`:`<label class="fl">Oyun kodu<input id="in-code" inputmode="numeric" maxlength="5" autocomplete="off" value="${esc(P.code)}" placeholder="12345"></label>`}
  <div class="fl"><label for="in-name">${P.gmode?'Takım adınız':'Takma adın'} <small>(tahtada bu görünür)</small></label><div class="nkr"><input id="in-name" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" value="${esc(P.name)}" placeholder="ör. Kluge Eule"><button class="nkd" data-a="nrnd" title="Rastgele takma ad">🎲</button></div></div>
  <div class="fl">Sınıfın<div class="clsr">${CLASSES.map(c=>`<button class="cb2${P.cls===c?' on':''}" data-a="pcls" data-c="${c}">${c}</button>`).join('')}</div></div>
  <button class="btn go big" data-a="pjoin">${P.gmode&&P.gl.length?'Sınıfı seç ▶':'Katıl ▶'}</button>
  <button class="btn ghost" data-a="gmode">${P.gmode?'✅ Ortak telefon (grup) · kapatmak için dokun':'👥 Ortak telefon: birden fazla öğrenci'}</button>
  <button class="btn ghost" data-a="pexit">← Geri</button></div>`;
}
function qPlayHTML(){
  const q=P.q,u=P.ui,o=q.pr;
  const card=`<div class="pcard"><span class="qtag">${esc(q.tag)}</span>${q.x2?`<span class="x2b">×2</span>`:''}${q.star?`<span class="starb">⭐ Yeni kelime</span>`:''}${prImgH(o)}${((o.img||o.im)&&!o.w)?'':(o.svg?picH(o):o.big?`<div class="qm emo">${esc(o.w)}</div>${t2H(o)}`:`<div class="qm ${sizeCls(o.w+(o.a?' '+o.a:''))}">${pw(o)}</div>`)}${q.sub?`<div class="qs">${esc(q.sub)}</div>`:''}</div>`;
  let ans='';
  const dis=u.over?' disabled':'';
  if(NEWT.has(q.ty)&&!q.opts){ans=newAns(q,u,dis)}
  else if(q.ty==='multi'){ans=ozMultiHTML(q,u,dis)}
  else if(q.ty==='pair'){ans=ozPairHTML(q,u,dis)}
  else if(q.opts){
    const jq=u.jq,gone=i=>!!(jq&&jq.k==='h'&&jq.hide.includes(i)),sel=i=>(jq&&jq.k==='d'&&u.first===i)?' sel':'';
    ans=`<div class="popts${q.ty==='tf'?' two':''}">`+q.opts.map((x,i)=>{
      const g=gone(i),ex=(g?' gone':'')+sel(i),d2=g?' disabled':dis;
      if(q.ty==='art')return `<button class="po art ${x.c}${ex}" data-a="pick" data-i="${i}"${d2}>${esc(x.w)}</button>`;
      if(q.ty==='tf')return `<button class="po tf ${x.c}" data-a="pick" data-i="${i}"${dis}>${esc(x.w)}</button>`;
      return `<button class="po${ex}" data-a="pick" data-i="${i}"${d2}><b class="lt k${i}">${LET[i]}</b><span>${lbl(x)}</span></button>`;
    }).join('')+`</div>`+jkBarHTML(q,u);
  }else if(q.toks||q.lets){
    const arr=q.toks||q.lets,isL=!!q.lets;
    const line=u.ch.map(i=>{const t=arr.find(x=>x.i===i);return `<button class="tl in${isL?' lt':''}" data-a="un" data-i="${i}"${dis}>${esc(isL?t.c:t.w)}</button>`}).join('')||`<span class="ph">Parçalara dokun ↓</span>`;
    const bank=arr.map(t=>`<button class="tl${isL?' lt':''}${u.ch.includes(t.i)?' used':''}" data-a="tile" data-i="${t.i}"${dis}>${esc(isL?t.c:t.w)}</button>`).join('');
    const full=u.ch.length===arr.length;
    ans=`<div class="pol"><div class="line">${line}</div><div class="bank">${bank}</div><div class="prow"><button class="btn ghost" data-a="clr"${u.ch.length&&!u.over?'':' disabled'}>↺ Temizle</button><button class="btn go" data-a="sendo"${full&&!u.over?'':' disabled'}>Gönder ✓</button></div></div>`;
  }else{
    const arts=q.m==='n'?`<div class="parts">${['der','die','das'].map(a=>`<button class="ab ${a}${u.art===a?' on':''}" data-a="partsel" data-v="${a}"${dis}>${a}</button>`).join('')}</div>`:'';
    ans=`<div class="pty">${arts}<input id="ti" class="ti" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="send" maxlength="40" placeholder="${q.ty==='typec'?'eksik kelimeyi yaz':'yaz…'}" value="${esc(u.text)}"${dis}><button class="btn go big" data-a="sendt" id="sendt"${dis}>Gönder ✓</button></div>`;
  }
  const noan=u.shown?' noan':'';u.shown=1;
  return `<div class="pq${noan}"><div class="ptop"><span>Soru <b>${q.k||q.n+1}</b>/${q.N}</span><span class="ptn" id="ptn">${Math.ceil(q.left)}</span></div><div class="pbar"><i id="pb"></i></div>${q.to?`<div class="over to">⏸ Time out: bu soruyu cevapla ama puan yok</div>`:''}${card}${u.over?`<div class="over">⏰ Süre doldu</div>`:''}${ans}</div>`;
}
// Jokerler: ½ yarı yarıya (iki yanlış şık elenir) · ✌️ çift cevap (iki şık seçilir, biri doğruysa doğru sayılır)
function jkBarHTML(q,u){
  if(!q.jk||u.over)return '';
  const j=u.jq;
  if(j&&j.k==='d')return `<div class="jkn">✌️ Çift cevap: <b>${u.first==null?'iki şık seç':'bir şık daha seç'}</b></div>`;
  if(j&&j.k==='h')return `<div class="jkn">½ Yarı yarıya: ${j.hide.length===1?'bir':'iki'} yanlış şık elendi</div>`;
  if(!(q.jk.h>0)&&!(q.jk.d>0))return '';
  const w=u.jwait?' disabled':'';
  return `<div class="jkb"><button class="jk" data-a="jk" data-k="h"${q.jk.h>0?w:' disabled'}>½ Yarı yarıya<i>${q.jk.h}</i></button><button class="jk" data-a="jk" data-k="d"${q.jk.d>0?w:' disabled'}>✌️ Çift cevap<i>${q.jk.d}</i></button></div>`;
}
// 🎲 rastgele Almanca takma ad (sıfat + hayvan, en çok 12 harf)
const NICK={a:['Rot','Blau','Grün','Klug','Cool','Wild','Lieb','Froh','Mutig','Stark','Flink','Süß','Schlau','Lustig'],m:['Fuchs','Bär','Löwe','Hase','Tiger','Wolf','Igel','Hund','Adler','Panda','Affe','Frosch'],f:['Eule','Katze','Maus','Ente','Biene','Robbe','Giraffe'],n:['Pferd','Lama','Zebra','Reh','Huhn','Schaf']};
function nickRandom(){
  for(let k=0;k<40;k++){const g=pickOne(['m','m','f','n']),s=pickOne(NICK.a)+(g==='m'?'er ':(g==='f'?'e ':'es '))+pickOne(NICK[g]);if(s.length<=12)return s}
  return 'Kluge Eule';
}
const CHEER=['Olsun, bir sonrakini yakalarsın! 💪','Hata yapmak öğrenmenin parçası 🌱','Doğrusunu şimdi gördün, bir daha unutmazsın! 🧠','Hadi, sıradaki senin! 🚀'];
function rewardFx(m){
  if(!(m.ok||m.info))return;
  try{confetti(m.streak>=5?44:(m.streak>=3?30:16),1)}catch(e){}
  const el=$('#rp');if(!el||!(m.pts>0))return;
  const t0=performance.now(),D=750;
  const step=t=>{const k=Math.min(1,(t-t0)/D),v=Math.round(m.pts*(1-Math.pow(1-k,3)));const e2=$('#rp');if(!e2)return;e2.textContent='+'+v;if(k<1)requestAnimationFrame(step)};
  requestAnimationFrame(step);
}
// okuma anı: sadece soru; şıklar birkaç saniye sonra gelir
function rdPlayHTML(){
  const q=P.rd,o=q.pr||{w:''};
  const card=`<div class="pcard"><span class="qtag">${esc(q.tag||'')}</span>${q.x2?`<span class="x2b">×2</span>`:''}${prImgH(o)}${((o.img||o.im)&&!o.w)?'':(o.svg?picH(o):o.big?`<div class="qm emo">${esc(o.w)}</div>${t2H(o)}`:`<div class="qm ${sizeCls(String(o.w||'')+(o.a?' '+o.a:''))}">${pw(o)}</div>`)}${q.sub?`<div class="qs">${esc(q.sub)}</div>`:''}</div>`;
  return `<div class="prd" style="--rd:${Math.max(1,(q.ms||3000)/1000)}s"><div class="ptop"><span>Soru <b>${q.k||q.n+1}</b>/${q.N}</span></div><div class="prd-m">${card}<div class="prd-h">👀 Soruyu oku…</div></div></div>`;
}
function resPlayHTML(){
  const r=P.res;
  const near=!r.ok&&r.pts>0;
  const good=r.ok||r.info;
  const t=!r.ans?'Süre doldu':(r.info?'Cevabın kaydedildi':(r.ok?'Doğru!':(near?'Yaklaştın!':'Yanlış')));
  const ic=!r.ans?'⏰':(good?'✓':(near?'👍':'✗'));
  const combo=r.ok&&r.streak>=3?`<div class="combo">🔥 KOMBO ×${r.streak}</div>`:(r.streak>=2?`<div class="rs">🔥 ${r.streak} üst üste</div>`:'');
  const badges=r.sp?'':(r.up>0?`<span class="bdg b2">📈 ${r.up} sıra yükseldin</span>`:'')+(r.ok&&r.rank===1?'<span class="bdg b3">👑 Birincisin</span>':'');
  const cheer=(!good&&!near)?`<div class="cheer">${CHEER[(r.score+r.rank)%CHEER.length]}</div>`:'';
  return `<div class="pres ${good?'good':(near?'near':'bad')} fx"><div class="ric">${ic}</div><div class="rt">${t}</div>${r.pts>0?`<div class="rp" id="rp">+0</div>`:''}${r.el!=null&&r.ok?`<div class="rsp">⚡ ${String(r.el).replace('.',',')} sn</div>`:''}${r.to?`<div class="rs">⏸ Time out: bu sorudan puan yok</div>`:''}${combo}${badges?`<div class="bdgs">${badges}</div>`:''}
  ${!r.ok&&r.right?`<div class="rr">${esc(r.right)}</div>`:''}${cheer}
  ${r.sp?`<div class="rb"><div><small>Doğru</small><b>${r.score}<span>/${r.N}</span></b></div><div><small>Adım</small><b>${esc(r.spk)}</b></div></div><div class="msg2">Sıradaki adım geliyor…</div>`:`<div class="rb"><div><small>Puanın</small><b>${r.score}</b></div><div><small>Sıran</small><b>${r.rank}<span>/${r.of}</span></b></div></div><div class="msg2">Sıradaki soruyu bekle…</div>`}${emoRow()}</div>`;
}
function pBeh(m){
  if(m.st!=null)P.st=m.st;
  const who=m.n?`<small>${esc(m.n)}</small>`:'',st=m.st!=null?starsH(m.st):'';
  let h;
  if(m.v==='to')h=`<div class="pbeh to"><div class="pb-e">⏸</div><b>Time out</b><span>Sıradaki soruda puan alamazsın. Sonra her şey normale döner.</span>${st}${who}</div>`;
  else if(m.v>0)h=`<div class="pbeh p"><div class="pb-e">⭐</div><b>Super! +1</b><span>${esc(BEH.pos[m.i]||'')}</span>${st}${who}</div>`;
  else h=`<div class="pbeh n"><div class="pb-e">🤔</div><b>${esc(BEH.neg[m.i]||'')}</b><span>${esc(BEH_TIP[m.i]||'')}</span>${st}${m.st!=null&&m.st<3?'<small>👍 alırsan yıldızın geri yanar</small>':''}${who}</div>`;
  document.querySelectorAll('.pbeh').forEach(x=>x.remove());
  const w=document.createElement('div');w.innerHTML=h;const d=w.firstChild;d.onclick=()=>d.remove();document.body.appendChild(d);
  try{navigator.vibrate&&navigator.vibrate(m.v>0?[40,40,80]:[120])}catch(e){}
  if(m.v>0){try{confetti(18,1)}catch(e){}}
  setTimeout(()=>{if(d.parentNode)d.remove()},m.v>0?3500:5500);
  if(P.scr==='end')render();
}
// oyun sonunda telefonda: bugünkü ders yıldızı (şifreyle giren tek öğrenci)
function pStarHTML(){
  if(P.rid==null||(P.grp&&P.grp.length))return '';
  const n=P.st==null?3:P.st;
  return `<div class="pst">🌟 Ders yıldızın ${starsH(n)}<small>${n===3?'⭐⭐⭐-Stunde! Karakterin için yıldız topluyorsun 🎁':'Bir sonraki derste yine 3 yıldızla başlıyorsun 💪'}</small></div>`;
}
function endPlayHTML(){
  const e=P.end,med=e.rank<=3?['🥇','🥈','🥉'][e.rank-1]:'🏁';
  const sm=e.sum,r=sm&&sm.nq?sm.ok/sm.nq:0;
  const me=sm&&sm.nq?`<div class="psum">${sm.ch?`<div class="psum-ch">${chHTML(sm.ch,{a:r>=.8?'happy':(r>=.5?'proud':'listen'),s:'9rem'})}</div>`:''}
    <div class="psum-t"><b>${r>=.8?'Super! 🎉':(r>=.5?'Gut gemacht! 👍':'Weiter üben! 💪')}</b><span>✓ ${sm.ok}/${sm.nq} doğru</span></div>
    ${sm.rev&&sm.rev.length?`<div class="psum-r"><small>🔁 Bunları tekrar et</small>${sm.rev.map(x=>`<button data-a="tsay" data-w="${esc(x)}">🔊 ${esc(x)}</button>`).join('')}</div>`:(sm.ok?`<div class="psum-r ok">Hiç yanlışın yok! ⭐</div>`:'')}</div>`:'';
  return `<div class="center">${me}<div class="em2">${med}</div><div class="big2">Oyun bitti!</div><div class="rb"><div><small>Puanın</small><b>${e.score}</b></div><div><small>Sıran</small><b>${e.rank}<span>/${e.of}</span></b></div></div>${pStarHTML()}${pAbzHTML()}<div class="msg2">Yeni oyun başlarsa bu ekran kendiliğinden devam eder.</div>${emoRow()}${P.abz&&!(P.grp&&P.grp.length)?'<button class="btn y" style="margin-top:.6rem" data-a="avopen">🎨 Karakterini düzenle</button>':''}<button class="btn ghost" style="margin-top:1.4rem" data-a="pexit">← Çık</button></div>`;
}
function afterPlay(){
  if(P.scr==='q'&&P.ui){
    const r=$('#srng');if(r)r.oninput=()=>{P.ui.v=+r.value;const sv=$('#sval');if(sv)sv.textContent=r.value};
    const ta=$('#ta');if(ta)ta.oninput=()=>{P.ui.text=ta.value};
    const wi=$('#wi');if(wi){wi.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();wAdd()}};if(!P.ui.over){try{wi.focus()}catch(e){}}}
    if(P.ui.pin)setPinM();
  }
  if(P.scr==='q'){const ti=$('#ti');if(ti){ti.oninput=()=>{P.ui.text=ti.value};ti.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();doSendT()}};if(!P.ui.over&&!P.ui.text){try{ti.focus()}catch(e){}}}}
}
function doSendT(){
  const q=P.q,u=P.ui;if(!q||u.over||P.scr!=='q')return;
  const ti=$('#ti');if(ti)u.text=ti.value;
  const txt=u.text.trim();if(!txt)return;
  if(q.m==='n'&&!u.art){toast('Önce artikeli seç');return}
  pSend({text:txt,art:u.art});
}
function toast(t){let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';document.body.appendChild(e)}e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),1600)}
setInterval(()=>{
  if(MODE!=='play'||(P.scr!=='q'&&P.scr!=='vote')||!P.q&&P.scr==='q')return;
  const left=(P.tEnd-performance.now())/1000;
  const b=$('#pb'),n=$('#ptn');
  const TT=P.scr==='vote'?30:P.q.T;
  if(b){b.style.width=Math.max(0,left/TT*100)+'%';b.classList.toggle('lo',left<5)}
  if(n)n.textContent=Math.max(0,Math.ceil(left));
  if(left<=0&&!P.ui.over){P.ui.over=true;render()}
},120);

// ---- yeni türlerin telefon görünümleri ----
function newAns(q,u,dis){
  switch(q.ty){
    case'slider':{
      if(u.v==null)u.v=Math.round((q.min+q.max)/2/q.step)*q.step;
      return `<div class="psl"><div class="sval" id="sval">${u.v}</div><div class="srow"><button class="sbt" data-a="sdelta" data-d="-1"${dis}>−</button><input id="srng" type="range" min="${q.min}" max="${q.max}" step="${q.step}" value="${u.v}"${dis}><button class="sbt" data-a="sdelta" data-d="1"${dis}>+</button></div><div class="sedge"><span>${q.min}</span><span>${q.max}</span></div><button class="btn go big" data-a="sendv"${dis}>Gönder ✓</button></div>`}
    case'pin':case'drop':
      return `<div class="ppin">${sceneHTML(q.scene,{tap:true})}<div class="hint">Resme dokun, işaret koy</div><button class="btn go big" id="sendp" data-a="sendp"${u.pin&&!u.over?'':' disabled'}>Gönder ✓</button></div>`;
    case'scale':case'nps':{
      const a=q.ty==='scale'?[1,2,3,4,5]:[0,1,2,3,4,5,6,7,8,9,10];
      return `<div class="pscale${q.ty==='nps'?' n':''}">${a.map(i=>`<button class="sc" data-a="pickv" data-v="${i}"${dis}>${i}</button>`).join('')}</div><div class="lohi"><span>${esc(q.lo)}</span><span>${esc(q.hi)}</span></div>`}
    case'open':
      return `<div class="pty"><textarea id="ta" class="ti" rows="4" maxlength="140" placeholder="cümleni yaz…" autocomplete="off" autocapitalize="sentences" spellcheck="false"${dis}>${esc(u.text)}</textarea><button class="btn go big" data-a="sendopen"${dis}>Gönder ✓</button></div>`;
    case'cloud':case'brain':{
      const mx=q.ty==='cloud'?20:40,ph=q.ty==='cloud'?'kelime yaz':'fikrini yaz';
      return `<div class="pty"><div class="chipsl">${u.words.map((w,i)=>`<span class="wch">${esc(w)}<b data-a="wdel" data-i="${i}">✕</b></span>`).join('')||'<span class="ph2">En fazla 3 tane ekle</span>'}</div>${u.words.length<3?`<div class="addrow"><input id="wi" class="ti" maxlength="${mx}" placeholder="${ph}" autocomplete="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="done"${dis}><button class="btn y" data-a="wadd"${dis}>Ekle</button></div>`:''}<button class="btn go big" data-a="sendw"${u.words.length&&!u.over?'':' disabled'}>Gönder ✓</button></div>`}
  }
  return '';
}
function votePlayHTML(){
  const v=P.vote,u=P.ui;
  return `<div class="pq"><div class="ptop"><span>💡 Oylama</span><span class="ptn" id="ptn">${Math.ceil(v.left)}</span></div><div class="pbar"><i id="pb"></i></div><div class="pcard"><span class="qtag">💡 Beğendiklerine dokun</span><div class="qm sm">En çok 3 fikir seç</div></div><div class="vlist">${v.ideas.map(x=>{const own=x.uid===P.uid;return `<button class="vi${u.sel.includes(x.id)?' on':''}${own?' own':''}" data-a="vtog" data-i="${x.id}"${own||u.over?' disabled':''}>${esc(x.text)}${own?' <small>(senin)</small>':''}</button>`}).join('')}</div><button class="btn go big" data-a="vsend"${u.sel.length&&!u.over?'':' disabled'}>Oyla ✓</button></div>`;
}
function setPinM(){
  const m=$('#pinm');if(!m||!P.ui.pin)return;
  m.style.left=P.ui.pin.x+'%';m.style.top=(P.ui.pin.y/60*100)+'%';m.style.display='block';
  const b=$('#sendp');if(b&&!P.ui.over)b.disabled=false;
}
function wAdd(){
  const wi=$('#wi');if(!wi||P.ui.over)return false;
  const t=wi.value.replace(/\s+/g,' ').trim();if(!t||P.ui.words.length>=3)return false;
  P.ui.words.push(t);render();return true;
}

function pickHTML(){
  const r=P.roster;if(!r)return joinHTML();
  return `<div class="pj"><div class="pj-t">👋 <b>${esc(r.cls)}</b> · Adına dokun</div>${P.msg?`<div class="perr">${esc(P.msg)}</div>`:''}
  <div class="plst">${r.list.map(x=>`<button class="pn2${x.t?' tk':''}" data-a="rpick" data-i="${x.i}"${x.t?' disabled':''}>${x.no?`<small>${esc(x.no)}</small> `:''}${esc(x.n)}${x.t?' <small>✓ seçildi</small>':''}</button>`).join('')}</div>
  <button class="btn ghost" data-a="rback">← Geri</button></div>`;
}
function noHTML(){
  const x=P.roster&&P.roster.list.find(y=>y.i===P.pickI);
  return `<div class="pj"><div class="pj-t">🔢 <b>${esc(x?x.n:'')}</b></div>${P.msg?`<div class="perr">${esc(P.msg)}</div>`:''}
  <label class="fl">Şifren<input id="in-no" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="4 haneli şifre"></label>
  <button class="btn go big" data-a="rsend">Tamam ▶</button><button class="btn ghost" data-a="rback2">← Geri</button></div>`;
}

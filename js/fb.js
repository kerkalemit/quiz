// ===== Firebase Realtime Database taşıyıcısı (PeerJS ile aynı arayüz) =====
const FB_API_KEY='AIzaSyC1hGdKrXZFl7vGEs842zYu3bmpLPdfm9k'; // Firebase Console > Project settings > Web API key (herkese açık bir tanıtıcıdır, gizli değildir)
const FB_SECURE=!!FB_API_KEY&&FB_API_KEY.indexOf('__')!==0;
const FB_URL=((FB_SECURE?'':new URLSearchParams(location.search).get('fb'))||'https://deutschreise-quiz-default-rtdb.europe-west1.firebasedatabase.app').replace(/\/+$/,'');
// ===== Firebase Authentication (REST): öğrenci = anonim giriş, öğretmen = e-posta + şifre =====
const AUTH=(function(){
  const A={tok:'',uid:'',teacher:false,secure:FB_SECURE,done:false,err:'',rem:false,IDLE:15*60*1000};
  const LS={get:k=>{try{return localStorage.getItem(k)||''}catch(e){return ''}},set:(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}}};
  const SS={get:k=>{try{return sessionStorage.getItem(k)||''}catch(e){return ''}},set:(k,v)=>{try{v?sessionStorage.setItem(k,v):sessionStorage.removeItem(k)}catch(e){}}};
  const KT='hq.auth.t',KA='hq.auth.a',KR='hq.auth.rem',KL='hq.auth.la';
  // Öğretmen oturumu varsayılan olarak SADECE bu sekmede durur (sessionStorage): sekme/tarayıcı kapanınca biter (okul tahtası).
  // Girişte "Bu cihazda açık kalsın" seçilirse (ev bilgisayarı) kalıcı saklanır (localStorage).
  A.rem=LS.get(KR)==='1';
  const tSave=v=>{if(A.rem){LS.set(KT,v);SS.set(KT,'')}else{SS.set(KT,v);LS.set(KT,'')}};
  const tLoad=()=>{
    if(A.rem)return LS.get(KT);
    if(LS.get(KT))LS.set(KT,'');   // eski sürümden kalan kalıcı öğretmen girişi (ör. tahtada): silinir
    const t=SS.get(KT);if(!t)return '';
    const la=+SS.get(KL)||0;if(!la||Date.now()-la>A.IDLE){SS.set(KT,'');SS.set(KL,'');return ''}   // uzun süre kullanılmamış (geri yüklenen sekme)
    return t;
  };
  A.touch=()=>SS.set(KL,String(Date.now()));
  let exp=0,rt='',kind='',inflight=null;
  const post=async(u,body,form)=>{
    const r=await fetch(u,{method:'POST',headers:{'Content-Type':form?'application/x-www-form-urlencoded':'application/json'},body:form?body:JSON.stringify(body)});
    const j=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error((j.error&&j.error.message)||('http '+r.status));
    return j;
  };
  const apply=(idTok,refTok,sec,uid,k)=>{A.tok=idTok;rt=refTok;A.uid=uid;kind=k;A.teacher=(k==='t');exp=Date.now()+(+sec||3600)*1000;A.err='';if(k==='t')tSave(refTok);else LS.set(KA,refTok)};
  const viaRefresh=async(token,k)=>{
    const j=await post('https://securetoken.googleapis.com/v1/token?key='+FB_API_KEY,'grant_type=refresh_token&refresh_token='+encodeURIComponent(token),true);
    apply(j.id_token,j.refresh_token,j.expires_in,j.user_id,k);
  };
  const anon=async()=>{
    const j=await post('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key='+FB_API_KEY,{returnSecureToken:true});
    apply(j.idToken,j.refreshToken,j.expiresIn,j.localId,'a');
  };
  async function init(){
    if(!A.secure){A.done=true;return}
    try{
      const t=tLoad();
      if(t){try{await viaRefresh(t,'t');A.touch();A.done=true;return}catch(e){if(/TOKEN_EXPIRED|INVALID_REFRESH|USER_NOT_FOUND|USER_DISABLED|INVALID_GRANT/.test(String(e.message)))tSave('')}}
      const a=LS.get(KA);
      if(a){try{await viaRefresh(a,'a');A.done=true;return}catch(e){LS.set(KA,'')}}
      await anon();
    }catch(e){A.err=String(e&&e.message||e)}
    A.done=true;
  }
  A.refresh=function(){
    if(!A.secure)return Promise.resolve();
    if(inflight)return inflight;
    inflight=(async()=>{
      try{if(rt)await viaRefresh(rt,kind);else await anon()}
      catch(e){
        if(kind==='t'){A.err='Öğretmen oturumu yenilenemedi: '+String(e&&e.message||e)}
        else{try{await anon()}catch(x){A.err=String(x&&x.message||x)}}
      }
    })().then(()=>{inflight=null},()=>{inflight=null});
    return inflight;
  };
  A.login=async(email,pw,rem)=>{
    const j=await post('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+FB_API_KEY,{email:email,password:pw,returnSecureToken:true});
    A.rem=!!rem;LS.set(KR,A.rem?'1':'');
    apply(j.idToken,j.refreshToken,j.expiresIn,j.localId,'t');A.touch();
  };
  A.logout=async()=>{LS.set(KT,'');SS.set(KT,'');SS.set(KL,'');LS.set(KR,'');A.rem=false;rt='';kind='';A.teacher=false;A.tok='';A.uid='';try{await anon()}catch(e){A.err=String(e&&e.message||e)}};
  A.ready=init();
  setInterval(()=>{if(A.secure&&A.done&&Date.now()>exp-10*60*1000)A.refresh()},60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&A.secure&&A.done&&Date.now()>exp-5*60*1000)A.refresh()});
  return A;
})();
(function(){
const st=t=>{window.FBSTAT=t;const e=document.getElementById('fbs');if(e)e.textContent=t};
const pad=n=>String(n).padStart(6,'0');
const rid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-3);
function Emitter(){this._h={}}
Emitter.prototype.on=function(e,f){(this._h[e]=this._h[e]||[]).push(f);return this};
Emitter.prototype.emit=function(e,a){(this._h[e]||[]).slice().forEach(f=>{try{f(a)}catch(x){console.warn(x)}})};
const url=(p)=>FB_URL+'/rooms/'+p+'.json'+(AUTH.tok?'?auth='+encodeURIComponent(AUTH.tok):'');
const req=async(m,p,body,ka)=>{
  await AUTH.ready;
  let r=await fetch(url(p),{method:m,body:body,keepalive:!!ka});
  if(r.status===401&&AUTH.secure&&!ka){await AUTH.refresh();r=await fetch(url(p),{method:m,body:body,keepalive:!!ka})}
  return r;
};
const put=(p,v,ka)=>req('PUT',p,JSON.stringify(v),ka);
const get=async p=>{const r=await req('GET',p);if(!r.ok)throw new Error('http '+r.status);return r.json()};
// sorgulu okuma: getq('yol','shallow=true') → sadece anahtarlar; getq('yol','orderBy=…&startAt=…') → bir anahtardan sonrası
const getq=async(p,q)=>{
  await AUTH.ready;
  const u=()=>url(p)+(AUTH.tok?'&':'?')+q;
  let r=await fetch(u());
  if(r.status===401&&AUTH.secure){await AUTH.refresh();r=await fetch(u())}
  if(!r.ok)throw new Error('http '+r.status);return r.json();
};
const del=(p,ka)=>req('DELETE',p,undefined,ka);
// SSE: cb(segments, data) — path göreli
function stream(p,cb){
  let es=null,dead=false,fails=0;
  const open=async()=>{
    await AUTH.ready;if(dead)return;
    const me=new EventSource(url(p));es=me;
    const h=e=>{try{const o=JSON.parse(e.data);if(!o)return;cb((o.path||'/').split('/').filter(Boolean),o.data)}catch(x){}};
    me.addEventListener('put',h);me.addEventListener('patch',h);
    me.onopen=()=>{fails=0};
    // jeton süresi dolunca Firebase akışı keser: yenile ve yeniden aç
    me.addEventListener('auth_revoked',async()=>{try{me.close()}catch(x){}if(dead)return;try{await AUTH.refresh()}catch(x){}setTimeout(()=>{if(!dead)open()},500)});
    me.onerror=()=>{if(!dead&&me.readyState===2){setTimeout(()=>{if(!dead)open()},Math.min(2000+(fails++)*1000,15000))}};
  };
  open();
  return()=>{dead=true;try{es.close()}catch(e){}};
}
// sıralı alıcı: seq'e göre sırayla teslim
function Inbox(deliver){this.next=0;this.buf={};this.d=deliver}
Inbox.prototype.add=function(seq,raw){
  if(seq<this.next||this.buf[seq]!==undefined)return;
  this.buf[seq]=raw;
  while(this.buf[this.next]!==undefined){const r=this.buf[this.next];delete this.buf[this.next];this.next++;let m=null;try{m=JSON.parse(r)}catch(e){}if(m)this.d(m)}
};
// ağaçtan (sid/key) ya da (key) çıkar
function flat(segs,data,cb,depth){ // depth: kalan seviye sayısı (anahtar sayısı)
  if(data===null||data===undefined)return;
  if(segs.length>=depth){cb(segs,data);return}
  if(typeof data!=='object')return;
  Object.keys(data).sort().forEach(k=>flat(segs.concat(k),data[k],cb,depth));
}
const keyNum=k=>parseInt(k,10);

// ---- bağlantı nesnesi (iki tarafta da aynı) ----
function Conn(room,sid,sendPath,side){
  Emitter.call(this);this.room=room;this.sid=sid;this.peer=sid;this.side=side;this.open=false;this.closed=false;this.seq=0;this.sendPath=sendPath;
  this.inbox=new Inbox(m=>this._in(m));
}
Conn.prototype=Object.create(Emitter.prototype);
Conn.prototype._in=function(m){
  if(m.__open)return;
  if(m.__close){this._end(false);return}
  if(m.__ack){if(!this.open){this.open=true;if(this.side==='phone')st('4/4 Tahta yanıt verdi');this.emit('open')}return}
  this.emit('data',m.__d!==undefined?m.__d:m);
};
Conn.prototype._raw=function(m){
  const k=pad(this.seq++);
  put(this.sendPath+'/'+k,JSON.stringify(m),this.closing).then(r=>{if(!r.ok)st('Yazma hatası: '+r.status)}).catch(e=>st('Yazma hatası: '+(e.message||e)));
};
Conn.prototype.send=function(m){if(this.closed)return;this._raw({__d:m})};
Conn.prototype._end=function(notify){
  if(this.closed)return;this.closed=true;this.open=false;
  try{this.stop&&this.stop()}catch(e){}
  this.emit('close');
};
Conn.prototype.close=function(){
  if(this.closed)return;this.closing=true;
  try{this._raw({__close:1})}catch(e){}
  this._end(true);
};

// ---- Peer ----
function FBPeer(id){
  Emitter.call(this);this.destroyed=false;this.conns={};
  const self=this;
  if(typeof id==='string'&&id)setTimeout(()=>self._host(id),0);else AUTH.ready.then(()=>{if(!self.destroyed)self.emit('open',rid())});
}
FBPeer.prototype=Object.create(Emitter.prototype);
FBPeer.prototype._host=async function(id){
  const self=this;this.room=id;this.isHost=true;
  try{
    const h=await get(id+'/h');
    if(h&&Math.abs(Date.now()-h)<12000){self.emit('error',{type:'unavailable-id'});return}
    const r1=await del(id);if(r1.status===401||r1.status===403){self.emit('error',{type:'auth'});return}
    const r2=await put(id+'/h',Date.now());if(!r2.ok){self.emit('error',{type:(r2.status===401||r2.status===403)?'auth':'network'});return}
  }catch(e){self.emit('error',{type:'network',msg:String(e&&e.message||e)});return}
  if(this.destroyed)return;
  this.hb=setInterval(()=>{put(id+'/h',Date.now()).catch(()=>{})},4000);
  this.lastSeen={};this.dead={};
  this.stUp=stream(id+'/up',(segs,data)=>{
    flat(segs,data,(s,v)=>{
      const sid=s[0],key=s[1];if(key===undefined||self.dead[sid])return;
      let c=self.conns[sid];
      if(!c){
        c=new Conn(id,sid,id+'/dn/'+sid,'host');self.conns[sid]=c;self.lastSeen[sid]=Date.now();
        c.stop=()=>{self.dead[sid]=1;delete self.conns[sid];delete self.lastSeen[sid]};
        c.open=true;
        self.emit('connection',c);
        c._raw({__ack:1});
      }
      c.inbox.add(keyNum(key),v);
    },2);
  });
  this.stHb=stream(id+'/hb',(segs,data)=>{
    flat(segs,data,(s)=>{const sid=s[0];if(self.lastSeen[sid]!==undefined||self.conns[sid])self.lastSeen[sid]=Date.now()},1);
  });
  this.chk=setInterval(()=>{
    const now=Date.now();
    Object.keys(self.conns).forEach(sid=>{const c=self.conns[sid];if(c&&now-(self.lastSeen[sid]||0)>16000){c.close()}});
  },4000);
  this.emit('open',id);
};
FBPeer.prototype.connect=function(id){
  const self=this,sid=((AUTH.secure&&AUTH.uid)?AUTH.uid+'_':'')+rid();
  const c=new Conn(id,sid,id+'/up/'+sid,'phone');
  c.stop=()=>{clearInterval(c.hb);clearInterval(c.chk);c.st1&&c.st1();c.st2&&c.st2();if(c.to)clearTimeout(c.to)};
  (async()=>{
    st('1/4 Sunucuya bağlanılıyor…');
    try{const h=await get(id+'/h');if(!h){st('Oda bulunamadı');self.emit('error',{type:'peer-unavailable'});return}}
    catch(e){st('Sunucu hatası: '+(e.message||e));self.emit('error',{type:'network'});return}
    st('2/4 Oda bulundu, tahtaya sinyal gönderiliyor…');
    if(c.closed||self.destroyed)return;
    c.lastH=Date.now();
    st('3/4 Tahtanın yanıtı bekleniyor…');c.st1=stream(id+'/dn/'+sid,(segs,data)=>{if(!segs.length&&data==null){if(c.open)c._end(false);return}flat(segs,data,(s,v)=>{if(s[0]!==undefined)c.inbox.add(keyNum(s[0]),v)},1)});   // gelen kutum silindi = oda yeniden açıldı/kapandı: yeniden bağlan
    c.st2=stream(id+'/h',(segs,data)=>{if(!segs.length&&data==null&&c.open){c._end(false);return}c.lastH=Date.now()});   // oda silindi (tahta oyunu kapattı ya da yeniden açıyor): hemen yeniden bağlan
    c._raw({__open:1});
    c.to=setTimeout(()=>{if(!c.open){st('Tahta yanıt vermedi (7 sn)');c._end(false);self.emit('error',{type:'peer-unavailable'})}},7000);
    c.hb=setInterval(()=>{put(id+'/hb/'+sid,Date.now()).catch(()=>{})},5000);put(id+'/hb/'+sid,Date.now()).catch(()=>{});
    c.chk=setInterval(()=>{if(c.open&&Date.now()-c.lastH>16000)c._end(false)},4000);
  })();
  this.conns[sid]=c;
  return c;
};
FBPeer.prototype.destroy=function(){
  if(this.destroyed)return;this.destroyed=true;
  clearInterval(this.hb);clearInterval(this.chk);this.stUp&&this.stUp();this.stHb&&this.stHb();
  if(this.isHost){del(this.room,true).catch(()=>{});Object.keys(this.conns).forEach(k=>{try{this.conns[k]._end(false)}catch(e){}})}
  else Object.keys(this.conns).forEach(k=>{try{this.conns[k].close()}catch(e){}});
};
FBPeer.prototype.reconnect=function(){};
window.Peer=FBPeer;window.FBX={get:get,getq:getq,put:(p,v)=>put(p,v),del:del};
})();

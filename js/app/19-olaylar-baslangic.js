// ===== olaylar =====
function act(a,el,ev){
  const d=el.dataset;
  if(dshAct(a,el))return;
  if(stuView()&&/^(ozopen|oznew|ozedit|ozcopy|ozdel|ozrl|hwasg|hwasave|hwadel|hwapv|hoststart|lopen|lback|lgame|lquiz|pvopen|pvstart|msolo0|msolo|topic|gojoin|qdclose|qdhide|qdview|qdlive|qdasg|qdpv|msback|mssel|msgo)$/.test(a))return;
  switch(a){
    case'serth':serThSet(d.k);break;
    case'inst':instOpen();break;
    case'instX':instClose();break;
    case'instGo':instGo();break;
    case'instTab':INST.tab=d.t;instDraw();break;
    case'hoststart':MODE='host';hostStart();break;
    case'lopen':LIB.open=d.f;DSH.qs='';render();{const ap=$('#app');if(ap)ap.scrollTop=0}break;
    case'lback':{const f=folderOf(LIB.open);LIB.open=f&&f.parent||null;DSH.qs='';render();break}
    case'lgame':gameOpen(d.u,d.n);break;
    case'hwgame':HW.cur=d.id;gameOpen(d.u,d.n);break;
    case'hwlogin':{const c=($('#hc')||{}).value||'',n=(($('#hn')||{}).value||''),p=(($('#hp')||{}).value||'').trim();HW.cls=c;HW.no=hwNo(n);
      if(!c){HW.msg='Önce sınıfını seç.';render();break}
      if(!hwNo(n)){HW.msg='Okul numaranı rakamla yaz (adını değil).';render();break}
      if(!p){HW.msg='4 haneli şifreni yaz.';render();break}
      HW.busy=true;HW.msg='';render();
      hwLogin(c,n,p).then(()=>{HW.busy=false;render();hwLoadStatus()}).catch(e=>{HW.busy=false;HW.msg=String(e&&e.message||e);render()});break}
    case'slglang':{const c=$('#hc'),n=$('#hn'),p=$('#hp'),pv=p?p.value:'';if(c&&c.value)HW.cls=c.value;if(n)HW.no=hwNo(n.value);SLG.lang=d.l==='de'?'de':'tr';try{localStorage.setItem('hq.slg.lang',SLG.lang)}catch(e){}render();const p2=$('#hp');if(p2&&pv){p2.removeAttribute('readonly');p2.value=pv}break}
    case'hwout':hwLogout();render();break;
    case'mwgo':mwStart(false);break;
    case'mwextra':mwStart(true);break;
    case'mwx':mwClose();break;
    case'mwpick':mwPick(+d.i);break;
    case'mwnext':mwNextQ();break;
    case'mwsay':if(MWO&&MWO.cur)mwSay(MWO.cur.say);break;
    case'sercx':{const o=document.getElementById('serc');if(o)o.remove();break}
    case'hwtcls':HWT.cls=d.c;render();if(!HWT.busy){HWT.busy=true;hwtLoadCls(d.c).catch(()=>{}).then(()=>{HWT.busy=false;HWT.at=Date.now();render()})}break;
    case'hwtback':HWT.cls='';render();break;
    case'hwtrf':hwtLoad(true);render();break;
    case'hwtstu':HWT.stu=!HWT.stu;render();break;
    case'hwasg':if(H.quiz&&H.quiz.hw)hwAsgOpen(H.quiz.hw);break;
    case'hwaclose':hwAsgClose();break;
    case'hwapv':{const v=HWA.ov,l=v&&LINKS.find(x=>x.id===v.id);if(l&&l.url){HW.cur='';gameOpen(l.url,l.n+' · önizleme (kaydedilmez)')}break}
    case'hwacls':{const v=HWA.ov;if(!v||v.busy)break;v.sel.has(d.c)?v.sel.delete(d.c):v.sel.add(d.c);v.msg='';hwAsgDraw();break}
    case'hwaall':{const v=HWA.ov;if(!v||v.busy)break;const cs=[...document.querySelectorAll('#hwaOv .hwa-c')].map(x=>x.dataset.c).filter(c=>c[0]===d.c);const all=cs.every(c=>v.sel.has(c));cs.forEach(c=>all?v.sel.delete(c):v.sel.add(c));v.msg='';hwAsgDraw();break}
    case'hwasave':hwAsgSave(false);break;
    case'hwadel':hwAsgSave(true);break;
    case'hwpub':{TPN.msg='Öğrenci girişi ve raporlar güncelleniyor…';render();hwPublish(H.roster).then(n=>{TPN.msg='Öğrenci girişi ve raporlar hazır: '+n+' öğrenci.';render()}).catch(e=>{TPN.msg='Güncellenemedi: '+(e&&e.message||e);render()});break}
    case'hwrep':{const id=($('#hws')||{}).value;if(!id)break;TPN.hwSel=id;TPN.msg='Sonuçlar alınıyor…';render();hwFetch(id).then(r=>{TPN.hwTxt=r.txt;TPN.msg='';render()}).catch(e=>{TPN.msg='Sonuçlar alınamadı: '+(e&&e.message||e);render()});break}
    case'hwxls':{const id=($('#hws')||{}).value;if(!id)break;TPN.hwSel=id;TPN.msg='Excel hazırlanıyor…';render();hwFetch(id).then(r=>{const d=new Date();dlU8(xlsxFromSheets([['Ödev',['Sınıf','No','Ad','Durum','En iyi','Son','Toplam','Deneme','İlk tarih','Son tarih','Son gün'],r.rows,[8,8,22,12,8,8,8,8,17,17,12]]]),'Odev '+id+' '+d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())+'.xlsx');TPN.hwTxt=r.txt;TPN.msg='Excel indirildi.';render()}).catch(e=>{TPN.msg='Excel alınamadı: '+(e&&e.message||e);render()});break}
    case'lquiz':qdOpen(d.q);break;
    case'ozopen':ozOpen(d.id);break;
    case'oznew':ozEdit(null);break;
    case'ozedit':ozEdit(d.id);break;
    case'ozcopy':ozCopy(d.id);break;
    case'ozdel':ozDel(d.id);break;
    case'ozrl':OZ.ix=null;OZ.err='';ozLoadIx();render();break;
    case'mTog':{if(P.scr!=='q'||P.ui.over)break;const s2=P.ui.ms||(P.ui.ms=[]),i=+d.i,k=s2.indexOf(i);if(k>=0)s2.splice(k,1);else s2.push(i);render();break}
    case'mSend':if(P.scr==='q'&&!P.ui.over&&P.ui.ms&&P.ui.ms.length)pSend({is:P.ui.ms.slice()});break;
    case'pL':ozPairL(+d.i);break;
    case'pR':ozPairR(+d.i);break;
    case'pClr':if(P.scr==='q'&&!P.ui.over){P.ui.pm={};P.ui.pl=null;render()}break;
    case'pSend':{if(P.scr!=='q'||P.ui.over||!P.q.L)break;const pm=P.ui.pm||{},n=P.q.L.length,a=Array.from({length:n},(x,i)=>pm[i]);if(a.every(x=>Number.isInteger(x)))pSend({pm:a});break}
    case'qdclose':qdClose();break;
    case'qdhide':if(LIB.qd){LIB.qd.hide=!LIB.qd.hide;render()}break;
    case'qdview':if(d.v==='grid'||d.v==='list'||d.v==='mini'){QD.view=d.v;try{localStorage.setItem('dr6q.qdv',d.v)}catch(e){}render()}break;
    case'qdlive':if(LIB.qd)msOpen(LIB.qd.id);break;
    case'qdasg':if(LIB.qd)hwAsgOpen(LIB.qd.q.hw||('q-'+LIB.qd.id),LIB.qd.q);break;
    case'qdpv':if(LIB.qd)pvOpen(LIB.qd.id);break;
    case'msback':LIB.ms=null;render();break;
    case'mssel':if(LIB.ms&&GMODES.some(x=>x.k===d.k)){LIB.ms.sel=d.k;render()}break;
    case'msgo':msGo();break;
    case'setbg':bgSet(+d.v);break;
    case'rdskip':if(H.rd&&H.rdGo)H.rdGo();break;
    case'pvopen':if(H.quiz)pvOpen(H.quiz.id);break;
    case'pvgo':pvGo(+d.i);break;
    case'pvprev':pvGo(LIB.pv.i-1);break;
    case'pvnext':pvGo(LIB.pv.i+1);break;
    case'pvclose':LIB.pv=null;if(OZ.pvBack){OZ.pvBack=0;render();ozShow();break}render();upd();break;
    case'pvstart':{const id=LIB.pv.id;LIB.pv=null;msOpen(id);break}
    case'msolo0':soloStart(d.g);break;
    case'msolo':if(H.phase==='mg'&&H.mg&&H.mg.ph==='result')mgBack();soloGo();break;
    case'gojoin':MODE='play';P.scr='join';render();break;
    case'topic':{H.solo=null;H.quiz=null;const n=+el.dataset.n;const t=TOPICS.find(x=>x.n===n);TOPIC=t?new Set([n]):null;TOPICN=t?t.em+' '+t.tr:'';MODE='host';hostStart();break}
    case'emo':{const t=Date.now();if(t-(P.eAt||0)<EMO_CD)break;P.eAt=t;sendSafe(P.conn,{t:'emo',e:el.dataset.e});el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');document.querySelectorAll('.emr').forEach(x=>x.classList.add('cd'));setTimeout(()=>document.querySelectorAll('.emr').forEach(x=>x.classList.remove('cd')),EMO_CD);break}
    case'nrnd':{const nm=$('#in-name');if(nm){nm.value=nickRandom();P.name=nm.value}break}
    case'gmode':{{const nm=$('#in-name');if(nm)P.name=nm.value.replace(/\s+/g,' ').trim()}P.gmode=!P.gmode;if(!P.gmode){P.gl=[];P.grp=null;try{localStorage.removeItem('dr6q.grp')}catch(e){}}P.msg='';render();break}
    case'gdel':{P.gl.splice(+d.i,1);if(!P.gl.length){P.scr='join'}render();break}
    case'gadd':{P.msg='';P.roster=null;P.scr='join';render();break}
    case'gstart':{if(!P.gl.length)break;P.adding=false;P.msg='';if(sendSafe(P.conn,{t:'join',uid:P.uid,name:P.name,cls:P.gl[0].cls,grp:P.gl.map(x=>({cls:x.cls,rid:x.rid,no:x.no}))})){P.scr='conn';render()}else{P.lost=true;render()}break}
    case'avopen':{P.avE=P.av.slice();P.avTab=0;P.avBack=P.scr==='end'?'end':'lobby';P.scr='av';render();break}
    case'avtab':{P.avTab=+d.t;render();const b=document.querySelector('.avtb.on');if(b)b.scrollIntoView({inline:'center',block:'nearest'});break}
    case'avset':{const k=+d.k,v=+d.v;if(k>=0&&k<AV_N.length&&v>=0&&v<AV_N[k]&&!avLocked(k,v)){P.avE[k]=v;const sc=document.querySelector('.avtabs'),x=sc?sc.scrollLeft:0;render();const s2=document.querySelector('.avtabs');if(s2)s2.scrollLeft=x}break}
    case'avrnd':{P.avE=avRandom();render();break}
    case'avsave':{
      if(AVH.on){const a=avFix(P.avE,HW.unl);AVH.on=false;HW.av=a;P.av=a.slice();try{localStorage.setItem('dr6q.av',avCode(a))}catch(e){}render();abzAvSave(a).then(()=>toast(uiText('✅ Avatar kaydedildi','✅ Avatar gespeichert'))).catch(()=>toast(uiText('Kaydedilemedi, internetini kontrol et','Speichern fehlgeschlagen. Prüfe deine Verbindung.')));break}
      P.av=avFix(P.avE,P.unl);try{localStorage.setItem('dr6q.av',avCode(P.av))}catch(e){}sendSafe(P.conn,{t:'av',a:avCode(P.av)});pAbzSaveAv();P.scr=P.avBack||'lobby';P.avBack='';render();break}
    case'avback':{if(AVH.on){AVH.on=false;render();break}P.scr=P.avBack||'lobby';P.avBack='';render();break}
    case'savopen':{if(!HW.tok)break;P.avE=avFix(HW.av||P.av,HW.unl);P.avTab=0;AVH.on=true;render();try{window.scrollTo(0,0)}catch(e){}break}
    case'abzcx':{const o=document.getElementById('abzc');if(o)o.remove();break}
    case'pexit':{P.bg=null;P.grp=null;P.gl=[];P.gmode=false;P.adding=false;try{localStorage.removeItem('dr6q.grp')}catch(e){}P.kicked=true;clearTimeout(P.retry);try{P.conn&&P.conn.close()}catch(e){}try{P.peer&&P.peer.destroy()}catch(e){}P.conn=null;P.peer=null;P.roster=null;P.rid=null;P.no='';P.sno='';P.abz=null;P.unl=null;P.msg='';P.scr='join';try{localStorage.removeItem('dr6q.last');localStorage.removeItem('dr6q.rid');localStorage.removeItem('dr6q.no');localStorage.removeItem('dr6q.sno')}catch(e){}MODE='home';render();break}
    case'spn':case'spb':if(P.sp&&sendSafe(P.conn,{t:a,n:P.sp.n})){const b=document.querySelector('.sp-ft');if(b)b.style.opacity=.5}break;
    case'mmgo':mmStart();break;
    case'spmg':spMgSet(d.k);break;
    case'spmggo':spMgGo();break;
    case'spend':if(Date.now()-H.endArm<4000){H.endArm=0;spEnd()}else{H.endArm=Date.now();render();setTimeout(()=>{if(H.phase==='sp')render()},4100)}break;
    case'mmtap':mmTap(+d.i);break;
    case'mmx':P.mm=null;render();break;
    case'chg':CHG.on=true;render();break;
    case'chgx':case'chgall':case'chgone':case'chgtap':case'chgvid':case'chgsay':chgAct(a,d);break;
    case'lsf':STU.lsf=el.dataset.f;render();break;
    case'gsgo':gsResume();break;
    case'gsdel':gsClear();render();break;
    case'gscont':gsContinue();break;
    case'stop':hwAsgClose();LIB.pv=null;hostStop();MODE='home';render();break;
    case'full':try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(e){}break;
    case'set':{const k=d.k,v=+d.v;H.set[k]=v;saveSet();ST.set.sfx=H.set.sfx;if(k==='adv')advArm();sideRender();if((k==='adv'||k==='mg')&&MODE==='host'&&H.phase==='rev')render();break}
    case'gear':case'beh':sideToggle(a);break;
    case'sclose':sideToggle(null);break;
    case'bcls':SIDE.cls=d.c;SIDE.man=1;SIDE.sel=null;sideRender();break;
    case'bsel':{SIDE.sel=SIDE.sel===d.k?null:d.k;sideRender();const e=document.querySelector('#side .bh-s.open');if(e)e.scrollIntoView({block:'nearest'});break}
    case'badd':behAdd(+d.s,+d.i);break;
    case'bdel':behDel(+d.i);break;
    case'bto':behTimeout();break;
    case'advp':advPause();break;
    case'kick':{releaseUid(d.u);const p=H.players.get(d.u);if(p){sendSafe(p.conn,{t:'kick'});setTimeout(()=>{try{p.conn&&p.conn.close()}catch(e){}},200);H.players.delete(d.u);upd()}break}
    case'start':if(H.mode==='solo')spStart();else startGame();break;
    case'tprev':stepPrev();break;
    case'tskip':stepSkip();break;
    case'tsay':if(d.k&&d.li!=null)stSayLine(el,d);else say(d.w,+d.p||0);break;
    case'ptr':{if(P.scr!=='teach'||!P.tch||P.tch.mola)break;const k=d.k==='ok'||d.k==='q'?d.k:null;if(sendSafe(P.conn,{t:'tr',k,n:P.tch.n})){P.tr=k;try{navigator.vibrate&&navigator.vibrate(k==='q'?[30,40,30]:20)}catch(e){}render()}else toast('Bağlantı yok, tekrar dene');break}
    case'trclr':trClear(d.u);break;
    case'lernStyle':
      if(!stuView()||!HW.tok)break;
      lernClassic=!lernClassic;
      try{localStorage.setItem('hq.lern.classic',lernClassic?'1':'0')}catch(e){}
      stuTab('home');break;
    case'stab':stuTab(d.t);break;
    case'duelgo':if(MODE==='host'&&H.phase==='teach'&&H.q&&H.q.t==='duel'){if(onl().length<2){toast('Turnuva için en az 2 oyuncu gerekli');break}mgOpen('teach','dlg')}break;
    case'stnx':case'stpv':case'stgo':case'stall':case'sthear':stAct(a,d);break;
    case'trtog':BTR=!BTR;render();break;
    case'skip':reveal();break;
    case'offmore':if(H.off&&H.phase==='q'){H.T+=15;const b=$('#tbar');if(b)b.classList.remove('lo')}break;
    case'next':if(H.phase==='rev'&&mgDue())mgOpen('rev');else nextQ();break;
    case'mgopen':mgOpen(H.phase);break;
    case'mgsnz':mgSnooze();break;
    case'mgskip':mgBack();break;
    case'mgcont':mgBack(H.mg&&H.mg.due?1:0);break;
    case'mgnow':mgStart();break;
    case'mgback':mgBack();break;
    case'mgstop':{const M=H.mg;if(!M||M.ph!=='play')break;if(Date.now()-M.endArm<4000){M.endArm=0;mgFinish()}else{M.endArm=Date.now();render();setTimeout(()=>{if(H.phase==='mg'&&H.mg&&H.mg.ph==='play')render()},4100)}break}
    case'mgvote':if(P.scr==='mg'&&P.mg&&P.mg.ph==='menu'){P.mg.v=d.g;sendSafe(P.conn,{t:'mgv',g:d.g});render()}break;
    case'mgdir':mgPick(+d.d);break;
    case'erkgo':case'erktopic':case'erkclr':case'erkT':case'erkstart':case'erkok':case'erkno':case'erknext':case'erkskip':case'erkswap':case'erkedit':erkAct(a,d.v);break;
    case'dlgsrc':case'dlggo':dlgAct(a,d.v);break;
    case'erkshow':case'erkbz':erkPAct(a);break;
    case'dlgtok':case'dlgdel':case'dlgsend':case'dlgans':dlgPAct(a,d);break;
    case'hearq':{const q=LIB.pv?LIB.pv.steps[LIB.pv.i]:H.q;if(q)say(q.c&&q.c.hear?q.c.hear:(q.c&&q.c.say)||sayText(ITEMS[q.id]));break}
    case'hear':if(H.q)say(H.q.c?H.q.c.hear:sayText(ITEMS[H.q.id]));break;
    case'endg':if(Date.now()-H.endArm<4000){H.endArm=0;endGame()}else{H.endArm=Date.now();render();setTimeout(()=>{if(H.phase==='q'||H.phase==='rev'||H.phase==='teach'||(H.phase==='mg'&&H.mg&&H.mg.ph==='result'))render()},4100)}break;
    case'again':if(H.off)offStart();else toLobby();break;
    case'offstart':offStart();break;
    case'menu':H.menu={where:d.w,k:null};render();break;
    case'mclose':H.menu=null;render();break;
    case'mtype':H.menu.k=d.k;render();break;
    case'mpre':{const k=H.menu.k,i=+d.i;const p=k==='slider'?SL[i]:(k==='pin'?null:PRE[k][i]);addAct(specFrom(k,p));break}
    case'mcustom':{const k=H.menu.k,q=cleanTxt(($('#mq')||{}).value,80);if(!q){toast('Soruyu yaz');break}
      if(k==='poll'){const o=cleanTxt(($('#mo')||{}).value,200).split(',').map(x=>x.trim()).filter(Boolean).slice(0,4);if(o.length<2){toast('En az 2 seçenek yaz');break}addAct({t:'poll',q,g:'',o})}
      else addAct(specFrom(k,{q,g:'',lo:'az',hi:'çok'}));break}
    case'planx':H.plan.splice(+d.i,1);{const e=$('#plist');if(e)e.innerHTML=planHTML()}break;
    // telefon
    case'pcls':{P.cls=d.c;document.querySelectorAll('.cb2').forEach(b=>b.classList.toggle('on',b.dataset.c===P.cls));break}
    case'pjoin':{
      const nm=$('#in-name'),cd=$('#in-code');
      if(nm)P.name=nm.value.replace(/\s+/g,' ').trim();
      if(cd)P.code=cd.value.replace(/\D/g,'');
      if(!P.code||P.code.length<5){P.msg='5 haneli oyun kodunu yaz.';render();break}
      if(!P.name){P.msg=P.gmode?'Takım adınızı yazın.':'Takma adını yaz.';render();break}
      if(!P.cls){P.msg='Sınıfını seç.';render();break}
      P.msg='';P.kicked=false;P.rid=null;P.no='';P.roster=null;P.adding=P.gmode;if(P.gmode&&!P.gl.length)P.grp=null;P.scr='conn';render();wake();pConnect();break}
    case'rpick':{const x=P.roster&&P.roster.list.find(y=>y.i===+d.i);if(!x)break;P.pickI=x.i;P.msg='';
      if(x.h){P.scr='no';render()}else if(P.gmode){P.vno='';if(sendSafe(P.conn,{t:'vfy',uid:P.uid,cls:P.cls,rid:x.i,no:''})){P.scr='conn';render()}else{P.lost=true;render()}}else{P.rid=x.i;P.no='';if(sendSafe(P.conn,{t:'join',uid:P.uid,name:P.name,cls:P.cls,rid:x.i,no:'',av:avCode(P.av)})){P.scr='conn';render()}else{P.lost=true;render()}}break}
    case'rsend':{const v=(($('#in-no')||{}).value||'').replace(/\D/g,'');if(!v){P.msg='Şifreni yaz.';render();break}P.msg='';
      if(P.gmode){P.vno=v;if(sendSafe(P.conn,{t:'vfy',uid:P.uid,cls:P.cls,rid:P.pickI,no:v})){P.scr='conn';render()}else{P.lost=true;render()}break}
      P.rid=P.pickI;P.no=v;P.sno=((P.roster&&P.roster.list.find(y=>y.i===P.pickI))||{}).no||'';try{localStorage.setItem('dr6q.sno',P.sno)}catch(e){}
      if(sendSafe(P.conn,{t:'join',uid:P.uid,name:P.name,cls:P.cls,rid:P.pickI,no:v,av:avCode(P.av)})){P.scr='conn';render()}else{P.lost=true;render()}break}
    case'rback':case'rback2':P.msg='';P.scr=a==='rback'?'join':'pick';if(a==='rback'){P.rid=null;P.no='';P.roster=null;try{P.conn&&P.conn.close()}catch(e){}}render();break;
    // öğretmen paneli / rapor
    case'tpanel':TPN.on=true;TPN.msg='';TPN.draft={};render();loadRoster().then(()=>{if(TPN.on)render()});break;
    case'tback':TPN.on=false;render();break;
    case'tlogin':{const em=teacherEmail(($('#te')||{}).value),pwv=($('#tpw')||{}).value||'',rem=!!($('#trem')||{}).checked;if(!em||!pwv){TPN.msg='Kullanıcı adını ve şifreyi yaz.';render();break}
      {const f=$('#tpw');if(f)f.value=''}
      TPN.msg='Giriş yapılıyor…';render();
      AUTH.login(em,pwv,rem).then(()=>{TIDLE.last=Date.now()}).then(()=>{TPN.on=false;TPN.msg='';LIB.open='';LIB.qd=null;LIB.ms=null;render();return loadRoster()}).then(()=>{if(TPN.on)render()}).catch(e=>{const m=String(e&&e.message||e);TPN.msg=/INVALID|NOT_FOUND|PASSWORD|CREDENTIAL/.test(m)?'Kullanıcı adı ya da şifre yanlış.':(/TOO_MANY/.test(m)?'Çok fazla deneme yapıldı, biraz bekle.':'Giriş yapılamadı: '+m);render()});break}
    case'tlogout':{AUTH.logout().then(()=>{H.roster={};Object.assign(HWT,{cls:'',stu:false,init:false,res:{},at:0});TPN.on=false;TPN.msg='';LIB.open='';LIB.qd=null;LIB.ms=null;render()});break}
    case'hout':{if(Date.now()-TPN.armOut<4000){TPN.armOut=0;AUTH.logout().then(()=>{H.roster={};Object.assign(HWT,{cls:'',stu:false,init:false,res:{},at:0});TPN.on=false;TPN.msg='';LIB.open='';LIB.qd=null;LIB.ms=null;render()})}else{TPN.armOut=Date.now();render();setTimeout(()=>{if(MODE==='home'&&!TPN.on)render()},4100)}break}
    case'tcls':{const t=$('#tt');if(t)TPN.draft[TPN.cls]=t.value;TPN.cls=d.c;render();break}
    case'tsave':{const t=$('#tt');if(t)TPN.draft[TPN.cls]=t.value;const o={};CLASSES.forEach(c=>{const arr=TPN.draft[c]!=null?parseRoster(TPN.draft[c]):(H.roster[c]||[]);if(arr.length)o[c]=arr});
      TPN.msg='Kaydediliyor…';render();FBX.put(tp()+'/roster',JSON.stringify(o)).then(r=>{if(!r.ok)throw 0;H.roster=o;hwPublish(o).catch(()=>{});TPN.draft={};TPN.msg='Kaydedildi: '+(Object.keys(o).map(c=>c+' '+o[c].length).join(' · ')||'liste boş');render()}).catch(()=>{TPN.msg='Kaydedilemedi. İnterneti ve kuralları kontrol et.';render()});break}
    case'trep':{TPN.msg='Rapor hazırlanıyor…';render();(async()=>{try{const rows=await fetchAllRows(),mrows=await fetchAllMRows(),brows=await fetchAllBRows();if(!rows.length&&!mrows.length&&!brows.length){TPN.msg='Henüz kayıtlı oyun yok.';render();return}dlXlsx(rows,H.roster,mrows,brows);TPN.msg='Rapor indirildi ('+rows.length+' kayıt'+(mrows.length?', '+mrows.length+' mini oyun satırı':'')+(brows.length?', '+brows.length+' davranış notu':'')+').';render()}catch(e){TPN.msg='Rapor alınamadı: '+(e&&e.message||e);render()}})();break}
    case'tclr':{if(Date.now()-TPN.armClr<4000){TPN.armClr=0;Promise.all([FBX.del(tp()+'/logs'),FBX.del(tp()+'/mlogs'),FBX.del(tp()+'/blogs'),FBX.del(tp()+'/gn'),FBX.del(tp()+'/lat')]).then(()=>{logcClear();hwPublish(H.roster).catch(()=>{});TPN.msg='Tüm kayıtlar silindi.';render()}).catch(()=>{TPN.msg='Silinemedi.';render()})}else{TPN.armClr=Date.now();render();setTimeout(()=>{if(TPN.on)render()},4100)}break}
    case'tpw':{if(!(CLASSES.some(c=>(H.roster[c]||[]).length))){TPN.msg='Önce Excel listesini yükle.';render();break}dlU8(pwSheet(rosterNoTest(H.roster),TPN.sur),'Sifre Listesi.xlsx');break}
    case'tdiag':{TPN.diag='Test ediliyor…';render();connDiag().then(r=>{TPN.diag=r;render()});break}
    case'hrep':repDownload();break;
    case'pick':{if(P.scr!=='q'||P.ui.over)break;const i=+d.i,j=P.ui.jq;
      if(j&&j.k==='h'&&j.hide.includes(i))break;
      if(j&&j.k==='d'){   // çift cevap: önce birinci şık işaretlenir, ikinci şıkla birlikte gönderilir
        if(P.ui.first==null){P.ui.first=i;sendSafe(P.conn,{t:'ans',n:P.q.n,i,part:1});render();break}
        if(i===P.ui.first){P.ui.first=null;sendSafe(P.conn,{t:'ans',n:P.q.n,i:null,part:1});render();break}
        pSend({i:P.ui.first,i2:i});break}
      pSend({i});break}
    case'jk':{const u=P.ui,q=P.q;if(P.scr!=='q'||!u||u.over||u.jq||u.jwait||!q.jk||!(q.jk[d.k]>0))break;
      if(sendSafe(P.conn,{t:'jk',n:q.n,k:d.k})){u.jwait=true;render();setTimeout(()=>{if(P.ui===u&&u.jwait){u.jwait=false;if(P.scr==='q')render()}},4000)}else{P.lost=true;render()}break}
    case'tile':if(P.scr==='q'&&!P.ui.over&&!P.ui.ch.includes(+d.i)){P.ui.ch.push(+d.i);render()}break;
    case'un':if(P.scr==='q'&&!P.ui.over){P.ui.ch=P.ui.ch.filter(x=>x!==+d.i);render()}break;
    case'clr':if(P.scr==='q'){P.ui.ch=[];render()}break;
    case'sendo':if(P.scr==='q'&&!P.ui.over)pSend({ch:P.ui.ch});break;
    case'partsel':{P.ui.art=d.v;document.querySelectorAll('.parts .ab').forEach(b=>b.classList.toggle('on',b.dataset.v===P.ui.art));break}
    case'sendt':doSendT();break;
    case'scene':{if(P.scr!=='q'||P.ui.over)break;const r=el.getBoundingClientRect();P.ui.pin={x:Math.min(100,Math.max(0,(ev.clientX-r.left)/r.width*100)),y:Math.min(60,Math.max(0,(ev.clientY-r.top)/r.height*60))};setPinM();break}
    case'sendp':if(P.scr==='q'&&P.ui.pin&&!P.ui.over)pSend({x:P.ui.pin.x,y:P.ui.pin.y});break;
    case'sdelta':{if(P.scr!=='q'||P.ui.over)break;const q=P.q;P.ui.v=Math.min(q.max,Math.max(q.min,P.ui.v+(+d.d)*q.step));const r=$('#srng'),sv=$('#sval');if(r)r.value=P.ui.v;if(sv)sv.textContent=P.ui.v;break}
    case'sendv':if(P.scr==='q'&&!P.ui.over&&P.ui.v!=null)pSend({v:P.ui.v});break;
    case'pickv':if(P.scr==='q'&&!P.ui.over)pSend({v:+d.v});break;
    case'sendopen':{const ta=$('#ta');const t=(ta?ta.value:P.ui.text).replace(/\s+/g,' ').trim();if(P.scr==='q'&&!P.ui.over&&t)pSend({text:t});else toast('Bir şey yaz');break}
    case'wadd':wAdd();break;
    case'wdel':P.ui.words.splice(+d.i,1);render();break;
    case'sendw':{if(P.scr!=='q'||P.ui.over)break;const wi=$('#wi');if(wi&&wi.value.trim()&&P.ui.words.length<3)P.ui.words.push(wi.value.replace(/\s+/g,' ').trim());if(P.ui.words.length)pSend({words:P.ui.words});break}
    case'vtog':{if(P.scr!=='vote'||P.ui.over)break;const id=+d.i,s2=P.ui.sel,k=s2.indexOf(id);if(k>=0)s2.splice(k,1);else if(s2.length<3)s2.push(id);else toast('En çok 3 fikir');render();break}
    case'vsend':if(P.scr==='vote'&&P.ui.sel.length&&!P.ui.over){if(sendSafe(P.conn,{t:'ans',n:P.vote.n,ids:P.ui.sel})){P.ansGame=true;P.scr='got';render()}}break;
  }
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||el.disabled)return;e.preventDefault();act(el.dataset.a,el,e)});
document.addEventListener('contextmenu',e=>{if(!/INPUT|TEXTAREA/.test(e.target.tagName))e.preventDefault()});
addEventListener('resize',()=>{if(document.activeElement&&document.activeElement.id==='dsq')return;if(MODE==='home'||(MODE==='host'&&0))render()});
// ===== Yakınlaştırma: Ctrl + fare tekerleği, Ctrl +/−/0 =====
// Yazılar ekran boyutuna göre ölçeklendiği için tarayıcının kendi yakınlaştırması sitede hiçbir şeyi büyütmüyordu.
// Bu yüzden bu tuşlar sitenin kendi ölçeğini (CSS --uz) değiştirir; ayar bu cihazda saklanır, Ctrl+0 normale döndürür.
const UZ_STEPS=[.5,.67,.75,.8,.9,1,1.1,1.25,1.5,1.75,2,2.5];
const UZ={v:1,acc:0};
function uzSet(v,show){
  v=Math.max(UZ_STEPS[0],Math.min(UZ_STEPS[UZ_STEPS.length-1],+v||1));UZ.v=v;
  const r=document.documentElement.style;if(v===1)r.removeProperty('--uz');else r.setProperty('--uz',v);
  try{v===1?localStorage.removeItem('hq.uz'):localStorage.setItem('hq.uz',String(v))}catch(e){}
  if(show)toast('🔍 %'+Math.round(v*100)+(v===1?'':'  ·  Ctrl+0 → %100'));
}
function uzStep(d){
  let i=0;UZ_STEPS.forEach((x,j)=>{if(Math.abs(x-UZ.v)<Math.abs(UZ_STEPS[i]-UZ.v))i=j});
  uzSet(UZ_STEPS[Math.max(0,Math.min(UZ_STEPS.length-1,i+d))],true);
}
try{const x=+localStorage.getItem('hq.uz');if(UZ_STEPS.indexOf(x)>=0)uzSet(x)}catch(e){}
addEventListener('wheel',e=>{
  if(!e.ctrlKey)return;   // dokunmatik yüzeyde iki parmakla büyütme de ctrl+tekerlek olarak gelir
  e.preventDefault();
  UZ.acc+=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?400:1);
  if(Math.abs(UZ.acc)<50)return;
  const d=UZ.acc<0?1:-1;UZ.acc=0;uzStep(d);
},{passive:false});
addEventListener('keydown',e=>{
  if(!(e.ctrlKey||e.metaKey)||e.altKey)return;
  const k=e.key,c=e.code;
  if(k==='+'||k==='='||c==='NumpadAdd'){e.preventDefault();uzStep(1)}
  else if(k==='-'||k==='_'||c==='NumpadSubtract'){e.preventDefault();uzStep(-1)}
  else if(k==='0'||c==='Numpad0'){e.preventDefault();uzSet(1,true)}
});
// ===== Adres çubuğu ↔ sayfa: herrhercan.com/#5-sinif, #ayarlar … (geri tuşu ve yenileme çalışsın) =====
const slugTR=t=>String(t||'').toLocaleLowerCase('tr').replace(/[çğıöşü]/g,c=>({'ç':'c','ğ':'g','ı':'i','ö':'o','ş':'s','ü':'u'})[c]).replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
function folderSlug(id){const f=folderOf(id);if(!f)return '';const me=slugTR(f.n)||id;return f.parent?folderSlug(f.parent)+'/'+me:me}
function routeOf(){
  if(MODE!=='home'||GATE.pend||(AUTH.secure&&!AUTH.done))return null;
  if(TPN.on)return (AUTH.secure&&!AUTH.teacher)?'giris':'ayarlar';
  if(CHG.on)return 'karakterler';
  if(stuView())return '';
  if(LIB.qd){const f=folderSlug(LIB.qd.q.folder);return (f?f+'/':'')+LIB.qd.id+(LIB.ms?'/canli':'')}
  return LIB.open?folderSlug(LIB.open)+(DSH.qs?'/'+DSH.qs+'/istatistik':''):dshRoute();
}
function applyRoute(h){
  h=decodeURIComponent(String(h||'').replace(/^#\/?/,''));
  LIB.pv=null;CHG.on=h==='karakterler';if(CHG.on){TPN.on=false;LIB.qd=null;LIB.ms=null;LIB.open=null;return}
  if(h==='ayarlar'||h==='giris'){TPN.on=true;TPN.msg='';TPN.draft={};LIB.open=null;if(window.FBX)loadRoster().then(()=>{if(TPN.on)render()});return}
  TPN.on=false;LIB.qd=null;LIB.ms=null;DSH.qs='';
  {const ps=h.split('/'),q=ps.length>=2&&ps[ps.length-1]==='istatistik'?QUIZZES.find(x=>x.id===ps[ps.length-2]):null;
    if(q&&folderOf(q.folder)){LIB.open=q.folder;DSH.qs=q.id;AUTH.ready.then(()=>{if(dshOn())dstLoad(false)});return}}
  {const dm=h.match(/^(?:siniflar(?:\/([5-7][a-e]))?|(istatistikler))$/i);
    if(dm||!h){LIB.open=null;DSH.tab=dm?(dm[2]?'istatistik':'siniflar'):'panom';DSH.cls=dm&&dm[1]?dm[1].toUpperCase():'';if(dm)AUTH.ready.then(()=>{if(dshOn())dstLoad(false)});return}
    DSH.tab='panom';DSH.cls=''}
  {const ps=h.split('/'),live=ps[ps.length-1]==='canli';if(live)ps.pop();
    const v=ps.length?qdMake(ps[ps.length-1]):null;
    if(v){LIB.qd=v;LIB.open=folderOf(v.q.folder)?v.q.folder:null;if(live)LIB.ms={id:v.id,sel:'klasik'};qdStats();return}}
  LIB.open=[...FOLDERS,...SUBFOLDERS].map(f=>f.id).find(id=>folderSlug(id)===h)||null;
}
let ROUTE_CUR=null;
const routeUrl=r=>location.pathname+location.search+(r?'#'+r:'');
function routeSync(){
  const r=routeOf();if(r===null)return;
  if(ROUTE_CUR===null){ROUTE_CUR=r;if(location.hash.replace(/^#\/?/,'')!==r)history.replaceState(null,'',routeUrl(r));return}
  if(r!==ROUTE_CUR){ROUTE_CUR=r;history.pushState(null,'',routeUrl(r))}
}
window.addEventListener('popstate',()=>{
  if(MODE!=='home'){if(ROUTE_CUR!==null)history.pushState(null,'',routeUrl(ROUTE_CUR));return}   // oyun sırasında geri tuşu oyunu bozmasın
  ROUTE_CUR=location.hash.replace(/^#\/?/,'');applyRoute(location.hash);render();
});
if(MODE==='home'&&location.hash)applyRoute(location.hash);
if(MODE==='play'){
  P.scr='join';if(QS.get('k'))P.code=QS.get('k').replace(/\D/g,'').slice(0,5);
  let last='';try{last=localStorage.getItem('dr6q.last')||''}catch(e){}
  // aynı oyunda sayfa yenilenirse kendiliğinden devam et
  if(P.code&&last===P.code&&P.name&&CLASSES.includes(P.cls)){P.scr='conn';setTimeout(()=>{wake();pConnect()},0)}
}
render();

document.addEventListener('change',async e=>{
  const f=e.target;if(!f||f.id!=='xf'||!f.files||!f.files[0])return;
  try{
    TPN.msg='Dosya okunuyor…';render();
    const u8=new Uint8Array(await f.files[0].arrayBuffer());
    const r=importSheets(readXlsx(u8),H.roster);
    if(!r.n){TPN.msg='Öğrenci bulunamadı. Sütun başlıkları: Sınıf, No, Ad, Soyad.';render();return}
    const merged=Object.assign({},H.roster,r.out);
    const res=await FBX.put(tp()+'/roster',JSON.stringify(merged));if(!res.ok)throw new Error('kaydedilemedi');hwPublish(merged).catch(()=>{});
    H.roster=merged;TPN.sur=r.sur;TPN.draft={};
    TPN.msg=r.n+' öğrenci yüklendi'+(r.skip?' ('+r.skip+' satır atlandı)':'')+'. Şifre listesi indiriliyor.';render();
    dlU8(pwSheet(H.roster,r.sur),'Sifre Listesi.xlsx');
  }catch(err){TPN.msg='Yüklenemedi: '+(err&&err.message||err);render()}
  f.value='';
});


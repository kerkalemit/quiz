// ===== Rosetta tarzı dersler · Deutschreise "Erste Schritte" · 1. Ünite (Seite 1–10) =====
// Kural: tahtada Türkçe yok. Resim + Almanca cümle; anlamı öğrenci resimden çıkarır. Sorular yalnızca gösterilen kartlardan gelir.
// Kartlar [resim, Almanca]; resim bir emoji dizisi ya da 'svg:...' (kendi çizimimiz).
const RS=(()=>{
  // gerçek fotoğraflar (Unsplash License · img/ph/CREDITS.txt) — 'svg:ph_<ad>' olarak her yerde resim gibi kullanılır
  ['woman','man','girl','boy','girl_eats','boy_drinks','man_runs','woman_reads','woman_drinks','man_eats','girl_runs','boy_reads','two_girls','two_boys','two_men','two_women','boy_runs','girl_reads','boy_swims','girl_writes','sandwich','egg','apple','bread','coffee','milk','dog','cat','horse','fish','car','newspaper','bicycle','book','pencil','rice'].forEach(n=>{PICS['ph_'+n]=()=>`<image href="img/ph/${n}.jpg" width="100" height="100" preserveAspectRatio="xMidYMid slice"/>`});
  PICS.tisch=()=>`<rect x="8" y="28" width="84" height="13" rx="3" fill="#b45309" ${PK}/><path d="M18 41 V90 M82 41 V90" fill="none" ${PK}/>`;
  const NUMW=['eins','zwei','drei','vier','fünf','sechs'];
  const isSvg=e=>String(e).indexOf('svg:')===0;
  const pr=e=>isSvg(e)?SV(e.slice(4)):EM(e);
  const kind=x=>/[.?!]$/.test(x[1])?'s':'n';
  const isTxt=e=>/[0-9A-Za-z](?!\uFE0F?\u20E3)/.test(String(e));
  const plain=L=>L.filter(x=>!isSvg(x[0])&&!isTxt(x[0]));
  const uniq=L=>{const s=new Set();return L.filter(x=>{const k=x[0]+'|'+kind(x);return !s.has(k)&&s.add(k)})};
  const cat=(...a)=>uniq([].concat(...a));
  const NOTE='Hört zu und sprecht nach. 🔊';
  const RT=(sg,title,L,o)=>teach(sg,title,L.map(x=>[x[0],x[1],'']),Object.assign({note:NOTE},o||{}));
  // ---- soru kurucuları (resim → Almanca) ----
  const wrongS=(L,i,n)=>{const c=L.filter((x,k)=>k!==i&&x[0]!==L[i][0]&&x[1]!==L[i][1]&&kind(x)===kind(L[i])),p=c.filter(x=>isTxt(x[0])===isTxt(L[i][0])&&isSvg(x[0])===isSvg(L[i][0]));return shuffle(p.length>=n?p:c).slice(0,n).map(x=>x[1])};
  const qPic=(sg,L,i,T2,sub)=>{const x=L[i];return mc(sg,Object.assign(pr(x[0]),sub?{t2:sub}:{}),x[1],wrongS(L,i,3),T2||20,{f1:x[1],say:x[1],key:x[0]+' '+x[1]})};
  const qRev=(sg,L,i,T2)=>{const x=L[i];if(isSvg(x[0]))return qPic(sg,L,i,T2);
    const c=L.filter(y=>!isSvg(y[0])&&y[0]!==x[0]&&kind(y)===kind(x)),p=c.filter(y=>isTxt(y[0])===isTxt(x[0]));
    const w=shuffle(p.length>=3?p:c).slice(0,3).map(y=>y[0]);
    return mc(sg,'„'+x[1]+'“',x[0],w,T2||20,{f1:x[0]+'  '+x[1],say:x[1],key:'„'+x[1]+'“ → Bild'})};
  const qTf=(sg,L,i)=>{const x=L[i];const oth=L.filter(y=>y[0]!==x[0]&&kind(y)===kind(x));const j=(Math.random()<.5||!oth.length)?null:oth[rnd(oth.length)];
    const s=j?j[1]:x[1];return tf(sg,Object.assign(pr(x[0]),{t2:'„'+s+'“'}),!j,(j?'✘ → ':'✔ ')+x[1],15,{say:x[1]})};
  const qPin=(sg,L,i,T2)=>{const x=L[i];if(isSvg(x[0])||isTxt(x[0]))return qPic(sg,L,i,T2);
    const w=shuffle(plain(L).filter(y=>y[0]!==x[0]&&kind(y)===kind(x))).slice(0,4).map(y=>y[0]);
    const q=pinE(sg,'„'+x[1]+'“',[x[0]].concat(w),0,'✔ '+x[1],T2||25);q.c.sub='Tippe auf das passende Bild 👆';q.c.say=x[1];return q};
  const qOrd=(sg,L,i,T2)=>{const x=L[i];const parts=x[1].replace(/[.?!]$/,'').split(' ');if(parts.length<3||parts.length>7)return qPic(sg,L,i,T2);
    const q=ordq(sg,parts,T2||35,{f1:x[1],say:x[1]});q.c.pr=Object.assign(pr(x[0]),{t2:'Baue den Satz.'});q.c.sub='Tippe die Wörter der Reihe nach 👆';return q};
  const qWrite=(sg,e,ans)=>sa(sg,pr(e),ans,25,{sub:'Schreib das Wort ✍️'});
  const qCnt=(sg,e,n,noun)=>sld(sg,'Wie viele '+noun+'? '+e.repeat(n),'Schiebe auf die Zahl',1,6,n,0,15,NUMW[n-1]);
  const qHow=(sg,e,n,noun)=>{const w=shuffle([2,3,4,5,6].filter(k=>k!==n)).slice(0,3).map(k=>'Hier sind '+NUMW[k-1]+' '+noun+'.');
    return mc(sg,EM(e.repeat(n),'Wie viele '+noun+' sind hier?'),'Hier sind '+NUMW[n-1]+' '+noun+'.',w,20,{f1:'Hier sind '+NUMW[n-1]+' '+noun+'.',say:'Hier sind '+NUMW[n-1]+' '+noun+'.',key:e+'×'+n+' Wie viele '+noun+'?'})};
  // [resim, Frage, Antwort] → Frage/Antwort-Paare
  const qQA=(sg,L,i,T2)=>{const x=L[i];const w=shuffle(L.filter((y,k)=>k!==i&&y[2]!==x[2]&&y[0]!==x[0])).slice(0,3).map(y=>y[2]);
    return mc(sg,EM(x[0],x[1]),x[2],w,T2||20,{f1:x[2],say:x[2],key:x[0]+' '+x[1]})};
  const qJN=(sg,x)=>mc(sg,EM(x[0],x[1]),x[2],[x[2]==='Ja.'?'Nein.':'Ja.'],15,{f1:x[2],say:x[1]+' '+x[2],key:x[0]+' '+x[1]});
  // Kahoot tarzı etkinlikler (puansız, sınıf geneli): anket, kelime bulutu, beyin fırtınası, açık uçlu, resme dokun
  const qPoll=(sg,q,o,g)=>({t:'poll',sg,q,g:g||'Tippe auf eine Antwort 👆',gs:g||'Tippe auf eine Antwort 👆',o,T:20});
  const qCloud=(sg,q,g)=>({t:'cloud',sg,q,g:g||'',gs:g||'',T:25});
  const qBrain=(sg,q,g)=>({t:'brain',sg,q,g:g||'',gs:g||'',T:40});
  const qOpen=(sg,q,g)=>({t:'open',sg,q,g:g||'',gs:g||'',T:45});
  const qDrop=(sg,q,sc,g)=>Object.assign(mkDrop(q,g||'Tippe auf das Bild 👆',sc),{sg,T:20,gs:g||'Tippe auf das Bild 👆'});
  const idx=(L,n)=>shuffle(L.map((_,i)=>i)).slice(0,n);
  const cyc=(L,n)=>{const a=shuffle(L.map((_,i)=>i)),o=[];for(let k=0;k<n;k++)o.push(a[k%a.length]);return o};
  // n soru: soru türleri sırayla döner
  const mix=(sg,L,n,kinds)=>cyc(L,n).map((i,k)=>kinds[k%kinds.length](sg,L,i));
  const KINDS=[qPic,qRev,qTf,qPin,qOrd];
  const MINI=(L,sg)=>[banner('⚡','Mini-Quiz','6 schnelle Fragen · Punkte sammeln')].concat(mix('⚡ Mini-Quiz',L,6,[qPic,qTf,qRev,qPin,qOrd,qPic]));
  const MAIN=(L,sg,extra)=>[banner('🏆','Hauptquiz','8 Fragen · alles von heute')].concat(mix('🏆 Hauptquiz',L,8,[qPic,qRev,qTf,qPin,qOrd,qPic,qTf,qRev]),extra||[]);
  const END=(L,sg)=>[{t:'miss',sg:'Fehleranalyse'}].concat(mix('🚪 Ausgang',L,2,[qPic,qTf]),
    [{t:'scale',sg:'🚪 Ausgang',q:'Wie gut kann ich das? 🙂',g:'1 · 2 · 3 · 4 · 5',lo:'noch nicht',hi:'sehr gut',T:15}]);
  const MOLA={t:'mola',sg:'Pause'};
  // ============ 1.1 ============
  const H11=[['👩👋👨','Guten Tag.'],['👋🚪','Auf Wiedersehen.']];
  const PEOPLE=[['svg:ph_woman','die Frau'],['svg:ph_man','der Mann'],['svg:ph_girl','das Mädchen'],['svg:ph_boy','der Junge']];
  const ACTA=[['svg:ph_girl_eats','Das Mädchen isst.'],['svg:ph_boy_drinks','Der Junge trinkt.'],['svg:ph_man_runs','Der Mann rennt.'],['svg:ph_woman_reads','Die Frau liest.']];
  const ACTB=[['svg:ph_woman_drinks','Die Frau trinkt.'],['svg:ph_man_eats','Der Mann isst.'],['svg:ph_girl_runs','Das Mädchen rennt.'],['svg:ph_boy_reads','Der Junge liest.']];
  const PLN=[['svg:ph_two_girls','die Mädchen'],['svg:ph_two_boys','die Jungen'],['svg:ph_two_men','die Männer'],['svg:ph_two_women','die Frauen']];
  const PLS=[['👧👧🏃','Die Mädchen rennen.'],['👦👦🍽️','Die Jungen essen.'],['👨👨🥤','Die Männer trinken.'],['👩👩📖','Die Frauen lesen.']];
  const PAT1=[['Das Mädchen isst.','Die Mädchen essen.'],['Der Junge liest.','Die Jungen lesen.'],['Der Mann trinkt.','Die Männer trinken.'],['Die Frau rennt.','Die Frauen rennen.']];
  const ERS=[['svg:ph_boy_runs','Er rennt.'],['svg:ph_girl_reads','Sie liest.'],['👦🍳','Er kocht.'],['👧🍳','Sie kocht.'],['svg:ph_boy_swims','Er schwimmt.'],['svg:ph_girl_writes','Sie schreibt.']];
  const SIEPL=[['👦👧🍽️','Sie essen.'],['👦👧🍳','Sie kochen.'],['👦👧🏊','Sie schwimmen.'],['👦👧✍️','Sie schreiben.']];
  const POOL1=cat(PEOPLE,PLN,ACTA,ACTB,PLS,ERS,SIEPL);
  function l11(){
    const S=[],add=a=>a.forEach(x=>S.push(x));
    const ab=ACTA.concat(ACTB),as=ab.concat(PLS);
    add(blk('b1',0,[
      RT('Block 1','Guten Tag',H11),
      qPic('Block 1',H11,1,15),
      RT('Block 1','Wer?',PEOPLE),
      qPic('Block 1',PEOPLE,0),qPoll('Block 1','Wer bist du? 👦 👧',['der Junge 👦','das Mädchen 👧']),qPin('Block 1',PEOPLE,3),qWrite('Block 1','svg:ph_boy',['Junge'])]));
    add(blk('b2',0,[
      RT('Block 2','🍽️ · 🥤 · 🏃 · 📖',ACTA),
      qPic('Block 2',ACTA,0),qTf('Block 2',ACTA,1),qPin('Block 2',ACTA,3),
      RT('Block 2','🥤 · 🍽️ · 🏃 · 📖',ACTB),
      qPic('Block 2',ab,5),qTf('Block 2',ab,4),qOrd('Block 2',ab,7)]));
    add(blk('b3',0,[
      RT('Block 3','1 → 2',PLN),
      RT('Block 3','Mehr als eins',PLS,{pat:PAT1}),
      qPic('Block 3',as,8),qCloud('Block 3','Schreib ein Verb: 🍽️ 🥤 🏃 📖','isst · trinkt · rennt · liest'),qTf('Block 3',as,11),qOrd('Block 3',as,9)]));
    add(MINI(POOL1.filter(x=>PEOPLE.concat(ACTA,ACTB,PLN,PLS).includes(x))));
    add([MOLA]);
    add(blk('b4',0,[
      RT('Block 4','Er · Sie',ERS),
      qPic('Block 4',ERS,0),qPic('Block 4',ERS,3),qTf('Block 4',ERS,2),
      RT('Block 4','Sie · Sie',SIEPL),
      qPic('Block 4',SIEPL,1),qBrain('Block 4','Schreib Sätze: 👦👧🍳 · 👦👧🏊 · 👦👧✍️','Sie kochen. Sie schwimmen. …'),qPic('Block 4',ERS.concat(SIEPL),4),qPin('Block 4',ERS.concat(SIEPL),8),qTf('Block 4',ERS.concat(SIEPL),9)]));
    add(MAIN(POOL1,'Hauptquiz'));
    add(END(POOL1));
    return S;
  }
  // ============ 1.2 ============
  const FOOD=[['svg:ph_sandwich','das belegte Brot'],['svg:ph_egg','das Ei'],['svg:ph_apple','der Apfel'],['svg:ph_bread','das Brot'],['svg:ph_coffee','der Kaffee'],['svg:ph_milk','die Milch']];
  const ANIM=[['svg:ph_dog','der Hund'],['svg:ph_cat','die Katze'],['svg:ph_horse','das Pferd'],['svg:ph_fish','der Fisch']];
  const THING=[['svg:ph_car','das Auto'],['svg:ph_newspaper','die Zeitung'],['svg:ph_bicycle','das Fahrrad'],['svg:ph_book','das Buch'],['svg:ph_pencil','der Stift']];
  const EINL=[['svg:ph_dog','ein Hund'],['svg:ph_cat','eine Katze'],['svg:ph_horse','ein Pferd'],['svg:ph_car','ein Auto'],['svg:ph_newspaper','eine Zeitung'],['svg:ph_bicycle','ein Fahrrad']];
  const EAT=[['👦🥛','Der Junge trinkt Milch.'],['👩☕','Die Frau trinkt Kaffee.'],['👧🍞','Das Mädchen isst Brot.'],['👨🥚','Der Mann isst ein Ei.'],['👩🍎','Sie isst einen Apfel.'],['👨👩🍚','Der Mann und die Frau essen Reis.']];
  const MOVE=[['👨🚗','Der Mann fährt Auto.'],['👧🚶','Das Mädchen läuft.'],['👩📰','Sie liest Zeitung.']];
  const HAS=[['👦🐱','Er hat eine Katze.'],['👧🐶','Sie hat einen Hund.'],['👦🚗','Er hat ein Auto.'],['👧🐟','Sie hat einen Fisch.'],['👦📚','Er hat Bücher.']];
  const ANIMV=[['🐶🍖','Der Hund frisst.'],['🐴🌿','Das Pferd frisst.'],['🐟🌊','Der Fisch schwimmt.'],['🐱😴','Die Katze schläft.'],['👦😴','Er schläft.']];
  const KIDN=[['🧒🧒','die Kinder'],['🧑🧑','die Erwachsenen']];
  const KIDS=[['🧒🧒🥤','Die Kinder trinken.'],['🧑🧑🍽️','Die Erwachsenen essen.'],['🧒🧒🏊','Die Kinder schwimmen.'],['🧑🧑🏃','Die Erwachsenen rennen.']];
  const NEG=[['👩🚲','Die Frau fährt.'],['👦🚲❌','Der Junge fährt nicht.'],['👨🍳','Der Mann kocht.'],['👨🍳❌','Der Mann kocht nicht.'],['👧🏊','Das Mädchen schwimmt.'],['👧🏊❌','Das Mädchen schwimmt nicht.'],
    ['👨🍚','Der Mann hat Reis.'],['👨🍚❌','Der Mann hat keinen Reis.'],['👦✏️','Der Junge hat einen Stift.'],['👧✏️❌','Das Mädchen hat keinen Stift.']];
  const QA=[['svg:ph_apple','Das ist ein Apfel.'],['svg:ph_newspaper','Das ist eine Zeitung.'],['svg:ph_cat','Das ist eine Katze.'],['svg:ph_bicycle','Das ist ein Fahrrad.'],['svg:ph_egg','Das ist ein Ei.'],['svg:ph_pencil','Das ist ein Stift.'],['svg:ph_fish','Das ist ein Fisch.'],['svg:ph_rice','Das ist Reis.']];
  const JN=[['👦😴','Schläft er?','Ja.'],['🐴🌿','Schwimmt das Pferd?','Nein.'],['🐶🌊','Schwimmt der Hund?','Ja.'],['👩📰','Liest sie Zeitung?','Ja.'],['👩📖','Liest sie Zeitung?','Nein.']];
  const POOL2=cat(FOOD,ANIM,THING,EAT,MOVE,HAS,ANIMV,KIDN,KIDS,NEG,QA);
  function l12(){
    const S=[],add=a=>a.forEach(x=>S.push(x));
    const at=ANIM.concat(THING),em=EAT.concat(MOVE,HAS),wasQ=(i)=>qPic('Block 5',QA,i,20,'Was ist das?');
    add(blk('b1',0,[
      RT('Block 1','☕ · 🥛 · 🍞',FOOD),
      qPic('Block 1',FOOD,0),qPic('Block 1',FOOD,4),qRev('Block 1',FOOD,5),qPin('Block 1',FOOD,1),qWrite('Block 1','svg:ph_apple',['Apfel'])]));
    add(blk('b2',0,[
      RT('Block 2','🐶 · 🐱 · 🐴 · 🐟',ANIM),
      RT('Block 2','🚗 · 📰 · 🚲 · 📖 · ✏️',THING),
      qPic('Block 2',at,0),qPic('Block 2',at,4),qPic('Block 2',at,6),qPin('Block 2',at,2),qWrite('Block 2','svg:ph_fish',['Fisch']),
      RT('Block 2','ein · eine',EINL),
      qPic('Block 2',EINL,1),qPic('Block 2',EINL,0)]));
    add(blk('b3',0,[
      RT('Block 3','Essen und Trinken',EAT),
      qPic('Block 3',EAT,0),qTf('Block 3',EAT,5),qOrd('Block 3',EAT,2),
      RT('Block 3','fährt · läuft · hat',MOVE.concat(HAS)),
      qPic('Block 3',em,6),qTf('Block 3',em,9),qPin('Block 3',em,7),
      RT('Block 3','frisst · schläft',ANIMV),
      qPic('Block 3',ANIMV,3),qTf('Block 3',ANIMV,2)]));
    add(MINI(cat(FOOD,ANIM,THING,EAT,MOVE,HAS,ANIMV)));
    add([MOLA]);
    add(blk('b4',0,[
      RT('Block 4','Kinder · Erwachsene',KIDN.concat(KIDS)),
      qDrop('Block 4','Was isst du? 🍽️','food'),
      RT('Block 4','✔ · ❌',NEG.slice(0,6)),
      RT('Block 4','hat · hat keinen · hat kein',NEG.slice(6)),
      qPic('Block 4',NEG,1),qPic('Block 4',NEG,5),qPic('Block 4',NEG,7),qPic('Block 4',NEG,9),qTf('Block 4',NEG,4),qOrd('Block 4',NEG,7)]));
    add(blk('b5',1,[
      RT('Block 5','Was ist das?',QA.map(x=>x),{pat:[['Was ist das?','Das ist ein Apfel.']]}),
      wasQ(0),wasQ(2),qCloud('Block 5','Schreib ein Tier! 🐶 🐱 🐴 🐟','Hund · Katze · Pferd · Fisch'),
      qJN('Block 5',JN[0]),qJN('Block 5',JN[1]),qPoll('Block 5','Kaffee oder Milch? ☕ 🥛',['☕ der Kaffee','🥛 die Milch'])]));
    add(MAIN(POOL2));
    add(END(POOL2));
    return S;
  }
  // ============ 1.3 ============
  const COL6=[['svg:sq:#ffffff','weiß'],['svg:sq:#111827','schwarz'],['svg:sq:#ef4444','rot'],['svg:sq:#3b82f6','blau'],['svg:sq:#22c55e','grün'],['svg:sq:#facc15','gelb']];
  const COLS=[['🥛','Die Milch ist weiß.'],['🍚','Der Reis ist weiß.'],['🚗⬛','Das Auto ist schwarz.'],['🍎','Der Apfel ist rot.'],['🌹','Die Blume ist rot.'],['🚙','Das Auto ist blau.'],['🍏','Der Apfel ist grün.'],['🌿','Das Gras ist grün.'],['☀️','Die Sonne ist gelb.']];
  const JOBN=[['👩‍⚕️','die Ärztin'],['👨‍🏫','der Lehrer'],['👮','der Polizist'],['🧑‍🎓','der Schüler']];
  const JS=[['👩‍⚕️','Sie ist Ärztin.'],['👨‍🏫','Er ist Lehrer.'],['👮👮','Sie sind Polizisten.'],['🧑‍🎓🧑‍🎓','Sie sind Schüler.']];
  const ICH=[['💬👩‍🏫','Ich bin Lehrerin.'],['💬👨‍⚕️','Ich bin Arzt.'],['💬🧑‍🎓','Ich bin Schüler.'],['💬👦','Ich bin ein Junge.'],['💬👧','Ich bin ein Mädchen.']];
  const WIR=[['💬👨‍⚕️👩‍⚕️','Wir sind Ärzte.'],['💬👮👮','Wir sind Polizisten.'],['💬👧👧','Wir sind Mädchen.'],['💬👦👦','Wir sind Jungen.']];
  const HAB=[['💬🍎','Ich habe einen roten Apfel.'],['💬🍏','Ich habe einen grünen Apfel.'],['💬📕','Ich habe ein rotes Buch.'],['💬📗','Ich habe ein grünes Buch.'],['💬📘','Ich habe ein blaues Buch.'],['💬🍏🍏','Wir haben grüne Äpfel.'],['💬🌹🌹','Wir haben rote Blumen.']];
  const ICHQ=[['💬✍️','Was machen Sie?','Ich schreibe.'],['💬🚗','Was machen Sie?','Ich fahre Auto.'],['💬📖','Was machen Sie?','Ich lese.'],['💬🍚','Was essen Sie?','Ich esse Reis.'],['💬💧','Was trinken Sie?','Ich trinke Wasser.'],['💬🥪','Was haben Sie?','Ich habe ein belegtes Brot.']];
  const WM=[['👨🍳','Was macht der Mann?','Der Mann kocht.'],['👩📖','Was macht die Frau?','Die Frau liest.'],['👦🏃','Was macht der Junge?','Der Junge rennt.'],['👧🚶','Was macht das Mädchen?','Das Mädchen läuft.'],['👩‍⚕️✍️','Was macht der Arzt?','Der Arzt schreibt.'],['👮🚗','Was macht der Polizist?','Der Polizist fährt.']];
  const POOL3=cat(COL6,COLS,JOBN,JS,ICH,WIR,HAB);
  function l13(){
    const S=[],add=a=>a.forEach(x=>S.push(x));
    const cs=COLS,jb=JOBN.concat(JS),iw=ICH.concat(WIR),hb=HAB;
    add(blk('b1',0,[
      RT('Block 1','🟦 🟥 🟩 🟨 ⬛ ⬜',COL6),
      qPic('Block 1',COL6,2),qPic('Block 1',COL6,0),qPic('Block 1',COL6,4),
      pinS('Block 1','„schwarz“','col',60,30,9.5,'✔ schwarz'),qPoll('Block 1','Welche Farbe magst du?',['rot','blau','grün','gelb'])]));
    add(blk('b2',0,[
      RT('Block 2','Die Milch ist weiß.',cs.slice(0,5)),
      RT('Block 2','Das Auto ist blau.',cs.slice(5)),
      qPic('Block 2',cs,0),qCloud('Block 2','Was ist rot? 🔴','Apfel · Blume · …'),qPic('Block 2',cs,6),qTf('Block 2',cs,4),qOrd('Block 2',cs,7),qPin('Block 2',cs,1)]));
    add(blk('b3',0,[
      RT('Block 3','Beruf',JOBN),
      RT('Block 3','Er · sie · sie',JS),
      qPic('Block 3',jb,0),qPic('Block 3',jb,5),qPic('Block 3',jb,7),qTf('Block 3',jb,6),qPin('Block 3',jb,2)]));
    add(MINI(cat(COL6,COLS,JOBN,JS)));
    add([MOLA]);
    add(blk('b4',0,[
      RT('Block 4','Ich bin …',ICH),
      RT('Block 4','Wir sind …',WIR),
      qPic('Block 4',iw,0),qPic('Block 4',iw,3),qPic('Block 4',iw,5),qPic('Block 4',iw,7),qOpen('Block 4','Ich bin … 🙋','Schreib einen Satz: Ich bin …')]));
    add(blk('b5',1,[
      RT('Block 5','Ich habe … · Wir haben …',HAB),
      qPic('Block 5',hb,0),qPic('Block 5',hb,4),qPic('Block 5',hb,5),qOrd('Block 5',hb,3),
      teach('Block 5','Fragen · Antworten',[],{pat:[['Was macht der Mann?','Der Mann kocht.'],['Was machen Sie?','Ich schreibe.'],['Was machen Sie?','Ich fahre Auto.'],['Was essen Sie?','Ich esse Reis.'],['Was trinken Sie?','Ich trinke Wasser.'],['Was haben Sie?','Ich habe ein belegtes Brot.']],note:NOTE}),
      qQA('Block 5',WM,0),qQA('Block 5',WM,4),qQA('Block 5',ICHQ,0),qQA('Block 5',ICHQ,3),qQA('Block 5',ICHQ,5)]));
    add(MAIN(POOL3));
    add(END(POOL3));
    return S;
  }
  // ============ 1.4 ============
  const NUM=[['1️⃣','eins'],['2️⃣','zwei'],['3️⃣','drei'],['4️⃣','vier'],['5️⃣','fünf'],['6️⃣','sechs']];
  const CNTS=[['🚗','ein Auto'],['🐶🐶','zwei Hunde'],['🚲🚲🚲','drei Fahrräder'],['👦👦👦👦','vier Jungen'],['📕📕📕📕📕','fünf Bücher'],['🍎🍎🍎🍎🍎🍎','sechs Äpfel']];
  const HIER=[['🐟','Hier ist ein Fisch.'],['📖','Hier ist ein Buch.'],['👩','Hier ist eine Frau.'],['🥚','Hier ist ein Ei.'],['👶','Hier ist ein Kind.'],['📱','Hier ist ein Handy.'],
    ['🐟🐟🐟🐟🐟','Hier sind fünf Fische.'],['📖📖📖','Hier sind drei Bücher.'],['👩👩👩👩','Hier sind vier Frauen.'],['🥚🥚🥚🥚🥚🥚','Hier sind sechs Eier.'],['👶👶','Hier sind zwei Kinder.']];
  const OBJ=[['📱','das Handy'],['🛏️','das Bett'],['🔑','der Schlüssel'],['🍵','die Tasse'],['🪑','der Stuhl'],['svg:tisch','der Tisch'],['☎️','das Telefon'],['🍽️','der Teller'],['🥣','die Schüssel'],['⚽','der Ball'],['🌳','der Baum']];
  const CLOTH=[['👟','die Schuhe'],['👔','das Hemd'],['👖','die Hose'],['🧥','der Mantel'],['👗','das Kleid'],['svg:rock','der Rock'],['👚','die Bluse'],['svg:tshirt:#22c55e','das T-Shirt'],['🎩','der Hut']];
  const TRAG=[['👧👗','Das Mädchen trägt ein Kleid.'],['👨🎩','Der Mann trägt einen Hut.'],['👩👖','Die Frau trägt eine Hose.'],['👦👟','Der Junge trägt Schuhe.'],['👩👗🛒','Sie kauft ein Kleid.'],['👨🎩🛒','Er kauft einen Hut.'],['👩👟🛒','Sie kauft Schuhe.']];
  const HOWN=[['🍎','Äpfel'],['🍵','Tassen'],['🪑','Stühle'],['⚽','Bälle'],['🚲','Fahrräder'],['🔑','Schlüssel'],['🛏️','Betten'],['🌳','Bäume']];
  const POOL4=cat(NUM,CNTS,HIER,OBJ,CLOTH,TRAG);
  function l14(){
    const S=[],add=a=>a.forEach(x=>S.push(x));
    const hw=(i,n)=>qHow('Block 2',HOWN[i][0],n,HOWN[i][1]),hi=HIER;
    add(blk('b1',0,[
      RT('Block 1','1 · 2 · 3 · 4 · 5 · 6',NUM),
      RT('Block 1','ein · zwei · drei …',CNTS),
      qPic('Block 1',NUM,1),qPic('Block 1',NUM,4),qPic('Block 1',NUM,5),qPic('Block 1',CNTS,3),qPic('Block 1',CNTS,2),
      qCnt('Block 1','🍎',3,'Äpfel'),qPoll('Block 1','Welche Zahl magst du?',['eins','drei','fünf','sechs']),
      ordq('Block 1',['eins','zwei','drei','vier'],25,{sep:', ',f1:'eins, zwei, drei, vier',pr:'Zahlen der Reihe nach'})]));
    add(blk('b2',0,[
      RT('Block 2','Hier ist … · Hier sind …',HIER.slice(0,6)),
      RT('Block 2','Hier sind …',HIER.slice(6)),
      qPic('Block 2',hi,0),qPic('Block 2',hi,6),qPic('Block 2',hi,10),qTf('Block 2',hi,9),
      teach('Block 2','Wie viele?',[],{pat:[['Wie viele Fische sind hier?','Hier sind drei Fische.'],['Wie viele Äpfel sind hier?','Hier ist ein Apfel.']],note:NOTE}),
      hw(0,4),hw(4,3),hw(2,5),hw(3,2)]));
    add(blk('b3',0,[
      RT('Block 3','📱 · 🛏️ · 🔑 · 🍵 · 🪑 · Tisch',OBJ.slice(0,6)),
      RT('Block 3','☎️ · 🍽️ · 🥣 · ⚽ · 🌳',OBJ.slice(6)),
      qPic('Block 3',OBJ,0),qPic('Block 3',OBJ,3),qPic('Block 3',OBJ,5),qBrain('Block 3','Schreib Dinge: 📱 🛏️ 🔑 🍵 🪑','Handy · Bett · Schlüssel …'),qRev('Block 3',OBJ,1),qPin('Block 3',OBJ,10),qWrite('Block 3','🔑',['Schlüssel'])]));
    add(MINI(cat(NUM,CNTS,HIER,OBJ)));
    add([MOLA]);
    add(blk('b4',0,[
      RT('Block 4','👟 · 👔 · 👖 · 🧥 · 👗',CLOTH.slice(0,5)),
      RT('Block 4','Rock · Bluse · T-Shirt · Hut',CLOTH.slice(5)),
      qPic('Block 4',CLOTH,0),qPic('Block 4',CLOTH,5),qPic('Block 4',CLOTH,7),qDrop('Block 4','Was trägst du? 👕','clothes'),qPin('Block 4',CLOTH,3),qWrite('Block 4','👗',['Kleid'])]));
    add(blk('b5',1,[
      RT('Block 5','trägt · kauft',TRAG),
      qPic('Block 5',TRAG,0),qCloud('Block 5','Was trägst du? 👕','Hose · Kleid · Hut …'),qPic('Block 5',TRAG,4),qTf('Block 5',TRAG,3),qOrd('Block 5',TRAG,1)]));
    add(MAIN(POOL4));
    add(END(POOL4));
    return S;
  }
  // ============ 1.5 Meilenstein ============
  const MSQ=[['🐶','Haben Sie einen Hund?','Ja. Ich habe einen Hund.'],['🍵','Haben Sie eine Tasse?','Ja. Ich habe eine Tasse.'],['☕','Was ist das?','Das ist Kaffee.'],['💬🍞','Was haben Sie?','Ich habe Brot.'],['💬🍏🍏','Was haben Sie?','Wir haben grüne Äpfel.'],['💬📖','Was machen Sie?','Ich lese.'],['🐶🍖','Was macht der Hund?','Der Hund frisst.'],['💬🥛','Was trinken Sie?','Ich trinke Milch.']];
  function l15(){
    const S=[],add=a=>a.forEach(x=>S.push(x));
    const P=[POOL1,POOL2,POOL3,POOL4];
    const two=(sg,L)=>mix(sg,L,2,[qPic,qTf]).concat(mix(sg,L,2,[qRev,qPin]),mix(sg,L,1,[qOrd]));
    add([banner('🏁','Meilenstein','Einheit 1 · alles zusammen · 12 Fragen + Dialoge')]);
    add(blk('b1',0,[].concat(two('🏁 Meilenstein · 1',POOL1),two('🏁 Meilenstein · 2',POOL2))));
    add([MOLA]);
    add(blk('b2',0,[].concat(two('🏁 Meilenstein · 3',POOL3),two('🏁 Meilenstein · 4',POOL4))));
    add(blk('b3',0,[banner('💬','Dialog','Frage und Antwort')].concat(cyc(MSQ,6).map((i,k)=>k===5?qOpen('💬 Dialog','Was haben Sie? 🙋','Schreib: Ich habe …'):qQA('💬 Dialog',MSQ,i,20)))));
    add(MAIN(POOL1.concat(POOL2,POOL3,POOL4)));
    add(END(POOL1.concat(POOL2,POOL3,POOL4)));
    return S;
  }
  return {l11,l12,l13,l14,l15,K:{RT,qPic,qRev,qTf,qPin,qOrd,qWrite,qQA,qPoll,qCloud,qBrain,qOpen,qDrop,mix,cyc,cat,MINI,MAIN,END,MOLA}};
})();
// Rosetta tarzı eski 1. Ünite: 5. sınıf klasöründen kaldırıldı (öğretmen isteği); eski kayıtlar/istatistikler için tanımlı duruyor
QUIZZES.push(
  {id:'r1-1-menschen',folder:'',e:'👩',u:1,o:1,ul:'1. Ünite · Ders 1',n:'Frau, Mann, Junge, Mädchen',d:'Rosetta tarzı · resim + Almanca · insanlar, isst/trinkt/rennt/liest, çoğul, er/sie (Seite 1–2)',lesson:1,off:1,topics:null,build:RS.l11},
  {id:'r1-2-essen-tiere',folder:'',e:'🍎',u:1,o:2,ul:'1. Ünite · Ders 2',n:'Essen, Tiere, Dinge',d:'Rosetta tarzı · yiyecek, hayvanlar, ein/eine, nicht/kein, Was ist das? (Seite 3–4)',lesson:1,off:1,hw:'odev-5-u1-d2',topics:null,build:RS.l12},
  {id:'r1-3-farben-berufe',folder:'',e:'🎨',u:1,o:3,ul:'1. Ünite · Ders 3',n:'Farben & Berufe',d:'Rosetta tarzı · renkler, meslekler, ich bin / wir sind, Was machen Sie? (Seite 5–7)',lesson:1,topics:null,build:RS.l13},
  {id:'r1-4-zahlen-kleidung',folder:'',e:'🔢',u:1,o:4,ul:'1. Ünite · Ders 4',n:'Zahlen, Dinge & Kleidung',d:'Rosetta tarzı · 1–6, Hier ist/sind, Wie viele?, eşyalar, giysiler (Seite 7–9)',lesson:1,topics:null,build:RS.l14},
  {id:'r1-5-meilenstein',folder:'',e:'🏁',u:1,o:5,ul:'1. Ünite · Meilenstein',n:'Meilenstein 1',d:'Rosetta tarzı · 1. ünite genel tekrar + diyaloglar (Seite 10)',lesson:1,topics:null,build:RS.l15}
);
// ===== 5. sınıf · Yeni müfredat · Ünite 1 · Hallo! (Emre in Köln) =====
// Plan: "5. sınıf · Ünite 1 · Hallo! — ders planı" dokümanı. Her konu 2 ders; her ders önce öğretme (resimli hikâye → kalıp kartları;
// telefonlarda ✅ Anladım / ✋ Sorum var), sorular ancak öğretme bitince: canlı yarışma → sınıf önünde üretme. Türkçe yalnızca kısa onay (🇹🇷 düğmesi, tahtada). Eşli/grup çalışması yok.
// Resimler: img/ch/*.svg (tools/ch/gen.js üretir; karakterler tools/ch/chars.js).
const N1=(()=>{
  // Yeni çizimler (öğretmenin hazırladığı, img/n1/): hikâye kareleri .jpg, kartlar ve karakterler .png; olmayanlar eski img/ch/*.svg
  const NEW=new Set(['k1a-1','k1a-2','k1a-3','k1a-4','k1b-1','k1b-2','k1b-3','k1b-4','k1b-5','lena','emre','elif','tim','g-hallo','g-ichheisse','g-wieheisstdu','g-freutmich','g-willkommen','g-tschuess','g-werbistdu','g-ichbin','g-meinname','g-unddu','g-ja','g-nein']);
  // Kadro (03b): karakter adı → bekleme pozu, 'mia/selam' → o poz (img/karakter/<id>/<poz>.png)
  const IMG=n=>n.includes('/')?'img/karakter/'+n+'.png':(CHARS[n]?'img/karakter/'+n+'.png':(NEW.has(n)?'img/n1/'+n+(/^k1/.test(n)?'.jpg':'.png'):'img/ch/'+n+'.svg'));
  ['emre','lena','tim','elif','anna','zeynep','murat','meyer','schmidt','g-hallo','g-ichheisse','g-wieheisstdu','g-freutmich','g-willkommen','g-tschuess','g-werbistdu','g-ichbin','g-meinname','g-unddu','g-ja','g-nein']
    .forEach(n=>{PICS['ch_'+n]=()=>`<image href="${IMG(n)}" width="100" height="100"/>`});
  Object.keys(CHARS).filter(id=>CHARS[id].poses).forEach(id=>{
    PICS['ch_'+id]=()=>`<image href="${IMG(id)}" width="100" height="100"/>`;
    // poz tuvalinin üstünde zıplama payı var: kartta karakter kutuyu doldursun diye büyütülüp yukarı kaydırılır
    CHARS[id].poses.forEach(p=>{PICS['ch_'+id+'-'+p]=()=>`<image href="${IMG(id+'/'+p)}" x="-12" y="-25" width="124" height="124"/>`});
  });
  const CH=(n,t2)=>SV('ch_'+n,t2);
  const L=(who,txt,tr,side)=>[who,txt,tr||'',side||'l'];
  // kare: [resim, satırlar] ya da [[[karakter,hareket],…], satırlar] (canlı karakter sahnesi)
  // kare: [cast, satırlar] ya da [cast, satırlar, {bg:'AP05-nacht'}]; hikâyenin arka planı o.bg (Hikâyeler 5 sayfasındaki APxx)
  const story=(sg,title,frames,note,o)=>Object.assign({t:'story',sg,title,frames:frames.map(f=>Array.isArray(f[0])?{cast:f[0],l:f[1],bg:(f[2]&&f[2].bg)||(o&&o.bg)||''}:{img:IMG(f[0]),l:f[1]}),note},o||{});
  const cxOf=st=>stLines(st).map(l=>[l[0],l[1]]);
  const withPi=(q,n)=>Object.assign(q,{pi:IMG(n)});
  // dinleme: tahta cümleyi okur, öğrenci duyduğunu seçer
  const lsq=(sg,hear,opts,T)=>({t:'listen',sg,tg:'🔊 Hör zu!',key:'🔊 „'+hear+'“',c:{pr:{w:'🔊',big:1},sub:'Was hörst du? 👂',f1:hear,say:hear,hear},opts:shuffle(opts.slice()),ans:hear,T:T||20});
  // kim söyledi: şıklar yalnız resim (görünmez boşluklu anahtarlar)
  const ZW=['\u200b','\u200b\u200b','\u200b\u200b\u200b','\u200b\u200b\u200b\u200b'];
  const who=(sg,pr,right,wrong,o)=>{
    const ids=[right].concat(wrong),keys=ids.map((_,i)=>ZW[i]);
    const q=mc(sg,pr,keys[0],keys.slice(1),(o&&o.T)||20,{f1:(o&&o.f1)||STN[right],say:(o&&o.say)||'',key:(o&&o.key)||(typeof pr==='string'?pr:pr.w||pr.t2||'')});
    q.oi=q.opts.map(k=>IMG(ids[keys.indexOf(k)]));return q};
  const ordW=(sg,pic,parts)=>{const full=parts.join(' ');const q=ordq(sg,parts,30,{f1:full,say:full,sub:'Tippe die Wörter der Reihe nach 👆'});q.c.pr=CH(pic,'Baue den Satz.');q.key='Satz: '+full;return q};
  // eşleştir: soldaki söze sağdaki cevap
  const pairQ=(sg,P,T)=>{let idx=P.map((p,i)=>i),g=0;do{idx=shuffle(idx)}while(idx.every((v,i)=>v===i)&&++g<20);
    return{t:'pair',sg,key:'🔗 '+P.map(p=>p[0]).join(' · '),L:P.map(p=>p[0]),R:idx.map(i=>P[i][1]),rk:idx,c:{pr:{w:'Was passt zusammen? 🔗'},sub:'Tippe links, dann rechts 👆',f1:P.map(p=>p[0]+' → '+p[1]).join(' · '),say:''},T:T||40}};
  // diyalog tamamla: ortadaki satır boş
  const dlg=(sg,a,b,c,right,wrong)=>mc(sg,`${a[0]}: „${a[1]}“ · ${b}: „_____“ · ${c[0]}: „${c[1]}“`,right,wrong,25,{f1:`${a[1]} — ${right} — ${c[1]}`,say:`${a[1]} ${right} ${c[1]}`,key:'Dialog: '+a[1]+' … '+c[1]});
  const act=(e,title,sub,note,pat)=>Object.assign(banner(e,title,sub),{note,pat});

  // ---- Hikâye 1 · Ein neues Haus (Timo yeni taşındı; Mia karşılar; sadece ikisi) ----
  const S1=()=>[
    [[['timo','idle'],['mia','wave']],[L('mia','*Hallo*!','Merhaba!','r')]],
    [[['timo','wave'],['mia','point']],[L('timo','Hallo!','','l'),L('mia','*Ich heiße* Mia. *Wie heißt du*?','Benim adım Mia. Senin adın ne?','r')]],
    [[['timo','proud'],['mia','clap']],[L('timo','Ich heiße Timo.','Benim adım Timo.','l'),L('mia','*Freut mich*, Timo! *Willkommen*!','Memnun oldum, Timo! Hoş geldin!','r')]],
  ];
  // ---- Vedalaşma (ayrı adım) ----
  const S1b=()=>[
    [[['timo','wave'],['mia','wave']],[L('mia','*Tschüss*, Timo!','Hoşça kal, Timo!','r'),L('timo','Tschüss, Mia!','','l')]]
  ];
  // ---- Hikâye 2 · Wer bist du? (unutkan mucit Max, Timo'nun adını karıştırır; sonra Clara ve robot Sterni) ----
  const S2=()=>[
    [[['timo','idle'],['max','think']],[L('max','Hallo! *Wer bist du*?','Merhaba! Sen kimsin?','r')]],
    [[['timo','proud'],['max','happy']],[L('timo','*Ich bin* Timo. *Und du*?','Ben Timo. Ya sen?','l'),L('max','Ich bin Max.','Ben Max.','r')]],
    [[['timo','surprise'],['max','shrug']],[L('max','Bist du Tom?','Sen Tom musun?','r'),L('timo','*Nein*! *Mein Name ist* Timo.','Hayır! Benim adım Timo.','l')]],
    [[['timo','laugh'],['max','laugh'],['mia','laugh']],[L('max','Ah, *ja*! Timo!','Ha, evet! Timo!','l'),L('mia','Max! 😄','','r')]],
    [[['max','point'],['clara','wave']],[L('max','Und du? Wer bist du?','Ya sen? Sen kimsin?','l'),L('clara','Ich bin Clara!','Ben Clara!','r')]],
    [[['sterni','wave']],[L('sterni','Und ich bin Sterni! 🤖','Ben de Sterni!','r')]]
  ];
  const NOTE1='Kareleri tek tek açın, ses kendiliğinden çalar. Sonra sınıfa sorun: Mia ne soruyor? Sarı kelimeler ne demek olabilir? Doğru tahminden sonra 🇹🇷 ile kısa onay gösterin.';
  const KORO1='Koro tekrarı: önce yavaş, sonra hızlı, fısıltıyla, bağırarak 🔊 · Her kalıbın jesti var: el sallama 👋, göğse el 🙋, karşıyı gösterme 👉.';

  function k1d1(){
    const S=[],add=a=>a.forEach(x=>S.push(x));
    const st1=story('📖 Geschichte','Ein neues Haus',S1(),NOTE1,{bg:'AP01'}),cx1=cxOf(st1);
    const R='🏆 1. Runde';
    add([
      act('👋','Hallo!','Ich heiße Herr Hercan. 🙋','Sınıfa el sallayın: „Hallo!“ Öğrenciler el sallayıp „Hallo!“ desin. Sonra elinizi göğsünüze koyun: „Ich heiße Herr Hercan.“',[['Hallo! 👋'],['Ich heiße Herr Hercan.']]),
      st1,
      story('📖 Geschichte','Tschüss!',S1b(),'Vedalaşma: el sallayarak „Tschüss!“ deyin, sınıf da el sallayıp tekrar etsin.',{bg:'AP01'}),
      teach('🃏 Wörter','Hallo! Ich heiße …',W([['svg:ch_mia-selam','Hallo!','Merhaba!'],['svg:ch_timo-gurur','Ich heiße …','Benim adım …'],['svg:ch_mia-goster','Wie heißt du?','Senin adın ne?'],['svg:ch_clara-gul','Freut mich!','Memnun oldum!'],['svg:ch_opahans-selam','Willkommen!','Hoş geldin!'],['svg:ch_timo-selam','Tschüss!','Hoşça kal!']]),{trh:1,note:KORO1}),
      banner('🏆','1. Runde','10 Fragen · Hallo! Ich heiße …'),
      lsq(R,'Wie heißt du?',['Wie heißt du?','Ich heiße Mia.','Tschüss!','Hallo!']),
      withPi(mc(R,'Was sagt Mia? 👋','Hallo!',['Tschüss!','Ich heiße Timo.'],20,{say:'Hallo!',key:'Bild 1: Was sagt Mia?'}),'mia/selam'),
      mc(R,'„Wie heißt du?“','Ich heiße Timo.',['Tschüss!','Willkommen!','Freut mich!'],20,{say:'Wie heißt du? Ich heiße Timo.'}),
      who(R,'„Wie heißt du?“ Wer fragt?','mia',['timo'],{say:'Wie heißt du?'}),
      withPi(tf(R,'Mia geht nach Hause. Mia sagt: „Hallo!“',false,'✘ → Mia sagt: „Tschüss!“',15,{say:'Tschüss, Timo!'}),'mia/selam'),
      lsq(R,'Tschüss!',['Tschüss!','Hallo!','Willkommen!','Freut mich!']),
      ordW(R,'timo',['Ich','heiße','Timo.']),
      pairQ(R,[['Hallo! Wie heißt du?','Ich heiße Timo.'],['Ich heiße Mia.','Freut mich, Mia!'],['Tschüss, Mia!','Tschüss, Timo!']]),
      dlg(R,['Mia','Hallo! Wie heißt du?'],'Timo',['Mia','Freut mich, Timo!'],'Ich heiße Timo.',['Tschüss!','Wie heißt du?']),
      mc(R,EM('🤝😊','Timo: „Ich heiße Timo.“ Mia: „_____, Timo!“'),'Freut mich',['Wie heißt du','Ich heiße'],20,{f1:'Freut mich, Timo!',say:'Freut mich, Timo!',key:'Mia: „_____, Timo!“'}),
      act('⚽','Namenskette','Ich heiße … Wie heißt du?','Topu bir öğrenciye atın: „Ich heiße Herr Hercan. Wie heißt du?“ Topu alan cevaplar, aynı soruyu sorup topu sıradakine atar.',[['Ich heiße …'],['Wie heißt du?']]),
      SCALE('Hallo! Ich heiße … Kann ich das? 🙂'),
      act('👋','Tschüss!','','Çıkarken kapıda her öğrenciyle vedalaşın: „Tschüss!“',[['Tschüss! 👋']])
    ]);
    return S;
  }
  function k1d2(){
    const S=[],add=a=>a.forEach(x=>S.push(x));
    const st1=story('🔁 Wiederholung','Ein neues Haus',S1(),'Ses kapalı 🔇: kareleri açın, sınıf balonları hep birlikte seslendirsin. Takılırlarsa 🔊 Hören.',{mute:1,bg:'AP01'});
    const st2=story('📖 Geschichte','Wer bist du?',S2(),'Kareleri tek tek açın. Sonra sorun: Max neden komik? (Timo’nun adını karıştırıyor!) Sarı kelimeler ne demek olabilir? 🇹🇷 ile kısa onay.',{bg:'AP04'}),cx2=cxOf(st2);
    const R='🏆 2. Runde';
    add([
      st1,st2,
      teach('🃏 Wörter','Wer bist du?',W([['svg:ch_max-kafa','Wer bist du?','Sen kimsin?'],['svg:ch_clara-gurur','Ich bin …','Ben …'],['svg:ch_sterni-gurur','Mein Name ist …','Benim adım …'],['svg:ch_max-goster','Und du?','Ya sen?'],['svg:ch_sterni-sevin','ja','evet'],['svg:ch_timo-kafa','nein','hayır']]),{trh:1,note:'Ja derken başınızı aşağı yukarı, nein derken iki yana sallayın; sınıf jestle tekrar etsin. 🔊'}),
      act('🙆','Ja oder nein?','Bist du Ayşe?','Bir öğrenciyi gösterip başka bir isim sorun: „Bist du Ayşe?“ Sınıf hep birlikte „Ja!“ ya da „Nein!“ desin. Sonra öğrenci kendisi söylesin: „Nein! Ich bin …“',[['Ja!'],['Nein!'],['Bist du …?'],['Ich bin …']]),
      banner('🏆','2. Runde','12 Fragen · Ders 1 + Ders 2'),
      ordq(R,['Hallo!','Wer bist du?','Ich bin Timo.','Und du?'],35,{pr:'Ordne den Dialog. 1 → 2 → 3 → 4',sub:'Tippe der Reihe nach 👆',f1:'Hallo! Wer bist du? Ich bin Timo. Und du?'}),
      mc(R,'„Wie heißt du?“ – „Ich _____ Mia.“','heiße',['heißt','bist'],20,{f1:'Ich heiße Mia.',say:'Wie heißt du? Ich heiße Mia.'}),
      mc(R,'„Wer bist du?“ – „Ich _____ Max.“','bin',['bist','heißt'],20,{f1:'Ich bin Max.',say:'Wer bist du? Ich bin Max.'}),
      withPi(mc(R,'Max: „Bist du Tom?“','Nein! Mein Name ist Timo.',['Ja! Ich bin Tom.','Tschüss, Max!'],20,{say:'Nein! Mein Name ist Timo.',key:'Bild 3: Max: „Bist du Tom?“'}),'timo/sasir'),
      tf(R,CH('clara','„Ich bin Max.“'),false,'✘ → Ich bin Clara.',15,{say:'Ich bin Clara.'}),
      lsq(R,'Wer bist du?',['Wer bist du?','Wie heißt du?','Und du?','Ich bin Max.']),
      who(R,'„Bist du Tom?“ Wer fragt? 🤔','max',['timo','clara','sterni'],{say:'Bist du Tom?'}),
      pairQ(R,[['Wie heißt du?','Ich heiße Mia.'],['Wer bist du?','Ich bin Max.'],['Bist du Tom?','Nein! Ich bin Timo.']]),
      dlg(R,['Max','Hallo! Wer bist du?'],'Clara',['Max','Ich bin Max.'],'Ich bin Clara. Und du?',['Bist du Max?','Tschüss, Max!']),
      Object.assign(sa(R,CH('timo','Timo: „Ich _____ Timo.“'),['heiße','bin'],25,{sub:'Schreib das Wort ✍️'}),{c:{pr:CH('timo','Timo: „Ich _____ Timo.“'),sub:'Schreib das Wort ✍️',f1:'Ich heiße Timo. / Ich bin Timo.',say:'Ich heiße Timo.'}}),
      mc(R,'„Mein Name ist Mia.“ = ?','„Ich heiße Mia.“',['„Wie heißt du?“','„Und du?“'],20,{say:'Mein Name ist Mia.'}),
      ordW(R,'clara',['Mein','Name','ist','Clara.']),
      {t:'miss',sg:'🔎 Fehleranalyse'},
      SCALE('Wer bist du? Ich bin … Kann ich das? 🙂'),
      act('👋','Tschüss!','','Çıkarken kapıda her öğrenciyle vedalaşın: „Tschüss!“',[['Tschüss! 👋']])
    ]);
    return S;
  }

  // ===================== Konu 2 · Wie geht's? (bir ders saati) =====================
  // Plan: Konu planı 5 (2. hafta) · Sahne kartları 01-2-H1 / 01-2-H2 (sesler audio/s5) · Ders şablonu (40 dk).
  // Sterni'nin pili = ruh hali ölçeği (img/sahne/pil-*.svg). Bu konudan sonra her ders 🔋 ruh hali anketiyle başlar (MOOD).
  const SH=['pil-super','pil-sehrgut','pil-gut','pil-esgeht','pil-nichtsogut','pil-schlecht','zeit-morgen','zeit-tag','zeit-abend','zeit-nacht'];
  SH.forEach(n=>{PICS['ph_'+n]=()=>`<image href="img/sahne/${n}.svg" width="100" height="100"/>`});
  const P=n=>'img/sahne/'+n+'.svg';
  // resimli şıklar: imgs[0] doğru (en çok 4)
  const pq=(sg,pr,imgs,f1,o)=>{o=o||{};const keys=imgs.map((_,i)=>ZW[i]);
    const q=mc(sg,pr,keys[0],keys.slice(1),o.T||20,{f1,say:o.say||'',key:o.key||(typeof pr==='string'?pr:pr.w||pr.t2||'')});
    q.oi=q.opts.map(k=>imgs[keys.indexOf(k)]);return q};
  // boşluğu yaz (resim + cümle)
  const gap=(sg,pr,ans,full)=>Object.assign(sa(sg,pr,ans,25,{sub:'Schreib das Wort ✍️'}),{c:{pr,sub:'Schreib das Wort ✍️',f1:full,say:full}});
  // ruh hali anketi (puansız): her şıkta Sterni'nin pili; telefonda seçilir, sonuç tahtada
  const MOOD=()=>({t:'poll',sg:'🔋 Wie geht’s?',q:'Wie geht’s? 🔋',g:'Tippe 👆',gs:'Tippe 👆',o:['Super!','Sehr gut!','Gut.','Es geht.','Nicht so gut.','Schlecht.'],oi:['pil-super','pil-sehrgut','pil-gut','pil-esgeht','pil-nichtsogut','pil-schlecht'].map(P),T:25});
  // tek ders saati: Türkçe onay düğmesi ve öğretmen notları gösterilmez (Konu 1 gibi); kartlarda Türkçe yalnız dokununca (tap)
  const one=a=>a.map(s=>{if(STEPT.has(s.t)){delete s.note;s.trh=0;s.ntr=1;s.tap=1}return s});

  // ---- Hikâye 3 · Am Morgen (sabah, Timo'nun sokağı; Max bütün gece icat yapmış) ----
  const S3=()=>[
    [[['timo','idle'],['mia','wave']],[L('mia','Hallo, Timo! *Wie geht\'s*?','Merhaba, Timo! Nasılsın?','r')]],
    [[['timo','proud'],['mia','listen']],[L('timo','*Gut*, *danke*! *Und dir*?','İyiyim, teşekkürler! Ya sen?','l')]],
    [[['timo','laugh'],['mia','happy']],[L('mia','*Super*!','Harika!','r')]],
    [[['timo','idle'],['mia','listen'],['max','yawn']],[L('timo','Max! Wie geht\'s?','Max! Nasılsın?','l'),L('max','*Nicht so* gut … Ich bin *müde* …','Pek iyi değil… Yorgunum…','r')]],
    [[['timo','laugh'],['mia','laugh'],['max','sad']],[L('mia','Max ist immer müde!','Max hep yorgun!','l'),L('max','*Es geht*!','İdare eder!','r')]]
  ];
  // ---- Hikâye 4 · Sternis Batterie (park; Clara'nın Brezel'i, Sterni'nin pili biter) ----
  const S4=()=>[
    [[['timo','sad'],['clara','surprise']],[L('clara','Timo! Wie geht\'s?','Timo! Nasılsın?','r'),L('timo','*Schlecht* …','Kötü…','l')]],
    [[['timo','idle'],['clara','point']],[L('clara','*Bitte*!','Buyur!','r'),L('timo','Ja! Danke, Clara!','Evet! Teşekkürler, Clara!','l')]],
    [[['timo','happy'],['clara','laugh']],[L('timo','Mmm! *Mir* geht es super!','Mmm! Harikayım!','l')]],
    [[['timo','listen'],['clara','surprise'],['sterni','sad'],['p:pil-schlecht']],[L('sterni','Mir geht es nicht so gut … schlecht …','Pek iyi değilim… kötüyüm…','r')]],
    [[['timo','laugh'],['clara','laugh'],['sterni','happy'],['p:pil-super']],[L('sterni','*Sehr* gut! Super!','Çok iyi! Harika!','r')]]
  ];
  function k2(){
    const R1='🏆 1. Runde',R2='🏆 2. Runde';
    return one([
      act('👋','Hallo!','Ich heiße … · Wie heißt du?','Kapıda ve sınıfta: „Hallo!“ Birkaç öğrenciye sorun: „Wie heißt du?“ (Konu 1 tekrarı)',[['Hallo! 👋'],['Ich heiße …'],['Wie heißt du?']]),
      story('📖 Geschichte','Am Morgen',S3(),'Kareleri tek tek açın. Sorun: Max neden yorgun? (Bütün gece icat yapmış.)',{bg:'AP01'}),
      teach('🃏 Wörter','Wie geht’s?',W([['svg:ch_mia-selam','Wie geht\'s?','Nasılsın?'],['svg:ch_timo-gurur','Gut, danke!','İyiyim, teşekkürler!'],['svg:ch_timo-goster','Und dir?','Ya sen?'],['svg:ph_pil-super','Super!','Harika!'],['svg:ph_pil-esgeht','Es geht.','İdare eder.'],['svg:ch_max-muede','müde','yorgun']]),{note:'Jestler: Wie geht’s? başparmak yatay · super iki başparmak · gut bir başparmak · es geht el yatay sallanır · müde esneme.'}),
      banner('🏆','1. Runde','10 Fragen · Wie geht’s?'),
      lsq(R1,'Wie geht\'s?',['Wie geht\'s?','Wie heißt du?','Wer bist du?','Und dir?']),
      mc(R1,'„Wie geht\'s?“','Gut, danke!',['Ich heiße Timo.','Tschüss!','Freut mich!'],20,{say:'Wie geht\'s? Gut, danke!'}),
      withPi(mc(R1,'Was sagt Max? 🥱','Ich bin müde …',['Super!','Ich bin Max.'],20,{say:'Ich bin müde.',key:'Bild 4: Was sagt Max?'}),'max/muede'),
      tf(R1,SV('ph_pil-super','„Es geht.“'),false,'✘ → Super!',15,{say:'Super!'}),
      who(R1,'„Max ist immer müde!“ Wer sagt das? 😄','mia',['timo','max'],{say:'Max ist immer müde!'}),
      lsq(R1,'Und dir?',['Und dir?','Und du?','Gut, danke!','Es geht.']),
      ordW(R1,'timo',['Gut,','danke!','Und','dir?']),
      pairQ(R1,[['Wie geht\'s?','Gut, danke!'],['Wie heißt du?','Ich heiße Timo.'],['Wer bist du?','Ich bin Max.']]),
      dlg(R1,['Mia','Hallo, Timo! Wie geht\'s?'],'Timo',['Mia','Super!'],'Gut, danke! Und dir?',['Ich heiße Timo.','Tschüss, Mia!']),
      mc(R1,EM('🙂👍','Mia: „Wie geht\'s?“ · Timo: „_____, danke!“'),'Gut',['Tschüss','Hallo'],20,{f1:'Gut, danke!',say:'Gut, danke!',key:'Timo: „_____, danke!“'}),
      act('⚽','Wie-geht’s-Kette','Wie geht’s? · Gut, danke! Und dir?','Topu atın: „Wie geht’s?“ Topu alan jestle cevap verir, „Und dir?“ diye sorup topu sıradakine atar. Herkes en az bir kez konuşsun.',[['Wie geht\'s?'],['Gut, danke! Und dir?'],['Super!'],['Es geht.']]),
      story('📖 Geschichte','Sternis Batterie',S4(),'Sterni’nin pili: kırmızı = schlecht, yeşil = super. Sorun: Sterni’ye ne oldu?',{bg:'AP04'}),
      teach('🃏 Wörter','Mir geht es …',W([['svg:ph_pil-super','super','harika'],['svg:ph_pil-sehrgut','sehr gut','çok iyi'],['svg:ph_pil-gut','gut','iyi'],['svg:ph_pil-esgeht','es geht','idare eder'],['svg:ph_pil-nichtsogut','nicht so gut','pek iyi değil'],['svg:ph_pil-schlecht','schlecht','kötü']]),{note:'Pil ölçeği: yukarıdan aşağı koroyla, sonra karışık. Öğretmen bir pil gösterir, sınıf „Mir geht es …“ diye tamamlar.'}),
      teach('🃏 Wörter','Danke! · Bitte!',W([['svg:ch_clara-goster','Bitte!','Buyur! · Rica ederim!'],['svg:ch_timo-sevin','Danke!','Teşekkürler!']]),{note:'danke: el kalbe · bitte: açık avuçla bir şey uzatılır.'}),
      act('🥨','Danke oder bitte?','Bitte! – Danke!','Bir öğrenciye kalem/silgi uzatın: „Bitte!“ Öğrenci alır: „Danke!“ Sonra öğrenci sıradakine uzatır.',[['Bitte!'],['Danke!']]),
      MOOD(),
      banner('🏆','2. Runde','12 Fragen · Konu 1 + Konu 2'),
      ordq(R2,['Timo! Wie geht\'s?','Schlecht …','Bitte!','Danke, Clara!'],35,{pr:'Ordne den Dialog. 1 → 2 → 3 → 4',sub:'Tippe der Reihe nach 👆',f1:'Timo! Wie geht\'s? – Schlecht … – Bitte! – Danke, Clara!'}),
      pq(R2,'„Schlecht …“ Welches Bild? 🔋',[P('pil-schlecht'),P('pil-super'),P('pil-gut'),P('pil-esgeht')],'🔴 schlecht',{say:'Schlecht.'}),
      pq(R2,'„Sehr gut!“ Welches Bild? 🔋',[P('pil-sehrgut'),P('pil-nichtsogut'),P('pil-schlecht'),P('pil-esgeht')],'🟢 sehr gut',{say:'Sehr gut!'}),
      mc(R2,SV('ph_pil-nichtsogut','Sterni: „Mir geht es _____ …“'),'nicht so gut',['super','sehr gut'],20,{f1:'Mir geht es nicht so gut.',say:'Mir geht es nicht so gut.',key:'Sterni: „Mir geht es _____ …“'}),
      who(R2,'„Bitte!“ Wer sagt das? 🥨','clara',['timo','sterni'],{say:'Bitte!'}),
      mc(R2,EM('🥨🤲','Clara: „Bitte!“ · Timo: „_____“'),'Danke, Clara!',['Bitte, Clara!','Tschüss, Clara!'],20,{say:'Danke, Clara!',key:'Clara: „Bitte!“ · Timo: „_____“'}),
      lsq(R2,'Mir geht es super!',['Mir geht es super!','Mir geht es schlecht.','Ich bin müde.','Und dir?']),
      tf(R2,SV('ph_pil-super','Sterni: „Mir geht es schlecht.“'),false,'✘ → Mir geht es super!',15,{say:'Mir geht es super!'}),
      mc(R2,'„Wie geht\'s?“ Was ist richtig? ✅','Mir geht es gut.',['Ich bin gut.','Ich heiße gut.'],20,{say:'Mir geht es gut.'}),
      pairQ(R2,[['Wie heißt du?','Ich heiße Clara.'],['Wie geht\'s?','Es geht.'],['Danke!','Bitte!']]),
      ordW(R2,'sterni',['Mir','geht','es','super!']),
      gap(R2,SV('ph_pil-gut','„Wie geht\'s?“ – „_____, danke!“'),['Gut'],'Gut, danke!'),
      {t:'miss',sg:'🔎 Fehleranalyse'},
      act('👋','Tschüss!','Wie geht’s? · Tschüss!','Çıkarken kapıda: „Wie geht’s?“ – öğrenci jestle cevap verir – „Tschüss!“',[['Wie geht\'s?'],['Tschüss! 👋']])
    ]);
  }

  // ===================== Konu 3 · Guten Tag, Herr Hansen! (bir ders saati) =====================
  // Plan: Konu planı 5 (3. hafta) · Sahne kartları 01-3-H1 / 01-3-H2 · günün saatleri img/sahne/zeit-*.svg · du / Sie.
  // ---- Hikâye 5 · Guten Morgen, Herr Hansen! (sabah evde → okul yolu) ----
  const S5=()=>[
    [[['timo','idle'],['mama','wave']],[L('mama','*Guten Morgen*, Timo!','Günaydın, Timo!','r'),L('timo','Guten Morgen, Mama!','','l')],{bg:'AP07'}],
    [[['timo','idle'],['mia','happy'],['opahans','wave']],[L('mia','Hallo, Opa!','Merhaba, dede!','l'),L('opahans','Guten Morgen, Mia!','','r')]],
    [[['timo','wave'],['mia','shh'],['opahans','idle']],[L('timo','Hallo!','','l'),L('mia','Nein! Guten Morgen, *Herr* Hansen!','Hayır! Günaydın, Hansen Bey!','r')]],
    [[['timo','surprise'],['opahans','laugh']],[L('timo','Oh, *Entschuldigung*! Guten Morgen, Herr Hansen!','Ah, affedersiniz! Günaydın, Hansen Bey!','l'),L('opahans','Guten Morgen! Wie heißt du? Wie geht es dir?','','r')]],
    [[['timo','think'],['opahans','laugh']],[L('timo','*Wie bitte*?','Efendim? Anlamadım.','l'),L('opahans','Wie – heißt – du?','','r'),L('timo','Ich heiße Timo.','','l')]],
    [[['timo','idle'],['opahans','point']],[L('opahans','Und wie geht es dir, Timo?','Peki nasılsın, Timo?','r'),L('timo','Es geht.','','l')]],
    [[['timo','wave'],['mia','wave'],['opahans','wave']],[L('mia','Tschüss, Opa!','','r'),L('timo','*Auf Wiedersehen*, Herr Hansen!','Hoşça kalın, Hansen Bey!','l')]]
  ];
  // ---- Hikâye 6 · In der Bäckerei (fırın → akşam evde → gece pencereler → Max'in atölyesi) ----
  const S6=()=>[
    [[['timo','surprise'],['fraubecker','surprise'],['mia','idle']],[L('timo','Oh! Entschuldigung!','Ah! Affedersiniz!','l')]],
    [[['timo','idle'],['fraubecker','laugh']],[L('fraubecker','*Guten Tag*! Wie heißt du?','İyi günler! Adın ne?','r'),L('timo','Ich heiße Timo. Wie heißen *Sie*?','Benim adım Timo. Sizin adınız ne?','l')]],
    [[['timo','proud'],['fraubecker','point'],['clara','wave']],[L('fraubecker','Mein Name ist Becker. Ich bin *Frau* Becker. Und das ist Clara.','Benim adım Becker. Ben Becker Hanım. Bu da Clara.','r'),L('timo','Freut mich, Frau Becker! Hallo, Clara!','Memnun oldum, Becker Hanım! Merhaba, Clara!','l')]],
    [[['mia','wave'],['fraubecker','happy']],[L('mia','Guten Tag, Frau Becker! Wie geht es *Ihnen*?','İyi günler, Becker Hanım! Nasılsınız?','l'),L('fraubecker','Sehr gut, danke!','','r')]],
    [[['timo','wave'],['mia','wave'],['fraubecker','wave']],[L('timo','Auf Wiedersehen, Frau Becker!','','l'),L('fraubecker','Tschüss, Timo!','','r')]],
    [[['timo','idle'],['papa','wave']],[L('papa','*Guten Abend*, Timo!','İyi akşamlar, Timo!','r'),L('timo','Guten Abend, Papa!','','l')],{bg:'AP07-abend'}],
    [[['timo','wave'],['mia','wave']],[L('mia','*Gute Nacht*, Timo! *Bis morgen*!','İyi geceler, Timo! Yarın görüşürüz!','r'),L('timo','Wie bitte?','','l'),L('mia','BIS MORGEN!','','r'),L('timo','Gute Nacht, Mia!','','l')],{bg:'AP01-nacht'}],
    [[['sterni','think','glow']],[L('sterni','Gute Nacht, Sternland!','İyi geceler, Sternland!','r')],{bg:'AP05-nacht'}]
  ];
  function k3(){
    const R1='🏆 1. Runde',R2='🏆 2. Runde';
    return one([
      MOOD(),
      story('📖 Geschichte','Guten Morgen, Herr Hansen!',S5(),'Sorun: Timo neden „Entschuldigung!“ diyor? Mia dedesine „Hallo, Opa!“ diyor, Timo neden diyemiyor?',{bg:'AP08'}),
      teach('🃏 Wörter','Guten Morgen, Herr Hansen!',W([['svg:ph_zeit-morgen','Guten Morgen!','Günaydın!'],['svg:ch_opahans-gurur','Herr Hansen','Hansen Bey'],['svg:ch_timo-sasir','Entschuldigung!','Affedersiniz! · Özür dilerim!'],['svg:ch_timo-dusun','Wie bitte?','Efendim? · Anlamadım.'],['svg:ch_timo-selam','Auf Wiedersehen!','Hoşça kalın!']]),{note:'Jestler: Guten Morgen kollar yukarı · Entschuldigung el kalkar · Wie bitte el kulağın arkasına · Auf Wiedersehen uzaklaşırken el sallanır.'}),
      teach('🃏 Wörter','du oder Sie?',W([['svg:ch_mia-sevin','du','arkadaş · aile'],['svg:ch_opahans-selam','Sie','yetişkin · Herr … · Frau …']]),{pat:[['Hallo, Opa!','du'],['Guten Morgen, Herr Hansen!','Sie']],note:'du: avuçla arkadaşı gösterir · Sie: iki avuç yukarı, hafif eğilme. Öğretmene de Sie: „Guten Morgen, Herr Hercan!“'}),
      banner('🏆','1. Runde','10 Fragen · Guten Morgen, Herr Hansen!'),
      mc(R1,SV('ph_zeit-morgen','Was sagst du? ☀️'),'Guten Morgen!',['Tschüss!','Wie bitte?','Entschuldigung!'],20,{say:'Guten Morgen!',key:'07:00 · Was sagst du?'}),
      lsq(R1,'Wie bitte?',['Wie bitte?','Wie geht\'s?','Wie heißt du?','Entschuldigung!']),
      withPi(mc(R1,'Timo → Herr Hansen 👴','Guten Morgen, Herr Hansen!',['Hallo, Herr Hansen!','Hallo, Opa!'],20,{say:'Guten Morgen, Herr Hansen!',key:'Timo → Herr Hansen'}),'opahans/selam'),
      who(R1,'„Hallo, Opa!“ Wer sagt das?','mia',['timo','opahans'],{say:'Hallo, Opa!'}),
      withPi(mc(R1,'Timo: „Oh! _____!“ 😳','Entschuldigung',['Wie bitte','Guten Morgen'],20,{f1:'Oh! Entschuldigung!',say:'Oh! Entschuldigung!',key:'Timo: „Oh! _____!“'}),'timo/sasir'),
      tf(R1,EM('👦 → 👴','Timo → Herr Hansen: „Tschüss!“'),false,'✘ → Auf Wiedersehen, Herr Hansen!',15,{say:'Auf Wiedersehen, Herr Hansen!'}),
      dlg(R1,['Opa Hans','Wie heißt du?'],'Timo',['Opa Hans','Wie – heißt – du?'],'Wie bitte?',['Entschuldigung!','Tschüss!']),
      ordW(R1,'timo',['Auf','Wiedersehen,','Herr','Hansen!']),
      pairQ(R1,[['Hallo, Opa!','Guten Morgen, Mia!'],['Wie heißt du?','Ich heiße Timo.'],['Wie geht es dir?','Es geht.']]),
      lsq(R1,'Auf Wiedersehen!',['Auf Wiedersehen!','Guten Morgen!','Tschüss!','Wie bitte?']),
      act('👂','Wie bitte?','Herr Hercan spricht schnell …','Bilerek çok hızlı konuşun: „Wiegehtsdirwieheißtdu?“ Sınıf el kulağın arkasında: „Wie bitte?“ Sonra yavaşça tekrar edin, öğrenci cevaplasın.',[['Wie bitte?'],['Entschuldigung!']]),
      story('📖 Geschichte','In der Bäckerei',S6(),'Sorun: Gün boyunca selam nasıl değişiyor? Son karede Sterni ne diyor, Sternland ne olabilir?',{bg:'AP03'}),
      teach('🃏 Wörter','Guten Morgen! · Guten Tag! · Guten Abend! · Gute Nacht!',W([['svg:ph_zeit-morgen','Guten Morgen!','Günaydın!'],['svg:ph_zeit-tag','Guten Tag!','İyi günler!'],['svg:ph_zeit-abend','Guten Abend!','İyi akşamlar!'],['svg:ph_zeit-nacht','Gute Nacht!','İyi geceler!']]),{note:'Güneş jesti: kollar yukarı açılır · el tepede · kollar aşağı iner · el yanakta (uyku).'}),
      teach('🃏 Wörter','Wie heißen Sie?',W([['svg:ch_fraubecker-gul','Frau Becker','Becker Hanım'],['svg:ch_timo-goster','Wie heißen Sie?','Sizin adınız ne?'],['svg:ch_mia-selam','Wie geht es Ihnen?','Nasılsınız?'],['svg:ch_mia-sevin','Bis morgen!','Yarın görüşürüz!']]),{note:'Sie ile her zaman saygı jesti. Karşılaştırın: Wie heißt du? ↔ Wie heißen Sie? · Wie geht es dir? ↔ Wie geht es Ihnen?'}),
      act('🙋','du oder Sie?','Hallo! oder Guten Tag?','Bir ad söyleyin ya da bir resim gösterin (Mia, Frau Becker, Max, Herr Hercan …). Sınıf hep birlikte doğru selamı bağırsın: arkadaşa „Hallo!“, yetişkine „Guten Tag!“',[['Hallo!','du'],['Guten Tag!','Sie']]),
      banner('🏆','2. Runde','12 Fragen · Konu 1 + 2 + 3'),
      ordq(R2,['Guten Tag! Wie heißt du?','Ich heiße Timo. Wie heißen Sie?','Ich bin Frau Becker.','Freut mich, Frau Becker!'],35,{pr:'Ordne den Dialog. 1 → 2 → 3 → 4',sub:'Tippe der Reihe nach 👆',f1:'Guten Tag! Wie heißt du? – Ich heiße Timo. Wie heißen Sie? – Ich bin Frau Becker. – Freut mich, Frau Becker!'}),
      pq(R2,'„Guten Abend!“ Welches Bild? 🕖',[P('zeit-abend'),P('zeit-morgen'),P('zeit-tag'),P('zeit-nacht')],'19:00 · Guten Abend!',{say:'Guten Abend!'}),
      mc(R2,SV('ph_zeit-nacht','Was sagst du? 🌙'),'Gute Nacht!',['Guten Morgen!','Guten Tag!','Guten Abend!'],20,{say:'Gute Nacht!',key:'22:00 · Was sagst du?'}),
      withPi(mc(R2,'Timo → Frau Becker: „Wie heißen _____?“','Sie',['du','dir'],20,{f1:'Wie heißen Sie?',say:'Wie heißen Sie?',key:'Wie heißen _____?'}),'fraubecker/gul'),
      withPi(mc(R2,'Mia → Frau Becker: „Wie geht es _____?“','Ihnen',['dir','du'],20,{f1:'Wie geht es Ihnen?',say:'Wie geht es Ihnen?',key:'Wie geht es _____?'}),'fraubecker/sevin'),
      who(R2,'Mia: „Guten Tag, _____! Wie geht es Ihnen?“ 🤔','fraubecker',['timo','clara'],{say:'Guten Tag, Frau Becker! Wie geht es Ihnen?'}),
      lsq(R2,'Bis morgen!',['Bis morgen!','Guten Morgen!','Gute Nacht!','Wie bitte?']),
      who(R2,'„Guten Abend, Timo!“ Wer sagt das? 🌇','papa',['mama','opahans'],{say:'Guten Abend, Timo!'}),
      tf(R2,SV('ph_zeit-morgen','„Gute Nacht!“'),false,'✘ → Guten Morgen!',15,{say:'Guten Morgen!'}),
      mc(R2,'„Wie geht\'s?“ – „_____, danke! Und dir?“','Gut',['Guten Tag','Gute Nacht'],20,{f1:'Gut, danke! Und dir?',say:'Gut, danke! Und dir?'}),
      ordW(R2,'mia',['Gute','Nacht,','Timo!','Bis','morgen!']),
      gap(R2,SV('ph_zeit-tag','„Guten _____!“'),['Tag'],'Guten Tag!'),
      {t:'miss',sg:'🔎 Fehleranalyse'},
      act('👋','Tschüss! · Auf Wiedersehen!','du · Sie','Çıkarken kapıda: arkadaşına „Tschüss!“, öğretmene „Auf Wiedersehen, Herr Hercan!“',[['Tschüss!','du'],['Auf Wiedersehen, Herr Hercan!','Sie']])
    ]);
  }

  // ===================== Ünite 2 · Im Klassenzimmer =====================
  // Plan: Konu planı 5 (4.–6. hafta) · Sahne kartları 02-1-H1 … 02-3-H2 (sesler audio/s5) · kelime resimleri img/kelime/NNNN.webp (Kelime bankası No).
  const KP=n=>{const k='ph_k'+n;if(!PICS[k])PICS[k]=()=>`<image href="img/kelime/${n}.webp" width="100" height="100"/>`;return k};   // kart/soru resmi
  const KC=n=>'svg:'+KP(n),KI=n=>'img/kelime/'+n+'.webp';
  ['kiste-der','kiste-die','kiste-das','sortiermaschine','sternland-ruecken'].forEach(n=>{PICS['ph_'+n]=()=>`<image href="img/sahne/${n}.svg" width="100" height="100"/>`});
  // der · die · das? (resim + kelime)
  const art=(sg,n,w,ans)=>({t:'art',sg,key:'der · die · das: '+w,ans,c:{pr:SV(KP(n),w),sub:'der · die · das? 🔵🔴🟢',f1:ans+' '+w,say:ans+' '+w},T:15});
  // resimle cümle kurma
  const ordS=(sg,pk,parts)=>{const full=parts.join(' ');const q=ordq(sg,parts,30,{f1:full,say:full,sub:'Tippe die Wörter der Reihe nach 👆'});q.c.pr=SV(pk,'Baue den Satz.');q.key='Satz: '+full;return q};
  // dinle ve seç: duyulan (hear) ile doğru şık farklı olabilir (ör. harfleri duyar, adı seçer; harfler okunuşuyla yazılır: Ce – El – A …)
  const lsn=(sg,hear,ans,wrong,sub,f1)=>({t:'listen',sg,tg:'🔊 Hör zu!',key:'🔊 „'+hear+'“',c:{pr:{w:'🔊',big:1},sub:sub||'Was hörst du? 👂',f1:f1||ans,say:hear,hear},opts:shuffle([ans].concat(wrong)),ans,T:20});
  const cloud=(sg,q,g)=>({t:'cloud',sg,q,g:g||'',gs:g||'',T:40});
  // harfleri diz
  const ltr=(sg,w,pr)=>{const q=ordq(sg,[...w],30,{pr:pr||'Buchstabiere!',sep:'',f1:w,say:w,sub:'Tippe die Buchstaben der Reihe nach 👆'});q.lt=1;q.key='🔠 '+w;return q};
  const ART={pat:[['der','🫱 🔵'],['die','🫲 🔴'],['das','🙌 🟢']]};

  // ---- Hikâye 7 · Max' Sortiermaschine (Max'in atölyesi, akşam → gece) ----
  const S7=()=>[
    [[['max','proud'],['sterni','surprise']],[L('max','Guten Abend, Sterni! Das ist meine Sortiermaschine!','İyi akşamlar, Sterni! Bu benim ayıklama makinem!','l'),L('sterni','Super! Und … was ist das?','Süper! Peki … bu ne?','r')]],
    [[['max','point'],['p:kiste-der'],['sterni','listen']],[L('max','Das ist *ein* *Stift*. *Der* Stift – hier!','Bu bir kalem. „Der“ kalem buraya!','l')]],
    [[['max','point'],['p:kiste-die'],['sterni','happy'],['p:kiste-das']],[L('max','Das ist *eine* *Tasche*. *Die* Tasche – hier!','Bu bir çanta. „Die“ çanta buraya!','l'),L('sterni','Und das? Das ist ein *Buch*! *Das* Buch – hier!','Ya bu? Bu bir kitap! „Das“ kitap buraya!','r')]],
    [[['timo','wave'],['max','yawn'],['sterni','happy']],[L('timo','Hallo, Max! Hallo, Sterni! Wie geht\'s?','','l'),L('max','Es geht … Ich bin so müde.','','l'),L('sterni','Mir geht es super! Timo, was ist das?','','r')]],
    [[['timo','point'],['p:k0048'],['sterni','think'],['p:kiste-das']],[L('timo','Das ist ein *Heft*.','Bu bir defter.','l'),L('sterni','Ein Heft? Das Heft – hier!','','r')]],
    [[['sterni','surprise'],['p:kiste-das'],['max','surprise'],['timo','laugh']],[L('sterni','Hilfe! Ich bin nicht das Buch! Ich bin Sterni!','İmdat! Ben kitap değilim! Ben Sterni’yim!','l'),L('max','Oh! Entschuldigung, Sterni!','','r')]],
    [[['timo','wave'],['max','yawn'],['sterni','laugh']],[L('timo','Gute Nacht, Max! Tschüss, Sterni!','','l'),L('max','Gute Nacht … bis morgen …','','r')],{bg:'AP05-nacht'}]
  ];
  // ---- Hikâye 8 · Unser Klassenzimmer (5b sınıfı; Sterni'nin tarayıcısı, sonra bozulur) ----
  const S8=()=>[
    [[['mia','wave'],['timo','wave'],['max','yawn'],['sterni','proud','glow']],[L('mia','Guten Morgen! Max, wie geht es dir?','','l'),L('max','Nicht so gut … Ich bin müde.','','r'),L('sterni','Achtung! Der Sterni-Scanner!','Dikkat! Sterni tarayıcısı!','r')]],
    [[['sterni','point'],['p:k0057'],['timo','listen'],['p:k0059']],[L('sterni','Das ist eine *Tafel*. Das ist ein *Fenster*.','Bu bir yazı tahtası. Bu bir pencere.','l'),L('timo','Ja! Super, Sterni!','','r')]],
    [[['sterni','point'],['p:k0058'],['mia','laugh'],['p:k0060']],[L('sterni','Das ist eine *Tür*. Und das ist ein *Bild*.','Bu bir kapı. Bu da bir resim.','l')]],
    [[['sterni','think'],['mia','proud']],[L('sterni','Wer ist das? Ein Herr und eine Frau?','','l'),L('mia','Ja! Das sind Opa Hans und Oma Gisela.','Evet! Bunlar Hans Dede ile Gisela Nine.','r')]],
    [[['sterni','surprise'],['p:k0055'],['max','surprise'],['timo','shrug'],['p:k0056']],[L('sterni','Und das ist *das* *Tisch*!','Bu da „das“ masa!','l'),L('max','Nein, Sterni! *Der* Tisch!','Hayır, Sterni! „Der“ masa!','r'),L('timo','Und das ist *der* *Stuhl*. Nicht das Stuhl!','Bu da „der“ sandalye. „Das“ değil!','r')]],
    [[['sterni','sad'],['p:pil-schlecht'],['mia','laugh'],['timo','laugh'],['max','laugh']],[L('sterni','Oh … Entschuldigung! Mir geht es schlecht …','','l'),L('mia','Sterni, du bist super! Der Tisch, die Tafel, das Fenster – sehr gut!','','r')]],
    [[['sterni','happy'],['p:pil-gut']],[L('sterni','Danke, Mia! Mir geht es gut!','','r')]]
  ];
  function u2k1(){
    const R1='🏆 1. Runde',R2='🏆 2. Runde';
    return one([
      MOOD(),
      story('📖 Geschichte','Max’ Sortiermaschine',S7(),'Makine eşyaları üç kutuya atar: der mavi, die kırmızı, das yeşil. Sorun: Sterni neden yeşil kutuya düşüyor?',{bg:'AP05-abend'}),
      teach('🃏 Wörter','der · die · das',W([['svg:ph_kiste-der','der','🔵 mavi kutu'],['svg:ph_kiste-die','die','🔴 kırmızı kutu'],['svg:ph_kiste-das','das','🟢 yeşil kutu']]),Object.assign({note:'Artikel jesti: der sağ el yukarı · die sol el yukarı · das iki el yukarı. Renk kodu bütün yıl aynı.'},ART)),
      teach('🃏 Wörter','Was ist das?',W([[KC('0049'),'der Stift','kalem'],[KC('0054'),'die Tasche','çanta'],[KC('0047'),'das Buch','kitap'],[KC('0048'),'das Heft','defter']]),{pat:[['Was ist das?'],['Das ist ein Stift.'],['Das ist eine Tasche.']],note:'der / das → ein · die → eine. Eşyayı gösterip sorun: „Was ist das?“ Sınıf koroyla: „Das ist ein …!“'}),
      banner('🏆','1. Runde','10 Fragen · der, die, das'),
      lsq(R1,'Was ist das?',['Was ist das?','Wer ist das?','Wie geht\'s?','Wie heißt du?']),
      mc(R1,SV(KP('0047'),'Was ist das?'),'das Buch',['der Stift','die Tasche','das Heft'],20,{say:'Das ist ein Buch.',key:'Was ist das? (Buch)'}),
      art(R1,'0049','Stift','der'),
      art(R1,'0054','Tasche','die'),
      mc(R1,SV(KP('0054'),'Das ist _____ Tasche.'),'eine',['ein','der'],20,{f1:'Das ist eine Tasche.',say:'Das ist eine Tasche.',key:'Das ist _____ Tasche.'}),
      pq(R1,'„das Heft“ Welches Bild? 📒',[KI('0048'),KI('0047'),KI('0049'),KI('0054')],'das Heft',{say:'das Heft'}),
      who(R1,'„Hilfe! Ich bin nicht das Buch!“ Wer sagt das? 😱','sterni',['max','timo'],{say:'Hilfe! Ich bin nicht das Buch! Ich bin Sterni!'}),
      tf(R1,SV(KP('0049'),'das Stift'),false,'✘ → der Stift',15,{say:'der Stift'}),
      ordS(R1,KP('0047'),['Das','ist','ein','Buch.']),
      lsq(R1,'Das ist ein Heft.',['Das ist ein Heft.','Das ist ein Buch.','Das ist eine Tasche.','Das ist ein Stift.']),
      act('🙋','Was ist das?','Das ist ein … · Das ist eine …','Sınıftaki bir eşyayı gösterin: „Was ist das?“ Sınıf koroyla cevaplar: „Das ist ein Stift!“ Sonra tek tek öğrencilere sorun.',[['Was ist das?'],['Das ist ein …'],['Das ist eine …']]),
      story('📖 Geschichte','Unser Klassenzimmer',S8(),'5. karede durun: Sterni ne diyor? Doğru mu? Sınıf düzeltsin: „Nein! Der Tisch!“',{bg:'AP02'}),
      teach('🃏 Wörter','Unser Klassenzimmer',W([[KC('0057'),'die Tafel','yazı tahtası'],[KC('0058'),'die Tür','kapı'],[KC('0059'),'das Fenster','pencere'],[KC('0060'),'das Bild','resim'],[KC('0055'),'der Tisch','masa'],[KC('0056'),'der Stuhl','sandalye']]),{note:'Her kelimede artikel jesti. Sonra sınıftaki gerçek tahtayı, kapıyı, pencereyi gösterin.'}),
      act('🔵','der, die oder das?','Artikel jesti','Bir kelime söyleyin (Tafel, Fenster, Stuhl …). Sınıf hep birlikte jestle cevap verir: der sağ el, die sol el, das iki el.',ART.pat),
      banner('🏆','2. Runde','12 Fragen · Ünite 1 + Ünite 2'),
      art(R2,'0057','Tafel','die'),
      art(R2,'0059','Fenster','das'),
      art(R2,'0055','Tisch','der'),
      pq(R2,'„die Tür“ Welches Bild? 🚪',[KI('0058'),KI('0059'),KI('0057'),KI('0060')],'die Tür',{say:'die Tür'}),
      mc(R2,SV(KP('0056'),'Das ist _____ Stuhl.'),'ein',['eine','das'],20,{f1:'Das ist ein Stuhl.',say:'Das ist ein Stuhl.',key:'Das ist _____ Stuhl.'}),
      who(R2,'„Nein, Sterni! Der Tisch!“ Wer sagt das?','max',['timo','mia'],{say:'Nein, Sterni! Der Tisch!'}),
      tf(R2,SV(KP('0055'),'„Das ist das Tisch.“'),false,'✘ → Das ist der Tisch.',15,{say:'Das ist der Tisch.'}),
      lsq(R2,'Das ist ein Fenster.',['Das ist ein Fenster.','Das ist eine Tür.','Das ist ein Bild.','Das ist eine Tafel.']),
      mc(R2,'Mia: „Guten Morgen! Max, wie geht es dir?“','Nicht so gut … Ich bin müde.',['Ich bin Max.','Gute Nacht!'],20,{say:'Nicht so gut … Ich bin müde.'}),
      pairQ(R2,[['Was ist das?','Das ist ein Buch.'],['Wer ist das?','Das ist Mia.'],['Wie geht\'s?','Gut, danke!']]),
      ordS(R2,KP('0057'),['Das','ist','eine','Tafel.']),
      gap(R2,SV(KP('0048'),'„Was ist das?“ – „Das ist ein _____.“'),['Heft'],'Das ist ein Heft.'),
      {t:'miss',sg:'🔎 Fehleranalyse'},
      act('👋','Tschüss! · Auf Wiedersehen!','du · Sie','Çıkarken kapıda: arkadaşına „Tschüss!“, öğretmene „Auf Wiedersehen, Herr Hercan!“',[['Tschüss!','du'],['Auf Wiedersehen, Herr Hercan!','Sie']])
    ]);
  }

  // ---- Hikâye 9 · Sterni ist Lehrer! (5b sınıfı; Sterni bir gün öğretmen olur) ----
  const S9=()=>[
    [[['sterni','proud'],['timo','surprise'],['mia','laugh'],['max','idle'],['clara','laugh']],[L('sterni','Guten Morgen! Heute bin ich der *Lehrer*!','Günaydın! Bugün öğretmen benim!','l'),L('mia','Guten Morgen, Herr Sterni! Wie geht es Ihnen?','Günaydın, Sterni Bey! Nasılsınız?','r'),L('sterni','Sehr gut, danke!','','l')]],
    [[['sterni','point'],['p:k0078'],['timo','idle']],[L('sterni','Timo, *öffne* die Tür, bitte!','Timo, kapıyı aç lütfen!','l'),L('timo','Ja, Herr Lehrer!','','r')]],
    [[['sterni','surprise'],['p:k0079'],['timo','shrug']],[L('sterni','Nein, nein! *Schließ* die Tür! Öffne das Fenster!','Hayır, hayır! Kapıyı kapat! Pencereyi aç!','l'),L('timo','Öffne … schließ … Wie bitte?!','','r')]],
    [[['sterni','point'],['mia','idle'],['p:k0075'],['max','yawn'],['p:k0074']],[L('sterni','Mia, *schreib* bitte! Max, *lies* das Buch!','Mia, yaz lütfen! Max, kitabı oku!','l'),L('max','Ich lese … ich lese …','Okuyorum … okuyorum …','r')]],
    [[['max','sad'],['sterni','surprise'],['p:k0073'],['clara','laugh']],[L('sterni','Max! *Hör zu*!','Max! Dinle!','r'),L('max','Entschuldigung … ich bin so müde.','','l')]],
    [[['sterni','point'],['clara','point'],['p:k0060']],[L('sterni','Clara, *zeig* das Bild!','Clara, resmi göster!','l'),L('clara','Bitte! *Sieh* mal, Sterni: das Bild!','Buyur! Bak Sterni: resim!','r')]],
    [[['sterni','happy'],['timo','wave'],['mia','wave'],['max','idle'],['clara','wave']],[L('sterni','Super, Klasse! Auf Wiedersehen!','Süper, sınıf! Hoşça kalın!','l'),L('mia','Tschüss, Herr Lehrer!','','r'),L('max','Bis morgen …','','r')]]
  ];
  // ---- Hikâye 10 · Bin ich ein Schüler? (okul bahçesi) ----
  const S10=()=>[
    [[['sterni','think'],['timo','wave'],['mia','wave']],[L('sterni','Guten Tag, Timo! Guten Tag, Mia! Timo, bist du ein *Schüler*?','İyi günler! Timo, sen öğrenci misin?','l'),L('timo','Ja, ich bin Schüler. Und Mia ist *Schülerin*.','Evet, ben öğrenciyim. Mia da (kız) öğrenci.','r')]],
    [[['sterni','think'],['mia','laugh']],[L('sterni','Und ich? Bin ich ein Lehrer? Oder eine *Lehrerin*?','Ya ben? Öğretmen miyim? Yoksa kadın öğretmen mi?','l'),L('mia','Nein, Sterni! Du bist nicht Lehrer.','','r')]],
    [[['sterni','sad']],[L('sterni','Ich bin nicht Schüler. Ich bin nicht Lehrer. Wer bin ich?','','r')]],
    [[['mia','point'],['p:k0043'],['timo','point'],['p:k0044'],['sterni','listen']],[L('mia','Sieh mal, Sterni! Das ist die *Schule*.','Bak Sterni! Burası okul.','l'),L('timo','Und das ist die *Klasse* 5b.','Bu da 5b sınıfı.','l')]],
    [[['mia','happy'],['timo','happy'],['sterni','surprise']],[L('mia','Du bist in der Klasse 5b. Du bist ein Schüler!','','l'),L('sterni','Ich bin ein Schüler? Super! Danke, Mia! Danke, Timo!','','r')]],
    [[['sterni','proud'],['p:k0054'],['timo','laugh']],[L('sterni','Das ist meine Tasche. Das ist mein Heft. Und das ist mein Stift!','','l'),L('timo','Sehr gut, Sterni! Bis morgen in der Schule!','','r')]]
  ];
  function u2k2(){
    const R1='🏆 1. Runde',R2='🏆 2. Runde';
    return one([
      MOOD(),
      story('📖 Geschichte','Sterni ist Lehrer!',S9(),'Komutlarda durun, sınıf hareketi yapsın: kapıyı aç, kapat, yaz, oku, dinle, göster.',{bg:'AP02'}),
      teach('🃏 Wörter','Hör zu! · Lies! · Schreib! · Sieh mal!',W([[KC('0073'),'Hör zu!','dinle!'],[KC('0074'),'Lies!','oku!'],[KC('0075'),'Schreib!','yaz!'],[KC('0076'),'Sieh mal!','bak!']]),{note:'Jestler: Hör zu el kulağa · Lies iki el kitap gibi · Schreib havaya yazı · Sieh mal iki parmak gözlerden ileri.'}),
      teach('🃏 Wörter','Zeig! · Öffne! · Schließ!',W([[KC('0077'),'Zeig!','göster!'],[KC('0078'),'Öffne!','aç!'],[KC('0079'),'Schließ!','kapat!']]),{pat:[['Öffne die Tür, bitte!'],['Schließ das Fenster!'],['Zeig das Bild!']],note:'Öffne iki el kapı gibi açılır · Schließ kapanır · Zeig işaret parmağı.'}),
      banner('🏆','1. Runde','10 Fragen · Hör zu! Lies!'),
      lsq(R1,'Öffne die Tür!',['Öffne die Tür!','Schließ die Tür!','Öffne das Fenster!','Zeig das Bild!']),
      pq(R1,'„Lies!“ Welches Bild? 📖',[KI('0074'),KI('0075'),KI('0073'),KI('0077')],'Lies!',{say:'Lies!'}),
      pq(R1,'„Hör zu!“ Welches Bild? 👂',[KI('0073'),KI('0076'),KI('0079'),KI('0074')],'Hör zu!',{say:'Hör zu!'}),
      mc(R1,SV(KP('0079'),'Sterni: „_____ die Tür!“'),'Schließ',['Öffne','Lies'],20,{f1:'Schließ die Tür!',say:'Schließ die Tür!',key:'Sterni: „_____ die Tür!“'}),
      who(R1,'„Max! Hör zu!“ Wer sagt das?','sterni',['mia','clara'],{say:'Max! Hör zu!'}),
      withPi(tf(R1,'Max: „Ich bin so müde.“ 🥱',true,'✔ Max ist müde.',15,{say:'Entschuldigung … ich bin so müde.'}),'max/muede'),
      ordW(R1,'sterni',['Timo,','öffne','die','Tür,','bitte!']),
      pairQ(R1,[['Lies!','📖'],['Schreib!','✍️'],['Hör zu!','👂']]),
      dlg(R1,['Sterni','Timo, öffne die Tür, bitte!'],'Timo',['Sterni','Nein, nein! Schließ die Tür!'],'Ja, Herr Lehrer!',['Wie heißt du?','Gute Nacht!']),
      lsq(R1,'Zeig das Bild!',['Zeig das Bild!','Lies das Buch!','Öffne das Buch!','Schließ das Fenster!']),
      act('🤖','Sterni sagt …','Hör zu! · Lies! · Schreib! · Zeig!','Komut verin. Önünde „Sterni sagt“ varsa sınıf hareketi yapar, yoksa kıpırdamaz. Yanılan ayağa kalkar, sonraki turda oturur.',[['Hör zu!'],['Lies!'],['Schreib!'],['Zeig!'],['Öffne!'],['Schließ!']]),
      story('📖 Geschichte','Bin ich ein Schüler?',S10(),'Sorun: Sterni öğrenci mi, öğretmen mi? -in eki: der Schüler mavi, die Schülerin kırmızı.',{bg:'AP08'}),
      teach('🃏 Wörter','Schüler oder Lehrer?',W([['svg:ch_timo-gurur','der Schüler','öğrenci (erkek)'],['svg:ch_mia-gurur','die Schülerin','öğrenci (kız)'],[KC('0046'),'der Lehrer','öğretmen (erkek)'],[KC('0046-in'),'die Lehrerin','öğretmen (kadın)'],[KC('0043'),'die Schule','okul'],[KC('0044'),'die Klasse','sınıf']]),{pat:[['Ich bin Schüler.'],['Ich bin Schülerin.']],note:'-in = kız / kadın, hep die (kırmızı). Lehrer → Lehrerin, Schüler → Schülerin.'}),
      act('🎓','Bist du Lehrer?','Nein, ich bin Schüler.','Öğrencilere sorun: „Bist du Lehrer?“ – „Nein, ich bin Schüler / Schülerin.“ Sonra öğrenci size sorsun: „Sind Sie Lehrer?“ – „Ja!“',[['Bist du Lehrer?'],['Nein, ich bin Schüler.'],['Nein, ich bin Schülerin.']]),
      banner('🏆','2. Runde','12 Fragen · Ünite 1 + Ünite 2'),
      pq(R2,'„die Lehrerin“ Welches Bild? 👩‍🏫',[KI('0046-in'),KI('0046'),KI('0045'),KI('0044')],'die Lehrerin',{say:'die Lehrerin'}),
      withPi(mc(R2,'Mia ist _____.','Schülerin',['Schüler','Lehrerin'],20,{f1:'Mia ist Schülerin.',say:'Mia ist Schülerin.',key:'Mia ist _____.'}),'mia/gurur'),
      withPi(mc(R2,'Timo: „Ich bin _____.“','Schüler',['Schülerin','Lehrer'],20,{f1:'Ich bin Schüler.',say:'Ich bin Schüler.',key:'Timo: „Ich bin _____.“'}),'timo/gurur'),
      pairQ(R2,[['Bist du Lehrer?','Nein, ich bin Schüler.'],['Wer ist das?','Das ist Frau Becker.'],['Was ist das?','Das ist die Schule.']]),
      who(R2,'„Bin ich ein Lehrer? Oder eine Lehrerin?“ Wer fragt?','sterni',['timo','mia'],{say:'Und ich? Bin ich ein Lehrer? Oder eine Lehrerin?'}),
      tf(R2,SV(KP('0043'),'„Das ist die Klasse.“'),false,'✘ → Das ist die Schule.',15,{say:'Das ist die Schule.'}),
      lsq(R2,'Du bist ein Schüler!',['Du bist ein Schüler!','Du bist ein Lehrer!','Ich bin ein Schüler!','Du bist nicht Lehrer.']),
      art(R2,'0047','Buch','das'),
      mc(R2,'Mia → Sterni: „Guten Morgen, Herr Sterni! Wie geht es _____?“','Ihnen',['dir','du'],20,{f1:'Wie geht es Ihnen?',say:'Guten Morgen, Herr Sterni! Wie geht es Ihnen?',key:'Herr Sterni! Wie geht es _____?'}),
      mc(R2,SV(KP('0078'),'Sterni: „_____ die Tür, bitte!“'),'Öffne',['Lies','Hör zu'],20,{f1:'Öffne die Tür, bitte!',say:'Öffne die Tür, bitte!',key:'Sterni: „_____ die Tür, bitte!“'}),
      ordW(R2,'sterni',['Ich','bin','ein','Schüler!']),
      gap(R2,SV(KP('0045'),'„Bist du Lehrer?“ – „Nein, ich bin _____.“'),['Schüler','Schülerin'],'Nein, ich bin Schüler.'),
      {t:'miss',sg:'🔎 Fehleranalyse'},
      act('👋','Auf Wiedersehen!','Tschüss! · Auf Wiedersehen!','Sterni gibi: „Super, Klasse! Auf Wiedersehen!“ Sınıf cevap verir: „Auf Wiedersehen, Herr Hercan!“',[['Super, Klasse! Auf Wiedersehen!'],['Auf Wiedersehen, Herr Hercan!']])
    ]);
  }

  // ---- Hikâye 11 · Max' Farbmaschine (Max'in atölyesi; boya makinesi her şeyi boyar) ----
  const S11=()=>[
    [[['max','proud'],['clara','surprise'],['timo','surprise']],[L('max','Hallo! Das ist meine Farbmaschine!','Merhaba! Bu benim boya makinem!','l'),L('clara','Eine Farbmaschine? Zeig mal, Max!','Boya makinesi mi? Göster bakalım, Max!','r')]],
    [[['max','point'],['p:k0062'],['timo','happy'],['p:k0063']],[L('max','Sieh mal: Die Tasche ist *rot*.','Bak: çanta kırmızı.','l'),L('timo','Und der Stift ist *blau*!','Kalem de mavi!','r')]],
    [[['clara','laugh'],['p:k0064'],['timo','think'],['max','point'],['p:k0068']],[L('clara','Das Heft ist *gelb*. Das Buch ist *grün*. Super!','Defter sarı. Kitap yeşil. Süper!','l'),L('timo','Welche *Farbe* hat der Stuhl?','Sandalye ne renk?','l'),L('max','Der Stuhl ist *braun*. Und der Tisch ist *schwarz*.','Sandalye kahverengi. Masa da siyah.','r')]],
    [[['max','surprise'],['clara','surprise'],['timo','surprise']],[L('max','Oh nein! Die Maschine …!','','l'),L('clara','Meine Brezel! Sie ist nicht braun … sie ist blau!','Simidim! Kahverengi değil … mavi!','r')]],
    [[['timo','laugh','rot'],['max','sad','gruen'],['clara','laugh']],[L('timo','Max, du bist grün!','','l'),L('max','Und du bist rot, Timo! Oh … Entschuldigung!','','r')]],
    [[['clara','laugh'],['max','happy','gruen'],['timo','laugh','rot']],[L('clara','Es geht, Max. Die Brezel ist blau, aber sehr gut!','Sorun değil, Max. Simit mavi ama çok güzel!','l'),L('max','Danke, Clara! Tschüss!','','r')]]
  ];
  // ---- Hikâye 12 · Buchstabiere bitte! (5b sınıfı; Sternland'ın 2. ipucu) ----
  const S12=()=>[
    [[['sterni','proud'],['timo','idle'],['mia','idle'],['max','idle'],['clara','idle']],[L('sterni','Hallo! Ich schreibe die Namen an die Tafel. Wie heißt du?','Merhaba! İsimleri tahtaya yazıyorum. Adın ne?','l')]],
    [[['sterni','think'],['timo','idle']],[L('timo','Ich heiße Timo.','','r'),L('sterni','Wie bitte? *Buchstabiere* bitte!','Efendim? Harf harf söyle lütfen!','l'),L('timo','Hör zu: T – I – M – O.','Dinle: T – I – M – O.','r')]],
    [[['sterni','happy'],['mia','laugh']],[L('sterni','T, I, M, O. Super! Und wie heißt du?','','l'),L('mia','Mein Name ist Mia: M – I – A.','','r')]],
    [[['clara','think'],['max','point'],['p:k0067']],[L('clara','Welche Farbe hat die Tafel?','','l'),L('max','Die Tafel ist schwarz. Die Kreide ist *weiß* … und gelb!','Tahta siyah. Tebeşir beyaz … ve sarı!','r'),L('clara','Und Sterni ist *grau*!','Sterni de gri!','l')]],
    [[['sterni','happy'],['timo','clap'],['mia','clap'],['max','clap'],['clara','clap']],[L('sterni','Das *Alphabet*! Wir *singen*: A, B, C …','Alfabe! Şarkı söylüyoruz: A, B, C …','l')]],
    [[['clara','surprise'],['sterni','think'],['p:sternland-ruecken'],['timo','surprise'],['mia','surprise'],['max','surprise']],[L('clara','Sterni, da sind *Buchstaben* – grau und weiß! Was ist das?','Sterni, burada harfler var – gri ve beyaz! Bu ne?','l'),L('sterni','S – T – E – R – N – L – A – N – D!','','l'),L('mia','Sternland? Was ist Sternland?','','r')]]
  ];
  // Almanca harf adları (kart: harf · adı · okunuşu zor olanlar için Türkçe ipucu)
  const ABC=[['A','A'],['B','Be'],['C','Ce','tse'],['D','De'],['E','E','e'],['F','Ef'],['G','Ge','ge'],['H','Ha','ha'],['I','I','i'],['J','Jot','yot'],['K','Ka'],['L','El'],['M','Em'],
    ['N','En'],['O','O'],['P','Pe'],['Q','Ku','ku'],['R','Er'],['S','Es'],['T','Te'],['U','U'],['V','Fau','fau'],['W','We','ve'],['X','Ix','iks'],['Y','Ypsilon','üpsilon'],['Z','Zett','tset'],['Ä','Ä'],['Ö','Ö'],['Ü','Ü'],['ß','Eszett','es-tset']];
  function u2k3(){
    const R1='🏆 1. Runde',R2='🏆 2. Runde';
    return one([
      MOOD(),
      story('📖 Geschichte','Max’ Farbmaschine',S11(),'Sorun: Clara’nın simidi ne renk oldu? Max ve Timo ne renk?',{bg:'AP05'}),
      teach('🃏 Wörter','Welche Farbe?',W([[KC('0062'),'rot','kırmızı'],[KC('0063'),'blau','mavi'],[KC('0064'),'gelb','sarı'],[KC('0065'),'grün','yeşil'],[KC('0068'),'braun','kahverengi'],[KC('0066'),'schwarz','siyah']]),{pat:[['Welche Farbe hat der Stift?'],['Der Stift ist blau.']],note:'Sınıfta o renkte bir şey gösterin: „Die Tasche ist rot.“ Soru: „Welche Farbe hat …?“'}),
      banner('🏆','1. Runde','10 Fragen · Welche Farbe?'),
      pq(R1,'„rot“ Welche Farbe? 🎨',[KI('0062'),KI('0063'),KI('0064'),KI('0065')],'rot',{say:'rot'}),
      mc(R1,SV(KP('0063'),'Welche Farbe ist das?'),'blau',['grün','gelb','rot'],20,{say:'blau',key:'Welche Farbe? (blau)'}),
      lsq(R1,'Die Tasche ist rot.',['Die Tasche ist rot.','Die Tasche ist blau.','Der Stift ist rot.','Das Heft ist gelb.']),
      mc(R1,SV(KP('0065'),'Das Buch ist _____.'),'grün',['gelb','braun'],20,{f1:'Das Buch ist grün.',say:'Das Buch ist grün.',key:'Das Buch ist _____.'}),
      who(R1,'„Meine Brezel! … Sie ist blau!“ Wer sagt das? 🥨','clara',['max','timo'],{say:'Meine Brezel! Sie ist nicht braun … sie ist blau!'}),
      tf(R1,SV(KP('0066'),'schwarz'),true,'✔ schwarz',15,{say:'schwarz'}),
      ordS(R1,KP('0049'),['Welche','Farbe','hat','der','Stift?']),
      mc(R1,'„Welche Farbe hat der Stuhl?“','Der Stuhl ist braun.',['Das ist ein Stuhl.','Ich bin braun.'],20,{say:'Der Stuhl ist braun.'}),
      pairQ(R1,[['rot','🍅'],['gelb','🍌'],['grün','🐸']]),
      mc(R1,'Timo: „Max, du bist grün!“ · Max: „Und du bist _____, Timo!“','rot',['grün','grau'],20,{f1:'Und du bist rot, Timo!',say:'Und du bist rot, Timo! Oh … Entschuldigung!',key:'Und du bist _____, Timo!'}),
      act('🎨','Zeig rot!','Renk avı','„Zeig rot!“ deyin: öğrenciler sınıfta kırmızı bir şey gösterir. Bir öğrenciye sorun: „Welche Farbe hat die Tasche?“ – „Die Tasche ist rot.“',[['Zeig rot!'],['Zeig blau!'],['Zeig gelb!'],['Zeig grün!']]),
      story('📖 Geschichte','Buchstabiere bitte!',S12(),'Son karede durun: Sterni’nin sırtında ne yazıyor? Sternland ne olabilir? Tahminler birazdan telefonlarda.',{bg:'AP02'}),
      teach('🃏 Wörter','Das Alphabet',W([[KC('0038'),'das Alphabet','alfabe'],[KC('0039'),'der Buchstabe','harf'],[KC('0040'),'buchstabieren','harf harf söylemek'],[KC('0080'),'singen','şarkı söylemek'],[KC('0067'),'weiß','beyaz'],[KC('0069'),'grau','gri']]),{pat:[['Wie heißt du?'],['Buchstabiere bitte!']],note:'Kendi adınızı harf harf söyleyin, sınıf tekrar etsin.'}),
      teach('🔤 ABC','Das Alphabet · A, Be, Ce …',ABC.map(x=>[x[0],x[1],x[2]||'']),{abc:1,pat:[['A – B – C … Z','🔊 das ganze Alphabet']],note:'Harflere sırayla dokunun, sınıf tekrar etsin. Sonra ABC tekerlemesi. Dikkat: J = Jot, V = Fau, W = We, Z = Zett.'}),
      act('🔤','Buchstabiere bitte!','Wie heißt du? · Buchstabiere bitte!','Bir öğrenciye sorun: „Wie heißt du?“ Sonra: „Buchstabiere bitte!“ Öğrenci adını harf harf söyler, siz tahtaya yazarsınız.',[['Wie heißt du?'],['Buchstabiere bitte!']]),
      cloud('🌟 Sternland','Was ist Sternland? 🌟','Schreib ein Wort 💭'),
      banner('🏆','2. Runde','12 Fragen · Ünite 1 + Ünite 2'),
      lsn(R2,'Ce – El – A – Er – A.','Clara',['Carla','Klara','Mia'],'Welcher Name? 👂','C – L – A – R – A → Clara'),
      pq(R2,'„weiß“ Welche Farbe? 🎨',[KI('0067'),KI('0069'),KI('0066'),KI('0064')],'weiß',{say:'weiß'}),
      mc(R2,SV(KP('0069'),'Sterni ist _____.'),'grau',['weiß','blau'],20,{f1:'Sterni ist grau.',say:'Und Sterni ist grau!',key:'Sterni ist _____.'}),
      who(R2,'„Buchstabiere bitte!“ Wer sagt das?','sterni',['timo','mia'],{say:'Wie bitte? Buchstabiere bitte!'}),
      mc(R2,EM('⬛','Max: „Die Tafel ist _____.“'),'schwarz',['weiß','rot'],20,{f1:'Die Tafel ist schwarz.',say:'Die Tafel ist schwarz.',key:'Die Tafel ist _____.'}),
      ltr(R2,'STERNI','Buchstabiere: Sterni 🤖'),
      lsq(R2,'Welche Farbe hat die Tasche?',['Welche Farbe hat die Tasche?','Was ist das?','Wie heißt du?','Wer ist das?']),
      art(R2,'0056','Stuhl','der'),
      pq(R2,'„Schreib!“ Welches Bild? ✍️',[KI('0075'),KI('0074'),KI('0073'),KI('0080')],'Schreib!',{say:'Schreib!'}),
      lsn(R2,'Em – A – Ix.','Max',['Mia','Mai','Maxi'],'Welcher Name? 👂','M – A – X → Max'),
      ordS(R2,KP('0054'),['Die','Tasche','ist','rot.']),
      gap(R2,SV(KP('0063'),'Der Stift ist _____.'),['blau'],'Der Stift ist blau.'),
      {t:'miss',sg:'🔎 Fehleranalyse'},
      act('👋','Tschüss! · Auf Wiedersehen!','du · Sie','Çıkarken kapıda: arkadaşına „Tschüss!“, öğretmene „Auf Wiedersehen, Herr Hercan!“',[['Tschüss!','du'],['Auf Wiedersehen, Herr Hercan!','Sie']])
    ]);
  }
  return {k1d1,k1d2,k2,k3,u2k1,u2k2,u2k3};
})();
// Konu 1 tek ders saatinde: Ders 1 + Ders 2 art arda (çocuklar derse bir kez girer, ~40 dk).
// Birleşirken: Ders 1'in kapanışı (Kann ich das? + Tschüss) ve Ders 2'nin başındaki aynı hikâyenin tekrarı çıkarılır.
function n1k1Both(n){
  const a=N1.k1d1(n).filter(s=>s.t!=='scale'&&!(s.t==='banner'&&s.title==='Tschüss!'));
  const b=N1.k1d2(n).filter(s=>!(s.t==='story'&&s.mute)&&s.t!=='scale');
  // Türkçe onay düğmesi ve alttaki Türkçe öğretmen notları bu derste gösterilmez
  return a.concat(b).map(s=>{if(STEPT.has(s.t)){delete s.note;s.trh=0;s.ntr=1;s.tap=1}return s});
}
QUIZZES.push(
  {id:'n1-k1',folder:'5',e:'👋',u:0.5,o:1,ul:'Ünite 1 (yeni) · Konu 1 · Ders 1 + 2',n:'Hallo! Ich heiße … · Wer bist du?',d:'Yeni müfredat · bir ders saati (~40 dk) · Timo, Mia, Max, Clara ve Sterni ile · hikâyeler „Ein neues Haus“ ve „Wer bist du?“ · Hallo, Ich heiße, Wie heißt du?, Freut mich, Tschüss, Ich bin, Mein Name ist, Und du?, ja / nein · 22 soru',lesson:1,topics:null,build:n1k1Both},
  {id:'n1-k1-d1',folder:'',e:'👋',u:0.5,o:1,ul:'Ünite 1 (yeni) · Konu 1 · Ders 1',n:'Hallo! Ich heiße …',d:'Yeni müfredat · resimli hikâye „Ein neues Haus“ · Hallo, Ich heiße, Wie heißt du?, Freut mich, Willkommen, Tschüss · 8 soru',lesson:1,topics:null,build:N1.k1d1},
  {id:'n1-k1-d2',folder:'',e:'🙋',u:0.5,o:2,ul:'Ünite 1 (yeni) · Konu 1 · Ders 2',n:'Wer bist du?',d:'Yeni müfredat · resimli hikâye „Wer bist du?“ · Ich bin, Mein Name ist, Und du?, ja / nein · 10 soru',lesson:1,topics:null,build:N1.k1d2},
  {id:'n1-k2',folder:'5',e:'🔋',u:0.5,o:2,ul:'Ünite 1 (yeni) · Konu 2',n:'Wie geht’s?',d:'Yeni müfredat · bir ders saati (~40 dk) · hikâyeler „Am Morgen“ ve „Sternis Batterie“ · Wie geht’s?, Gut, danke! Und dir?, super, sehr gut, es geht, nicht so gut, schlecht, müde, Mir geht es …, danke, bitte · Sterni’nin pil ölçeği · 22 soru + ruh hali anketi',lesson:1,topics:null,build:N1.k2},
  {id:'n1-k3',folder:'5',e:'🌅',u:0.5,o:3,ul:'Ünite 1 (yeni) · Konu 3',n:'Guten Tag, Herr Hansen!',d:'Yeni müfredat · bir ders saati (~40 dk) · hikâyeler „Guten Morgen, Herr Hansen!“ ve „In der Bäckerei“ · Guten Morgen / Tag / Abend, Gute Nacht, Auf Wiedersehen, Bis morgen, Herr / Frau, du / Sie, Wie heißen Sie?, Wie geht es Ihnen?, Wie bitte?, Entschuldigung! · 22 soru + ruh hali anketi',lesson:1,topics:null,build:N1.k3},
  {id:'n2-k1',folder:'5',e:'📦',u:0.6,o:1,ul:'Ünite 2 · Im Klassenzimmer · Konu 1',n:'Was ist das? (der, die, das)',d:'Yeni müfredat · bir ders saati (~40 dk) · hikâyeler „Max’ Sortiermaschine“ ve „Unser Klassenzimmer“ · der / die / das (mavi / kırmızı / yeşil), ein / eine, Was ist das? – Das ist …, das Buch, das Heft, der Stift, die Tasche, der Tisch, der Stuhl, die Tafel, die Tür, das Fenster, das Bild · 22 soru + ruh hali anketi',lesson:1,topics:null,build:N1.u2k1},
  {id:'n2-k2',folder:'5',e:'🤖',u:0.6,o:2,ul:'Ünite 2 · Im Klassenzimmer · Konu 2',n:'Hör zu! Lies! (sınıf dili)',d:'Yeni müfredat · bir ders saati (~40 dk) · hikâyeler „Sterni ist Lehrer!“ ve „Bin ich ein Schüler?“ · Hör zu!, Lies!, Schreib!, Sieh mal!, Zeig!, Öffne!, Schließ!, der Schüler / die Schülerin, der Lehrer / die Lehrerin, die Schule, die Klasse · „Sterni sagt …“ oyunu · 22 soru + ruh hali anketi',lesson:1,topics:null,build:N1.u2k2},
  {id:'n2-k3',folder:'5',e:'🎨',u:0.6,o:3,ul:'Ünite 2 · Im Klassenzimmer · Konu 3',n:'Welche Farbe? · Das Alphabet',d:'Yeni müfredat · bir ders saati (~40 dk) · hikâyeler „Max’ Farbmaschine“ ve „Buchstabiere bitte!“ · rot, blau, gelb, grün, braun, schwarz, weiß, grau, Welche Farbe hat …?, das Alphabet, der Buchstabe, buchstabieren, singen · ABC kartları · Sternland’ın 2. ipucu (kelime bulutu) · 22 soru + anket + kelime bulutu',lesson:1,topics:null,build:N1.u2k3}
);

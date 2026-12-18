// ===== 7. sınıf · Rosetta tarzı · Stufe 2 · Einheit 1 (Seite 1–9) =====
const RS7=(()=>{
  const {RT,qPic,qRev,qTf,qPin,qOrd,qWrite,qQA,qPoll,qCloud,qBrain,qOpen,qDrop,mix,cyc,cat,MINI,MAIN,END,MOLA}=RS.K;
  // ---- kendi çizimlerimiz: Katze + Tisch / Haus, Ball + Baum ----
  const katze=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s||1})"><ellipse cx="0" cy="9" rx="10" ry="8" fill="#f59e0b" ${PK}/><path d="M-8 -6 L-9 -16 L-2 -10 Z M8 -6 L9 -16 L2 -10 Z" fill="#f59e0b" ${PK}/><circle cx="0" cy="-3" r="9" fill="#fbbf24" ${PK}/><circle cx="-3.4" cy="-4" r="1.5" fill="#1e293b"/><circle cx="3.4" cy="-4" r="1.5" fill="#1e293b"/><path d="M-2 0 Q0 2 2 0" fill="none" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round"/></g>`;
  const tisch=`<rect x="6" y="46" width="88" height="11" rx="3" fill="#b45309" ${PK}/><path d="M15 57 V96 M85 57 V96" fill="none" ${PK}/>`;
  const haus=x=>`<g transform="translate(${x} 0)"><path d="M-5 44 L30 8 L65 44 Z" fill="#ef4444" ${PK}/><rect x="2" y="44" width="56" height="52" fill="#fde68a" ${PK}/><rect x="36" y="66" width="15" height="30" fill="#92400e" ${PK}/></g>`;
  const fenster=x=>`<rect x="${x+9}" y="52" width="20" height="18" fill="#bae6fd" ${PK}/>`;
  const baum=`<rect x="43" y="54" width="14" height="42" fill="#92400e" ${PK}/><circle cx="50" cy="32" r="29" fill="#22c55e" ${PK}/>`;
  const ball=x=>`<circle cx="${x}" cy="82" r="13" fill="#ef4444" ${PK}/>`;
  Object.assign(PICS,{
    k_auf:()=>tisch+katze(50,25,1.35),
    k_unter:()=>katze(50,77,1.25)+tisch,
    k_vor:()=>haus(20)+fenster(20)+katze(46,76,1.4),
    k_hinter:()=>katze(72,58,1.5)+haus(8)+fenster(8),
    k_neben:()=>haus(40)+fenster(40)+katze(16,76,1.3),
    k_im:()=>haus(20)+`<rect x="26" y="48" width="30" height="30" fill="#bae6fd" ${PK}/>`+katze(41,66,.95),
    b_links:()=>baum+ball(17),
    b_rechts:()=>baum+ball(83)});
  const sh=s=>s.replace(/und(?=sechzig|siebzig|achtzig|neunzig)/g,'und\u00AD');
  const RTz=(sg,title,L,o)=>RT(sg,title,L.map(x=>[x[0],sh(x[1])]),o);
  const QT=(sg,title,L,o)=>RT(sg,title,L.map(x=>[x[0],x[1]+' – '+x[2]]),o);
  const NUM12=['ein','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf'];
  const qUhr=(sg,e,n)=>sld(sg,'Wie viel Uhr ist es? '+e,'Schiebe auf die Zahl',1,12,n,0,15,'Es ist '+NUM12[n-1]+' Uhr.');
  const qZahl=(sg,w,n)=>sld(sg,'„'+w+'“','Schiebe auf die Zahl',60,99,n,0,20,String(n));
  const qs=(sg,L,n,kinds)=>mix(sg,L,n,kinds);
  const fin=(S,pool)=>{MAIN(pool).forEach(x=>S.push(x));END(pool).forEach(x=>S.push(x));return S};

  // ============ 1.1 A · In der Stadt ============
  const ORT=[['📮','die Post'],['🏨','das Hotel'],['🏦','die Bank'],['🏛️','das Museum'],['☕','das Café'],['📚','die Bücherei']];
  const ORT2=[['🎭','das Theater'],['🏟️','das Stadion'],['⛽','die Tankstelle'],['💊','die Apotheke'],['🏥','das Krankenhaus'],['🛒','der Supermarkt']];
  const WOS=[['👩🏠','Die Frau ist zu Hause.'],['👨💼','Der Mann ist bei der Arbeit.'],['🧒🧒🏫','Die Kinder sind in der Schule.'],['👩🏦','Sie arbeitet in der Bank.'],['👨📮','Er arbeitet bei der Post.'],['👨⛽','Der Mann arbeitet an der Tankstelle.']];
  const GEH=[['👩➡️📮','Sie geht zur Post.'],['👦➡️🏫','Er geht zur Schule.'],['👨➡️🏦','Er geht zur Bank.'],['👩➡️☕','Sie geht ins Café.'],['👨➡️🏨','Er geht zum Hotel.'],['👧➡️🏛️','Sie geht ins Museum.']];
  const WOHIN=[['➡️💊','Wohin gehst du?','Ich gehe zur Apotheke.'],['➡️🏥','Wohin gehst du?','Ich gehe ins Krankenhaus.'],['➡️📚','Wohin geht ihr?','Wir gehen zur Bücherei.'],['➡️🏟️','Wohin geht ihr?','Wir gehen zum Stadion.'],['➡️🎭','Wohin gehen Sie?','Wir gehen zum Theater.'],['➡️🛒','Wohin gehen Sie?','Ich fahre zum Supermarkt.']];
  const BRAU=[['🚗⛽','Das Auto braucht Benzin.'],['👩🗺️','Sie braucht einen Stadtplan.'],['👨🤒💊','Er braucht Medikamente.'],['👩🥱☕','Sie braucht Kaffee.'],['👨💳','Er bezahlt mit einer Kreditkarte.'],['👩💵','Sie bezahlt in bar.']];
  const P1=cat(ORT,ORT2,WOS,GEH,BRAU);
  function a1(){
    const S=[],add=a=>a.forEach(x=>S.push(x)),o12=ORT.concat(ORT2);
    add(blk('b1',0,[
      RT('Block 1','In der Stadt',ORT),
      qPic('Block 1',ORT,0),qPin('Block 1',ORT,2),qRev('Block 1',ORT,5),qWrite('Block 1','🏦',['Bank','die Bank'])]));
    add(blk('b2',0,[
      RT('Block 2','In der Stadt · 2',ORT2),
      qPic('Block 2',ORT2,2),qPin('Block 2',o12,9),qTf('Block 2',o12,7),qCloud('Block 2','Was ist in der Stadt? 🏙️','Bank · Hotel · Café …')]));
    add(blk('b3',0,[
      RT('Block 3','Wo?',WOS),
      qPic('Block 3',WOS,0),qTf('Block 3',WOS,3),qOrd('Block 3',WOS,4),
      RT('Block 3','Wohin? ➡️',GEH,{pat:[['zur Post · zur Bank · zur Schule',''],['zum Hotel · zum Stadion',''],['ins Café · ins Museum','']]}),
      qPic('Block 3',GEH,0),qPic('Block 3',GEH,3),qTf('Block 3',GEH,4),qOrd('Block 3',GEH,5)]));
    add(MINI(cat(ORT,ORT2,WOS,GEH)));
    add([MOLA]);
    add(blk('b4',0,[
      QT('Block 4','Wohin gehst du?',WOHIN.slice(0,4)),
      qQA('Block 4',WOHIN,0),qQA('Block 4',WOHIN,3),qQA('Block 4',WOHIN,4),qPoll('Block 4','Wohin gehst du heute?',['☕ ins Café','📚 zur Bücherei','🏟️ zum Stadion','🛒 zum Supermarkt']),
      RT('Block 4','braucht · bezahlt',BRAU),
      qPic('Block 4',BRAU,0),qTf('Block 4',BRAU,2),qPic('Block 4',BRAU,4)]));
    return fin(S,P1);
  }
  // ============ 1.1 B · Wo ist die Katze? ============
  const KATZ=[['svg:k_auf','Die Katze ist auf dem Tisch.'],['svg:k_unter','Die Katze ist unter dem Tisch.'],['svg:k_im','Die Katze ist im Haus.'],['svg:k_vor','Die Katze ist vor dem Haus.'],['svg:k_hinter','Die Katze ist hinter dem Haus.'],['svg:k_neben','Die Katze ist neben dem Haus.']];
  const LR=[['👈','links'],['👉','rechts']];
  const BALL=[['svg:b_links','Der Ball ist links neben dem Baum.'],['svg:b_rechts','Der Ball ist rechts neben dem Baum.']];
  const DIA2=[['🗺️💶','Wie viel kostet er?','Er kostet fünf Euro.'],['👫➡️📮','Wohin möchten Sie gehen?','Wir möchten zur Post gehen.'],['💵❌','Möchten Sie in bar bezahlen?','Nein, danke. Mit einer Kreditkarte.'],['📮❓','Wo ist die Post?','Die Post ist neben der Buchhandlung.'],['🗺️❓','Was brauchen Sie?','Wir brauchen einen Stadtplan.']];
  const P2=cat(KATZ,BALL);
  function a2(){
    const S=[],add=a=>a.forEach(x=>S.push(x));
    add(blk('b1',0,[
      RT('Block 1','auf · unter · im',KATZ.slice(0,3)),
      qPic('Block 1',KATZ.slice(0,3),0),qPic('Block 1',KATZ.slice(0,3),1),qTf('Block 1',KATZ.slice(0,3),2),qOrd('Block 1',KATZ,0)]));
    add(blk('b2',0,[
      RT('Block 2','vor · hinter · neben',KATZ.slice(3)),
      qPic('Block 2',KATZ,3),qPic('Block 2',KATZ,4),qTf('Block 2',KATZ,5),qPic('Block 2',KATZ,1),qOrd('Block 2',KATZ,4)]));
    add(blk('b3',0,[
      RT('Block 3','links · rechts',LR.concat(BALL)),
      qPic('Block 3',BALL,0),qPic('Block 3',LR,1),qTf('Block 3',BALL,1),qOrd('Block 3',BALL,1),
      qPoll('Block 3','Wo ist deine Katze? 🐱',['auf dem Tisch','unter dem Tisch','im Haus','Ich habe keine Katze.'])]));
    add(MINI(P2));
    add([MOLA]);
    add(blk('b4',0,[
      QT('Block 4','Im Geschäft 🗺️',DIA2.slice(0,3)),
      qQA('Block 4',DIA2,0),qQA('Block 4',DIA2,1),qQA('Block 4',DIA2,2),
      QT('Block 4','Wo ist …?',DIA2.slice(3)),
      qQA('Block 4',DIA2,3),qQA('Block 4',DIA2,4),qOpen('Block 4','Wo ist dein Handy? 📱','Schreib: Mein Handy ist …')]));
    return fin(S,P2);
  }
  // ============ 1.2 A · erste, zweite · Bus, U-Bahn, Taxi ============
  const ORD=[['1.','der erste'],['2.','der zweite'],['3.','der dritte'],['4.','der vierte']];
  const REIHE=[['🔴🔵🟢🟡','Der erste Ball ist rot.'],['🟡🔴🔵🟢','Der zweite Ball ist rot.'],['🔵🟢🔴🟡','Der dritte Ball ist rot.'],['🟢🟡🔵🔴','Der vierte Ball ist rot.']];
  const TUER=[['🚻 1. 👉','Wo ist die Toilette?','Es ist die erste Tür rechts.'],['🚻 2. 👈','Wo ist die Toilette?','Es ist die zweite Tür links.'],['🚻 1. 👈','Wo ist die Toilette?','Es ist die erste Tür links.'],['🚻 3. 👉','Wo ist die Toilette?','Es ist die dritte Tür rechts.']];
  const VERK=[['🚇','die U-Bahn'],['🚌','der Bus'],['🚕','das Taxi'],['🚗','das Auto']];
  const FAHR=[['👨🚌','Er fährt mit dem Bus.'],['👩🚇','Sie fährt mit der U-Bahn.'],['👫🚕','Sie fahren mit dem Taxi.'],['👨🚗💼','Er fährt zur Arbeit.'],['👨🚗🏠','Er fährt nach Hause.'],['👩💺🎭','Sie sitzt im Theater.']];
  const WIE=[['🚇💼','Wie kommen Sie zur Arbeit?','Ich fahre mit der U-Bahn zur Arbeit.'],['🚶🏫','Wie kommst du zur Schule?','Ich laufe zur Schule.'],['🚗💼','Wie kommen Sie zur Arbeit?','Ich fahre mit dem Auto.'],['🚌🏫','Wie kommst du zur Schule?','Ich fahre mit dem Bus.']];
  const HOEF=[['💺❓','Entschuldigen Sie bitte, wo ist mein Platz?','Ihr Platz ist rechts.'],['🙏','Vielen Dank.','Gern geschehen!'],['➡️🏨','Wohin möchten Sie fahren?','Ich möchte zu meinem Hotel fahren.']];
  const P3=cat(ORD,REIHE,VERK,FAHR);
  function a3(){
    const S=[],add=a=>a.forEach(x=>S.push(x));
    add(blk('b1',0,[
      RT('Block 1','1. · 2. · 3. · 4.',ORD),
      qPic('Block 1',ORD,0),qRev('Block 1',ORD,2),
      RT('Block 1','Der erste Ball ist rot.',REIHE),
      qPic('Block 1',REIHE,1),qTf('Block 1',REIHE,3),qOrd('Block 1',REIHE,2)]));
    add(blk('b2',0,[
      QT('Block 2','Wo ist die Toilette? 🚻',TUER.slice(0,3)),
      qQA('Block 2',TUER,0),qQA('Block 2',TUER,1),qQA('Block 2',TUER,3)]));
    add(blk('b3',0,[
      RT('Block 3','Bus · U-Bahn · Taxi',VERK),
      qPic('Block 3',VERK,0),qPin('Block 3',VERK,2),
      RT('Block 3','fahren',FAHR),
      qPic('Block 3',FAHR,0),qPic('Block 3',FAHR,3),qTf('Block 3',FAHR,1),qOrd('Block 3',FAHR,2)]));
    add(MINI(P3));
    add([MOLA]);
    add(blk('b4',0,[
      QT('Block 4','Wie kommst du zur Schule?',WIE),
      qQA('Block 4',WIE,0),qQA('Block 4',WIE,1),qQA('Block 4',WIE,3),
      qPoll('Block 4','Wie kommst du zur Schule?',['🚶 Ich laufe.','🚌 mit dem Bus','🚗 mit dem Auto','🚲 mit dem Fahrrad']),
      QT('Block 4','Entschuldigen Sie bitte …',HOEF),
      qQA('Block 4',HOEF,0),qQA('Block 4',HOEF,1),qQA('Block 4',HOEF,2)]));
    return fin(S,P3);
  }
  // ============ 1.2 B · Wie komme ich zum …? ============
  const EINAUS=[['👩➡️🚌','Sie steigt in den Bus ein.'],['🚌➡️👨','Er steigt aus dem Bus aus.'],['🚇➡️👫','Sie steigen aus der U-Bahn aus.'],['👩💺🚏','Sie sitzt an der Bushaltestelle.'],['👥🧍🚏','Wir stehen an der Bushaltestelle.']];
  const RICHT=[['⬅️','Biegen Sie links ab.'],['⬆️','Gehen Sie geradeaus.'],['➡️','Biegen Sie rechts ab.']];
  const TAXI=[['🚕⬅️','Das Taxi biegt links ab.'],['🚕⬆️','Das Taxi fährt geradeaus.'],['🚕➡️','Das Taxi biegt rechts ab.'],['🚌⬅️','Der Bus biegt links ab.'],['🚗➡️','Das Auto biegt rechts ab.']];
  const NAH=[['⛽ ⟷ 🏙️','Die Tankstelle ist weit weg von der Stadt.'],['📮🍽️','Die Post ist nahe beim Restaurant.']];
  const WEG=[['❓🚏  ⬆️','Wie komme ich zur Bushaltestelle?','Gehen Sie geradeaus.'],['❓📚  🏛️➡️','Wie komme ich zur Bücherei?','Gehen Sie zum Museum und biegen Sie rechts ab.'],['❓🏨  3.⬅️','Wie komme ich zum Hotel?','Gehen Sie zur dritten Straße und biegen Sie links ab.'],['❓🏦  🌳⬅️','Wie komme ich zu einer Bank?','Gehen Sie geradeaus bis zum Park. Biegen Sie links ab.']];
  const P4=cat(EINAUS,TAXI,NAH);
  function a4(){
    const S=[],add=a=>a.forEach(x=>S.push(x));
    add(blk('b1',0,[
      RT('Block 1','einsteigen · aussteigen',EINAUS),
      qPic('Block 1',EINAUS,0),qPic('Block 1',EINAUS,1),qTf('Block 1',EINAUS,2),qPic('Block 1',EINAUS,4),qOrd('Block 1',EINAUS,3)]));
    add(blk('b2',0,[
      RT('Block 2','links · geradeaus · rechts',RICHT),
      qPic('Block 2',RICHT,0),qPin('Block 2',RICHT,2),qTf('Block 2',RICHT,1),
      RT('Block 2','Das Taxi',TAXI.slice(0,3)),
      qPic('Block 2',TAXI,1),qPic('Block 2',TAXI,3),qTf('Block 2',TAXI,4),qOrd('Block 2',TAXI,0)]));
    add(MINI(P4));
    add([MOLA]);
    add(blk('b3',0,[
      RT('Block 3','weit weg · nahe',NAH),
      qPic('Block 3',NAH,0),qTf('Block 3',NAH,1),
      QT('Block 3','Wie komme ich zum …?',WEG.slice(0,3)),
      qQA('Block 3',WEG,0),qQA('Block 3',WEG,1),qQA('Block 3',WEG,2),qQA('Block 3',WEG,3),
      qPoll('Block 3','Links oder rechts? 🤔',['👈 links','👉 rechts','👆 geradeaus'])]));
    return fin(S,P4);
  }
  // ============ 1.3 A · Reise & Uhrzeit ============
  const REISE=[['✈️','das Flugzeug'],['🚆','der Zug'],['🛫','der Flughafen'],['🚉','der Bahnhof'],['⌚','die Uhr']];
  const WART=[['🧍⏳✈️','Ich warte auf das Flugzeug.'],['👫⏳🚆','Sie warten auf den Zug.'],['👩⏳🚌','Sie wartet auf den Bus.'],['👨🍽️✈️','Der Mann isst im Flugzeug.'],['👩😴🚆','Die Frau schläft im Zug.']];
  const UHR1=[['🕐','Es ist ein Uhr.'],['🕑','Es ist zwei Uhr.'],['🕒','Es ist drei Uhr.'],['🕓','Es ist vier Uhr.'],['🕘','Es ist neun Uhr.'],['🕛','Es ist zwölf Uhr.']];
  const UHR2=[['13:00','Es ist dreizehn Uhr.'],['15:00','Es ist fünfzehn Uhr.'],['19:00','Es ist neunzehn Uhr.'],['20:00','Es ist zwanzig Uhr.'],['23:00','Es ist dreiundzwanzig Uhr.']];
  const UHR3=[['8:30','Es ist acht Uhr dreißig.'],['5:15','Es ist fünf Uhr fünfzehn.'],['5:45','Es ist fünf Uhr fünfundvierzig.'],['1:15','Es ist ein Uhr fünfzehn.'],['1:45','Es ist ein Uhr fünfundvierzig.']];
  const ABAN=[['🛫 16:00','Das Flugzeug fliegt um sechzehn Uhr ab.'],['🛬 21:00','Das Flugzeug kommt um einundzwanzig Uhr an.'],['🚉➡️🚆 6:00','Der Zug fährt um sechs Uhr ab.'],['🚆➡️🚉 14:00','Der Zug kommt um vierzehn Uhr an.']];
  const P5=cat(REISE,WART,UHR1,UHR2,UHR3);
  function a5(){
    const S=[],add=a=>a.forEach(x=>S.push(x)),u23=UHR2.concat(UHR3);
    add(blk('b1',0,[
      RT('Block 1','Die Reise',REISE),
      qPic('Block 1',REISE,2),qPin('Block 1',REISE,3),
      RT('Block 1','warten',WART),
      qPic('Block 1',WART,0),qTf('Block 1',WART,3),qOrd('Block 1',WART,1)]));
    add(blk('b2',0,[
      RT('Block 2','Wie viel Uhr ist es?',UHR1),
      qPic('Block 2',UHR1,2),qUhr('Block 2','🕔',5),qRev('Block 2',UHR1,4),qUhr('Block 2','🕗',8),qTf('Block 2',UHR1,5)]));
    add(blk('b3',0,[
      RT('Block 3','13 · 15 · 19 · 20 · 23 Uhr',UHR2),
      qPic('Block 3',UHR2,1),qRev('Block 3',UHR2,4),
      RT('Block 3','… Uhr dreißig · fünfzehn · fünfundvierzig',UHR3),
      qPic('Block 3',UHR3,0),qRev('Block 3',UHR3,2),qTf('Block 3',u23,6),qOrd('Block 3',UHR3,1)]));
    add(MINI(P5));
    add([MOLA]);
    add(blk('b4',0,[
      RT('Block 4','ab · an',ABAN),
      qPic('Block 4',ABAN,0),qPic('Block 4',ABAN,3),qTf('Block 4',ABAN,1),qOrd('Block 4',ABAN,2),
      qCloud('Block 4','Wie viel Uhr ist es jetzt? ⌚','Schreib: Es ist … Uhr.')]));
    return fin(S,P5);
  }
  // ============ 1.3 B · Am Flughafen · 60–99 ============
  const DING=[['🎫','die Fahrkarte'],['🧳','der Koffer'],['🛂','der Reisepass'],['🗺️','die Landkarte']];
  const HABEN=[['👩🧳','Sie hat einen Koffer.'],['👩🛂','Sie hat ihren Reisepass.'],['👨🎫','Er kauft eine Fahrkarte.'],['🧳🔴','Sein Koffer ist rot.'],['🧳🔵','Ihr Koffer ist blau.'],['🛂🧳','Der Reisepass ist im Koffer.']];
  const VERSP=[['✈️⏰❌','Der Flug hat Verspätung.'],['✈️⏰✅','Der Flug ist pünktlich.'],['🚆⏰❌','Der Zug hat Verspätung.'],['🚆⏰✅','Der Zug ist pünktlich.']];
  const FLUG=[['🎟️❓','Haben Sie Ihr Flugticket?','Ja. Ich habe mein Flugticket.'],['🛂❓','Haben Sie Ihren Reisepass?','Ja. Ich habe meinen Reisepass.'],['🧳❓','Haben Sie einen Koffer?','Ja. Ich habe einen Koffer.'],['✈️⏰❓','Ist der Flug pünktlich?','Nein. Der Flug hat Verspätung.']];
  const ZEHN=[['60','sechzig'],['70','siebzig'],['80','achtzig'],['90','neunzig']];
  const ZAHL=[['61','einundsechzig'],['74','vierundsiebzig'],['85','fünfundachtzig'],['99','neunundneunzig'],['63','dreiundsechzig'],['88','achtundachtzig']];
  const KOST=[['📷 99 $','Dieser Fotoapparat kostet neunundneunzig Dollar.'],['📱 93 €','Dieses Telefon kostet dreiundneunzig Euro.'],['🧥 90 £','Dieser Mantel kostet neunzig Pfund.'],['👟 96 €','Diese Schuhe kosten sechsundneunzig Euro.'],['🕶️ 80 £','Diese Sonnenbrille kostet achtzig Pfund.'],['📻 64 $','Dieses Radio kostet vierundsechzig Dollar.']];
  const P6=cat(DING,HABEN,VERSP,ZEHN,ZAHL,KOST);
  function a6(){
    const S=[],add=a=>a.forEach(x=>S.push(x)),zz=ZEHN.concat(ZAHL);
    add(blk('b1',0,[
      RT('Block 1','Koffer · Reisepass · Fahrkarte',DING),
      qPic('Block 1',DING,1),qPin('Block 1',DING,2),
      RT('Block 1','Am Flughafen',HABEN),
      qPic('Block 1',HABEN,0),qTf('Block 1',HABEN,3),qOrd('Block 1',HABEN,1)]));
    add(blk('b2',0,[
      RT('Block 2','pünktlich · Verspätung',VERSP),
      qPic('Block 2',VERSP,0),qTf('Block 2',VERSP,3),
      QT('Block 2','Guten Tag!',FLUG.slice(0,3)),
      qQA('Block 2',FLUG,0),qQA('Block 2',FLUG,1),qQA('Block 2',FLUG,3)]));
    add(MINI(cat(DING,HABEN,VERSP)));
    add([MOLA]);
    add(blk('b3',0,[
      RT('Block 3','60 · 70 · 80 · 90',ZEHN),
      RTz('Block 3','61 = ein-und-sechzig',ZAHL,{pat:[['74 = vier + und + siebzig',''],['85 = fünf + und + achtzig','']]}),
      qPic('Block 3',zz,4),qRev('Block 3',zz,7),qZahl('Block 3','sechsundsiebzig',76),qTf('Block 3',zz,8),qZahl('Block 3','zweiundneunzig',92)]));
    add(blk('b4',0,[
      RTz('Block 4','Wie viel kostet …?',KOST.slice(0,4)),
      qPic('Block 4',KOST,0),qPic('Block 4',KOST,3),qTf('Block 4',KOST,4),qPic('Block 4',KOST,5),
      qPoll('Block 4','Was möchtest du kaufen?',['📷 einen Fotoapparat','📱 ein Telefon','👟 Schuhe','🕶️ eine Sonnenbrille'])]));
    return fin(S,P6);
  }
  // ============ 1.4 A · können · Natur · Wetter ============
  const KANN=[['🐶🏊✅','Ein Hund kann schwimmen.'],['🐶🚗❌','Ein Hund kann nicht Auto fahren.'],['🐱🏃✅','Eine Katze kann rennen.'],['🐱📖❌','Eine Katze kann nicht lesen.'],['👶🏊❌','Das Baby kann nicht schwimmen.'],['🐟🚶❌','Der Fisch kann nicht laufen.']];
  const NATUR=[['🏖️','der Strand'],['⛰️','die Berge'],['🌲🌲','der Wald'],['🏞️','der See']];
  const NATS=[['👧😴🏖️','Das Mädchen schläft am Strand.'],['👫🏃🌲','Sie rennen im Wald.'],['👦👦🏊🏞️','Die Jungen schwimmen im See.'],['👨🚶⛰️','Der Mann läuft in den Bergen.']];
  const WET=[['🌧️','Es regnet.'],['❄️','Es schneit.'],['☀️','Es ist sonnig.'],['☁️','Es ist wolkig.']];
  const TEMP=[['🥶','Es ist kalt.'],['🥵','Es ist heiß.']];
  const WETS=[['🌲🌧️','Im Wald regnet es.'],['⛰️❄️','In den Bergen schneit es.'],['🏖️☀️','Am Strand ist es heute sonnig.'],['🌳☁️','Im Park ist es heute wolkig.'],['🏙️❄️','In der Stadt schneit es.'],['🏞️🌧️','Am See regnet es.']];
  const WEIL=[['🧳💦','Warum ist dein Koffer nass?','Mein Koffer ist nass, weil es regnet.'],['🕶️☀️','Warum trägst du eine Sonnenbrille?','Ich trage eine Sonnenbrille, weil es sonnig ist.'],['✈️⏰❄️','Warum hat der Flug Verspätung?','Er hat Verspätung, weil es schneit.'],['🚌❓','Kann ich mit dem Bus zum Museum fahren?','Ja, das können Sie.']];
  const P7=cat(KANN,NATUR,NATS,WETS);
  function a7(){
    const S=[],add=a=>a.forEach(x=>S.push(x));
    add(blk('b1',0,[
      RT('Block 1','kann ✅ · kann nicht ❌',KANN),
      qPic('Block 1',KANN,0),qPic('Block 1',KANN,3),qTf('Block 1',KANN,4),qOrd('Block 1',KANN,2),
      qBrain('Block 1','Was kannst du? 💪','Schreib: Ich kann …')]));
    add(blk('b2',0,[
      RT('Block 2','Strand · Berge · Wald · See',NATUR),
      qPic('Block 2',NATUR,0),qPin('Block 2',NATUR,3),
      RT('Block 2','am Strand · im Wald · im See · in den Bergen',NATS),
      qPic('Block 2',NATS,1),qTf('Block 2',NATS,2),qOrd('Block 2',NATS,3)]));
    add(MINI(cat(KANN,NATUR,NATS)));
    add([MOLA]);
    add(blk('b3',0,[
      RT('Block 3','Wie ist das Wetter?',WET.concat(TEMP)),
      qPic('Block 3',WET,0),qPin('Block 3',WET,2),qPic('Block 3',TEMP,0),
      qDrop('Block 3','Wie ist das Wetter heute? 🌦️','weather'),
      RT('Block 3','Wo? + Wetter',WETS.slice(0,4)),
      qPic('Block 3',WETS,1),qTf('Block 3',WETS,4),qOrd('Block 3',WETS,0)]));
    add(blk('b4',0,[
      QT('Block 4','Warum? – …, weil …',WEIL.slice(0,3)),
      qQA('Block 4',WEIL,0),qQA('Block 4',WEIL,1),qQA('Block 4',WEIL,2)]));
    return fin(S,P7);
  }
  // ============ 1.4 B · Morgen werde ich … ============
  const NOW=[['🟢🌧️','Es regnet.'],['⏩🌧️','Heute wird es regnen.'],['🟢❄️','Es schneit.'],['⏩❄️','Heute wird es schneien.']];
  const ICH=[['🟢🏊','Heute schwimme ich.'],['⏩📚','Morgen werde ich lernen.'],['⏩⚽','Am Mittwoch werde ich Fußball spielen.'],['⏩📺','Am Donnerstag werde ich fernsehen.']];
  const WIRD=[['⏩👦🏃','Er wird rennen.'],['⏩👧📖','Sie wird lesen.'],['⏩👫🍽️','Sie werden zu Abend essen.'],['⏩🧍🎾','Ich werde Tennis spielen.'],['⏩👥🏊','Wir werden schwimmen.'],['⏩👩📮','Sie wird zur Post gehen.']];
  const HM=[['💼 ⏩ ⛳','Heute arbeite ich. Morgen werde ich Golf spielen.'],['🌧️ ⏩ ☀️','Heute regnet es, aber morgen wird es sonnig sein.'],['☁️ ⏩ 🥵','Heute ist es wolkig, aber morgen wird es heiß sein.'],['❄️ ⏩ 🌧️','Heute schneit es, aber morgen wird es regnen.']];
  const ZUK=[['⏩🌧️❓','Wird es morgen regnen?','Nein. Morgen wird es sonnig sein.'],['⏩🏖️❓','Können wir morgen zum Strand gehen?','Nein, das können wir nicht.'],['🎫','Was machst du?','Ich kaufe eine Eintrittskarte.'],['🍽️ ➡️ ⚽','Wann werden wir Fußball spielen?','Wir werden nach dem Essen Fußball spielen.']];
  const P8=cat(NOW,ICH,WIRD);
  function a8(){
    const S=[],add=a=>a.forEach(x=>S.push(x));
    add(blk('b1',0,[
      RT('Block 1','🟢 jetzt · ⏩ später',NOW),
      qPic('Block 1',NOW,1),qTf('Block 1',NOW,2),
      RT('Block 1','🟢 heute · ⏩ morgen',ICH),
      qPic('Block 1',ICH,1),qPic('Block 1',ICH,2),qOrd('Block 1',ICH,1)]));
    add(blk('b2',0,[
      RT('Block 2','er wird · sie werden',WIRD,{pat:[['ich werde · du wirst · er wird',''],['wir werden · ihr werdet · sie werden','']]}),
      qPic('Block 2',WIRD,0),qPic('Block 2',WIRD,2),qTf('Block 2',WIRD,4),qOrd('Block 2',WIRD,3),qPic('Block 2',WIRD,5)]));
    add(MINI(P8));
    add([MOLA]);
    add(blk('b3',0,[
      RT('Block 3','Heute … · Morgen …',HM),
      qPic('Block 3',HM,0),qPic('Block 3',HM,1),qTf('Block 3',HM,3),
      QT('Block 3','Fragen',ZUK),
      qQA('Block 3',ZUK,0),qQA('Block 3',ZUK,1),qQA('Block 3',ZUK,3),
      qOpen('Block 3','Was wirst du morgen machen? ⏩','Schreib: Morgen werde ich …')]));
    return fin(S,P8);
  }
  // ============ 1.5 Meilenstein ============
  const MS=[['15:42','Wie viel Uhr ist es?','Es ist fünfzehn Uhr zweiundvierzig.'],['16:15','Wie viel Uhr ist es?','Es ist sechzehn Uhr fünfzehn.'],['🗺️🙂','Guten Tag.','Guten Tag. Ich brauche bitte einen Stadtplan.'],['➡️🏛️','Wohin möchten Sie gehen?','Ich möchte zum Museum gehen.'],['⬅️','Biege ich links oder rechts ab?','Bieg links ab.'],['⬆️','Fahre ich geradeaus oder biege ich rechts ab?','Fahr geradeaus.'],['⛽❌','Brauchen wir Benzin?','Nein. Wir brauchen kein Benzin.'],['👗⚫','Welcher Rock gefällt dir?','Mir gefällt der schwarze Rock.'],['👟⚫','Welche Schuhe gefallen dir?','Mir gefallen die schwarzen Schuhe.'],['🙏','Vielen Dank.','Gern geschehen.']];
  function a9(){
    const S=[],add=a=>a.forEach(x=>S.push(x));
    const A=cat(P1,P2),B=cat(P3,P4),C=cat(P5,P6),D=cat(P7,P8);
    const five=(sg,L)=>mix(sg,L,2,[qPic,qTf]).concat(mix(sg,L,2,[qRev,qPin]),mix(sg,L,1,[qOrd]));
    add([banner('🏁','Meilenstein','Einheit 1 · alles zusammen · 20 Fragen + Dialoge')]);
    add(blk('b1',0,[].concat(five('🏁 Stadt',A),five('🏁 Verkehr',B))));
    add([MOLA]);
    add(blk('b2',0,[].concat(five('🏁 Reise & Uhr',C),five('🏁 Wetter & Zukunft',D))));
    add(blk('b3',0,[banner('💬','Dialog','Frage und Antwort')].concat(cyc(MS,6).map((i,k)=>k===5?qOpen('💬 Dialog','Wohin möchtest du gehen? 🗺️','Schreib: Ich möchte … gehen.'):qQA('💬 Dialog',MS,i,25)))));
    const ALL=cat(P1,P2,P3,P4,P5,P6,P7,P8);
    return fin(S,ALL);
  }
  return {a1,a2,a3,a4,a5,a6,a7,a8,a9};
})();
QUIZZES.push(
  {id:'r2-1-stadt',folder:'7',e:'🏙️',u:1,o:1,ul:'1. Ünite · Ders 1',n:'In der Stadt',d:'Rosetta tarzı · resim + Almanca · Post, Bank, Hotel…, arbeiten, gehen zur/zum/ins, Wohin?, brauchen (Seite 1)',lesson:1,topics:null,build:RS7.a1},
  {id:'r2-2-wo',folder:'7',e:'🐱',u:1,o:2,ul:'1. Ünite · Ders 2',n:'Wo ist die Katze?',d:'Rosetta tarzı · auf, unter, im, vor, hinter, neben, links/rechts + Stadtplan diyaloğu (Seite 2)',lesson:1,topics:null,build:RS7.a2},
  {id:'r2-3-verkehr',folder:'7',e:'🚌',u:1,o:3,ul:'1. Ünite · Ders 3',n:'Erste, zweite · Bus, U-Bahn, Taxi',d:'Rosetta tarzı · sıra sayıları, fahren mit…, Wie kommst du zur Schule? (Seite 3)',lesson:1,topics:null,build:RS7.a3},
  {id:'r2-4-weg',folder:'7',e:'🧭',u:1,o:4,ul:'1. Ünite · Ders 4',n:'Wie komme ich zum …?',d:'Rosetta tarzı · ein-/aussteigen, links/rechts abbiegen, geradeaus, yol tarifi (Seite 4)',lesson:1,topics:null,build:RS7.a4},
  {id:'r2-5-uhr',folder:'7',e:'🕒',u:1,o:5,ul:'1. Ünite · Ders 5',n:'Reise & Uhrzeit',d:'Rosetta tarzı · Flugzeug, Zug, warten, Wie viel Uhr ist es?, fährt ab / kommt an (Seite 5)',lesson:1,topics:null,build:RS7.a5},
  {id:'r2-6-flughafen',folder:'7',e:'🧳',u:1,o:6,ul:'1. Ünite · Ders 6',n:'Am Flughafen · 60–99',d:'Rosetta tarzı · Koffer, Reisepass, pünktlich/Verspätung, sayılar 60–99, Wie viel kostet…? (Seite 5–7)',lesson:1,topics:null,build:RS7.a6},
  {id:'r2-7-wetter',folder:'7',e:'🌦️',u:1,o:7,ul:'1. Ünite · Ders 7',n:'Können · Natur · Wetter',d:'Rosetta tarzı · kann / kann nicht, Strand, Berge, Wald, See, hava durumu, weil (Seite 7–8)',lesson:1,topics:null,build:RS7.a7},
  {id:'r2-8-zukunft',folder:'7',e:'⏩',u:1,o:8,ul:'1. Ünite · Ders 8',n:'Morgen werde ich …',d:'Rosetta tarzı · gelecek zaman: werden + fiil, heute/morgen (Seite 8–9)',lesson:1,topics:null,build:RS7.a8},
  {id:'r2-9-meilenstein',folder:'7',e:'🏁',u:1,o:9,ul:'1. Ünite · Meilenstein',n:'Meilenstein 1',d:'Rosetta tarzı · 1. ünite genel tekrar + diyaloglar (Seite 9)',lesson:1,topics:null,build:RS7.a9}
);


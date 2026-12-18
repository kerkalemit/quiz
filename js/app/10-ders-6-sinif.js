// ---- Ders içerikleri (Deutschreise 6 · 3. ünite kelimeleri; diyaloglar ve çizimler bize ait) ----
// Kural 1: Türkçe yok. Anlam resimden, sayıdan (takvim, derece) ve diyalogdan çıkar; şıklar Almanca ya da resimdir.
// Kural 2: her blok aynı sırayla ilerler: diyalog → keşfet soruları (diyalog tahtada kalır) → kartlar → alıştırma.
// Kural 3: bir soruda yalnızca o ana kadar tahtada görülmüş kelimeler sorulur; yanlış şıklar da öğretilmiş kelimelerdir.
const KORO='Hört zu und sprecht nach. 🔊';
const CXN='Hört zu und lest mit. 🔊 Gelb = neu. Was ist das? Schaut auf die Bilder!';
const ctx=(sg,title,lines,note)=>({t:'ctx',sg,title,lines,note:note||CXN});
const W=L=>L.map(x=>[x[0],x[1],x[2]||''].concat(x[3]?[x[3]]:[]));          // kart: [resim, Almanca, (ek bilgi), (kaynak/bonus)]
const pq=(sg,word,right,wrong,T)=>mc(sg,'„'+word+'“',right,wrong,T||20,{f1:right+'  '+word,say:word,key:'„'+word+'“ → Bild'});   // kelime → doğru resim
const kpq=(cx,word,right,wrong)=>Object.assign(pq('🔍 Entdecken',word,right,wrong,25),{cx});
const wr=(sg,e,ans)=>sa(sg,e,ans,25,{sub:'Schreib das Wort ✍️'});
const ordM=(sg,parts)=>ordq(sg,parts,30,{sep:', ',pr:'Ordne die Monate. 1 → 2 → 3',sub:'Tippe der Reihe nach 👆'});
const ordS=(sg,e,parts,T)=>{const full=parts.join(' ')+'.';const q=ordq(sg,parts,T||30,{f1:full,say:full,sub:'Tippe die Wörter der Reihe nach 👆'});q.c.pr=Object.assign(typeof e==='string'?EM(e):e,{t2:'Baue den Satz.'});q.key='Satz: '+full;return q};
const grad=(sg,satz,min,max,ans,tol,fa,T)=>sld(sg,'„'+satz+'“ 🌡️','Wie viel Grad? Schiebe.',min,max,ans,tol,T||20,fa);
const SCALE=q=>({t:'scale',sg:'🚪 Ausgang',q:q||'Wie gut kann ich das? 🙂',g:'1 · 2 · 3 · 4 · 5',gs:'1 · 2 · 3 · 4 · 5',lo:'noch nicht',hi:'sehr gut',T:15});

// gerçek fotoğraflar (Unsplash License · img/ph/CREDITS.txt) — 6. sınıf 3. ünite; 'svg:ph_<ad>' ya da PH('<ad>')
['seasons','spring','summer','autumn','winter_land','snowman','weather','sun','rain','rain_umbrella','snowfall','wind','fog','cloud','warm_park','hot','cold','thermometer','clothes','anorak','child_parka','beanie_red','scarf','child_scarf','gloves','boots','jacket','tshirt_red','tshirt_yellow','tshirt_white','dress','skirt','jeans','sandals','sunglasses','sunhat','sweater','sneaker','umbrella','suitcase'].forEach(n=>{PICS['ph_'+n]=()=>`<image href="img/ph/${n}.jpg" width="100" height="100" preserveAspectRatio="xMidYMid slice"/>`});
const PH=(n,t2)=>SV('ph_'+n,t2);                    // fotoğraf (+ alt satır)
const phq=(sg,n,t2,right,wrong,T)=>mc(sg,PH(n,t2),right,wrong,T||20,{f1:right,say:right});   // fotoğraf → doğru Almanca
const kph=(cx,n,t2,right,wrong)=>Object.assign(phq('🔍 Entdecken',n,t2,right,wrong,25),{cx});

function lesson1(){
  const S=[];const add=a=>a.forEach(x=>S.push(x));
  const D1=[['M','Schau, Elif! Vier Fotos. 📸'],['M','🌸 Das ist der *Frühling*.'],['M','☀️ Das ist der *Sommer*. Ich schwimme gern! 🏊'],['M','🍂 Das ist der *Herbst*.'],['M','❄️ Das ist der *Winter*. ⛄'],['E','Vier *Jahreszeiten*! Ich mag den Sommer. 😎']];
  const D2=[['E','Max, welcher *Monat* ist es?'],['M','Es ist *Dezember* 🎄. Es ist Winter. ❄️'],['E','Und im *Juli*?'],['M','Im Juli ist Sommer ☀️. Ich schwimme!'],['E','Im *April* 🌸 ist Frühling.']];
  const D3=[['M','*Heute* ist *Montag*. 😴 Schule!'],['E','Und *morgen*?'],['M','Morgen ist *Dienstag*.'],['E','Am *Samstag* und *Sonntag* ist keine Schule! 🎉']];
  const D4=[['E','Hallo Max! Wie ist das *Wetter* in Berlin?'],['M','Es *schneit* ❄️. Der *Schnee* ist toll! ⛄'],['M','Und in Izmir?'],['E','Es *regnet* 🌧️. Der *Regen* ist nicht toll. ☔']];
  const D5=[['M','Heute ist es *sonnig* ☀️ und *warm*: 20 Grad. 🌡️'],['E','In Izmir ist es *heiß*: 35 Grad! 🥵'],['M','Im Winter ist es *kalt*: 0 Grad. 🥶'],['E','Und heute ist es *windig*. 💨']];
  add(blk('b1',0,[
    ctx('Block 1','Vier Fotos',D1),
    kph(D1,'summer','Welche Jahreszeit?','der Sommer',['der Winter','der Herbst','der Frühling']),
    Object.assign(mc('🔍 Entdecken','Max schwimmt gern. 🏊 Welche Jahreszeit?','Sommer',['Winter','Herbst','Frühling'],25,{f1:'der Sommer ☀️',say:'der Sommer'}),{cx:D1}),
    teach('Block 1','Die Jahreszeiten',W([['svg:ph_seasons','die Jahreszeiten'],['svg:ph_spring','der Frühling'],['svg:ph_summer','der Sommer'],['svg:ph_autumn','der Herbst'],['svg:ph_winter_land','der Winter']]),{note:KORO}),
    mc('Block 1',PH('snowman','Welche Jahreszeit?'),'der Winter',['der Sommer','der Herbst','der Frühling'],20,{f1:'der Winter ❄️',say:'der Winter'}),
    tf('Block 1',PH('spring','„Das ist der Herbst.“'),false,'✘ → Das ist der Frühling. 🌸',15,{say:'Das ist der Frühling.'}),
    phq('Block 1','autumn','Welche Jahreszeit?','der Herbst',['der Frühling','der Sommer','der Winter']),
    {t:'poll',sg:'Block 1',q:'Welche Jahreszeit magst du?',g:'Tippe 👆',gs:'Tippe 👆',o:['🌸 Frühling','☀️ Sommer','🍂 Herbst','❄️ Winter'],T:20}]));
  add(blk('b2',0,[
    ctx('Block 2','Welcher Monat ist es?',D2),
    Object.assign(mc('🔍 Entdecken','„Es ist Dezember.“ 🎄 Welche Jahreszeit?','Winter',['Sommer','Frühling','Herbst'],25,{f1:'Dezember → Winter ❄️',say:'Es ist Dezember. Es ist Winter.'}),{cx:D2}),
    Object.assign(mc('🔍 Entdecken','„Im Juli ist _____.“ 🏊','Sommer',['Winter','Frühling','Herbst'],25,{f1:'Im Juli ist Sommer. ☀️',say:'Im Juli ist Sommer.'}),{cx:D2}),
    teach('Block 2','Das Jahr · 12 Monate',[],{year:1,note:'Zählt zusammen: Januar, Februar, März … 🔊 Dann: „Im April ist …?“ → Frühling.'}),
    mc('Block 2','Monat 7 = ?','Juli',['Juni','Mai','August'],20,{f1:'7 = Juli',say:'Juli'}),
    ordM('Block 2',['März','April','Mai']),
    mc('Block 2','„Im April ist _____.“ 🌸','Frühling',['Winter','Sommer','Herbst'],20,{f1:'Im April ist Frühling. 🌸',say:'Im April ist Frühling.'}),
    mc('Block 2','Januar, Februar, März … = zwölf _____','Monate',['Jahreszeiten','Fotos'],20,{f1:'zwölf Monate 📅',say:'zwölf Monate'})]));
  add(blk('b3',1,[
    ctx('Block 3','Heute und morgen',D3),
    Object.assign(mc('🔍 Entdecken','„Heute ist Montag. Morgen ist _____.“','Dienstag',['Samstag','Sonntag'],25,{f1:'Morgen ist Dienstag.',say:'Heute ist Montag. Morgen ist Dienstag.'}),{cx:D3}),
    Object.assign(mc('🔍 Entdecken','Keine Schule! 🎉 Wann?','Samstag und Sonntag',['Montag und Dienstag','Heute und morgen'],25,{f1:'Samstag und Sonntag 🎉',say:'Am Samstag und Sonntag ist keine Schule.'}),{cx:D3}),
    teach('Block 3','Die Woche · 7 Tage',W([['Mo','Montag'],['Di','Dienstag'],['Mi','Mittwoch'],['Do','Donnerstag'],['Fr','Freitag'],['Sa','Samstag'],['So','Sonntag']]),{pat:[['Heute ist Montag.',''],['Morgen ist Dienstag.','']],note:KORO+' Dann die Kette: „Heute ist … Morgen ist …“'}),
    mc('Block 3','Dienstag, _____, Donnerstag','Mittwoch',['Montag','Freitag','Sonntag'],20,{f1:'Dienstag, Mittwoch, Donnerstag',say:'Dienstag, Mittwoch, Donnerstag'}),
    ordq('Block 3',['Montag','Dienstag','Mittwoch','Freitag'],30,{sep:', ',pr:'Ordne die Tage. 1 → 2 → 3',sub:'Tippe der Reihe nach 👆'}),
    Object.assign(pinS('Block 3','„Wo ist Samstag?“','cal',CALX[5],30,9,'Sa = Samstag'),{})]));
  add([banner('⚡','Mini-Quiz','6 schnelle Fragen · Punkte sammeln'),
    phq('⚡ Mini-Quiz','winter_land','Welche Jahreszeit?','der Winter',['der Sommer','der Herbst','der Frühling'],15),
    mc('⚡ Mini-Quiz','Montag, Dienstag, _____','Mittwoch',['Freitag','Sonntag','Samstag'],15,{f1:'Montag, Dienstag, Mittwoch'}),
    ordM('⚡ Mini-Quiz',['August','September','Oktober','November']),
    wr('⚡ Mini-Quiz',PH('autumn'),['Herbst']),
    sld('⚡ Mini-Quiz','„Oktober“ = Monat ?','Schiebe auf die Zahl (1–12)',1,12,10,0,15),
    mc('⚡ Mini-Quiz','„Im Oktober ist _____.“ 🍂','Herbst',['Winter','Sommer','Frühling'],15,{f1:'Im Oktober ist Herbst. 🍂',say:'Im Oktober ist Herbst.'}),
    {t:'mola',sg:'Pause'}]);
  add(blk('b4',0,[
    ctx('Block 4','Am Telefon',D4),
    kph(D4,'snowfall','Wie ist das Wetter?','Es schneit.',['Es regnet.','Der Regen ist nicht toll.']),
    Object.assign(mc('🔍 Entdecken','Wie ist das Wetter in Izmir? 🌧️','Es regnet.',['Es schneit.','Der Schnee ist toll.'],25,{f1:'Es regnet. 🌧️',say:'Es regnet.'}),{cx:D4}),
    teach('Block 4','Das Wetter',W([['svg:ph_weather','das Wetter'],['svg:ph_sun','die Sonne'],['svg:ph_rain','der Regen'],['svg:ph_snowfall','der Schnee'],['svg:ph_wind','der Wind'],['svg:ph_fog','der Nebel'],['svg:ph_cloud','die Wolke']]),{pat:[['Wie ist das Wetter?',''],['🌧️ Es regnet.',''],['❄️ Es schneit.','']],note:KORO+' Dann fragen: „Wie ist das Wetter?“'}),
    mc('Block 4',PH('rain_umbrella','Wie ist das Wetter?'),'Es regnet.',['Es schneit.','Das ist die Sonne.','Das ist der Nebel.'],20,{say:'Es regnet.'}),
    wr('Block 4',PH('snowfall'),['Schnee']),
    phq('Block 4','cloud','Was ist das?','die Wolke',['der Nebel','die Sonne','der Schnee']),
    phq('Block 4','wind','Was ist das?','der Wind',['der Nebel','die Sonne','der Regen'])]));
  add(blk('b5',0,[
    ctx('Block 5','Wie viel Grad?',D5),
    Object.assign(mc('🔍 Entdecken','„Es ist heiß.“ 🥵 Wie viel Grad?','35 Grad',['0 Grad','20 Grad'],25,{f1:'heiß = 35 Grad 🥵',say:'Es ist heiß.'}),{cx:D5}),
    kph(D5,'cold','Wie ist es?','Es ist kalt.',['Es ist heiß.','Es ist warm.','Es ist windig.']),
    teach('Block 5','Wie ist das Wetter?',[['svg:ph_sun','sonnig','','die Sonne'],['svg:ph_wind','windig','','der Wind'],['svg:ph_fog','neblig','','der Nebel'],['svg:ph_rain','regnerisch','','der Regen'],['svg:ph_warm_park','warm','20 Grad'],['svg:ph_hot','heiß','35 Grad'],['svg:ph_cold','kalt','0 Grad']],{pat:[['☀️ Es ist sonnig.',''],['🥶 Es ist kalt.','']],note:KORO+' Sonne → sonnig · Wind → windig · Nebel → neblig · Regen → regnerisch'}),
    mc('Block 5',PH('rain','„Es ist _____.“'),'regnerisch',['sonnig','windig','neblig'],20,{f1:'Es ist regnerisch. 🌧️',say:'Es ist regnerisch.'}),
    grad('Block 5','Es ist heiß.',0,45,35,5,'30–40 Grad 🥵'),
    mc('Block 5',PH('thermometer','20 Grad → „Es ist _____.“'),'warm',['heiß','kalt','windig'],20,{f1:'Es ist warm. 🌤️',say:'Es ist warm.'})]));
  add([banner('🏆','Hauptquiz','10 Fragen · alles von heute'),
    phq('🏆 Hauptquiz','summer','Welche Jahreszeit?','der Sommer',['der Winter','der Herbst','der Frühling']),
    mc('🏆 Hauptquiz','Mai, Juni, _____, August','Juli',['April','März','September'],20,{f1:'Mai, Juni, Juli, August'}),
    mc('🏆 Hauptquiz','Dezember, Januar, _____','Februar',['März','November','Juni'],20,{f1:'Dezember, Januar, Februar'}),
    mc('🏆 Hauptquiz',PH('fog','„Es ist _____.“'),'neblig',['windig','sonnig','regnerisch'],20,{f1:'Es ist neblig. 🌫️',say:'Es ist neblig.'}),
    ordS('🏆 Hauptquiz',PH('hot'),['Es','ist','heiß']),
    tf('🏆 Hauptquiz',PH('fog','„Das ist der Wind.“'),false,'✘ → Das ist der Nebel. 🌫️',15,{say:'Das ist der Nebel.'}),
    mc('🏆 Hauptquiz',PH('sun','Wie ist das Wetter?'),'Es ist sonnig.',['Es regnet.','Es schneit.','Es ist neblig.'],20,{say:'Es ist sonnig.'}),
    wr('🏆 Hauptquiz',PH('rain'),['Regen']),
    grad('🏆 Hauptquiz','Es ist kalt.',-10,45,0,10,'−10 bis 10 Grad 🥶'),
    phq('🏆 Hauptquiz','snowman','Wie ist das Wetter?','Es schneit.',['Es regnet.','Es ist sonnig.','Es ist neblig.']),
    banner('⭐','Bonus','2 Extra-Fragen'),
    mc('⭐ Bonus','🎄 „Weihnachten ist im _____.“','Dezember',['Juli','Mai','September'],20,{f1:'Weihnachten ist im Dezember. 🎄'}),
    mc('⭐ Bonus','„Heute ist Samstag. Morgen ist _____.“','Sonntag',['Montag','Freitag','Mittwoch'],20,{f1:'Morgen ist Sonntag.',say:'Heute ist Samstag. Morgen ist Sonntag.'}),
    {t:'miss',sg:'Fehleranalyse'},
    mc('🚪 Ausgang','Monat 5 = ?','Mai',['März','August','Juni'],15,{f1:'5 = Mai',say:'Mai'}),
    tf('🚪 Ausgang',PH('wind','„Es ist windig.“'),true,'✔ Es ist windig. 💨',15,{say:'Es ist windig.'}),
    mc('🚪 Ausgang',PH('weather','Was ist das?'),'das Wetter',['der Monat','die Wolke','der Winter'],15,{f1:'das Wetter 🌦️',say:'das Wetter'}),
    SCALE()]);
  return S;
}

const COL=[['rot','','#ef4444'],['blau','','#3b82f6'],['gelb','','#facc15'],['grün','','#22c55e'],['schwarz','','#111827'],['weiß','','#ffffff'],['grau','','#9ca3af'],['braun','','#92400e'],['violett','','#7c3aed']];
const colHex=n=>COL.find(c=>c[0]===n)[2];
function lesson2(){
  const S=[];const add=a=>a.forEach(x=>S.push(x));
  const what=(sg,pr,right,wrong,T)=>mc(sg,Object.assign(pr,{t2:'Was ist das?'}),right,wrong,T||20,{f1:right,say:right});
  const colQ=(n,wrong)=>mc('Block 4',SV('sq:'+colHex(n),'Welche Farbe?'),n,wrong,10,{f1:n,say:n,key:'Farbe: '+n});
  const D1=[['A','Max, es schneit! Es ist kalt. 🥶'],['M','Ich *ziehe* einen *Anorak* *an*. 🧥'],['A','Und die *Mütze*? Und der *Schal*? 🧣'],['M','Ja! Und die *Handschuhe* 🧤 und die *Stiefel*. 🥾']];
  const D2=[['E','Es ist heiß! ☀️ Ich ziehe ein *T-Shirt* 👕 und einen *Rock* an.'],['M','Ich ziehe eine *Hose* 👖 und *Sandalen* an. 👡'],['E','Und die *Sonnenbrille*! 🕶️'],['M','Und der *Hut*! 👒']];
  const D3=[['M','Ich fahre nach Izmir! ✈️ Mein *Koffer* ist fertig. 🧳'],['A','In Izmir regnet es. 🌧️ Nimm den *Regenschirm*! ☂️'],['M','Okay. Und die *Schuhe* 👟 und der *Pulli*.']];
  const D4=[['E','Die Sonne ☀️ ist *gelb*.'],['M','Der Schnee ❄️ ist *weiß*.'],['E','Die Wolke 🌧️ ist *grau*.'],['M','Und die Tomate 🍅 ist *rot*!'],['E','Der Frühling 🌿 ist *grün*.']];
  const D5=[['A','Es regnet. ☔ Was *brauchst* du?'],['M','Ich *brauche* einen Regenschirm. ☂️'],['E','Ich *trage* heute einen Pulli. Der Pulli ist blau. 💙'],['M','Im Winter ❄️ ziehe ich einen Anorak an. 🧥']];
  add([banner('🔁','Wiederholung','3 Fragen von gestern'),
    mc('🔁 Wiederholung',PH('rain','Wie ist das Wetter?'),'Es regnet.',['Es schneit.','Es ist sonnig.','Es ist windig.'],15,{say:'Es regnet.'}),
    grad('🔁 Wiederholung','Es ist warm.',-10,45,20,5,'15–25 Grad 🌤️',15),
    ordM('🔁 Wiederholung',['September','Oktober','November'])]);
  add(blk('b1',0,[
    ctx('Block 1','Es schneit!',D1),
    kph(D1,'scarf','Was ist das?','der Schal',['die Handschuhe','die Stiefel','die Mütze']),
    kph(D1,'gloves','Was ist das?','die Handschuhe',['der Schal','die Stiefel','der Anorak']),
    teach('Block 1','Die Kleidung · Winter ❄️',W([['svg:ph_clothes','die Kleidung'],['svg:ph_anorak','der Anorak'],['svg:ph_beanie_red','die Mütze'],['svg:ph_scarf','der Schal'],['svg:ph_gloves','der Handschuh'],['svg:ph_boots','die Stiefel'],['svg:ph_jacket','die Jacke']]),{pat:[['❄️ Ich ziehe einen Anorak an. 🧥','']],note:KORO+' Mit Bewegung: Mütze auf den Kopf, Schal um den Hals.'}),
    what('Block 1',PH('beanie_red'),'die Mütze',['der Schal','der Handschuh','der Anorak']),
    what('Block 1',PH('child_scarf'),'der Schal',['der Handschuh','die Stiefel','die Jacke']),
    what('Block 1',PH('jacket'),'die Jacke',['der Anorak','die Mütze','der Schal']),
    what('Block 1',PH('clothes'),'die Kleidung',['der Anorak','die Stiefel','das Wetter'])]));
  add(blk('b2',0,[
    ctx('Block 2','Es ist heiß!',D2),
    kph(D2,'sunglasses','Was ist das?','die Sonnenbrille',['der Hut','die Sandalen','die Hose']),
    Object.assign(mc('🔍 Entdecken','T-Shirt, Sandalen, Sonnenbrille … ☀️ Welche Jahreszeit?','Sommer',['Winter','Herbst'],25,{f1:'Es ist heiß. → Sommer ☀️',say:'Es ist heiß. Es ist Sommer.'}),{cx:D2}),
    teach('Block 2','Die Kleidung · Sommer ☀️',W([['svg:ph_tshirt_red','das T-Shirt'],['svg:ph_dress','das Kleid'],['svg:ph_skirt','der Rock'],['svg:ph_jeans','die Hose'],['svg:ph_sandals','die Sandalen'],['svg:ph_sunglasses','die Sonnenbrille','','Sonne + Brille'],['svg:ph_sunhat','der Hut']]),{note:KORO+' Dann fragen: „Winter oder Sommer?“'}),
    what('Block 2',PH('skirt'),'der Rock',['das Kleid','die Hose','das T-Shirt']),
    wr('Block 2',PH('jeans'),['Hose']),
    what('Block 2',PH('dress'),'das Kleid',['der Rock','die Hose','der Hut']),
    what('Block 2',PH('sunhat'),'der Hut',['die Sonnenbrille','die Sandalen','das Kleid'])]));
  add(blk('b3',1,[
    ctx('Block 3','Die Reise',D3),
    kph(D3,'umbrella','Was ist das?','der Regenschirm',['der Koffer','der Schuh','der Pulli']),
    teach('Block 3','Noch mehr',W([['svg:ph_sweater','der Pulli'],['svg:ph_sneaker','der Schuh'],['svg:ph_umbrella','der Regenschirm','','Regen + Schirm'],['svg:ph_suitcase','der Koffer']]),{note:KORO}),
    what('Block 3',PH('sweater'),'der Pulli',['die Jacke','das T-Shirt','der Anorak']),
    wr('Block 3',PH('sneaker'),['Schuh','Schuhe']),
    what('Block 3',PH('suitcase'),'der Koffer',['der Regenschirm','der Schuh','der Pulli'])]));
  add([banner('⚡','Mini-Quiz','6 schnelle Fragen · Punkte sammeln'),
    what('⚡ Mini-Quiz',PH('jacket'),'die Jacke',['der Anorak','die Mütze','das Kleid'],15),
    what('⚡ Mini-Quiz',PH('boots'),'die Stiefel',['die Sandalen','der Handschuh','der Schal']),
    tf('⚡ Mini-Quiz',PH('child_scarf','„Das ist ein Schal.“'),true,'✔ Das ist ein Schal. 🧣',15,{say:'Das ist ein Schal.'}),
    wr('⚡ Mini-Quiz',PH('gloves'),['Handschuh','Handschuhe']),
    what('⚡ Mini-Quiz',PH('sunhat'),'der Hut',['das Kleid','die Sandalen','die Sonnenbrille'],15),
    what('⚡ Mini-Quiz',PH('dress'),'das Kleid',['die Hose','der Hut','der Rock'],15),
    {t:'mola',sg:'Pause'}]);
  add(blk('b4',0,[
    ctx('Block 4','Welche Farbe?',D4),
    Object.assign(mc('🔍 Entdecken','„Der Schnee ❄️ ist _____.“','weiß',['gelb','rot','grau'],25,{f1:'Der Schnee ist weiß. ❄️',say:'Der Schnee ist weiß.'}),{cx:D4}),
    Object.assign(mc('🔍 Entdecken','„Die Sonne ☀️ ist _____.“','gelb',['weiß','grün','rot'],25,{f1:'Die Sonne ist gelb. ☀️',say:'Die Sonne ist gelb.'}),{cx:D4}),
    teach('Block 4','Die Farben',COL.map(c=>['svg:sq:'+c[2],c[0],'']).concat([['svg:sq:#a855f7','lila','= violett','bonus']]),{note:KORO+' Zeigt die Farbe im Klassenzimmer! 👉'}),
    colQ('rot',['blau','gelb','grün']),colQ('grün',['blau','gelb','schwarz']),colQ('grau',['braun','schwarz','weiß']),colQ('braun',['grau','schwarz','gelb']),colQ('violett',['blau','rot','grau']),
    pinS('Block 4','„Wo ist schwarz?“','col',60,30,9.5,'schwarz ⬛',15)]));
  add(blk('b5',0,[
    ctx('Block 5','Was brauchst du?',D5),
    Object.assign(mc('🔍 Entdecken','Es regnet. ☔ Max braucht _____.','einen Regenschirm',['eine Sonnenbrille','Sandalen'],25,{f1:'Ich brauche einen Regenschirm. ☂️',say:'Ich brauche einen Regenschirm.'}),{cx:D5}),
    teach('Block 5','Sätze',[['svg:ph_rain_umbrella','Ich brauche einen Regenschirm.',''],['svg:ph_child_scarf','Ich trage einen Schal.',''],['svg:ph_child_parka','Im Winter ziehe ich einen Anorak an.',''],['svg:ph_beanie_red','Die Mütze ist rot.','']],{note:KORO+' Lehrer: „Es ist kalt.“ → Klasse: „Ich ziehe … an.“'}),
    mc('Block 5','☀️ „Es ist heiß. Ich ziehe _____ an.“','Sandalen',['Stiefel','einen Anorak','einen Schal'],20,{f1:'Es ist heiß. Ich ziehe Sandalen an. 👡',say:'Es ist heiß. Ich ziehe Sandalen an.'}),
    ordS('Block 5',PH('child_parka'),['Im Winter','ziehe','ich','einen Anorak an'],35),
    mc('Block 5','🥶 „Es ist kalt. Ich brauche _____.“','eine Mütze',['Sandalen','eine Sonnenbrille','ein T-Shirt'],20,{f1:'Es ist kalt. Ich brauche eine Mütze.',say:'Es ist kalt. Ich brauche eine Mütze.'}),
    tf('Block 5',PH('beanie_red','„Die Mütze ist blau.“'),false,'✘ → Die Mütze ist rot.',15,{say:'Die Mütze ist rot.'})]));
  add([banner('🏆','Hauptquiz','12 Fragen · die letzten 4 von gestern'),
    mc('🏆 Hauptquiz',PH('tshirt_yellow','„Das T-Shirt ist …“'),'gelb',['rot','blau','grün'],20,{f1:'Das T-Shirt ist gelb.',say:'Das T-Shirt ist gelb.'}),
    what('🏆 Hauptquiz',PH('sandals'),'die Sandalen',['die Stiefel','der Schuh','der Handschuh']),
    what('🏆 Hauptquiz',PH('anorak'),'der Anorak',['der Schal','die Mütze','das Kleid'],15),
    ordS('🏆 Hauptquiz',PH('beanie_red'),['Die','Mütze','ist','rot']),
    mc('🏆 Hauptquiz',PH('jeans','„Die Hose ist …“'),'blau',['rot','gelb','schwarz'],20,{f1:'Die Hose ist blau.',say:'Die Hose ist blau.'}),
    what('🏆 Hauptquiz',PH('tshirt_red'),'das T-Shirt',['die Hose','der Rock','das Kleid']),
    tf('🏆 Hauptquiz','❄️ „Es schneit. Ich ziehe Sandalen an.“',false,'✘ → Es schneit. Ich ziehe Stiefel an. 🥾',15,{say:'Es schneit. Ich ziehe Stiefel an.'}),
    wr('🏆 Hauptquiz',PH('scarf'),['Schal']),
    mc('🏆 Hauptquiz','Monat 5 = ?','Mai',['März','August','Juni'],15,{f1:'5 = Mai',say:'Mai'}),
    grad('🏆 Hauptquiz','Es ist heiß.',0,45,35,5,'30–40 Grad 🥵',15),
    ordM('🏆 Hauptquiz',['Dezember','Januar','Februar']),
    mc('🏆 Hauptquiz',PH('snowfall','Wie ist das Wetter?'),'Es schneit.',['Es regnet.','Es ist windig.','Es ist neblig.'],15,{say:'Es schneit.'}),
    banner('⭐','Bonus','1 Extra-Frage'),
    mc('⭐ Bonus','„lila“ = ?','violett',['grün','braun','grau'],15,{f1:'lila = violett 🟣',say:'lila'}),
    {t:'miss',sg:'Fehleranalyse'},
    what('🚪 Ausgang',PH('beanie_red'),'die Mütze',['der Schal','der Anorak','der Handschuh'],15),
    tf('🚪 Ausgang',PH('tshirt_white','„Das T-Shirt ist weiß.“'),true,'✔ Das T-Shirt ist weiß.',10,{say:'Das T-Shirt ist weiß.'}),
    {t:'cloud',sg:'🚪 Ausgang',q:'Was trägst du im Winter? ❄️',g:'Schreib ein Wort ✍️',gs:'Schreib ein Wort ✍️',T:25},
    SCALE(),
    {t:'nps',sg:'🚪 Ausgang',q:'Wie war die Stunde? 👍',g:'0 · · · 10',gs:'0 · · · 10',lo:'👎',hi:'👍',T:15}]);
  return S;
}
QUIZZES.push(
  {id:'jahreszeiten-wetter',folder:'6',e:'🌦️',u:3,o:1,ul:'3. Ünite · Ders 1',n:'Jahreszeiten & Wetter',d:'Türkçesiz · resim + Almanca · mevsimler, aylar, günler, hava durumu · 40 dk',lesson:1,de:1,hw:'odev-6-u3-d1',topics:null,build:lesson1},
  {id:'kleidung-farben',folder:'6',e:'🧥',u:3,o:2,ul:'3. Ünite · Ders 2',n:'Kleidung & Farben',d:'Türkçesiz · resim + Almanca · giysiler ve renkler · 40 dk',lesson:1,de:1,hw:'odev-6-u3-d2',topics:null,build:lesson2});

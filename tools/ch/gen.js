// Emre-Geschichte resimlerini üretir: node tools/ch/gen.js  →  img/ch/*.svg
// Karakterler ve sahneler tools/ch/chars.js içinde. Resimlerde yazı yok; konuşma balonları sitede HTML olarak çizilir.
const fs=require('fs'),path=require('path');
const CHS=new Function(fs.readFileSync(path.join(__dirname,'chars.js'),'utf8')+';return CHS')();
const OUT=path.join(__dirname,'..','..','img','ch');
fs.mkdirSync(OUT,{recursive:true});
const wrap=(vb,inner)=>{const d=vb.split(' ');return `<svg xmlns="http://www.w3.org/2000/svg" width="${d[2]}" height="${d[3]}" viewBox="${vb}">${inner}</svg>\n`};
const put=(n,svg)=>fs.writeFileSync(path.join(OUT,n+'.svg'),svg);

// ---- portreler (100 × 100) ----
Object.keys(CHS.P).forEach(id=>put(id,wrap('0 0 100 100',CHS.portrait(id))));

// ---- jest kartları (100 × 100): üst beden, kollar görünür ----
const BGC={emre:'#fecaca',lena:'#bbf7d0',tim:'#fef08a',elif:'#fbcfe8'};
const fr=(id,x,y,k,o)=>`<g transform="translate(${x} ${y}) scale(${k*CHS.P[id].s})">${CHS.fig(id,o)}</g>`;
const card=(bg,inner)=>wrap('0 0 100 100',`<rect width="100" height="100" rx="14" fill="${bg}"/>${inner}`);
const G={
  'g-hallo':card(BGC.lena,fr('lena',46,150,1.05,{p:'wave',m:'open'})),
  'g-ichheisse':card(BGC.emre,fr('emre',50,150,1.05,{p:'chest',m:'open'})),
  'g-wieheisstdu':card(BGC.lena,fr('lena',40,150,1.05,{p:'point',m:'open'})+CHS.PR.q(76,34)),
  'g-freutmich':card('#fde68a',fr('emre',30,152,.9,{m:'smile'})+fr('lena',72,152,.9,{m:'open'})+'<text x="44" y="30" font-size="16">💛</text>'),
  'g-willkommen':card(BGC.lena,fr('lena',50,150,1.0,{p:'wave2',m:'open'})),
  'g-tschuess':card(BGC.emre,fr('emre',44,150,1.05,{p:'wave',m:'smile'})),
  'g-werbistdu':card(BGC.tim,fr('tim',40,138,1.2,{p:'point',m:'open'})+CHS.PR.q(76,34)),
  'g-ichbin':card(BGC.tim,fr('tim',50,138,1.2,{p:'chest',m:'open'})),
  'g-meinname':card(BGC.elif,fr('elif',50,128,1.4,{p:'chest',m:'open'})),
  'g-unddu':card(BGC.emre,fr('emre',40,150,1.05,{p:'point',m:'open'})+CHS.PR.q(76,34)),
  'g-ja':card('#dcfce7',fr('tim',46,138,1.2,{m:'open'})+'<circle cx="80" cy="24" r="14" fill="#22c55e" stroke="#1e293b" stroke-width="2.4"/><path d="M73 24 L78 30 L88 18" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'),
  'g-nein':card('#fee2e2',fr('emre',46,150,1.05,{p:'shrug',m:'wow'})+'<circle cx="82" cy="24" r="14" fill="#ef4444" stroke="#1e293b" stroke-width="2.4"/><path d="M76 18 L88 30 M88 18 L76 30" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')
};
Object.entries(G).forEach(([n,s])=>put(n,s));

// ---- hikâye kareleri (400 × 250) ----
const HOUSES=[['house',-20,'#fde68a','#dc2626'],['house',270,'#bfdbfe','#7c3aed']];
const S={
  // Konu 1 · Hikâye 1 · Ein neues Haus
  'k1a-1':{bg:'street',pr:HOUSES.concat([['box',150],['case',226,'#2563eb'],['case',264,'#f97316',34]]),ch:[['zeynep',60],['murat',114],['emre',170,{m:'wow'}],['elif',208,{p:'point',m:'wow'}],['lena',346,{p:'wave',m:'open'}]]},
  'k1a-2':{bg:'street',pr:[['house',-60,'#fde68a','#dc2626'],['fence',250,160]],ch:[['emre',130,{p:'wave',m:'open',s:1.25}],['lena',272,{p:'point',m:'open',s:1.25,f:-1}]]},
  'k1a-3':{bg:'street',pr:[['house',-60,'#fde68a','#dc2626'],['fence',250,160]],ch:[['emre',130,{p:'chest',m:'open',s:1.25}],['lena',272,{p:'wave2',m:'open',s:1.25}]]},
  'k1a-4':{bg:'street',pr:[['door',250,'#bfdbfe']],ch:[['anna',356,{p:'wave',m:'open'}],['lena',250,{p:'wave',m:'open',s:1.15}],['emre',110,{p:'wave',m:'smile',s:1.15}]]},
  // Konu 1 · Hikâye 2 · Wer bist du?
  'k1b-1':{bg:'garden',pr:[['fence',0,400],['tree',340],['ball',300,214]],ch:[['emre',120,{m:'smile',s:1.15,y:228}],['lena',60,{m:'smile',s:1.1,y:228}],['tim',260,{p:'point',m:'open',s:1.2,y:230,f:-1}]]},
  'k1b-2':{bg:'garden',pr:[['fence',0,400],['tree',340]],ch:[['emre',130,{p:'chest',m:'open',s:1.2,y:228}],['tim',262,{p:'chest',m:'open',s:1.25,y:230}]]},
  'k1b-3':{bg:'garden',pr:[['fence',0,400],['tree',340]],ch:[['emre',130,{p:'shrug',m:'wow',s:1.2,y:228}],['tim',262,{p:'think',m:'think',s:1.25,y:230}]],fx:[['q',286,92]]},
  'k1b-4':{bg:'garden',pr:[['fence',0,400],['tree',340]],ch:[['lena',60,{m:'open',s:1.1,y:228}],['emre',150,{m:'smile',s:1.2,y:228}],['tim',262,{p:'wave',m:'open',s:1.25,y:230}]],fx:[['bulb',300,96]]},
  'k1b-5':{bg:'garden',pr:[['fence',0,400],['tree',340]],ch:[['emre',90,{m:'smile',s:1.15,y:228}],['tim',190,{p:'point',m:'open',s:1.2,y:230}],['elif',290,{p:'chest',m:'open',s:1.3,y:230}]]}
};
Object.entries(S).forEach(([n,sc])=>put(n,CHS.scene(sc).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="400" height="250" ')+'\n'));
console.log('img/ch:',fs.readdirSync(OUT).length,'dosya');

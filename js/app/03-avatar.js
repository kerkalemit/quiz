// ===== Karakter (avatar) oluşturucu: özgün, parçalardan birleşen, yumuşak ışıklı "3D" çizim (Avatar 3.0: büyük parlak gözler, allıklı tombul yanaklar, hacimli saç) =====
// Kod: 14 parça "a.b.c…" → [ten, yüz, saç stili, saç rengi, göz, kaş, ağız, yüz süsü, aksesuar, kıyafet stili, kıyafet rengi, zemin, göz rengi, gözlük]
// Eski 12 parçalı kodlar okunurken çevrilir (eski aksesuar 1–3 = gözlükler → yeni gözlük parçasına taşınır).
// Ödül eşyaları (AV_REW'deki ac:/bg: anahtarları) kilitlidir; geri kalanı herkese açık.
const AV_N=[8,3,16,14,9,4,8,6,22,7,14,22,6,6];
const AV_SKIN=['#fdd9c0','#f4bd96','#e29e72','#c68350','#8f5634','#5e3a24','#fee5d6','#bb8862'];
const AV_HAIR=['#2b1d1a','#5a3825','#a0522d','#e0b050','#d1432f','#d9d9d9','#7c3aed','#2f80ed','#ec4899','#22c55e','#f5ecd7','#8b2d1a','#14b8a6','#f97316'];
const AV_CLO=['#ef4444','#f97316','#eab308','#22c55e','#06b6d4','#3b82f6','#8b5cf6','#ec4899','#1f2937','#f5f5f5','#84cc16','#f43f5e','#7c4a2d','#0f766e'];
const AV_IRIS=['#6b4226','#2b1d1a','#3b82f6','#16a34a','#b7791f','#64748b'];
const AV_BG=['#ff6b6b','#fdcb6e','#55efc4','#74b9ff','#a29bfe','#fd79a8','#00cec9','#fab1a0','#b2bec3','#ffeaa7',
  'radial-gradient(circle at 28% 30%,#fde68a 0 7%,transparent 8%),radial-gradient(circle at 72% 64%,#fff 0 5%,transparent 6%),#1e1b4b',
  'radial-gradient(circle,#fef3c7 0 22%,#fbbf24 58%,#d97706)',
  'linear-gradient(180deg,#ef4444,#f97316,#facc15,#22c55e,#3b82f6,#8b5cf6)',
  'radial-gradient(circle at 35% 40%,#c084fc 0 16%,transparent 42%),radial-gradient(circle at 70% 66%,#f472b6 0 10%,transparent 36%),#0f172a',
  'linear-gradient(160deg,#172554,#1e3a8a)','radial-gradient(circle,#7c3aed,#4c1d95)',
  'linear-gradient(135deg,#a78bfa,#f472b6)','linear-gradient(135deg,#38bdf8,#818cf8)','linear-gradient(135deg,#fde68a,#fb923c)',
  'linear-gradient(135deg,#86efac,#22d3ee)','linear-gradient(135deg,#fda4af,#fde68a)','linear-gradient(135deg,#334155,#0f172a)'];
const AV_BG2=[['#a78bfa','#f472b6'],['#38bdf8','#818cf8'],['#fde68a','#fb923c'],['#86efac','#22d3ee'],['#fda4af','#fde68a'],['#334155','#0f172a']];   // 16–21
function avParse(s){
  if(typeof s!=='string')return null;
  const a=s.split('.').map(Number);
  if(a.length===12){a.push(0,0);if(a[8]>=1&&a[8]<=3){a[13]=a[8];a[8]=0}}   // eski kod
  if(a.length!==14||a.some((v,i)=>!Number.isInteger(v)||v<0||v>=AV_N[i]))return null;
  return a;
}
const avPub=k=>{const o=[];for(let i=0;i<AV_N[k];i++)if(!avKey(k,i))o.push(i);return o};
// rastgele: herkese açık seçeneklerden; gözlük, takı ve yüz süsü her seferinde gelmesin
const avRandom=()=>AV_N.map((n,k)=>{const o=avPub(k),r=Math.random();if((k===13&&r<.7)||(k===8&&r<.45)||(k===7&&r<.5))return 0;const q=k===2?o.filter(v=>v):o;return q[Math.floor(Math.random()*q.length)]});
function avSh(h,f){
  const n=parseInt(h.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;
  const t=f<0?0:255,p=Math.abs(f);
  r=Math.round(r+(t-r)*p);g=Math.round(g+(t-g)*p);b=Math.round(b+(t-b)*p);
  return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);
}
// zemin: düz renkler yumuşak ışıklı + bokeh daireleri; 10–15 ödül zeminleri; 16–21 iki renkli geçişler. "§" = bu çizime özel kimlik öneki
function avBgSVG(b){
  const R=f=>`<rect x="-20" y="-20" width="140" height="140" fill="${f}"/>`;
  const st=(x,y,r,c)=>`<path d="M${x} ${y-r}L${x+r*.3} ${y-r*.3}L${x+r} ${y}L${x+r*.3} ${y+r*.3}L${x} ${y+r}L${x-r*.3} ${y+r*.3}L${x-r} ${y}L${x-r*.3} ${y-r*.3}Z" fill="${c}"/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const bkd='<radialGradient id="§bk"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".82" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>';
  const bok=(o)=>`<g opacity="${(o||1)*.75}"><circle cx="19" cy="17" r="15" fill="url(#§bk)"/><circle cx="85" cy="27" r="8.5" fill="url(#§bk)" opacity=".8"/><circle cx="9" cy="72" r="8" fill="url(#§bk)" opacity=".6"/><circle cx="90" cy="80" r="11" fill="url(#§bk)" opacity=".5"/><circle cx="68" cy="8" r="5" fill="url(#§bk)" opacity=".6"/></g>`;
  if(b<10){const c=AV_BG[b];return `<defs><radialGradient id="§bg" cx="32%" cy="26%" r="88%"><stop offset="0" stop-color="${avSh(c,.3)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${avSh(c,-.2)}"/></radialGradient>${bkd}</defs>`+R('url(#§bg)')+bok()}
  if(b>=16){const g=AV_BG2[b-16]||AV_BG2[0];return `<defs><linearGradient id="§bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${avSh(g[0],.12)}"/><stop offset="1" stop-color="${g[1]}"/></linearGradient>${bkd}</defs>`+R('url(#§bg)')+bok(b===21?.5:1)}
  if(b===14)return `<defs><radialGradient id="§bg" cx="30%" cy="20%" r="90%"><stop offset="0" stop-color="#2a3a7a"/><stop offset="1" stop-color="#131d47"/></radialGradient></defs>`+R('url(#§bg)')+`<path d="M94 4 L32 22" stroke="#fde68a" stroke-width="7" stroke-linecap="round" opacity=".2"/><path d="M94 4 L42 19" stroke="#fde68a" stroke-width="3.5" stroke-linecap="round" opacity=".5"/>`+st(22,24,8,'#fde047')+st(82,70,3,'#fff')+st(12,16,3,'#fff')+dot(18,82,1.2,'#fff')+dot(66,14,1.2,'#fde68a')+dot(88,46,1,'#fff');
  if(b===15){let o=`<defs><radialGradient id="§bg" cx="35%" cy="30%" r="85%"><stop offset="0" stop-color="#6d32c9"/><stop offset="1" stop-color="#3b1680"/></radialGradient></defs>`+R('url(#§bg)');[[12,14,4],[30,8,2.6],[52,6,2.4],[76,10,4.4],[90,30,2.6],[10,44,3],[90,58,3.6],[14,74,3.4],[86,86,2.4],[72,90,2],[24,92,2.4]].forEach(a=>{o+=st(a[0],a[1],a[2],a[2]>3?'#fde047':'#fff7cc')});return o}
  if(b===10)return `<defs><radialGradient id="§bg" cx="35%" cy="25%" r="90%"><stop offset="0" stop-color="#2e2a6e"/><stop offset="1" stop-color="#15123a"/></radialGradient></defs>`+R('url(#§bg)')+st(14,16,5,'#fde68a')+st(85,20,4,'#fff')+st(89,62,3,'#fde68a')+st(10,60,3.5,'#fff')+dot(27,30,1.2,'#fff')+dot(76,8,1.2,'#fff')+dot(70,28,1,'#fde68a')+dot(35,7,1,'#fff')+dot(92,40,1,'#fff');
  if(b===11){let s=R('#f59e0b');for(let i=0;i<12;i++){const a=i*Math.PI/6,a2=a+Math.PI/12;s+=`<path d="M50 46L${(50+90*Math.cos(a)).toFixed(1)} ${(46+90*Math.sin(a)).toFixed(1)}L${(50+90*Math.cos(a2)).toFixed(1)} ${(46+90*Math.sin(a2)).toFixed(1)}Z" fill="#fcd34d" opacity=".75"/>`}return s+`<defs><radialGradient id="§bg"><stop offset="0" stop-color="#fff7d6" stop-opacity=".9"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient></defs>`+dot(50,44,40,'url(#§bg)')}
  if(b===12){let s=R('#e0f2fe');['#ef4444','#f97316','#facc15','#22c55e','#3b82f6','#8b5cf6'].forEach((c,i)=>{const r=80-i*6;s+=`<path d="M${50-r} 104 A${r} ${r} 0 0 1 ${50+r} 104" fill="none" stroke="${c}" stroke-width="6.2"/>`});return s+`<path d="M-30 104 A80 80 0 0 1 130 104" fill="none" stroke="#fff" stroke-width="1.4" opacity=".35"/>`}
  return R('#0f172a')+`<ellipse cx="30" cy="30" rx="36" ry="17" fill="#7c3aed" opacity=".6" transform="rotate(-25 30 30)"/><ellipse cx="76" cy="62" rx="27" ry="12" fill="#db2777" opacity=".5" transform="rotate(-25 76 62)"/>`+dot(16,52,1.1,'#fff')+dot(82,18,1.3,'#fff')+dot(62,10,.9,'#fff')+dot(40,72,.9,'#fff')+st(86,40,3,'#fff')+st(20,14,2.6,'#fde68a');
}
const AV_CACHE=new Map();let AVU=0;
// Çizim önbellekte "§" ile durur; her kullanımda yeni bir kimlik öneki alır (aynı sayfadaki avatarların geçişleri karışmasın).
function avSVG(a,vb){
  const key=a.join('.')+'|'+(vb||'');
  let s=AV_CACHE.get(key);
  if(!s){s=avDraw(a,vb);AV_CACHE.set(key,s)}
  const u='a'+(++AVU).toString(36);
  return s.replace(/§/g,u);
}
// Avatar 3.0: büyük kafa, iri parlak gözler (göz kapağı çizgisiyle), tombul yanak + allık, kulaklar, düğme burun,
// hacimli ve parlak saçlar, kaburgalı yakalar. Kodlar 2.0 ile aynı; yalnız çizim değişti (öğrencilerin seçimleri korunur).
function avDraw(a,vb){
  const [sk,fc,hs,hc,ey,br,mo,ex,ac,ss,sc,bg,ir,gl]=a.length===14?a:a.concat([0,0]);
  const lt=(c,p)=>avSh(c,p),dk=(c,p)=>avSh(c,-p);
  const mix=(x,y,t)=>{const p=parseInt(x.slice(1),16),q=parseInt(y.slice(1),16),f=(sh)=>Math.round(((p>>sh)&255)*(1-t)+((q>>sh)&255)*t);return '#'+((1<<24)+(f(16)<<16)+(f(8)<<8)+f(0)).toString(16).slice(1)};
  const skin=AV_SKIN[sk],hair=AV_HAIR[hc],hd=dk(hair,.4),clo=AV_CLO[sc],cld=dk(clo,.2),iris=AV_IRIS[ir]||AV_IRIS[0],ink='#2b1915',mc='#8b3a3e',mi='#6b1b27',tg='#ee7f8e';
  const darkSk=sk===4||sk===5,lightH=hc===3||hc===5||hc===10;
  const P=(d,f,x)=>`<path d="${d}" fill="${f}"${x||''}/>`;
  const L=(d,c,w,x)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x||''}/>`;
  const C=(x,y,r,f,o)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${o||''}/>`;
  const E=(x,y,rx,ry,f,o)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${o||''}/>`;
  const op=o=>` opacity="${o}"`,clip=(id,x)=>`<g clip-path="url(#§${id})">${x}</g>`;
  const WS='url(#§ws)',SK='url(#§sk)',HR='url(#§hr)',HB='url(#§hb)',CU='url(#§cu)',CL='url(#§cl)',GD='url(#§gd)',HL='url(#§hl)',SH='url(#§sh)',BL='url(#§bl)';
  const sp=(x,y,r,f,o)=>P(`M${x} ${y-r}L${x+r*.32} ${y-r*.3}L${x+r} ${y}L${x+r*.32} ${y+r*.3}L${x} ${y+r}L${x-r*.32} ${y+r*.3}L${x-r} ${y}L${x-r*.32} ${y-r*.3}Z`,f,o);
  const star5=(x,y,r,f,o)=>{let d='';for(let i=0;i<10;i++){const t=-Math.PI/2+i*Math.PI/5,q=i%2?r*.47:r;d+=(i?'L':'M')+(x+q*Math.cos(t)).toFixed(2)+' '+(y+q*Math.sin(t)).toFixed(2)}return P(d+'Z',f,o)};
  const FACE=['M50 20 C64.4 20 74.4 30 74.8 45 C75.2 56.4 71.6 65.4 63.6 70.2 C59.6 72.6 54.8 73.4 50 73.4 C45.2 73.4 40.4 72.6 36.4 70.2 C28.4 65.4 24.8 56.4 25.2 45 C25.6 30 35.6 20 50 20Z',
    'M50 19.4 C63.4 19.4 72.8 30 72.8 45.4 C72.8 58.6 67 68.8 58 72.6 C55.4 73.8 52.8 74.4 50 74.4 C47.2 74.4 44.6 73.8 42 72.6 C33 68.8 27.2 58.6 27.2 45.4 C27.2 30 36.6 19.4 50 19.4Z',
    'M50 20 C65 20 74.8 29 74.8 44.4 C74.8 55.6 73.4 63.6 67.6 68.6 C62.6 72.6 56.4 73.6 50 73.6 C43.6 73.6 37.4 72.6 32.4 68.6 C26.6 63.6 25.2 55.6 25.2 44.4 C25.2 29 35 20 50 20Z'];
  const face=FACE[fc]||FACE[0],BODY='M11 104 L11 100 C12 88.4 22.4 81.6 37.4 80 L62.6 80 C77.6 81.6 88 88.4 89 100 L89 104Z';
  const HT='<g transform="translate(6 6) scale(.88)">';   // kafa biraz küçük ve yukarıda: gövde daha görünür (kafa koordinatları 0–100)
  const EY=50,EL=40,ER=60;
  const defs=`<defs>
<radialGradient id="§sk" cx="40%" cy="34%" r="72%"><stop offset="0" stop-color="${lt(skin,.16)}"/><stop offset=".48" stop-color="${skin}"/><stop offset=".84" stop-color="${mix(dk(skin,.1),'#c2410c',.06)}"/><stop offset="1" stop-color="${mix(dk(skin,.22),'#c2410c',.1)}"/></radialGradient>
<linearGradient id="§hr" x1=".25" y1="0" x2=".45" y2="1"><stop offset="0" stop-color="${lt(hair,.3)}"/><stop offset=".5" stop-color="${hair}"/><stop offset="1" stop-color="${dk(hair,.34)}"/></linearGradient>
<linearGradient id="§hb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dk(hair,.08)}"/><stop offset="1" stop-color="${dk(hair,.42)}"/></linearGradient>
<radialGradient id="§cu" cx="36%" cy="30%" r="72%"><stop offset="0" stop-color="${lt(hair,.45)}"/><stop offset=".5" stop-color="${hair}"/><stop offset="1" stop-color="${dk(hair,.48)}"/></radialGradient>
<linearGradient id="§cl" x1=".15" y1="0" x2=".55" y2="1"><stop offset="0" stop-color="${lt(clo,.26)}"/><stop offset=".55" stop-color="${clo}"/><stop offset="1" stop-color="${dk(clo,.3)}"/></linearGradient>
<radialGradient id="§ir" cx="50%" cy="78%" r="78%"><stop offset="0" stop-color="${lt(iris,.5)}"/><stop offset=".45" stop-color="${iris}"/><stop offset="1" stop-color="${dk(iris,.62)}"/></radialGradient>
<linearGradient id="§gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fef3a0"/><stop offset=".5" stop-color="#facc15"/><stop offset="1" stop-color="#c2800a"/></linearGradient>
<linearGradient id="§sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4b5563"/><stop offset="1" stop-color="#0b1220"/></linearGradient>
<radialGradient id="§ws"><stop offset="0" stop-color="${mix(dk(skin,.25),'#c2410c',.22)}" stop-opacity=".55"/><stop offset=".6" stop-color="${mix(dk(skin,.25),'#c2410c',.22)}" stop-opacity=".2"/><stop offset="1" stop-color="${mix(dk(skin,.25),'#c2410c',.22)}" stop-opacity="0"/></radialGradient>
<radialGradient id="§hl"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="§sh"><stop offset="0" stop-color="#3a1a10" stop-opacity=".4"/><stop offset=".6" stop-color="#3a1a10" stop-opacity=".15"/><stop offset="1" stop-color="#3a1a10" stop-opacity="0"/></radialGradient>
<radialGradient id="§bl"><stop offset="0" stop-color="${darkSk?'#e8506c':'#ff6a84'}" stop-opacity="${darkSk?.5:.62}"/><stop offset="1" stop-color="#ff7088" stop-opacity="0"/></radialGradient>
<clipPath id="§fc"><path d="${face}"/></clipPath><clipPath id="§bd"><path d="${BODY}"/></clipPath>
<clipPath id="§el"><ellipse cx="${EL}" cy="${EY}" rx="4.6" ry="5.1"/></clipPath><clipPath id="§er"><ellipse cx="${ER}" cy="${EY}" rx="4.6" ry="5.1"/></clipPath>
</defs>`;
  let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb||'0 0 100 100'}" class="avsvg" preserveAspectRatio="xMidYMid slice">${defs}${avBgSVG(bg)}`;
  const shine=(d,w,o)=>L(d,'#fff',w||2.4,op(o||.35));
  const n2=v=>+(+v).toFixed(2),curl=(x,y,r)=>{x=+x;y=+y;return C(n2(x),n2(y),r,CU)+L(`M${n2(x-r*.5)} ${n2(y-r*.05)} Q${n2(x-r*.1)} ${n2(y-r*.62)} ${n2(x+r*.45)} ${n2(y-r*.2)}`,lt(hair,.5),n2(r*.2),op(.35))};
  // ---------------- arka saç (başın arkasında) ----------------
  s+=HT;
  const BH={
    3:'M22 48 C17.4 20 33 11.4 50 11.4 C67 11.4 82.6 20 78 48 C78.6 63 79.6 77 83.6 92 L16.4 92 C20.4 77 21.4 63 22 48Z',
    11:'M22 48 C17.4 20 33 11.4 50 11.4 C67 11.4 82.6 20 78 48 C82 56 77 63 81.4 70.6 C85.4 77.6 79.6 84 83.6 92 L16.4 92 C20.4 84 14.6 77.6 18.6 70.6 C23 63 18 56 22 48Z',
    9:'M22.2 46 C18.4 18 34 11.4 50 11.4 C66 11.4 81.6 18 77.8 46 C78.8 56 79.4 63.4 77 69.6 C68 73 32 73 23 69.6 C20.6 63.4 21.2 56 22.2 46Z',
    15:'M22.6 47 C18.8 19 34 11.6 50 11.6 C66 11.6 81.2 19 77.4 47 C78 55 77.6 61.6 75.2 66.6 C66 69.6 34 69.6 24.8 66.6 C22.4 61.6 22 55 22.6 47Z'};
  if(BH[hs]){s+=P(BH[hs],HB);if(hs===3||hs===11)s+=L('M24 60 Q22 74 20 88 M76 60 Q78 74 80 88',hd,.8,op(.35))+E(21,66,2.6,13,HL,op(.35))}
  if(hs===4)s+=P('M70.4 27.4 C83.6 24 91.4 37.4 87.6 52 C85.6 60.4 81 67 76.4 70 C79.6 60.4 79.6 47.6 71.6 39.4Z',HR)+L('M79 34 Q86 44 82 60',hd,.8,op(.4))+L('M76 31 Q84 34 85.6 46',lt(hair,.5),1.6,op(.45))+E(73,31.4,3.4,3.8,clo)+E(72.2,30.4,1.2,1.4,'#fff',op(.5));
  if(hs===7)s+=curl(29.4,16.6,9.4)+curl(70.6,16.6,9.4)+L('M24 16 Q29 10 35 15 Q31 20 27 17 M76 16 Q71 10 65 15 Q69 20 73 17',hd,.8,op(.4));
  if(hs===12)s+=curl(50,10.4,9.8)+L('M44 10 Q50 3 56 9 Q52 14 48 11',hd,.8,op(.4))+`<rect x="41.6" y="16.6" width="16.8" height="3.6" rx="1.8" fill="${clo}"/>`;
  if(hs===8){s+=C(50,33,27.5,HB);for(let i=0;i<14;i++){const t=(i/14)*Math.PI*2-Math.PI/2;if(Math.sin(t)>.55)continue;s+=curl((50+25*Math.cos(t)).toFixed(1),(33+24*Math.sin(t)).toFixed(1),8.4)}}
  if(hs===2)s+=[[23.6,43.4,5.8],[76.4,43.4,5.8],[23,51.4,4.8],[77,51.4,4.8],[29.4,16,6],[70.6,16,6],[50,11.6,6.2],[39.6,12.4,5.6],[60.4,12.4,5.6]].map(c=>curl(c[0],c[1],c[2])).join('');
  s+='</g><g transform="translate(0 -2.2)">';
  // ---------------- boyun + gövde (gövde koordinatları; kısa boyun için 2.2 yukarıda) ----------------
  if(ss===2)s+=P('M29.8 86 C28.2 72.4 71.8 72.4 70.2 86 L64.6 86.6 C60.8 79.4 39.2 79.4 35.4 86.6Z',dk(clo,.12));   // kapşon (boynun arkasında)
  s+=P('M42.6 60 L57.4 60 L58 81.6 Q50 85.6 42 81.6Z',dk(skin,.1))+P('M42.6 60 L57.4 60 L58 81.6 Q50 85.6 42 81.6Z',mix(dk(skin,.3),'#c2410c',.2),op(.18));
  s+=P(BODY,CL);
  s+=clip('bd',E(26,85,17,7,HL,op(.5)+' transform="rotate(-18 26 85)"')+E(77,95,14,10,SH,op(.55))+L('M24.6 91 Q26 95.4 25.4 100.4 M75.4 91 Q74 95.4 74.6 100.4',dk(clo,.3),.8,op(.45))
    +(ss===3?[87.6,93.4,99.2].map(y=>L(`M6 ${y} Q50 ${y-3.2} 94 ${y}`,lt(clo,.6),3,op(.95))).join(''):''));
  const crew=()=>L('M39.6 80.2 Q50 88.6 60.4 80.2',cld,3.4)+L('M40 81.7 Q50 90 60 81.7',dk(clo,.38),.55,op(.5))+[42.2,45,47.6,50,52.4,55,57.8].map(x=>{const y=81.2+Math.sin((x-39.6)/20.8*Math.PI)*5.6;return L(`M${x} ${(y-1.3).toFixed(1)} L${x} ${(y+1.3).toFixed(1)}`,dk(clo,.32),.42,op(.55))}).join('');
  if(ss===0||ss===3||ss===6)s+=crew();
  if(ss===1)s+=P('M42.6 70.4 Q50 73 57.4 70.4 L58.6 81.2 Q50 86.2 41.4 81.2Z',cld)+[73.2,75.6,78,80.4].map(y=>L(`M42.2 ${y} Q50 ${y+2.6} 57.8 ${y}`,dk(clo,.36),.5,op(.5))).join('')+L('M43.2 71.8 Q50 74.2 56.8 71.8',lt(clo,.3),.8,op(.6));
  if(ss===2)s+=P('M37.6 80 Q50 92.4 62.4 80 L60.6 82.6 Q50 95.4 39.4 82.6Z',dk(clo,.32),op(.55))+L('M46 86.4 Q45.4 91.6 46.2 96.4 M54 86.4 Q54.6 91.6 53.8 96.4','#fff',1.2)+E(46.2,97.4,1,1.5,'#e5e7eb')+E(53.8,97.4,1,1.5,'#e5e7eb')+L('M35.6 86.4 Q50 96.4 64.4 86.4',lt(clo,.2),.7,op(.4));
  if(ss===4)s+=crew()+P('M39.8 79.6 L50 85.6 L42.6 91.6 Q39.2 85.6 39.8 79.6Z','#fff')+P('M60.2 79.6 L50 85.6 L57.4 91.6 Q60.8 85.6 60.2 79.6Z','#f8fafc')+L('M39.8 79.6 L50 85.6 L60.2 79.6',dk(clo,.35),.7,op(.4))+E(44.6,88.4,2.8,1.3,SH,op(.4))+E(55.4,88.4,2.8,1.3,SH,op(.4));
  if(ss===5)s+=P('M41 79.6 L50 100 L59 79.6Z','#f8fafc')+P('M41 79.6 L46 100 L37.4 100 Q37 88.4 41 79.6Z',dk(clo,.16))+P('M59 79.6 L54 100 L62.6 100 Q63 88.4 59 79.6Z',dk(clo,.16))+L('M41 79.6 L46 100 M59 79.6 L54 100',dk(clo,.38),.8)+P('M44.8 79.8 L50 84.6 L55.2 79.8 Q50 82 44.8 79.8Z','#e5e7eb')+C(50,92.4,.9,'#cbd5e1')+C(50,97,.9,'#cbd5e1');
  if(ss===6)s+=`<text x="50.6" y="98.8" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-weight="900" font-size="13" fill="${dk(clo,.4)}" opacity=".5">7</text><text x="50" y="98.2" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-weight="900" font-size="13" fill="#fff">7</text>`;
  if(ac===17)s+=P('M41.6 80.4 L46.8 90.4 L50 86.6 L53.2 90.4 L58.4 80.4 L54.4 80.4 L50 85 L45.6 80.4Z','#2563eb')+L('M43.4 81 L47.2 88.2','#fff',.8,op(.4))+C(50,92.8,6.4,GD,' stroke="#b45309" stroke-width="1.2"')+star5(50,93,3.9,'#fff7cc')+L('M46 89.8 Q47.3 88.2 49.4 87.8','#fff',.9,op(.7));
  s+='</g>'+E(50,70.6,10.4,4.6,SH,op(.8));   // çene gölgesi (boyunda)
  s+=HT;
  // ---------------- örgüler (omuzların önünde, kafanın arkasında) ----------------
  if(hs===13){const brd=x=>{let o='';for(let i=0;i<7;i++){const y=52+i*4.6;o+=E(n2(x-1.4),n2(y),2.9,4.2,CU,` transform="rotate(34 ${n2(x-1.4)} ${n2(y)})"`)+E(n2(x+1.4),n2(y+2.3),2.9,4.2,CU,` transform="rotate(-34 ${n2(x+1.4)} ${n2(y+2.3)})"`)}return o+E(x,86.8,3.1,1.9,'#f472b6')+E(n2(x-.9),86.2,1,.55,'#fff',op(.5))+P(`M${n2(x-2.6)} 87.6 Q${x} 94.6 ${n2(x+2.6)} 87.6Z`,HR)};s+=brd(24.4)+brd(75.6)}
  // ---------------- kulaklar + kafa ----------------
  const ear=(x,d)=>E(x,52.6,5,6.4,SK)+E(x+d*.8,52.8,2.1,3.6,mix(dk(skin,.16),'#c2410c',.15),op(.75))+E(x-d*.9,50.6,1.1,2.2,lt(skin,.25),op(.6));
  s+=ear(25,1)+ear(75,-1);
  s+=P(face,SK);
  s+=clip('fc',E(72,55,9,23,WS,op(.8))+E(50,76,24,8,WS,op(.8))+E(28.4,58,4,10,WS,op(.35))+E(41.4,32,13,8,HL,op(.32))+E(33.6,59.6,4.4,3,HL,op(.35))+E(29,44,2.6,9,HL,op(.18)));
  // allık her zaman (yumuşak); yüz süsü 2 = belirgin allık
  s+=E(35,58.4,6.8,4.6,BL,op(ex===2?1:.8))+E(65,58.4,6.8,4.6,BL,op(ex===2?1:.8))+(ex===2?E(35,58.4,4,2.8,BL)+E(65,58.4,4,2.8,BL):'');
  if(ex===1)s+=[[33.4,57],[36.4,58.8],[39.2,56.6],[35.6,55.4],[60.8,56.6],[63.6,58.8],[66.6,57],[64.4,55.4]].map(p=>C(p[0],p[1],.7,dk(skin,.34),op(.75))).join('');
  if(ex===3)s+=star5(66,59.6,4.2,GD,' stroke="#c2800a" stroke-width=".5"')+L('M64.6 57.6 L65.6 57','#fff',.7,op(.7));
  if(ex===4)s+=C(61.6,63.6,.85,dk(skin,.55));
  if(ex===5)s+=`<g transform="rotate(-25 34.6 59)"><rect x="28.6" y="56.6" width="12" height="5" rx="2.5" fill="#fcd9b6" stroke="#e0a878" stroke-width=".5"/><rect x="32.6" y="56.6" width="4" height="5" fill="#f3c39b"/><circle cx="33.6" cy="58.1" r=".35" fill="#c98c5a"/><circle cx="35.6" cy="60.1" r=".35" fill="#c98c5a"/></g>`;
  // ---------------- burun ----------------
  s+=E(50.8,58.8,3.6,2.1,SH,op(.85))+E(50,57.5,2.7,2.1,lt(skin,.03))+E(49.3,56.6,1.2,.8,'#fff',op(.6));
  // ---------------- ağız ----------------
  const om=(d,teeth,tongue)=>`<clipPath id="§mo"><path d="${d}"/></clipPath>`+P(d,mi)+clip('mo',(teeth?P(teeth,'#fff'):'')+(tongue?E(tongue[0],tongue[1],tongue[2],tongue[3],tg):''));
  if(mo===0)s+=L('M45.2 62.6 Q50 66.8 54.8 62.6',mc,1.5)+L('M44.6 62.2 Q45.2 62.4 45.4 63',mc,.9,op(.7))+L('M55.4 62.2 Q54.8 62.4 54.6 63',mc,.9,op(.7))+E(50,67,2.2,.7,SH,op(.35));
  if(mo===1)s+=om('M44 61.8 Q50 62.8 56 61.8 C55.8 66.6 53.4 69.4 50 69.4 C46.6 69.4 44.2 66.6 44 61.8Z','M43 61 H57 V63.4 Q50 64.8 43 63.4Z',[50,68.8,3.8,2.6]);
  if(mo===2)s+=L('M44.6 63.6 Q50.6 66.4 56.2 61.2',mc,1.8)+L('M56.4 60.6 Q57.6 61.2 57.4 62.6',mc,1,op(.6));
  if(mo===3)s+=L('M45.4 63.6 Q50 64.6 54.6 63.6',mc,1.8);
  if(mo===4)s+=P('M47.2 63.4 V67.4 a2.8 2.8 0 0 0 5.6 0 V63.4Z',tg)+L('M50 64.4 V67.6',dk(tg,.25),.7)+L('M43.8 62.2 Q50 66.6 56.2 62.2',mc,1.8);
  if(mo===5)s+=om('M50 60.8 C52.4 60.8 53.2 63 53.2 64.4 C53.2 66.4 51.8 67.6 50 67.6 C48.2 67.6 46.8 66.4 46.8 64.4 C46.8 63 47.6 60.8 50 60.8Z','',[50,67,2.2,1.6]);
  if(mo===6)s+=om('M43 61.4 Q50 62.6 57 61.4 Q56.4 69.4 50 69.4 Q43.6 69.4 43 61.4Z','M42 60.6 H58 V64.2 Q50 65.8 42 64.2Z',[50,69.2,3.6,2.2]);
  if(mo===7)s+=L('M45 62.6 Q47.5 65.8 50 63.2 Q52.5 65.8 55 62.6',mc,1.6);
  // ---------------- gözler ----------------
  const tr=(x,m)=>` transform="translate(${x} ${EY})${m?' scale(-1 1)':''}"`;
  const lid=(x,m)=>P('M4.8 -1.4 C4.5 -4.1 2.6 -5.7 0 -5.7 C-2.8 -5.7 -4.8 -4 -5.2 -1.4 L-6 -2.2 C-5.9 -1.3 -5.5 -.4 -4.9 .1 C-4.5 -3.4 -2.6 -5 0 -5 C2.4 -5 4.1 -3.6 4.8 -1.4Z',ink,tr(x,m));
  const lash=(x,m)=>`<g${tr(x,m)}>${L('M-5 -2.6 L-7.2 -4.2',ink,.9)+L('M-3.8 -4.4 L-5.2 -6.6',ink,.9)+L('M-1.8 -5.5 L-2.4 -7.6',ink,.8)}</g>`;
  const low=x=>'';
  const glint=x=>C(x+1.55,EY-1.35,1.45,'#fff')+C(x-1.25,EY+2.15,.62,'#fff',op(.9));
  const open=(x,m)=>E(x,EY,4.6,5.1,'#fdfcfb')+clip(m?'er':'el',E(x+.1,EY+.3,4.3,4.85,'url(#§ir)')+E(x+.1,EY+.7,2.1,2.4,ink)+E(x,EY-4.8,6,2.6,SH,op(.55)))+glint(x)+lid(x,m);
  const happy=(x,m)=>P('M-5 1.6 C-4 -3.6 4 -3.6 5 1.6 C3.7 -1.4 -3.7 -1.4 -5 1.6Z',ink,tr(x,m))+L('M-4.8 1.1 L-6.4 .2',ink,.9,tr(x,m));
  const cover=(x,m,d)=>clip(m?'er':'el',P(d,dk(skin,.03)));
  const eye=(x,m)=>{
    if(ey===0)return E(x,EY+.5,2.7,3.2,ink)+E(x+.2,EY+1.5,1.6,1.6,dk(iris,.1),op(.55))+C(x+1,EY-.5,.95,'#fff')+C(x-.8,EY+1.8,.42,'#fff',op(.85));
    if(ey===1)return open(x,m);
    if(ey===2)return open(x,m)+cover(x,m,`M${x-6} ${EY-6} H${x+6} V${EY+.8} Q${x} ${EY-.5} ${x-6} ${EY+.8}Z`)+L(`M${x-5.1} ${EY+.7} Q${x} ${EY-1} ${x+5.1} ${EY+.7}`,ink,1.3);
    if(ey===3)return happy(x,m);
    if(ey===4)return m?happy(x,m):open(x,m);
    if(ey===5)return star5(x,EY,5.8,GD,' stroke="#b45309" stroke-width=".6" stroke-linejoin="round"')+C(x-1.6,EY-1.8,1.1,'#fff',op(.85))+C(x+2,EY+1.6,.5,'#fff',op(.7));
    if(ey===6)return E(x,EY,4.8,5.6,'#fdfcfb')+E(x+.15,EY+.3,4.3,5.3,'url(#§ir)')+E(x+.15,EY+.9,2.2,3,ink,op(.9))+C(x+1.7,EY-1.9,1.75,'#fff')+C(x-1.4,EY+2.6,.85,'#fff')+C(x+1.8,EY+2.2,.45,'#fff',op(.8))+`<g transform="translate(${x} ${EY-.6}) scale(1.06 1.1) translate(${-x} ${-EY})">${lid(x,m)}</g>`;
    if(ey===7)return open(x,m)+lash(x,m);
    const d=m?`M${x-6} ${EY-6} H${x+6} V${EY-4} L${x-6} ${EY-1}Z`:`M${x-6} ${EY-6} H${x+6} V${EY-1} L${x-6} ${EY-4}Z`;
    return open(x,m)+cover(x,m,d)+L(m?`M${x-5.2} ${EY-.9} L${x+5.2} ${EY-4.1}`:`M${x-5.2} ${EY-4.1} L${x+5.2} ${EY-.9}`,ink,1.5);
  };
  s+=eye(EL,0)+eye(ER,1);
  // ---------------- kaşlar ----------------
  if(br){const w=[0,1.6,2.7,1.7][br],c=lightH?dk(hair,.36):dk(hair,.3);s+=L('M35.4 41.8 Q39.4 38.8 44.4 40.2',c,w)+L(br===3?'M55.6 37 Q60.6 33.8 64.6 37.6':'M55.6 40.2 Q60.6 38.8 64.6 41.8',c,w)}
  // ---------------- ön saç ----------------
  const cap='M24.6 48.4 C22 36.4 22.6 27.6 27.2 21.8 Q27.4 16.4 32.8 16.4 Q35.2 11.2 41.2 12.6 Q45.2 8.4 50.6 10.8 Q56.2 8.2 60.4 12.6 Q67 11.4 68.6 17.4 Q74.6 18.2 74 24.4 C77.6 31.2 77.4 41 75.4 48.4 C74.6 43.4 73.2 39.6 71 36.8 C69.2 34.6 66.8 33.4 64.4 33 L65.8 36.6 C62.4 35.4 59.6 34.4 57.2 32.6 L57.8 35.8 C53.8 35 50.6 33.6 48.2 31.8 C45.4 34.8 41.4 36.4 37 36 L39 33.6 C35.2 35 31.2 37.8 28.8 41.4 C27.2 43.6 25.6 46 24.6 48.4Z';
  const pulled='M25.2 48 C22.2 28.6 31 13.6 50 13.1 C69 13.6 77.8 28.6 74.8 48 C74 40.4 71.4 35 66.4 32.2 C62 29.8 56 29.4 50 29.8 C44 29.4 38 29.8 33.6 32.2 C28.6 35 26 40.4 25.2 48Z';
  const longF='M23.8 63 C19.6 40 23.6 13.4 50 12.7 C76.4 13.4 80.4 40 76.2 63 C75 55 73.8 47 71.4 40.6 C68.2 33.2 60.4 29.8 52 29.4 L50 32.2 L48 29.4 C39.6 29.8 31.8 33.2 28.6 40.6 C26.2 47 25 55 23.8 63Z';
  const FR={1:cap,3:longF,4:pulled,7:pulled,12:pulled,
    5:'M24.6 48.4 C22.6 40 22.4 32 24.2 27 L18.6 21.4 L28.6 20.6 L27.8 10.6 L37.6 15.4 L42.4 5.4 L49.4 13 L57.4 5 L61.4 14.6 L71 9.6 L71.6 19.8 L81 20.6 L76.2 28 C77.8 34.6 77.2 42 75.4 48.4 C74.4 43 72.6 38.8 70 36 L66.6 38.4 L63.8 33.6 L58.8 36.8 L55 32.6 L50 36.6 L45.6 32.8 L41 36.4 L37.4 33 L33 36.6 C29.4 39.4 26.6 43.4 24.6 48.4Z',
    6:'M24.6 48.4 C21.2 27 33.6 12.2 52 12.8 C70.4 13.4 80.2 27.4 75.4 47 C74.4 41.6 72.4 37.6 69.6 35 C66 32.6 61.6 32 57.4 32.6 C49.6 34 41 37.4 32.6 40.2 C29.6 41.6 26.6 44.6 24.6 48.4Z',
    9:'M23 61 C19.6 36 25.6 13.2 50 12.7 C74.4 13.2 80.4 36 77 61 C76 53 75.2 45 73 39.2 C72.4 37.6 71.2 36.6 69.6 36.4 C64.2 37.4 58.2 36.8 53.4 35.4 C48 37 41.4 37.2 35.4 36.2 C32 35.8 29.6 36.8 28 38.4 C25.4 44 24 52 23 61Z',
    10:'M25.8 45 C25 27.6 35 19.2 50 19.2 C65 19.2 75 27.6 74.2 45 C72.4 38.4 68.4 33.4 62.4 31.8 C55.4 30.4 44.6 30.4 37.6 31.8 C31.6 33.4 27.6 38.4 25.8 45Z',
    11:'M23.6 64 C19.4 40 23.4 13.4 50 12.7 C76.6 13.4 80.6 40 76.4 64 C75.4 56 74.4 48 72 41.4 C69 33.4 62.6 29.6 57 29 C51.6 33.8 43 36 34.6 37.4 C30.4 41.6 26.4 51 23.6 64Z',
    13:'M25 51 C21.4 28.4 30 13.4 50 13 C70 13.4 78.6 28.4 75 51 C73.8 43.2 70.8 37.2 64.6 34.2 C59 31.6 53 31.2 50.6 30.4 L50 32.8 L49.4 30.4 C47 31.2 41 31.6 35.4 34.2 C29.2 37.2 26.2 43.2 25 51Z',
    14:'M43.6 32 C42 24 41.4 16 43 8 L46.4 11.6 L48 2.4 L51.4 9.4 L54.6 1.8 L55.8 11.4 L58.6 8 C59.4 16 58.2 25 56.4 32 C52.4 30.8 47.6 30.8 43.6 32Z',
    15:'M24.4 54 C20.6 30 29.6 13 50 12.7 C70.4 13 79.4 30 75.6 54 C74.4 45.6 71.4 38.6 65.4 35.2 C60.2 32.4 54.4 32 50.6 30.2 L50 33.4 L49.4 30.2 C45.6 32 39.8 32.4 34.6 35.2 C28.6 38.6 25.6 45.6 24.4 54Z',
    8:'M26.6 42 C27 30.6 37 24.8 50 24.8 C63 24.8 73 30.6 73.4 42 C69.8 35.4 61.6 31.8 50 31.8 C38.4 31.8 30.2 35.4 26.6 42Z'};
  const CUR=[[50,17.4,6.8],[40.4,18.4,6.6],[59.6,18.4,6.6],[32,22.6,6.2],[68,22.6,6.2],[27,30,5.8],[73,30,5.8],[25.2,38.4,5.2],[74.8,38.4,5.2],[45.2,23.4,5.6],[54.8,23.4,5.6],[37.2,25.6,4.8],[62.8,25.6,4.8],[33.4,31,5],[42,28.4,5.2],[51,27.8,5.4],[59.8,28.6,5.2],[67,31.6,4.8]];
  const FH=f=>hs===2?CUR.map(c=>C(c[0],c[1],c[2],f)).join(''):FR[hs]?P(FR[hs],f):'';
  const fsh=FH('#000');
  if(fsh){
    if(hs===14)s+=P(FR[10],hd,op(.3));
    if(hs!==14)s+=clip('fc',`<g opacity=".18" transform="translate(.6 2.6)">${fsh}</g>`);
    if(hs===2)s+=CUR.map(c=>curl(c[0],c[1],c[2])).join('');
    else{
      s+=P(FR[hs],HR,hs===5||hs===14?' stroke="'+hair+'" stroke-width="1.2" stroke-linejoin="round"':hs===10?op(.92):'');
      const str=hs===8?'':hs===10?[[38,24],[46,21.6],[54,21.6],[62,24],[33,30],[67,30],[42,27],[58,27],[50,25]].map(p=>C(p[0],p[1],.5,hd,op(.55))).join('')
        :hs===14?L('M47 8 Q48 20 47.4 31 M53 7 Q52.4 20 53 31',hd,.6,op(.4))
        :L('M40.6 14.4 Q37 22 37.6 33.6 M52.4 12.4 Q53.4 22 50.4 32.6 M63.4 15.4 Q67.6 23 66.2 33.6',hd,.8,op(.32))+L('M45 15 Q42.6 22 43.4 30 M58 14.6 Q60.2 21 59 29',lt(hair,.35),1.6,op(.35))
         +L('M28.6 31 Q36 17.6 51 16.4',lt(hair,.55),3.4,op(.3))+L('M30.6 29 Q37.6 18.6 50 17.6',lt(hair,.7),1.3,op(.55))+L('M58 17 Q65.4 18.4 70 24.4',lt(hair,.55),1.3,op(.35));
      s+=`<clipPath id="§hc">${fsh}</clipPath>`+clip('hc',str+E(36,20,13,7,HL,op(.45)+' transform="rotate(-24 36 20)"'));
    }
    if(hs===8){const ed=[[29,37,4.2],[34.4,32.4,4.4],[41.4,29.6,4.6],[50,28.8,4.8],[58.6,29.6,4.6],[65.6,32.4,4.4],[71,37,4.2]];s+=ed.map(c=>curl(c[0],c[1],c[2])).join('')}
  }
  // ---------------- gözlük ----------------
  const arms=(c,w)=>L(`M32.6 ${EY-1} L25.4 ${EY-2.4} M67.4 ${EY-1} L74.6 ${EY-2.4}`,c,w||1.8);
  if(gl===1)s+=C(EL,EY,7.3,'#fff',op(.12))+C(ER,EY,7.3,'#fff',op(.12))+`<g fill="none" stroke="#1f2937" stroke-width="2"><circle cx="${EL}" cy="${EY}" r="7.3"/><circle cx="${ER}" cy="${EY}" r="7.3"/></g>`+L(`M47.3 ${EY-1} Q50 ${EY-2.8} 52.7 ${EY-1}`,'#1f2937',1.8)+arms('#1f2937')+L(`M35.6 ${EY-3.4} L38 ${EY-5.2} M55.6 ${EY-3.4} L58 ${EY-5.2}`,'#fff',1.1,op(.75));
  if(gl===2)s+=`<g fill="#fff" fill-opacity=".12" stroke="#1f2937" stroke-width="2"><rect x="32.4" y="${EY-6.2}" width="15.2" height="12.6" rx="3.6"/><rect x="52.4" y="${EY-6.2}" width="15.2" height="12.6" rx="3.6"/></g>`+L(`M47.6 ${EY-1.4} H52.4`,'#1f2937',1.8)+arms('#1f2937')+L(`M35.4 ${EY-2.8} L38.2 ${EY-4.6} M55.4 ${EY-2.8} L58.2 ${EY-4.6}`,'#fff',1.1,op(.75));
  if(gl===3)s+=`<rect x="31.4" y="${EY-6}" width="17.4" height="12.2" rx="5" fill="url(#§sg)"/><rect x="51.2" y="${EY-6}" width="17.4" height="12.2" rx="5" fill="url(#§sg)"/>`+L(`M48.6 ${EY-3} H51.4`,'#111827',2)+L(`M31.6 ${EY-4.4} H68.4`,'#111827',1.6)+arms('#111827',2)+L(`M34.4 ${EY-1.6} L39.6 ${EY-3.6} M54.2 ${EY-1.6} L59.4 ${EY-3.6}`,'#fff',1.6,op(.5));
  if(gl===4){const h=x=>`<path d="M${x} ${EY+7} C${x-11.4} ${EY-.6} ${x-6.4} ${EY-9} ${x} ${EY-3.4} C${x+6.4} ${EY-9} ${x+11.4} ${EY-.6} ${x} ${EY+7}Z" fill="#f472b6" fill-opacity=".85" stroke="#be185d" stroke-width="1.4" stroke-linejoin="round"/>`;s+=h(EL)+h(ER)+L(`M47.4 ${EY-2.2} H52.6`,'#be185d',1.6)+arms('#be185d',1.6)+L(`M35 ${EY-3.4} L37.6 ${EY-4.6} M55 ${EY-3.4} L57.6 ${EY-4.6}`,'#fff',1.3,op(.8))}
  if(gl===5)s+=`<g fill="#7dd3fc" fill-opacity=".5" stroke="#c2800a" stroke-width="1.6"><path d="M32.4 ${EY-5} H47.6 C48.2 ${EY+3} 45.2 ${EY+7} 40 ${EY+7} C34.6 ${EY+7} 31.8 ${EY+2} 32.4 ${EY-5}Z"/><path d="M52.4 ${EY-5} H67.6 C68.2 ${EY+2} 65.4 ${EY+7} 60 ${EY+7} C54.8 ${EY+7} 51.8 ${EY+3} 52.4 ${EY-5}Z"/></g>`+L(`M47.6 ${EY-4.4} H52.4`,'#c2800a',1.6)+arms('#c2800a',1.5)+L(`M35.4 ${EY-2.4} L39.6 ${EY-4} M55.4 ${EY-2.4} L59.6 ${EY-4}`,'#fff',1.3,op(.7));
  // ---------------- aksesuar ----------------
  if(ac===1)s+=`<g transform="rotate(16 67 22)">${P('M67 22 C60 12.4 51.6 14 53 22.4 C54.4 30 61.6 28.4 67 22Z','#ec4899')+P('M67 22 C74 12.4 82.4 14 81 22.4 C79.6 30 72.4 28.4 67 22Z','#db2777')+L('M57 18.6 Q60 20 62.6 21.6 M77 18.6 Q74 20 71.4 21.6','#9d174d',.7,op(.5))+P('M64.6 23.6 L61.6 32.6 L65 31 L66.4 33.6 L67.4 24.4Z','#db2777')+P('M69.4 23.6 L72.4 32.6 L69 31 L67.6 33.6 L66.6 24.4Z','#be185d')+E(67,22,3.4,3.8,'#f472b6')+E(66,20.8,1.2,1,'#fff',op(.55))+L('M55.6 19 Q57.4 16.4 60.4 16.8','#fff',1.1,op(.55))}</g>`;
  if(ac===2){const fl=(x,y,c,r)=>`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(t=>`<ellipse cx="0" cy="${-r*.95}" rx="${r*.68}" ry="${r}" fill="${c}" transform="rotate(${t})"/>`).join('')}<circle r="${r*.55}" fill="#fbbf24"/><circle cx="${-r*.18}" cy="${-r*.2}" r="${r*.2}" fill="#fff" opacity=".6"/></g>`,lf=(x,y,t)=>`<ellipse cx="${x}" cy="${y}" rx="2.6" ry="1.1" fill="#22a046" transform="rotate(${t} ${x} ${y})"/>`;
    s+=L('M25.6 33 Q50 18.6 74.4 33','#15803d',1.8)+lf(33,27,-40)+lf(45.6,21.6,-12)+lf(56,21.4,14)+lf(67.6,26.4,38)+fl(28.6,30.6,'#f9a8d4',2.6)+fl(37.6,24.6,'#fff',3)+fl(50,21.4,'#c4b5fd',3.2)+fl(62.4,24.6,'#fff',3)+fl(71.4,30.6,'#fda4af',2.6)}
  if(ac===3)s+=P('M24.8 33.4 Q50 21.4 75.2 33.4 L75 39.6 Q50 28.4 25 39.6Z','#dc2626')+L('M25.6 34.4 Q50 23.4 74.6 34.4','#fff',1,op(.22))+[[30,33.4],[36,30.4],[42.6,28.6],[50,28],[57.4,28.6],[64,30.4],[70,33.4]].map(p=>C(p[0],p[1],.75,'#fff')).join('')+P('M74 34 L84 28.4 L82 37.4Z','#b91c1c')+P('M74 36.6 L84.6 41 L79 44.4Z','#dc2626')+C(75,35.6,2.4,'#b91c1c');
  if(ac===4)s+=P('M22.4 36 C21 9.4 79 9.4 77.6 36Z',CL)+L('M50 13 V34 M37 15.6 Q34 24 33.6 34.4 M63 15.6 Q66 24 66.4 34.4',dk(clo,.3),.6,op(.5))+C(50,11.4,2.2,cld)+shine('M29.6 25 Q35 14.4 46 12.4',2,.4)+P('M19.4 35.4 Q50 28 80.6 35.4 Q83 40.4 75.4 40.8 Q50 36 24.6 40.8 Q17 40.4 19.4 35.4Z',cld)+L('M23 37.2 Q50 31.2 77 37.2',lt(clo,.25),.8,op(.6));
  if(ac===5)s+=P('M22.6 35 C21.6 6.4 78.4 6.4 77.4 35Z',CL)+L('M38 13.6 Q36 24 36.6 32 M50 11 V32 M62 13.6 Q64 24 63.4 32',dk(clo,.28),.7,op(.45))+shine('M31 24 Q35 15 44 12.6',2.2,.35)+P('M21.4 30 Q50 24.6 78.6 30 L78.6 38.6 Q50 33.4 21.4 38.6Z',cld)+[26,31.2,36.4,41.6,46.8,52,57.2,62.4,67.6,72.8].map(x=>{const k=Math.sin((x-21.4)/57.2*Math.PI)*5;return L(`M${x} ${(30.8-k).toFixed(1)} V${(37.8-k).toFixed(1)}`,dk(clo,.36),.6,op(.5))}).join('')+C(50,6.6,6,'#f8fafc')+C(48.4,5,2.5,'#fff')+E(51.6,8.8,3.8,2.1,'#cbd5e1',op(.6));
  if(ac===6)s+=L('M23.4 50 C18.4 2 81.6 2 76.6 50','#374151',4)+L('M26.6 30 C29 14 40 9.4 50 9.2','#9ca3af',1.2,op(.6))+`<rect x="17" y="42.6" width="10.6" height="17.6" rx="5.3" fill="${CL}"/><rect x="72.4" y="42.6" width="10.6" height="17.6" rx="5.3" fill="${CL}"/>`+`<rect x="25" y="44.6" width="3.6" height="13.6" rx="1.8" fill="#1f2937"/><rect x="71.4" y="44.6" width="3.6" height="13.6" rx="1.8" fill="#1f2937"/>`+L('M19.6 46 V52 M75 46 V52','#fff',1.2,op(.5));
  if(ac===7)s+=L('M25.4 34 Q50 19 74.6 34',clo,5.2)+L('M25.4 35.6 Q50 21 74.6 35.6',dk(clo,.3),1.2,op(.5))+L('M29.6 30.4 Q50 20 70.4 30.4',lt(clo,.45),1.3,op(.7));
  if(ac===8)s+=L('M25.4 33.4 Q50 19.4 74.6 33.4',cld,3.2)+P('M27.6 29.4 L28.6 6.2 L45.6 19.6Z',CL,' stroke="'+clo+'" stroke-width="1.6" stroke-linejoin="round"')+P('M72.4 29.4 L71.4 6.2 L54.4 19.6Z',CL,' stroke="'+clo+'" stroke-width="1.6" stroke-linejoin="round"')+P('M31.6 24 L32.2 12.4 L40.8 19.6Z','#ffb3c1')+P('M68.4 24 L67.8 12.4 L59.2 19.6Z','#ffb3c1');
  if(ac===9)s+=E(50,26.6,15,2.6,SH,op(.5))+P('M34.4 25 L35.8 9.4 L43.2 16.8 L50 5.4 L56.8 16.8 L64.2 9.4 L65.6 25Z',GD,' stroke="#b7791f" stroke-width=".5" stroke-linejoin="round"')+`<rect x="33.6" y="21.6" width="32.8" height="5.4" rx="2.2" fill="#eab308" stroke="#b7791f" stroke-width=".5"/>`+E(50,15.6,2,2.4,'#ef4444')+C(50,24.3,1.5,'#38bdf8')+C(41.4,24.3,1.2,'#ef4444')+C(58.6,24.3,1.2,'#ef4444')+C(35.8,9,1.4,'#fde68a')+C(50,5,1.6,'#fde68a')+C(64.2,9,1.4,'#fde68a')+shine('M38.6 20.6 L39 13.4',1.1,.6)+C(49.4,14.8,.6,'#fff',op(.8));
  // ödül eşyaları (rozetlerle açılır)
  if(ac===10)s+=P('M31.4 22 L31.4 32 Q50 38.6 68.6 32 L68.6 22Z','#1f2937')+P('M14.6 19.4 L50 7.2 L85.4 19.4 L50 31.6Z','#111827')+P('M22 18.6 L50 9 L58 11.6 L30 21.4Z','#fff',op(.13))+L('M50 19.4 L78 23 L78 35',GD,1.7)+C(78,37,2.6,GD)+C(50,19.4,1.6,'#374151');
  if(ac===11)s+=P('M24 30 Q42.4 21 54.4 -6 Q60.4 15.4 76 30Z','#6d28d9')+P('M29 28 Q43 20.4 52.4 -1 Q47.6 17.4 39 26.4Z','#fff',op(.14))+E(50,30,30,6,'#5b21b6')+E(50,28.8,27,3.2,'#7c3aed',op(.5))+star5(48,15,4.4,GD)+C(60,22,1.7,'#fde047')+C(37,25.6,1.2,'#fde047')+C(56,8,1,'#fde047');
  if(ac===12)s+=`<path d="M24.6 44.6 Q50 37.6 75.4 44.6 Q77 53.8 69.6 58 Q60.8 61.6 53.2 55 Q50 52.8 46.8 55 Q39.2 61.6 30.4 58 Q23 53.8 24.6 44.6Z M34 50.2 a6 5.4 0 1 0 12 0 a6 5.4 0 1 0 -12 0Z M54 50.2 a6 5.4 0 1 0 12 0 a6 5.4 0 1 0 -12 0Z" fill="#dc2626" fill-rule="evenodd"/>`+L('M28 45 Q38 41.4 46.6 42.8','#fff',1.3,op(.4))+L('M25 48 L15.4 43.4 M25 51.6 L14.4 55','#dc2626',2.6);
  if(ac===13)s+=P('M27.4 30 C15.6 28 10.6 17.6 13.6 5.6 C18.6 16.6 24.6 20.6 30.6 22.6Z','#f5f5f4')+P('M72.6 30 C84.4 28 89.4 17.6 86.4 5.6 C81.4 16.6 75.4 20.6 69.4 22.6Z','#f5f5f4')+L('M16 10 Q18 20 27 25 M84 10 Q82 20 73 25','#d6d3d1',1,op(.8))+P('M24.6 32 C24.6 6.6 75.4 6.6 75.4 32Z','#9ca3af')+P('M30 29 C31 15 42 10.4 50 10.4 C42 13.6 35 19.6 34 29Z','#fff',op(.3))+`<rect x="22.6" y="28" width="54.8" height="6.6" rx="3.2" fill="#6b7280"/>`+L('M50 9.6 V28','#6b7280',3)+[31,40.6,50,59.4,69].map(x=>C(x,31.3,1.2,'#d1d5db')).join('');
  if(ac===14){const lf=(th,sg)=>{const r=th*Math.PI/180,x=(50+27*Math.cos(r)).toFixed(1),y=(36+21*Math.sin(r)).toFixed(1);return `<ellipse cx="${x}" cy="${y}" rx="4.4" ry="2.1" fill="${sg>0?GD:'#ca8a04'}" transform="rotate(${(th+90+sg*28).toFixed(0)} ${x} ${y})"/>`};
    for(let th=196;th<=256;th+=12)s+=lf(th,1)+lf(th+6,-1);for(let th=284;th<=344;th+=12)s+=lf(th,1)+lf(th+6,-1);s+=C(50,15.4,2.2,'#fde047')}
  if(ac===15)s+=`<circle cx="50" cy="44" r="33.4" fill="#bae6fd" fill-opacity=".18" stroke="#e5e7eb" stroke-width="3.2"/>`+L('M28.6 29 Q34 17 46 12.6','#fff',2.8,op(.85))+L('M72 64 Q68 70 62 73','#fff',1.6,op(.5))+`<rect x="25.6" y="74.4" width="48.8" height="8.4" rx="4.2" fill="#e5e7eb"/>`+L('M28 76.4 H72','#fff',1,op(.6))+C(50,78.6,1.8,'#ef4444');
  // ders yıldızlarıyla açılan eşyalar
  if(ac===16)s+=L('M25.6 33 Q50 19 74.4 33','#f59e0b',3.8)+L('M29.4 29.6 Q50 20 70.6 29.6','#fde68a',1.1,op(.8))+star5(50,17.4,6.4,GD,' stroke="#b45309" stroke-width=".7" stroke-linejoin="round"')+star5(36,23.4,4.4,GD,' stroke="#b45309" stroke-width=".7" stroke-linejoin="round"')+star5(64,23.4,4.4,GD,' stroke="#b45309" stroke-width=".7" stroke-linejoin="round"')+C(48.6,15.8,.9,'#fff',op(.8));
  // ac===17 (madalya) gövdede çizilir
  if(ac===18){const sg=x=>star5(x,EY+.6,9.2,'#f472b6',' fill-opacity=".85" stroke="#be185d" stroke-width="1.5" stroke-linejoin="round"');s+=sg(EL)+sg(ER)+L(`M48 ${EY-1} Q50 ${EY-2.4} 52 ${EY-1}`,'#be185d',1.6)+arms('#be185d',1.6)+L(`M36.4 ${EY-3.6} L38.8 ${EY-4.8} M56.4 ${EY-3.6} L58.8 ${EY-4.8}`,'#fff',1.2,op(.8))}
  // yeni herkese açık eşyalar
  if(ac===19)s+=E(38.6,10,5.8,15.4,'#f8fafc',' transform="rotate(-12 38.6 10)"')+E(38.6,11,2.7,10.4,'#fbcfe8',' transform="rotate(-12 38.6 11)"')+E(61.4,10,5.8,15.4,'#f1f5f9',' transform="rotate(12 61.4 10)"')+E(61.4,11,2.7,10.4,'#fbcfe8',' transform="rotate(12 61.4 11)"')+L('M25.4 33 Q50 18.4 74.6 33','#f8fafc',3.4)+L('M26.4 34.6 Q50 20.4 73.6 34.6','#cbd5e1',.8,op(.6));
  if(ac===20)s+=`<g transform="rotate(14 50 14)">${P('M38.6 25.4 L50 -3 L61.4 25.4Z',CL)+L('M42.6 15.4 L56.6 19.4 M40.2 21.4 L60 25.2 M45.4 8.6 L53.6 10.8',lt(clo,.6),2,op(.95))+P('M38.6 25.4 L50 -3 L45 25.4Z','#fff',op(.16))+C(50,-3,3.4,'#fde047')+C(49,-4,1.2,'#fff',op(.7))+L('M38 25 Q50 29 62 25','#fff',1.4,op(.7))}</g>`;
  if(ac===21)s+=star5(31,29.4,4.6,GD,' stroke="#b45309" stroke-width=".6" stroke-linejoin="round"')+star5(38.6,23.6,3.4,'#f9a8d4',' stroke="#be185d" stroke-width=".6" stroke-linejoin="round"')+star5(69,29.4,4.6,GD,' stroke="#b45309" stroke-width=".6" stroke-linejoin="round"');
  s+='</g></svg>';
  return s;
}
const avFace='22 22 56 56',avHead='13 -1 74 74',avChip='6 5 88 88';   // avChip: yuvarlak etiketlerde kafa biraz yakın
const avCode=a=>a.join('.');
// panel için ortak etiket: yuvarlak karakter
const avImg=(code,cls)=>{const a=avParse(code);return `<span class="avs ${cls||''}">${a?avSVG(a,avChip):'👥'}</span>`};

// ----- telefondaki düzenleyici -----
const AV_TABS=[
  {n:'🎨',t:'Ten',rows:[{k:0,l:'Ten rengi',pal:AV_SKIN}]},
  {n:'🙂',t:'Yüz',rows:[{k:1,l:'Yüz şekli',face:1},{k:7,l:'Yüz süsü',face:1}]},
  {n:'💇',t:'Saç',rows:[{k:2,l:'Saç stili',vb:avHead},{k:3,l:'Saç rengi',pal:AV_HAIR}]},
  {n:'👀',t:'Göz',rows:[{k:4,l:'Gözler',face:1},{k:12,l:'Göz rengi',pal:AV_IRIS},{k:5,l:'Kaşlar',face:1}]},
  {n:'👄',t:'Ağız',rows:[{k:6,l:'Ağız',face:1}]},
  {n:'👓',t:'Takı',rows:[{k:13,l:'Gözlük',face:1},{k:8,l:'Aksesuar',vb:avHead}]},
  {n:'👕',t:'Kıyafet',rows:[{k:9,l:'Stil'},{k:10,l:'Renk',pal:AV_CLO}]},
  {n:'🖼️',t:'Zemin',rows:[{k:11,l:'Arka plan',pal:AV_BG}]}
];
// Ödül eşyaları kilitlidir: rozet kazandıkça açılır (AV_REW, abzCalc). Kilitliler 🔒 ile görünür, seçilemez.
const AV_LOCK={8:new Set([10,11,12,13,14,15,16,17,18]),11:new Set([10,11,12,13,14,15])};   // AV_REW'deki ac:/bg: anahtarlarıyla aynı
const avKey=(k,v)=>AV_LOCK[k]&&AV_LOCK[k].has(v)?(k===8?'ac:':'bg:')+v:'';
const avUnl=()=>(AVH.on?HW.unl:P.unl)||new Set();
const avLocked=(k,v,u)=>{const key=avKey(k,v);return !!key&&!(u||avUnl()).has(key)};
// kilitli bir eşya takılıysa (rozet kaybı, başka cihaz) herkese açık karşılığına döner
function avFix(a,u){a=a.slice();if(avLocked(8,a[8],u))a[8]=0;if(avLocked(11,a[11],u))a[11]=a[11]%10;return a}
const AVH={on:false};   // öğrenci ana sayfasından açılan düzenleyici
function avEditHTML(){
  const labels={'Ten':'Haut','Ten rengi':'Hautton','Yüz':'Gesicht','Yüz şekli':'Gesichtsform','Yüz süsü':'Gesichtsschmuck','Saç':'Haare','Saç stili':'Frisur','Saç rengi':'Haarfarbe','Göz':'Augen','Gözler':'Augen','Göz rengi':'Augenfarbe','Kaşlar':'Augenbrauen','Ağız':'Mund','Takı':'Zubehör','Gözlük':'Brille','Aksesuar':'Accessoires','Kıyafet':'Kleidung','Stil':'Stil','Renk':'Farbe','Zemin':'Hintergrund','Arka plan':'Hintergrund'};
  const label=t=>uiText(t,labels[t]||t);
  const a=P.avE,tab=AV_TABS[P.avTab||0],u=avUnl();
  const rows=tab.rows.map(r=>{
    const opts=[],idx=[...Array(AV_N[r.k]).keys()].sort((x,y)=>!!avKey(r.k,x)-!!avKey(r.k,y));
    for(const i of idx){
      const on=a[r.k]===i?' on':'',lk=avLocked(r.k,i,u),rw=AV_REW[avKey(r.k,i)];
      const tl=rw?` title="${esc(rw.e+' '+uiReward(rw.n)+(lk?' · 🔒 '+uiReward(rw.why):''))}"`:'';
      if(lk)opts.push(`<button class="avo lk${r.pal?' sw':''}"${r.pal?` style="background:${r.pal[i]}"`:''} disabled${tl}>${r.pal?'':(()=>{const b=a.slice();b[r.k]=i;return avSVG(b,r.face?avFace:(r.k===8&&i===17?null:r.vb||null))})()}<i>🔒</i></button>`);
      else if(r.pal)opts.push(`<button class="avo sw${on}${rw?' rw':''}" data-a="avset" data-k="${r.k}" data-v="${i}" style="background:${r.pal[i]}"${tl}></button>`);
      else{const b=a.slice();b[r.k]=i;opts.push(`<button class="avo${on}${rw?' rw':''}" data-a="avset" data-k="${r.k}" data-v="${i}"${tl}>${avSVG(b,r.face?avFace:(r.k===8&&i===17?null:r.vb||null))}</button>`)}
    }
    const rk=r.k===8||r.k===11?Object.keys(AV_REW).filter(x=>x.indexOf(r.k===8?'ac:':'bg:')===0):[];
    const leg=rk.length?`<div class="avrw">🎁 ${uiText('<b>Ödül eşyaları</b> rozet kazandıkça açılır:','Sammle Abzeichen, um neue Gegenstände freizuschalten.')}${rk.map(x=>{const w=AV_REW[x],ok=u.has(x);return `<span class="${ok?'ok':''}">${w.e} ${esc(uiReward(w.n))} <small>${ok?uiText('✅ açık','✅ verfügbar'):'🔒 '+esc(uiReward(w.why))}</small></span>`}).join('')}</div>`:'';
    return `<div class="avl">${label(r.l)}</div><div class="avg${r.pal?' avpl':''}">${opts.join('')}</div>${leg}`;
  }).join('');
  return `<div class="avedit${AVH.on?' hm':''}"><div class="avbig">${avSVG(a)}</div>
  <div class="avtabs">${AV_TABS.map((t,i)=>`<button class="avtb${i===(P.avTab||0)?' on':''}" data-a="avtab" data-t="${i}"><span>${t.n}</span><small>${label(t.t)}</small></button>`).join('')}</div>
  <div class="avbody">${rows}</div>
  <div class="avbt"><button class="btn ghost" data-a="avrnd">${uiText('🎲 Rastgele','🎲 Zufällig')}</button><button class="btn go" data-a="avsave">${uiText('✔ Kaydet','✔ Speichern')}</button></div>
  <button class="btn ghost" data-a="avback">${uiText('← Vazgeç','← Abbrechen')}</button></div>`;
}

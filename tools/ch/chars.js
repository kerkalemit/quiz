// ===== Emre-Geschichte: karakterler ve sahneler (kendi çizimimiz, düz renkler) =====
// fig(id,{p:'down'|'wave'|'chest'|'point'|'shrug', m:'smile'|'open'|'sleepy'|'wow'|'sad'|'think', f:-1|1})
// sahne: 400 × 250, ayaklar zemin çizgisinde (y=222). Portre (100 × 100): soru ve kartlarda.
const CHS=(()=>{
  const O='#1e293b',SW='stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
  const KID={hc:-101,hr:17,tt:-81,hp:-43,tw:17,lh:6},ADULT={hc:-139,hr:17,tt:-119,hp:-64,tw:20,lh:7};
  const P={
    emre:{b:KID,s:1,sk:'#e3b48c',ha:'short',hc:'#3a2416',sh:'#ef4444',pa:'#334155',so:'#f8fafc',hood:1},
    lena:{b:KID,s:1,sk:'#f7d4b8',ha:'pony',hc:'#f2c14e',sh:'#22c55e',pa:'#1d4ed8',so:'#7c2d12'},
    tim:{b:KID,s:.84,sk:'#f7d4b8',ha:'messy',hc:'#d9772b',sh:'#facc15',pa:'#64748b',so:'#1e293b',fr:1},
    elif:{b:KID,s:.74,sk:'#e3b48c',ha:'pigtails',hc:'#2b1a10',sh:'#ec4899',dress:1,so:'#be185d'},
    anna:{b:ADULT,s:1,sk:'#f7d4b8',ha:'bob',hc:'#9a6232',sh:'#3b82f6',pa:'#1e3a8a',so:'#1e293b'},
    zeynep:{b:ADULT,s:.97,sk:'#e3b48c',ha:'long',hc:'#2b1a10',sh:'#a855f7',pa:'#475569',so:'#1e293b'},
    murat:{b:ADULT,s:1.04,sk:'#dca77d',ha:'shortm',hc:'#2b1a10',sh:'#0d9488',pa:'#334155',so:'#1e293b',mu:1},
    meyer:{b:ADULT,s:.98,sk:'#f7d4b8',ha:'bun',hc:'#7c4a1e',sh:'#f97316',dress:1,so:'#1e293b',gl:1},
    schmidt:{b:ADULT,s:1,sk:'#f3cfb0',ha:'bald',hc:'#d1d5db',sh:'#78716c',pa:'#44403c',so:'#1e293b',gl:1,mu:2}
  };
  const arm=(x1,y1,pts,col,sk)=>{const d=`M${x1} ${y1}`+pts.map(p=>` L${p[0]} ${p[1]}`).join(''),e=pts[pts.length-1];
    return `<path d="${d}" fill="none" stroke="${O}" stroke-width="11.5" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${e[0]}" cy="${e[1]}" r="5" fill="${sk}" ${SW}/>`};
  function hairBack(c,b){
    const r=b.hr,y=b.hc;
    switch(c.ha){
      case'pony':return `<path d="M${r-2} ${y-8} Q${r+16} ${y-6} ${r+12} ${y+20} Q${r+6} ${y+8} ${r-4} ${y+2} Z" fill="${c.hc}" ${SW}/>`;
      case'bob':return `<path d="M${-r-4} ${y+14} Q${-r-6} ${y-r-6} 0 ${y-r-4} Q${r+6} ${y-r-6} ${r+4} ${y+14} Q${r} ${y+18} ${r-4} ${y+14} L${-r+4} ${y+14} Q${-r} ${y+18} ${-r-4} ${y+14} Z" fill="${c.hc}" ${SW}/>`;
      case'long':return `<path d="M${-r-4} ${y+30} Q${-r-6} ${y-r-6} 0 ${y-r-4} Q${r+6} ${y-r-6} ${r+4} ${y+30} Q${r-2} ${y+34} ${r-6} ${y+26} L${-r+6} ${y+26} Q${-r+2} ${y+34} ${-r-4} ${y+30} Z" fill="${c.hc}" ${SW}/>`;
      case'bun':return `<circle cx="0" cy="${y-r-5}" r="8" fill="${c.hc}" ${SW}/>`;
      case'pigtails':return `<circle cx="${-r-5}" cy="${y+3}" r="7.5" fill="${c.hc}" ${SW}/><circle cx="${r+5}" cy="${y+3}" r="7.5" fill="${c.hc}" ${SW}/><circle cx="${-r+1}" cy="${y+1}" r="2.6" fill="#f472b6" ${SW}/><circle cx="${r-1}" cy="${y+1}" r="2.6" fill="#f472b6" ${SW}/>`;
    }
    return '';
  }
  function hairFront(c,b){
    const r=b.hr,y=b.hc,h=c.hc;
    const cap=(fr)=>`<path d="M${-r-1} ${y+2} Q${-r-2} ${y-r-3} 0 ${y-r-2} Q${r+2} ${y-r-3} ${r+1} ${y+2} Q${r-1} ${y-7} ${fr[0]} ${fr[1]} Q${fr[2]} ${fr[3]} ${-r+2} ${y-3} Z" fill="${h}" ${SW}/>`;
    switch(c.ha){
      case'short':return cap([6,y-9,-6,y-5]);
      case'shortm':return cap([4,y-10,-8,y-7]);
      case'pony':return cap([8,y-6,-10,y-12])+`<circle cx="${r+1}" cy="${y-6}" r="2.6" fill="#ef4444" ${SW}/>`;
      case'messy':return `<path d="M${-r-1} ${y+2} L${-r-3} ${y-9} L${-r+3} ${y-12} L${-r+2} ${y-r-1} L${-4} ${y-r-2} L${-1} ${y-r-8} L${4} ${y-r-1} L${r-2} ${y-r-3} L${r-3} ${y-11} L${r+3} ${y-8} L${r+1} ${y+2} Q${r-2} ${y-6} ${4} ${y-8} L${0} ${y-4} L${-4} ${y-8} Q${-r+3} ${y-6} ${-r+2} ${y-2} Z" fill="${h}" ${SW}/>`;
      case'pigtails':return cap([2,y-6,-4,y-6]);
      case'bob':return `<path d="M${-r} ${y+4} Q${-r-1} ${y-r-3} 0 ${y-r-2} Q${r+1} ${y-r-3} ${r} ${y+4} Q${r-3} ${y-8} ${-2} ${y-9} Q${-r+5} ${y-7} ${-r} ${y+4} Z" fill="${h}" ${SW}/>`;
      case'long':return `<path d="M${-r} ${y+6} Q${-r-1} ${y-r-3} 0 ${y-r-2} Q${r+1} ${y-r-3} ${r} ${y+6} Q${r-2} ${y-6} ${2} ${y-10} Q${-r+4} ${y-6} ${-r} ${y+6} Z" fill="${h}" ${SW}/>`;
      case'bun':return `<path d="M${-r} ${y+2} Q${-r-1} ${y-r-3} 0 ${y-r-2} Q${r+1} ${y-r-3} ${r} ${y+2} Q${r-2} ${y-9} 0 ${y-10} Q${-r+2} ${y-9} ${-r} ${y+2} Z" fill="${h}" ${SW}/>`;
      case'bald':return `<path d="M${-r-1} ${y+4} Q${-r-3} ${y-6} ${-r+4} ${y-9} L${-r+6} ${y-2} Z M${r+1} ${y+4} Q${r+3} ${y-6} ${r-4} ${y-9} L${r-6} ${y-2} Z" fill="${h}" ${SW}/>`;
    }
    return '';
  }
  function face(c,b,m){
    const y=b.hc;let e,mo;
    if(m==='sleepy')e=`<path d="M-9 ${y+1} Q-6 ${y+3} -3 ${y+1} M3 ${y+1} Q6 ${y+3} 9 ${y+1}" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>`;
    else if(m==='wow')e=`<circle cx="-6" cy="${y}" r="2.8" fill="${O}"/><circle cx="6" cy="${y}" r="2.8" fill="${O}"/>`;
    else e=`<circle cx="-6" cy="${y}" r="2.3" fill="${O}"/><circle cx="6" cy="${y}" r="2.3" fill="${O}"/>`;
    if(m==='open')mo=`<path d="M-5 ${y+8} Q0 ${y+16} 5 ${y+8} Z" fill="#9f1239" ${SW}/>`;
    else if(m==='wow')mo=`<ellipse cx="0" cy="${y+10}" rx="3.2" ry="4" fill="#9f1239" ${SW}/>`;
    else if(m==='sad')mo=`<path d="M-5 ${y+12} Q0 ${y+7} 5 ${y+12}" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>`;
    else if(m==='sleepy')mo=`<ellipse cx="0" cy="${y+10}" rx="2.6" ry="3.4" fill="#9f1239" ${SW}/>`;
    else if(m==='think')mo=`<path d="M-4 ${y+10} L4 ${y+9}" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>`;
    else mo=`<path d="M-6 ${y+8} Q0 ${y+14} 6 ${y+8}" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>`;
    let x=`<circle cx="-11" cy="${y+6}" r="3.2" fill="#fb7185" opacity=".35"/><circle cx="11" cy="${y+6}" r="3.2" fill="#fb7185" opacity=".35"/>`;
    if(c.fr)x+=`<g fill="#b45309" opacity=".55"><circle cx="-10" cy="${y+4}" r=".9"/><circle cx="-12" cy="${y+6}" r=".9"/><circle cx="-9" cy="${y+7}" r=".9"/><circle cx="10" cy="${y+4}" r=".9"/><circle cx="12" cy="${y+6}" r=".9"/><circle cx="9" cy="${y+7}" r=".9"/></g>`;
    if(c.gl)x+=`<g fill="none" stroke="${O}" stroke-width="1.8"><circle cx="-6" cy="${y}" r="5"/><circle cx="6" cy="${y}" r="5"/><path d="M-1 ${y} H1"/></g>`;
    if(c.mu===1)x+=`<path d="M-7 ${y+7} Q0 ${y+3} 7 ${y+7} Q0 ${y+6} -7 ${y+7} Z" fill="${c.hc}" stroke="${c.hc}" stroke-width="2.5" stroke-linejoin="round"/>`;
    if(c.mu===2)x+=`<path d="M-8 ${y+7} Q0 ${y+2} 8 ${y+7} Q0 ${y+6} -8 ${y+7} Z" fill="#e5e7eb" stroke="#9ca3af" stroke-width="1.6" stroke-linejoin="round"/>`;
    return e+mo+x;
  }
  function fig(id,o){
    o=o||{};const c=P[id],b=c.b,p=o.p||'down',m=o.m||'smile';
    const r=b.hr,y=b.hc,tt=b.tt,hp=b.hp,tw=b.tw,lh=b.lh;
    const sx=tw-3,sy=tt+7;
    let armL=arm(-sx,sy,[[-tw-6,sy+16],[-tw-5,hp-4]],c.sh,c.sk),armR=arm(sx,sy,[[tw+6,sy+16],[tw+5,hp-4]],c.sh,c.sk);
    if(p==='wave')armR=arm(sx,sy,[[tw+15,sy-6],[tw+13,sy-30]],c.sh,c.sk);
    if(p==='wave2'){armR=arm(sx,sy,[[tw+15,sy-6],[tw+13,sy-30]],c.sh,c.sk);armL=arm(-sx,sy,[[-tw-15,sy-6],[-tw-13,sy-30]],c.sh,c.sk)}
    if(p==='chest')armR=arm(sx,sy,[[tw+8,sy+20],[3,sy+14]],c.sh,c.sk);
    if(p==='point')armR=arm(sx,sy,[[tw+14,sy+8],[tw+30,sy+2]],c.sh,c.sk);
    if(p==='shrug'){armL=arm(-sx,sy,[[-tw-12,sy+14],[-tw-20,sy+4]],c.sh,c.sk);armR=arm(sx,sy,[[tw+12,sy+14],[tw+20,sy+4]],c.sh,c.sk)}
    if(p==='think')armR=arm(sx,sy,[[tw+8,sy+22],[6,y+15]],c.sh,c.sk);
    let legs,body;
    if(c.dress){
      legs=`<rect x="${-lh-5}" y="${hp+8}" width="7" height="${-hp-12}" fill="${c.sk}" ${SW}/><rect x="${lh-2}" y="${hp+8}" width="7" height="${-hp-12}" fill="${c.sk}" ${SW}/>`;
      body=`<path d="M${-tw+2} ${tt} H${tw-2} Q${tw+1} ${tt} ${tw} ${tt+6} L${tw+9} ${hp+14} H${-tw-9} L${-tw} ${tt+6} Q${-tw-1} ${tt} ${-tw+2} ${tt} Z" fill="${c.sh}" ${SW}/>`;
    }else{
      legs=`<rect x="${-lh-6}" y="${hp-2}" width="11" height="${-hp-2}" rx="3" fill="${c.pa}" ${SW}/><rect x="${lh-5}" y="${hp-2}" width="11" height="${-hp-2}" rx="3" fill="${c.pa}" ${SW}/>`;
      body=`<rect x="${-tw}" y="${tt}" width="${2*tw}" height="${hp-tt+2}" rx="9" fill="${c.sh}" ${SW}/>`+(c.hood?`<path d="M-9 ${tt+1} Q0 ${tt+9} 9 ${tt+1}" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/><path d="M-4 ${tt+6} V${tt+15} M4 ${tt+6} V${tt+15}" stroke="#f8fafc" stroke-width="2" stroke-linecap="round"/>`:'');
    }
    const shoes=`<ellipse cx="${-lh-1}" cy="-3" rx="8" ry="4.5" fill="${c.so}" ${SW}/><ellipse cx="${lh+1}" cy="-3" rx="8" ry="4.5" fill="${c.so}" ${SW}/>`;
    const neck=`<rect x="-4.5" y="${y+r-3}" width="9" height="${tt-(y+r-3)+3}" fill="${c.sk}" ${SW}/>`;
    const head=`<circle cx="${-r}" cy="${y+2}" r="4" fill="${c.sk}" ${SW}/><circle cx="${r}" cy="${y+2}" r="4" fill="${c.sk}" ${SW}/><circle cx="0" cy="${y}" r="${r}" fill="${c.sk}" ${SW}/>`;
    const inner=hairBack(c,b)+legs+shoes+armL+neck+body+armR+head+face(c,b,m)+hairFront(c,b);
    return o.f===-1?`<g transform="scale(-1 1)">${inner}</g>`:inner;
  }
  const at=(id,x,o)=>`<g transform="translate(${x} ${(o&&o.y)||222}) scale(${((o&&o.s)||1)*P[id].s*.82})">${fig(id,o)}</g>`;
  // portre: baş ve omuzlar, renkli daire üstünde
  const PB={emre:'#fecaca',lena:'#bbf7d0',tim:'#fef08a',elif:'#fbcfe8',anna:'#bfdbfe',zeynep:'#e9d5ff',murat:'#99f6e4',meyer:'#fed7aa',schmidt:'#e7e5e4'};
  function portrait(id,o){
    const b=P[id].b,k=1.55;
    return `<circle cx="50" cy="50" r="48" fill="${PB[id]||'#e2e8f0'}"/><g transform="translate(50 ${44-b.hc*k}) scale(${k})">${fig(id,Object.assign({p:'down'},o||{}))}</g>`;
  }
  // ---- eşyalar ----
  const PR={
    house:(x,c,roof)=>`<g transform="translate(${x} 0)"><rect x="0" y="92" width="140" height="130" fill="${c||'#fde68a'}" ${SW}/><path d="M-12 94 L70 30 L152 94 Z" fill="${roof||'#dc2626'}" ${SW}/><rect x="54" y="150" width="32" height="72" rx="3" fill="#92400e" ${SW}/><circle cx="80" cy="188" r="2.4" fill="#fde68a"/><rect x="14" y="110" width="30" height="28" fill="#bae6fd" ${SW}/><rect x="96" y="110" width="30" height="28" fill="#bae6fd" ${SW}/><path d="M29 110 V138 M14 124 H44 M111 110 V138 M96 124 H126" stroke="${O}" stroke-width="1.6"/></g>`,
    door:(x,c)=>`<g transform="translate(${x} 0)"><rect x="0" y="60" width="150" height="162" fill="${c||'#fde68a'}" ${SW}/><rect x="40" y="130" width="44" height="92" rx="4" fill="#92400e" ${SW}/><circle cx="76" cy="178" r="3" fill="#fde68a"/><rect x="100" y="90" width="36" height="34" fill="#bae6fd" ${SW}/></g>`,
    fence:(x,w)=>`<g transform="translate(${x} 0)">${Array.from({length:Math.round(w/22)},(_,i)=>`<path d="M${i*22+2} 222 V178 L${i*22+9} 170 L${i*22+16} 178 V222 Z" fill="#fff7ed" ${SW}/>`).join('')}<rect x="0" y="186" width="${Math.round(w/22)*22}" height="8" fill="#fff7ed" ${SW}/></g>`,
    tree:x=>`<g transform="translate(${x} 0)"><rect x="-8" y="150" width="16" height="72" fill="#92400e" ${SW}/><circle cx="0" cy="128" r="34" fill="#4ade80" ${SW}/><circle cx="-22" cy="146" r="18" fill="#4ade80" ${SW}/><circle cx="22" cy="146" r="18" fill="#4ade80" ${SW}/></g>`,
    case:(x,c,h)=>`<g transform="translate(${x} 0)"><path d="M10 ${222-(h||46)} V${214-(h||46)} H26 V${222-(h||46)}" fill="none" stroke="${O}" stroke-width="3"/><rect x="0" y="${222-(h||46)}" width="36" height="${h||46}" rx="5" fill="${c||'#2563eb'}" ${SW}/><path d="M6 ${232-(h||46)} H30" stroke="#fff" stroke-width="2" opacity=".6"/></g>`,
    box:(x)=>`<g transform="translate(${x} 0)"><rect x="0" y="186" width="44" height="36" fill="#d6a46c" ${SW}/><path d="M0 196 H44 M22 186 V196" stroke="${O}" stroke-width="1.6"/></g>`,
    ball:(x,y)=>`<g transform="translate(${x} ${y||210})"><circle r="12" fill="#fff" ${SW}/><path d="M-6 -4 L0 -8 L6 -4 L4 3 L-4 3 Z" fill="${O}"/></g>`,
    bulb:(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 -14 A10 10 0 0 1 6 4 V8 H-6 V4 A10 10 0 0 1 0 -14 Z" fill="#fde047" ${SW}/><rect x="-5" y="8" width="10" height="5" fill="#94a3b8" ${SW}/><path d="M-17 -10 L-12 -7 M17 -10 L12 -7 M0 -22 V-18" stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round"/></g>`,
    q:(x,y)=>`<text x="${x}" y="${y}" font-size="30" font-weight="900" fill="#6366f1" font-family="system-ui,sans-serif" stroke="#fff" stroke-width="1">?</text>`,
    zz:(x,y)=>`<text x="${x}" y="${y}" font-size="18" font-weight="900" fill="#64748b" font-family="system-ui,sans-serif">z<tspan dy="-8" font-size="14">z</tspan><tspan dy="-7" font-size="11">z</tspan></text>`,
    hearts:(x,y)=>`<text x="${x}" y="${y}" font-size="18">💛</text>`,
    sun:(x,y)=>`<g transform="translate(${x} ${y||40})"><circle r="18" fill="#fde047" ${SW}/></g>`,
    cookie:(x,y)=>`<g transform="translate(${x} ${y})"><circle r="7" fill="#d6a46c" ${SW}/><circle cx="-2" cy="-2" r="1.3" fill="#7c2d12"/><circle cx="3" cy="1" r="1.3" fill="#7c2d12"/></g>`
  };
  const BG={
    street:'<rect width="400" height="250" fill="#cfe8f7"/><rect y="222" width="400" height="28" fill="#d6d3d1"/><path d="M0 222 H400" stroke="#1e293b" stroke-width="2.4"/>',
    garden:'<rect width="400" height="250" fill="#cfe8f7"/><rect y="200" width="400" height="50" fill="#a3d977"/><path d="M0 200 H400" stroke="#65a30d" stroke-width="2"/>',
    home:'<rect width="400" height="250" fill="#fef3c7"/><rect y="222" width="400" height="28" fill="#d6a46c"/><path d="M0 222 H400" stroke="#1e293b" stroke-width="2.4"/>'
  };
  // sahne: {bg, pr:[['house',x,…]], ch:[['emre',x,{p,m,f,s}]]}
  function scene(sc){
    const props=(sc.pr||[]).map(a=>PR[a[0]]?PR[a[0]].apply(null,a.slice(1)):'').join('');
    const ch=(sc.ch||[]).map(a=>at(a[0],a[1],a[2])).join('');
    const fx=(sc.fx||[]).map(a=>PR[a[0]]?PR[a[0]].apply(null,a.slice(1)):'').join('');
    return `<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${BG[sc.bg||'street']}${props}${ch}${fx}</svg>`;
  }
  const NAME={emre:'Emre',lena:'Lena',tim:'Tim',elif:'Elif',anna:'Frau Becker',zeynep:'Mama',murat:'Papa',meyer:'Frau Meyer',schmidt:'Herr Schmidt'};
  return {P,fig,at,portrait,scene,NAME,PR};
})();

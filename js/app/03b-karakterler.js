// ===== 🎭 Canlı karakterler (Pixar tarzı kadro) — ders ve hikâyelerdeki karakterler; öğrenci avatarı DEĞİL =====
// Resimler: img/karakter/<id>.png (şeffaf arka plan). İleride pozlar: img/karakter/<id>/<poz>.png (CHARS[id].poses'a eklenir).
// Kullanım: chHTML('poldi',{a:'idle',s:'10rem'}) → hareketli karakter. Tepki: chPlay(el,'happy') (bitince 'idle'e döner).
// Hareketler (resmin bütününe, ayak tabanından): idle (nefes + hafif sallanma), happy (çömel-zıpla-esne-in), sad (çökme + yavaş sallanma),
// no (hızlı "hayır" titremesi), wave (selam sallanması), think (yana eğilip düşünme), talk (konuşma ritmi), enter (yandan zıplayarak giriş).
// Gölge, karakter zıplarken küçülür/açılır. "Hareketi azalt" açık cihazlarda hareket yok.
const CHARS={   // ders/hikâye karakterleri (öğrenci avatarı değil)
  poldi:{n:'Poldi',e:'🐿️',r:'Sincap',poses:['bekle','selam','sevin','uzul','dusun','goster','gul','kafa','gurur','dinle','sus','alkis']},
  timo:{n:'Timo',e:'⚽',r:'Futbolcu',clips:['bekle','selam','sevin'],poses:['bekle','selam','sevin','uzul','dusun','goster','sasir','gul','kafa','gurur','dinle','sus','alkis']},
  max:{n:'Max',e:'🔧',r:'Mucit',poses:['bekle','selam','sevin','uzul','dusun','goster','sasir','gul','kafa','gurur','dinle','sus','alkis']},
  clara:{n:'Clara',e:'🥨',r:'Fırıncı',poses:['bekle','selam','sevin','uzul','dusun','goster','sasir','gul','kafa','gurur','dinle','sus','alkis']},
  mia:{n:'Mia',e:'🎸',r:'Müzisyen',poses:['bekle','selam','sevin','uzul','dusun','goster','sasir','gul','kafa','gurur','dinle','sus','alkis']},
  sterni:{n:'Sterni',e:'🤖',r:'Robot',poses:['bekle','selam','sevin','uzul','dusun','goster','sasir','gul','kafa','gurur','dinle','sus','alkis']},
  opahans:{n:'Opa Hans',e:'📚',r:'Dede',poses:['bekle','selam','sevin','uzul','dusun','goster','sasir','gul','kafa','gurur','dinle','sus','alkis']},
  // yan karakterler (yan:1): yalnızca sahne kartlarında kullanılan pozlar (tools/pozlar_yan.py; yetişkinler çocuklardan uzun çizilir).
  // Sonuç ekranı tepkilerinde ve telefondaki özet karakterinde kullanılmazlar.
  fraubecker:{n:'Frau Becker',e:'🥨',r:'Fırıncı (Clara’nın annesi)',yan:1,poses:['bekle','selam','gul','goster','sasir','sevin']},   // sevin = gul
  mama:{n:'Mama',e:'🩺',r:'Timo’nun annesi (Zeynep)',yan:1,poses:['bekle','selam','gul','goster','dusun','dinle']},             // bekle, dinle = dusun
  papa:{n:'Papa',e:'🍳',r:'Timo’nun babası (Jonas)',yan:1,poses:['bekle','selam','gul','goster','dusun','gurur']},               // bekle = dusun, gurur = gul
};
CHARS.timo.poses.push('muede');CHARS.max.poses.push('muede');   // esneyen Timo ve Max (müde · 'yawn' hareketi)
const CH_ANIMS=[['idle','😌 Bekle'],['yawn','🥱 Esne'],['happy','🎉 Sevin'],['sad','😢 Üzül'],['no','🙅 Hayır'],['wave','👋 Selam'],['think','🤔 Düşün'],['talk','💬 Konuş'],['enter','🚶 Giriş'],
  ['point','👉 Göster'],['laugh','😂 Gül'],['shrug','🤷 Emin değil'],['proud','👍 Aferin'],['listen','👂 Dinle'],['shh','🤫 Sus'],['clap','👏 Alkış'],['surprise','😲 Şaşır']];
// poz resimleri: img/karakter/<id>/<poz>.png (hepsi aynı tuval, ayaklar aynı hizada). Hareket → poz:
const CH_POSE={yawn:'muede',idle:'bekle',wave:'selam',enter:'selam',happy:'sevin',sad:'uzul',no:'uzul',think:'dusun',point:'goster',laugh:'gul',shrug:'kafa',proud:'gurur',listen:'dinle',shh:'sus',clap:'alkis',cheer:'alkis',surprise:'sasir',talk:'bekle'};
// poz resmi olmayan karakterde yeni hareketlerin yerine geçen CSS hareketi
const CH_FALL={point:'talk',laugh:'happy',shrug:'think',proud:'happy',listen:'think',shh:'no',clap:'happy',cheer:'happy',surprise:'think'};
const CH_KF=['idle','happy','sad','no','wave','think','talk','enter'];   // kendi CSS hareketi olanlar
// her poza özel vücut hareketi (CSS: .chr-p-<poz>) ve başın üstünde uçuşan küçük efekt
const CH_PK={muede:'sad',selam:'p-selam',sevin:'happy',uzul:'sad',dusun:'think',goster:'p-goster',sasir:'p-sasir',gul:'p-gul',kafa:'p-kafa',gurur:'p-gurur',dinle:'p-dinle',sus:'p-sus',alkis:'p-alkis'};
const CH_FX={muede:'💤',sevin:'✨',gul:'😆',sasir:'❗',kafa:'❓',gurur:'⭐',dinle:'🎵',alkis:'👏',dusun:'💭',uzul:'💧'};
const CH_T={happy:2200,sad:2600,no:900,wave:1800,think:2600,talk:2400,enter:1200,pose:2600};
const chHasPose=(id,a)=>{const c=CHARS[id];return !!(c&&c.poses&&c.poses.includes(CH_POSE[a]))};
// video klipler: vid/karakter/<id>-<klip>.mp4 (+ .webm). Hareket → klip: bekle (döngü) · selam · sevin · uzul · dusun · konus · goster · kutla.
// Bir hareketin klibi yoksa resim + CSS hareketi kullanılır.
const CH_CLIP={idle:'bekle',wave:'selam',enter:'selam',happy:'sevin',sad:'uzul',no:'uzul',think:'dusun',talk:'konus',point:'goster',cheer:'kutla'};
const chClip=(id,a)=>{const c=CHARS[id],k=CH_CLIP[a]||a;return c&&c.clips&&c.clips.includes(k)?'vid/karakter/'+id+'-'+k:''};
const chVid=(src,loop)=>`<video class="chv" autoplay muted playsinline${loop?' loop':''} preload="auto" disablepictureinpicture><source src="${src}.webm" type="video/webm"><source src="${src}.mp4" type="video/mp4"></video>`;
const chImg=(id,a)=>chHasPose(id,a||'idle')&&CHARS[id].poses?'img/karakter/'+id+'/'+CH_POSE[a||'idle']+'.png':'img/karakter/'+id+'.png';
const chPre={};function chPreload(id){const c=CHARS[id];if(!c||!c.poses||chPre[id])return;chPre[id]=c.poses.map(p=>{const i=new Image();i.src='img/karakter/'+id+'/'+p+'.png';return i})}
function chHTML(id,o){
  o=o||{};const c=CHARS[id];if(!c)return '';
  const a=o.a||'idle',d=o.d!=null?o.d:((Object.keys(CHARS).indexOf(id)*0.37)%2);   // her karakter biraz farklı zamanda nefes alır
  const v=(o.v||!c.poses)&&chClip(id,'idle');   // poz resmi olan karakter videoyu sadece özel anlarda (o.v) kullanır
  if(v)return `<span class="chr chr-v" data-ch="${id}" data-a="${a}"${o.back?' data-back="1"':''} style="--s:${o.s||'10rem'}">${chVid(v,1)}</span>`;
  chPreload(id);
  // poz resmi olan karakter: istenen pozda çizilir ve pozun hareketi bir kez oynar (o.still: hareketsiz, sadece nefes)
  const ps=c.poses&&a!=='idle'&&chHasPose(id,a)&&CH_POSE[a],cls=o.still?'idle':(ps?(CH_PK[ps]||'pose')+' chr-sw':(CH_KF.includes(a)?a:(CH_FALL[a]||'idle')));
  const fx=!o.still&&ps&&CH_FX[ps]?[0,1,2].map(i=>`<i class="chr-fx" style="--x:${[-30,0,30][i]}%;--y:${[0,-16,0][i]}%;--r:${(i-1)*18}deg;animation-delay:${.4+i*.22}s">${CH_FX[ps]}</i>`).join(''):'';
  return `<span class="chr chr-${cls}${c.poses?' chr-pz':''}" data-ch="${id}" style="--s:${o.s||'10rem'};--d:-${d.toFixed(2)}s">${fx}<i class="chr-sh"></i><img src="${chImg(id,a)}" alt="${esc(c.n)}" draggable="false"></span>`;
}
function chPlay(el,a,hold){   // tek seferlik tepki, sonra beklemeye döner
  if(!el)return;
  if(el.classList.contains('chr-v')){   // video karakter: klibi varsa bir kez oynat, sonra bekle klibine dön; yoksa video kutusuna CSS hareketi
    const id=el.dataset.ch,src=a!=='idle'&&chClip(id,a),idle=chClip(id,'idle');
    if(src){el.innerHTML=chVid(src,0);const v=el.querySelector('video');v.onended=()=>{if(!el.isConnected)return;if(el.dataset.back)el.outerHTML=chHTML(id,{s:el.style.getPropertyValue('--s')});else el.innerHTML=chVid(idle,1)}}
    else{const b=CH_KF.includes(a)?a:(CH_FALL[a]||'talk');el.classList.remove('chr-'+(el._a||'x'));void el.offsetWidth;el.classList.add('chr-'+b);el._a=b;clearTimeout(el._chT);el._chT=setTimeout(()=>el.classList.remove('chr-'+b),CH_T[b]||0)}
    return;
  }
  const id=el.dataset.ch,img=el.querySelector('img'),pz=chHasPose(id,a)&&a!=='idle';
  const ps=pz&&CH_POSE[a],b=ps?(CH_PK[ps]||'pose'):(CH_KF.includes(a)?a:(CH_FALL[a]||'talk')),t=CH_T[b]||2600;
  el.querySelectorAll('.chr-fx').forEach(x=>x.remove());
  if(ps&&CH_FX[ps]){const n=CH_FX[ps];for(let i=0;i<3;i++){const f=document.createElement('i');f.className='chr-fx';f.textContent=n;f.style.cssText=`--x:${[-30,0,30][i]+Math.random()*6-3}%;--y:${[0,-16,0][i]}%;--r:${(i-1)*18}deg;animation-delay:${.15+i*.22}s`;el.appendChild(f);setTimeout(()=>f.remove(),2400)}}
  if(img&&CHARS[id]&&CHARS[id].poses)img.src=chImg(id,pz?a:'idle');
  const sy=()=>el.classList.contains('chr-say')?' chr-say':'';   // konuşurken başlayan tepki konuşmayı kesmesin
  el.className='chr chr-'+b+(CHARS[id]&&CHARS[id].poses?' chr-pz':'')+(pz?' chr-sw':'')+sy();void el.offsetWidth;
  clearTimeout(el._chT);if(t&&!hold)el._chT=setTimeout(()=>{if(img&&CHARS[id].poses)img.src=chImg(id,'idle');el.className='chr chr-idle'+(CHARS[id].poses?' chr-pz chr-sw':'')+sy()},t);
}
// konuşan karakter: ses çalarken hafifçe "konuşur" (sekme + parıltı). scope: sadece o hikâye karesindeki karakter
function chSpeak(id,on,scope){(scope||document).querySelectorAll('.chr[data-ch="'+id+'"]').forEach(el=>el.classList.toggle('chr-say',!!on))}
// öğretmen için deneme sayfası (#karakterler): bütün kadro + her hareketin düğmesi
const CHG={on:false,sel:null};
function chGalleryHTML(){
  return `<div class="chg"><div class="chg-h"><button class="btn ghost" data-a="chgx">← Geri</button><h1>🎭 Karakterler</h1><span class="sp"></span>
  <span class="chg-hint">Bir karaktere dokun ya da hepsine aynı hareketi yaptır</span></div>
  <div class="chg-all">${CH_ANIMS.map(([k,t])=>`<button class="btn ghost" data-a="chgall" data-k="${k}">${t}</button>`).join('')}</div>
  <div class="chg-g">${Object.keys(CHARS).map(id=>`<div class="chg-c"><button class="chg-p" data-a="chgtap" data-ch="${id}">${chHTML(id,{s:'15rem'})}</button><b>${CHARS[id].e} ${esc(CHARS[id].n)}</b>
    <div class="chg-b">${CH_ANIMS.slice(1).map(([k,t])=>`<button data-a="chgone" data-ch="${id}" data-k="${k}" title="${t}">${t.split(' ')[0]}</button>`).join('')}</div>
    <div class="chg-b"><button class="chg-say" data-a="chgsay" data-ch="${id}">🔊 Sesini dinle</button></div>
    ${CHARS[id].clips&&CHARS[id].poses?`<div class="chg-b">${CHARS[id].clips.filter(k=>k!=='bekle').map(k=>`<button data-a="chgvid" data-ch="${id}" data-k="${k}">🎬 ${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div>`:''}</div>`).join('')}</div></div>`;
}
function chgAct(a,d){
  if(a==='chgx'){CHG.on=false;render();return}
  if(a==='chgall'){document.querySelectorAll('.chg .chr').forEach((el,i)=>setTimeout(()=>chPlay(el,d.k,d.k==='idle'),i*90));return}
  const el=document.querySelector(`.chg .chr[data-ch="${d.ch}"]`);
  if(a==='chgvid'){const k=Object.keys(CH_CLIP).find(x=>CH_CLIP[x]===d.k);el.outerHTML=chHTML(d.ch,{s:'15rem',v:1,back:1});chPlay(document.querySelector(`.chg .chr[data-ch="${d.ch}"]`),k);return}
  if(a==='chgsay'){   // karakterin kendi sesinden rastgele bir replik (audio/s5); sesi yoksa tarayıcı sesi
    const L=AUDL[spkName(d.ch)]||[],x=L.length?pickOne(L):{t:'Hallo! Ich bin '+CHARS[d.ch].n+'.'};
    toast('💬 '+CHARS[d.ch].n+': „'+x.t+'“');
    sayQ([{t:x.t,who:d.ch,p:(typeof STP!=='undefined'&&STP[d.ch])||1,on:()=>chSpeak(d.ch,1,document.querySelector('.chg')),off:()=>chSpeak(d.ch,0)}]);return}
  if(a==='chgone')chPlay(el,d.k);
  else if(a==='chgtap')chPlay(el,pickOne(['happy','wave','laugh','think','point','clap','proud','surprise']));
}

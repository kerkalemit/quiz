// ===== 🎭 Canlı karakterler (Pixar tarzı kadro) — ders ve hikâyelerdeki karakterler; öğrenci avatarı DEĞİL =====
// Resimler: img/karakter/<id>.png (şeffaf arka plan). İleride pozlar: img/karakter/<id>/<poz>.png (CHARS[id].poses'a eklenir).
// Kullanım: chHTML('poldi',{a:'idle',s:'10rem'}) → hareketli karakter. Tepki: chPlay(el,'happy') (bitince 'idle'e döner).
// Hareketler (resmin bütününe, ayak tabanından): idle (nefes + hafif sallanma), happy (çömel-zıpla-esne-in), sad (çökme + yavaş sallanma),
// no (hızlı "hayır" titremesi), wave (selam sallanması), think (yana eğilip düşünme), talk (konuşma ritmi), enter (yandan zıplayarak giriş).
// Gölge, karakter zıplarken küçülür/açılır. "Hareketi azalt" açık cihazlarda hareket yok.
const CHARS={   // ders/hikâye karakterleri (öğrenci avatarı değil)
  poldi:{n:'Poldi',e:'🐿️',r:'Sincap'},
  timo:{n:'Timo',e:'⚽',r:'Futbolcu'},
  max:{n:'Max',e:'🔧',r:'Mucit'},
  clara:{n:'Clara',e:'🥨',r:'Fırıncı'},
  mia:{n:'Mia',e:'🎸',r:'Müzisyen'},
  sterni:{n:'Sterni',e:'🤖',r:'Robot'},
  flora:{n:'Flora',e:'🌿',r:'Doğa'},
  opahans:{n:'Opa Hans',e:'📚',r:'Dede'},
  lina:{n:'Lina',e:'☔',r:'Yağmur'},
  benno:{n:'Benno',e:'🛹',r:'Kaykay'}
};
const CH_ANIMS=[['idle','😌 Bekle'],['happy','🎉 Sevin'],['sad','😢 Üzül'],['no','🙅 Hayır'],['wave','👋 Selam'],['think','🤔 Düşün'],['talk','💬 Konuş'],['enter','🚶 Giriş']];
const chImg=(id,pose)=>{const c=CHARS[id];return (c&&c.poses&&pose&&c.poses[pose])||'img/karakter/'+id+'.png'};
function chHTML(id,o){
  o=o||{};const c=CHARS[id];if(!c)return '';
  const a=o.a||'idle',d=o.d!=null?o.d:((Object.keys(CHARS).indexOf(id)*0.37)%2);   // her karakter biraz farklı zamanda nefes alır
  return `<span class="chr chr-${a}" data-ch="${id}" style="--s:${o.s||'10rem'};--d:-${d.toFixed(2)}s"><i class="chr-sh"></i><img src="${chImg(id,o.p)}" alt="${esc(c.n)}" draggable="false"></span>`;
}
function chPlay(el,a,hold){   // tek seferlik tepki, sonra beklemeye döner
  if(!el)return;const t={happy:2200,sad:2600,no:900,wave:1800,think:2600,talk:2400,enter:1200}[a]||0;
  el.className='chr chr-'+a;void el.offsetWidth;
  clearTimeout(el._chT);if(t&&!hold)el._chT=setTimeout(()=>{el.className='chr chr-idle'},t);
}
// öğretmen için deneme sayfası (#karakterler): bütün kadro + her hareketin düğmesi
const CHG={on:false,sel:null};
function chGalleryHTML(){
  return `<div class="chg"><div class="chg-h"><button class="btn ghost" data-a="chgx">← Geri</button><h1>🎭 Karakterler</h1><span class="sp"></span>
  <span class="chg-hint">Bir karaktere dokun ya da hepsine aynı hareketi yaptır</span></div>
  <div class="chg-all">${CH_ANIMS.map(([k,t])=>`<button class="btn ghost" data-a="chgall" data-k="${k}">${t}</button>`).join('')}</div>
  <div class="chg-g">${Object.keys(CHARS).map(id=>`<div class="chg-c"><button class="chg-p" data-a="chgtap" data-ch="${id}">${chHTML(id,{s:'15rem'})}</button><b>${CHARS[id].e} ${esc(CHARS[id].n)}</b>
    <div class="chg-b">${CH_ANIMS.slice(1).map(([k,t])=>`<button data-a="chgone" data-ch="${id}" data-k="${k}" title="${t}">${t.split(' ')[0]}</button>`).join('')}</div></div>`).join('')}</div></div>`;
}
function chgAct(a,d){
  if(a==='chgx'){CHG.on=false;render();return}
  if(a==='chgall'){document.querySelectorAll('.chg .chr').forEach((el,i)=>setTimeout(()=>chPlay(el,d.k,d.k==='idle'),i*90));return}
  const el=document.querySelector(`.chg .chr[data-ch="${d.ch}"]`);
  if(a==='chgone')chPlay(el,d.k);
  else if(a==='chgtap')chPlay(el,pickOne(['happy','wave','talk','think']));
}

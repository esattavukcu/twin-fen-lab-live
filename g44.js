(()=>{
'use strict'
const id=document.currentScript.dataset.sim, nested=id==='akim/serbest', root=document.documentElement
if(new URLSearchParams(location.search).has('old'))return
try{if(nested&&new URLSearchParams(parent.location.search).has('old'))return}catch{}
const $=s=>document.querySelector(s), bar=$(id==='tutulma'?'main>nav':['kuvvet','stadyum','gol'].includes(id)?'body>nav':'header')
if(!bar)return
const topics={
 renk:['#203246',''],tutulma:['#081025',''],kuvvet:['#528aa7','pist'],stadyum:['#4687b1','saha'],gol:['#597e9b','kiyi'],enerji:['#4e92c5','vadi'],mevsim:['#050f1e','uzay'],golge:['#291521','sahne'],denge:['#785339','suatolyesi'],lamba:['#29293c','masa'],kollar:['#252136','masa'],surtunme:['#396b97','dag'],direnc:['#553725','../set/devretahta'],hal:['#675145','../denge/suatolyesi'],bezelye:['#325337','../set/bahce'],yansima:['#221634','../golge/sahne'],seker:['#8f6d45','mutfak'],akim:['#824f2e','../ayirac/oak67'],'akim/serbest':['#65412e','../../ayirac/oak67'],is:['#445368','../set/depo'],mercek:['#112e32',''],ses:['#343748','../set/muzik'],tepkime:['#714430','tezgah'],sogurma:['#3973a2','../set/bahce'],genlesme:['#6b5038','../set/tezgah'],buz:['#4f6580','../set/tezgah'],kutle:['#092337','ekvator'],isin:['#0d1f35',''],ayirac:['#493a37','studio67']
}
const [color,img]=topics[id]
root.dataset.g44=id
bar.setAttribute('data-glass','')
bar.style.setProperty('--tone',color)
if(img)bar.style.setProperty('--photo','url("'+new URL(img+'.webp',location.href).href+'")')
const svg=p=>'<svg width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="'+p+'"/></svg>'
const button=(name,title,path,click)=>{
 let b=document.createElement('button');b.id='g44'+name;b.type='button';b.title=title;b.setAttribute('aria-label',title)
 b.innerHTML=svg(path);b.onclick=click;return b
}
let host
try{host=(nested?parent.parent:parent).sadeHost}catch{}
const home=button('Home','Simülasyonlar','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',()=>host?host.home():location.href=(nested?'../../':'../')+'index.html')
const plan=button('Plan','Ders planı','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',()=>host.plan(nested?'akim':id))
const full=button('Full','Tam ekran','M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',async()=>{
 try{if(host)return host.full();if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}catch{full.title='Tam ekran için tarayıcı menüsünü kullan'}
})
bar.prepend(home)
if(host?.plan)bar.append(plan)
bar.append(full)
// Use the original controls, including each experiment’s disabled and conditional states.
const groups={tutulma:'.modes button',stadyum:'#solo,#duo,#free',gol:'#lab,#view,#pier',is:'#crane,#winch',mercek:'#closeup,#rays',ses:'#test,#design',tepkime:'#beads,#mass',genlesme:'#lab,#train',buz:'#thermal,#pane',golge:'#bench,#front',direnc:'#distance,#thick,#typeOnly,#free,#lost',bezelye:'#color,#shape'}
const choices=Array.from(bar.querySelectorAll(groups[id]||':scope > nav button'))
const clean=b=>b.textContent.trim().replace(/\s+/g,' ')
if(choices.length>1){
 const sel=button('Mode','Bölüm seç','M6 9l6 6 6-6',()=>toggle(!bar.hasAttribute('data-expanded')))
 let label=document.createElement('span');sel.prepend(label);home.after(sel)
 const menu=document.createElement('div');menu.id='g44List';menu.setAttribute('role','group');menu.setAttribute('aria-label','Bölümler');menu.hidden=true
 bar.append(menu)
 const current=()=>choices.find(b=>b.matches('[aria-pressed=true],[aria-selected=true],.active,.current,.selected,.chosen,.on'))||choices.find(b=>!b.hidden)||choices[0]
 function sync(){
  const t=clean(current());sel.disabled=choices.every(b=>b.hidden||b.disabled)
  if(label.textContent!==t){label.textContent=t;sel.setAttribute('aria-label',t+' · Bölüm seç')}
 }
 function toggle(on){
  bar.toggleAttribute('data-expanded',on);sel.setAttribute('aria-expanded',String(on));menu.hidden=!on
  if(!on)return
  menu.replaceChildren()
  for(let b of choices){
   if(b.hidden||b.style.display==='none'||b.classList.contains('hidden'))continue
   let item=document.createElement('button');item.type='button';item.textContent=clean(b);item.disabled=b.disabled
   item.setAttribute('aria-pressed',String(current()===b))
   item.onclick=()=>{toggle(false);sel.focus();b.click();sync()};menu.append(item)
  }
  menu.querySelector('button:not(:disabled)')?.focus({preventScroll:true})
 }
 toggle(false)
 const observer=new MutationObserver(sync)
 for(let b of choices){
  b.setAttribute('data-original-mode','')
  observer.observe(b,{attributes:true,childList:true,characterData:true,subtree:true})
 }
 sync()
 if(id==='bezelye'){
  const tabs=$('#tabs'),refresh=()=>{sel.hidden=tabs.classList.contains('simple')}
  refresh();new MutationObserver(refresh).observe(tabs,{attributes:true})
 }
 document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!sel.contains(e.target))toggle(false)},true)
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){toggle(false);sel.focus();e.stopPropagation()}},true)
 menu.addEventListener('focusout',e=>{if(e.relatedTarget&&!menu.contains(e.relatedTarget)&&e.relatedTarget!==sel)toggle(false)})
}
const book=bar.querySelector('#book,#log,#notebook,#bookBtn,#notes,#journal,#open')
if(book){
 book.setAttribute('data-journal','');book.title='Defterim'
 function count(){
  const n=clean(book).match(/\d+/)?.[0]||'0'
  book.dataset.records=n;book.setAttribute('aria-label','Defterim · '+n)
 }
 count();new MutationObserver(count).observe(book,{childList:true,characterData:true,subtree:true})
}
const audio=bar.querySelector('#audio73,#mute,#effect')
if(audio){
 audio.setAttribute('data-audio','')
 const update=()=>{let name=clean(audio);audio.title=name;audio.setAttribute('aria-label',name);audio.toggleAttribute('data-muted',name.includes('kapalı'))}
 update();new MutationObserver(update).observe(audio,{childList:true,subtree:true,characterData:true})
}
// Change only complete, known opening instructions. Results and variable measurements stay live.
const phrases={
 genlesme:['Önce tahmin et, küreyi bırak. Sonra yalnız halkayı ısıt. + ve − ile 5 °C değiştir.','Küreyi bırak. Sonra yalnız halkayı ısıt.'],
 bezelye:['Sarı ve yeşil tohumlu bitkileri çaprazladık. Baklayı aç.','Baklayı aç, tohum renklerini incele.'],
 renk:['Işığı değiştir. A ve B’yi aynı renkte göster.','A ve B hangi ışıkta aynı görünür?'],
 tutulma:['Ay’ı yukarı veya aşağı sürükle.','Ay’ı yukarı veya aşağı taşı.'],
 stadyum:['Koşucu 20 saniye sonra nerede olur? Piste dokun.','20 saniye sonraki konumu pistte işaretle.'],
 gol:['Donunca nereye gelir? Kapta işaretle.','Buzun ulaşacağı seviyeyi işaretle.'],
 mevsim:['Güneş ışınlarının geliş açısı (öğle)','Öğle vakti geliş açısı'],
 denge:['İki suyu ölç. Kupada hangi desen çıkacak?','İki suyun sıcaklığını ölç.'],
 lamba:['Bir pil daha tak. Ampulün ışığı nasıl değişecek?','Bir pil daha tak. Parlaklık değişti mi?'],
 kollar:['Aynı pil, aynı iki ampul. Bağlantı değişirse parlaklık değişir mi?','Bağlantı parlaklığı nasıl etkiler?'],
 surtunme:['Kızak hangi zeminde daha uzağa kayar?','Kızak nerede daha uzağa kayar?'],
 direnc:['Ampule dokunmadan ışığı kısabilir misin? Sarı mandalı kaydır.','Sarı mandalı kaydırarak ışığı kıs.'],
 yansima:['Yansıyan ışının geçeceğini düşündüğün noktaya dokun.','Yansıyan ışın nereden geçer? İşaretle.'],
 is:['Önce yükü kaldır. 1 m ve 2 m için ölçümleri karşılaştır.','Yükü 1 m ve 2 m kaldır. Yapılan işi karşılaştır.'],
 mercek:['Merceği sürükle. Aynı ayrıntıyı iki mercekten incele.','Merceği ayrıntının üzerine sürükle.'],
 ses:['Taş ve süngeri karşılaştır. Hangisinden daha çok ses geri döner?','Hangisi daha çok ses yansıtır?'],
 tepkime:['Bu altı atomla iki su molekülü kurabilir misin?','Üç atom çiftini seç, iki su molekülü kur.'],
 sogurma:['Sıcaklık değişimini görmek için süreyi ilerlet.','Süreyi ilerlet, sıcaklıkları karşılaştır.'],
 buz:['Isı yönünü seç ve başlangıç ölçümünü al.','Isı yönünü seç, ilk ölçümü al.'],
 kutle:['Taşı Ay’a götürürsek kütlesi mi değişir, ağırlığı mı?','Ay’da kütle mi değişir, ağırlık mı?'],
 ayirac:['Hangi sıvı asit, hangisi baz? Mor lahanayı tüplere damlat.','Mor lahana suyunu tüplere damlat.']
}
if(phrases[id]){
 const [a,b]=phrases[id]
 const trim=node=>{
  if(node.nodeType===3&&node.data.trim()===a&&!node.parentElement?.closest('dialog,script,style'))node.data=b
 }
 const walk=n=>{if(n.nodeType===3)trim(n);else if(n.nodeType===1&&n.tagName!=='svg'){let t=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);while(t.nextNode())trim(t.currentNode)}}
 walk(document.body)
 new MutationObserver(ms=>{for(let m of ms){if(m.type==='characterData')trim(m.target);else m.addedNodes.forEach(walk)}}).observe(document.body,{childList:true,subtree:true,characterData:true})
}
// Instruments appear at the point of use. Keep the original nodes, events and measurements.
function tuck(parent,selector,title,insertBefore){
 const p=$(parent),buttons=[...document.querySelectorAll(selector)]
 if(!p||!buttons.length)return
 const control=document.createElement('button')
 control.type='button';control.className='gTools'
 function expand(open){
  control.textContent=title+(open?'  ▴':'  ▾')
  control.setAttribute('aria-expanded',String(open))
  for(let b of buttons)b.classList.toggle('gTucked',!open)
 }
 control.onclick=()=>expand(control.getAttribute('aria-expanded')!=='true')
 p.insertBefore(control,insertBefore?$(insertBefore):null)
 p.addEventListener('keydown',e=>{if(e.key==='Escape'){expand(false);control.focus()}})
 expand(false)
}
if(id==='genlesme')tuck('aside','#holeQ,#holeGuess','Delik tahmini','#holeQ')
if(id==='enerji')tuck('.review','.frames','Hareketin evreleri','.frames')
if(id==='mevsim')tuck('footer','.selects','Düzenek','.selects')
if(id==='tepkime')tuck('#inventory','#left','Kalan atom çiftleri','#left')
if(id==='seker')tuck('footer','#same,#predict87','Tahmin ve kopyalama','#predict87')
if(id==='sogurma')tuck('header','#trade,#challenge','Ek deneyler','#challenge')
if(id==='ayirac'){
 const work=$('#work'),button=$('#shelfToggle')
 const shelf=document.createElement('button')
 shelf.type='button';shelf.textContent='Örnekler';shelf.title='Örnek rafını aç veya gizle'
 home.after(shelf)
 function update(open){
  work.classList.remove('collapsed');work.classList.toggle('gShelf',!open)
  shelf.setAttribute('aria-expanded',String(open))
  shelf.textContent=open?'Rafı gizle':'Örnekler'
  button.lastChild.textContent=open?'Rafı gizle':'Şişeler'
 }
 shelf.onclick=()=>update(work.classList.contains('gShelf'))
 button.onclick=shelf.onclick
 choices.forEach(b=>b.addEventListener('click',()=>update(true)))
 update(false)
}
if(id==='mevsim'){
 const toggle=$('footer .gTools')
 function dims(){
  if(toggle.getAttribute('aria-expanded')==='false')toggle.textContent='Çubuk '+$('#pole').selectedOptions[0].text+'  ·  Eğim '+$('#tilt').selectedOptions[0].text+'  ▾'
  else toggle.textContent='Kapat  ▴'
 }
 toggle.addEventListener('click',dims)
 $('footer').addEventListener('change',dims)
 $('footer').addEventListener('keydown',dims)
 $('#reset').addEventListener('click',dims)
 dims()
}
const primaries={
 renk:'#lamp1',tutulma:'#move',kuvvet:'#morea',stadyum:'#run',gol:'#play',enerji:'#go',mevsim:'#calendar',golge:'#object',denge:'#read',lamba:'[aria-label="Bir pil ekle"]',kollar:'#hint',surtunme:'#go',direnc:'#rightclip',hal:'#go',bezelye:'#pod',yansima:'#angle',seker:'#run',akim:'#lever',is:'#shortLift',mercek:'#mark',ses:'#compare',tepkime:'#action',sogurma:'#play',genlesme:'#run',buz:'#run',kutle:'#w0',isin:'#show',ayirac:'#tools button'
}
function cue(){
 const a=primaries[id]&&$(primaries[id])
 if(!a||a.disabled||a.type==='range'||a.offsetWidth>215||['kollar','mercek','yansima','stadyum','tepkime','kutle','gol','seker','renk'].includes(id))return
 a.dataset.start=''
 function clear(e){if(bar.contains(e.target))return;a.removeAttribute('data-start');for(let event of ['pointerdown','keydown','click'])document.removeEventListener(event,clear,true)}
 for(let event of ['pointerdown','keydown','click'])document.addEventListener(event,clear,true)
}
if(document.readyState==='complete')cue();else window.addEventListener('load',cue,{once:true})

// Draw one uninterrupted backdrop behind the top controls without moving instruments.
const scene=({kuvvet:'.scene',stadyum:'#sprint',gol:'#bench',enerji:'main',mevsim:'main',golge:'main',denge:'main',surtunme:'#park',direnc:'main',hal:'#desk',bezelye:'main',yansima:'#stage',seker:'#glass',akim:'#learn',is:'main section',ses:'main section',sogurma:'#greenhouse',genlesme:'#table',kutle:'main',ayirac:'#work'})[id]
if(scene&&$(scene)){
 const el=$(scene)
 
 function paint(){
  let h=el.offsetHeight,w=el.offsetWidth,top=bar.offsetHeight
  if(!w||!h||innerWidth<1000||innerHeight<630)return
  const bg=getComputedStyle(el).backgroundImage
  if(!bg.includes('url('))return
  const file=bg.match(/url\(["']?([^"')]+)["']?\)/)?.[1]
  if(!file)return
  bar.style.setProperty('--photo','url("'+file+'")')
  bar.style.setProperty('--paintH',(h+top)+'px')
  bar.style.setProperty('--paintW',w+'px')
  bar.style.setProperty('--paintX',(el.getBoundingClientRect().x-bar.getBoundingClientRect().x)+'px')
  bar.classList.add('continuous')
  el.style.backgroundSize='100% '+(h+top)+'px'
  el.style.backgroundPosition='center -'+top+'px'
 }
 const ro=new ResizeObserver(paint);ro.observe(el);ro.observe(bar)
 if(id==='kutle')new MutationObserver(paint).observe(el,{attributeFilter:['data-place']})
 paint()
}

window.dispatchEvent(new Event('resize'))
})()

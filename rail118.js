;(()=>{
'use strict'
const tag=document.currentScript,id=tag.dataset.lab,ref=!!tag.dataset.reference,nested=id==='akim/serbest'
const q=(s,root=document)=>root.querySelector(s),many=(s,root=document)=>Array.from(root.querySelectorAll(s))
const create=(t,c='')=>{const x=document.createElement(t);x.className=c;return x}
let host
try{host=(nested?parent.parent:parent).sadeHost}catch{}
if(!host&&parent!==window&&location.protocol==='file:'){
 host=Object.fromEntries(['how','home','plan','full'].map(action=>[action,()=>parent.postMessage({channel:'twin-local-118',action},'*')]))
 if(id==='akim')addEventListener('message',e=>{
  if(e.source===q('#workbench')?.contentWindow&&e.data?.channel==='twin-local-118'&&Object.hasOwn(host,e.data.action))host[e.data.action]()
 })
 if(ref){
  if(q('#labHome,#homeLab'))q('#labHome,#homeLab').onclick=host.home
  if(q('#labFull'))q('#labFull').onclick=host.full
 }
}
const root=document.documentElement,bar=q(ref?'#altLab':['stadyum','gol'].includes(id)?'body>nav':'header')
if(!bar)return
const pics={
 home:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 exit:'M9 3v6H3m12-6v6h6M9 21v-6H3m12 0h-6v6',
 plan:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 video:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M10 8l6 4-6 4z',
 audio:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
 silent:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
 records:'M9 4H5v17h14V4h-4M9 2h6v5H9zM9 11h6M9 15h6',
 graph:'M3 3v18h18M6 16l4-6 4 2 6-8',
 undo:'M8 5 3 10l5 5M3 10h11q7 0 7 9',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2.2Q12 12 12 14m0 3v.1',
 prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7'
}
const svg=key=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+pics[key]+'"/></svg>'
const uiCSS=':host{box-sizing:border-box;min-width:0;display:block;line-height:1.2;font:600 clamp(14px,1.05vw,18px)/1.2 inherit;color:#edf6ff;color-scheme:dark} *{box-sizing:border-box} [hidden]{display:none!important}button,input,select{font:inherit;color:inherit;touch-action:manipulation}button,select{box-shadow:0 2px 4px #03132930;display:inline-flex;align-items:center;justify-content:center;flex:none;background:#192f49;color:#edf7ff;min-width:48px;min-height:48px;border-radius:12px;border:1px solid #435a75;padding:5px 12px;gap:7px;cursor:pointer;white-space:nowrap;position:relative;font-weight:600}button:hover:enabled,select:hover{border-color:#8cded7;background:#234561}button.active,button.active:hover:enabled{background:#ffdd98;color:#0a1d30;border-color:#ffe5ac;box-shadow:inset 0 -3px #dbac59}button:active:enabled{transform:translateY(1px)}button:disabled,select:disabled{opacity:.47;cursor:default}button:focus-visible,select:focus-visible,input:focus-visible{outline:3px solid #7af6ec;outline-offset:-3px}svg{width:22px;height:22px;stroke:currentColor;stroke-width:1.9;stroke-linejoin:round;stroke-linecap:round;fill:none;flex:none}.icon{padding:0;width:48px}.count{position:absolute;right:0;top:0;border-radius:15px;min-width:18px;background:#80eada;color:#0e2436;font-size:12px;padding:1px 4px}.strip,.group,.track,.top{display:flex;align-items:center;gap:6px}.strip{width:100%;padding:6px clamp(8px,1.1vw,24px);background:#0d1c30;border-top:1px solid #3b516e;min-height:61px;isolation:isolate}.group{flex:none}.group:not(:empty)+.group:not(:empty){border-left:1px solid #385167;padding-left:10px;margin-left:4px}.track{flex:auto;min-width:0;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin;scrollbar-color:#4b7991 #0d1c30;scroll-padding:6px}.track::-webkit-scrollbar{height:4px}.track::-webkit-scrollbar-thumb{background:#497589;border-radius:6px}.top{justify-content:space-between;position:absolute;inset:0;padding:3px 1.2vw;background:#0a1626;z-index:4}.top button{background:#0c1b30e8}.edge{background:#113c51;color:#9affee}.video{color:#a4fcf1}.wrap{background:#14283f;display:flex;align-items:center;padding:0 9px;gap:8px;white-space:nowrap;border-radius:12px}.wrap input{width:132px;min-height:48px;accent-color:#75eadc;touch-action:none}.wrap output{min-width:3.5em;text-align:center;color:#89f4e1;font-variant-numeric:tabular-nums}.pic{display:flex;flex-direction:column;gap:2px;font-size:14px;padding:3px 11px}.pic img{height:27px;min-width:34px;max-width:72px;object-fit:contain}.tile{max-width:205px;white-space:normal;line-height:1.1}.group:empty{display:none}.small{display:none}@media(max-width:1200px){button,select{padding-inline:9px}.strip,.track,.group{gap:5px}.video span{display:none}.video{padding:0;width:48px}}@media(max-width:780px){.strip{flex-wrap:wrap;justify-content:flex-end}.track{flex-basis:66%;order:1}.edge{order:1}.right{order:2;margin:0 auto;overflow:auto;max-width:100%}.top{padding-inline:6px}.group{gap:5px}}'
function element(name){
 const h=create(name),s=h.attachShadow({mode:'open'}),style=create('style')
 style.textContent=uiCSS;s.append(style)
 h.style.fontSize='clamp(14px,1.05vw,18px)';h.style.fontWeight='600'
 return [h,s]
}
function button(key,title,click,caption=false){
 const b=create('button',caption?'':'icon')
 b.type='button';b.title=title;b.setAttribute('aria-label',title)
 b.innerHTML=svg(key)
 if(caption){const span=create('span');span.textContent=title;b.append(span)}
 b.onclick=click;return b
}
const [hostBar,dock]=element('twin-rail')
const how=button('video','Nasıl kullanılır?',()=>host?.how(),true)
how.classList.add('video')
const plan=button('plan','Ders planı',()=>host?.plan())
if(ref){
 if(host){hostBar.style.cssText+=';flex:none;display:flex;align-items:center;gap:6px';dock.append(plan,how);bar.append(hostBar)}
 return
}

const container=bar.parentElement
const [topHost,top]=element('twin-corners')
const utility=create('div','top'),icons=create('div','group')
const home=button('home','Deneyler',()=>host?host.home():location.assign((nested?'../../':'../')+'index.html#simulasyonlar'),true)
const full=button('full','Tam ekran',async()=>{
 try{if(host){await host.full();return}if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}catch{full.title='Tarayıcıdan tam ekrana geç'}
})
const audioSel='#soundFx,#audio73,#effect,#mute,#speaker,#sound'
let effects=false,effectsCtx
function click118(){
 if(!effects||window.name==='twin-demo-118')return
 try{
  const ctx=effectsCtx??=new (window.AudioContext||window.webkitAudioContext)()
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  const t=ctx.currentTime,b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.032),ctx.sampleRate),d=b.getChannelData(0)
  for(let i=0;i<d.length;i++)d[i]=(Math.random()-.5)*.085*Math.exp(-6*i/d.length)
  const src=ctx.createBufferSource();src.buffer=b;src.connect(ctx.destination);src.start(t)
 }catch{effects=false}
}
const sound=button('silent','Sesi aç',()=>{
 const a=q(audioSel,bar)
 if(a)a.click()
 else{effects=!effects;click118()}
 sync()
})
document.addEventListener('click',e=>{
 if(!effects||e.composedPath().includes(sound))return
 if(e.composedPath().some(n=>n.localName==='button')&&!bar.contains(e.target)&&!e.target.hasAttribute('data-delegate118'))click118()
},true)
function updateFull(){
 let on=!!document.fullscreenElement
 try{on||=!!(nested?parent.parent:parent).document.fullscreenElement}catch{}
 const label=on?'Tam ekrandan çık':'Tam ekran'
 if(full.title!==label){full.innerHTML=svg(on?'exit':'full');full.title=label;full.setAttribute('aria-label',label)}
}
document.addEventListener('fullscreenchange',updateFull)
try{
 const owner=(nested?parent.parent:parent).document
 if(owner!==document){
  owner.addEventListener('fullscreenchange',updateFull)
  addEventListener('pagehide',()=>owner.removeEventListener('fullscreenchange',updateFull),{once:true})
 }
}catch{}
const readout118=create('span')
readout118.style.cssText='text-align:center;font-size:clamp(12px,1.15vw,18px);font-weight:650;color:#ffdf9d;line-height:1.2;overflow:auto;max-height:48px'
readout118.setAttribute('role','status')
utility.append(home,readout118,icons);top.append(utility);icons.append(full,sound)
const strip=create('div','strip'),track=create('div','track'),modes=create('div','group'),things=create('div','group'),right=create('div','group right')
const prev=button('prev','Önceki araçlar',()=>track.scrollBy({left:-track.clientWidth*.78,behavior:'smooth'})),next=button('next','Sonraki araçlar',()=>track.scrollBy({left:track.clientWidth*.78,behavior:'smooth'}))
prev.classList.add('edge');next.classList.add('edge');prev.hidden=next.hidden=true
track.append(modes,things);strip.append(prev,track,next,right);dock.append(strip)
function edges(){
 const overflow=track.scrollWidth>track.clientWidth+2
 if(!overflow&&prev.hidden===false){prev.hidden=next.hidden=true}
 else if(overflow&&prev.hidden)prev.hidden=next.hidden=false
 prev.disabled=track.scrollLeft<2;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2
}
track.onscroll=edges
const style=create('style')
// Keep original object bindings and selectors intact, including regenerated choices.
style.textContent='html[data-rail] body [data-origin118]{position:absolute!important;inset:0 0 auto!important;opacity:0!important;pointer-events:none!important;z-index:-1!important;overflow:hidden!important;max-height:52px!important}html[data-rail] body [data-delegate118]{visibility:hidden!important;pointer-events:none!important}html[data-rail] body [data-delegate118] *{visibility:hidden!important;pointer-events:none!important}html[data-rail] body [data-delegate118="fold"]{position:absolute!important;max-width:1px!important;max-height:1px!important;overflow:hidden!important;inset:0 auto auto 0!important;padding:0!important;margin:0!important;border:0!important;min-width:0!important;min-height:0!important}html[data-rail] body [data-piece118]{cursor:grab;box-shadow:none!important;outline:none;border-color:transparent!important;background-color:transparent!important}html[data-rail] body twin-corners{display:block;position:relative;width:100%;height:54px;flex:0 0 54px;z-index:6;min-width:0}html[data-rail] body twin-rail{display:block;position:relative;width:100%;order:99;flex:none;z-index:6;min-width:0}html[data-rail] body[data-lab=serbest]>:is(twin-rail,twin-corners){display:none!important}html[data-rail=stadyum] body:not(.openField),html[data-rail=gol] body:not(.pierMode){grid-template-rows:54px minmax(0,1fr) auto auto!important}html[data-rail=stadyum] body.openField{grid-template-rows:54px minmax(0,1fr) auto!important}html[data-rail] body [data-railroot]{min-width:0}html[data-rail] [data-origin118] :is(#g44Mode,#g44List){display:none!important}html[data-rail=ay] body.fresh #app>header nav{display:flex!important}html[data-rail=ay] body.fresh #app>header nav>button:not([hidden]){display:flex!important}html[data-rail=isi] #valley .place{opacity:0!important}html[data-rail=isi] #valley .panel{cursor:default!important}html[data-rail=isi] #valley .panel:focus-visible,html[data-rail=isi] #valley .place:focus-visible{opacity:1!important;outline:2px solid #ffdb86}html[data-rail=seker] #tag,html[data-rail=seker] .panel label:has([data-delegate118]),html[data-rail=seker] #work .choices{visibility:hidden}html[data-rail=direnc] #ticks button{background:none!important;box-shadow:none!important;border-color:transparent!important}html[data-rail] body [data-origin118] #circuit118{display:flex}html[data-rail] body [data-origin118] #circuit118 button{display:block!important}html[data-rail] body [data-railroot]{min-width:0;max-width:100%}html[data-rail] [data-origin118] .brand{display:none!important} html[data-rail] [data-origin118] [hidden]{display:none!important} @media(max-width:800px){html[data-rail] body,html[data-rail] body [data-railroot]{overflow-y:auto!important;min-height:100dvh;height:auto!important}html[data-rail] body twin-rail{position:sticky;bottom:0}}'
const special={
 ay:'#scale,#rays,#sight,#scope,#holdMoon,#save,#left,#right,#amount,#add,#test',
 isi:'#chart,#winter,#out,#summer,#valley .place,#valley .panel',
 optik:'#material,#quick,#readNow',
 renk:'#hotspots button,#detail button',
 stadyum:'#sprint input[type=range],#sprint button,#meadow button',
 gol:'#deep,#homeSample,#estimate,#calculate,#jettyTools button',
 enerji:'#revealSum,#less,#more,#peak button',
 mevsim:'#scale',
 golge:'#rig button,#theatre button',
 denge:'#photo,#touches button,#handle,#leftBottle,#rightBottle',
 kollar:'#desk #next,main aside button,main button:is([data-pin],[data-lamp],[data-choose],[data-cut],[data-op])',
 surtunme:'#mat,#padSpan,#launcher',
 direnc:'#lever,#beacon,#length,#slidePair',
 bezelye:'#a,#b,#pin,#pod,#seen,#odds,#tray>button',
 yansima:'#pulse,#special,#fx',
 seker:'#sugar,#left,#right,#alarm,#work .panel input,#work .panel button',
 akim:'#graphBtn,#lever,#ammeter,#voltmeter,#assist,#pathChoice,#powerLabel,#lamp,#lamp2,#lamp3,#gate,#amp,#volt,#wireAction,#sheet button',
 is:'main aside button',
 mercek:'main aside button,#depth',
 ses:'#speaker,#part1,#part2,#audition button,main aside button',
 tepkime:'#startSix,#clearChoice,#track,#example,#undo,#predict button,#bag,#pool button,[data-slot]',
 sogurma:'#shade0,#shade1,#can0,#can1,#colors0 button,#colors1 button',
 genlesme:'#smallBall,#equalBall,#largeBall,#zoom,#idea,#holeGuess button,main aside button',
 buz:'#cube,#preMix,#phases button,#drop,#save,#choices button',
 kutle:'main button',
 isin:'main button',
 ayirac:'#shelfToggle,#switchShelf,#make,#special,#stash,#moreTube,#sources button,#rack button,[data-drag="slot"],[data-drag="pin"],#kept button',
 'akim/serbest':'#ampDone'
}
const physical={
 renk:'#hotspots button',
 kollar:'[data-pin],[data-lamp],[data-cut],[data-op]',
 ayirac:'[data-drag]',isi:'.place,.panel',denge:'#touches button,#leftBottle,#rightBottle,#handle',direnc:'#lever,#beacon',
 akim:'#lamp,#lamp2,#lamp3,#gate,#amp,#volt,#ammeter,#voltmeter,#lever',ses:'#speaker,#part1,#part2',
 sogurma:'#can0,#can1',bezelye:'#pod,#tray button',tepkime:'#pool button,[data-slot],#bag',seker:'#sugar,#left,#right',surtunme:'#launcher',
 buz:'#cube',genlesme:'#smallBall,#largeBall,#equalBall'
}
const nameMap={
 out:'Dışarısı',amount:'Aydınlık',estimate:'Tahmin',depth:'Uzaklık',length:'Tel uzunluğu',
 a:'1. ebeveyn',b:'2. ebeveyn',leftBottle:'Sol kap',rightBottle:'Sağ kap',speaker:'Ses gönder',
 minus:'−',plus:'+',left:'Sol',right:'Sağ',handle:'Termometre',save:'Kaydet',history:'Geçmiş',
 add:'Ekle',part1:'1. yüzey',part2:'2. yüzey',lamp:'Ampul 1',lamp2:'Ampul 2',lamp3:'Ampul 3',
 ammeter:'Ampermetre',voltmeter:'Voltmetre',gate:'Anahtar',amp:'Ampermetre',volt:'Voltmetre',lever:'Anahtar',
 bag:'Torba',receipt:'Sevk fişi',cube:'Buz ekle',a0:'A',b0:'B',scale:'Ölçek',rays:'Işınlar',sight:'Görüş',quick:'Ölçümler',
 undo:'Geri al',reset:'Sıfırla',book:'Kayıtlar',notes:'Kayıtlar',info:'Deney rehberi',help:'Deney rehberi',guide:'Deney rehberi',teach:'Öğretmen rehberi'
}
const historyIds='book log notes journal bookBtn open logRay notebook'.split(' ')
const omit='#g44Home,#homeLab,#otherLab,#modeLab,#full,#fsLab,#wide,#g44Plan,#g44Full,#g44Mode,#g44List *,#shelfToggle,'+audioSel
const getText=x=>(x||'').replace(/\s+/g,' ').trim()
const toolKey=x=>historyIds.includes(x.id)?'records':({undo:'undo',back:'undo',reset:'reset',again:'reset',info:'help',help:'help',guide:'help',teach:'help',more:'help',graphBtn:'graph',chart:'graph'})[x.id]
const records=new Map()
function visible(x){
 if(!x.isConnected||x.closest('[hidden],dialog,template,#oldBar')||x.type==='hidden')return false
 if(x.closest('[data-origin118]')&&x.matches(omit)&&!(id==='ayirac'&&x.id==='shelfToggle'))return false
 if(id==='direnc'&&x.id==='length')return !!q('#ticks')?.getClientRects().length
 if(x.matches('[disabled]')&&x.getAttribute('style')?.includes('display: none'))return false
 if(x.closest('[data-origin118]')&&id==='ay'&&x.matches('#explore,#create'))return true
 return x.getClientRects().length>0&&getComputedStyle(x).display!=='none'
}
function showState(x,r){
 const b=r.ctrl
 if(r.input&&!r.select){
  for(const k of ['min','max','step'])if(b[k]!==x[k])b[k]=x[k]
  if(dock.activeElement!==b||b.value!==x.value)b.value=x.value
 }
 b.disabled=x.matches(':disabled,[aria-disabled="true"]')
 const status=x.matches('[aria-pressed=true],[aria-selected=true],[aria-checked=true],.sel,.active,.current,.selected,.chosen,.on,.picked,.is-active,.checked')
 const raw=getText(x.textContent),aria=x.getAttribute('aria-label')||x.title||''
 const icon=r.icon
 let caption=r.input?nameMap[x.id]||aria||x.labels?.[0]?.childNodes[0]?.textContent||'Değer':
  icon==='graph'?'Grafik':icon==='records'?'Kayıtlar':icon==='help'?(aria||'Deney rehberi'):icon==='reset'?'Sıfırla':icon==='undo'?'Geri al':
  ((raw&&raw.length<=32&&raw!=='?')?raw:nameMap[x.id]||aria||raw||x.querySelector('img')?.alt||'Seç')
 if(x.closest('#circuit118')&&r.select)caption='Kablo'
 if(id==='seker'&&x.closest('#work .panel')&&!r.input)caption=(x.closest('.a')?'A':'B')+' · '+caption
 if(id==='seker'&&x.matches('#left,#right'))caption=aria
 if(id==='stadyum'&&x.matches('.forecast'))caption='Tahmin (m)'
 if(r.select&&!aria&&!nameMap[x.id]&&!x.closest("#circuit118"))caption='Seçim'
 if(id==='kollar'&&x.matches('[data-pin],[data-lamp],[data-cut],[data-op],[data-choose]')){
  const side=x.closest('[data-index]')
  caption=(side&&q('.pickSide',side)?(+side.dataset.index?'B · ':'A · '):'')+(aria||caption)
 }
 if(id==='isi'&&x.matches('.place'))caption=aria||caption
 if(id==='renk'&&x.closest('#hotspots'))caption=(aria||caption).replace(' tişörtünü incele','').replace(' tişörtünü seç','')
 if(id==='akim'&&x.matches('#gate,#lever,#lamp,#lamp2,#lamp3'))caption=(x.id.startsWith('lamp')?((x.id.slice(4)||1)+'. '):'')+(aria||caption)
 if(id==='denge'&&x.matches('#handle'))caption='Termometre'
 if(id==='direnc'&&x.id==='lever')caption=aria||caption
 const title=(icon==='records'?'Kayıtlar':aria||caption)
 b.setAttribute('aria-label',title);b.title=title
 if(!r.input){
  b.classList.toggle('active',status)
  if(x.hasAttribute('aria-pressed')||x.hasAttribute('aria-selected')||status)b.setAttribute('aria-pressed',String(status))
  else b.removeAttribute('aria-pressed')
 }
 if(r.select){
  const list=x.innerHTML
  if(list!==r.last){b.innerHTML=list;r.last=list}
  b.value=x.value
 }
 if(r.output)r.output.textContent=x.getAttribute('aria-valuetext')||x.value+(x.id==='out'||id==='seker'?' °C':x.id==='amount'?'%':'')
 if(r.caption&&r.caption.textContent!==caption)r.caption.textContent=caption
 if(r.input&&x.matches('input[type=range]')){
  const measured=x.getAttribute('aria-valuetext')
  if(measured)b.setAttribute('aria-valuetext',measured);else b.removeAttribute('aria-valuetext')
 }
 if(r.counter){
  let count=x.dataset.records||x.querySelector('#count,.count')?.textContent||raw.match(/\d+/)?.[0]||'0'
  r.counter.textContent=count;b.setAttribute('aria-label',title+' · '+count)
 }
 if(r.sample){
  const src=x.querySelector('canvas')
  if(src&&src.width&&src.height){const ctx=r.sample.getContext('2d');ctx.clearRect(0,0,62,44);ctx.drawImage(src,0,0,62,44)}
 }
 if(r.pic){
  const url=x.querySelector('img')?.src
  if(url&&r.pic.src!==url)r.pic.src=url
 }
}
// Pass the original glass drop operation the pointer coordinates from the bottom tile.
function portionDrag(b,x){
 let from=null,drag=false
 b.style.touchAction='none'
 b.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||x.disabled)return
  drag=false;from=[e.clientX,e.clientY]
  x.onpointerdown(e);b.setPointerCapture(e.pointerId)
 }
 b.onpointermove=e=>{
  if(!from)return
  if(Math.hypot(e.clientX-from[0],e.clientY-from[1])>=7)drag=true
  x.onpointermove(e)
 }
 b.onpointerup=e=>{if(from)x.onpointerup(e);from=null}
 b.onlostpointercapture=b.onpointercancel=e=>{if(from)x.onpointercancel(e);from=null}
 b.addEventListener('click',e=>{if(e.detail&&drag)e.stopImmediatePropagation();drag=false},true)
}
function connect(x,group,source){
 const r={input:x.matches('input,select'),select:x.matches('select'),icon:source?toolKey(x):x.id==='large'||x.id==='chart'||x.id==='graphBtn'?'graph':null}
 const b=r.ctrl=create(r.input?x.localName:'button')
 let box=b
 if(r.input){
  box=create('label','wrap');r.caption=create('span');box.append(r.caption,b)
  if(!r.select){
   b.type='range';r.output=create('output');box.append(r.output)
   for(const k of ['min','max','step'])if(x.hasAttribute(k))b[k]=x[k]
  }
  for(const event of ['input','change'])b.addEventListener(event,()=>{x.value=b.value;x.dispatchEvent(new Event(event,{bubbles:true}));sync()})
 }else{
  b.type='button';b.className='tile'
  if(r.icon){
   b.innerHTML=svg(r.icon);b.className='icon'
   if(r.icon==='records'){r.counter=create('span','count');b.append(r.counter)}
  }else{
   if(id==='seker'&&x.closest('.choices')&&x.onpointerdown)portionDrag(b,x)
   if(id==='renk'&&x.querySelector('canvas')){
    r.sample=create('canvas');r.sample.width=62;r.sample.height=44;r.sample.style.cssText='width:31px;height:22px;object-fit:contain';b.append(r.sample);b.classList.add('pic')
   }
   if(id==='sogurma'&&x.closest('.swatches')&&x.querySelector('i')){
    const tile=create('i');tile.style.cssText='border-radius:6px;border:1px solid #acd0de;width:32px;height:21px;background:'+x.querySelector('i').style.background;b.append(tile);b.classList.add('pic')
   }
   if(x.querySelector('img[src]')){r.pic=create('img');r.pic.alt='';b.append(r.pic);b.classList.add('pic')}
   r.caption=create('span');b.append(r.caption)
  }
  b.onclick=()=>{if(x.isConnected&&!b.disabled){x.click();sync()}}
 }
 r.box=box;b.dataset.for=x.id||x.getAttribute('data-mode')||x.name||''
 group.append(box)
 if(source){x.tabIndex=-1}else{
  r.old=x.getAttribute('tabindex')
  if(physical[id]&&x.matches(physical[id]))x.setAttribute('data-piece118','')
  else{
   x.dataset.delegate118=x.matches('button,select')&&!x.closest('#sprint,#rig,#theatre')?'fold':'mirror'
   x.tabIndex=-1
  }
 }
 records.set(x,r);return r
}
function sync(){
 const keep=new Set()
 const src=many('button,select,input[type=range]',bar)
 const local=many(special[id]).filter(x=>x.matches('button,input[type=range],select')&&!bar.contains(x))
 for(const x of [...src,...local]){
  const from=bar.contains(x)
  if(!visible(x))continue
  const group=from?(toolKey(x)?right:modes):x.id==='large'||x.id==='chart'||x.id==='graphBtn'?right:things
  let r=records.get(x)
  if(!r){r=connect(x,group,from);if(group===right&&plan.parentElement===right)right.insertBefore(r.box,plan)}
  r.box.hidden=false;showState(x,r);keep.add(x)
 }
 for(const [x,r] of records){
  if(!x.isConnected){r.box.remove();records.delete(x)}
  else if(!keep.has(x))r.box.hidden=true
 }
 if(host&&plan.parentNode!==right)right.append(plan,how)
 const info=q('#toast:not([hidden]),#state:not([hidden])',bar)||q('#prompt:not([hidden]),div#tip:not([hidden])',bar)
 const display=info?getText(info.textContent):''
 if(display!==readout118.textContent)readout118.textContent=display
 const a=q(audioSel,bar)
 sound.hidden=!a&&!window.AudioContext&&!window.webkitAudioContext
 if(!a){
  const label=effects?'Tıklama sesini kapat':'Tıklama sesini aç'
  if(sound.title!==label){
   sound.title=label;sound.innerHTML=svg(effects?'audio':'silent');sound.setAttribute('aria-label',label);sound.setAttribute('aria-pressed',String(effects))
  }
 }else{
  const text=a.getAttribute('aria-label')||a.title||a.textContent
  const on=a.hasAttribute('aria-pressed')?a.getAttribute('aria-pressed')==='true':!/kapalı|sesi aç/i.test(text)
  const label=on?'Sesi kapat':'Sesi aç'
  if(sound.title!==label||!sound.hasAttribute('aria-pressed')){
   sound.title=label;sound.innerHTML=svg(on?'audio':'silent');sound.setAttribute('aria-pressed',String(on));sound.setAttribute('aria-label',label)
  }
 }
 edges()
}
root.dataset.rail=id
document.head.append(style)
for(const modal of many('dialog',bar))document.body.append(modal)
for(const shadow of [dock,top])shadow.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'||e.key.startsWith('Arrow'))e.stopPropagation()})
bar.dataset.origin118='';bar.setAttribute('aria-hidden','true')
for(const x of many('button,input,select,a',bar))x.tabIndex=-1
container.dataset.railroot=''
bar.before(topHost);container.append(hostBar)
const schedule=()=>{if(!dirty){dirty=true;requestAnimationFrame(()=>{dirty=false;sync()})}}
let dirty=false
new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden','disabled','aria-pressed','aria-selected','class','min','max','aria-label','aria-valuetext','src']})
for(const k of ['input','change','click','pointerup','keydown'])document.addEventListener(k,schedule,true)
window.addEventListener('resize',schedule)
updateFull()
if(window.ResizeObserver)new ResizeObserver(schedule).observe(hostBar)
sync()
window.twinRail={target:x=>records.get(x)?.ctrl||x,sync,bar:hostBar,how,plan}
})()

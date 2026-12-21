'use strict'
const $=id=>document.getElementById(id),elem=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n}
const fmt=n=>Number(n.toFixed(4)).toLocaleString('tr-TR',{maximumFractionDigits:4})
const val=(n,u)=>n==null?'—':fmt(n)+' '+u
const put=(id,v)=>$(id).textContent=v,pressed=(n,on)=>n.setAttribute('aria-pressed',String(!!on))
const dup=o=>JSON.parse(JSON.stringify(o))
const audio=k=>window.ses?.(k)
const img=src=>{const i=elem('img');i.alt='';i.src=src;i.draggable=false;return i}
function button(text,fn,cls){const n=elem('button',text,cls);n.onclick=fn;return n}
function label(n,t){n.title=t;n.setAttribute('aria-label',t)}
function load(k,fallback){try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}}
function store(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
const bulbNames=Masa.resistances.map(r=>r+' Ω')
const key='twin-olcu-75'
const older=load('twin-olcu-37',[])
function legacy(o){
 if(!o?.d)return null
 const {n,r,switchOn,u,src,a,v}=o.d
 const d=Masa.start(true)
 d.kind=r;d.cells=Array(Math.min(4,Math.max(1,Number(n)||1))).fill(1);d.u=Number(u??3);d.dc=!!src;d.closed=!!switchOn
 if(!a)d.wires=d.wires.slice(0,2)
 if(!v)d.measure=[null,null]
 return {d,note:String(o.note||'')}
}
let rows=load(key,Array.isArray(older)?older.map(legacy):[])
rows=Array.isArray(rows)?rows.filter(o=>Masa.recordOk(o?.d)):[]
let note=String(load(key+'-note',load('twin-olcu-37-yorum','')))
const board=$('bench'),pinLabels={neg:'Kaynağın eksi ucu',pos:'Kaynağın artı ucu',l:'Ampulün sol ucu',r:'Ampulün sağ ucu',s:'Anahtarın sol ucu',t:'Anahtarın sağ ucu',ap:'Ampermetrenin kırmızı ucu',an:'Ampermetrenin siyah ucu'}
const sockets=['lamp','lamp2','lamp3']
const ends=Masa.pairs
for(let i=1;i<3;i++){
 pinLabels[ends[i][0]]=(i+1)+'. ampulün sol ucu'
 pinLabels[ends[i][1]]=(i+1)+'. ampulün sağ ucu'
}
const names=Object.keys(pinLabels),probeNames=['Kırmızı','Siyah']
const ink={red:['#780e0e','#db2f19','#ff9070'],black:['#080c12','#242a31','#626971']}
const pose={neg:['source',.02,.5],pos:['source',.98,.5],l:['lamp',.135,.539],r:['lamp',.865,.539],s:['gate',.127,.65],t:['gate',.87,.65],ap:['amp',.163,.837],an:['amp',.84,.837]}
for(let i=1;i<3;i++){
 pose[ends[i][0]]=[sockets[i],.135,.539]
 pose[ends[i][1]]=[sockets[i],.865,.539]
}
const lastRight=()=>ends[d.extra?.length||0][1]
const chosenKind=()=>reading.lamps[reading.selected]?.kind??d.kind
let d=Masa.empty(),undo=[],mode='free',base=null,goggles=false,tool='',first='',color='red',probe=-1,drag=null,ghost=null
let msgTimer,notice='',banner='',modeDone=false,revealLine=false,lastHint='',faultNo=0
const pins={},probes=[]
let w=1,h=1,compact=false,loc={},bounds={},probePoint=[],reading,selectedWire=-1
let routeGoal=''
const routeName={series:'Seri',parallel:'Paralel'}
function beginRoute(goal){
 stopPick()
 routeGoal=goal
 paint();audio('ready')
}
const setXY=(n,p)=>{n.style.left=p.x+'px';n.style.top=p.y+'px'}
const point=(x,y)=>({x,y})
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const near=(p)=>{
 let result=null,best=Math.min(73,Math.max(32,w*.042))
 for(const k of names){if(pins[k].hidden||!loc[k])continue;const m=distance(loc[k],p);if(m<best){best=m;result=k}}
 return result
}
const terminal=(id,name)=>{
 const n=button('',()=>selectPin(id),'pin')
 n.id='pin-'+id;label(n,name)
 if(['neg','pos','ap','an'].includes(id)){
  const positive=id==='pos'||id==='ap'
  n.classList.add(positive?'plus':'minus')
  n.append(elem('em',positive?'+':'−'))
 }
 $('terminals').append(n);pins[id]=n;bind(n,'pin',id)
}
function stopPick(){
 first='';probe=-1;tool='';selectedWire=-1;$('wireAction').hidden=true
}
function change(fn,fx='switch',message=''){
 undo.push(dup(d));if(undo.length>64)undo.shift()
 fn();stopPick();audio(fx);draw(message)
}
function pickRemoval(k){
 const matches=[]
 d.wires.forEach((e,i)=>{
  if(e.a===k||e.b===k)matches.push([pins[e.a===k?e.b:e.a].getAttribute('aria-label')+' ile bağlantı',()=>removeWire(i)])
 })
 d.measure.forEach((p,i)=>{if(p===k)matches.push([probeNames[i]+' prob',()=>attach(i,null)])})
 if(!matches.length){say('Bu uca bağlı kablo yok. Bağlı bir uca veya kabloya dokun.');return}
 if(matches.length===1)return matches[0][1]()
 dialog('Hangisini çıkaralım?')
 const div=choices()
 for(const [name,fn] of matches)div.append(button(name,()=>{closePanel();fn()}))
}
function removeWire(i){
 if(i<0||!d.wires[i])return
 change(()=>d.wires.splice(i,1),'uncell',routeGoal?'':'Kabloyu çıkardın. İki uca dokunup yeniden bağlayabilirsin.')
}
function connect(a,b){
 if(!a||!b||a===b){stopPick();paint();return}
 const i=d.wires.findIndex(e=>(e.a===a&&e.b===b)||(e.a===b&&e.b===a))
 if(i>=0){stopPick();paint();pickCable(i,point((loc[a].x+loc[b].x)/2,(loc[a].y+loc[b].y)/2));return}
 if(d.wires.length>=14+(d.extra?.length||0))return say('Önce bir kablo çıkar.')
 const e=Masa.wire(a,b,tool==='wire'?color:([a,b].some(k=>['neg','an'].includes(k))?'black':'red'))
 const trial={...d,wires:[...d.wires,e]}
 if(Masa.calc(trial).short){
  stopPick();paint()
  for(const k of [a,b])pins[k].animate([{boxShadow:'0 0 0 4px #bd280f'},{boxShadow:'0 0 0 12px transparent'}],{duration:550,iterations:3})
  audio('uncell')
  return say('Kısa devre! Bu kablo ampulü atlıyor. Bağlantıyı yapmadım.')
 }
 change(()=>d.wires.push(e),'cell')
}
function chooseLead(i){
 if(tool==='remove')return d.measure[i]?attach(i,null):say('Bu prob zaten boşta.')
 if(first){say('Kablo seçili. Bağlantıyı tamamla ya da Vazgeç’e dokun.');return}
 if(probe===i&&d.measure[i])return attach(i,null)
 stopPick();probe=i;paint()
}
function voltClick(){
 if(first||tool==='wire'){
  say('Voltmetrenin kendi probları var. Kabloyu bir vidaya bağla.')
  return
 }
 if(tool==='remove'){
  if(d.measure.every(Boolean)){dialog('Probu çıkar');const row=choices();for(const i of [0,1])row.append(button(probeNames[i]+' probu çıkar',()=>{closePanel();attach(i,null)}));return}
  const i=d.measure.findIndex(Boolean)
  return i<0?say('Problar boşta. Bağlı bir kabloya dokun.'):attach(i,null)
 }
 if(d.measure.some(Boolean)&&probe<0)return meters()
 chooseLead(d.measure[0]&&!d.measure[1]?1:0)
}
function attach(i,p){
 const other=d.measure[1-i]
 if(other===p&&p!=null&&d.measure[i])return change(()=>d.measure.reverse(),'cell','Probları ters çevirdin. Voltmetrede ne değişti?')
 if(other===p&&p!=null)return say('Bu noktada diğer prob var. Farklı bir uç seç.')
 const target=p===d.measure[i]?null:p
 change(()=>d.measure[i]=target,target?'cell':'uncell',target?(other?'':'Diğer probu da bir uca bağla.'):probeNames[i]+' probu çıkardın.')
 if(target&&!other&&reading.flowing){probe=1-i;paint()}
}
function selectPin(k){
 if(tool==='remove')return pickRemoval(k)
 if(probe>=0)return attach(probe,k)
 if(first)return connect(first,k)
 // When a loose probe and its screw are highlighted, touching the screw also seats the probe.
 if(!tool&&!routeGoal&&selectedWire<0&&mode==='free'&&reading.serial&&!goggles&&pins[k].classList.contains('ready')){
  const loose=d.measure.findIndex(x=>!x)
  if(loose>=0)return attach(loose,k)
 }
 stopWireMenu();first=k;audio('ready');paint()
}
function stopWireMenu(){selectedWire=-1;$('wireAction').hidden=true}
function changeMeter(i){
 const trial=dup(d)
 if(!Masa.split(trial,i)){say('Ampermetrenin iki ucunu da ayırıp yeniden dene.');return}
 change(()=>d=trial,'lamp')
}
function pickCable(i,p){
 const e=d.wires[i];if(!e)return
 if(tool==='amp')return changeMeter(i)
 if(tool==='remove')return removeWire(i)
 if(routeGoal&&!first&&!tool&&probe<0&&i===routeStep()?.remove)return removeWire(i)
 if(selectedWire===i)return removeWire(i)
 stopPick();selectedWire=i
 const n=$('wireAction')
 n.hidden=false;n.onclick=()=>removeWire(i)
 setXY(n,point(Math.max(97,Math.min(w-97,p.x)),Math.max(38,Math.min(h-30,p.y-49))))
 paint()
}
function flip(i){
 if(d.dc)return
 change(()=>d.cells[i]*=-1,'cell')
 if(mode==='free'&&!$('panel').open)say((d.cells[i]<0?'Pil ters döndü. ':'Pil ilk yönüne döndü. ')+(reading.E===0?'Pillerin gerilimleri birbirini dengeledi.':(reading.E<0?'Artı uç solda. ':'Artı uç sağda. ')+'Toplam '+val(Math.abs(reading.E),'V')+'.'))
}
function lever(){
 if(!d.closed&&Masa.calc({...d,closed:true}).short)return say(Masa.pairBench(d)?.shape==='bridge'?'Kısa devre olur. İki duy arasındaki kısa kabloyu çıkar.':'Kısa devre oluşur. Ampulü atlayan kabloyu çıkar.')
 change(()=>d.closed=!d.closed)
}
function insertMeter(){
 if(reading.through||d.wires.some(e=>[e.a,e.b].some(k=>k==='ap'||k==='an')))return meters()
 stopPick();tool='amp';paint()
}
function eventPoint(e){const b=board.getBoundingClientRect();return point(e.clientX-b.left,e.clientY-b.top)}
function bind(n,type,id){
 const click=n.onclick
 let suppress=false
 n.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary||drag)return
  suppress=false
  drag={type,id,origin:eventPoint(e),token:e.pointerId}
  n.setPointerCapture(e.pointerId)
 }
 n.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.token)return
  const pt=eventPoint(e)
  if(!drag.moved&&distance(pt,drag.origin)<6)return
  drag.moved=true;suppress=true
  const k=near(pt)
  for(const key of names)pins[key].classList.toggle('over',key===k)
  if(type==='spare'){
   if(id==='cell'&&d.dc){say('Pil takmak için önce pil yuvasını seç.');return}
   if(id==='lamp'&&mode!=='free'){say('Ampulleri serbest masada değiştirebilirsin.');return}
   for(const key of names)pins[key].classList.remove('over')
   if(!ghost){
    ghost=img(id==='cell'?'../lamba/pil.webp':'../set/ampul.webp')
    ghost.className='ghost '+id;board.append(ghost)
    board.classList.add(id==='cell'?'addingCell':'addingLamp')
    say(id==='cell'?'Pili yuvanın üzerine bırak.':reading.lamps.some(x=>!x.R)?'Ampulü boş duya bırak.':'Yeni ampulü masaya bırak.')
   }
   setXY(ghost,pt);return
  }
  if(type==='amp'){
   const hit=wireNear(pt)
   $('moving').innerHTML=hit>=0?'<path stroke="#69ffdd" stroke-width="12" opacity=".85" d="'+wirePath(d.wires[hit])+'"/>':''
   if(!ghost){ghost=img('ibreli.webp');ghost.className='ghost';board.append(ghost)}
   setXY(ghost,pt);return
  }
  if(type==='probe')probes[id].style.opacity='.25'
  if(type==='probe')drawLeads(id)
  const a=type==='pin'?loc[id]:type==='probe'?probePoint[id].base:drag.origin
  const c=type==='probe'?id===0?'red':'black':color
  $('moving').innerHTML=cord(curve(a,k?loc[k]:pt),c,0,false)
 }
 n.onpointerup=e=>{
  if(!drag||drag.token!==e.pointerId)return
  const pt=eventPoint(e),moved=drag.moved
  endDrag()
  if(!moved)return
  const k=near(pt)
  if(type==='spare'){
   const inside=b=>pt.x>=b.x-32&&pt.x<=b.x+b.w+32&&pt.y>=b.y-32&&pt.y<=b.y+b.h+32
   if(pt.x<0||pt.x>w||pt.y<0||pt.y>h)return paint()
   if(id==='cell'){
    if(d.dc)return say('Pil takmak için önce pil yuvasını seç.')
    if(d.cells.length>=5)return say('Yuvada en fazla beş pil olabilir.')
    if(!inside(bounds.source))return say('Pili pil yuvasının üzerine bırak.')
    change(()=>d.cells.push(1),'cell');return
   }
   if(mode!=='free')return say('Ampulleri serbest masada değiştirebilirsin.')
   const empty=reading.lamps.findIndex((o,i)=>!o.R&&inside(bounds[sockets[i]]))
   if(empty>=0)return bulbTest(empty)
   if(reading.lamps.some(o=>!o.R))return say('Önce boş duya bir ampul tak.')
   if(reading.lamps.length>=3)return say('Masada en fazla üç duy olabilir.')
   resizeLamps(1);return
  }
  if(type==='pin'&&tool==='remove')return pickRemoval(id)
  if(type==='amp'){
   const i=wireNear(pt)
   if(i>=0)changeMeter(i);else say('Ampermetreyi bir kablonun üzerine bırak.')
  }else if(type==='probe'){
   if(k&&d.measure[id]!==k)attach(id,k)
   else if(k)return
   else if(pt.x>0&&pt.x<w&&pt.y>0&&pt.y<h)attach(id,null)
  }else if(type==='pin'){
   if(k)connect(id,k)
   else{
    const dest=probePoint.findIndex((p,i)=>!d.measure[i]&&distance(p.tip,pt)<Math.max(33,.036*w))
    if(dest>=0){stopPick();first=id;paint();return voltClick()}
    const v=bounds.volt
    if(pt.x>=v.x&&pt.x<=v.x+v.w&&pt.y>=v.y&&pt.y<=v.y+v.h){
     stopPick();first=id;paint();voltClick()
    }else say('Kabloyu diğer metal uca bırak.')
   }
  }else if(k){stopPick();first=k;tool='wire';paint()}
 }
 n.onlostpointercapture=n.onpointercancel=e=>{if(drag?.token===e.pointerId)endDrag()}
 n.onclick=e=>{if(suppress&&e?.detail){suppress=false;return}click?.(e)}
}
function endDrag(){
 if(drag?.type==='spare')board.classList.remove('addingCell','addingLamp')
 drag=null;ghost?.remove();ghost=null
 $('moving').innerHTML=''
 for(const p of probes)p.style.opacity=''
 for(const k of names)pins[k].classList.remove('over')
 if(reading&&board.offsetWidth)drawLeads()
}
function view(){
 const main=board.getBoundingClientRect()
 if(!main.width||!main.height)return
 w=main.width;h=main.height;compact=matchMedia('(orientation:portrait),(max-width:805px)').matches
 for(const k of ['source','gate',...sockets,'amp','volt']){
  const r=$(k).getBoundingClientRect()
  bounds[k]={x:r.left-main.left,y:r.top-main.top,w:r.width,h:r.height}
 }
 for(const k of names){
  let [part,u,v]=pose[k],b=bounds[part]
  pins[k].hidden=!b.w
  if(!b.w){delete loc[k];continue}
  if(part==='amp'&&$('amp').classList.contains('flipFace'))u=1-u
  if(goggles&&part==='amp'){u=u<.5?.04:.96;v=.48}
  loc[k]=point(b.x+u*b.w,b.y+v*b.h);setXY(pins[k],loc[k])
 }
 if(reading){
  const pools=[]
  for(const [i,o] of reading.lamps.entries()){
   if(!o.power)continue
   const box=bounds[sockets[i]],at=point(box.x+box.w*.5,box.y+box.h*.277)
   const pool=elem('i')
   setXY(pool,at);pool.style.width=(box.w*2.58)+'px'
   pool.style.opacity=String(Math.pow(glowFor(o.power),.62))
   pools.push(pool)
  }
  $('lighting').replaceChildren(...pools)
 }
 drawLeads();drawLens();if(reading)guidance()
}
function curve(a,b,sag=Math.min(35,h*.065)){
 const dx=b.x-a.x,dy=b.y-a.y
 if(Math.abs(dx)<Math.abs(dy)*.7){
  const bend=(a.x>w*.5?1:-1)*sag*1.25
  return 'M'+a.x+' '+a.y+' C'+(a.x+bend)+' '+(a.y+dy*.28)+' '+(b.x+bend)+' '+(b.y-dy*.28)+' '+b.x+' '+b.y
 }
 return 'M'+a.x+' '+a.y+' C'+(a.x+dx*.21)+' '+(a.y+sag)+' '+(b.x-dx*.21)+' '+(b.y+sag)+' '+b.x+' '+b.y
}
function wirePath(e){
 const a=loc[e.a],b=loc[e.b]
 const both=(u,v)=>(e.a===u&&e.b===v)||(e.a===v&&e.b===u)
 const through=(from,...turns)=>{
  if(e.a!==from)turns.reverse()
  let path='M'+a.x+' '+a.y,prev=a
  for(let i=0;i<turns.length;i++){
   const p=turns[i],n=turns[i+1]||b
   const near=(to)=>{const ratio=Math.min(.48,Math.min(w*.041,h*.075)/Math.max(1,distance(p,to)));return (p.x+(to.x-p.x)*ratio)+' '+(p.y+(to.y-p.y)*ratio)}
   path+=' L'+near(prev)+' Q'+p.x+' '+p.y+' '+near(n);prev=p
  }
  return path+' L'+b.x+' '+b.y
 }
 const pt=(x,y)=>point(x*w,y*h)
 const X=compact?.029:.026,Y=compact?.737:.958
 const an=loc.an,ap=loc.ap
 // Route the external loop around the work area. Only the connection list determines current.
 if(!compact){
  const end=lastRight()
  if(both('t','neg'))return through('t',pt(.975,loc.t.y/h),pt(.975,.962),pt(.024,.962),pt(.024,loc.neg.y/h))
  if(both('pos','ap')||both('pos','an')){
   const start=both('pos','ap')?ap:an,turn=loc.pos.x/w+Math.min(.024,.052*h/w)
   return through('pos',pt(turn,loc.pos.y/h),pt(turn,.492),pt(start.x/w,.492))
  }
  if(both('an','l')||both('ap','l')){
   const from=both('an','l')?an:ap,turn=(from.x+loc.l.x)*.5
   return through('l',point(turn,loc.l.y),point(turn,from.y))
  }
  if(both('pos','l'))return through('pos',pt(.288,loc.pos.y/h),pt(.288,loc.l.y/h))
  if(both(end,'s')){
   const turn=(loc[end].x+loc.s.x)*.5
   return through(end,point(turn,loc[end].y),point(turn,loc.s.y))
  }
  if(both('neg','an')||both('neg','ap')){
   const A=both('neg','ap')?ap:an
   return through('neg',pt(X,loc.neg.y/h),pt(X,A.y/h))
  }
  if(both('t','ap')||both('t','an')){
   const A=both('t','ap')?ap:an
   return through('t',pt(.961,loc.t.y/h),pt(.961,.158),pt(.266,.158),pt(.266,A.y/h))
  }
  if(both(end,'ap')||both(end,'an')||both('s','ap')||both('s','an')){
   const from=[e.a,e.b].includes('s')?'s':end,A=[e.a,e.b].includes('ap')?ap:an
   const turn=from==='s'?.764:loc[end].x/w+.037
   return through(from,pt(turn,loc[from].y/h),pt(turn,.175),pt(.283,.175),pt(.283,A.y/h))
  }
 }
 if(d.extra?.length){
  if(compact&&both('pos','l'))return through('pos',pt(.297,.322),pt(.297,loc.l.y/h))
  if(compact&&(both('an','l')||both('ap','l'))){
   const A=both('an','l')?an:ap
   return through('l',pt(.328,loc.l.y/h),pt(.328,A.y/h))
  }
  if(compact&&(both('pos','ap')||both('pos','an'))){
   const A=both('pos','ap')?ap:an
   return through('pos',pt(loc.pos.x/w,.321),pt(.32,.321),pt(.06,.321),pt(.06,A.y/h))
  }
  if(compact&&both('t','neg'))return through('t',pt(.97,loc.t.y/h),pt(.97,.755),pt(.024,.755),pt(.024,loc.neg.y/h))
  if(ends.some(([l,r],i)=>i>0&&both(l,ends[i-1][1])))return curve(a,b,0)
  if(ends.some(([l,r],i)=>i>0&&(both(l,ends[i-1][0])||both(r,ends[i-1][1])))){
   const upper=e.a.startsWith('l'),y0=upper?bounds.lamp.y-h*.041:bounds.lamp.y+bounds.lamp.h+h*.095
   const offset=upper?-w*.022:w*.022
   if(!compact){
    const level=upper?Math.max(.206*h,bounds.lamp.y-.066*h):bounds.lamp.y+bounds.lamp.h+.101*h
    const bothWays=reading.lamps.length>2
    const side=bothWays?(a.x>b.x?-1:1):0
    const dx=bothWays?.020*w:0
    return through(e.a,point(a.x+offset+side*dx,level),point(b.x+offset-side*dx,level))
   }
   return through(e.a,point(a.x+offset,y0),point(b.x+offset,y0))
  }
  const end=lastRight()
  if(both(end,'s')&&compact)return through(end,pt(.954,loc[end].y/h),pt(.965,.557),pt(.575,.557),pt(.575,loc.s.y/h))
  if(both(end,'ap')||both(end,'an')){
   const A=both(end,'ap')?ap:an
   return through(end,pt(.946,loc[end].y/h),pt(.946,.317),pt(.5,.317),pt(.5,A.y/h))
  }
 }
 if(both('t','neg'))return through('t',pt(.963,loc.t.y/h),pt(.963,Y),pt(X,Y),pt(X,loc.neg.y/h))
 if(both('t','ap')||both('t','an')){
  const A=both('t','ap')?ap:an
  return through('t',pt(.965,.63),pt(.965,Y),pt(.51,Y),pt(.51,A.y/h))
 }
 if(both('neg','an')||both('neg','ap')){
  const A=both('neg','an')?an:ap
  return through('neg',pt(.03,.22),pt(.03,A.y/h))
 }
 if(compact&&(both('pos','ap')||both('pos','an'))){
  const A=both('pos','ap')?ap:an
  return through('pos',pt(.49,.22),pt(.49,.367),pt(A.x/w-.048,.367),pt(A.x/w-.048,A.y/h))
 }
 if(compact&&both('r','s')){
  const S=loc.s
  return through('r',pt(.93,loc.r.y/h),pt(.93,.515),pt(.562,.515),pt(.562,S.y/h))
 }
 if(both('r','ap')||both('r','an')){
  const A=both('r','ap')?ap:an
  if(compact)return through('r',pt(.95,loc.r.y/h),pt(.95,.16),pt(.53,.16),pt(.53,A.y/h))
  return through('r',pt(.716,loc.r.y/h),pt(.716,.17),pt(.517,.17),pt(.517,A.y/h))
 }
 if(both('s','ap')||both('s','an')){
  const A=both('s','ap')?ap:an
  if(compact)return through('s',pt(.049,loc.s.y/h),pt(.049,A.y/h))
  return through('s',pt(.755,loc.s.y/h),pt(.755,.83),pt(.27,.83),pt(.27,A.y/h))
 }
 if(compact&&both('pos','l'))return through('pos',pt(.514,.22),pt(.514,loc.l.y/h))
 return curve(a,b)
}
function cord(path,col,sign=0,clickable=false,i=-1,thin=false){
 const c=ink[col]||ink.black,s=Math.max(4.5,Math.min(w*.0075,14))*(thin?.69:1),p=' d="'+path+'"'
 const line=(color,size,extra='')=>'<path'+p+' stroke="'+color+'" stroke-width="'+size+'" '+extra+'/>'
 const glow=goggles?(thin?(col==='red'?'#ff9685':'#94bbdd'):'#b4ecec'):c[1]
 return '<g>'+line('#31180326',s+3,'transform="translate(1,5)"')+line('#2e12074d',s+2,'transform="translate(.5,2.5)"')+line(goggles?'#132439':c[0],s+2)+line(glow,s)+line(goggles?glow:c[2],s*.46,'opacity=".24" transform="translate(0,-1.3)"')+line(goggles?glow:c[2],s*.12,'opacity=".56" transform="translate(0,-2)"')+
 (goggles&&sign?line('#ffda69',s*.56,'class="current" style="animation-direction:'+(sign>0?'normal':'reverse')+'"'):'')+
 (clickable?line('transparent',Math.max(s*3,27),'class="wireHit" data-idx="'+i+'" style="pointer-events:stroke;cursor:pointer"'):'')+'</g>'
}
function wireNear(p){
 const paths=Array.from($('wires').querySelectorAll('.wireHit'))
 let hit=-1,min=Math.max(28,w*.032)
 for(let i=0;i<paths.length;i++){
  const path=paths[i],len=path.getTotalLength()
  for(let f=0;f<=len;f+=9){
   const m=distance(path.getPointAtLength(f),p)
   if(m<min){min=m;hit=i}
  }
 }
 return hit
}
function drawLeads(hide=-1){
 const meter=bounds.volt
 if(!meter)return
 let html=d.wires.map((e,i)=>cord(wirePath(e),e.color,reading.way[i],true,i)).join('')
 probePoint=[]
 let tops=''
 for(let i=0;i<2;i++){
  const n=probes[i]
  const length=n.offsetWidth
  const base=point(meter.x+meter.w*(goggles?(i?.965:.035):(i?.84:.163)),meter.y+meter.h*(goggles?.51:.837))
  const k=d.measure[i]
  let angle=compact?(i?-64:-113):(i?-77:-110)
  if(k==='pos'||k==='neg'||k==='an'||k==='ap')angle=k==='neg'||k==='ap'?-130:-52
  if(k==='pos'||k==='neg')angle=k==='neg'?-105:-74
  if(k?.startsWith('r')||k==='t')angle=-117
  if(k?.startsWith('l')||k==='s')angle=-63
  if(d.extra?.length&&k&&/^[lr]/.test(k))angle=k.startsWith('l')?-68:-112
  if(compact&&d.extra?.length&&k==='l')angle=-84
  if(compact&&(k==='pos'||k==='neg'))angle=k==='neg'?-95:-77
  if(compact&&(k==='an'||k==='ap'))angle=loc[k].x<w*.25?-112:-69
  if(!compact&&k&&/^[lr]/.test(k)){
   const outer=k==='l'||k===lastRight()
   angle=k.startsWith('l')?(outer?-76:-55):(outer?-109:-129)
  }
  if(!compact&&(k==='pos'||k==='neg'))angle=k==='neg'?-89:-108
  const tip=k?loc[k]:point(w*(compact?(i?.9:.72):(i?.712:.62)),h*(compact?.762:.689))
  const rad=angle*Math.PI/180,v=point(Math.cos(rad),Math.sin(rad))
  const center=point(tip.x-v.x*length*.78,tip.y-v.y*length*.78)
  const end=point(center.x-v.x*length*.45,center.y-v.y*length*.45)
  setXY(n,center);n.style.setProperty('--rot',angle+'deg')
  n.classList.toggle('attached',!!k)
  probePoint.push({base,tip,end})
  if(i!==hide){
   const origin=point(meter.x+meter.w*(i?1.016:-.016),base.y+meter.h*.02)
   let lead=curve(origin,end,!k?h*.042:h*.08)
   if(compact){
    if(d.extra?.length&&k&&/^[lr]/.test(k)){
     const y=meter.y-meter.h*.08
     const turn=Math.max(w*.385,end.x)
     lead='M'+origin.x+' '+origin.y+' Q'+(origin.x+(i?14:-20))+' '+y+' '+(origin.x+10)+' '+y+' Q'+turn+' '+y+' '+end.x+' '+end.y
    }else if(k==='neg'||k==='pos'){
     const outer=k==='neg'?w*.04:w*.32
     lead='M'+origin.x+' '+origin.y+' C'+outer+' '+(h*.91)+' '+outer+' '+(end.y+36)+' '+end.x+' '+end.y
    }else if(!i&&end.x>base.x+meter.w*.72&&k){
     const y=meter.y-8
     lead='M'+origin.x+' '+origin.y+' Q'+(origin.x-26)+' '+y+' '+(origin.x+17)+' '+y+' C'+(origin.x+meter.w*.95)+' '+(y-8)+' '+(end.x-30)+' '+(end.y-10)+' '+end.x+' '+end.y
    }
   }else{
    const begin='M'+origin.x+' '+origin.y+' '
    const exit=Math.min(meter.w*.18,w*.022)
    const top=meter.y-.045*h
    if(i){
     // Run the black probe around the outside of the instrument, never beneath its face.
     const right=origin.x+exit
     const left=meter.x-.027*w
     const turn=Math.min(.783*h,Math.max(.693*h,bounds.lamp.y+bounds.lamp.h+.133*h))
     const dip=reading.lamps.length>1&&end.x<.565*w
     lead=begin+'C'+right+' '+origin.y+' '+right+' '+top+' '+(origin.x-meter.w*.07)+' '+top+
       ' C'+(meter.x+meter.w*.44)+' '+(top-.014*h)+' '+(meter.x-.004*w)+' '+(top-.02*h)+' '+(meter.x-.027*w)+' '+(top+.018*h)+
       (dip?
        ' C'+(left-.037*w)+' '+(top+.05*h)+' '+(left+.005*w)+' '+turn+' '+(left-.10*w)+' '+turn+
        ' C'+(left-.17*w)+' '+turn+' '+(end.x+.025*w)+' '+(turn+.007*h)+' '+end.x+' '+end.y:
        ' C'+(left-.036*w)+' '+(top+.05*h)+' '+(end.x+.035*w)+' '+(end.y+.11*h)+' '+end.x+' '+end.y)
    }else{
     const turn=Math.min(.87*h,Math.max(.808*h,end.y+.197*h))
     lead=begin+'C'+(origin.x-.088*w)+' '+(origin.y+.06*h)+' '+(end.x+.012*w)+' '+(turn+.025*h)+' '+end.x+' '+end.y
    }
    if(i&&(!k||end.x>meter.x-.075*w||end.y>meter.y+.165*h)){
     const right=origin.x+exit
     lead=begin+'C'+right+' '+origin.y+' '+right+' '+(h*.919)+' '+(origin.x-.056*w)+' '+(h*.919)+
       ' C'+(meter.x-.056*w)+' '+(h*.926)+' '+(end.x+.017*w)+' '+(end.y+h*.068)+' '+end.x+' '+end.y
    }
    if(k==='pos'||k==='neg'){
     const low=h*(i?.92:.85),r=origin.x+exit
     lead=begin+(i?'C'+r+' '+origin.y+' '+r+' '+low+' '+(origin.x-.09*w)+' '+low+' ':'')+
      'C'+(.56*w)+' '+low+' '+(end.x-.005*w)+' '+(low+.035*h)+' '+end.x+' '+end.y
    }
   }
   html+=cord(lead,i?'black':'red',0,false,-1,true)+'<path d="'+lead+'" stroke="transparent" stroke-width="18" data-probe="'+i+'" style="pointer-events:stroke;cursor:pointer"/>'
   tops+=cord(curve(base,origin,2),i?'black':'red',0,false,-1,true)
   if(!goggles)tops+='<circle cx="'+base.x+'" cy="'+base.y+'" r="'+meter.w*.033+'" fill="'+(i?'#16191b':'#b72a19')+'" stroke="#452112" stroke-width="1"/>'
  }
 }
 $('wires').innerHTML=html
 for(const [j,e] of d.wires.entries())for(const pin of [e.a,e.b]){
  if(goggles||!['an','ap'].includes(pin))continue
  const path=$('wires').querySelector('[data-idx="'+j+'"]'),len=path.getTotalLength()
  let route='M'+loc[pin].x+' '+loc[pin].y
  for(let u=2;u<len;u+=2){
   const v=path.getPointAtLength(pin===e.a?u:len-u)
   route+='L'+v.x+' '+v.y
   const b=bounds.amp
   if(v.x<b.x-1||v.x>b.x+b.w+1||v.y>b.y+b.h+1||v.y<b.y-1)break
  }
  tops+=cord(route,e.color)
 }
 $('meterLeads').innerHTML=tops
 dressWires()
}
// Place each jaw at its own screw. Short links share the available length.
function dressWires(){
 const layer=$('clips')
 if(goggles){layer.replaceChildren();return}
 const groups=$('wires').querySelectorAll('path[data-idx]')
 const parts=[]
 for(const path of groups){
  const e=d.wires[Number(path.dataset.idx)],len=path.getTotalLength()
  if(len<20)continue
  for(const [j,key] of [e.a,e.b].entries()){
   if(key==='ap'||key==='an')continue
   const p=loc[key]
   const cap=Math.min(w*(compact?.081:.057),h*(compact?.078:.134),len*.403,124)
   const size=Math.min(cap,['pos','neg'].includes(key)?(compact?.049*w:Math.max(w*.022,Math.min(h*.067,Math.abs(p.x-(key==='neg'?w*.024:w*.28))))):cap)
   if(size<13)continue
   const q=path.getPointAtLength(j?len-size*.8:size*.8)
   const rot=Math.atan2(p.y-q.y,p.x-q.x)*180/Math.PI
   const face=Math.abs(rot)>90?-1:1
   const jaw=elem('i',null,'jaw')
   setXY(jaw,p);jaw.style.width=size+'px'
   jaw.style.transform='rotate('+rot+'deg) scaleY('+face+')'
   parts.push(jaw)
  }
 }
 layer.replaceChildren(...parts)
}
$('wires').addEventListener('click',e=>{
 const k=e.target.dataset.idx
 if(k!=null)pickCable(Number(k),eventPoint(e))
 else if(e.target.dataset.probe!=null)chooseLead(+e.target.dataset.probe)
})

function drawLens(){
 const v=$('lens');v.innerHTML=''
 if(!goggles)return
 let html=''
 const draw=(path,stroke='#cefff8',width=3)=>'<path d="'+path+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'
 const line=(x,y,X,Y)=>draw('M'+x+' '+y+'L'+X+' '+Y)
 const circle=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#112840" stroke="#c8fff5" stroke-width="3"/>'
 const text=(x,y,label,color='#fff',s=1)=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" stroke="none" text-anchor="middle" dominant-baseline="middle" font-size="'+Math.max(14,Math.min(26,w*.017)*s)+'">'+label+'</text>'
 const group=(a,b,rad,fn)=>{
  const l=loc[a],r=loc[b],x=(l.x+r.x)/2,y=l.y,t=Math.min(rad,Math.abs(r.x-l.x)*.36)
  html+=line(Math.min(l.x,r.x),y,x-t,y)+line(x+t,y,Math.max(l.x,r.x),y)+fn(x,y,t)
 }
 const size=Math.max(14,Math.min(h*.06,w*.033))
 for(const [i,o] of reading.lamps.entries()){
  group(o.a,o.b,size,(x,y,t)=>o.R?circle(x,y,t)+draw('M'+(x-.70*t)+' '+(y-.70*t)+'l'+1.4*t+' '+1.4*t+'m0 '+(-1.4*t)+'l'+(-1.4*t)+' '+1.4*t, o.I?'#ffdb75':'#cae9ff')+text(x,y-t-19,mode==='mystery'?'?':bulbNames[o.kind]) :text(x,y-25,'Boş duy'))
 }
 group('s','t',size,(x,y,t)=>circle(x-t,y,4)+circle(x+t,y,4)+line(x-t,y,x+t,d.closed?y:y-t*1.2)+text(x,y+t*.66+10,d.closed?'Kapalı':'Açık'))
 group('neg','pos',150,(x,y,t)=>{
  const n=d.dc?1:d.cells.length,space=2*t/n,dy=Math.min(t*.75,h*.05),delta=Math.min(5,space*.18)
  let result=text(x,y+dy+19,val(Math.abs(reading.E),'V'),'#ffe1a3')
  if(d.dc)return result+line(x-t,y,x-dy,y)+line(x+dy,y,x+t,y)+circle(x,y,dy)+text(x,y,'− +')
  for(let i=0;i<n;i++){
   const start=x-t+i*space,c=start+space/2,r=d.cells[i]===1
   const a=r?dy*.52:dy,b=r?dy:dy*.52
   result+=line(start,y,c-delta,y)+line(c+delta,y,start+space,y)+line(c-delta,y-a,c-delta,y+a)+line(c+delta,y-b,c+delta,y+b)
  }
  return result
 })
 group('ap','an',size,(x,y,t)=>circle(x,y,t)+text(x,y,'A','#79efda')+text(x,y+t+18,(reading.parallelSockets&&reading.totalMeter?'Toplam ':'')+val(reading.A,'A')))
 if(reading.parallelSockets&&reading.flowing){
  // These are model values, independent of which lead the ammeter is on.
  for(const lamp of reading.lamps){
   const p=loc[lamp.a],q=loc[lamp.b]
   const x=(p.x+q.x)/2
   const y=p.y+Math.min(size,Math.abs(q.x-p.x)*.36)+(compact?13:18)
   const label=val(Math.abs(lamp.I),'A')
   const scale=Math.min(1.08,(q.x-p.x)*1.24/(label.length*9.2))
   html+='<g transform="translate('+x+' '+y+') scale('+Math.min(1,scale)+')">'+text(0,0,label,lamp.I?'#ffdb75':'#c6d7e1',.93)+'</g>'
  }
 }
 const {x,y,w:mw,h:mh}=bounds.volt,c=x+mw/2,cy=y+mh*.51
 html+=circle(c,cy,size)+text(c,cy,'V','#79efda')+text(c,cy+size+17,val(reading.V,'V'))
 for(let i=0;i<2;i++){
  const a=probePoint[i].base,b=probePoint[i].end,t=probePoint[i].tip
  html+=line(a.x,a.y,c+(i?size:-size),cy)+line(b.x,b.y,t.x,t.y)
 }
 if(reading.flowing){
  const at=(from,to,sign)=>{
   const left=loc[from],right=loc[to]
   if(!sign||compact)return
   const dx=(right.x-left.x)*.48*sign
   const X=(left.x+right.x)/2+dx,Y=from==='s'?left.y-20:left.y-17
   html+=draw('M'+(X-sign*26)+' '+Y+'h'+sign*26+'l'+(-sign*9)+' -6m'+(sign*9)+' 6l'+(-sign*9)+' 6','#ffda69',3.2)
  }
  for(const [i,o] of reading.lamps.entries())at(o.a,o.b,reading.way[reading.load+i]);at('s','t',reading.way[reading.sw])
 }
 v.innerHTML=html
}
function bridge(){
 const has=(a,b)=>d.wires.findIndex(e=>e.a===a&&e.b===b||e.a===b&&e.b===a)
 for(const [a,b,part] of [...ends.map(([l,r])=>[l,r,'Ampulün']),['s','t','Anahtarın'],['ap','an','Ampermetrenin']]){
  const i=has(a,b)
  if(i>=0)return [i,part+' iki ucunu birleştiren kablo onu devre dışı bırakıyor.']
 }
 if(has('r','s')>=0&&has('r','t')>=0)return [has('r','t'),'Fazladan bir kablo anahtarı atlıyor.']
 if(has('l','s')>=0&&has('l','t')>=0)return [has('l','t'),'Fazladan bir kablo anahtarı atlıyor.']
 return null
}
function next(){
 if(reading.short)return 'Kaynak korumada. Ampulü atlayan bağlantıyı çıkar.'
 if(!reading.E)return d.dc?'Kaynak sıfırda. + ile gerilimi artır.':'Piller birbirini dengeliyor. Pil ayarlarından birini çevir.'
 if(reading.parallelSockets&&reading.flowing&&reading.lamps.every(o=>o.I)){
  if(reading.totalMeter)return 'Paralel bağlantı. Ampermetre kolların toplam akımını gösteriyor.'
  const branch=reading.lamps.findIndex(o=>o.inSeries)
  if(branch>=0)return 'Paralel bağlantı. Ampermetre '+(branch+1)+'. koldaki akımı ölçüyor.'
 }
 if(reading.lamps.some(o=>o.R===null))return 'Boş duya dokunup ampulü tak.'
 if(!d.closed&&reading.flowing)return 'Anahtar açıkken başka bir yoldan akım geçiyor. Akım hangi yolu izliyor?'
 if(!d.closed&&!reading.through&&!d.measure.some(Boolean))return 'Ampulü yakmak için anahtarın koluna dokun.'
 if(!d.closed)return reading.isSource?'Anahtar açık. Şimdi ampulün uçlarını ölç.':reading.parallel?'Anahtar açık. Pil uçlarında da 0 V mu?':'Anahtar açık. Ölçmek için iki probu da bağla.'
 if(!reading.flowing)return 'Ampulün iki ucu pilin farklı uçlarına bağlı mı? Açıkta kalan uçları birleştir.'
 if(reading.bypass)return 'Kablo ampermetreyi atlıyor. Yanındaki köprüyü çıkar.'
 if(!reading.serial&&d.wires.some(e=>['ap','an'].includes(e.a)||['ap','an'].includes(e.b)))return 'Akım ampermetreden geçmiyor. Ölçü aletlerinden ampermetreyi çıkarıp seri tak.'
 if(!reading.serial)return 'Ampermetreyi bir kablonun üzerine sürükle.'
 if(!d.measure[0]||!d.measure[1])return 'Voltmetrenin iki probunu ampulün iki ucuna taşı.'
 if(reading.V===null)return 'Bu uçlar arasında okuma yok. Probları ampulün iki vidasına taşı.'
 if(!reading.parallel)return reading.lamps.length>1?'Tek ampulün gerilimi için iki probu aynı duyun vidalarına bağla.':'Ampulü ölçmek için her vidaya bir prob bağla.'
 if(reading.serial&&!reading.valid)return 'Tek ampulün akımı için ampermetreyi o ampulün koluna tak.'
 if(reading.valid&&reading.lamps.length>1)return (reading.selected+1)+'. ampul · '+val(reading.V,'V')+' ölçtün. Karşılaştır.'
 if(reading.V<0||reading.A<0)return 'Eksi işareti ne anlatıyor? Ölçü aletinin uçlarını değiştir.'
 if(mode==='fault'&&!reading.way[reading.sw])return 'Ampul yandı ama anahtar devrede değil. Akımın anahtardan geçmesini sağla.'
 if(mode==='fault')return 'Onardın! Aynı ampulle yeni bir arıza bul.'
 if(mode==='mystery')return 'Akım ve gerilimi okudun. Hangi ampul takılı?'
 if(rows.some(o=>!o.lab&&o.d.kind===d.kind&&Masa.calc(o.d).V===reading.V&&Masa.calc(o.d).A===reading.A)){
  if(d.dc)return 'Pil ayarlarından gerilimi değiştir. Akım ne olacak?'
  return d.cells.length<5?'Alttaki + ile bir pil ekle. İbreleri izle.':'Alttaki − ile bir pil çıkar. Akımı karşılaştır.'
 }
 if(d.dc)return 'Ölçümü al. Kaynak gerilimini değiştirince akım nasıl değişir?'
 if(d.cells.length===5)return 'Ölçümü al. Bir pil çıkarınca akım nasıl değişir?'
 return 'Ölçümü al. Bir pil ekleyince akım nasıl değişir?'
}
// Optional hints, derived from the actual wires after each move (including Undo).
// An unrelated edit simply returns to the free bench.
function routeStep(pair=Masa.pairBench(d)){
 if(!routeGoal||!pair||mode!=='free')return null
 if(!reading.E||reading.lamps.some(o=>!o.R))return null
 if(pair.shape===routeGoal){
  if(!d.closed)return {hint:'Kablolar hazır. Anahtarın koluna dokun.',gate:true}
  return null
 }
 if(d.closed)return {hint:'Önce anahtara dokunup akımı kes.',gate:true}
 const toParallel=routeGoal==='parallel'
 const remove=toParallel?pair.series[0]:pair.parallel.find(i=>i>=0)
 if(remove>=0)return {remove,hint:toParallel?'İki duy arasındaki kısa kabloya dokun.':'İşaretli kabloya dokunup çıkar.'}
 const available=Masa.links[routeGoal].filter((_,i)=>pair[routeGoal][i]<0)
 const pins=available.find(pair=>pair.includes(first))||available[0]
 if(!pins)return null
 const which=pins[0]==='l'?'sol':'sağ'
 const hint=first?(pins.includes(first)?'Şimdi diğer işaretli vidaya dokun.':'Bu uç başka bir yola gider. Seçimi bırakıp tekrar dene.'):
  (toParallel?'Her iki duyun '+which+' vidasına':'İçteki iki vidaya')+' sırayla dokun.'
 return {hint,pins}
}
function bulbTest(index){
 const o=reading.lamps[index]
 setLamp(index,o.R?null:(d.removedKinds?.[index]??d.kind))
}
function pairPrompts(pair){
 const parallel=reading.parallelSockets,series=pair?.shape==='series'
 if(parallel||series){
  const empty=reading.lamps.findIndex(o=>o.R===null)
  const other=parallel?'series':'parallel'
  const offer=pair&&empty<0?{title:routeName[other]+' kur',run:()=>beginRoute(other)}:null
  if(!d.closed&&!reading.flowing)return {hint:(parallel?'Paralel':'Seri')+' bağlı. Anahtarı kapatıp dene.',offer}
  if(empty>=0){
   const lit=reading.lamps.filter(o=>o.I).length
   return {hint:lit?(lit===1?'Diğer ampul kendi yolundan akım alıyor.':'Diğer iki koldan akım geçiyor.'):
    series?'Tek yol kesildi. Diğer ampul de söndü.':'Duylar boş. Bir ampul tak.',title:'Ampulü tak',run:()=>bulbTest(empty)}
  }
  if(!reading.flowing)return null
  const last=reading.lamps.length-1
  const hint=goggles?(parallel?'Paralel · Kolların akımlarını topla.':'Seri · Akım iki ampulden de geçiyor.'):
    parallel?(last===1?'Paralel · Birini sökersen diğeri yanar mı?':'Paralel · Birini söküp diğerlerini izle.'):'Seri · Birini sökersen diğeri yanar mı?'
  return {hint,title:'Birini sök',run:()=>bulbTest(last),offer}
 }
 if(!pair)return null
 if(pair.shape==='bridge')return {hint:'Kısa kablo ampulü atlıyor. Onu çıkarıp tekrar dene.',title:'Kabloyu çıkar',run:()=>removeWire(pair.series[0])}
 if(pair.shape==='gap'||pair.shape==='partial')return {
  hint:pair.shape==='partial'?'İki yol için bir kablo daha gerekiyor.':'Ampuller arasında nasıl bir yol kuracaksın?',
  title:'Seri kur',run:()=>beginRoute('series'),offer:{title:'Paralel kur',run:()=>beginRoute('parallel')}
 }
}
function guidance(){
 // Other activities share the dialog, but the wiring bench has no geometry while hidden.
 if(!board.offsetWidth || !board.offsetHeight || !loc.pos)return
 const c=reading
 let hint=next(),action=null,act=''
 const target=[]
 if(mode==='fault'&&!modeDone&&!tool&&!first&&probe<0){
  hint='Arızayı bul. Ampul yansın, iki alet de ölçsün.'
  action=()=>say(next());act='İpucu'
 }else if(mode==='free'&&d.closed&&!c.flowing&&c.E&&d.bulb&&!c.short){
  // Offer a path only when it agrees with the connections the child has made.
  const plan=[['pos','l',d.dc||c.E<0?'Kaynağın sağ ucunu ilk ampulün soluna bağla.':'Pilin + ucunu '+(c.lamps.length>1?'ilk ':'')+'ampulün sol vidasına bağla.']]
  for(let i=1;i<c.lamps.length;i++)plan.push([ends[i-1][1],ends[i][0],'İşaretli iki duyu birbirine bağla.'])
  plan.push([lastRight(),'s',c.lamps.length>1?'Son ampulün sağ vidasını anahtara bağla.':'Ampulün sağ vidasını anahtara bağla.'],['t','neg','Anahtarın boş ucunu kaynağın soluna bağla.'])
  const has=(a,b)=>d.wires.some(e=>e.a===a&&e.b===b||e.a===b&&e.b===a)
  const gap=plan.find(([a,b])=>!has(a,b))
  if(gap&&plan.filter(([a,b])=>has(a,b)).length===d.wires.length){
   const [a,b,tip]=gap
   target.push(a,b);hint=tip;action=()=>connect(a,b);act='Bağla'
  }else if(!first&&!tool&&probe<0){
   const used=p=>d.wires.some(w=>w.a===p||w.b===p)
   const suggested=[['neg','r'],['pos','l'],['neg','l'],['pos','r'],['t','neg'],['s','r'],['s','pos'],['t','l']]
      .filter(([a,b])=>!used(a)&&!used(b)).find(([a,b])=>Masa.calc({...d,wires:[...d.wires,Masa.wire(a,b)]}).flowing)
   if(suggested){target.push(...suggested);hint='Ampulü yakmak için işaretli iki ucu birleştirebilirsin.'}
  }
 }else if(c.flowing&&!c.serial&&!c.through&&!c.bypass){
  if(!d.wires.some(e=>['ap','an'].includes(e.a)||['ap','an'].includes(e.b))){
   hint=c.lamps.length>1?'Ampermetreyi bir kabloya sürükle.':'Ampul yandı! Ampermetreyi bir kabloya sürükle.'
   action=attachAmp;act='Seri tak'
  }
 }else if(mode==='mystery'&&c.valid){action=guess;act='Tahmin et'}
 else if(mode==='fault'&&modeDone){action=fault;act='Yeni arıza'}
 else if(!d.closed&&!c.flowing&&d.measure.every(Boolean)&&!c.short){action=()=>autoProbe(!c.isSource);act=c.isSource?'Ampulü ölç':'Kaynağı ölç'}
 else if(c.serial&&mode==='free'&&(!d.measure[0]||!d.measure[1])){
  const red=!d.measure[0],other=d.measure[red?1:0]
  const index=ends.findIndex(pair=>pair.includes(other))
  const left=index>=0?other.startsWith('r'):red
  hint=(red?'Kırmızı':'Siyah')+' probu '+(index>=0?'aynı duyun ':'')+(left?'sol':'sağ')+' vidasına taşı.'
  if(index<0)hint=(red?'Kırmızı':'Siyah')+' prob için işaretli vidaya dokun.'
  action=()=>probeLamp(Math.max(0,index));act='Probları bağla'
 }
 else if(c.serial&&mode==='free'&&c.lamps.length>1&&d.measure.every(Boolean)){
  const i=(c.selected+1)%c.lamps.length
  action=()=>probeLamp(i);act=(i+1)+'. ampulü ölç'
 }
 else if(c.valid&&mode==='free'&&Masa.series(rows,chosenKind()).length>=3){action=graph;act='Grafiğe bak'}
 const bypass=bridge()
 if(bypass&&!tool&&!first&&probe<0){
  hint=bypass[1];action=()=>removeWire(bypass[0]);act='Kabloyu çıkar';target.length=0
 }
 const emptyIndex=c.lamps.findIndex(o=>o.R===null)
 if(emptyIndex>=0&&!bypass&&mode==='free'&&!tool&&!first&&probe<0){
  target.length=0
  hint=(emptyIndex+1)+'. duy boş. Bir ampul takıp dene.'
  action=()=>setLamp(emptyIndex,d.kind);act='Ampulü tak'
 }
 if(tool==='amp'){
  hint='Ampermetreyi araya takmak için bir kabloya dokun.';action=null
 }else if(tool==='remove'){hint='Çıkaracağın kabloya dokun.';action=null}
 else if(tool==='wire'||first){
  hint=first?(target.includes(first)?'Şimdi diğer işaretli uca dokun.':'Şimdi ikinci uca dokun.'):(color==='red'?'Kırmızı':'Siyah')+' kablo için iki metal uca dokun.'
  action=null
 }else if(probe>=0){
  const other=d.measure[1-probe]
  hint=probeNames[probe]+' prob için '+(other?.startsWith('l')?'aynı duyun sağ vidasına':other?.startsWith('r')?'aynı duyun sol vidasına':'bir metal uca')+' dokun.'
  action=null
 }
 if(tool||first||probe>=0){action=()=>{stopPick();paint()};act='Vazgeç'}
 const needsV=mode==='free'&&c.serial&&!first&&!tool&&!goggles&&(!d.measure[0]||!d.measure[1])
 board.classList.toggle('showRed',needsV&&!d.measure[0]&&probe!==1)
 board.classList.toggle('showBlack',needsV&&!d.measure[1]&&(probe===1||d.measure[0]!=null))
 if(goggles&&!first&&probe<0&&!tool&&!bypass){
  hint=c.flowing?'Sarı iz, geleneksel akımın yönünü gösterir.':'Akım yok. Devrede gerilim olabilir mi?'
  if(c.lamps.length>1&&c.flowing&&c.parallel&&mode==='free'){
   const index=(c.selected+1)%c.lamps.length
   action=()=>probeLamp(index);act=(index+1)+'. ampulü ölç'
  }else action=null
 }
 if(banner){hint=banner;if(!tool&&!first&&probe<0&&c.lamps.length===1)action=null}
 if(probe>=0&&d.measure[probe]&&!banner){
  const selected=probe
  hint=probeNames[probe]+' prob bağlı. Taşımak için başka bir uca dokun.'
  action=()=>attach(selected,null);act='Probu çıkar'
 }
 if(tool==='remove'&&!banner)hint='Kabloya, bağlı vidaya veya proba dokun.'
 const pair=mode==='free'?Masa.pairBench(d):null
 const step=routeStep(pair)
 if(!step)routeGoal=''
 const choice=$('pathChoice')
 choice.hidden=true;choice.onclick=null
 const idle=!tool&&!first&&probe<0&&selectedWire<0
 const canGuide=step&&probe<0&&selectedWire<0&&(!tool||tool==='wire'&&step.pins||tool==='remove'&&step.remove!=null)
 const guideWire=canGuide?step.remove:null
 $('gate').classList.toggle('tryGate',!!(canGuide&&step.gate))
 if(canGuide){
  target.length=0
  if(step.pins)target.push(...step.pins)
  if(!banner)hint=step.hint
  if(idle){
   act='İpucunu kapat';action=()=>beginRoute('')
   if(guideWire!=null){
    choice.hidden=false;choice.textContent='Kabloyu çıkar'
    choice.onclick=()=>removeWire(guideWire)
   }
  }else if(first&&!step.pins){hint='Önce seçimi bırak.'}
 }else if(idle&&mode==='free'&&c.E&&!c.short&&!bypass){
  const prompt=c.serial&&d.measure.some(p=>!p)&&emptyIndex<0?null:pairPrompts(pair)
  if(prompt){
   target.length=0
   if(!banner)hint=prompt.hint
   action=prompt.run;act=prompt.title||''
   if(prompt.offer){
    choice.hidden=false;choice.textContent=prompt.offer.title;choice.onclick=prompt.offer.run
   }
  }
 }
 for(const el of $('wires').querySelectorAll('[data-idx]')){
  el.parentNode.classList.toggle('tryLead',+el.dataset.idx===guideWire)
  el.parentNode.classList.toggle('focusedLead',+el.dataset.idx===selectedWire)
 }
 for(const el of $('wires').querySelectorAll('[data-probe]')){
  el.classList.toggle('focusedProbe',+el.dataset.probe===probe)
 }
 if(selectedWire>=0){hint='Seçili kabloyu çıkarmak için tekrar dokun.';action=()=>{stopPick();paint()};act='Vazgeç'}
 const missing=target.length===2&&(!goggles||canGuide)&&(!first||target.includes(first))&&probe<0&&(!tool||tool==='wire')
 $('guide').innerHTML=missing?'<path d="'+wirePath({a:target[0],b:target[1]})+'" stroke="#fff6d5" stroke-width="7" stroke-dasharray="8 15"/><path d="'+wirePath({a:target[0],b:target[1]})+'" stroke="#06766c" stroke-width="4" stroke-dasharray="8 15"/>':''
 if(hint!==lastHint){put('prompt',hint);lastHint=hint}
 $('assist').hidden=!action;$('assist').onclick=action;put('assist',act)
 for(const k of names){
  const chosen=k===first
  const guided=target.length&&(canGuide||!first||target.includes(first))&&probe<0&&(!tool||tool==='wire')
  const probeStep=c.serial&&(!d.measure[0]||!d.measure[1])&&!tool&&!first&&mode!=='fault'
  const mate=d.measure[probe>=0?1-probe:d.measure[0]?0:1]
  const pair=ends.find(p=>p.includes(mate))||ends[0]
  const probeTarget=mate?pair.find(key=>key!==mate):pair[probe===1?1:0]
  const ready=!chosen&&(guided?target.includes(k):canGuide?false:probeStep?k===probeTarget:(first||tool==='wire'||probe>=0))
  pins[k].classList.toggle('ready',!!ready)
  pins[k].classList.toggle('chosen',chosen)
 }
}
function say(s){
 clearTimeout(msgTimer);banner=s||''
 guidance()
 if(banner)msgTimer=setTimeout(()=>{banner='';guidance()},3200)
}
function paint(){
 clearTimeout(msgTimer);banner=''
 pressed($('lead'),tool==='wire'||first)
 pressed($('detach'),tool==='remove')
 $('detach').disabled=!(d.wires.length||d.measure.some(Boolean))
 board.classList.toggle('removing',tool==='remove')
 pressed($('amp'),tool==='amp');pressed($('volt'),probe>=0)
 probes.forEach((n,i)=>pressed(n,probe===i))
 pressed($('vision'),goggles);pressed($('tasks'),mode!=='free');pressed($('free'),mode==='free')
 put('free',mode==='free'?'Düzenekler':'Masaya dön')
 put('tasks',mode==='mystery'?'Tahmin et':mode==='fault'?'Arızayı bul':'Görevler')
 guidance()
}
function glowFor(watts){
 // Compress the range for display without changing the electrical model.
 return watts>0?.035+.965*(1-Math.exp(-Math.pow(watts,.72)*.89)):0
}
function draw(message){
 reading=Masa.calc(d)
 if(mode==='fault'&&!modeDone&&reading.valid&&d.closed&&reading.way[reading.sw]){modeDone=true;audio('match');message='Devreyi onardın. İki ölçü aleti de çalışıyor.'}
 if(mode==='fault'&&(!reading.valid||!reading.way[reading.sw]))modeDone=false
 
 board.dataset.count=reading.lamps.length
 board.dataset.live=reading.flowing?'yes':'no'
 $('power').classList.toggle('dcMode',d.dc)
 for(const [i,id] of sockets.entries()){
  const lamp=$(id),o=reading.lamps[i]
  lamp.hidden=!o
  if(!o)continue
  lamp.querySelectorAll('img').forEach((im,j)=>im.hidden=j===0?!o.R:!!o.R)
  lamp.classList.toggle('emptySocket',!o.R)
  const lit=glowFor(o.power)
  lamp.style.setProperty('--glow',String(lit))
  lamp.style.setProperty('--heat',String(Math.pow(lit,.59)))
  const name=!o.R?'Boş duy':mode==='mystery'?'Ampul ?':bulbNames[o.kind]
  label(lamp,(i+1)+'. '+(o.R?'ampul · '+name+' · değiştir veya sök':'duy · ampul tak'))
  lamp.querySelector('span').textContent=name
 }
 const total=reading.lamps.length,installed=reading.lamps.filter(o=>o.R).length
 put('numLamps',installed===total?total+' ampul':installed+'/'+total+' ampul')
 $('lessLamp').disabled=total===1||mode!=='free'
 $('moreLamp').disabled=total>=3||mode!=='free'||installed<total
 label($('moreLamp'),Masa.pairBench(d)?.shape==='parallel'?'Paralel ampul ekle':'Seri ampul ekle')
 label($('bulbs'),'Ampul değiştir · '+installed+' ampul')
 label($('power'),d.dc?'Gerilimi ayarla':'Pil ayarları · '+d.cells.length+' pil')
 put('switchLabel',d.closed?'Anahtar kapalı':'Anahtar açık')
 pressed($('gate'),d.closed);label($('gate'),d.closed?'Anahtarı aç':'Anahtarı kapat')
 $('cells').hidden=d.dc;$('dc').hidden=!d.dc
 put('dc',val(d.u,'V'))
 showPack()
 const plusSign=reading.E>0
 for(const k of ['pos','neg']){
  const sign=reading.E===0?'·':(k==='pos')===plusSign?'+':'−'
  const n=pins[k]
  n.querySelector('em').textContent=sign
  n.classList.toggle('plus',sign==='+');n.classList.toggle('minus',sign!=='+' )
  const desc='Kaynağın '+(k==='pos'?'sağ':'sol')+' ucu'+(sign==='·'?'':sign==='+'?' · artı':' · eksi')
  label(n,desc)
 }
 $('amp').classList.toggle('flipFace',d.wires.some(e=>[e.a,e.b].includes('ap')&&[e.a,e.b].some(p=>p==='t'||p==='r')))
 for(const [id,v] of [['amp',reading.A],['volt',reading.V]])showDial(id,v)
 put('powerLabel',val(Math.abs(reading.E),'V')+' · '+(d.dc?'Kaynak':d.cells.length+' pil'))
 put('ampReading',val(reading.A,'A'));put('voltReading',val(reading.V,'V'))
 const ampCaption=reading.parallelSockets&&reading.totalMeter?'Toplam akım':'Ampermetre'
 $('amp').querySelector('span').textContent=ampCaption
 label($('amp'),'Ampermetre · '+val(reading.A,'A')+' · '+(ampCaption==='Ampermetre'?'araya tak':ampCaption))
 label($('volt'),'Voltmetre · '+val(reading.V,'V')+' · prob seç')
 $('undo').disabled=!undo.length
 put('count',rows.length)
 put('numCells',d.dc?val(d.u,'V'):d.cells.length+' pil')
 $('giveCell').disabled=d.dc?d.u>=12:d.cells.length>=5
 $('takeCell').disabled=d.dc?d.u<=0:d.cells.length<=1
 label($('giveCell'),d.dc?'Gerilimi 0,5 V artır':'Bir pil ekle')
 label($('takeCell'),d.dc?'Gerilimi 0,5 V azalt':'Son pili çıkar')
 $('bench').classList.toggle('goggles',goggles)
 put('save',mode==='mystery'?'Ampulü bul':'Ölçümü al')
 $('save').prepend(saveIcon)
 view();paint()
 if(message)say(message)
}
function start(newState){
 routeGoal=''
 mode='free';modeDone=false;base=null;goggles=false;revealLine=false
 change(()=>d=newState,'switch')
}
function probeLamp(index){
 const o=reading.lamps[index]
 const ends=o.V<0?[o.b,o.a]:[o.a,o.b]
 change(()=>d.measure=ends,'cell',(index+1)+'. ampulün uçları · '+val(ends[0]===o.b?-o.V:o.V,'V'))
}
function autoProbe(atSource){
 const a=atSource?(reading.E<0?['neg','pos']:['pos','neg']):['l','r']
 if(!atSource&&reading.lampV<0)a.reverse()
 change(()=>d.measure=a,'cell',atSource?'Şimdi kaynağın gerilimini ölçüyorsun.':'Şimdi ampulün gerilimini ölçüyorsun.')
}
function attachAmp(){
 if(reading.through)return meters()
 const i=d.wires.findIndex((e,k)=>reading.way[k]&&[e.a,e.b].includes('pos'))
 if(i<0)return insertMeter()
 changeMeter(i)
}
function unAmp(){
 change(()=>{
  const A=d.wires.find(e=>e.a==='ap'||e.b==='ap'),B=d.wires.find(e=>e.a==='an'||e.b==='an')
  const rest=(e,k)=>e.a===k?e.b:e.a
  d.wires=d.wires.filter(e=>!['ap','an'].includes(e.a)&&!['ap','an'].includes(e.b))
  if(A&&B&&A!==B&&![A,B].some(e=>[e.a,e.b].every(k=>k==='ap'||k==='an'))){
   const a=rest(A,'ap'),b=rest(B,'an')
   if(a!==b)d.wires.push(Masa.wire(a,b,A.color))
  }
 },'uncell')
}
function changeSource(){
 dialog('Pil ayarları')
 const expl=text('','notice')
 const n=elem('h3'),rack=choices()
 const options=choices()
 function update(){
  n.textContent=(d.dc?'Ayarlı kaynak':'Pil yuvası')+' · '+val(Math.abs(reading.E),'V')
  expl.textContent=d.dc?'Sürgüyle kaynak gerilimini değiştir.':d.cells.length+' pil · '+d.cells.map((s,i)=>s>0?(i?' + ':'')+'1,5':(i?' − ':'−')+'1,5').join('')+' = '+fmt(reading.E)+' V (sağ uç, sola göre). '+(reading.E===0?'Uçlar arasında gerilim yok.':reading.E<0?'Artı uç solda.':'Artı uç sağda.')
  rack.replaceChildren()
  rack.hidden=d.dc;rack.className='moduleMenu'
  d.cells.forEach((v,i)=>{
   const b=button('',()=>{flip(i);update()},'moduleMenuItem')
   const row=elem('span',null,'cellModule')
   const spec=Masa.pack(d.cells).rows[i]
   if(i%2)row.classList.add('oppositeHolder')
   const pic=img('../lamba/pil.webp')
   if(!spec.positiveRight)pic.style.transform='scaleX(-1)'
   row.append(elem("i",null,"bridgeContact"),pic)
   b.append(row,elem('span',(i+1)+'. pil '+(v>0?'+1,5 V':'−1,5 V')))
   label(b,(i+1)+'. pilin yönünü değiştir')
   rack.append(b)
  })
  options.replaceChildren();explainPack()
  if(!d.dc){
   const add=button('Pil tak',()=>{change(()=>d.cells.push(1),'cell');update()})
   add.disabled=d.cells.length>=5
   const take=button('Son pili çıkar',()=>{change(()=>d.cells.pop(),'uncell');update()})
   take.disabled=d.cells.length<=1
   options.append(take,add)
  }else{
   const slider=elem('input');slider.type='range';slider.min=0;slider.max=12;slider.step=.5;slider.value=d.u
   label(slider,'Kaynak gerilimi')
   slider.oninput=()=>{n.textContent='Ayarlı kaynak · '+val(Number(slider.value),'V')}
   slider.onchange=()=>{change(()=>d.u=Number(slider.value),'ready');n.textContent='Ayarlı kaynak · '+val(reading.E,'V')}
   options.append(slider)
  }
  options.append(button(d.dc?'Pillere dön':'Ayarlı kaynak',()=>{change(()=>d.dc=!d.dc,'cell');update()}))
 }
 $('content').insertBefore(n,expl)
 const noteModules=text('')
 function explainPack(){
  noteModules.hidden=d.dc
  noteModules.textContent='Her pil kendi yuvasıyla eklenir. '+(d.cells.length===1?'Tek pilin kutupları yuvanın iki çıkışına bağlı. ':d.cells.some(x=>x<0)?'Ters çevrilen her pilin katkısı −1,5 V olur. ':'Bakır köprüler bir pilin artısını sıradakinin eksisine bağlar. Bu yüzden komşu piller zıt yönlere bakar. ')+'Bir pile dokunarak yönünü değiştirebilirsin. Ters pil denemesini yalnızca simülasyonda yap.'
 }
 update();done()
}
function resizeLamps(step){
 if(mode!=='free')return
 if(step>0&&(!d.bulb||d.extra?.length>=2||d.extra?.includes(null)))return
 if(step<0&&!d.extra?.length)return
 const trial=dup(d)
 if(!(step>0?Masa.addLamp(trial):Masa.removeLamp(trial)))return
 if(Masa.calc(trial).short)return say('Bu değişiklik kısa devre oluşturur. Bağlantıları kontrol et.')
 const more=step>0?(Masa.calc(trial).parallelSockets?'Yeni ampul paralel bağlandı. ':'Yeni ampul seri bağlandı. '):'Son duy çıkarıldı. '
 change(()=>d=trial,step>0?'lamp':'uncell',more+(Masa.calc(trial).flowing?'Akım nasıl değişti?':'Bağlantıları ve anahtarı kontrol et.'))
}
function setLamp(index,k){
 change(()=>{
  if(k==null){
   const memory=d.removedKinds??=[]
   memory[index]=Masa.kinds(d)[index]
  }
  if(index===0){d.bulb=k!=null;if(d.bulb)d.kind=k}
  else d.extra[index-1]=k
  revealLine=false
 },k==null?'glass':'lamp')
}
function chooseBulb(index=0){
 if(mode==='mystery')return guess()
 if(first||probe>=0||tool==='wire'||tool==='remove'){
  const [l,r]=ends[index]
  const state={first,probe,tool}
  dialog(tool==='remove'?'Hangi uçtan sökelim?':'Hangi vidaya bağlayalım?')
  const row=choices()
  for(const k of [l,r])row.append(button(k===l?'Sol vida':'Sağ vida',()=>{closePanel();first=state.first;probe=state.probe;tool=state.tool;selectPin(k)}))
  return
 }
 const o=reading.lamps[index]
 dialog(o.R?'Ampulü değiştir':'Ampul tak')
 if(reading.lamps.length>1){
  const row=choices()
  reading.lamps.forEach((lamp,i)=>{
   const n=button((i+1)+'. duy · '+(lamp.R?bulbNames[lamp.kind]:'boş'),()=>chooseBulb(i))
   pressed(n,i===index);row.append(n)
  })
 }
 text('Bir direnç seç. Devrenin diğer bağlantıları aynı kalır. Ω, direncin birimi olan ohmu gösterir.')
 const a=choices()
 for(let i=0;i<3;i++){
  const n=button('',()=>{closePanel();setLamp(index,i)},'large')
  n.append(img('../set/ampul.webp'),elem('span',bulbNames[i]))
  pressed(n,o.kind===i);a.append(n)
 }
 const actions=choices()
 if(o.R)actions.append(button('Ampulü sök',()=>{closePanel();setLamp(index,null)}))
 if(o.R&&mode==='free')actions.append(button('Bu ampulü ölç',()=>{closePanel();probeLamp(index)},'gold'))
 text('Ampulü söktüğünde duy ve kablolar yerinde kalır. Diğer ampule ne olacağını dene.')
}
function dialog(title){
 stopPick();paint()
 put('panelTitle',title);$('content').replaceChildren()
 if(!$('panel').open){$('panel').showModal();audio('book')}
 $('panel').scrollTop=0
}
function closePanel(){$('panel').close()}
const text=(str,cls='')=>{const n=elem('p',str,cls);$('content').append(n);return n}
const heading=t=>$('content').append(elem('h3',t))
const choices=()=>{const n=elem('div',null,'choices');$('content').append(n);return n}
const done=()=>choices().append(button('Masaya dön',closePanel,'gold'))
function meters(){
 dialog('Ölçü aletleri')
 heading('Ampermetre')
 text('Akım bu aletin içinden geçer. Bir kablonun arasına tak veya iki ucuna tek tek kablo çek.')
 const ampIn=d.wires.some(e=>['ap','an'].includes(e.a)||['ap','an'].includes(e.b))
 const row=choices()
 row.append(button(ampIn?'Ampermetreyi çıkar':'Kablo seç',()=>{closePanel();if(ampIn)unAmp();else insertMeter()}))
 if(!ampIn&&reading.flowing)row.append(button('Seri tak',()=>{closePanel();attachAmp()}))
 heading('Voltmetre')
 text('Kırmızı ve siyah probları iki farklı uca taşı. Voltmetre bu iki nokta arasındaki gerilimi ölçer.')
 const v=choices()
 if(reading.lamps.length>1){
  reading.lamps.forEach((o,i)=>{if(o.R)v.append(button((i+1)+'. ampulü ölç',()=>{closePanel();probeLamp(i)}))})
 }else v.append(button('Ampulü ölç',()=>{closePanel();autoProbe(false)}))
 v.append(button('Kaynağı ölç',()=>{closePanel();autoProbe(true)}),button('Probları kaldır',()=>{closePanel();change(()=>d.measure=[null,null],'uncell')}))
 text('Çizgi, okuma alınamadığını gösterir. Sıfır ise ölçülmüş bir değerdir. Eksi işareti uçların yönüyle ilgilidir.','notice')
}
function cables(){
 dialog('Kablo seç')
 text('İki metal uca sırayla dokun. İstersen kabloyu bir uçtan diğerine sürükle. Renk elektriği değiştirmez.')
 const row=choices()
 for(const [c,name] of [['red','Kırmızı kablo'],['black','Siyah kablo']]){
  const b=button(name,()=>{closePanel();color=c;tool='wire';paint()})
  b.style.background=c==='red'?'#9f3026':'#071322';row.append(b)
 }
 choices().append(button('Kablo çıkar',()=>{closePanel();tool='remove';paint()}),button('Tüm kabloları kaldır',()=>{
  closePanel();change(()=>{d.wires=[];d.measure=[null,null]},'uncell')
 }))
 text('Sök düğmesine, sonra çıkaracağın kabloya veya bağlı bir uca dokun. Geri al ile bağlantıyı getirebilirsin.')
}

function graph(){
 dialog('Akım ve gerilim')
 const sample=[0,1,2].map(i=>Masa.series(rows,i))
 const tones=['#117665','#b0461f','#543ca0'],keyTones=['#75fbe0','#ffbf82','#d6bcff']
 const series=sample[chosenKind()],slope=Masa.fit(series)
 const values=sample.flat()
 const maxU=Math.max(...values.map(a=>a.u),reading.valid?Math.abs(reading.V):0,6)
 const maxX=Math.max(...values.map(a=>a.i),reading.valid?Math.abs(reading.A):0,.75)
 const capU=maxU>6?12:6,capX=maxX>1.5?3:maxX>.75?1.5:.75
 const x=i=>69+i*450/capX,y=u=>267-u*218/capU
 const t=(u,v,s,align='middle')=>'<text x="'+u+'" y="'+v+'" text-anchor="'+align+'" font-size="17" fill="#122943">'+s+'</text>'
 const line=(u,v,X,Y,stroke='#c6d8df',size=1)=>'<path d="M'+u+' '+v+'L'+X+' '+Y+'" stroke="'+stroke+'" stroke-width="'+size+'"/>'
 let svg='<svg id="plot" viewBox="0 0 570 335" role="img" aria-label="Akım yatay eksende, gerilim düşey eksende">'+t(20,26,'Gerilim U (V)','start')+t(538,320,'Akım I (A)','end')
 for(let i=0;i<=6;i++){
  const u=i*capU/6,a=i*capX/6
  svg+=line(x(a),y(0),x(a),y(capU))+line(x(0),y(u),x(capX),y(u))+t(52,y(u)+6,fmt(u),'end')+t(x(a),292,fmt(a))
 }
 svg+=line(x(0),y(0),x(0),y(capU),'#132a43',2)+line(x(0),y(0),x(capX),y(0),'#132a43',2)
 const keys=elem('div',null,'choices')
 sample.forEach((set,i)=>{
  if(!set.length)return
  const tags=elem('span','● '+bulbNames[i]+' · '+set.length+' nokta');tags.style.color=keyTones[i];keys.append(tags)
  if(Masa.fit(set)&&revealLine)svg+=line(x(0),y(0),x(set.at(-1).i),y(set.at(-1).u),tones[i],3)
  for(const m of set)svg+='<circle cx="'+x(m.i)+'" cy="'+y(m.u)+'" r="7" fill="'+tones[i]+'" stroke="#fff" stroke-width="2"/>'
 })
 if(reading.valid){
  const a=x(Math.abs(reading.A)),v=y(Math.abs(reading.V))
  svg+='<path d="M69 '+v+'H'+a+'V267" stroke="#15283c" stroke-dasharray="6 6" stroke-width="2"/><rect x="'+(a-9)+'" y="'+(v-9)+'" width="18" height="18" transform="rotate(45 '+a+' '+v+')" stroke="#071935" stroke-width="3"/>'+t(521,26,'◇ Şimdiki ölçüm','end')
 }
 const graphEl=elem('div');graphEl.innerHTML=svg+'</svg>';$('content').append(keys,graphEl)
 if(reading.whole||rows.some(row=>row.total))text('Bu grafikte tek ampulün ölçümleri var. Toplam akım kayıtlarını Defterim’de görebilirsin.')
 text('Grafikte gerilim ve akımın büyüklükleri var. Tekrarlar aynı noktada görünür. Her ampul ayrı renkte.')
 if(mode==='mystery'){text('Şimdiki ölçüm hangi ampulün noktalarıyla aynı eğimi veriyor?');choices().append(button('Tahmin et',guess,'gold'));return}
 if(slope&&revealLine)text(bulbNames[chosenKind()]+' için eğim '+fmt(slope)+' Ω. Gerilim iki katına çıkarsa akım ne olur?','notice')
 else text(slope?'Noktaların nasıl sıralandığını anlat. Gerilimin akıma oranını defterinde karşılaştır.':bulbNames[chosenKind()]+' ile '+(3-series.length)+' farklı pozitif gerilim daha ölç.','notice')
 const row=choices(),fit=button(revealLine?'Doğruları gizle':'Doğruyu çiz',()=>{revealLine=!revealLine;graph()})
 fit.disabled=!sample.some(a=>Masa.fit(a));row.append(fit,button('Defterim',notebook),button('Masaya dön',closePanel,'gold'))
}
function save(){
 if(mode==='mystery')return guess()
 if(reading.short||reading.V==null||reading.A==null)return say('Önce iki alette de değer oku.')
 if(reading.whole){
  rows.push({d:dup(d),note,total:true})
  const ok=store(key,rows)
  audio('done');draw(ok?'Toplam akım defterde. Tek ampulün grafiği aynı kaldı.':'Yalnızca bu oturumda saklandı.')
  return
 }
 if(!reading.parallel)return say('Voltmetrenin iki ucunu ampulün uçlarına bağla.')
 if(reading.flowing&&!reading.serial)return say('Ampermetreyi ampul ile seri bağla.')
 if(reading.flowing&&!reading.valid)return say('Ampermetreyi ölçtüğün ampulle aynı kola seri bağla.')
 const seen=Masa.series(rows,chosenKind()).some(m=>m.u===Math.abs(reading.V))
 rows.push({d:dup(d),note})
 const ok=store(key,rows)
 audio('done');draw(!ok?'Yalnızca bu oturumda saklandı.':!reading.valid?'Sıfır ölçümü defterde. 0 / 0 tanımsız.':seen?'Ölçüm defterde. Grafikte aynı nokta.':val(reading.V,'V')+' ve '+val(reading.A,'A')+' kaydedildi. Pil sayısını değiştirip tekrar ölç.')
}
function notebook(){
 dialog('Ölçüm defterim')
 const lbl=elem('label','Tahminim, gözlemim ve kuralım')
 const input=elem('textarea');input.maxLength=600;input.value=note;input.placeholder='Aynı ampulde gerilim iki katına çıkarsa…'
 input.oninput=()=>{note=input.value;store(key+'-note',note)}
 lbl.append(input);$('content').append(lbl)
 if(rows.length){
  text('Düzeneği geri getirmek için düzeneğin düğmesine dokun. Oranda gerilimin ve akımın büyüklükleri kullanılır.')
  const div=elem('div',null,'scroll'),list=elem('table')
  list.innerHTML='<thead><tr><th>Düzenek</th><th>U</th><th>I</th><th>|U| / |I|</th><th>Not</th><th></th></tr></thead>'
  for(const row of rows.slice().reverse()){
   const r=Masa.calc(row.d),tr=elem('tr')
   const cell=v=>{const c=elem('td');if(typeof v==='string')c.textContent=v;else c.append(v);tr.append(c)}
   const desc=row.total&&r.whole?'Paralel · Toplam akım':r.lamps.length>1?r.lamps.map(o=>o.R||'–').join(' · ')+' Ω / '+(r.selected+1)+'. duy':bulbNames[row.d.kind]
   cell(button((row.lab==='pil'?'Pil deneyi':desc)+' · '+(row.d.dc?'Kaynak':row.d.cells.length+' pil'),()=>{closePanel();window.notebookReturn(row)}))
   cell(val(r.V,'V'));cell(val(r.A,'A'))
   cell(row.total&&r.whole?val(Math.abs(r.V/r.A),'Ω')+' (eşdeğer)':r.A&&r.valid?val(Math.abs(r.V/r.A),'Ω'):'Tanımsız')
   const n=elem('span',row.note||'');n.style.cssText='display:block;min-width:80px;white-space:normal;overflow-wrap:anywhere';cell(n)
   cell(button('Sil',()=>{rows=rows.filter(a=>a!==row);store(key,rows);window.notebookDelete(row);draw();notebook()}))
   list.append(tr)
  }
  div.append(list);$('content').append(div)
 }else text('Ölçümü al ile ampulün iki değerini birlikte kaydedebilirsin.')
 const old=load('twin-lab-3-akim',[])
 if(Array.isArray(old))for(const r of old)text(['Önceki defter',r?.params,r?.observation,r?.note].filter(Boolean).join(' · '))
 choices().append(button(document.body.dataset.lab==='sir'?'Karşılaştır':'Grafik',()=>window.notebookGraph()),button('Masaya dön',closePanel,'gold'))
}
function taskMenu(){
 dialog('Nasıl denemek istersin?')
 heading('Arızayı bul')
 text('Arkadaşın deneyi yarım bıraktı. Eksik bağlantıyı bul. Ampul yansın ve iki ölçü aleti de değer göstersin.')
 choices().append(button('Arıza oluştur',fault))
 heading('Direnci bul')
 text('Ampulün direnç değeri gizlenir. Kaç pil kullanacağına sen karar ver. Gerilimi ve akımı ölçerek direnci bul.')
 choices().append(button('Direnci gizle',mystery))
}
function setups(){
 dialog('Serbest masa')
 heading('Kendi devreni kur')
 text('Bağlantıları kendin yap veya ölçmeye hazır bir düzenekten başla. Defterin korunur.')
 choices().append(button('Eksik kablo',()=>{closePanel();start(Masa.start())}),button('Boş masa',()=>{closePanel();start(Masa.empty())}),button('Hazır ölçüm',()=>{closePanel();start(Masa.start(true))}))
 heading('Birini sökersen diğeri yanar mı?')
 text('İki pil ve iki özdeş ampul. Birinden başla, sonra masada kabloları kendin değiştir.')
 choices().append(button('İki seri ampul',()=>{closePanel();start(Masa.twoLamps())}),button('İki paralel ampul',()=>{closePanel();start(Masa.twoLamps(true))}))
}
function enter(kind){
 closePanel();stopPick();if(mode==='free')base={d:dup(d),undo}
 undo=[];mode=kind;modeDone=false;goggles=false;d=Masa.start(true);audio('trace')
}
function exitMode(){
 if(base){d=base.d;undo=base.undo}
 base=null;mode='free';modeDone=false;stopPick();draw()
}
function mystery(){
 enter('mystery');d.kind=Math.floor(Math.random()*3)
 draw('Direnç gizlendi. Gerilimi değiştirip ölç.')
}
function fault(){
 enter('fault');const k=faultNo++%4
 if(k===0)d.wires.splice(0,1)
 if(k===1)d.measure[1]=null
 if(k===2)d.closed=false
 if(k===3)d.cells[0]=-1
 draw()
}
function guess(){
 dialog('Direnci bul')
 if(!reading.valid){text('Önce ampulü yak. Ampermetre seri, voltmetre ampul uçlarında olsun.');done();return}
 text('Ölçümün '+val(reading.V,'V')+' ve '+val(reading.A,'A')+'. Bu ampulün direnci kaç ohm?','notice')
 text('Aynı gerilimde daha az akım geçiren ampulün direnci daha büyüktür. Ölçtüğün gerilimi akıma bölerek direnci bulabilirsin.')
 const r=choices(),answer=text('')
 for(let i=0;i<3;i++)r.append(button(bulbNames[i],()=>{
  if(i===d.kind){
   answer.textContent='Buldun! Gerilimin akıma oranının büyüklüğü '+reading.R+' Ω.'
   audio('match');r.replaceChildren(button('Başka ampul',mystery),button('Masama dön',()=>{closePanel();exitMode()},'gold'))
  }else answer.textContent='Bu ampulde '+val(Math.abs(reading.V)/Masa.resistances[i],'A')+' ölçerdin. Karşılaştırıp tekrar dene.'
 }))
}
function help(){
 dialog('Kendi devreni kur')
 heading('Önce ampulü yak')
 text('Pil yuvasının sağ ucundan ampulün solundaki altın vidaya kablo çek. İki uca sırayla dokunabilirsin. Anahtarın koluna dokunarak elektrik yolunu açıp kapat. İşaretli uçları sırayla takip et veya kendi yolunu kur. Ampule dokunarak direncini değiştir, sök veya tak.')
 heading('Devreyi değiştir')
 text('Pil ve ampul sayısını alttaki + ve − ile değiştir. Bir ampulün gerilimini ölçmek için ona dokunup Bu ampulü ölç’ü seç. O ampulün akımı için ampermetreyi aynı kola bağla.')
 heading('Birini sökersen ne olur?')
 text('Düzenekler’den İki seri ampul’ü seç. Birini sök ve diğerini gözle. Geri takıp Paralel kur’a dokun. Işıklı ipuçlarıyla kabloları bağla ve aynı deneyi tekrarla. Bilim gözlüğü her koldaki akımın büyüklüğünü gösterir. Ana koldaki ampermetre toplam akımı ölçer.')
 heading('Akımı ölç')
 text('Ampul yanınca ampermetreyi bir kablonun üzerine sürükle. İstersen önce alete, sonra kabloya dokun. Kablo ikiye ayrılır ve akım aletten geçer. Bir bağlantıyı silmek için Sök’e, ardından kabloya, proba veya uçlardan birine dokun. Geri al ile bağlantı geri gelir.')
 heading('Gerilimi ölç')
 text('Voltmetreden gelen kırmızı ve siyah probları ampulün iki vidasına sürükle. Bir proba ve ardından bir uca dokunarak da bağlayabilirsin. Probları pile taşı ve anahtarı aç. Ampulün uçlarında da aynı gerilim var mı?')
 heading('Kendi kuralını bul')
 text('Tepsiden bir pili yuvaya, ampulü boş duya sürükle. Yeni bir duy eklemek için ampulü masaya bırak. + ile pil ekle, − ile çıkar. Bir pili ters çevirmek için Pil ayarları’nı aç. Tek ampulde farklı gerilimlerle üç ölçüm kaydet. Grafikte noktaları incele. Defterine kuralını yazıp yeni bir ölçümle sına.')
 heading('Bilim gözlüğü')
 text('Sarı iz geleneksel akım yönünü gösterir. İzlerin hareket hızı akım şiddeti veya elektron hızı değildir. İki kablo sadece bağlantı uçlarında birleşir. Kaynağı doğrudan birleştirecek bağlantılar engellenir.')
 heading('Modelin sınırları')
 text('Her pil kendi yuvasına yerleşir. Komşu yuvalar metal köprülerle seri bağlanır. Sıraların yönü dönüşümlüdür. Hücreler aynı yönde katkı verdiğinde her biri toplamı 1,5 V artırır. Ters çevrilen hücre 1,5 V eklemek yerine toplamdan 1,5 V çıkarır.')
 text('Kablolar ve ampermetre sıfır dirençli, voltmetre sonsuz dirençlidir. Piller idealdir. Ampul sabit sıcaklıkta sabit dirençle modellenir. Gerçek bir akkor ampulün direnci ısınmayla değişebilir. Bu sanal masa gerçek devreler için bağlantı veya güç önerisi vermez.')
 done()
}
function showPack(){
 const tray=$('cells'),shell=$('source')
 shell.classList.toggle('regulated',d.dc)
 if(tray.dataset.cells===d.cells.join(','))return
 tray.dataset.cells=d.cells.join(',')
 tray.replaceChildren()
 const {rows}=Masa.pack(d.cells),n=rows.length
 // Viewbox spans an integral number of identical individual holders. No vacant cell is bypassed.
 const height=100*n+(n%2===0?29:0),mid=height/2
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 590 '+height);svg.setAttribute('preserveAspectRatio','none')
 svg.setAttribute('aria-hidden','true')
 const link=path=>'<path d="'+path+'" stroke="#4c2c14" stroke-width="18"/><path d="'+path+'" stroke="#b97838" stroke-width="14"/><path d="'+path+'" stroke="#ffdc8d" stroke-width="5"/>'
 let metal=link('M12 '+mid+'V50H82')
 for(let j=1;j<n;j++){
  const x=j%2?508:82
  metal+=link('M'+x+' '+(100*j-50)+'V'+(100*j+50))
 }
 metal+=link(n%2?'M508 '+(n*100-50)+'H578V'+mid:'M82 '+(n*100-50)+'V'+(height-15)+'H578V'+mid)
 svg.innerHTML=metal;tray.append(svg)
 shell.style.setProperty('--packRatio',590/height)
 shell.style.setProperty('--rows',n)
 for(const [i,m] of rows.entries()){
  const b=button('',changeSource,'cellModule')
  b.style.top=(i*100+50)/height*100+'%'
  b.style.height=92/height*100+'%'
  const pic=img('../lamba/pil.webp')
  if(!m.positiveRight)pic.style.transform='scaleX(-1)'
  if(i%2)b.classList.add('oppositeHolder')
  if(m.volts<0)b.classList.add('opposed')
  b.append(elem("i",null,"bridgeContact"),pic)
  label(b,(i+1)+'. pil · pil ayarları')
  tray.append(b)
 }
}
function showDial(id,value){
 const n=$(id),amp=id==='amp',unit=amp?'A':'V',max=amp?(Math.abs(value||0)>3?9:3):12
 if(n.dataset.limit!==String(max)){n.querySelector('.face')?.remove();n.dataset.limit=max}
 let face=n.querySelector('.face')
 if(!face){
  face=document.createElementNS('http://www.w3.org/2000/svg','svg')
  face.classList.add('face')
  face.setAttribute('viewBox','0 0 582 480');face.setAttribute('aria-hidden','true')
  const at=(a,r)=>[291+Math.sin(a*Math.PI/180)*r,273-Math.cos(a*Math.PI/180)*r]
  const segment=(a,r)=>at(a,r).join(' ')
  let scale='<path d="M'+segment(-57,198)+' A198 198 0 0 1 '+segment(57,198)+'" fill="none" stroke="#293542" stroke-width="4"/>'
  for(let k=-12;k<=12;k++){
   const a=57*k/12,major=k%6===0
   scale+='<path d="M'+segment(a,198)+' L'+segment(a,major?169:187)+'" stroke="#19262d" stroke-width="'+(major?5:3)+'"/>'
   if(major){
    const [x,y]=at(a,145)
    scale+='<text x="'+x+'" y="'+(y+12)+'" fill="#182735" font-size="34">'+fmt(max*k/12)+'</text>'
   }
  }
  scale+='<text x="291" y="231" font-size="53" fill="#1e3340">'+unit+'</text><g class="needle"><path d="M287 274L289 79H293L296 274Z" fill="#b72c16"/><circle cx="291" cy="273" r="13" fill="#152630"/></g>'
  face.innerHTML=scale
  n.prepend(face)
 }
 const needle=face.querySelector('.needle')
 needle.style.visibility=value==null?'hidden':'visible'
 needle.style.transform='rotate('+57*(value||0)/max+'deg)'
}

const saveIcon=$('save').querySelector('svg')
for(const k of names)terminal(k,pinLabels[k])
for(let i=0;i<2;i++){
 const n=button('',()=>chooseLead(i),'probe '+(i?'black':'red'))
 n.id=i?'blackProbe':'redProbe';n.append(elem('i'));label(n,probeNames[i]+' prob')
 $('probes').append(n);probes.push(n);bind(n,'probe',i)
}
$('amp').onclick=insertMeter;bind($('amp'),'amp',0)
$('lead').onclick=cables;bind($('lead'),'wire',0)
$('volt').onclick=voltClick
$('detach').onclick=()=>{
 const remove=tool!=='remove'
 stopPick()
 if(remove)tool='remove'
 paint()
}
$('gate').onclick=lever
sockets.forEach((id,i)=>$(id).onclick=()=>chooseBulb(i))
$('moreLamp').onclick=()=>resizeLamps(1)
$('lessLamp').onclick=()=>resizeLamps(-1)
$('vision').onclick=()=>{goggles=!goggles;stopPick();draw();audio('trace')}
$('powerLabel').onclick=$('power').onclick=changeSource
$('bulbs').onclick=()=>chooseBulb(Math.max(0,reading.selected));$('meterTool').onclick=meters
bind($('power'),'spare','cell');bind($('bulbs'),'spare','lamp')
$('close').onclick=closePanel;$('info').onclick=help
$('giveCell').onclick=()=>change(()=>d.dc?d.u+=.5:d.cells.push(1),'cell')
$('takeCell').onclick=()=>change(()=>d.dc?d.u-=.5:d.cells.pop(),'uncell')
$('free').onclick=()=>{if(mode!=='free')exitMode();else setups()}
$('tasks').onclick=()=>mode==='mystery'?guess():taskMenu()
$('graphBtn').onclick=graph;$('open').onclick=notebook;$('save').onclick=save
$('reset').onclick=()=>{if(mode!=='free')exitMode();start(Masa.empty())}
$('undo').onclick=()=>{if(undo.length){d=undo.pop();stopPick();draw();audio('uncell')}}
board.addEventListener('click',e=>{if(e.target===board||e.target===$('wires')){stopPick();paint()}})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('panel').open){endDrag();stopPick();paint()}})
window.addEventListener('resize',()=>{endDrag();view()})
if(window.ResizeObserver)new ResizeObserver(()=>{if(reading)view()}).observe(board)
document.fonts?.ready.then(()=>view())
draw()


'use strict'
dockApi=(()=>{
 const P=PierPhysics,L=P.loads,cl=P.clamp,area=$('inlet'),root=$('dock'),active=()=>!root.hidden
 const copy=q=>JSON.parse(JSON.stringify(q)),name=i=>i?'B':'A',blank=()=>({ice:0,air:false,obj:'',mode:'alone'})
 const initial=()=>[100,300].map(ice=>({ice,air:false,obj:'',mode:'in'}))
 const zones=[$('moorA'),$('moorB')],objects=['ice','air',...Object.keys(L)]
 const file=id=>((id==='ice'?'buzkalip':id==='air'?'kabarcik':L[id].img)+'.webp')
 const title=id=>id==='ice'?'Saf buz':id==='air'?'Hava cepli buz':L[id].name
 const img=id=>'<img src="'+file(id)+'" alt="" draggable="false">'
 const items=()=>pieces.map(b=>copy(b.q))
 const desc=q=>[q.ice?q.ice+' g '+(q.air?'hava cepli buz':'buz'):'',q.obj?(q.mode==='on'?'üstte ':q.mode==='in'?'içte ':'')+L[q.obj].name:''].filter(Boolean).join(' + ')||'Boş'
 let pieces=[],picked=0,place='in',undoList=[],drag=null,loop=0,last=0,notice,unit=16,line=0,bottom=12
 const base=[0,1].map(i=>({ice:i?300:100,air:false}))
 journal.pier=Array.isArray(journal.pier)?journal.pier.filter(r=>Array.isArray(r)&&r.length===2&&r.every(P.valid)).slice(0,20):[]
 function note(text){
  clearTimeout(notice);label('pierNote',text);$('pierNote').hidden=false
  notice=setTimeout(()=>$('pierNote').hidden=true,2200)
 }
 for(const [i,z] of zones.entries()){
  z.innerHTML='<button class="massChip" aria-label="'+name(i)+' kalıbını ayarla"><b>'+name(i)+'</b><span></span><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>'+
   '<div class="ring" aria-hidden="true"></div><div class="origin" hidden></div><div class="remnant" hidden>'+img('ice')+'</div>'+
   '<button class="piece"><span class="glacier"><img draggable="false" alt=""></span><span class="cargo"><img draggable="false" alt=""></span><span class="wetCut"></span><span class="rimLine"></span></button>'+
   '<button class="pierRead"><span></span><strong></strong><svg viewBox="0 0 24 24"><path d="M3 20V4M3 20h18M8 15v-4m5 4V6m5 9V9"/></svg></button>'
  const find=c=>z.querySelector('.'+c)
  const b={i,zone:z,chip:find('massChip'),el:find('piece'),ice:find('glacier'),load:find('cargo'),wake:find('ring'),origin:find('origin'),rem:find('remnant'),read:find('pierRead'),x:0}
  pieces.push(b)
  b.chip.onclick=()=>{select(i);settings(i)}
  b.read.onclick=()=>{select(i);inspect(i)}
  b.el.onpointerdown=e=>grab(e,i)
  b.el.onkeydown=e=>keys(e,i)
  b.el.onblur=()=>{if(b.keyHold)letGo(b)}
  b.el.onclick=e=>{if(e.detail===0&&!b.keyHold)select(i)}
  z.onclick=e=>{if(!e.target.closest('button'))select(i)}
 }
 const tray=$('materials')
 tray.innerHTML=objects.map(id=>'<button class="dockItem" data-id="'+id+'" aria-label="'+title(id)+(L[id]?', '+fmt(L[id].m)+' gram':'')+'">'+img(id)+'<span>'+title(id)+'</span></button>').join('')
 for(const el of tray.children){
  el.onpointerdown=e=>grab(e,null,el.dataset.id)
  el.onclick=e=>{if(!e.detail)put(el.dataset.id,picked)}
 }
 function focusItem(b){
  const q=b.q
  b.el.setAttribute('aria-label',name(b.i)+' · '+desc(q)+'. Buz veya nesne. Yukarı ve aşağı oklarla taşı, boşlukla bırak.')
  b.ice.hidden=!q.ice;b.load.hidden=!q.obj
  b.el.hidden=!q.ice&&!q.obj
  if(q.ice)b.ice.firstElementChild.src=file(q.air?'air':'ice')
  if(q.obj)b.load.firstElementChild.src=file(q.obj)
  b.el.classList.toggle('inIce',!!q.obj&&q.mode==='in')
  b.el.classList.toggle('loose',!q.ice)
 }
 function config(b,q,settle=false,from){
  b.q=copy(q);b.keyHold=false;b.hold=false;b.time=0;b.accelerated=false;b.melt=null;b.rem.hidden=true
  b.g=q.ice;b.s=P.shape(q);b.v=0;b.rest=settle||!b.s
  b.z=b.s?(settle?target(b.s):from??-.5):0
  b.origin.hidden=true
  if(q.ice)base[b.i]={ice:q.ice,air:q.air}
  focusItem(b);paint(b);status(b)
  if(!settle)start()
 }
 function target(s){return s.sink?bottom:s.equilibrium}
 function paint(b){
  const s=b.s
  if(!s)return
  const h=s.height*unit,w=Math.max(s.side,s.l?.w||0)*unit,iceSize=s.side*unit
  const y=line+b.z*unit-h,wet=cl(b.z*unit,0,h)
  b.el.style.cssText='width:'+w+'px;height:'+h+'px;top:'+y+'px'
  b.ice.style.cssText='width:'+iceSize+'px;height:'+iceSize+'px'
  if(s.l){
   const oh=s.l.h*unit
   b.load.style.cssText='width:'+s.l.w*unit+'px;height:'+oh+'px;top:'+(s.inside?(h-oh)*.5:0)+'px'
  }
  b.el.style.setProperty('--wet',wet+'px')
  b.el.classList.toggle('intersects',wet>.1&&wet<h-.1)
  b.wake.style.top=line+'px';b.wake.style.width=(w*1.5)+'px'
  b.wake.hidden=wet<.1||wet>=h-.1
  if(b.melt?.rem){
   const r=b.melt.rem,sz=r.s.side*unit
   b.rem.style.cssText='width:'+sz+'px;height:'+sz+'px;top:'+(line+r.z*unit-sz)+'px;transform:translateX('+((b.i?-1:1)*unit*2.5*cl((16-b.melt.mass)/7))+'px)'
  }
 }
 function status(b){
  const {q,s,i}=b
  const main=b.chip.querySelector('span')
  main.textContent=b.melt?'Eriyor':q.ice?q.ice+' g '+(q.air?'hava cepli buz':'buz'):q.obj?L[q.obj].name:'Buz ekle'
  if(b.melt?.pause)main.textContent='Duraklatıldı'
  b.chip.setAttribute('aria-label',name(i)+' · '+main.textContent+' · Kalıbı ayarla')
  const objName=q.obj?L[q.obj].name:''
  const what=b.melt?fmt(b.melt.mass,0)+' g buz':q.ice&&q.obj?(q.mode==='on'?'Üstte ':'İçte ')+objName.toLocaleLowerCase('tr'):q.ice?(q.air?'Hava cepli':'Saf buz'):objName
  const result=!s&&!b.melt?'Boş':b.hold?'Bırak':b.melt?(b.melt.pause?'Bekliyor':'Eriyor'):!b.rest?(b.time>1.2&&Math.abs(1-s.dens)<.01?'Hızlandırıldı':'Hareket ediyor'):s.sink?'Dipte':'%'+fmt(100*s.ratio)+' su altında'
  b.read.querySelector('span').textContent=what
  b.read.querySelector('strong').textContent=result
  b.read.setAttribute('aria-label',name(i)+' · '+desc(q)+' · '+result+' · Ölçümleri incele')
  b.read.disabled=!s||!!b.melt
  b.chip.disabled=!!b.melt
 }
 function bar(){
  const b=pieces[picked],melting=pieces.some(t=>t.melt)
  pieces.forEach(t=>t.zone.classList.toggle('chosen',t===b))
  $('dUndo').disabled=!undoList.length
  $('dSave').disabled=melting||pieces.some(t=>!t.rest||t.hold)||!pieces.some(t=>t.s)
  $('thaw').disabled=!b.q.ice&&!b.melt
  $('thaw').querySelector('span').textContent=b.melt?(b.melt.pause?'Sürdür':'Duraklat'):name(picked)+(picked?'’yi erit':'’yı erit')
  $('thaw').classList.toggle('melting',!!b.melt)
  for(const el of $('how').children){
   el.setAttribute('aria-pressed',el.dataset.place===place)
  }
  const both=pieces.every(t=>t.q.obj==='stone'&&t.q.ice)
  label('pierHint',b.melt?'Buz erirken nesneyi izle.':both?(pieces[0].q.ice===pieces[1].q.ice?'Buz miktarları eşit. Kalıplardan birini değiştir.':pieces.every(p=>!p.q.air&&p.q.mode==='in')?'Çakılı yüzdüren en küçük kalıbı bul. Kütleyi 5 g aralıklarla değiştir.':'Çakıl aynı. Buzun miktarı ve yapısı neyi değiştirdi?'):place==='alone'?'Bir nesneyi buz olmadan dene.':!b.q.ice?'Bir buz kalıbı seç.':b.q.obj?'Buzu suya bastırıp bırak.':'Çakılı iki buza da sürükle.')
 }
 function select(i){picked=i;bar()}
 function stash(){
  undoList.push({qs:items(),picked,place,base:copy(base)})
  if(undoList.length>30)undoList.shift()
 }
 function setAll(qs,snap=true){
  pieces.forEach((b,i)=>config(b,qs[i],snap));bar()
 }
 function put(id,i){
  const b=pieces[i],q=copy(b.q)
  if(b.melt){note('Önce erimeyi tamamla veya geri al.');return}
  stash();picked=i
  if(id==='air'||id==='ice'){
   if(place==='alone')place='in'
   q.ice=q.ice||base[i].ice;q.air=id==='air'
   if(!b.q.ice)q.mode=place
  }else{
   q.obj=id;q.mode=place
   if(place==='alone'){q.ice=0;q.air=false}
   else if(!q.ice)Object.assign(q,base[i])
  }
  config(b,q,false,q.ice&&b.q.ice?b.z:undefined)
  if(q.mode==='in'&&q.obj)frost(b)
  bar()
 }
 function frost(b){
  b.ice.classList.remove('formIce');void b.ice.offsetWidth;b.ice.classList.add('formIce')
 }
 for(const btn of $('how').children)btn.onclick=()=>{
  const b=pieces[picked],mode=btn.dataset.place
  if(b.melt){note('Önce erimeyi tamamla veya geri al.');return}
  if(b.q.obj&&b.q.mode!==mode){
   stash();const q=copy(b.q);q.mode=mode
   if(mode==='alone'){q.ice=0;q.air=false}
   else if(!q.ice)Object.assign(q,base[picked])
   config(b,q,false,mode==='alone'?undefined:b.z)
   if(mode==='in')frost(b)
  }
  place=mode;bar()
 }
 $('dUndo').onclick=()=>{
  const step=undoList.pop();if(!step)return
  picked=step.picked;place=step.place;base.splice(0,2,...step.base)
  setAll(step.qs);note('Önceki düzenek geri geldi.')
 }

 // Only the block's mass is reduced. Its meltwater joins the lake.
 $('thaw').onclick=()=>{
  const b=pieces[picked]
  if(b.melt)b.melt.pause=!b.melt.pause
  else if(b.q.ice){
   stash();b.melt={t:0,mass:b.q.ice,pause:false,rem:null}
   b.hold=b.keyHold=false;b.rest=false;b.origin.hidden=true
  }
  status(b);bar();start()
 }
 function meltStep(b,dt){
  const m=b.melt,q=b.q
  m.t+=dt
  // Interpolate the remaining ice mass for a classroom time lapse.
  m.mass=q.ice*Math.pow(1-cl(m.t/6.5),1.42)
  if(m.mass<.01){
   const to={...blank(),obj:q.obj},z=b.z
   config(b,to,false,z);bar()
   if(!to.obj)note(name(b.i)+' buzunun tamamı suya karıştı.')
   return
  }
  if(m.mass<=16&&q.obj){
   if(!m.rem){
    m.rem={z:b.z,v:b.v}
    b.z-=b.s.inside?(b.s.height-b.s.l.h)/2:b.s.side
    b.s=P.shape({...blank(),obj:q.obj});b.el.classList.remove('inIce');b.el.classList.add('loose')
    b.ice.hidden=true;b.rem.hidden=false
   }
   m.rem.s=P.shape({ice:m.mass,air:q.air,obj:'',mode:'in'})
  }else b.s=P.shape(q,m.mass)
  if(m.read!==Math.round(m.mass)){m.read=Math.round(m.mass);status(b)}
 }
 function start(){
  if(active()&&!loop){last=performance.now();loop=requestAnimationFrame(advancePier)}
 }
 function advancePier(t){
  loop=0
  if(!active())return
  const dt=cl((t-last)/1000,0,.05);last=t
  let more=false,refresh=false
  for(const b of pieces){
   if(b.hold||b.rest||b.melt?.pause)continue
   if(b.melt)meltStep(b,dt)
   if(!b.s)continue
   // Fast-forward slow settling near neutral buoyancy without changing the waterline.
   const slow=!b.melt&&Math.abs(1-b.s.dens)<.01&&b.time>1.2
   if(slow&&!b.accelerated){b.accelerated=true;status(b)}
   const elapsed=dt*(slow?Math.min(48,Math.max(4,bottom*.002/Math.max(.0001,Math.abs(1-b.s.dens)))):b.s.sink&&b.s.dens<1.04&&b.z>=b.s.height?Math.max(1,bottom/6):b.melt?1:.64),steps=Math.max(1,Math.ceil(elapsed*300))
   for(let j=0;j<steps;j++){
    P.move(b,b.s,bottom,elapsed/steps)
    const r=b.melt?.rem
    if(r)P.move(r,r.s,bottom,elapsed/steps)
   }
   b.time+=dt
   if(!b.melt&&(Math.abs(b.z-target(b.s))<.005&&Math.abs(b.v)<.08||(!b.s.sink&&b.time>5&&Math.abs(b.z-target(b.s))<.01))){
    b.z=target(b.s);b.rest=true;b.v=0;status(b);refresh=true
   }else more=true
   paint(b)
  }
  if(refresh)bar()
  if(more&&!loop)loop=requestAnimationFrame(advancePier)
 }
 function resizeDock(){
  if(!active())return
  const H=area.clientHeight,W=area.clientWidth
  if(!H||!W)return
  line=H*.4
  const floor=H-pieces[0].read.offsetHeight-Math.max(15,H*.05)
  unit=Math.min(H*.042,W*.024,(floor-line)/8.9)
  bottom=(floor-line)/unit
  for(const b of pieces){
   if(b.rest&&b.s)b.z=target(b.s)
   b.origin.hidden=true;paint(b)
  }
 }
 new ResizeObserver(resizeDock).observe(area)
 function grab(e,i,id){
  if(!e.isPrimary||e.button!==0||drag)return
  const b=pieces[i]
  if(b?.melt)return
  drag={x:e.clientX,y:e.clientY,pointer:e.pointerId,i,id,moved:false,startZ:b?.z}
  if(b){select(i);b.v=0;b.hold=true}
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 function within(x,y){
  const r=area.getBoundingClientRect()
  return x<r.left||x>r.right||y<r.top||y>r.bottom?-1:x<r.x+r.width*.5?0:1
 }
 function hold(b,z){
  b.hold=true;b.rest=false;b.v=0
  b.z=cl(z,b.s.height-(line-4)/unit,bottom);paint(b);status(b);bar()
 }
 function letGo(b){
  b.hold=b.keyHold=false;b.time=0;b.accelerated=false;b.rest=false;b.v=0
  if(b.s){
   b.origin.style.cssText=b.el.style.cssText
   b.origin.hidden=false
   clearTimeout(b.hide);b.hide=setTimeout(()=>b.origin.hidden=true,2100)
  }
  status(b);bar();start()
 }
 function keys(e,i){
  const b=pieces[i]
  if(b.melt)return
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){
   e.preventDefault();picked=i;b.keyHold=true;hold(b,b.z+(e.key==='ArrowUp'?-.8:.8))
  }
  if(b.keyHold&&[' ','Enter'].includes(e.key)){e.preventDefault();letGo(b)}
 }
 function move(e){
  if(!drag||e.pointerId!==drag.pointer)return
  const x=e.clientX,y=e.clientY
  if(!drag.moved&&Math.hypot(x-drag.x,y-drag.y)<5)return
  drag.moved=true
  if(drag.id){
   const g=$('lifted')
   if(g.hidden){g.src=file(drag.id);g.hidden=false}
   g.style.left=x+'px';g.style.top=y+'px'
   const over=within(x,y)
   zones.forEach((z,i)=>z.classList.toggle('over',i===over))
  }else hold(pieces[drag.i],drag.startZ+(y-drag.y)/unit)
 }
 function end(e){
  if(!drag||drag.pointer!==e.pointerId)return
  const {id,i,moved}=drag;drag=null
  const cancel=e.type!=='pointerup'
  $('lifted').hidden=true;zones.forEach(z=>z.classList.remove('over'))
  if(id){
   const dest=moved?within(e.clientX,e.clientY):picked
   if(!cancel&&dest>=0)put(id,dest)
  }else{
   const b=pieces[i]
   if(moved)letGo(b)
   else{b.hold=false;start();bar()}
  }
 }
 root.addEventListener('pointermove',move)
 for(const k of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(k,end)
 function settings(i){
  const b=pieces[i],q=b.q
  if(b.melt)return
  modal(name(i)+' · Buz kalıbı','<p>Bir kütle seç. Varsa içindeki veya üstündeki nesne aynı kalsın.</p><div class="massPick">'+
    [100,200,300].map(n=>'<button data-ice="'+n+'" aria-pressed="'+(n===q.ice)+'">'+img(q.air?'air':'ice')+'<span>'+n+' g</span></button>').join('')+
    '</div><div class="trimIce"><label for="trimGram">Kendi kalıbın · <output id="grams"></output></label><input type="range" id="trimGram" min="100" max="300" step="5" value="'+(q.ice||base[i].ice)+'"><button id="useGram">Dene</button></div><div class="unload">'+(q.obj?'<button id="unload">Nesneyi çıkar</button>':'')+(q.ice&&q.obj?'<button id="stripIce">Buzu kaldır</button>':'')+
    (b.s?'<button id="clearTest">'+name(i)+' alanını boşalt</button>':'')+'</div>')
  function change(data){
   $('panel').close();stash();place=data.ice?data.mode:'in'
   config(b,data);bar()
  }
  $('content').querySelectorAll('[data-ice]').forEach(btn=>btn.onclick=()=>change({...q,ice:Number(btn.dataset.ice),mode:q.ice?q.mode:'in'}))
  const grams=$('trimGram')
  grams.oninput=()=>{$('grams').textContent=grams.value+' g';grams.setAttribute('aria-valuetext',grams.value+' gram')}
  grams.oninput()
  $('useGram').onclick=()=>change({...q,ice:Number(grams.value),mode:q.ice?q.mode:'in'})
  if($('unload'))$('unload').onclick=()=>change({...q,obj:''})
  if($('stripIce'))$('stripIce').onclick=()=>change({...blank(),obj:q.obj})
  if($('clearTest'))$('clearTest').onclick=()=>change(blank())
 }
 function readings(q,i){
  const s=P.shape(q)
  if(!s)return '<div><h3>'+name(i)+' · Boş</h3></div>'
  return '<div><h3>'+name(i)+' · '+desc(q)+'</h3><p>'+ (q.obj?L[q.obj].name+' · '+fmt(s.l.m)+' g · '+s.l.v+' cm³<br>':'')+
  (q.air?'Hava boşluğu · '+fmt(s.voidV)+' cm³<br>':'')+'Toplam kütle · '+fmt(s.m)+' g<br>Toplam hacim · '+fmt(s.v)+' cm³</p><p>Ortalama yoğunluk<br><b>'+fmt(s.dens,3)+' g/cm³</b></p><p>'+(s.sink?'Dipte · tamamı su altında':'Yüzüyor · hacminin %'+fmt(s.ratio*100)+' kadarı su altında')+'</p></div>'
 }
 function inspect(i){
  const b=pieces[i]
  if(!b.rest||pieces.some(t=>t.melt||!t.rest)){note('Ölçmek için hareketin bitmesini bekle.');return}
  modal('İki düzeneğin ölçümleri','<div class="pierCompare">'+items().map(readings).join('')+'</div><p>Yoğunluk = kütle ÷ hacim. Suyun yoğunluğu yaklaşık 1 g/cm³. Ölçümler yuvarlanmıştır.</p><button id="recordPier">Deftere kaydet</button>')
  $('recordPier').onclick=()=>{$('panel').close();savePier()}
 }
 function savePier(){
  if($('dSave').disabled)return
  const qs=items().map((q,i)=>({...q,storedBase:copy(base[i]),storedPlace:place,storedPick:picked}))
  if(journal.pier.some(p=>JSON.stringify(p)===JSON.stringify(qs))){note('Bu düzenek zaten defterinde.');return}
  journal.pier.unshift(qs);journal.pier.length=Math.min(20,journal.pier.length);store();note('Ölçümler defterine eklendi.')
 }
 $('dSave').onclick=savePier
 function notebook(){
  if(!journal.pier.length)return ''
  const all=[]
  journal.pier.forEach((qs,k)=>qs.forEach((q,i)=>{
   const s=P.shape(q)
   if(s)all.push(['<button data-dock="'+k+'">'+(journal.pier.length-k)+' · '+name(i)+'</button>',desc(q),fmt(s.m)+' g',fmt(s.v)+' cm³',fmt(s.dens,3)+' g/cm³',s.sink?'Dipte':'Yüzüyor · %'+fmt(s.ratio*100)])
  }))
  return '<h3>Buz İskelesi</h3>'+table(['Deney','Düzenek','Kütle','Hacim','Ort. yoğunluk','Su altında'],all)+'<p>Deney numarasına dokunarak iki örneği yeniden kurabilirsin.</p>'
 }
 function connectBook(){
  $('content').querySelectorAll('[data-dock]').forEach(btn=>btn.onclick=()=>{
   $('panel').close();enter();stash();const qs=journal.pier[btn.dataset.dock];picked=qs[0].storedPick??0;place=qs[0].storedPlace||qs[picked].mode||'in'
   setAll(qs.map(({storedBase,storedPlace,storedPick,...q},i)=>{base[i]=copy(storedBase||{ice:i?300:100,air:false});return q}))
  })
 }
 function resetDock(){
  clearTimeout(notice);$('pierNote').hidden=true
  place='in';picked=0;undoList=[];setAll(initial());resizeDock()
 }
 function enter(){
  if(active())return
  stop();cancelPhase();clearBlock()
  document.body.classList.add('pierOpen');root.hidden=false
  press('view',false);press('lab',false);press('pier',true)
  if(!pieces[0].q)resetDock()
  else{resizeDock();start()}
 }
 function leave(){
  if(!active())return
  if(loop)cancelAnimationFrame(loop)
  loop=0;root.hidden=true;document.body.classList.remove('pierOpen');press('pier',false)
 }
 $('pier').onclick=enter
 $('reset').addEventListener('click',e=>{if(active()){e.stopImmediatePropagation();resetDock()}},true)
 if(location.hash==='#iskele')enter()
 store()
 return {active,leave,notebook,connectBook,
 snapshot11:()=>pieces.map((b,i)=>name(i)+' · '+(b.melt?'Başlangıç '+desc(b.q)+' · kalan '+fmt(b.melt.mass,0)+' g buz':desc(b.q))+' · '+b.read.querySelector('strong').textContent).join(' / '),
 freeze11:()=>{if(loop){cancelAnimationFrame(loop);loop=0;window.resumeTrial11=()=>start()}}}
})()


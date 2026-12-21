'use strict'
const Arena=(()=>{
 const F=Pitch,names=F.athletes,S=F.start,board=$('board'),arena=$('arena'),colors=['#5effe4','#ffdc61'],copy=o=>JSON.parse(JSON.stringify(o))
 const presets=[
  ['Zikzak',[[30,20],[50,35],[70,20]],[90,35]],
  ['Düz koşu',[],[90,35]],
  ['Üçgen tur',[[40,10],[70,35]],S],
  ['Git gel',[[60,35]],S],
  ['Serbest çizim',[],[90,35]],
  ['İki rota',[[30,20],[50,35],[70,20]],[90,35]],
  ['Ters tur',[[25,15],[80,15],[80,35]],S]
 ]
 const entry=(id,v,cones,end)=>copy({id,v,cones,end})
 const fresh=()=>({r:[entry(2,5,...presets[0].slice(1))],pick:0,ghost:false})
 let model=fresh(),lastRun=null,mode='cone',clock=0,rate=4,plans=[],finishTime=0,live=false,handle=0,stamp=0,drag=null,stack=[],cursor=[50,25],notice=0
 const active=()=>!arena.hidden
 const now=()=>model.r[model.pick]
 const mark=i=>i?'B':'A'
 const seconds=x=>fmt(x,'s',2)
 const point=p=>p.join(',')
 const face=(id,kind='face')=>'<img alt="" draggable="false" src="'+kind+id+'.webp">'
 const chevron='<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>'
 const pencil='<svg viewBox="0 0 24 24"><path d="m5 14 11-11 5 5-11 11-7 2zM13 6l5 5M4 15l5 5"/></svg>'
 const loc=(el,p)=>{el.style.left=p[0]+'%';el.style.top=(2*p[1])+'%'}
 const per=(r,i)=>'<b class="tag">'+mark(i)+'</b>'+names[r.id].name
 function vector(p){
  if(!p.disp)return ''
  const name=[p.dx<0?'sola':p.dx>0?'sağa':'',p.dy>0?'aşağı':p.dy<0?'yukarı':''].join(' ').trim()
  return ' <svg class="heading" role="img" aria-label="'+name+'" viewBox="0 0 24 24" style="transform:rotate('+p.bearing+'rad)"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
 }
 function vals(p){
  const a=vector(p)
  return [fmt(p.d,'m',2),fmt(p.disp,'m',2)+a,fmt(p.speed,'m/s',2),fmt(p.velocity,'m/s',2)+a]
 }
 function edit(fn){
  pause();const prev=copy(model)
  fn()
  if(JSON.stringify(prev)!==JSON.stringify(model)){stack.push(prev);if(stack.length>32)stack.shift();clock=0}
  rebuild()
 }
 function controls(){
  document.querySelectorAll('[data-mode]').forEach(el=>{
   el.setAttribute('aria-pressed',el.dataset.mode===mode)
   el.disabled=model.ghost&&el.dataset.mode==='flag'
  })
  $('undo').disabled=!stack.length
  $('capture').disabled=!clock&&!live
  $('go').querySelector('span').textContent=live?'Duraklat':!clock?'Başlat':clock>=finishTime?'Tekrar':'Devam et'
  $('go').querySelector('use').setAttribute('href',live?'#pause':'#play')
  $('go').disabled=plans.some(p=>!p.total)
  $('mult').textContent=rate+'× oynatım'
  $('mult').setAttribute('aria-label','Oynatım '+rate+' kat. Değiştir')
  $('endTime').innerHTML=seconds(finishTime)
  board.dataset.mode=mode
  $('penPoint').hidden=true
  arena.classList.toggle('racing',live)
  message()
 }
 function message(txt){
  clearTimeout(notice)
  const [a,b]=plans
  if(!txt&&plans.some(p=>!p.total))txt='Bir koni ekle veya bayrağı taşı.'
  if(!txt&&clock===finishTime){
   if(!b)txt=a.end[0]===S[0]&&a.end[1]===S[1]?'Başlangıca döndün. Yol '+fmt(a.total,'m',2)+' · Yer değiştirme 0 m':'Bayrağa ulaştın · '+seconds(a.duration)
   else txt=Math.abs(a.duration-b.duration)<1e-9?'İkisi de aynı anda vardı · '+seconds(a.duration):(a.duration<b.duration?'A':'B')+' önce vardı · Fark '+seconds(Math.abs(a.duration-b.duration))
  }
  if(!txt&&b&&!clock&&!live&&mode==='cone'&&a.total&&a.total===b.total&&a.end[0]===S[0]&&a.end[1]===S[1]&&b.end[0]===S[0]&&b.end[1]===S[1]&&a.duration===b.duration)txt='Koşuyu önce yarıda, sonra bitişte durdur. Yer değiştirmeler nasıl değişti?'
  if(!txt&&b&&clock&&plans.some(p=>clock>=p.duration))txt=(clock>=a.duration?'A':'B')+' bayrakta durdu. Bekleme süresi ortalamaya dahil.'
  if(!txt)txt=live?'Aynı anda yol ve yer değiştirmeyi izle.':clock?'Zamanı kaydır veya parkuru değiştir.':
    mode==='draw'?'Parmağınla rotanı çiz. Son nokta bayrağa bağlanır.':
    mode==='flag'?'Bitiş için sahaya dokun. Başlangıcı da seçebilirsin.':
    (b&&!model.ghost?mark(model.pick)+' · ':'')+'Çime dokunup koni ekle. Koniyi sürükle veya dokunup kaldır.'
  $('fieldHint').innerHTML=txt
 }
 function say(txt){
  message(txt);notice=setTimeout(()=>message(),3300)
 }
 function setMode(m){if(clock){clock=0;render()}mode=m;controls()}
 function cards(){
  for(let i=0;i<2;i++){
   const card=$('score'+i),r=model.r[i],isGhost=model.ghost&&i===1
   card.classList.toggle('editable',!!r&&i===model.pick)
   card.classList.toggle('vacant',!r)
   if(!r){
    card.innerHTML='<button id="join">'+face(1)+'<span>+ Rakip ekle</span></button><button id="replay" '+(!lastRun?'disabled title="Önce bir koşuyu tamamla"':'')+'><svg viewBox="0 0 24 24"><path d="M4 21V10a8 8 0 0 1 16 0v11l-4-3-4 3-4-3zM9 10v2m6-2v2"/></svg>Öncekiyle yarış</button>'
    $('join').onclick=()=>edit(()=>{
     const a=now()
     model.r.push(entry(a.id===1?2:1,4,F.length(a.end,S)?[]:[[60,35]],a.end));model.pick=1;mode='cone'
    })
    $('replay').onclick=()=>edit(()=>{if(!lastRun)return;model.r.push(copy(lastRun));model.r[0].end=copy(lastRun.end);model.ghost=true;mode='cone'})
    continue
   }
   const btnTitle=mark(i)+' sporcusunu ve süratini değiştir'
   card.innerHTML='<div class="scoreTop"><button class="profile" aria-label="'+(isGhost?'Önceki A koşusu':btnTitle)+'" '+(isGhost?'disabled':'')+'>'+face(r.id)+'<span><strong>'+per(r,i)+'</strong><em>'+fmt(r.v,'m/s')+(isGhost?' · Önceki':chevron)+'</em></span></button>'+
    (i?'<button id="withdraw" aria-label="B sporcusunu çıkar" title="B sporcusunu çıkar">×</button>':'')+'</div>'+
    '<dl>'+['Yol','Yer değiştirme','Ort. sürat','Ort. hız'].map((s,k)=>'<div><dt>'+s+'</dt><dd id="stat'+i+k+'"></dd></div>').join('')+'</dl>'+
    '<div class="under"><button class="jumpFinish" id="arrival'+i+'" aria-label="'+mark(i)+' varış anına git"></button>'+(model.r.length===2&&!model.ghost?'<button class="editRace" aria-pressed="'+(model.pick===i)+'">'+pencil+mark(i)+' rotası</button>':'')+'</div>'
   $('arrival'+i).onclick=()=>{pause();stopAt(plans[i].duration);controls();message(mark(i)+' bayrağa ulaştı. ⚑ varışa kadarki ortalama sürati gösterir.'+(plans.length>1?' Diğer sporcu nerede?':' Yol ile yer değiştirmeyi karşılaştır.'))}
   if(!isGhost)card.querySelector('.profile').onclick=()=>locker(i)
   if(i)$('withdraw').onclick=()=>edit(()=>{model.pick=0;model.r.length=1;model.ghost=false})
   const btn=card.querySelector('.editRace')
   if(btn)btn.onclick=()=>{pause();model.pick=i;mode='cone';rebuild()}
  }
 }
 function locker(i){
  let {id,v}=model.r[i]
  show(mark(i)+' · Sporcu seç','<div id="athletes">'+names.map((a,k)=>'<button data-player="'+k+'">'+face(k)+'<span>'+a.name+'</span><small>'+fmt(a.v,'m/s')+'</small></button>').join('')+'</div>'+
   '<div id="paceRow"><label for="pacePick">Sürat</label><button id="slower" aria-label="Sürati azalt">−</button><output id="paceOut"></output><button id="faster" aria-label="Sürati artır">+</button><input type="range" min="1" max="10" step="0.5" id="pacePick"></div>'+
   '<div class="lockerActions"><p>Örnek sürati yarım metre/saniye aralıklarla değiştir.</p><button class="primary" id="choose">Sahaya çık</button></div>')
  function display(){
   $('pacePick').value=v;$('paceOut').textContent=fmt(v,'m/s')
   $('slower').disabled=v<=1;$('faster').disabled=v>=10
   document.querySelectorAll('[data-player]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.player)===id))
  }
  document.querySelectorAll('[data-player]').forEach(el=>el.onclick=()=>{id=Number(el.dataset.player);v=names[id].v;display()})
  $('pacePick').oninput=e=>{v=e.target.valueAsNumber;display()}
  $('slower').onclick=()=>{v-=.5;display()};$('faster').onclick=()=>{v+=.5;display()}
  $('choose').onclick=()=>{$('panel').close();edit(()=>{model.pick=i;Object.assign(model.r[i],{id,v})})}
  display()
 }
 function courses(){
  show('Parkur seç','<div id="gallery">'+presets.map(([name,cones,end],k)=>'<button data-course="'+k+'"><svg viewBox="0 0 100 50">'+
    (k===5?'<path d="M10 35H90" stroke="#ffdc61"/>':k===6?'<path d="M40 31L33 35L40 39M64 11L71 15L64 19" stroke="#ffdc61" stroke-width="2" fill="none"/>':'')+
    (k===4?'<path d="M10 35Q28 1 43 25T90 35" stroke-dasharray="3 4"/>':'<polyline points="'+[S,...cones,end].map(point).join(' ')+'"/>')+
    cones.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3" fill="#ff932d"/>').join('')+
    '<circle cx="10" cy="35" r="3" fill="white"/><path d="M'+point(end)+'v-11h7l-1 3 1 3h-7" stroke="white" stroke-width="1" fill="#ff4949"/></svg>'+name+'</button>').join('')+
    '</div><p>“İki rota” seçeneğinde bayrak ortaktır. “Ters tur” seçeneğinde aynı yolu zıt yönlerde koşun. Yarı yolda nerede buluşursunuz? Geri al ile önceki düzeneğe dönebilirsin.</p>')
  document.querySelectorAll('[data-course]').forEach(el=>el.onclick=()=>{
   const k=+el.dataset.course,[,cones,end]=presets[k],{id,v}=now()
   $('panel').close()
   edit(()=>{model=fresh();mode=k===4?'draw':'cone'
    if(k===6)model.r=[entry(2,5,cones,end),entry(1,5,cones.slice().reverse(),end)]
    else if(k===5)model.r.push(entry(1,4,[],end))
    else model.r[0]=entry(id,v,cones,end)
    clock=0
   })
  })
 }
 function coordinates(r){return [S,...r.cones,r.end]}
 function drawPath(points,col,style=''){
  return '<polyline class="'+style+'" points="'+points.map(point).join(' ')+'" stroke="'+col+'"/>'
 }
 function scenery(){
  plans=model.r.map(F.plan)
  finishTime=Math.max(...plans.map(p=>p.duration))
  const r=now(),i=model.pick
  board.style.setProperty('--route',colors[i])
  // Place editable cones above the other athlete’s guides.
  $('guide').innerHTML=model.r.map((q,j)=>drawPath(coordinates(q),colors[j],j===i?'selected':'other')+
   (j===i?'':q.cones.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r=".8" stroke="#102139" stroke-width=".25" fill="'+colors[j]+'"/>').join(''))).join('')
  $('objects').innerHTML=r.cones.map((p,k)=>'<button class="peg" data-pin="'+k+'" aria-label="'+(k+1)+'. koni, '+point(p)+' m"><i class="traffic"></i></button>').join('')+
   '<button data-pin="-1" class="finishPin" aria-label="Bitiş bayrağı, '+point(r.end)+' m" '+(model.ghost?'disabled':'')+'><i class="flagpin"></i></button>'
  $('objects').querySelectorAll('button').forEach(el=>{const k=+el.dataset.pin;loc(el,k===-1?r.end:r.cones[k])})
  $('homeMark').classList.toggle('together',!F.length(S,r.end))
 }
 function rebuild(){
  scenery();cards()
  $('actors').innerHTML=model.r.map((r,i)=>'<div class="actor '+(i&&model.ghost?'phantom':'')+'" style="--team:'+colors[i]+'">'+face(r.id,'sky')+'<b>'+mark(i)+'</b></div>').join('')
  $('replay')&&($('replay').disabled=!lastRun)
  controls();render()
 }
 const setHTML=(el,value)=>{if(el.dataset.last!==value){el.innerHTML=value;el.dataset.last=value}}
 function render(){
  const rows=plans.map(p=>F.read(p,clock))
  $('scrub').value=finishTime?Math.round(clock/finishTime*10000):0
  $('scrub').setAttribute('aria-valuetext',seconds(clock))
  $('raceClock').innerHTML=seconds(clock)
  let trails='',arrows=''
  for(let i=0;i<rows.length;i++){
   const p=rows[i],plan=plans[i],color=colors[i],actor=$('actors').children[i]
   const pos=p.pos
   loc(actor,pos)
   actor.style.setProperty('--yaw',(p.angle+Math.PI/2)+'rad')
   actor.classList.toggle('merged',rows.length>1&&F.length(pos,rows[1-i].pos)<0.25)
   const line=[S,...plan.lines.filter(l=>l.offset+l.len<p.d).map(l=>l.b),pos]
   if(p.d)trails+=drawPath(line,'#15271999','edge')+drawPath(line,color,i?'sprintB':'sprintA')
   if(p.disp>0){
    arrows+='<path d="M'+point(S)+'L'+point(pos)+'" class="rim"/><path d="M'+point(S)+'L'+point(pos)+'" class="vec"/>'
    if(p.disp>6)arrows+='<path d="M-1.5 -1.2L0 0L-1.5 1.2" class="vTip" transform="translate('+point(pos)+') rotate('+(p.bearing*180/Math.PI)+') translate(-4 0)"/>'
   }
   vals(p).forEach((s,k)=>setHTML($('stat'+i+k),s))
   const waiting=p.done&&plan.total>0
   const value=$('score'+i).querySelector('.profile em')
   setHTML(value,(waiting?'Durdu · 0 m/s':fmt(model.r[i].v,'m/s'))+(i&&model.ghost?' · Önceki':chevron))
   $('arrival'+i).setAttribute('aria-label',mark(i)+' varış anına git'+(waiting?' · Varışa kadar ortalama sürat '+fmt(plan.total/plan.duration,'m/s'):''))
   $('arrival'+i).title='Bayrağa kadarki ortalama sürat. Yukarıdaki ortalamalara bekleme de girer.'
   $('arrival'+i).disabled=plans.some(q=>!q.total)
   setHTML($('arrival'+i),waiting?'⚑ Varış '+seconds(plan.duration)+'<br>'+fmt(plan.total/plan.duration,'m/s'):'Parkur · '+fmt(plan.total,'m',1))
  }
  $('traces').innerHTML=trails+arrows
 }
 function pause(){cancelAnimationFrame(handle);live=false;if(active())controls()}
 function stopAt(tick){
  const oldClock=clock
  clock=Math.min(finishTime,tick)
  if(plans.some(p=>oldClock<p.duration&&clock>=p.duration))message()
  if(clock>=finishTime&&finishTime>0){
   if(live)lastRun=copy(model.r[0])
   if($('replay')){$('replay').disabled=false;$('replay').removeAttribute('title')}
   pause()
  }
  render()
 }
 function advance(ms){
  if(!live)return
  const elapsed=Math.max(0,ms-stamp);stamp=ms
  stopAt(clock+elapsed*rate/1000)
  if(live)handle=requestAnimationFrame(advance)
 }
 $('go').onclick=()=>{
  if(live){pause();return}
  if(clock>=finishTime)clock=0
  live=true;stamp=performance.now();controls();render();handle=requestAnimationFrame(advance)
 }
 $('scrub').oninput=e=>{pause();stopAt(e.target.valueAsNumber/10000*finishTime);controls()}
 $('mult').onclick=()=>{rate=({1:2,2:4,4:8,8:1})[rate];controls()}
 $('courses').onclick=courses
 $('undo').onclick=()=>{if(stack.length){pause();model=stack.pop();clock=0;mode='cone';rebuild()}}
 document.querySelectorAll('[data-mode]').forEach(el=>el.onclick=()=>{pause();setMode(el.dataset.mode)})
 function snapped(p,fine=false){
  const grid=fine?1:5
  return p.map((x,j)=>Math.max(0,Math.min(j?50:100,Math.round(x/grid)*grid)))
 }
 function mapped(e,fine=false){
  const r=board.getBoundingClientRect()
  return snapped([(e.clientX-r.left)*100/r.width,(e.clientY-r.top)*50/r.height],fine)
 }
 function movePin(k,p){
  if(k===-1){
   if(!model.ghost)model.r.forEach(r=>r.end=p)
  }else now().cones[k]=p
 }
 function addPin(p){
  if(mode==='flag'){edit(()=>movePin(-1,p));return}
  const a=now(),pts=coordinates(a)
  if(a.cones.length>=F.limit){say('En fazla 12 koni. Bir koniye dokunup kaldır.');return}
  if(pts.some(q=>!F.length(q,p))){say('Biraz daha uzakta bir yer seç.');return}
  const gaps=pts.slice(1).map((b,k)=>F.distToLine(p,pts[k],b))
  const slot=gaps.indexOf(Math.min(...gaps))
  edit(()=>a.cones.splice(slot,0,p))
 }
 function removePin(k){if(k>=0)edit(()=>now().cones.splice(k,1))}
 function resetDrag(){
  if(!drag)return
  model=drag.before;clock=drag.clock;drag=null;rebuild()
 }
 board.onpointerdown=e=>{
  if(drag||!e.isPrimary||e.button)return
  pause()
  $('penPoint').hidden=true
  const el=e.target.closest('[data-pin]')
  const k=el?Number(el.dataset.pin):null
  if(k===-1&&model.ghost){say('İki koşuyu karşılaştırırken bayrak sabit kalır.');return}
  e.preventDefault();board.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,k:mode==='draw'?null:mode==='flag'?-1:k,x:e.clientX,y:e.clientY,clock,before:copy(model),moved:false,line:[S,mapped(e,true)]}
 }
 board.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return
  drag.moved=true;clock=0
  if(drag.k!==null){
   movePin(drag.k,mapped(e));scenery();render()
  }else if(mode==='draw'){
   const p=mapped(e,true)
   if(F.length(p,drag.line[drag.line.length-1])<1)return
   drag.line.push(p)
   $('traces').innerHTML=drawPath([...drag.line,now().end],colors[model.pick],'ink')
  }
 }
 board.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.id)return
  const d=drag;drag=null;model=d.before;clock=d.clock
  if(mode==='draw'){
   if(!d.moved){say('Çizmek için parmağını çimin üzerinde gezdir.');return}
   const path=F.turns([...d.line,mapped(e,true),now().end])
   edit(()=>{now().cones=path;mode='cone'})
  }else if(d.k!==null){
   if(d.moved||mode==='flag')edit(()=>movePin(d.k,mapped(e)))
   else if(d.k>=0)removePin(d.k)
   else say('Bitiş bayrağını sürükleyerek taşı.')
  }else addPin(mapped(e))
 }
 board.onpointercancel=board.onlostpointercapture=resetDrag
 board.onkeydown=e=>{
  const k=e.target.dataset.pin,move={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
  if(!move&&!['Delete','Backspace','Enter',' '].includes(e.key))return
  e.preventDefault()
  if(k!==undefined){
   const j=Number(k)
   if(move){
    const q=j===-1?now().end:now().cones[j]
    edit(()=>movePin(j,snapped(q.map((v,i)=>v+5*move[i]))))
    board.querySelector('[data-pin="'+j+'"]')?.focus()
   }else if(j>=0){removePin(j);board.focus()}
   else{setMode('flag');board.focus()}
  }else{
   if(move)cursor=snapped(cursor.map((x,i)=>x+move[i]*5))
   if(e.key==='Enter'||e.key===' ')addPin(cursor)
   loc($('penPoint'),cursor);$('penPoint').hidden=false
  }
 }
 board.onfocusout=()=>{$('penPoint').hidden=true}
 function resizeField(){
  if(!active())return
  const lawn=$('lawn'),w=lawn.clientWidth,h=lawn.clientHeight
  if(!w||!h)return
  const size=Math.max(80,Math.min(w-(w<520?48:72),(h-(h<290?76:98))*2))
  board.style.width=size+'px'
  lawn.style.setProperty('--unit',size*.01+'px')
 }
 new ResizeObserver(resizeField).observe($('lawn'))
 function enter(){
  if(active())return
  if(running)seek(t)
  arena.hidden=false;document.body.classList.add('openField')
  for(const k of ['solo','duo','free'])$(k).setAttribute('aria-pressed',k==='free')
  rebuild();resizeField()
 }
 function leave(){
  if(!active())return
  pause();arena.hidden=true;document.body.classList.remove('openField')
  $('free').setAttribute('aria-pressed',false)
  $('solo').setAttribute('aria-pressed',solo);$('duo').setAttribute('aria-pressed',!solo)
  resize()
 }
 function record(o,i){
  const rows=o.pitch.r.map(q=>F.read(F.plan(q),o.t))
  return '<tbody>'+rows.map((p,j)=>'<tr>'+(j?'':'<td rowspan="'+rows.length+'"><button data-jump="'+i+'">'+seconds(o.t)+' · Saha</button></td>')+
   '<th>'+mark(j)+' · '+names[o.pitch.r[j].id].short+(j&&o.pitch.ghost?' (önceki)':'')+'</th>'+vals(p).map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody>'
 }
 function recall(o){
  if(active())pause();enter()
  stack.push(copy(model));model=copy(o.pitch);clock=o.t;mode='cone';rebuild()
 }
 $('capture').onclick=()=>{
  pause()
  if(!clock)return
  const o={t:clock,pitch:copy(model)}
  if(data.observations.some(v=>v.pitch&&JSON.stringify(v)===JSON.stringify(o))){say('Bu ölçüm zaten defterinde.');return}
  data.observations.unshift(o);data.observations.length=Math.min(16,data.observations.length);persist()
  say('Ölçüm defterinde · '+seconds(clock))
 }
 $('free').onclick=enter
 for(const id of ['solo','duo'])$(id).addEventListener('click',leave,true)
 $('reset').addEventListener('click',e=>{
  if(!active())return
  e.stopImmediatePropagation();pause();clock=0;rate=4;mode='cone';model=fresh();stack=[];lastRun=null;rebuild()
 },true)
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active())pause()})
 if(location.hash==='#serbest')enter()
 return {leave,active,pause,record,recall}
})()

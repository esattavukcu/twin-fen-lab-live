'use strict'
const $=id=>document.getElementById(id),one=sel=>document.querySelector(sel),all=sel=>[...document.querySelectorAll(sel)]
const {letters,read,build,clone,fmt,names,layout,check}=Ag,play=Ses.play
const press=(el,val)=>el.setAttribute('aria-pressed',String(val))
const title=(el,t)=>{el.title=t;el.setAttribute('aria-label',t)}
const initial=()=>({sides:[{...build(),w:[],on:false},null],idx:0,mode:'wire',broken:-1,scheme:false,trace:false,night:false})
let state=initial(),historyList=[],guide=-1,selected=null,drag=null,probeDrag=null,action=null,serialFault=0
let sensor=false,picked=-1,samples=[{},{}]
const circuit=()=>state.sides[state.idx], dual=()=>state.mode==='dual',storm=()=>state.mode==='storm',wire=()=>state.mode==='wire'
const side=i=>i?'Sağ':'Sol'
const activeBoard=()=>one('[data-index="'+state.idx+'"] .board')
function size(){
 for(const t of all('.table')){
  const w=Math.min(t.clientWidth*.994,t.clientHeight*1000/550)
  t.firstElementChild.style.width=w+'px'
 }
}
if(window.ResizeObserver)new ResizeObserver(size).observe($('tables'))
window.addEventListener('resize',size)
function say(t,label='',fn=null,alert=false){
 $('msg').textContent=t;$('msg').style.setProperty('--led',alert?'#ffbf62':'#81ffd3')
 $('next').textContent=label;$('next').hidden=!label;action=fn;size()
}
$('next').onclick=()=>action?.()
function lampData11(s,i){
 const r=read(s)
 return (dual()?side(i)+' · ':'')+r.label+' · '+s.n+' pil · '+(s.on?'Anahtar kapalı':'Anahtar açık')+
 ' · '+r.live.length+' kapalı yol · '+r.power.map((p,j)=>letters[j]+' '+(!s.inPlace[j]?'boş':samples[i][j]!=null?fmt(samples[i][j])+' ölçüm':fmt(p)+' model')).join(', ')
}
window.readPair11=()=>dual()?state.sides.map(lampData11).join(' / '):lampData11(circuit(),state.idx)
function explain(){
 const s=circuit(),r=read(s)
 if(r.blocked)return say('Bu masada yalnızca seri ve paralel devreleri çalıştırabilirsin. Kabloları düzenle, sonra anahtarı kapat.',wire()?'':'Kablo tak',()=>changeMode('wire'),true)
 if(!storm()&&r.complete&&s.inPlace.includes(false)){
  const missing=s.inPlace.map((ok,i)=>ok?'':letters[i]).filter(Boolean)
  return say('Boş duy · '+missing.join(', ')+'. Bağlantıları aynı ampullerle sınamak ister misin?','Eksikleri tak',()=>change(()=>s.inPlace.fill(true),'lift'))
 }
 if(sensor)return say(picked<0?'Ölçmek istediğin ampule dokun. Sensör hep aynı uzaklıkta durur.':'Başka bir ampule dokun veya ölçümünü kaydet.','Ölçümü bitir',leaveMeter)
 if(dual()&&r.complete&&!s.on)return say(side(state.idx)+' masada anahtar açık.','Anahtarı kapat',power)
 if(dual())return say(Ag.compare(...state.sides),'',null)
 if(storm()){
  if(state.broken>=0&&!s.on)return say('Anahtarı kapatıp sağlam feneri izle.')
  if(state.broken>=0&&!s.inPlace[1-state.broken])return say('Diğer ampul de sökülmüş. Önce onu geri tak.')
  if(state.broken>=0)return say(letters[state.broken]+' arızalandı. Sağlam feneri izle ve bağlantıyı değiştir.','',null,true)
  if(r.ok)return say('Bir fener arızalanırsa diğeri yanar mı? Fırtınayı başlat.')
 }
 if(wire()&&guide!==-1){
  const e=suggest()
  if(e)return say(names[e[0]]+' ve '+names[e[1]]+' uçlarını birleştir.','İpucunu kapat',()=>{guide=-1;markPins();explain()})
  guide=-1;markPins()
 }
 if(wire()&&!s.w.length&&s.n===1&&s.inPlace.length===2)return say('Aynı pil, aynı iki ampul. Bağlantı değişirse parlaklık değişir mi?','İki uca dokun',()=>say('Bir kablo çekmek için iki vidalı uca dokun.'))
 if(wire()&&!r.complete)return say(s.w.length? r.connected?r.connected+' ampul bağlı. Kalan bağlantıları tamamla.':'Bağlamak için iki uca, sökmek için tele dokun.':'İki uca sırayla dokun veya birinden diğerine çiz.')
 if(!r.complete)return say('Tüm ampuller bağlı değil. Kabloları tamamla ya da bir düzen seç.','Kablo tak',()=>changeMode('wire'))
 if(!s.on)return say('Anahtar açık. Kolu indirip ampulleri gözle.')
 if(!s.inPlace.every(Boolean)){
  const i=s.inPlace.indexOf(false)
  return say(r.live.length?'Hangi yol çalışıyor? Yolu izle ile incele.':'Hiç ışık yok. Hangi yol kesildi?',letters[i]+' ampulünü tak',()=>bulb(i))
 }
 if(wire())return say('Bağlantın hazır. Ampulleri karşılaştırıp kaydet.',state.scheme?'Masada dene':'Şemayı gör',()=>{guide=-1;change(()=>{state.mode='bench';state.scheme=!state.scheme},'lift')})
 if(state.scheme)return say('Bu devrenin bağlantılarını kendin çizebilirsin.','Şema çiz',()=>changeMode('wire'))
 if(r.m===1)return say('Tek ampulle bir ölçüm al. İkinci ampulü ekleyince ne değişiyor?')
 say('Pil aynı kalsın. Bağlantı değişince A’nın parlaklığı ne olur?','Planım',openBook)
}
function boardHtml(s,i){
 const r=read(s),hot=i===state.idx,tag=side(i)+' masa'
 const bar=dual()?`<button class="pickSide" data-choose="${i}" aria-pressed="${hot}" aria-label="${tag}yı seç"><strong>${tag}</strong>${r.label} · ${s.n} pil · ${r.m} duy<span>${hot?'Düzenleniyor':'Düzenle'}</span></button>`:''
 const summary=dual()?`<div class="strip">${r.power.map((p,j)=>`<span>${letters[j]} <b>${fmt(p)}</b></span>`).join('')}</div>`:''
 const content=Scene.contents(s,i,{scheme:state.scheme,manual:wire(),trace:state.trace,broken:state.broken,dual:dual(),storm:storm(),sensor:sensor&&hot,picked:sensor&&hot?picked:-1})
 return `<section class="setup ${hot?'active':''}" aria-label="${dual()?tag:'Düzenek'}" data-index="${i}">${bar}<div class="table"><div class="board" data-size="${r.m}">${content}</div></div>${summary}</section>`
}
function draw(){
 const s=circuit(),r=read(s),dark=state.night||storm()
 document.body.dataset.mode=state.mode
 for(const [k,v] of Object.entries({night:dark,scheme:state.scheme,squall:storm()&&state.broken>=0,measuring:sensor}))document.body.classList.toggle(k,v)
 all('[data-tab]').forEach(e=>press(e,e.dataset.tab===state.mode))
 one('.editing').hidden=!wire();one('.modes').hidden=wire()
 all('[data-way]').forEach(el=>{press(el,r.complete&&+el.dataset.way===r.type);el.disabled=r.m===1})
 $('tables').innerHTML=dual()?state.sides.map(boardHtml).join(''):boardHtml(s,state.idx)
 $('strike').hidden=!storm();$('strike').disabled=!r.ok&&state.broken<0
 $('strike').querySelector('span').textContent=state.broken<0?'Fırtınayı başlat':'Feneri onar'
 $('back').disabled=!historyList.length;$('count').textContent=rows.length
 $('less').disabled=s.n===1;$('more').disabled=s.n===2
 $('minusLamp').disabled=r.m===1||storm();$('plusLamp').disabled=r.m===4||storm()
 $('cells').textContent=s.n+' pil';$('lamps').textContent=r.m+' duy, '+s.inPlace.filter(Boolean).length+' takılı ampul';$('clear').disabled=!s.w.length
 $('toggleKey').querySelector('span').textContent=s.on?'Anahtarı aç':'Anahtarı kapat'
 $('save').disabled=(dual()?state.sides:[circuit()]).some(c=>!read(c).ok)&&!(storm()&&state.broken>=0&&circuit().on&&read(circuit()).complete)
 $('save').querySelector('span').textContent=dual()?'İkisini kaydet':'Kaydet'
 press($('science'),state.scheme);$('science').querySelector('span').textContent=state.scheme?'Masaya dön':'Bilim gözlüğü'
 press($('trace'),state.trace);$('trace').querySelector('span').textContent=state.trace?'Yolu gizle':'Yolu izle'
 press($('dark'),dark);$('dark').disabled=storm()||state.scheme
 $('dark').querySelector('use').setAttribute('href',dark?'#sun':'#moon')
 title($('dark'),dark?'Ortamı aydınlat':'Loş ortam')
 $('harbor').hidden=r.m!==2||dual()||state.scheme
 $('west').style.cssText=Scene.glow(r.power[0]);$('east').style.cssText=Scene.glow(r.power[1]||0)
 $('harbor').setAttribute('aria-label',r.power.map((p,i)=>letters[i]+' feneri '+(p?'yanıyor':'sönük')).join(', '))
 $('topology').textContent=dual()?side(state.idx)+' masa':r.label
 $('paths').textContent=!s.on?'Anahtar açık':r.live.length?r.live.length+' kapalı yol':'Yol kesik'
 $('levels').innerHTML=r.power.map((p,i)=>`<div class="meter"><b>${letters[i]}</b><div><i style="width:${25*p}%"></i></div><output>${fmt(p)}</output></div>`).join('')
 $('sensorTools').hidden=state.scheme||storm()
 $('units').setAttribute('aria-label','Parlaklık puanı ve ışıkölçer nedir?')
 updateMeter();markPins();size()
}
function cancelPin(){
 drag=null;selected=null
 const p=one('.preview');if(p)p.setAttribute('d','')
}
function change(fn,sound){
 const before=state.sides.map(x=>JSON.stringify(x))
 historyList.push(clone({state,samples}));if(historyList.length>72)historyList.shift()
 cancelPin();fn()
 if(read(circuit()).blocked)circuit().on=false
 if(!storm()&&state.oldSamples){samples=state.oldSamples;delete state.oldSamples}
 else state.sides.forEach((s,i)=>{if(JSON.stringify(s)!==before[i])samples[i]={}})
 if(sensor&&(picked>=circuit().inPlace.length||picked>=0&&!circuit().inPlace[picked]))picked=-1
 if(sensor&&picked>=0)takeReading(picked)
 draw();explain();if(sound)play(sound)
}
function dropTools(){cancelPin();guide=-1;sensor=false;picked=-1}
function changeMode(m){
 dropTools()
 if(state.mode===m){draw();explain();return}
 const old=state.mode
 change(()=>{
  if(m==='storm'){
   // A separate two-beacon drill. Keep both pupil-built desks intact.
   state.oldSamples=clone(samples);state.experiment=state.sides;state.previous=state.idx
   const s=clone(circuit()),r=read(s)
   state.sides=[r.m===2&&r.complete?s:build(r.type===1?1:0,2,s.n),null]
   state.idx=0;state.sides[0].on=true;state.sides[0].inPlace=[true,true];state.scheme=false
   samples=[{},{}]
  }else if(old==='storm'){
   state.sides=state.experiment;state.idx=state.previous;delete state.experiment;delete state.previous;state.broken=-1
  }
  if(m==='dual'&&!state.sides[1]){
   const a=state.sides[0],r=read(a)
   state.sides[1]=build(r.type===0?1:0,r.m,a.n)
  }
  state.mode=m
 },m==='storm'?'surge':'lift')
 if(m==='storm')say('İki fenerli ayrı bir düzenek. Fırtınayı başlat, sonra bağlantıyı değiştir.')
 if(m==='wire')say('Uçları birleştirerek kablo çiz. Tele dokunarak sök.',circuit().w.length?'Boş başla':'',clearWires)
 if(m==='dual'&&state.sides.every(x=>read(x).ok)&&state.sides[0].n===state.sides[1].n&&state.sides[0].inPlace.length===state.sides[1].inPlace.length)say('Masa adına dokunarak düzenle. A ampullerini karşılaştır. Neyi aynı tuttun?')
}
function switchSide(i){
 if(i===state.idx||!dual())return
 state.idx=i;picked=-1;draw();explain();play('pick')
}
function way(k){
 const s=circuit()
 guide=-1
 change(()=>{s.w=layout(s.inPlace.length,k)},'wire')
}
function resize(m){
 const s=circuit(),r=read(s)
 if(storm()||m<1||m>4)return
 guide=-1
 change(()=>{
  if(m>r.m)s.inPlace.push(true);else s.inPlace.pop()
  if(wire()||!r.complete)s.w=s.w.filter(e=>e.every(p=>p>=8||p<2*m))
  else s.w=layout(m,r.type===1?1:0)
 },m>r.m?'bulb':'loose')
 if(wire()&&m>r.m)say(letters[m-1]+' masada. Kablolarını sen bağla.')
}
function cells(n){if(n===1||n===2)change(()=>circuit().n=n,'cell')}
function bulb(i){
 if(sensor){if(!circuit().inPlace[i])return say('Bu duy boş. Önce ölçümü bitirip ampulü tak.','Ölçümü bitir',leaveMeter);return measure(i)}
 const s=circuit(),ok=s.inPlace[i]
 change(()=>{s.inPlace[i]=!ok;if(state.broken===i)state.broken=-1},ok?'loose':'bulb')
}
function power(){if(read(circuit()).blocked){explain();play('error');return}change(()=>circuit().on=!circuit().on,circuit().on?'off':'on')}
function clearWires(){dropTools();change(()=>{circuit().w=[];state.mode='wire'},'loose')}
function detach(k){
 dropTools();change(()=>{circuit().w.splice(k,1);state.mode='wire'},'loose')
}
function suggest(){
 if(guide<0)return null
 const s=circuit(),g=Ag.groups(s.w)
 return layout(s.inPlace.length,guide).find(([a,b])=>g[a]!==g[b]&&!check(s.w,a,b,s.inPlace.length))
}
function markPins(){
 const want=suggest(),s=circuit()
 all('.pin').forEach(el=>{
  const i=+el.dataset.pin,active=i===selected
  press(el,active);el.classList.toggle('chosen',active)
  el.classList.toggle('eligible',selected!==null&&!check(s.w,selected,i,s.inPlace.length))
  el.classList.toggle('guide',!!want&&want.includes(i)&&(selected===null||want.includes(selected)))
 })
}
function tap(i){
 const s=circuit()
 if(selected===null){
  selected=i;markPins();play('pick');const h=suggest()
  say(names[i]+' seçildi. '+(h?.includes(i)?names[h.find(p=>p!==i)]+' ucuna dokun.':'İkinci uca dokun.'),'Vazgeç',()=>tap(i))
  return
 }
 const j=selected;cancelPin();markPins()
 if(i===j){explain();return}
 const err=check(s.w,i,j,s.inPlace.length)
 if(err&&!(err.includes('karışık')&&!s.on)){say(err,'',null,true);play('error');return}
 change(()=>s.w.push([j,i]),'clip')
}


function nearest(e){
 const r=activeBoard().getBoundingClientRect(),x=(e.clientX-r.left)/r.width*1000,y=(e.clientY-r.top)/r.height*550
 const pts=Scene.geometry(circuit().inPlace.length,state.scheme).points
 let dist=Math.max(38,25/r.width*1000),id=-1
 pts.forEach(([px,py],i)=>{const d=Math.hypot(x-px,y-py);if(d<dist){id=i;dist=d}})
 return [x,y,id,pts]
}
const tables=$('tables')
tables.onpointerdown=e=>{
 const t=e.target.closest('.pin');if(!t||e.button!==0||drag)return
 e.preventDefault();tables.setPointerCapture(e.pointerId)
 drag={p:e.pointerId,start:+t.dataset.pin,x:e.clientX,y:e.clientY}
}
tables.onpointermove=e=>{
 if(!drag||drag.p!==e.pointerId)return
 if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return
 if(!drag.moved){drag.moved=true;selected=drag.start;markPins()}
 const [x,y,target,pts]=nearest(e);one('.preview').setAttribute('d','M'+pts[drag.start]+' L'+(target>=0?pts[target]:[x,y]))
}
tables.onpointerup=e=>{
 if(!drag||drag.p!==e.pointerId)return
 const d=drag;drag=null;one('.preview').setAttribute('d','')
 if(!d.moved)return tap(d.start)
 const i=nearest(e)[2]
 if(i>=0)tap(i);else{cancelPin();markPins();say('Kabloyu bir uca bırak veya iki uca sırayla dokun.')}
}
tables.onpointercancel=()=>{cancelPin();markPins();explain()}
tables.onclick=e=>{
 const t=e.target.closest('[data-index]');if(!t)return
 const btn=e.target.closest('button,[data-cut]'),i=+t.dataset.index
 if(i!==state.idx)switchSide(i)
 if(!btn)return
 const d=btn.dataset
 if(d.pin!==undefined&&!e.detail)tap(+d.pin)
 else if(d.cut!==undefined)detach(+d.cut)
 else if(d.op==='pack')cells(3-circuit().n)
 else if(d.op==='switch')power()
 else if(d.lamp!==undefined)bulb(+d.lamp)
}
$('toggleKey').onclick=power
$('less').onclick=()=>cells(1);$('more').onclick=()=>cells(2)
$('minusLamp').onclick=()=>resize(circuit().inPlace.length-1);$('plusLamp').onclick=()=>resize(circuit().inPlace.length+1)
all('[data-tab]').forEach(el=>el.onclick=()=>changeMode(el.dataset.tab))
all('[data-way]').forEach(el=>el.onclick=()=>way(+el.dataset.way))
$('clear').onclick=clearWires
$('dark').onclick=()=>{state.night=!state.night;draw();play('lift')}
$('science').onclick=()=>{
 sensor=false;picked=-1;cancelPin();state.scheme=!state.scheme;draw();play('lift')
 if(wire()&&state.scheme)say('Çizgileri silmek için üzerlerine dokun. Yeni tel için iki ucu birleştir.',circuit().w.length?'Boş başla':'',clearWires)
 else if(state.scheme&&!dual()&&!storm())say('Şema, masadaki devreni gösteriyor.','Şema çiz',()=>changeMode('wire'))
 else explain()
}
$('trace').onclick=()=>{
 state.trace=!state.trace;draw();play('meter')
 if(!state.trace)return explain()
 say(dual()?'İki düzenekte yanan ampullerin yollarını izle.':!circuit().on?'Anahtar açık. Kesintisiz bir yol yok.':!read(circuit()).live.length?'Kapalı yol yok. Kabloları ve ampulleri kontrol et.':'Turkuaz iz, yanan ampullerden geçen yolları gösterir.')
}
$('strike').onclick=()=>{
 if(state.broken!==-1)return bulb(state.broken)
 if(!read(circuit()).ok)return
 change(()=>{state.broken=serialFault++%2;circuit().inPlace[state.broken]=false},'thunder')
 $('harbor').classList.remove('lightning');void $('harbor').offsetWidth;$('harbor').classList.add('lightning')
}
$('back').onclick=()=>{
 if(!historyList.length)return
 dropTools();({state,samples}=historyList.pop());draw();explain();play('lift')
}
$('again').onclick=()=>{dropTools();change(()=>{state=initial();samples=[{},{}]},'lift')}
document.addEventListener('keydown',e=>{
 if($('modal').open)return
 if(e.key==='Escape'&&(selected!==null||sensor)){e.preventDefault();leaveMeter()}
 if(e.code==='Space'&&e.target===document.body){e.preventDefault();power()}
})
// The probe snaps to a fixed virtual jig. No reading between positions.
function takeReading(i){
 const s=circuit()
 samples[state.idx][i]=Ag.score(read(s).power[i])
}
function updateMeter(){
 const live=sensor&&picked>=0
 press($('measure'),sensor)
 $('lcd').textContent=live?fmt(read(circuit()).power[picked]):'–'
 $('reading').textContent=live?letters[picked]+' · '+fmt(read(circuit()).power[picked])+' · sabit mesafe':sensor?'Ampule dokun':'Ampule sürükle'
 $('measure').textContent=sensor?'Ölçümü bitir':'Işıkölçer'
}
function leaveMeter(){cancelPin();sensor=false;picked=-1;draw();explain()}
function measure(i){
 sensor=true;picked=i;takeReading(i);draw();play('meter');explain()
}
function chooseProbe(){
 if(sensor)return leaveMeter()
 cancelPin();guide=-1;sensor=true;picked=-1;draw();explain();play('pick')
}
$('measure').onclick=chooseProbe
const probe=$('probe')
probe.onclick=e=>{if(!e.detail)chooseProbe()}
probe.onpointerdown=e=>{
 if(e.button!==0||probeDrag)return
 e.preventDefault();probe.setPointerCapture(e.pointerId)
 probeDrag={id:e.pointerId,x:e.clientX,y:e.clientY}
}
function nearby(e){
 let best=null,min=Infinity
 for(const t of all('.tower')){
  const rect=t.getBoundingClientRect(),d=Math.hypot(e.clientX-rect.left-rect.width*.5,e.clientY-rect.top-rect.height*.24)
  if(d<rect.width*.47&&d<min){best=t;min=d}
 }
 return best
}
probe.onpointermove=e=>{
 const d=probeDrag
 if(!d||d.id!==e.pointerId)return
 if(!d.ghost&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return
 if(!d.ghost){
  d.ghost=probe.cloneNode(true);d.ghost.removeAttribute('id');d.ghost.className='floatProbe';d.ghost.querySelector('b').removeAttribute('id');d.ghost.setAttribute('aria-hidden','true')
  document.body.append(d.ghost)
 }
 d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px'
 const t=nearby(e)
 all('.tower').forEach(l=>l.classList.toggle('target',t===l))
 d.ghost.querySelector('b').textContent=t&&!t.classList.contains('missing')?fmt(+t.dataset.power):'–'
}
probe.onpointercancel=()=>{probeDrag?.ghost?.remove();probeDrag=null;all('.target').forEach(t=>t.classList.remove('target'))}
probe.onpointerup=e=>{
 if(!probeDrag||probeDrag.id!==e.pointerId)return
 const t=nearby(e),moved=!!probeDrag.ghost;probe.onpointercancel()
 if(!moved)return chooseProbe()
 if(!t||t.classList.contains('missing'))return say('Sensörü takılı bir ampulün camına götür.')
 cancelPin();guide=-1;state.idx=+t.closest('[data-index]').dataset.index;measure(+t.dataset.lamp)
}

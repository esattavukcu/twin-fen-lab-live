'use strict'
const $=k=>document.getElementById(k),el=(tag,txt,cl='')=>{const e=document.createElement(tag);e.textContent=txt;e.className=cl;return e}
const fmt=(v,n=2)=>Number(v.toFixed(n)).toLocaleString('tr-TR',{maximumFractionDigits:n}),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),pct=x=>x*2.5+'%',pressed=(e,b)=>e.setAttribute('aria-pressed',String(b))
let c=Iz.start(),t=0,target=15,rate=1,playing=false,prev=null,undo=[],rows=[],notes=[],selected=[],stamp=null,raf=0,drag=null,persistent=true
const key='twin-kurtarma-1'
const fluid=()=>c.m>=3
let legacy=[]
try{
 const data=JSON.parse(localStorage.getItem(key)||'{}')
 if(Array.isArray(data.rows))rows=data.rows.filter(r=>Iz.valid(r.c))
 if(Array.isArray(data.notes))notes=data.notes
 const old=JSON.parse(localStorage.getItem('twin-lab-3-surtunme')||'[]')
 if(Array.isArray(old))legacy=old
}catch{persistent=false}
function persist(){try{localStorage.setItem(key,JSON.stringify({rows,notes}))}catch{persistent=false}}
const finish=d=>Iz.read(d,Iz.duration(d))
let notch=-1,braked=false
const launchFX=(...notes)=>globalThis.temas?.(...notes)
function releaseSound(){
 launchFX([890,.21,.13,0,138,'triangle'],[270,.22,.1,.018,116],[1600,.07,.2,0,290,'noise'])
 if(c.m===4)launchFX([490,.55,.15,.08,130,'noise'],[330,.1,.05,.16,600],[420,.135,.05,.24,655])
 else launchFX([c.m===2?880:1700,.47,.14,.075,480,'noise'])
}
function stop(){cancelAnimationFrame(raf);playing=false;stamp=null}
function snap(){undo.push({c:{...c},t,target,prev:prev&&{...prev}});if(undo.length>80)undo.shift()}
function prepare(){
 stop()
 if(t>=Iz.duration(c))prev={...c}
 t=0
}
function change(f){snap();prepare();f();update()}
function frame(now){
 if(!playing)return
 if(stamp!==null)t=Math.min(Iz.duration(c),t+(now-stamp)*rate/1000)
 stamp=now
 if(!braked&&c.pad!=null&&Iz.read(c,t).x>=c.pad){braked=true;launchFX([520,.4,.2,0,250,'noise'])}
 if(t>=Iz.duration(c)){
  stop()
  if(!fluid()&&Math.abs(Iz.read(c,t).x-target)<=.5+1e-9)launchFX([730,.17,.09],[1095,.21,.09,.11])
 }
 paint()
 if(playing)raf=requestAnimationFrame(frame)
}
function play(){
 if(playing){stop();paint();return}
 if(t>=Iz.duration(c)){prepare();previous()}
 if(!t){braked=false;releaseSound()}
 playing=true;stamp=null;paint();raf=requestAnimationFrame(frame)
}
window.pauseExtra=()=>{if(playing){stop();paint()}}
function sameTime11(){
 if(!prev||((prev.m>=3)!==fluid())||prev.v!==c.v||!t)return ''
 const past=Iz.read(prev,t)
 return 'Önceki · '+Iz.media[prev.m]+' · '+(past.end&&!fluid()?'durdu':fmt(t)+' s')+' · '+fmt(past.x)+' m · '+fmt(past.v)+' m/s'
}
window.readPair11=()=>{
 const d=Iz.read(c,t)
 return Iz.describe(c)+' · '+fmt(t)+' s · '+fmt(d.x)+' m · '+fmt(d.v)+' m/s'+(d.end?(fluid()?' · 5 s sonu':' · durdu'):'')+(sameTime11()?' / '+sameTime11():'')
}
function paint(){
 const d=Iz.read(c,t),wet=fluid()
 const u=playing||t>0?0:(c.v-2)/6
 $('launcher').style.setProperty('--compressed',(92-47*u)+'%')
 $('launcher').setAttribute('aria-label',playing?'Duraklat':d.end?'Tekrar bırak':t>0?'Sürdür':'Yaylı fırlatıcıyı sola çek veya dokunarak bırak')
 $('launchLabel').textContent=playing?'Duraklat':d.end?'Tekrar bırak':t>0?'Sürdür':'Yayı çek · '+fmt(c.v,1)+' m/s'
 $('distance').textContent=fmt(d.x)+' m';$('timer').textContent=fmt(t)+' s';$('speed').textContent=fmt(d.v)+' m/s'
 $('craft').style.left=pct(d.x);$('line').style.width=pct(d.x);$('time').value=Math.round(1000*t/Iz.duration(c))
 $('time').setAttribute('aria-valuetext',fmt(t)+' saniye')
 $('resist').hidden=d.v===0||!t
 $('resist').textContent='← '+(c.m===3?'Hava direnci':wet?'Su direnci':'Sürtünme kuvveti')
 $('resist').style.left=pct(clamp(d.x,4,36))
 $('go').textContent=playing?'Duraklat':d.end?'Yeniden':t>0?'Sürdür':'Bırak'
 $('save').disabled=!d.end
 $('save').title=d.end?'İzi kaydet':wet?'5 saniye sonunda kaydet':'Durduğunda kaydet'
 let text
 if(!t&&!playing)text=wet?'Kapsülü sola ya da yukarı çek. 5 saniyede ne kadar yol alır?':'Kızak hangi zeminde daha uzağa kayar?'
 else if(!d.end)text=(wet?'Akış kanalı':'Kayma deneyi')+' · '+Iz.describe(c)
 else if(wet){
   const delta=prev&&prev.m===c.m&&prev.v===c.v&&prev.w!==c.w?d.x-finish(prev).x:null
   text=delta===null?'5 saniye doldu. Kapsül hâlâ hareket ediyor.':'5 s’de '+fmt(Math.abs(delta))+' m daha '+(delta>0?'fazla':'az')+' yol · Yalnız ön alan değişti.'
 }
 else {
  const gap=d.x-target
  text=Math.abs(gap)>.5+1e-9&&Math.abs(gap)<.505?'Sınırın hemen dışında. Gösterge yuvarlandı.':Math.abs(gap)<=.5+1e-9?'Hedefte durdun! Başka bir zeminde de deneyebilirsin.':gap>0?'Hedefi '+fmt(gap)+' m geçtin.':'Hedefe '+fmt(-gap)+' m kaldı.'
 }
 if(c.pad!=null){
   if(!t&&!playing)text='Matın başlangıcı '+c.pad+' m · Uzunluğu '+(c.span??6)+' m. Matı sürükle.'
   if(!d.end&&t>0)text=d.x<c.pad?'Mata yaklaşırken · '+Iz.media[c.m]:d.x<c.pad+(c.span??6)?'Matın üstünde · Sürati izle':'Matı geçti · '+Iz.media[c.m]
 }
 if(prev&&(prev.m>=3)===wet){
  const original='Önceki · '+Iz.describe(prev)+' · '+fmt(finish(prev).x)+' m'
  const label=(!d.end&&sameTime11())||original
  if($('trace').textContent!==label)$('trace').textContent=label
 }
 if($('msg').textContent!==text)$('msg').textContent=text
}
// Keep the full ±0.5 m stopping zone within the 40 m ruler.
const flagPosition=x=>clamp(Math.round(x*2)/2,2,39.5)
function flag(){
 $('post').style.left=pct(target);$('safeZone').hidden=fluid();$('safeZone').style.left=pct(target-.5)
 const ends=[target-.5,target+.5].map(n=>n.toFixed(2).replace('.',',')).join('–')+' m'
 $('flag').textContent=ends;$('flag').style.transform=target<5?'translate(-20%,-100%)':target>35?'translate(-95%,-100%)':''
 $('flag').setAttribute('aria-valuenow',target);$('flag').setAttribute('aria-valuetext',fmt(target)+' metre · '+ends)
}
function previous(){
 const show=prev&&((prev.m>=3)===fluid())
 $('ghost').hidden=!show
 $('trace').textContent=show?'Önceki · '+Iz.describe(prev)+' · '+fmt(finish(prev).x)+' m':''
 if(show){$('ghost').style.left=pct(finish(prev).x);$('ghost').querySelector('span').textContent=fmt(finish(prev).x)+' m'}
}
function update(){
 const wet=fluid(),park=$('park')
 const mat=c.pad!=null
 $('mat').hidden=wet||c.m===2
 pressed($('mat'),mat);$('mat').querySelector('span').textContent=mat?'Matı kaldır':'Mat ser'
 $('strip').hidden=$('padSpan').hidden=!mat
 $('padSpan').textContent='Mat · '+(c.span??6)+' m ↻'
 $('strip').style.width=pct(c.span??6)
 $('strip').setAttribute('aria-valuemax',40-(c.span??6))
 if(mat){
  $('strip').style.left=pct(c.pad)
  $('strip').setAttribute('aria-valuenow',c.pad)
  $('where').textContent=c.pad+'–'+(c.pad+(c.span??6))+' m'
 }
 park.dataset.m=c.m;park.classList.toggle('fluid',wet)
 $('photo').src=wet?'kapsul.webp':'kizak.webp'
 $('craft').classList.toggle('wide',wet&&c.w===2)
 pressed($('snow'),!wet);pressed($('tank'),wet)
 $('post').hidden=wet;flag()
 $('action').textContent=wet?'Ön alan · '+(c.w===1?'Dar':'Geniş'):'Hedefi taşı'
 $('v').value=c.v;$('powerValue').textContent=fmt(c.v,1)+' m/s'
 $('counter').textContent=rows.length+legacy.length
 $('undo').disabled=!undo.length
 for(const [i,b] of choices.entries()){b.hidden=(i>=3)!==wet;pressed(b,i===c.m)}
 previous();paint()
}
const colors=['linear-gradient(145deg,#fff,#4e9ac7)','linear-gradient(35deg,#adbfd3,#fff)','radial-gradient(#8b97a2,#465665)','linear-gradient(30deg,#caddff,#fff)','linear-gradient(60deg,#006e99,#33e1f0)']
const choices=Iz.media.map((m,i)=>{
 const b=el('button',m)
 b.style.setProperty('--swatch',colors[i])
 b.onclick=()=>{if(c.m!==i)change(()=>{c.m=i;if(i>=2)delete c.pad})}
 $('choices').append(b);return b
})
for(let k=0;k<=20;k++)$('meter').append(el('span',k%2?'':2*k+(k===20?' m':'')))
$('snow').onclick=()=>{if(fluid())change(()=>{c.m=0;c.w=1;prev=null})}
$('tank').onclick=()=>{if(!fluid())change(()=>{c.m=3;delete c.pad;c.w=1;prev=null})}
$('action').onclick=()=>{
 if(fluid())change(()=>c.w=3-c.w)
 else {snap();prepare();target=target>=39.5?5:flagPosition(target+5);update()}
}
$('reset').onclick=()=>change(()=>{c=Iz.start();prev=null;target=15})
$('undo').onclick=()=>{if(undo.length){stop();({c,t,target,prev}=undo.pop());update()}}
$('restart').onclick=()=>change(()=>{})
$('go').onclick=play
$('slow').onclick=()=>{rate=rate===1 ? .5 : rate===.5 ? 2 : 1;$('slow').textContent=fmt(rate)+'×'}
let sliding=false
$('v').oninput=()=>{if(!sliding){snap();prepare();sliding=true}c.v=Number($('v').value);update()}
$('v').onchange=()=>sliding=false
$('time').oninput=()=>{stop();t=Iz.duration(c)*(Number($('time').value)/1000);braked=c.pad!=null&&Iz.read(c,t).x>=c.pad;paint()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){stop();paint()}})
$('lane').onclick=ev=>{
 if(fluid()||drag||playing||ev.target.closest('button,#post'))return
 const r=$('lane').getBoundingClientRect()
 launchFX([540,.13,.11,0,112,'triangle']);snap();prepare();target=flagPosition(40*(ev.clientX-r.left)/r.width);update()
}
for(const id of ['flag','post','craft','launcher']){
 const e=$(id),moving=id==='craft'||id==='launcher'
 let skip=false
 e.onpointerdown=ev=>{
  if(drag||ev.button!==0||id==='post'&&ev.target!==e)return
  notch=-1;skip=false;e.setPointerCapture(ev.pointerId);drag={x:ev.clientX,y:ev.clientY,id:ev.pointerId,el:e}
 }
 e.onpointermove=ev=>{
  if(drag?.id!==ev.pointerId)return
  if(drag.el!==e)return
  const dx=drag.x-ev.clientX,dy=drag.y-ev.clientY||0,r=$('lane').getBoundingClientRect()
  if(!drag.moved&&Math.max(Math.abs(dx),moving?Math.abs(dy):0)<5)return
  if(!drag.moved){snap();drag.moved=true;prepare()}
  if(moving){
   const span=Math.max(24,Math.min(84,drag.x-5))
   const ratio=Math.max(dx/span,dy/84,drag.x<40&&dx<=-5?-dx/84:0,dx>4&&ev.clientX<=4?1:0)
   c.v=clamp(Math.round((2+ratio*6)*10)/10,2,8)
   if(notch!==Math.floor(c.v)){notch=Math.floor(c.v);launchFX([420+notch*62,.064,.055,0,220,'triangle'])}
   $('msg').style.setProperty('--fill',((c.v-2)/6*100)+'%')
   $('msg').classList.toggle('pulling',true)
   update();$('msg').textContent='İlk sürat · '+fmt(c.v)+' m/s · Başlatmak için bırak.'
   $('craft').style.transform='translate(-50%,'+(fluid()?'-50%':'-97%')+') translateX('+(-1*(c.v-2))+'%)'
  }else{target=flagPosition((ev.clientX-r.left)*40/r.width);update()}
 }
 e.onpointerup=e.onpointercancel=e.onlostpointercapture=ev=>{
  if(drag?.id!==ev.pointerId||drag.el!==e)return
  $('msg').classList.toggle('pulling',false)
  if(drag.moved){
   skip=true;if(moving)$('craft').style.transform=''
   if(ev.type!=='pointerup')$('undo').onclick()
   else if(moving)play();else launchFX([540,.13,.11,0,112,'triangle'])
  }
  drag=null
 }
 e.onclick=ev=>{if(id==='post'&&ev.target!==e)return;if(!skip||!ev.detail){if(moving)play();else $('action').onclick()}skip=false}
}
$('flag').onkeydown=e=>{
 const dir={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,Home:2-target,End:39.5-target}[e.key]
 if(dir!==undefined){e.preventDefault();snap();prepare();target=flagPosition(target+dir);update()}
}
$('padSpan').onclick=()=>change(()=>{c.span=({6:3,3:9,9:6})[c.span??6];c.pad=Math.min(c.pad,40-c.span)})
$('mat').onclick=()=>change(()=>{if(c.pad!=null)delete c.pad;else c.pad=clamp(Math.round(Math.min(target-4,finish(c).x*.48)),0,40-(c.span??6))})
const mat=$('strip')
let pull=null,skipMat=false
mat.onpointerdown=e=>{if(e.button||pull||drag)return;skipMat=false;pull={x:e.clientX,p:c.pad,id:e.pointerId};mat.setPointerCapture(e.pointerId)}
mat.onpointermove=e=>{
 if(pull?.id!==e.pointerId)return
 const p=clamp(pull.p+Math.round((e.clientX-pull.x)*40/$('lane').getBoundingClientRect().width),0,40-(c.span??6))
 if(c.pad===p)return
 if(!skipMat){snap();prepare();skipMat=true}
 c.pad=p;update()
}
mat.onpointerup=mat.onlostpointercapture=mat.onpointercancel=e=>{if(pull?.id===e.pointerId)pull=null}
mat.onclick=e=>{if(!e.detail||!skipMat)change(()=>c.pad=(c.pad+1)%(41-(c.span??6)));skipMat=false}
mat.onkeydown=e=>{
 const k={ArrowRight:1,ArrowLeft:-1,Home:-c.pad,End:40-(c.span??6)-c.pad}[e.key]
 if(k){e.preventDefault();change(()=>c.pad=clamp(c.pad+k,0,40-(c.span??6)))}
}
function remember(){
 if(t<Iz.duration(c))return
 rows.unshift({c:{...c},prior:'',target:fluid()?null:target})
 selected=rows.slice(0,2).map((x,i)=>i);persist();prev={...c};update()
 $('msg').textContent=persistent?'İz kaydedildi. Bir koşulu değiştir ve tekrar dene.':'İz bu oturumda saklanıyor.'
}
$('save').onclick=remember
function list(){
 const div=$('rows');div.replaceChildren()
 rows.forEach((r,i)=>{
  const row=el('div','','entry'),pick=el('button',String(rows.length-i)),bring=el('button','Kur')
  pressed(pick,selected.includes(i))
  pick.setAttribute('aria-label','İz '+(rows.length-i)+' seç')
  pick.onclick=()=>{selected=selected.includes(i)?selected.filter(j=>j!==i):[...selected.slice(-1),i];list();div.children[i].firstChild.focus({preventScroll:true})}
  bring.onclick=()=>{change(()=>{c={...r.c};target=flagPosition(r.target||target);prev={...c}});$('dialog').close()}
  const end=finish(r.c)
  row.append(pick,el('span',Iz.describe(r.c)+'\n'+(r.c.m<3?'Durma yolu':'5 saniyede')+' · '+fmt(end.x)+' m · '+fmt(end.t)+' s'+(r.target?' · Hedef '+fmt(r.target)+' m':'')),bring);div.append(row)
 })
 $('analysis').textContent=selected.length===2?Iz.contrast(...selected.map(i=>rows[i].c)):'İki ölçümün numarasına dokunarak karşılaştır.'
 $('notes').replaceChildren()
 for(const n of notes)$('notes').append(el('p',n))
 for(const l of legacy)$('notes').append(el('p',['Önceki araç deneyinden',l.params,l.observation,l.note].filter(Boolean).join('\n')))
 $('memory').textContent=persistent?'Kaydettiğin izler burada saklanır. Kendi örneğini sınıf defterine yaz.':'Kayıtlar bu oturumda tutulur.'
}
for(const name of ['Fren yapıp durmak','Kutuyu zeminde itmek','Ayakkabıyla yürümek','Kayakta yavaşlamak']){
 const b=el('button',name);$('cards').append(b)
 b.onclick=()=>{const next=b.parentNode.id==='cards'?'easy':b.parentNode.id==='easy'?'hard':'cards';$(next).append(b)}
}
$('cards').before(el('p','Bir örneğe dokun. Yeniden dokunarak grubunu değiştir.'))
function panel(help){stop();paint();$('tips').hidden=!help;$('book').hidden=help;$('header').textContent=help?'Kurtarma ekibi':'Deney defterim';if(!help)list();$('dialog').showModal();$('dialog').scrollTop=0}
$('guide').onclick=()=>panel(true);$('journal').onclick=()=>panel(false)
$('resume').onclick=$('close').onclick=()=>$('dialog').close()
update()

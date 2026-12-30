const $=x=>document.getElementById(x),all=x=>[...document.querySelectorAll(x)]
const D=document.querySelector('dialog'),days=all('.frames button'),panels=all('article'),cv=$('space')
const number=(x,n=2)=>String(+x.toFixed(n)).replace('.',',')
const times=x=>{const mins=Math.round(x*60);return Math.floor(mins/60)+' sa '+String(mins%60).padStart(2,'0')+' dk'}
const angle=x=>x<=0?'Ufukta veya altında':x<.5?'< 1°':x>=89.5&&x<90?'< 90°':number(x,0)+'°'
const shadow=x=>x===null?'Ölçülemez':x===0?'0 cm · Dik':x<.005?'< 1 cm':Math.round(x*100)+' cm'
const key='twin.year.v1'
let pole=1,d=0,lat=41,tilt=Season.tilt,side=false,scale=0,target=0,scaleFrame,playFrame,playing=false
let show=false,slow=false
let geometry=null,pointer=null,toast,saved=[],note='',hint=true
try{let data=JSON.parse(localStorage.getItem(key));if(data&&Array.isArray(data.saved)){saved=data.saved;note=data.note||''}}catch{}
const flash=msg=>{clearTimeout(toast);$('alert').textContent=msg;toast=setTimeout(()=>$('alert').textContent='',2900)}
function render(){
 const z=Season.view(d,lat,tilt)
 geometry=SkyYear.draw(cv,z,tilt,lat,side,scale)
 $('date').textContent=Season.dayName(d)
 $('calendar').value=d;$('calendar').setAttribute('aria-valuetext',$('date').textContent)
 $('label').textContent=side?'Yandan görünüm':scale===1?'1 AB ≈ 149,6 milyon km':'Şematik görünüm'
 $('dragHint').hidden=!hint||side||scale>0
 $('scale').hidden=side
 $('scale').setAttribute('aria-pressed',!!target)
 $('scale').textContent=target?'Şemaya dön':'Gerçek ölçek'
 $('axis').setAttribute('aria-pressed',side)
 $('orbit').setAttribute('aria-pressed',!side)
 cv.setAttribute('aria-label',side?'Yandan bakış. Dik ışın enlemi '+number(z.delta)+' derece.':'Kuzeyden bakış. Dünya’yı sürükle veya aşağıdaki takvimi kullan.')
 days.forEach((b,i)=>b.setAttribute('aria-pressed',d===Season.dates[i]))
 z.halves.forEach((s,i)=>{
  const p=panels[i]
  p.querySelector('h3').textContent=lat===0?'Ekvator':number(lat)+'° '+(i?'Güney':'Kuzey')
  p.querySelector('strong').textContent=p.classList.contains('closed')?'Tahminin ne?':!show?'':!tilt?'Model · 0° eğim':s.season
  p.querySelector('.data').innerHTML=p.classList.contains('closed')?'':['Gündüz','Güneş ışınlarının geliş açısı (öğle)','Gölge'].map((name,j)=>'<div><span>'+name+'</span><b>'+[times(s.hours),angle(s.angle),shadow(s.shadow===null?null:s.shadow*pole)][j]+'</b></div>').join('')
  SkyYear.station(p.querySelector('canvas'),s,pole)
  let shutter=p.querySelector('.shutter')
  if(!shutter){
   shutter=document.createElement('button');shutter.className='shutter'
   shutter.onclick=()=>{p.classList.toggle('closed');render()};p.append(shutter)
  }
  shutter.textContent=p.classList.contains('closed')?'Görüntüyü aç':'Gizle'
  shutter.setAttribute('aria-label',(i?'İkinci':'Birinci')+' istasyon · '+shutter.textContent)
 })
}
function stop(){
 playing=false;cancelAnimationFrame(playFrame)
 $('go').innerHTML='<svg><use href="#play"/></svg>Yılı oynat'
}
function moveTo(t){stop();hint=false;d=Season.norm(Math.round(t));render()}
window.readPair11=()=>Season.dayName(d)+' · '+number(lat)+'° enlem · '+number(tilt)+'° eğim · '+number(pole)+' m çubuk · '+Season.view(d,lat,tilt).halves.slice(0,lat?2:1).map((v,i)=>(lat?(i?'Güney':'Kuzey'):'Ekvator')+' '+(panels[i].classList.contains('closed')?'gizli':times(v.hours)+' gündüz, öğle açısı '+angle(v.angle)+', gölge '+direction(v))).join(' / ')
window.pauseExtra=()=>{if(playing)stop()}
function matchingSeason11(a){
 return a.d===d&&a.lat===lat&&a.tilt===tilt&&(a.pole??1)===pole
}
function viewAxis(v){
 stop();cancelAnimationFrame(scaleFrame);target=scale=0;side=v;render()
}
$('axis').onclick=()=>viewAxis(true)
$('orbit').onclick=()=>viewAxis(false)
$('go').onclick=()=>{
 if(playing){stop();return}
 playing=true;hint=false;let next=performance.now()+100,n=0
 $('go').innerHTML='<svg><use href="#pause"/></svg>Duraklat'
 function play(now){
  if(!playing)return
  if(now>=next){
   n++;d=Season.norm(d+1);render()
   next=now+(Season.dates.includes(d)?2000:slow?110:52)
  }
  if(n===365)stop();else playFrame=requestAnimationFrame(play)
 }
 playFrame=requestAnimationFrame(play)
}
$('calendar').oninput=e=>moveTo(+e.target.value)
days.forEach((b,i)=>b.onclick=()=>moveTo(Season.dates[i]))
$('scale').onclick=()=>{
 stop();hint=false;cancelAnimationFrame(scaleFrame)
 target=1-target
 const s=scale,t=performance.now(),duration=950*Math.abs(target-s)
 function zoom(now){
  const u=matchMedia('(prefers-reduced-motion: reduce)').matches||!duration?1:Math.min(1,(now-t)/duration)
  scale=s+(target-s)*u*u*(3-2*u);if(u===1)scale=target
  render();if(u<1)scaleFrame=requestAnimationFrame(zoom)
 }
 scaleFrame=requestAnimationFrame(zoom)
}
function choose(e){
 if(!geometry)return
 const b=cv.getBoundingClientRect(),{x,y,r}=geometry,dx=e.clientX-b.left-x,dy=e.clientY-b.top-y
 if(Math.hypot(dx,dy)<r*.47)return
 let t=Season.fromAngle(Math.atan2(-dx,-dy))
 const near=Season.dates.find(a=>Math.abs(t-a)<3)
 if(near!==undefined)t=near
 moveTo(t)
}
cv.onpointerdown=e=>{if(side||pointer!==null||e.button!==0)return;pointer=e.pointerId;cv.setPointerCapture(pointer);choose(e)}
cv.onpointermove=e=>{if(e.pointerId===pointer)choose(e)}
cv.onlostpointercapture=()=>pointer=null
$('pole').onchange=e=>{stop();pole=+e.target.value;render()}
$('lat').onchange=e=>{stop();lat=+e.target.value;render()}
$('tilt').onchange=e=>{stop();tilt=+e.target.value;render();if(tilt!==Season.tilt)flash(tilt===0?'Eğiklik yok. Haziran ile aralığı karşılaştır.':'35° eğiklik varsayımsal. Dünya’nın eğikliği yaklaşık 23,44°.')}
function setOptions(){
 $('names').textContent=show?'Mevsimleri gizle':'Mevsimleri göster'
 $('names').setAttribute('aria-pressed',show)
 $('rate').textContent=slow?'Yavaş':'Normal'
 $('rate').setAttribute('aria-label',$('rate').textContent+' oynatma hızı');$('rate').setAttribute('aria-pressed',slow)
}
$('names').onclick=()=>{show=!show;setOptions();render()}
$('rate').onclick=()=>{slow=!slow;setOptions()}
$('reset').onclick=()=>{show=slow=false;setOptions();panels.forEach(p=>p.classList.remove('closed'));hint=true;$('pole').value=pole=1;d=0;$('lat').value=lat=41;$('tilt').value=tilt=Season.tilt;viewAxis(false);flash('')}
function modal(name,html){stop();$('heading').textContent=name;$('body').innerHTML=html;D.showModal();D.scrollTop=0}
$('close').onclick=()=>D.close()
D.onclick=e=>{const b=D.getBoundingClientRect();if(e.target===D&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))D.close()}
$('help').onclick=()=>modal('Mevsim Çemberi',$('instructions').innerHTML)
function persist(){
 $('count').textContent=saved.length
 try{localStorage.setItem(key,JSON.stringify({saved,note}))}catch{flash('Defter bu oturumda açık kalacak.')}
}
$('save').onclick=()=>{
 stop()
 if(saved.some(matchingSeason11)){
  flash('Bu ölçüm defterinde. Enlemi koru, takvimden başka bir gün seç.')
  return
 }
 saved.unshift({d,lat,tilt,side,pole});saved=saved.slice(0,20)
 flash(Season.dayName(d)+(lat?' · İki istasyon kaydedildi.':' · Ekvator kaydedildi.'));persist()
}
function direction(s,length=pole){
 if(s.shadow===null)return 'Güneş yok'
 if(s.shadow===0)return '0 cm'
 const cm=100*s.shadow*length
 return (cm<.5?'< 1':Math.round(cm))+' cm '+(s.side<0?'K':'G')
}
function weekTable(){
 const series=Season.week(d,lat,tilt)
 const cols=lat?['Kuzey','Güney']:['Ekvator']
 $('body').innerHTML='<button id="backBook">‹ Defterim</button><p>'+number(pole)+' m çubuğun öğle gölgesi · '+number(lat)+'° enlem · '+number(tilt)+'° eğiklik</p><div class="weekHeader"><b>Gün</b>'+cols.map(x=>'<b>'+x+'</b>').join('')+'</div>'+series.map(r=>'<button class="weekDay"><b>'+Season.dayName(r.date)+'</b>'+cols.map((x,i)=>'<span>'+direction(r.halves[i])+'</span>').join('')+'</button>').join('')+'<p>K kuzeyi, G güneyi gösterir. Gölge boyları bu hafta nasıl değişti? Aynı kalan var mı? Bir güne dokunarak modelde incele ve ölçüm al.</p>'
 $('heading').textContent='7 gün · Model'
 D.scrollTop=0
 $('backBook').onclick=()=>{D.close();$('bookBtn').click()}
 all('.weekDay').forEach((b,i)=>b.onclick=()=>{D.close();moveTo(series[i].date)})
}
$('bookBtn').onclick=()=>{
 const rows=saved.map(a=>{
  const z=Season.view(a.d,a.lat,a.tilt)
  return '<button class="measure"><b>'+Season.dayName(a.d)+' · '+number(a.lat)+'° enlem · '+number(a.tilt)+'° eğiklik · '+number(a.pole??1)+' m çubuk</b>'+z.halves.slice(0,a.lat?2:1).map((s,i)=>'<span>'+(a.lat===0?'Ekvator':i?'Güney':'Kuzey')+' · '+times(s.hours)+' · '+angle(s.angle)+' · '+direction(s,a.pole??1)+'</span>').join('')+'</button>'
 }).join('')
 modal('Defterim','<button id="week">7 gün izle · '+Season.dayName(d)+'</button><p>'+(rows?'Gündüz süresi, öğle açısı ve gölge boyu. Bir kayda dokunarak o güne dön. Son 20 ölçüm saklanır.':'Haziran ve aralıkta “Ölçümü al” düğmesiyle iki gözlem kaydet.')+'</p><b>İstasyonların aldığı ışık aynı mı, farklı mı? Ölçümlerini karşılaştır. Eksen eğikliği sıfır olsaydı ne değişirdi?</b>'+rows)
 $('week').onclick=weekTable
 if(saved.length){
  const a=saved[0],next=a.d===92?275:92
  const go=document.createElement('button')
  go.textContent='Son ölçümle aynı koşullarda '+Season.dayName(next)+' tarihine git'
  go.onclick=()=>{D.close();pole=a.pole??1;$('pole').value=pole===.5?'.5':pole;$('tilt').value=tilt=a.tilt;$('lat').value=lat=a.lat;hint=false;d=next;viewAxis(a.side)}
  $('week').after(go)
 }
 const first=saved[0],other=first&&saved.find(a=>a.lat===first.lat&&a.tilt===first.tilt&&(a.pole??1)===(first.pole??1)&&a.d!==first.d)
 if(other){
  const a=Season.view(other.d,other.lat,other.tilt),b=Season.view(first.d,first.lat,first.tilt)
  const line=document.createElement('p')
  line.textContent='Aynı istasyonlar · '+Season.dayName(other.d)+' → '+Season.dayName(first.d)+' · '+b.halves.slice(0,first.lat?2:1).map((h,i)=>{
   const diff=Math.round(60*h.hours)-Math.round(60*a.halves[i].hours)
   return (first.lat?(i?'Güney':'Kuzey'):'Ekvator')+' gündüzü '+(diff?Math.abs(diff)+' dk '+(diff>0?'uzadı':'kısaldı'):'aynı sürede')
  }).join(' · ')
  $('week').after(line)
 }

 all('.measure').forEach((b,i)=>b.onclick=()=>{const a=saved[i];d=a.d;pole=a.pole??1;$('pole').value=pole===.5?'.5':pole;$('tilt').value=tilt=a.tilt;$('lat').value=lat=a.lat;hint=false;D.close();viewAxis(a.side)})
}
$('count').textContent=saved.length
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
SkyYear.load(render);new ResizeObserver(render).observe(document.querySelector('main'));document.fonts.ready.then(render);render()


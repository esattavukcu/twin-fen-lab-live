const $=x=>document.getElementById(x),all=x=>[...document.querySelectorAll(x)]
const D=document.querySelector('dialog'),days=all('.frames button'),panels=all('article'),cv=$('space')
const number=(x,n=2)=>String(+x.toFixed(n)).replace('.',',')
const times=x=>{const mins=Math.round(x*60);return Math.floor(mins/60)+' sa '+String(mins%60).padStart(2,'0')+' dk'}
const angle=x=>x<=0?'Ufuk altında':number(x,2)+'°'
const shadow=x=>x===null?'Ölçülemez':x===0?'0 m · Dik':x>99?'> 99 m':x>0&&x<.005?'< 0,5 cm':number(x)+' m'
const key='twin.year.v1'
let pole=1,d=92,lat=41,tilt=Season.tilt,side=false,scale=0,target=0,scaleFrame,playFrame,playing=false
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
  p.querySelector('strong').textContent=p.classList.contains('closed')?'Tahminin ne?':!tilt?'Model · 0° eğim':s.season
  p.querySelector('.data').innerHTML=p.classList.contains('closed')?'':['Gündüz','Öğle açısı','Gölge'].map((name,j)=>'<div><span>'+name+'</span><b>'+[times(s.hours),angle(s.angle),shadow(s.shadow===null?null:s.shadow*pole)][j]+'</b></div>').join('')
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
function viewAxis(v){
 stop();cancelAnimationFrame(scaleFrame);target=scale=0;side=v;render()
}
$('axis').onclick=()=>viewAxis(true)
$('orbit').onclick=()=>viewAxis(false)
$('go').onclick=()=>{
 if(playing){stop();return}
 playing=true;hint=false;const start=performance.now(),day=d
 $('go').innerHTML='<svg><use href="#pause"/></svg>Duraklat'
 function play(now){
  const n=Math.min(365,Math.floor((now-start)/52))
  if(!playing)return
  if(Season.norm(day+n)!==d){d=Season.norm(day+n);render()}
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
$('reset').onclick=()=>{hint=true;$('pole').value=pole=1;d=92;$('lat').value=lat=41;$('tilt').value=tilt=Season.tilt;viewAxis(false);flash('')}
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
 saved=saved.filter(a=>a.d!==d||a.lat!==lat||a.tilt!==tilt||(a.pole??1)!==pole)
 saved.unshift({d,lat,tilt,side,pole});saved=saved.slice(0,20)
 flash(Season.dayName(d)+(lat?' · İki istasyon kaydedildi.':' · Ekvator kaydedildi.'));persist()
}
function direction(s,length=pole){
 if(s.shadow===null)return 'Güneş yok'
 if(s.shadow===0)return '0 cm'
 const cm=100*s.shadow*length
 return (cm>9900?'> 9 900':cm<.05?'< 0,05':number(cm,1))+' cm '+(s.side<0?'K':'G')
}
function weekTable(){
 const series=Season.week(d,lat,tilt)
 const cols=lat?['Kuzey','Güney']:['Ekvator']
 $('body').innerHTML='<button id="backBook">‹ Defterim</button><p>'+number(pole)+' m çubuğun öğle gölgesi · '+number(lat)+'° enlem · '+number(tilt)+'° eğiklik</p><div class="weekHeader"><b>Gün</b>'+cols.map(x=>'<b>'+x+'</b>').join('')+'</div>'+series.map(r=>'<button class="weekDay"><b>'+Season.dayName(r.date)+'</b>'+cols.map((x,i)=>'<span>'+direction(r.halves[i])+'</span>').join('')+'</button>').join('')+'<p>K kuzeyi, G güneyi gösterir. Hangi çubuğun gölgesi kısalıyor? Bir güne dokunarak modelde incele ve ölçüm al.</p>'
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
 modal('Defterim','<button id="week">7 gün izle · '+Season.dayName(d)+'</button><p>'+(rows?'Gündüz süresi, öğle açısı ve gölge boyu. Bir kayda dokunarak o güne dön. Son 20 tarih saklanır.':'Haziran ve aralıkta “Ölçümü al” düğmesiyle iki gözlem kaydet.')+'</p><b>Aynı tarihte iki yarım küre nasıl farklı ışık alıyor? Eksen eğikliği sıfır olsaydı ne değişirdi?</b><textarea rows="2" aria-label="Çıkarımım" placeholder="Ölçümlerime göre…"></textarea>'+rows)
 $('week').onclick=weekTable
 const field=document.querySelector('textarea');field.value=note;field.oninput=()=>{note=field.value;persist()}
 all('.measure').forEach((b,i)=>b.onclick=()=>{const a=saved[i];d=a.d;pole=a.pole??1;$('pole').value=pole===.5?'.5':pole;$('tilt').value=tilt=a.tilt;$('lat').value=lat=a.lat;hint=false;D.close();viewAxis(a.side)})
}
$('count').textContent=saved.length
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
SkyYear.load(render);new ResizeObserver(render).observe(document.querySelector('main'));document.fonts.ready.then(render);render()


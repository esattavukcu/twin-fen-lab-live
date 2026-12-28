'use strict'
const $=id=>document.getElementById(id),el=(tag,txt,cls='')=>{const c=document.createElement(tag);c.className=cls;c.textContent=txt;return c}
const pressed=(e,b)=>e.setAttribute('aria-pressed',String(b)),fmt=(x,n=1)=>Number(x.toFixed(n)).toLocaleString('tr-TR',{maximumFractionDigits:n})
const base=()=>({m:0,g:100,w:300,t:0,h:0,sign:1}),key='twin-faz-1'
let d=base(),path=[{...d}],archives=[],rows=[],comments=[],selection=[],running=false,halt=true,speed=20,last=null,raf=0,review=false,durable=true,old=[]
try{
 const v=JSON.parse(localStorage.getItem(key)||'{}')
 if(Array.isArray(v.rows))rows=v.rows
 if(Array.isArray(v.comments))comments=v.comments
 const l=JSON.parse(localStorage.getItem('twin-lab-3-hal')||'[]')
 if(Array.isArray(l))old=l
}catch{durable=false}
function persist(){try{localStorage.setItem(key,JSON.stringify({rows,comments}))}catch{durable=false}}
function stop(){cancelAnimationFrame(raf);running=false;last=null}
function remember(){archives.push({plan:$('plan').value,d:{...d},path:path.slice(),review,docked,connected});if(archives.length>60)archives.shift()}
function writePoint(){
 if(path[path.length-1].t===d.t)path.pop()
 path.push({...d})
}
function branch(){
 if(review){path=path.filter(x=>x.t<d.t);writePoint();review=false}
}
function note(txt){$('msg').textContent=txt}
function choose(m,g){
 pinA=null;stop();remember();d={...base(),m,g,w:d.w};path=[{...d}];review=false
 paint();note('Yeni numune hazır. Isıt ve iki hâl bir aradayken termometreyi oku.')
}
function edit(k,v){
 if(d[k]===v)return
 if(k==='sign'&&v===-1&&!d.h){note('Önce biraz ısıt. Bu örnek modelin en düşük sıcaklığında.');return}
 pinA=null;const was=running;stop();remember();branch()
 if(k==='sign')d.checkpoint=Faz.reversal(d.m,d.h,v)
 d[k]=v;writePoint();paint();note(Faz.observation(d).pending?'Yeni ayarla ölçmek için Sürdür’e dokun. Önce hâllerin payındaki değişimi izle.':'Ayar hazır. Numunenin sıcaklığını ve hâllerin payını izle.')
 if(was)start(false)
}
let lastDisplay=-Infinity
function advance(now){
 if(!running)return
 if(last!==null){
  const part=Faz.read(d.m,d.h,d.sign),q=Faz.sample(d.m).q
  const elapsed=Math.abs(d.h-q[part.i+(d.sign<0?1:0)])*d.g/d.w
  const pace=speed===20&&[1,3].includes(part.i)&&elapsed<6?4:speed
  $('speed').textContent=pace===speed?'Hız '+speed+'×':'Geçiş 4×'
  const step=Faz.advance(d,Math.min(.1,(now-last)/1000)*pace,halt)
  if(step.t>d.t&&step.h!==d.h){d.applied=d.sign;d.power=d.w}
  for(const p of step.points)path.push({...d,...p})
  d.t=step.t;d.h=step.h
  if(step.end||step.hold){
   stop();writePoint()
   note(step.hold?Faz.observation(d).phase+' sürüyor. Ölçümü al. Sonra devam et veya yönü tersine çevir.':'Modelin sınırına ulaştın. Yön değiştirip aynı numuneyi inceleyebilirsin.')
  }
  const display=!running||now-lastDisplay>=220||now<lastDisplay||step.points.length>0
  if(display)lastDisplay=now
  paint(true)
 }
 if(running){last=now;raf=requestAnimationFrame(advance)}
}
function start(push=true){
 if(!installed()){note("Beheri tablaya, termometreyi de behere yerleştir.");return}
 if(Faz.advance(d,0,false).end){note(d.sign===1?'Üst sınırdasın. Soğut’u seç.':'Alt sınırdasın. Isıt’ı seç.');return}
 if(push)remember()
 branch();writePoint();running=true;last=null;paint();note('Isı aktarılırken sıcaklık hep değişir mi?')
 raf=requestAnimationFrame(advance)
}
function pause(){stop();if(!review)writePoint();paint()}
function full(){return review||path[path.length-1].t===d.t?path:[...path,d]}
function scrub(){
 const trace=full(),t=trace[trace.length-1].t*Number($('seek').value)/10000
 stop();if(!review){remember();writePoint()}
 let x=0
 while(x+1<path.length&&path[x+1].t<=t)x++
 const a=path[x],b=path[x+1]
 d={...a,t,h:b?a.h+(b.h-a.h)*(t-a.t)/(b.t-a.t):a.h}
 if(b&&t>a.t&&d.h!==a.h){d.applied=a.sign;d.power=a.w}
 review=t<path[path.length-1].t
 paint();note(review?'Geçmişi inceliyorsun. Buradan devam edersen sonraki bölüm yeniden çizilir.':'Son ölçüm anındasın.')
}
let retained=null
$('holdCurve').onclick=()=>{
 if(!installed()||!d.t)return
 pause()
 const points=full().filter(v=>v.t<d.t).concat({...d})
 retained={points,m:d.m,g:d.g}
 paint();note('İz sabit. Kütleyi veya gücü değiştirip yeni eğriyi çiz.')
}
$('dropCurve').onclick=()=>{retained=null;paint()}
function plot(){
 const canvas=$('graph'),r=canvas.getBoundingClientRect(),g=canvas.getContext('2d')
 if(!r.width||!r.height)return
 const ratio=Math.min(window.devicePixelRatio||1,2),W=r.width,H=r.height
 if(canvas.width!==Math.round(W*ratio)||canvas.height!==Math.round(H*ratio)){canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio)}
 g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,W,H)
 const trace=full(),old=retained?.points,end=Math.max(trace[trace.length-1].t,old?.at(-1).t||0)||1,hi=120,lo=d.m||retained?.m?-140:-20
 $('seek').style.width=Math.max(48,15+(W-78)*trace.at(-1).t/end)+'px'
 const X=t=>56+(W-78)*t/end,Y=T=>17+(H-48)*(hi-T)/(hi-lo)
 g.font='16px Thermo, sans-serif';g.textBaseline='middle'
 function line(x,y,u,v,c,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 g.fillStyle='#c2d5e9';g.textAlign='right'
 const gap=lo===-140?(H<245?80:40):(H<245?40:20)
 for(let T=hi;T>=lo;T-=gap){
  line(56,Y(T),W-22,Y(T),'#36526c');g.fillText(fmt(T),48,Y(T))
 }
 g.textAlign='center'
 const span=end/(W<450?3:5),baseTick=10**Math.floor(Math.log10(span)),tick=baseTick*[1,2,2.5,5,10].find(x=>x*baseTick>=span*.94)
 for(let j=0;j*tick<=end;j++){
  const z=j*tick
  line(X(z),17,X(z),H-31,'#29445d')
  g.fillText(fmt(z,end<5?2:1),X(z),H-13,54)
 }
 if(old){
  g.setLineDash([7,5])
  for(let i=1;i<old.length;i++){
   const p=old[i-1],q=old[i]
   line(X(p.t),Y(Faz.read(p.m,p.h,p.sign).temp),X(q.t),Y(Faz.read(q.m,q.h,q.sign).temp),'#ffa2e1',6)
  }
  g.setLineDash([])
 }
 let prev=trace[0]
 for(const v of trace){
  line(X(prev.t),Y(Faz.read(v.m,prev.h,prev.sign).temp),X(v.t),Y(Faz.read(v.m,v.h,v.sign).temp),prev.sign>0?'#ffbb64':'#75d8ff',3.5)
  prev=v
 }
 const current=Faz.read(d.m,d.h,d.sign)
 line(X(d.t),Y(current.temp),X(d.t),H-31,'#7af8d897',2)
 g.fillStyle='#83fce1';g.beginPath();g.arc(X(d.t),Y(current.temp),6,0,2*Math.PI);g.fill()
}
function parts(f){
 const a=Math.round(1000*f.ice),b=Math.round(1000*f.gas),c=1000-a-b
 return [[a,f.ice,'Katı'],[c,f.water,'Sıvı'],[b,f.gas,'Gaz']].filter(([,v])=>v>1e-9).map(([n,v,title])=>title+(n===0?' < %0,1':n===1000&&v<1-1e-9?' > %99,9':' %'+fmt(n/10))).join(' · ')
}
function paint(display=true){
 $('holdCurve').disabled=!installed()||!d.t
 $('dropCurve').hidden=!retained
 $('holdCurve').textContent=retained?'İzi değiştir':'Eğriyi tut'
 $('oldCurve').textContent=retained?'Kesikli · '+Faz.sample(retained.m).name+' · '+retained.g+' g · '+[...new Set(retained.points.filter((p,i,a)=>a[i+1]?.t>p.t).map(p=>p.w))].join(' / ')+' W · '+fmt(retained.points.at(-1).t)+' s':''
 const f=Faz.observation(d),scale=30+d.g*.25
 $('capture').disabled=f.pending||!installed()
 $('mass').value=d.g;$('rate').value=d.w
 pressed($('water'),!d.m);pressed($('eth'),!!d.m);pressed($('heat'),d.sign===1);pressed($('cool'),d.sign===-1);pressed($('auto'),halt)
 $('material').textContent=Faz.sample(d.m).name+' · '+d.g+' g · 1 atm'
 $('device').classList.toggle('cool',d.sign===-1)
 $('direction').textContent=running?(d.sign===1?'Isıtma':'Soğutma'):review?'Geçmiş':'Beklemede'
 $('watts').textContent=d.w+' W'
 $('liquid').style.height=f.water*scale+'%'
 const block=$('solid'),height=scale*Math.cbrt(f.ice)
 block.style.height=height+'%';block.style.width=(100*Math.cbrt(f.ice))+'%';block.style.left=(50-50*Math.cbrt(f.ice))+'%'
 block.style.bottom=Math.max(0,f.water*scale-(d.m?1:.91)*height)+'%'
 block.classList.toggle('eth',!!d.m)
 $('desk').classList.toggle('heating',running&&d.sign===1)
 $('desk').classList.toggle('cooling',running&&d.sign===-1)
 $('foam').hidden=f.phase!=='Kaynama';$('foam').classList.toggle('play',running)
 $('foam').style.height=f.water*scale+'%'
 if(display){
 $('reading').textContent=connected?fmt(f.temp)+' °C':'—'
 $('mix').textContent='Kütle · '+parts(f)
 $('virtual').hidden=!d.m
 $('expander').style.setProperty('--gas',f.gas)
 if(!running)$('speed').textContent='Hız '+speed+'×'
 $('clock').textContent=(running?'▶ ':'Ⅱ ')+fmt(d.t)+' s';$('phase').textContent=f.phase+(review?' · kayıttan':'')
 }
 $('go').textContent=running?'Duraklat':!installed()?'Düzeneği kur':d.t?'Sürdür':'Başlat'
 $('seek').value=review?d.t/path[path.length-1].t*10000:10000
 $('seek').disabled=!(path[path.length-1].t||d.t)
 $('seek').setAttribute('aria-valuetext',fmt(d.t)+' saniye')
 $('undo').disabled=!archives.length;$('count').textContent=rows.length+old.length
 plot()
}
for(let j=0;j<24;j++){const b=el('i','');b.style.left=(3+j*29%92)+'%';b.style.animationDelay=(-j*.19)+'s';b.style.animationDuration=(1+j%5*.19)+'s';$('foam').append(b)}
$('seek').oninput=scrub
$('go').onclick=()=>!installed()?(remember(),setKit(true,true)):running?pause():start()
$('water').onclick=()=>{if(d.m){choose(0,d.g);setKit(false,false)}}
$('eth').onclick=()=>{if(!d.m){choose(1,d.g);setKit(false,false)}}
$('mass').onchange=e=>{choose(d.m,Number(e.target.value));setKit(false,false)}
$('rate').onchange=e=>{edit('w',Number(e.target.value));note('Tabla gücü '+d.w+' W. Sıcaklık ne kadar hızlı değişecek?')}
$('heat').onclick=()=>edit('sign',1);$('cool').onclick=()=>edit('sign',-1)
$('auto').onclick=()=>{halt=!halt;paint();note( halt?'İki hâl bir aradayken ölçüm için duracağız.':'Duraklamadan ilerleyeceğiz.')}
$('speed').onclick=()=>{speed=speed===2?20:speed===20?100:speed===100?1:2;$('speed').textContent='Hız '+speed+'×'}
$('reset').onclick=()=>{retained=null;choose(d.m,d.g);setKit(false,false)}
$('undo').onclick=()=>{if(!archives.length)return;pinA=null;stop();const old=archives.pop();({d,path,review,docked,connected}=old);$('plan').value=old.plan;setKit(docked,connected);note('Önceki düzeneğe döndün.')}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)pause()})
window.addEventListener('resize',plot)
if(typeof ResizeObserver!=='undefined')new ResizeObserver(plot).observe($('plot'))
function describe(r){return (r.pending===undefined?'Önceki sürüm · ':'')+Faz.sample(r.m).name+' · '+r.g+' g · '+r.w+' W · '+fmt(r.t)+' s\n'+r.phase+' · '+fmt(r.temp)+' °C · '+parts(r)}
function persistNote(){persist();$('storage').textContent=durable?'Kayıtlar bu tarayıcıda saklanır.':'Kayıtlar bu oturumda saklanır.'}
$('capture').onclick=()=>{
 const f=Faz.observation(d);if(f.pending||!installed())return
 pause();rows.unshift({...d,...f,plan:$('plan').value.trim()})
 selection=rows.slice(0,2).map((r,i)=>i);persistNote();paint()
 note(durable?'Ölçüm kaydedildi. İkinci bir an seç veya deneye devam et.':'Ölçüm bu oturum için kaydedildi.')
}
const pairDrafts=new Map()
let lastPair=null
function list(){
 const keyPair=selection.map(i=>rows.length-i).join('/')
 const field=$('reason')
 if(lastPair!==null)pairDrafts.set(lastPair,field.value)
 field.value=pairDrafts.get(keyPair)||''
 lastPair=keyPair
 const matrix=$('matrix');matrix.replaceChildren()
 for(const k of ['Madde','Erime','Donma','Kaynama'])matrix.append(el('span',k))
 for(const m of [0,1]){
  matrix.append(el('span',Faz.sample(m).name))
  for(const k of ['Erime','Donma','Kaynama']){
   const item=rows.find(x=>x.m===m&&x.phase===k&&x.applied===x.sign&&x.power===x.w)
   matrix.append(el('span',item?fmt(item.temp):'—'))
  }
 }
 $('logs').replaceChildren()
 for(const [i,r] of rows.entries()){
  const row=el('div','','entry'),btn=el('button',String(rows.length-i)),open=el('button','Kur')
  pressed(btn,selection.includes(i));btn.setAttribute('aria-label','Ölçüm '+(rows.length-i)+' seç')
  btn.onclick=()=>{selection=selection.includes(i)?selection.filter(k=>k!==i):[...selection.slice(-1),i];list();$('logs').children[i].firstChild.focus({preventScroll:true})}
  open.onclick=()=>{
    pinA=null;remember();d={m:r.m,h:r.h,t:0,w:r.w,g:r.g,sign:r.sign,checkpoint:Faz.reversal(r.m,r.h,r.sign)};path=[{...d}];review=false
    $('plan').value=r.plan||'';$('panel').close();setKit(true,true);note('Süre sıfırlandı. Bu numuneyle yeni bir ölçüm için Başlat’a dokun.')
  }
  row.append(btn,el('span',describe(r)),open);$('logs').append(row)
 }
 $('feedback').textContent=selection.length===2?Faz.compare(...selection.map(i=>rows[i])):'İki ölçüm seç.'
 for(const i of selection)if(rows[i].plan)$('feedback').append(el('p',rows[i].plan))
 $('save').disabled=selection.length!==2
 $('comments').replaceChildren()
 for(const c of comments)$('comments').append(el('p',c))
 for(const r of old)$('comments').append(el('p',['Eski ölçüm',r.params,r.observation,r.note].filter(Boolean).join('\n')))
 $('storage').textContent=durable?'Kayıtlar bu tarayıcıda saklanır.':'Kayıtlar bu oturumda saklanır.'
}
$('save').onclick=()=>{
 const v=$('reason').value.trim()
 if(!v){$('reason').focus();return}
 comments.unshift(selection.map(i=>'#'+(rows.length-i)+' · '+describe(rows[i])).join('\n')+'\n'+v)
 $('reason').value='';persistNote();list();$('comments').scrollIntoView({block:'nearest'})
}
function panel(help){pause();$('heading').textContent=help?'Isı Eğrileri':'Deney defterim';$('guide').hidden=!help;$('book').hidden=help;if(!help)list();$('panel').showModal();$('panel').scrollTop=0}
$('close').onclick=$('back').onclick=()=>$('panel').close()
$('help').onclick=()=>panel(true);$('notebook').onclick=()=>panel(false)
setKit(false,false)

let pinA=null
$('clips').onclick=()=>{
 pause()
 const pin=$('pin'),result=$('expected'),baseLine=$('baseline')
 pin.disabled=!installed();result.textContent='';baseLine.textContent='';pin.onclick=null
 pin.textContent='Bu anı tut'
 if(!installed()){
  $('frozen').textContent='Önce tahmin et. Kütle iki katına çıkarsa geçiş süresi nasıl değişir?'
  baseLine.textContent='İşaret almak için beheri yerleştir ve termometreyi bağla.'
  $('timing').showModal();return
 }
 const f=Faz.observation(d),{q,name,temp}=Faz.sample(d.m)
 const sample={t:d.t,h:d.h,label:name+' · '+d.g+' g · '+d.w+' W · '+fmt(d.t)+' s · '+fmt(f.temp)+' °C · '+parts(f)}
 $('frozen').textContent=sample.label
 const draw=()=>{
  result.textContent=''
  baseLine.textContent=pinA?'İlk işaret · '+pinA.label:'Geçiş başını işaretle. Sonra grafikten geçişin sonunu seç.'
  pin.disabled=!!pinA&&sample.t===pinA.t
  pin.textContent=!pinA?'Bu anı tut':sample.t>pinA.t?'İkinci anı tut':'İlk anı değiştir'
  pin.onclick=()=>{
   if(!installed()||pin.disabled)return
   if(!pinA||sample.t<=pinA.t){pinA=sample;draw();return}
   baseLine.textContent+=' · Ölçülen aralık '+fmt(sample.t-pinA.t)+' s'
   const range=[pinA.h,sample.h,...full().filter(x=>x.t>pinA.t&&x.t<sample.t).map(x=>x.h)]
   const lo=range.reduce((a,b)=>Math.min(a,b)),hi=range.reduce((a,b)=>Math.max(a,b))
   const crossed=[1,3].filter(j=>lo<q[j+1]&&hi>q[j])
   result.textContent=crossed.length?'Kuramsal tam geçiş · Sabit '+d.w+' W · '+crossed.map(j=>fmt(temp[j])+' °C’de '+[50,100].map(g=>g+' g için '+fmt((q[j+1]-q[j])*g/d.w)+' s').join(' · ')).join(' / '):'Aralıkta hâl değişimi yok. Grafikte yatay bölümü ara.'
   pin.textContent='Yeni ölçüm';pin.onclick=()=>{pinA=null;draw()}
  }
 }
 draw();$('timing').showModal()
}

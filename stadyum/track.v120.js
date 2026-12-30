'use strict'
// SI units. The two courses have independent origins; y increases down the screen.
// A has two 100 m straights and two semicircles of arc length 100 m each.
// B uses the same 100 m straight in both directions. No time penalty at the turns.
const Course=(()=>{
 const R=100/Math.PI, end=80, lane=R+6.1
 const origin=k=>({x:-50,y:k==='a'?R:lane})
 function sprint(t,c,b=5){
  if(!Number.isFinite(t)||t<0||t>20||!Number.isInteger(c)||c%5||c<25||c>100||![2.5,5].includes(b))throw new RangeError('Koşu düzeneği')
  const d=t*b, x=c-Math.abs(d%(2*c)-c)
  const legs=Array.from({length:4},(_,i)=>Math.min(c,Math.max(0,d-i*c)))
  return {d,dx:x,dy:0,x,disp:x,t,legs,angle:d%(2*c)<c?0:Math.PI,bearing:x?0:null,speed:t?b:null,velocity:t?x/t:null}
 }
 function point(k,d){
  if(k==='b'){
   const phase=d%200
   return {x:-50+Math.min(phase,200-phase),y:lane,angle:phase<100?0:Math.PI}
  }
  if(d<=100)return{x:d-50,y:R,angle:0}
  if(d<200){const f=(d-100)/R;return{x:50+R*Math.sin(f),y:R*Math.cos(f),angle:-f}}
  if(d<=300)return{x:250-d,y:-R,angle:-Math.PI}
  if(d===400)return{...origin('a'),angle:-2*Math.PI}
  const f=(d-300)/R;return{x:-50-R*Math.sin(f),y:-R*Math.cos(f),angle:-Math.PI-f}
 }
 function read(k,t,b=5){
  if(t<0||t>end||!Number.isFinite(t)||!['a','b'].includes(k)||![2.5,5].includes(b))throw new RangeError('Parkur')
  const v=k==='a'?5:b,d=t*v,p=point(k,d),start=origin(k)
  const dx=p.x-start.x,dy=p.y-start.y,disp=Math.hypot(dx,dy)
  return {...p,k,t,d,dx,dy,disp,start,speed:t?v:null,velocity:t?disp/t:null,bearing:disp?Math.atan2(dy,dx):null}
 }
 return {sprint,read,point,R,lane,end,origin}
})()
if(typeof module!=='undefined')module.exports=Course

;
'use strict'
const Stadium=(()=>{
 const base=document.getElementById('base'),live=document.getElementById('live')
 const R=Course.R, colors=['#ffe059','#5effe4']
 let width,height,z,dpr
 function pen(g,x,y,X,Y,color,size){
  g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=color;g.lineWidth=size;g.stroke()
 }
 function dot(g,x,y,r,c,ry=r){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry,0,0,2*Math.PI);g.fill()
 }
 function oval(g,r,paint,w){
  g.beginPath();g.moveTo(-50,r);g.lineTo(50,r);g.arc(50,0,r,Math.PI/2,-Math.PI/2,true);g.lineTo(-50,-r);g.arc(-50,0,r,-Math.PI/2,-Math.PI*1.5,true);g.closePath()
  if(w){g.strokeStyle=paint;g.lineWidth=w;g.stroke()}
  else{g.fillStyle=paint;g.fill()}
 }
 function scaleCanvas(el){
  el.width=Math.round(width*dpr);el.height=Math.round(height*dpr)
  const g=el.getContext('2d')
  g.setTransform(z*dpr,0,0,z*dpr,el.width/2,el.height/2)
  return g
 }
 function resize(){
  width=base.clientWidth;height=base.clientHeight
  z=Math.min(width/187,height/100);dpr=Math.min(2,window.devicePixelRatio||1)
  const g=scaleCanvas(base);scaleCanvas(live)
  const inner=R-2.44,outer=inner+9.76,mid=(outer+inner)/2
  // Slightly weathered surface. Generate once on resize, away from the animation loop.
  g.save()
  g.shadowColor='#15200bd0';g.shadowBlur=z*dpr*1.3;g.shadowOffsetY=z*dpr*.6
  oval(g,mid,'#c5b8a1',14.2);g.restore()
  oval(g,mid,'#f5e1c4',13.2)
  oval(g,mid,'#596756',12.7)
  const mat=g.createLinearGradient(-65,-42,54,44)
  ;['#a83a28','#cc4b32','#b23726','#d45236','#af3022'].forEach((v,i)=>mat.addColorStop(i/4,v))
  oval(g,mid,mat,11.95)
  const grain=document.createElement('canvas');grain.width=grain.height=128
  const ctx=grain.getContext('2d'),px=ctx.createImageData(128,128);let n=927
  for(let i=0;i<px.data.length;i+=4){
   n=(Math.imul(n,1664525)+1013904223)>>>0
   px.data[i]=px.data[i+1]=px.data[i+2]=(n&1)*255;px.data[i+3]=n>>>27
  }
  ctx.putImageData(px,0,0);g.save();g.scale(.15,.15)
  g.beginPath();g.moveTo(-50/.15,mid/.15);g.lineTo(50/.15,mid/.15);g.arc(50/.15,0,mid/.15,Math.PI/2,-Math.PI/2,true);g.lineTo(-50/.15,-mid/.15);g.arc(-50/.15,0,mid/.15,-Math.PI/2,-Math.PI*1.5,true);g.closePath()
  g.lineWidth=11.9/.15;g.strokeStyle=g.createPattern(grain,'repeat');g.stroke();g.restore()
  for(let j=0;j<=8;j++)oval(g,inner+1.22*j,'#fff9e5dc',j===0||j===8?.28:.14)
  for(const x of [-50,50]){
   pen(g,x,inner,x,outer,'#fffbea',.37)
   pen(g,x,-inner,x,-outer,'#fffbea',.3)
   for(let j=0;j<8;j++){
    const y=inner+1.22*j+.61
    pen(g,x-2-j*.95,-y-.46,x-2-j*.95,-y+.46,'#ffe49f',.22)
    pen(g,x+2+j*.95,y-.46,x+2+j*.95,y+.46,'#ffe49f',.22)
   }
  }
  for(let j=0;j<8;j++)for(let i=0;i<2;i++){
   g.fillStyle=(i+j)%2?'#fff':'#13223a';g.fillRect(-52.42+i*1.21,inner+1.22*j,1.23,1.25)
  }
  // The infield sits underneath both vector layers.
  g.strokeStyle='#f5ffdf72';g.lineWidth=.22;g.strokeRect(-46,-24,92,48)
  pen(g,0,-24,0,24,'#f5ffdf72',.22)
  g.beginPath();g.arc(0,0,8,0,Math.PI*2);g.stroke();dot(g,0,0,.39,'#ebffdeb0')
  for(const sign of [-1,1]){
   g.strokeRect(sign*46,-14,-sign*13,28);g.strokeRect(sign*46,-6,-sign*5,12)
   dot(g,sign*37,0,.3,'#f7ffe2aa')
  }
 }
 function trail(g,p,col){
  if(!p.d)return
  const d=p.d
  g.beginPath();g.moveTo(-50,p.start.y)
  if(p.k==='a'){
   g.lineTo(Math.min(50,d-50),R)
   if(d>100)g.arc(50,0,R,Math.PI/2,Math.PI/2-Math.min(100,d-100)/R,true)
   if(d>200)g.lineTo(Math.max(-50,250-d),-R)
   if(d>300)g.arc(-50,0,R,-Math.PI/2,-Math.PI/2-(d-300)/R,true)
  } else g.lineTo(-50+Math.min(d,100),p.start.y)
  g.lineCap='round'
  for(const [c,w] of [['#19201dac',2.05],[col,1.46]]){
   g.lineWidth=Math.max(w,(w>2?4:2.8)/z);g.strokeStyle=c;g.stroke()
  }
 }
 function vector(g,p){
  if(!p.disp)return
  g.save();g.translate(p.start.x,p.start.y);g.rotate(p.bearing)
  const len=p.disp,w=Math.max(1,4/z)
  pen(g,0,0,len,0,'#102132',w)
  g.setLineDash([2.4,1.45]);pen(g,0,0,len,0,'white',w*.51);g.setLineDash([])
  if(len>6){
   // Point at the runner. A second chevron stays visible behind the runner.
   for(const c of ['#112039','#fff'])for(const dy of [-1,1])pen(g,len-5,dy*1.7,len-2.65,0,c,c==='#fff'?.72:1.6)
  }
  g.restore()
 }
 // A top view of opposing arms and legs, with stride phase tied to travel.
 function athlete(g,p,i){
  const col=colors[i],phase=p.d*Math.PI/1.62+i*.58
  const swing=Math.sin(phase),light=i?'#d48958':'#e5a177',shadow=i?'#8c482b':'#9f5839'
  g.save();g.translate(p.x,p.y)
  const scale=Math.min(1.72,Math.max(1.43,7.3/z))
  g.scale(scale,scale);g.rotate(p.angle);g.lineCap='round'
  g.save();g.translate(-.65,.48);dot(g,0,0,1.76,'#210c0852',1.07);g.restore()
  for(const s of [-1,1]){
   const a=s*swing
   const hip=-.35,knee=hip+.33+a*.91,foot=knee-.61-.44*Math.max(0,-a)
   pen(g,hip,s*.32,knee,s*.4,'#102033',.64)
   pen(g,knee,s*.4,foot,s*.45,shadow,.44)
   pen(g,foot-.06,s*.45,foot+.58,s*.46,'#fff7ed',.45)
   pen(g,.11,.78*s,-.41-.8*a,s*1.17,shadow,.48)
   pen(g,-.41-.8*a,s*1.17,.45-1.06*a,s*1.27,light,.43)
   dot(g,.46-1.06*a,s*1.27,.26,light)
  }
  dot(g,-.52,0,.6,'#121e32',.79)
  dot(g,.05,0,.94,i?'#037e82':'#bf7300',1.12)
  dot(g,.17,-.06,.93,col,1.03)
  dot(g,.46,.03,.78,shadow,.58);dot(g,.5,0,.61,light,.56)
  dot(g,.33,0,.63,'#231719',.59);dot(g,.25,-.12,.43,'#48312c',.34)
  g.restore()
  const r=Math.min(4.2,Math.max(2.45,12/z))
  let x=p.x,y=p.y
  if(i)y+=Math.min(6.8,r+3.2)
  else if(p.y>27)y-=r+3.3
  else if(p.y< -27)y+=r+3.3
  else x+=p.x>0?-r-3:r+3
  dot(g,x,y,r+.43,'#0c2034');dot(g,x,y,r,col)
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#0c1a2d';g.font='bold '+(r*1.31)+'px Arial';g.fillText(i?'B':'A',x,y+.1)
 }
 function paint(rows,showPath,showVector){
  const g=live.getContext('2d')
  g.clearRect(-width/z,-height/z,2*width/z,2*height/z)
  if(showPath)rows.forEach((p,i)=>trail(g,p,colors[i]))
  if(showVector)rows.forEach(p=>vector(g,p))
  rows.forEach((p,i)=>{
   dot(g,p.start.x,p.start.y,1.24,'#0c2034');dot(g,p.start.x,p.start.y,.86,colors[i])
   athlete(g,p,i)
  })
 }
 return {paint,resize}
})()

;
'use strict'
const $=id=>document.getElementById(id),storeKey='twin.stadyum.1'
const number=(x,n=1)=>String(Number(x.toFixed(n))).replace('.',',')
const fmt=(v,unit,n=1)=>v===null?'—':(v!==0&&Number(v.toFixed(n))===0?'< '+number(10**(-n),n):number(v,n))+' '+unit
const data={observations:[],like:'',unlike:'',example:''}
try{const o=JSON.parse(sessionStorage.getItem(storeKey));if(Array.isArray(o?.observations))Object.assign(data,o)}catch{}
let t=0,b=5,path=true,tip=true,running=false,raf,epoch,flash
function persist(){
 $('count').textContent=data.observations.length
 try{sessionStorage.setItem(storeKey,JSON.stringify(data))}catch{}
}
function angle(p){
 if(!p.disp)return ''
 const name=(p.dx<0?'sola':p.dx>0?'sağa':'')+(p.dy<0?' yukarı':'')
 return ' <svg class="heading" role="img" aria-label="'+name.trim()+'" viewBox="0 0 24 24" style="transform:rotate('+p.bearing+'rad)"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
}
function values(p){
 const a=angle(p)
 return [fmt(p.d,'m',2),fmt(p.disp,'m',1)+a,fmt(p.speed,'m/s'),fmt(p.velocity,'m/s',2)+(p.t?a:'')]
}
const labels=['Alınan yol','Yer değiştirme','Ort. sürat','Ort. hız']
for(const k of ['a','b']){
 $('p'+k).innerHTML='<h2><b>'+k.toUpperCase()+'</b>'+(k==='a'?'Oval pist':'Git gel')+'</h2><div class="course">'+(k==='a'?'400 m <span>5 m/s</span>':'100 m <span id="pace"></span>')+'</div><dl>'+labels.map((l,i)=>'<div><dt>'+l+'</dt><dd id="'+k+i+'"></dd></div>').join('')+'</dl>'
}
const rows=()=>[Course.read('a',t,b),Course.read('b',t,b)]
let solo=true,cone=75,guess=null,last=null,prior=null
const lane=document.querySelector('.lane'),knob=lane.querySelector('.coneArea input'),pin=lane.querySelector('.forecast')
const legLines=Array.from({length:4},(_,i)=>{
 const el=document.createElement('div')
 el.className='leg'+(i%2?' back':'')
 el.style.top=(101+16*i)+'px'
 lane.querySelector('.trail').append(el)
 return el
})
for(let x=0;x<=100;x+=25){
 const mark=document.createElement('span')
 mark.style.left=x+'%'
 mark.textContent=x?x+' m':'Başlangıç'
 lane.querySelector('.labels').append(mark)
}
const until=()=>solo?20:80
const showX=(x)=>x?number(x)+' m sağa':'0 m'
window.readPair11=()=>{if(Arena.active())return Arena.snapshot11()
if(!solo)return fmt(t,'s')+' · '+rows().map(p=>p.k.toUpperCase()+' yol '+fmt(p.d,'m',2)+' · Yer değiştirme '+fmt(p.disp,'m',2)+' · Ort. sürat '+fmt(p.speed,'m/s')+' · Ort. hız büyüklüğü '+fmt(p.velocity,'m/s',2)).join(' / ')
const p=Course.sprint(t,cone,b),n=v=>v.toLocaleString('tr-TR',{maximumFractionDigits:2})
return n(t)+' s · Koni '+cone+' m · Yol '+n(p.d)+' m · Yer değiştirme '+showX(p.x)+(t?' · Ort. sürat '+n(p.speed)+' m/s · Ort. hız '+n(p.velocity)+' m/s'+(p.velocity?' sağa':''):'')}
window.pauseExtra=()=>{if(Arena.active())Arena.pause();else if(running)seek(t)}
function renderSolo(){
 const p=Course.sprint(t,cone,b),atEnd=t===20
 const idx=p.d?Math.ceil(p.d/cone)-1:0
 const one=selector=>lane.querySelector(selector)
 const move=(selector,v)=>one(selector).style.left=v+'%'
 move('.marker',(cone-25)*100/75);one('.marker b').textContent=cone+' m'
 move('.chalk',cone);move('.athlete',p.x)
 one('.athlete').style.top=(101+16*idx)+'px'
 for(const [i,w] of p.legs.entries()){
  const a=legLines[i]
  a.hidden=!w
  a.style.left=(i%2?cone-w:0)+'%'
  a.style.width=w+'%'
  a.classList.toggle('short',w<10)
 }
 one('.distance').style.width=p.x+'%'
 one('.distance').hidden=!p.x
 const ghost=one('.guess')
 ghost.style.display=guess===null?'none':'grid'
 ghost.style.left=(guess??50)+'%'
 const near=guess!==null&&Math.abs(guess-p.x)<=10
 ghost.style.top=(atEnd&&guess===p.x?101+16*idx:near?(idx<2?153:97):125)+'px'
 ghost.classList.toggle('exact',atEnd&&guess===p.x)
 values(p).forEach((v,i)=>{
  const el=$(['distance','shift','rate','velocity'][i])
  if(el.dataset.value!==v){el.innerHTML=v;el.dataset.value=v}
 })
}
function tune(){
 knob.value=cone;pin.value=guess??50
 knob.setAttribute('aria-valuetext',cone+' metre')
 pin.setAttribute('aria-valuetext',guess===null?'Henüz tahmin yok':guess+' metre')
 $('previous').textContent=prior?'Önceki 20 s · Koni '+prior.c+' m · Yol '+prior.d+' m · Yer değiştirme '+showX(prior.x):''
}
function adjust(c,g){
 if(c===cone&&g===guess)return
 if(running)stop()
 if(t||g===null)prior=last
 guess=g??(cone===c?guess:null);cone=c;seek(0)
}
knob.oninput=()=>adjust(knob.valueAsNumber,null)
pin.oninput=()=>adjust(cone,pin.valueAsNumber)
let grip=null
function place(e){
 const r=lane.getBoundingClientRect()
 const v=Math.max(0,Math.min(100,Math.round(20*(e.clientX-r.left)/r.width)*5))
 if(grip.cone)adjust(Math.max(25,v),null)
 else adjust(cone,v)
}
lane.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return
 const r=lane.getBoundingClientRect(),y=(e.clientY-r.top)/r.height
 if(y>.865||y<.39&&e.clientX<r.left+r.width*.25-22)return
 e.preventDefault()
 lane.setPointerCapture(e.pointerId)
 grip={cone:y<.39,id:e.pointerId}
 place(e)
},true)
lane.onpointermove=e=>{if(grip?.id===e.pointerId)place(e)}
lane.onlostpointercapture=()=>{grip=null}
function changeView(useSolo){
 if(useSolo===solo)return
 stop()
 views[+solo]={t,b}
 solo=useSolo
 t=views[+solo].t;b=views[+solo].b
 document.body.classList.toggle('solo',solo)
 $('solo').setAttribute('aria-pressed',solo)
 $('duo').setAttribute('aria-pressed',!solo)
 $('time').max=10*until()
 document.querySelector('.rate').textContent=(solo?5:8)+'× oynatım'
 marks()
 resize();state()
}
const views=[{t:0,b:5},{t:0,b:5}]
$('solo').onclick=()=>changeView(true)
$('duo').onclick=()=>changeView(false)
function marks(){
 $('marks').replaceChildren()
 for(let m=0;m<=until();m+=until()/4){
  const btn=document.createElement('button')
  btn.style.left=100*m/until()+'%';btn.textContent=m+' s'
  btn.setAttribute('aria-label',m+'. saniyeye git')
  btn.onclick=()=>seek(m);$('marks').appendChild(btn)
 }
}
marks()

function message(){
 if(!solo)return !t?'Başlangıç noktalarını bul. İki koşucunun yolları nerede ayrılır?':'İzi ve oku karşılaştır. İki koşucunun nerede olduğunu göster.'
 if(t===20){
  const p=Course.sprint(t,cone,b)
  const note=guess===null?'':'Tahmin '+guess+' m · '
  return note+'Yol '+number(p.d)+' m · Yer değiştirme '+showX(p.x)+(p.x===0?' · Koştuğu hâlde hangi ortalama sıfır?':' · Koniyi taşı. Yol değişecek mi?')
 }
 if(t)return 'Koşunun izini incele. Koniyi taşıyarak yeniden dene.'
 return guess===null?'Koşucu 20 saniye sonra nerede olur? Piste dokun.':'Tahminin '+guess+' m · B, koni ile başlangıç arasında koşacak.'
}
function state(){
 if(solo)tune()
 $('run').querySelector('span').textContent=running?'Duraklat':t===until()?'Tekrar koş':t?'Devam et':solo?'Koş':'Başlat'
 $('run').querySelector('use').setAttribute('href',running?'#pause':'#play')
 $('save').disabled=t===0&&!running
 $('speed').value=b
 $('pace').textContent=fmt(b,'m/s')
 $('path').setAttribute('aria-pressed',path);$('tip').setAttribute('aria-pressed',tip)
 clearTimeout(flash)
 $('message').textContent=running?'Ölçmek istediğin anda duraklat.':message()
}
function frame(){

 $('clock').textContent=fmt(t,'s')
 $('time').value=Math.round(10*t)
 $('time').setAttribute('aria-valuetext',number(t)+' saniye')
 if(solo){renderSolo();return}
 const p=rows();Stadium.paint(p,path,tip)
 for(const r of p)values(r).forEach((v,i)=>{
  const out=$(r.k+i);if(out.dataset.value!==v){out.innerHTML=v;out.dataset.value=v}
 })
}
function stop(){cancelAnimationFrame(raf);running=false}
function finish(){
 if(!solo||t!==20)return
 const p=Course.sprint(t,cone,b)
 if(!last||last.c!==cone||last.d!==p.d){prior=last;last={c:cone,d:p.d,x:p.x}}
}
function seek(v){stop();t=v;finish();state();frame()}
function tick(now){
 if(!running)return
 const q=Math.min(until(),Math.max(t,Math.floor((now-epoch)*(solo ? .05 : .08))/10))
 if(q!==t){t=q;frame()}
 if(t>=until()){stop();finish();state()}else raf=requestAnimationFrame(tick)
}
$('run').onclick=()=>{
 if(running){stop();state();return}
 if(t>=until())t=0
 running=true;state();frame();epoch=performance.now()-(solo?200:125)*t;raf=requestAnimationFrame(tick)
}
$('speed').onchange=e=>{b=Number(e.target.value);if(solo){prior=last;guess=null}seek(t)}
$('time').oninput=e=>seek(Number(e.target.value)/10)
$('path').onclick=()=>{path=!path;state();frame()}
$('tip').onclick=()=>{tip=!tip;state();frame()}
$('reset').onclick=()=>{b=5;path=tip=true;if(solo){cone=75;guess=null;last=prior=null}seek(0)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)seek(t)})

function save(){
 seek(t)
 if(!t)return
 const seen=data.observations.some(o=>!o.pitch&&o.t===t&&o.b===b&&(solo?o.c===cone&&o.guess===guess:!o.c))
 if(!seen){
  data.observations.unshift(solo?{t,b,c:cone,guess}:{t,b});data.observations.length=Math.min(16,data.observations.length);persist()
 }
 $('message').textContent=seen?'Bu ölçüm zaten defterinde.':data.observations.length===1?'Hiç durmadan koşup ortalama hızı sıfır yapabilir misin?':fmt(t,'s')+' · Ölçüm defterinde.'
 flash=setTimeout(()=>{$('message').textContent=message()},3000)
}
$('save').onclick=save
function show(title,html){
 if(Arena.active())Arena.pause()
 else seek(t)
 $('title').textContent=title;$('content').innerHTML=html
 $('panel').showModal();$('panel').scrollTop=0
}
$('info').onclick=()=>show('Pisti nasıl okurum?',$(Arena.active()?'fieldAbout':'about').innerHTML)
$('close').onclick=()=>$('panel').close()
$('panel').onclick=e=>{if(e.target===$('panel')){const r=$('panel').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('panel').close()}}
$('bookBtn').onclick=()=>{
 let html='<p>Her satır koşunun başından seçtiğin ana kadar olan ölçümü gösterir. Oklar yer değiştirme ve ortalama hızın yönünü belirtir.</p>'
 if(!data.observations.length)html+='<p class="hint">Bir koşu yap ve “Ölçümü al”a dokun. Sonra tek bir özelliği değiştir.</p>'
 else{
  html+='<div class="scroll"><table><thead><tr><th>Süre ve düzenek</th><th>Koşucu</th>'+labels.map(l=>'<th>'+l+'</th>').join('')+'</tr></thead>'
  data.observations.forEach((o,i)=>{
   if(o.pitch){html+=Arena.record(o,i);return}
   if(o.c){
    const res=values(Course.sprint(o.t,o.c,o.b))
    html+='<tbody><tr><td><button data-jump="'+i+'">'+fmt(o.t,'s')+' · Koni '+o.c+' m</button>'+(o.guess===null?'':'Tahmin (20 s) '+o.guess+' m')+'</td><th class="b">B</th>'+res.map(x=>'<td>'+x+'</td>').join('')+'</tr></tbody>'
    return
   }
   html+='<tbody>'+['a','b'].map(k=>{
    const v=values(Course.read(k,o.t,o.b))
    return '<tr>'+(k==='a'?'<td rowspan="2"><button data-jump="'+i+'" aria-label="'+number(o.t)+' saniyeye dön">'+fmt(o.t,'s')+'</button></td>':'')+'<th class="'+k+'">'+k.toUpperCase()+'</th>'+v.map(x=>'<td>'+x+'</td>').join('')+'</tr>'
   }).join('')+'</tbody>'
  })
  html+='</table></div><p>O ana dönmek için süresine dokun.</p>'
 }
 const concepts=['Yönü vardır','Alınan yolla bulunur','Yer değiştirmeyle bulunur','Birimi m/s olabilir'],cols=['Sürat','Hız','İkisi de']
 data.sorting??={}
 html+='<h3>Ortalama sürat ve ortalama hız</h3><p>Her özellik için bir sütuna dokun.</p><div class="scroll"><table><thead><tr><th>Özellik</th>'+cols.map(n=>'<th>'+n+'</th>').join('')+'</tr></thead><tbody>'+concepts.map((txt,i)=>'<tr><th>'+txt+'</th>'+cols.map((n,j)=>'<td><button class="sortChoice" data-i="'+i+'" data-j="'+j+'" aria-label="'+txt+' · '+n+'">○</button></td>').join('')+'</tr>').join('')+'</tbody></table></div><p id="ideaTip" role="status"></p>'
 html+='<h3>Ölçümlerimden çıkardıklarım</h3><p>İki kaydı karşılaştır. Hangi süreyi ve hangi ölçümü kullandığını da yaz.</p>'
 for(const [k,n] of [['like','Ortak özellikler'],['unlike','Farklı özellikler'],['example','Ölçümlerimden örnek']])html+='<label style="display:block;margin:.6em 0">'+n+'<textarea style="display:block;width:100%;font:inherit;background:#102d48;color:white;padding:.5em;border-radius:8px" id="my_'+k+'" rows="2" maxlength="500"></textarea></label>'
 show('Ölçüm defterim',html)
 for(const k of ['like','unlike','example']){const el=$('my_'+k);el.value=data[k]||'';el.oninput=()=>{data[k]=el.value;persist()}}
 const sortPaint=()=>document.querySelectorAll('.sortChoice').forEach(btn=>{
  const i=+btn.dataset.i,j=+btn.dataset.j,on=data.sorting[i]===j,ok=[1,0,1,2][i]===j
  btn.textContent=on?(ok?'✓':'↺'):'○';btn.setAttribute('aria-pressed',on)
  btn.onclick=()=>{data.sorting[i]=j;persist();sortPaint();$('ideaTip').textContent=ok?concepts[i]+' · '+cols[j]:['Hangi büyüklüğün yön oku var?','Koşucu geri dönerken yol artar mı?','Başlangıca dönünce hangi değer sıfır olur?','İki birime de bak.'][i]}
 })
 sortPaint()
 document.querySelectorAll('[data-jump]').forEach(btn=>btn.onclick=()=>{
  const o=data.observations[Number(btn.dataset.jump)];$('panel').close();if(o.pitch){Arena.recall(o);return}Arena.leave();changeView(!!o.c);if(o.c){cone=o.c;guess=o.guess}b=o.b;seek(o.t)
 })
}
function resize(){if(document.body.classList.contains('openField'))return;if(!solo)Stadium.resize();frame()}
new ResizeObserver(resize).observe($('field'))
persist();state();resize()

;
'use strict'
// Coordinates in metres, x to the right and y down. World and screen have the same aspect ratio.
const Pitch=(()=>{
 const start=[10,35],limit=12
 const athletes=[
  {name:'Yürüyen çocuk',short:'Yürüyüş',v:1.5},
  {name:'Koşan çocuk',short:'Koşu',v:3},
  {name:'Atlet',short:'Atlet',v:5},
  {name:'Bisikletli',short:'Bisikletli',v:10},
  {name:'Patenci',short:'Patenci',v:6}
 ]
 const length=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1])
 function plan(r){
  const {id,v,cones,end}=r
  if(!athletes[id]||!Number.isInteger(id)||v<1||v>10||!Number.isInteger(v*2)||!Array.isArray(cones)||cones.length>limit)throw new RangeError('Düzenek')
  const pts=[start,...cones,end],lines=[]
  let total=0
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i]
   if(!Array.isArray(b)||b.length!==2||b.some((x,j)=>!Number.isFinite(x)||x<0||x>(j?50:100)))throw new RangeError('Saha sınırı')
   const len=length(a,b)
   if(!len)continue
   lines.push({a,b,len,offset:total,angle:Math.atan2(b[1]-a[1],b[0]-a[0])})
   total+=len
  }
  return {lines,total,duration:total/v,v,end}
 }
 // Every comparison uses the same clock. At the flag the athlete waits.
 function read(p,t){
  if(t<0||!Number.isFinite(t))throw new RangeError('Süre')
  const {lines,total,v,end,duration}=p,done=t>=duration,d=done?total:t*v
  const seg=lines.find(l=>l.offset+l.len>d)||lines[lines.length-1]
  const pos=done?end:seg.a.map((a,i)=>a+(seg.b[i]-a)*((d-seg.offset)/seg.len))
  const dx=pos[0]-start[0],dy=pos[1]-start[1],disp=Math.hypot(dx,dy)
  return {t,d,done,pos,dx,dy,disp,speed:t?d/t:null,velocity:t?disp/t:null,bearing:disp?Math.atan2(dy,dx):null,angle:seg?.angle||0}
 }
 function distToLine(x,a,b){
  const u=b[0]-a[0],v=b[1]-a[1]
  const k=Math.min(1,Math.max(0,((x[0]-a[0])*u+(x[1]-a[1])*v)/(u*u+v*v||1)))
  return length(x,[a[0]+k*u,a[1]+k*v])
 }
 // Retain the most pronounced turns of a hand-drawn curve, with at most twelve cones.
 function turns(points){
  const idx=[0,points.length-1]
  while(idx.length-2<limit){
   let best=2.2,at=0,pos=0
   for(let i=1;i<idx.length;i++)for(let k=idx[i-1]+1;k<idx[i];k++){
    const dist=distToLine(points[k],points[idx[i-1]],points[idx[i]])
    if(dist>best){best=dist;at=k;pos=i}
   }
   if(!pos)break
   idx.splice(pos,0,at)
  }
  return idx.slice(1,-1).map(i=>points[i])
 }
 return {start,limit,athletes,plan,read,length,distToLine,turns}
})()
if(typeof module!=='undefined')module.exports=Pitch

;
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
   $('arrival'+i).title=!waiting?'Parkur uzunluğu. Varış anına git.':'Bayrağa kadarki ortalama sürat. Yukarıdaki ortalamalara bekleme de girer.'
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
   if($('replay')&&lastRun){$('replay').disabled=false;$('replay').removeAttribute('title')}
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
 return {leave,active,pause,record,recall,snapshot11:()=>fmt(clock,'s',2)+' · '+plans.map((plan,i)=>{
 const p=F.read(plan,clock)
 return (i?'B':'A')+' parkur '+fmt(plan.total,'m',1)+' · yol '+fmt(p.d,'m',2)+' · yer değiştirme '+fmt(p.disp,'m',2)+' · ort. sürat '+fmt(p.speed,'m/s',2)+' · ort. hız büyüklüğü '+fmt(p.velocity,'m/s',2)
 }).join(' / ')}
})()

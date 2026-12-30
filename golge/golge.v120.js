const $=s=>document.getElementById(s),all=s=>[...document.querySelectorAll(s)]
const names=['Tavşan','Dinozor','Kelebek','Kare','Daire'],photos=['tavsan','dino','kelebek','lamba']
const gold='#ffde86',mint='#79f6df',ink='#0a1828',P=Math.PI,D=document.querySelector('dialog')
const tenth=n=>Math.round(n*10+1e-9)/10
const unit=n=>String(tenth(n)).replace('.',',')+' cm',art={},masks={}
let fixed=''
for(const [id,who] of [['lock','lamp'],['lockB','object']])$(id).onclick=()=>{fixed=fixed===who?'':who;drag=null;render();flash(hintRay())}
let s=Theatre.set(10,54,10),prop=0,rays=false,front=false,trace=null,drag=null,hit,toast
const key='twin.golge.v1'
let saved=[],note=''
try{let data=JSON.parse(localStorage.getItem(key));if(data&&Array.isArray(data.saved)){saved=data.saved;note=data.note||''}}catch{}
function flash(msg){clearTimeout(toast);$('alert').textContent=msg;toast=setTimeout(()=>$('alert').textContent='',2700)}
function surface(id){
 const cv=$(id),d=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight
 if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
 const c=cv.getContext('2d')
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.lineCap='round'
 return {w,h,c}
}
function box(c,x,y,w,h,col,r=0){
 c.fillStyle=col;c.beginPath()
 if(r&&c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)
 c.fill()
}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function line(c,x,y,u,v,col,t=1,d=[]){
 c.setLineDash(d);c.strokeStyle=col;c.lineWidth=t;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();c.setLineDash([])
}
function text(c,str,x,y,f,col,align='center'){
 c.font='600 '+f+'px Twin,sans-serif';c.textBaseline='middle';c.textAlign=align;c.fillStyle=col;c.fillText(str,x,y)
}
function metal(c,x,y,u,v,colors){
 let g=c.createLinearGradient(x,y,u,v);colors.forEach((z,i)=>g.addColorStop(i/(colors.length-1),z));return g
}
const brass=['#805226','#ffdf9a','#da9146','#784321','#ffcd76'],steel=['#273035','#d3e3e2','#758392','#303e50','#909fa6']
function bead(c,x,y,sz,col){
 box(c,x-sz*.68,y-sz*.45,sz*1.36,sz*.9,ink,sz*.2)
 for(let i=-1;i<=1;i++)line(c,x+i*sz*.17,y-sz*.18,x+i*sz*.17,y+sz*.18,col,sz*.072)
}
function rig(){
 const {w,h,c}=surface('light')
 if(w<1||h<1)return
 const k=Math.min(w/162,h/106),a=(w-101*k)/2,b=a+s.lamp*k,x=a+s.object*k,u=a+120*k
 const y=h*.46,rail=y+40*k,half=s.projection*k/2,H=s.h*k/2,sz=Math.min(47,Math.max(27,12*k)),f=Math.min(20,Math.max(10,k*3.63))
 hit={a,b,x,k,y,rail}
 // Top and bottom marginal rays of a single point source, in elevation.
 c.save()
 c.beginPath();c.moveTo(b,y);c.lineTo(u,y-40*k);c.lineTo(u,y+40*k);c.closePath()
 let cone=c.createLinearGradient(b,y,u,y);cone.addColorStop(0,'#ffe89288');cone.addColorStop(1,'#ffcf5636')
 c.fillStyle=cone;c.fill()
 c.beginPath();c.moveTo(x,y-H);c.lineTo(u,y-half);c.lineTo(u,y+half);c.lineTo(x,y+H);c.closePath();c.fillStyle='#110f19b5';c.fill()
 if(rays){
  for(const sign of [-1,1]){
   c.shadowBlur=7;c.shadowColor='#ffc348';line(c,b,y,u,y+sign*half,'#ffca4b',3);c.shadowBlur=0
   line(c,b,y,u,y+sign*half,'#fff8c4',1.4)
   const t=x+(u-x)*.62,l=y+sign*(H+(half-H)*.62)
   c.save();c.translate(t,l);c.rotate(Math.atan2(sign*half,u-b))
   c.fillStyle=gold;c.beginPath();c.moveTo(6,0);c.lineTo(-6,-4);c.lineTo(-6,4);c.closePath();c.fill();c.restore()
  }
 }
 c.restore()
 const pillar=(x,l)=>box(c,x-1.25*k,l,2.5*k,rail-l,metal(c,x-1.25*k,l,x+1.25*k,l,steel),1)
 pillar(b-12*k,y);pillar(x,y+H)
 const railH=Math.max(8,4*k)
 box(c,a-23*k,rail-railH*.5,147*k,railH,metal(c,a,rail-railH/2,a,rail+railH/2,steel),2)
 for(let i=0;i<=120;i+=5)line(c,a+i*k,rail-railH*.45,a+i*k,rail-(i%10?railH*.21:0),ink)
 box(c,u-1.25*k,y-40*k,2.5*k,80*k,'#ffedc8',2)
 box(c,u-1.25*k,y-half,2.5*k,half*2,'#31283a')
 for(const sign of [-1,1]){
  box(c,u-k*2.2,y+40*k*sign-1.3*k,k*4.4,k*2.6,'#dd965a',1.6)
  dot(c,u,y+sign*half,Math.max(2.4,k*.8),gold)
 }
 box(c,x-k*.77,y-H,k*1.54,H*2,metal(c,x-k,y,x+k,y,brass),2)
 dot(c,x,y-H,Math.max(2,k*.71),mint);dot(c,x,y+H,Math.max(2,k*.71),mint)
 if(art.lamba){
  const iw=k*29,ih=iw*art.lamba.height/art.lamba.width
  c.drawImage(art.lamba,b-iw*.935,y-ih*.5,iw,ih)
 }
 const glow=c.createRadialGradient(b,y,0,b,y,11*k)
 glow.addColorStop(0,'#ffffde');glow.addColorStop(.14,'#fff78acb');glow.addColorStop(.55,'#ffb52b3b');glow.addColorStop(1,'#ffb52b00')
 dot(c,b,y,k*11,glow);dot(c,b,y,k*.9,'#fffff0')
 bead(c,b-12*k,rail,sz,gold);box(c,x-sz*.76,rail-sz*.54,sz*1.52,sz*1.08,mint,sz*.24)
 box(c,x-sz*.725,rail-sz*.505,sz*1.45,sz*1.01,ink,sz*.21)
 if(prop<3&&art[photos[prop]]){
  const im=art[photos[prop]],m=Math.min(sz*1.24/im.width,sz*.92/im.height)
  c.drawImage(im,x-im.width*m/2,rail-im.height*m/2,im.width*m,im.height*m)
 }else if(prop===3)box(c,x-sz*.33,rail-sz*.33,sz*.66,sz*.66,gold)
 else if(prop===4)dot(c,x,rail,sz*.34,gold)
 function tag(str,X,Y,col){
  c.font='600 '+f+'px Twin,sans-serif';const width=c.measureText(str).width+f*1.5
  box(c,X-width/2,Y-f*.95,width,1.9*f,'#0a1828e8',f*.53);text(c,str,X,Y,f,col)
 }
 tag('Işık',b-12*k,y-11*k,gold)
 tag(unit(s.h),x,y-Math.max(13*k,19),mint)
 if(w>390&&u-x>14*k&&y-40*k>f*2.4)text(c,'Perde',u,y-40*k-f*1.46,f,'#f9edd0')
}
function paintMask(c,i,x,y,height,color){
 if(i>2){
  if(i===3)box(c,x-height/2,y-height/2,height,height,color)
  else dot(c,x,y,height/2,color)
  return height
 }
 const img=art[photos[i]]
 if(!img)return 0
 const key=i+color
 if(!masks[key]){
  const off=document.createElement('canvas');off.width=img.width;off.height=img.height
  const g=off.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,off.width,off.height)
  masks[key]=off
 }
 const width=height*img.width/img.height
 c.drawImage(masks[key],x-width/2,y-height/2,width,height)
 return width
}
function drawScreen(){
 const {w,h,c}=surface('screen')
 if(!w||!h)return
 const k=Math.min(w/132,(h-(h>340?105:50))/84)
 if(k<=0)return
 const x=w*.5,y=h*.487,f=Math.max(11,Math.min(19,w*.033,h*.05)),W=116*k,B=80*k,X=x-W/2,Y=y-B/2
 const cream=c.createRadialGradient(x,y,0,x,y,.66*W)
 cream.addColorStop(0,'#fffae0');cream.addColorStop(.52,'#fce2a5');cream.addColorStop(1,'#ba713b')
 c.shadowColor='#000c';c.shadowBlur=k*6;c.shadowOffsetY=k*2
 box(c,X-3*k,Y-3*k,W+6*k,B+6*k,'#412019',2*k)
 c.shadowBlur=0;c.shadowOffsetY=0
 for(const u of [X-3*k,X+W])box(c,u,Y-2*k,k*3,B+4*k,metal(c,u,0,u+3*k,0,brass))
 box(c,X,Y,W,B,cream)
 for(let i=0;i<W;i+=3)line(c,X+i,Y,X+i,Y+B,'#8745270b',.75)
 for(const v of [Y-2.7*k,Y+B])box(c,X-4*k,v,W+8*k,2.7*k,metal(c,0,v,0,v+2.7*k,brass),k)
 const dy=s.projection*k/2
 const width=paintMask(c,prop,x,y,2*dy,'#241a20')
 if(trace){
  c.globalAlpha=.57;paintMask(c,trace.prop,x,y,k*trace.projection,'#0dbba5');c.globalAlpha=1
  for(const sign of [-1,1]){const v=y+sign*k*trace.projection/2;line(c,X+k*3,v,X+W-k*4,v,'#037e86',1.8,[5,5])}
 }
 const M=X+W-5*k
 for(const sign of [-1,1]){
  const v=y+sign*dy;line(c,x+Math.min(width*.51,W/2-9*k),v,M,v,'#513c31',1.3,[4,3]);line(c,M-k*1.5,v,M+k*1.5,v,'#46301c',2)
 }
 line(c,M,y-dy,M,y+dy,'#46301c',1.8)
 if(trace)text(c,'İz   '+unit(trace.projection),X+3*k,Y+5*k,f*.86,'#005c66','left')
 if(front)text(c,names[prop]+'   ·   '+unit(s.h),x,Y+B-4.5*k,f*.9,'#5b3925')
}
function draw(){if(!front)rig();drawScreen()}
$('grow').onclick=()=>{s=Theatre.set(s.lamp,s.object,s.h===10?5:s.h===5?12:10);render();if(trace)flash(Math.abs(trace.projection-s.projection)<.001?'Boylar aynı. Şekilleri de karşılaştır.':'Gölgeyi önceki izin üzerine getirebilir misin?')}
function render(){
 $('grow').textContent='Kuklanın boyu '+unit(s.h)
 $('tip').textContent=hintRay()
 $('lock').textContent=fixed==='lamp'?'Işığı bırak':'Işığı sabitle'
 $('lockB').textContent=fixed==='object'?'Cismi bırak':'Cismi sabitle'
 $('lock').setAttribute('aria-pressed',fixed==='lamp');$('lockB').setAttribute('aria-pressed',fixed==='object')
 for(const id of ['object','lamp'])$(id).disabled=fixed===id
 document.querySelector('main').classList.toggle('enlarged',front)
 $('bench').setAttribute('aria-pressed',!front);$('front').setAttribute('aria-pressed',front)
 $('raysBtn').setAttribute('aria-pressed',rays)
 $('compare').setAttribute('aria-pressed',!!trace);$('compare').querySelector('span').textContent=trace?'İzi sil':'İz bırak'
 $('lamp').max=Math.min(75,s.object-20);$('lamp').value=s.lamp;$('lamp').setAttribute('aria-valuetext','Cisme '+unit(s.gap))
 $('object').min=s.lamp+20;$('object').max=110;$('object').value=s.object;$('object').setAttribute('aria-valuetext','Perdeye '+unit(s.behind))
 $('distance').textContent='Cisme '+unit(s.gap);$('behind').textContent='Perdeye '+unit(s.behind);$('size').textContent=unit(s.projection)
 const change=trace?tenth(s.projection)-tenth(trace.projection):0
 const changeText=trace?(Math.abs(change)<.05?(Math.abs(s.projection-trace.projection)<1e-8?' · Aynı boy':' · Yaklaşık eşit'):' · '+(change>0?'+':'−')+unit(Math.abs(change))):''
 $('size').textContent=unit(s.projection)+changeText
 $('screen').setAttribute('aria-label',names[prop]+' gölgesi '+unit(s.projection)+changeText)
 all('#props button').forEach((b,i)=>b.setAttribute('aria-pressed',prop===i))
 draw()
}
function shift(who,v){
 if(who===fixed)return; s=Theatre.shift(s,who,v);$('tip').hidden=true;render()
}
for(const id of ['lamp','object'])$(id).oninput=e=>shift(id,+e.target.value)
$('light').onpointerdown=e=>{
 if(!hit||drag||e.button!==0)return
 const px=e.clientX-$('light').getBoundingClientRect().left
 const {b,x,k}=hit,who=px<(b+x)/2?'lamp':'object'
 if(who===fixed)return flash('Bu ray kilitli.')
 drag={id:e.pointerId,px,who,k,initial:s[who]}
 $('light').setPointerCapture(e.pointerId)
}
$('light').onpointermove=e=>{if(drag&&e.pointerId===drag.id)shift(drag.who,drag.initial+(e.clientX-$('light').getBoundingClientRect().left-drag.px)/drag.k)}
$('light').onlostpointercapture=()=>drag=null
$('props').innerHTML=names.map((name,i)=>'<button aria-label="'+name+'">'+(i<3?'<img src="'+photos[i]+'.webp" draggable="false" alt="">':'<i class="'+(i===4?'round':'')+'"></i>')+name+'</button>').join('')
all('#props button').forEach((b,i)=>b.onclick=()=>{prop=i;render()})
$('bench').onclick=()=>{front=false;render()}
$('front').onclick=()=>{front=true;render()}
window.readPair11=()=>names[prop]+' '+unit(s.h)+' · Işık–cisim '+unit(s.gap)+' · Cisim–perde '+unit(s.behind)+' · Gölge '+unit(s.projection)+(trace?' · İz '+names[trace.prop]+' '+unit(trace.h)+' → '+unit(trace.projection):'')
function restoreTrace11(){
 drag=null;fixed='';prop=trace.prop;s=Theatre.set(trace.lamp,trace.object,trace.h);render()
}
function hintRay(){
 if(!fixed)return 'Cismi veya ışığı kaydır.'
 const id=fixed==='lamp'?'object':'lamp',el=$(id)
 const arrow=+el.min>=+el.max?'':+el.value<=+el.min?' →':+el.value>=+el.max?' ←':' ↔'
 return arrow?(id==='lamp'?'Işığı':'Cismi')+' kaydır '+arrow:'Hareket için kilidi aç.'
}
$('compare').onclick=()=>{trace=trace?null:{...s,prop};render();if(trace)flash('İlk düzene defterden dönebilirsin. '+hintRay())}
$('raysBtn').onclick=()=>{if(front){front=false;rays=true}else rays=!rays;render()}
$('reset').onclick=()=>{fixed='';s=Theatre.set(10,54,10);prop=0;trace=null;rays=false;front=false;$('tip').hidden=false;flash('');render()}
function openBox(title,html){$('heading').textContent=title;$('body').innerHTML=html;D.showModal();D.scrollTop=0}
$('close').onclick=()=>D.close()
D.onclick=e=>{const b=D.getBoundingClientRect();if(e.target===D&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))D.close()}
$('help').onclick=()=>openBox('Gölge Perdesi',$('instructions').innerHTML)
function persist(){
 $('count').textContent=saved.length
 try{localStorage.setItem(key,JSON.stringify({saved,note}))}catch{flash('Defter bu oturumda açık kalacak.')}
}
$('save').onclick=()=>{saved.unshift({lamp:s.lamp,object:s.object,h:s.h,prop});saved=saved.slice(0,24);flash(unit(s.projection)+' · Ölçüm defterine eklendi.');persist()}
$('bookBtn').onclick=()=>{
 let rows=saved.map(row=>{
  const a=Theatre.set(row.lamp,row.object,row.h??10)
  return '<button class="saved"><b>'+names[row.prop]+' '+unit(a.h)+' · Gölge '+unit(a.projection)+(row.sketch?' · Çizimim':'')+'</b><span>Kaynak – cisim '+unit(a.gap)+' · Cisim – perde '+unit(a.behind)+' · Işık – perde '+unit(120-a.lamp)+'</span></button>'
 }).join('')
 openBox('Defterim','<p>'+(rows?'Son 24 ölçüm saklanır. Bir kayda dokunarak aynı düzeni kur.':'Kuklanı iki farklı konumda ölçerek buraya kaydet.')+'</p><b>Gölge boylarını karşılaştır. Sonucunu ışınların izlediği yolla açıkla.</b>'+rows)
 if(trace){
  const back=document.createElement('button')
  back.textContent='İzin ilk düzenini kur · '+names[trace.prop]+' '+unit(trace.h)+' · Işık–cisim '+unit(trace.gap)+' · Cisim–perde '+unit(trace.behind)
  back.onclick=()=>{D.close();restoreTrace11()}
  $('body').prepend(back)
 }
 if(saved.length>=2){const tip=document.createElement('p');tip.textContent='Son iki ölçüm · '+Theatre.compare(saved[1],saved[0]);D.querySelector('b').after(tip)}

 all('.saved').forEach((b,i)=>b.onclick=()=>{let row=saved[i];fixed='';s=Theatre.set(row.lamp,row.object,row.h??10);prop=row.prop;trace=null;D.close();render();if(row.sketch)sketch(row.sketch)})
}
$('count').textContent=saved.length
for(const f of photos){const im=new Image();im.onload=()=>{art[f]=im;draw()};im.src=f+'.webp'}
new ResizeObserver(draw).observe($('theatre'));document.fonts.ready.then(draw);render()

$('sketch').onclick=()=>sketch()
let watch
D.addEventListener('close',()=>{if(!D.open)watch?.disconnect()})
function sketch(previous){
 watch?.disconnect()
 openBox('Işın çiz · '+names[prop],'<div id="pad"><p id="how">Işık noktasından cismin üst ve alt uçlarına doğru iki ışın çiz. Perdeye de dokunabilirsin.</p><canvas id="sheet" aria-label="Işını yönlendir. Klavyeyle aşağıdaki sürgüleri kullan."></canvas><div class="adjust">'+['Üst','Alt'].map((v,i)=>'<label>'+v+'<input type="range" min="0" max="40" step="0.1" aria-label="'+v+' ışın" value="0"></label>').join('')+'</div><div class="tools"><button id="clearSketch">Sil</button><button id="reveal">Karşılaştır</button><button id="keepSketch">Kaydet</button></div></div>')
 const cv=$('sheet'),sliders=all('#pad input')
 let pts=previous?[...previous]:[null,null],show=!!previous,pointer=null,active,geom
 function redraw(){
  const {w,h,c}=surface('sheet')
  const k=Math.min((w-37)/(120-s.lamp),(h-10)/80),x0=(w-(120-s.lamp)*k)/2,y0=h/2,x1=w-x0,xc=x0+s.gap*k
  geom={x0,y0,x1,xc,k}
  line(c,x1,y0-40*k,x1,y0+40*k,'#ffffffa8',5)
  line(c,x0,y0,x1,y0,'#ffffff54',1,[4,5])
  for(let j=-40;j<=40;j+=5)line(c,x1-5,y0+j*k,x1+5,y0+j*k,'#fdf7df',1)
  if(show){
   const r=s.projection/2*k
   c.fillStyle='#010613ba';c.beginPath();c.moveTo(xc,y0-s.h*k/2);c.lineTo(x1,y0-r);c.lineTo(x1,y0+r);c.lineTo(xc,y0+s.h*k/2);c.closePath();c.fill()
   line(c,x1,y0-r,x1,y0+r,'#100e1c',6)
   for(const sign of [-1,1])line(c,x0,y0,x1,y0+sign*r,gold,3)
  }
  for(let i=0;i<2;i++){
   const y=pts[i]
   sliders[i].value=Math.abs(y||0)
   if(y===null)continue
   line(c,x0,y0,x1,y0+y*k,mint,2.4,[6,4]);dot(c,x1,y0+y*k,5,mint)
  }
  line(c,xc,y0-s.h*k/2,xc,y0+s.h*k/2,'#f4b873',6)
  dot(c,x0,y0,8,gold);dot(c,x0,y0,4,'#fff')
  const ready=pts.every(t=>t!==null)
  $('reveal').disabled=!ready
  $('keepSketch').disabled=!show
  $('how').textContent=show?'Kesikli çizgiler senin. Sarı çizgiler cismin uçlarına değiyor. Tahminin '+unit(pts[1]-pts[0])+', gölge '+unit(s.projection)+'.':ready?'İki çizgin de cismin kenarlarına değiyor mu? Uçları sürükle ya da karşılaştır.':'Işık noktasından cismin üst ve alt uçlarına doğru çiz. Perdeye de dokunabilirsin.'
 }
 function point(e){
  const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top
  const {k,x0,y0}=geom
  if(x<x0+8)return
  if(active===undefined)active=y<y0?0:1
  const v=Theatre.aim(s,s.lamp+(x-x0)/k,(y-y0)/k)
  pts[active]=active?Math.max(0,v):Math.min(0,v);show=false;redraw()
 }
 cv.onpointerdown=e=>{if(pointer!==null||e.button!==0)return;pointer=e.pointerId;active=undefined;cv.setPointerCapture(pointer);point(e)}
 cv.onpointermove=e=>{if(e.pointerId===pointer)point(e)}
 cv.onlostpointercapture=()=>pointer=null
 sliders.forEach((b,i)=>b.oninput=()=>{pts[i]=+b.value*(i?1:-1);show=false;redraw()})
 $('clearSketch').onclick=()=>{pts=[null,null];show=false;redraw()}
 $('reveal').onclick=()=>{show=true;rays=true;render();redraw()}
 $('keepSketch').onclick=()=>{saved.unshift({lamp:s.lamp,object:s.object,h:s.h,prop,sketch:pts.slice()});saved=saved.slice(0,24);persist();D.close();flash('Çizim ve ölçüm defterine eklendi.')}
 watch=new ResizeObserver(redraw);watch.observe(cv);redraw()
}

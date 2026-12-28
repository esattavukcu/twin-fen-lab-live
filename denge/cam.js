'use strict'
const $=id=>document.getElementById(id), el=$('lab'),ctx=el.getContext('2d')
const {clamp,initial,plan,transfer,flow,temp}=Su,ink='#0b2137',mint='#74f2d6',gold='#ffdb8c',white='#f5fbff',names=['A','Orta kap','B'],acc=['#8ddcff',mint,'#ffb493']
const fmt=x=>Number(x.toFixed(1)).toLocaleString('tr-TR',{maximumFractionDigits:1})
const deg=x=>x==null?'—':([25,45].some(k=>x<k-1e-9&&+x.toFixed(1)===k)?'< '+fmt(x):fmt(x))+' °C',mass=x=>fmt(x)+' g',tau=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
const beaker=new Image(),probe=new Image()
beaker.src='beher.webp';probe.src='prob.webp'
let width,height,ratio,geometry=[],portrait=false,station,probePos
function fit(){
 const w=el.clientWidth,h=el.clientHeight
 // A hidden or resizing iframe can briefly report an empty canvas.
 if(!(w>0&&h>0))return
 portrait=w/h<1.2
 ratio=Math.min(w/(portrait?790:1440),h/(portrait?895:510))
 width=w/ratio;height=h/ratio
 const zoom=Math.min(2,window.devicePixelRatio||1)
 el.width=Math.round(w*zoom);el.height=Math.round(h*zoom)
 ctx.setTransform(ratio*zoom,0,0,ratio*zoom,0,0)
 let dx=width/2-(portrait?395:720),bottom=height*.812
 geometry=(portrait?[[182,337,183,209],[331,761,242,258],[610,337,183,209]]:[[198,bottom,222,260],[655,bottom,291,297],[1068,bottom,222,260]]).map(([x,b,w,h],i)=>({x:x+dx,y:portrait?b-h+(height-895)*.52:b-h,w,h,i}))
 station=portrait?{x:dx+652,y:geometry[1].y+geometry[1].h-8}:{x:dx+1340,y:bottom-8}
 layout();paint()
}
function pencil(x,y,X,Y,color,w=2,dash=[]){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])}
function oval(x,y,w,h,color,edge,l=2){ctx.beginPath();ctx.ellipse(x,y,Math.abs(w),Math.abs(h),0,0,tau);if(color){ctx.fillStyle=color;ctx.fill()}if(edge){ctx.strokeStyle=edge;ctx.lineWidth=l;ctx.stroke()}}
function box(x,y,w,h,col,r=13,edge=null){
 ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h)
 ctx.fillStyle=col;ctx.fill();if(edge){ctx.lineWidth=1.6;ctx.strokeStyle=edge;ctx.stroke()}
}
function text(s,x,y,size=25,color=white,max=700){
 ctx.font='600 '+size+'px T, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(s,x,y,max)
}
function grad(x,y,a,b,...cols){let gr=ctx.createLinearGradient(x,y,a,b);cols.forEach((c,i)=>gr.addColorStop(i/(cols.length-1),c));return gr}
function outline(g,r=0){
 const {x,y,w,h}=g
 ctx.beginPath()
 if(ctx.roundRect)ctx.roundRect(x-w/2-22,y-31,w+44,h+81,30)
 else ctx.rect(x-w/2-22,y-31,w+44,h+81)
 ctx.strokeStyle=r?'#9fffea':'#ffdb84';ctx.lineWidth=4;ctx.setLineDash([13,8]);ctx.stroke();ctx.setLineDash([])
}
function jarLabel(g,q,known){
 const {x,y,w,h,i}=g,b=y+h+(portrait&&i!==1?56:67)
 let mw=i===1?324:301
 if(portrait)mw=i===1?300:277
 box(x-mw/2,b-29,mw,58,'#0b2034f5',19,'#ffffff56')
 const left=x-mw/2
 if(i!==1){oval(left+32,b,20,20,acc[i]);text(names[i],left+32,b+1,24,ink)}
 let desc=q.m?mass(q.m):'Boş'
 if(i===1){
  text(trial.cup?'Kupa':'Orta kap',x-74,b,25,acc[i])
  text(q.m&&known!=null?deg(known):desc,x+76,b,27,white)
 }else{
  text(desc,left+109,b,25,white,100)
  if(q.m){pencil(left+166,b-14,left+166,b+14,'#ffffff55');text(deg(known),left+(mw+166)/2,b,26,acc[i],mw-176)}
  else text('Döküldü',left+222,b,20,acc[i])
 }
}
function shade(g,lift=0){
 const {x,y,w,h}=g
 ctx.save();ctx.globalAlpha=1-lift*.8
 const z=ctx.createRadialGradient(0,0,2,0,0,w*.85)
 z.addColorStop(0,'#130f0bbb');z.addColorStop(1,'#30241400')
 ctx.translate(x+10,y+h+(g.i===1&&trial.cup?5:20));ctx.scale(1,.156);oval(0,0,w*.87,w*.87,z)
 if(g.i===1&&trial.cup&&!lift)oval(-10,0,w*.394,w*.285,'#31180288')
 ctx.restore()
}
const fraction=(g,m)=>.874*m/Su.caps[g.i]
function photographicGlass(w,h,front){
 const x=-w*.551,y=-h*.059,s=w*1.20,H=h*1.143
 ctx.save()
 if(beaker.naturalWidth){
  ctx.beginPath()
  ctx.moveTo(-w*.494,h);ctx.lineTo(-w*.525,h*.063);ctx.quadraticCurveTo(-w*.594,-h*.083,0,-h*.057)
  ctx.quadraticCurveTo(w*.518,-h*.066,w*.641,h*.044);ctx.lineTo(w*.53,h*.126);ctx.lineTo(w*.51,h*1.01)
  ctx.quadraticCurveTo(w*.49,h*1.09,0,h*1.077);ctx.quadraticCurveTo(-w*.49,h*1.09,-w*.494,h);ctx.closePath();ctx.clip()
  if(!front){ctx.globalAlpha=.24;ctx.drawImage(beaker,x,y,s,H)}
  else{
   ctx.beginPath();ctx.rect(x,y,s,H);ctx.rect(-w*.464,.047*h,w*.94,h*.945);ctx.clip('evenodd')
   ctx.globalAlpha=.92;ctx.drawImage(beaker,x,y,s,H)
  }
 }
 ctx.restore()
 if(front){
  const d=w/2
  box(-d,0,w,h+1,grad(-d,0,d,0,'#16374770','#ffffff47','#ffffff08','#30445308','#ffffff0a','#031d2e22','#ffffff56','#062d4480'),10)
  for(let k of [-1,1]){
   pencil(k*w*.486,9,k*w*.485,h-10,'#e8ffffb8',3)
   pencil(k*w*.451,21,k*w*.45,h-12,'#ffffff69',k<0?9:5)
  }
  for(let j=1;j<12;j++){let a=h-h*.874*j/12;pencil(w*.446,a,w*(j%2?.401:.358),a,'#1536496e',4);pencil(w*.446,a,w*(j%2?.401:.358),a,'#ffffffca',2)}
  oval(0,0,w*.514,h*.049,null,'#f1ffffd9',3);oval(0,h-1,w*.48,h*.044,null,'#d4ecf2bd',3)
 }
}
function aDirection(){return geometry[pour.j].x>geometry[pour.i].x?1:-1}
const cups=[0,1,2,3].map(k=>{const image=new Image();image.src='kupa'+k+'.webp';return image})
function renderCup(g,q,rot){
 const {x,y,w,h}=g,W=w*1.28,H=h*1.09
 const picture=Kanit.art(temp(q))
 ctx.save();ctx.translate(x,y);ctx.rotate(rot)
 if(rot>0)ctx.scale(-1,1)
 function print(k,opacity){
  if(!cups[k].naturalWidth||!opacity)return
  ctx.globalAlpha=opacity;ctx.drawImage(cups[k],-W*.356,-H*.061,W,H)
 }
 let old=picture
 if(pour?.j===1)old=Kanit.art(temp(trial.jars[1]))
 if(old!==picture&&pour.p<.90){
  print(old,1);print(picture,smooth((pour.p-.73)/.17))
 }else print(picture,1)
 ctx.globalAlpha=1
 if(q.m&&!rot){
  const f=q.m/600
  if(f>.66)oval(0,4,W*(.29+f*.009),H*(.014+f*.016),grad(-w*.32,0,w*.32,0,'#183b50','#7ecee4','#447994','#173149'), '#a8edff88',1.4)
 }
 ctx.restore()
}
function renderGlass(g,q,rot=0,wave=0){
 if(g.i===1&&trial.cup&&cups.every(image=>image.naturalWidth))return renderCup(g,q,rot)
 const {x,y,w,h,i}=g,frac=fraction(g,q.m),liquid=Su.water(w,h,rot,frac)
 ctx.save();ctx.translate(x,y)
 const mirror=pour?.i===i?aDirection():i===2?-1:1;ctx.save();ctx.rotate(rot);ctx.scale(mirror,1);photographicGlass(w,h,false);ctx.restore()
 if(frac>0.00001){
  let {level,edge,poly}=liquid,low=Math.max(...poly.map(p=>p[1])),d=low-level
  const water=grad(0,level,0,low,'#81f3ffb8','#41c3dbbb','#128daeba','#08698bd9')
  ctx.beginPath();poly.forEach(([a,b],j)=>j?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fillStyle=water;ctx.fill()
  if(Math.abs(rot)<.001)oval(0,h-1,w/2,11,'#136987bf')
  if(edge.length===2){
   const a=Math.min(...edge),b=Math.max(...edge),cx=(a+b)/2
   ctx.save();ctx.translate(cx,level);ctx.rotate(wave*.02)
   oval(0,0,(b-a)/2,Math.min(12,d*.23),grad(a,0,b,0,'#3cadcdda','#bffbffde','#62d1e8eb'),'#e2ffffcd',2.8)
   if(wave)oval(0,0,(b-a)*.29+wave*11,6,null,'#eefffd94',2.5)
   ctx.restore()
  }
 }
 ctx.save();ctx.rotate(rot);ctx.scale(mirror,1);photographicGlass(w,h,true);ctx.scale(mirror,1)
 if(i!==1){
  const y=h*.51
  oval(0,y,27,27,'#0d2635cd',acc[i],2.6);text(names[i],0,y+1,30,acc[i])
 }else if(!q.m){
  ctx.setLineDash([7,7]);oval(0,h*.56,37,37,'#0a2638a8','#fff',2.2);ctx.setLineDash([])
  pencil(-14,h*.56,14,h*.56,white,4);pencil(0,h*.56-14,0,h*.56+14,white,4)
 }
 ctx.restore();ctx.restore()
}
function drawProbe(pos,reading,submerged){
 const x=pos.x,y=pos.y,h=probeHeight(),w=portrait?132:148
 ctx.save();ctx.translate(x,y-h)
 ctx.shadowColor='#04192752';ctx.shadowBlur=12;ctx.shadowOffsetY=6
 if(probe.naturalWidth){
  ctx.drawImage(probe,0,0,probe.naturalWidth,probe.naturalHeight*.342,-w/2,0,w,h*.342)
  ctx.shadowBlur=0;ctx.shadowOffsetY=0
  ctx.drawImage(probe,probe.naturalWidth*.424,probe.naturalHeight*.342,probe.naturalWidth*.134,probe.naturalHeight*.658,-w*.059,h*.34,w*.134,h*.66)
 }else{box(-w/2,0,w,80,'#eafbf8');box(-5,80,10,h-80,'#bfcbd6')}
 ctx.shadowBlur=0;ctx.shadowOffsetY=0
 if(submerged>0){box(-7,h-submerged,14,submerged,'#36aeca66',5);oval(0,h-submerged,13,3,null,'#d4ffffbe',1.5)}
 box(-w*.346,h*.076,w*.68,h*.14,'#153034',6)
 text(reading==null?'— °C':deg(reading),0,h*.148,26,'#caffdb',w*.64)
 ctx.restore()
}
function ruler(g){
 let prev=trial.previous,points=[]
 if(prev!=null)points.push([prev,'Önce',white]);if(trial.guess!=null)points.push([trial.guess,'Tahmin',gold]);if(evidence?.result)points.push([evidence.result.temperature,'Son',mint])
 if(!points.length)return
 let x=g.x-g.w/2-26,y=g.y+g.h-8,span=g.h-20
 box(x-10,y-span-13,20,span+26,'#0a273be6',10)
 for(let j=0;j<=8;j++)pencil(x-6,y-j*span/8,x+(j%2?1:6),y-j*span/8,'#ffffff8a',2)
 let last=-Infinity
 const entries=points.sort((a,b)=>b[0]-a[0]).map(([r,title,color])=>{
  let at=y-span*r/80,mid=Math.max(at,last+44);last=mid;return {at,mid,title,r,color}
 })
 let bump=Math.max(0,last-y-5)
 entries.forEach(({at,mid,title,r,color},j)=>{
  mid-=bump
  pencil(x-23,mid,x-4,at,color,2.8);oval(x,at,7-j,7-j,color,ink,1)
  box(x-162,mid-20,145,40,ink,10);text(title+' '+fmt(r)+' °C',x-90,mid,23,color,134)
 })
}
function markers(g,v){
 const x=g.x,y=g.y+g.h*.55
 box(x-67,y-23,134,46,ink,13);text(v,x,y,22,gold)
}
function sceneGeometry(){
 const anim=pour
 if(!anim)return {jars:trial.jars,zoom:1,shift:0}
 let {i,j,n,p,from}=anim,ori=geometry[i],dest=geometry[j]
 let lift=smooth(p/.27)*(1-smooth((p-.78)/.22))
 let f=clamp((p-.27)/.51)
 let jars=transfer(trial.jars,i,j,n*f)
 let dir=dest.x>ori.x?1:-1
 let tx=dest.x-dir*(dest.w*.5+38),ty=dest.y-68,th=Su.tilt(fraction(ori,jars[i].m),ori.w,ori.h)
 let theta=th*lift*dir
 let lipX=lerp(from.x+dir*ori.w*.5,tx,smooth(p/.27)),lipY=lerp(from.y,ty,smooth(p/.27))
 const ret=smooth((p-.78)/.22)
 let x=lerp(lipX,ori.x+dir*ori.w*.5,ret)-dir*Math.cos(theta)*ori.w*.5
 let y=lerp(lipY,ori.y,ret)-dir*Math.sin(theta)*ori.w*.5
 let zoom=lerp(1,portrait?.67:.69,lift)
 let shift=(portrait?height*.65:height-35)*(1-zoom)
 return {jars,zoom,shift,moving:{...ori,x,y},theta,dir,lipX,lipY,f,lift}
}
function paint(){
 if(!geometry.length)return
 ctx.clearRect(0,0,width,height)
 let a=sceneGeometry(),target=selectJar
 ctx.save();ctx.translate(width*(1-a.zoom)/2,a.shift);ctx.scale(a.zoom,a.zoom)
 if(portrait&&!pour){
 const b=geometry[0].y+geometry[0].h,x=width/2
 box(x-377,b-18,754,62,grad(0,b-18,0,b+44,'#c69158','#edc691','#ddb481','#c49460'),8)
 for(let t=0;t<9;t++)pencil(x-374,b-11+6*t,x+374,b-10+6*t,'#784d2d20',1)
 box(x-377,b+33,754,43,grad(0,b+32,0,b+76,'#684735','#42291e'),6)
 for(let side of [-1,1])box(x+342*side-12,b+74,24,220,grad(x+342*side-12,0,x+342*side+12,0,'#3d2518','#734e30','#392821'),3)
}
geometry.forEach((g,i)=>{
  let moving=pour?.i===i||drag?.index===i
  shade(g,moving?1:0)
  if(!pour&&!drag?.sensor&&target===i)outline(g,0)
  if(!pour&&((target!=null&&target!==i&&plan(trial.jars,target,i,dose))||(aim&&trial.jars[i].m)||over===i))outline(g,1)
  if(!moving)renderGlass(g,a.jars[i],0,pour?.j===i?Math.sin(a.f*42):0)
  if(!pour)jarLabel(g,trial.jars[i],trial.measured[i])
 })
 if(pour){
  let dest=geometry[pour.j]
  if(a.f>0&&a.f<1){
   let end=trial.cup&&pour.j===1?dest.y:dest.y+dest.h*(1-fraction(dest,a.jars[pour.j].m))
   let x=a.lipX,y=a.lipY,u=dest.x-a.dir*dest.w*.21
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(u,y+6,u,end)
   ctx.lineCap='round';ctx.strokeStyle='#209abcba';ctx.lineWidth=15;ctx.stroke();ctx.strokeStyle='#ceffffe3';ctx.lineWidth=5;ctx.stroke()
   for(let j=0;j<7;j++){let f=(a.f*8+j*.69)%1;oval(u+Math.sin(j*12)*f*52,end-Math.sin(f*Math.PI)*19,2.5,3,'#dcfcffe3')}
  }
  renderGlass(a.moving,a.jars[pour.i],a.theta)
  markers(dest,mass(a.jars[pour.j].m))
 }else{
  ruler(geometry[1])
  if(drag&&!drag.sensor)renderGlass({...geometry[drag.index],...drag.point},trial.jars[drag.index])
  const sensor=sensorLocation(),inWater=placed==null||drag?.sensor||placed===1&&trial.cup?0:Math.max(0,fraction(geometry[placed],trial.jars[placed].m)*geometry[placed].h-13)
  if(placed==null&&!drag?.sensor){
   oval(station.x,station.y+8,67,13,'#14233859')
   box(station.x-62,station.y-12,124,27,grad(station.x-62,0,station.x+62,0,'#071320','#425b69','#061723'),8)
   oval(station.x,station.y-12,62,10,'#273e4d','#bfdbe6')
   box(station.x-93,station.y+49,186,52,ink,18);text('Termometre',station.x,station.y+75,23,mint)
  }
  ctx.save()
  if(placed===1&&trial.cup&&!drag?.sensor){ctx.beginPath();ctx.rect(0,0,width,geometry[1].y+5);ctx.clip()}
  drawProbe(sensor,placed==null||drag?.sensor?null:trial.measured[placed],inWater)
  ctx.restore()
  if(trial.jars[1].m&&trial.measured[1]!=null){
   let g=geometry[1]
   if(trial.cup){box(g.x-59,g.y+g.h-37,118,40,ink,14);text(mass(trial.jars[1].m),g.x,g.y+g.h-16,23,gold)}
   else markers({...g,x:g.x+56},mass(trial.jars[1].m))
  }
 }
 ctx.restore()
}
function probeHeight(){
 if(!portrait)return 321
 return (placed===0||placed===2)&&!drag?.sensor?227:282
}
function sensorLocation(){
 if(drag?.sensor)return drag.point
 if(placed==null)return station
 let g=geometry[placed]
 if(placed===1&&trial.cup)return {x:g.x+(portrait?64:-62),y:g.y+probeHeight()-(portrait?110:105)}
 return {x:g.x+(placed===1?-37:35),y:g.y+g.h-13}
}
function layout(){
 if(!geometry.length)return
 const place=(e,x,y,w,h)=>Object.assign(e.style,{left:x*ratio+'px',top:y*ratio+'px',width:w*ratio+'px',height:h*ratio+'px'})
 geometry.forEach((g,i)=>{
  const edge=portrait||i===1?22:-9
  place(jarButtons[i],g.x-g.w/2-edge,g.y-18,g.w+2*edge,g.h+117)
 })
 for(const [i,key] of [[0,'leftBottle'],[2,'rightBottle']]){
  const g=geometry[i],side=i===0?-1:1
  const x=g.x+side*(portrait?127:i===0?155:157)
  const w=portrait?87:86,H=portrait?182:227
  place($(key),x-w/2,g.y+g.h-H+10,w,H)
 }
 const s=sensorLocation(),h=probeHeight()
 const radius=placed==null&&!portrait?60:85
 place($('handle'),s.x-radius,s.y-h-5,2*radius,placed==null?h+107:h*.36+9)
}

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

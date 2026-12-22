const SkyYear=(()=>{
 const P=Math.PI,R=Season.rad,ice='#74f5dc',gold='#ffdc83',white='#f6fbff',dark='#061426',art={}
 function load(refresh){
  for(const [k,path] of Object.entries({sun:'../ay/sun.webp',earth:'../ay/earth.webp',land:'teras.webp'})){
   const im=new Image();im.onload=()=>{art[k]=im;refresh()};im.src=path
  }
 }
 function surface(cv){
  const d=Math.min(2,window.devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight
  if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
  const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.lineCap='round'
  return {c,w,h}
 }
 function dot(c,x,y,r,f,stroke,s=1){c.beginPath();c.arc(x,y,r,0,2*P);if(f){c.fillStyle=f;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=s;c.stroke()}}
 function line(c,x,y,u,v,col,n=1,d=[]){c.strokeStyle=col;c.lineWidth=n;c.setLineDash(d);c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();c.setLineDash([])}
 function text(c,str,x,y,size,col=white,align='center'){
  c.font='600 '+size+'px Twin,sans-serif';c.fillStyle=col;c.textBaseline='middle';c.textAlign=align
  c.shadowColor='#061122';c.shadowBlur=5;c.fillText(str,x,y);c.shadowBlur=0
 }
 function halo(c,x,y,r,col){
  let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+'cc');g.addColorStop(.51,col+'44');g.addColorStop(1,col+'00');dot(c,x,y,r,g)
 }
 function planet(c,id,x,y,r){
  c.save()
  let hot=id==='sun',k=hot?1.266:1.18
  halo(c,x,y,r*(hot?2.4:1.45),hot?'#ff870c':'#2599fe')
  dot(c,x,y,r,hot?'#ffc661':'#2489c3');c.clip()
  if(art[id])c.drawImage(art[id],x-k*r,y-k*r,k*2*r,k*2*r)
  if(hot){c.globalCompositeOperation='screen';dot(c,x,y,r,'#ff9b37af')}
  c.restore()
 }
 // Orthographic night mask for a sun direction (sx, 0, sz) in screen space.
 function shade(c,x,y,r,sx,sz){
  const side=sx>=0?1:-1
  c.save();c.translate(x,y);c.scale(side,1);dot(c,0,0,r,null);c.clip()
  c.beginPath();c.moveTo(-r,-r)
  for(let i=0;i<=128;i++){const a=i*P/128;c.lineTo(-sz*r*Math.sin(a),-r*Math.cos(a))}
  c.lineTo(-r,r);c.closePath();c.fillStyle='#020816d8';c.fill();c.restore()
  dot(c,x,y,r,null,'#99dfff9a',1.2)
 }
 function axis(c,w,h,z,tilt,lat){
  const r=Math.min(w*.29,h*.292),x=w*.5,y=h*.485,b=tilt*R,f=Math.max(10,Math.min(w/35,h/25,20))
  line(c,x,y-r*1.45,x,y+r*1.45,'#a8c8e0',1.4,[4,6])


  c.save();c.translate(x,y);c.rotate(b);planet(c,'earth',0,0,r);c.restore()
  // The side view is in the axis–Sun plane. Keep north fixed on screen.
  // Solar declination gives the signed angle above the equatorial plane.
  const az=b-z.delta*R
  c.save();c.translate(x,y);c.rotate(az);shade(c,0,0,r,1,0)
  for(const k of [-.48,0,.48]){
    const v=r*k,u=r*Math.sqrt(1-k*k)+8
    line(c,u,v,u+.52*r,v,gold,2.1)
    line(c,u,v,u+8,v+5,gold,2);line(c,u,v,u+8,v-5,gold,2)
  }
  c.restore()
  text(c,'Güneş ışınları',x+r*1.53,y-.64*r,f*.89,gold)

  c.save();c.translate(x,y);c.rotate(b)
  line(c,0,-r*1.35,0,r*1.34,ice,2.1)
  for(const phi of new Set([-lat,lat,0,-23.44,23.44,z.delta])){
   const v=-r*Math.sin(phi*R),u=r*Math.cos(phi*R),focus=Math.abs(phi-z.delta)<.0001
   line(c,-u,v,u,v,focus?gold:phi===0?white:Math.abs(phi)===lat?ice:'#ffffff95',focus?2.6:1.4,focus||phi===0?[]:[3,4])
  }

  c.restore()
  text(c,'K',x+Math.sin(b)*r*1.45,y-Math.cos(b)*r*1.45,f,ice)
  text(c,'G',x-Math.sin(b)*r*1.45,y+Math.cos(b)*r*1.45,f,ice)
  if(tilt!==0){
   c.beginPath();c.arc(x,y,1.14*r,-P/2,-P/2+b);c.strokeStyle=gold;c.lineWidth=2;c.stroke()
  }
  text(c,String(tilt).replace('.',',')+'°',x+r*.94,y-1.13*r,f,gold)
  text(c,'Ekvator',x-r*1.04*Math.cos(b),y-r*1.04*Math.sin(b)-(tilt?0:f),f*.84,white,'right')
  text(c,'Dik ışınlar   '+(Math.abs(z.delta)<.05?'Ekvator':String(Math.round(Math.abs(z.delta))).replace('.',',')+'° '+(z.delta>0?'K':'G')),x,h-f*1.13,f*.93,gold)
 }
 function draw(cv,z,tilt,lat,side,scale){
  const {c,w,h}=surface(cv)
  if(!w||!h)return
  if(side){axis(c,w,h,z,tilt,lat);return null}
  const x=w*.5,y=h*.49,f=Math.max(10,Math.min(22,w*.027,h*.036))
  const r=Math.max(20,Math.min((h-4.1*f)/2.5,(w-11.7*f)/2.55)),er=r*.176,sr=r*.277
  const mix=(a,b)=>a*Math.pow(b/a,scale)
  const re=mix(er,r*Season.earth/Season.AU),rs=mix(sr,r*Season.sun/Season.AU)
  const ex=x+z.x*r,ey=y+z.y*r
  dot(c,x,y,r,null,'#94bcdfb5',1.4)
  c.beginPath();c.arc(x,y,r,-P/2,-P/2-z.a,true);c.strokeStyle=ice;c.lineWidth=2.5;c.stroke()
  for(let i=0;i<4;i++){
   const a=i*P/2,ux=-Math.sin(a),uy=-Math.cos(a),X=x+r*ux,Y=y+r*uy,active=Math.abs(z.a-a)<.0001
   if(scale<.52)dot(c,X,Y,4*(1-scale),active?gold:dark,active?gold:'#a6b9d4',1.6)
   const b=a+P/4
   c.save();c.translate(x-r*Math.sin(b),y-r*Math.cos(b));c.rotate(P-b)
   line(c,-6,-4,0,0,'#c1d9ef',1.8);line(c,-6,4,0,0,'#c1d9ef',1.8);c.restore()
   let offset=er+f*1.24
   text(c,Season.labels[i],X+ux*offset,Y+uy*offset,f*.91,active?gold:white,i===1?'right':i===3?'left':'center')
  }
  if(scale<.75){
   for(let i=-1;i<=1;i++){
    let u=i*re*.66
    line(c,x+z.x*rs-z.y*u,y+z.y*rs+z.x*u,ex-z.x*re-z.y*u,ey-z.y*re+z.x*u,'#ffc96369',1.1)
   }
  }
  planet(c,'sun',x,y,rs)
  if(scale>.62){line(c,x,y+2,x,y+f*.97,gold,1);text(c,'Güneş',x,y+f*1.65,f*.86,gold)}
  planet(c,'earth',ex,ey,re)
  if(re>=.55){
   c.save();c.translate(ex,ey);c.rotate(Math.atan2(-z.y,-z.x));shade(c,0,0,re,1,0);c.restore()
  }
  if(re>=7){
   dot(c,ex,ey,re+4,null,ice,2)
   if(tilt>0){
    const px=ex+re*Math.sin(tilt*R),py=ey,tx=px+re*.59
    line(c,ex,py,tx,py,dark,4);line(c,ex,py,tx,py,ice,2)
    line(c,tx-5,py-4,tx,py,ice,2);line(c,tx-5,py+4,tx,py,ice,2)
    dot(c,px,ey-.47*re,f*.51,dark);text(c,'K',px,ey-.47*re,f*.77,ice)
   }else dot(c,ex,ey,3,ice,dark)
  }else{
   const u=ex>w*.5?-1:1,v=ey>h*.6?-1:1
   line(c,ex,ey+2*v,ex+u*14,ey+v*18,ice,1)
   text(c,'Dünya',ex+u*18,ey+v*20,f*.84,ice,u<0?'right':'left')
  }
  return {x,y,r}
 }
 function station(cv,state,pole=1){
  const {c,w,h}=surface(cv)
  if(!w||!h)return
  const {shadow,side,angle}=state,darkness=shadow===null?.83:.07+.45*(1-Math.sin(R*angle))
  if(art.land)c.drawImage(art.land,0,0,w,h)
  c.fillStyle='rgba(4,15,38,'+darkness+')';c.fillRect(0,0,w,h)
  const fade=c.createLinearGradient(0,0,0,h*.28);fade.addColorStop(0,'#041831a8');fade.addColorStop(1,'#05172d00');c.fillStyle=fade;c.fillRect(0,0,w,h*.28)
  const x=w*.5,y=h*.84,len=pole*Math.min(h*.33,w*.193),top=y-len
  const width=Math.max(3,Math.min(len*.14,11))
  if(shadow!==null){
   const tip=x-side*len*shadow,dir=angle*R
   const sx=x+side*Math.cos(dir)*Math.min(.41*w,(top-h*.21)/Math.max(.001,Math.sin(dir))),sy=top-Math.sin(dir)*Math.min(.41*w,(top-h*.21)/Math.max(.001,Math.sin(dir)))
   line(c,x,y,tip,y,'#15203488',width*1.35);line(c,x,y,tip,y,'#0b142794',width*.81)
   line(c,sx,sy,tip,y,'#f5bb30ad',4);line(c,sx,sy,tip,y,'#fff9c6',1.9)
   const sunR=Math.max(4,Math.min(15,h*.069,w*.058))
   halo(c,sx,sy,3.2*sunR,'#ffb336');dot(c,sx,sy,sunR,'#fff7c6','#ffe794')
   if(tip<0||tip>w)text(c,side>0?'←':'→',side>0?10:w-10,y-10,15,gold)
  }else text(c,'Kutup gecesi',x,h*.42,Math.min(w*.067,18),white)
  let m=c.createLinearGradient(x-width/2,0,x+width/2,0)
  ;['#74472a','#ffdfa0','#cf893d','#623412'].forEach((v,i)=>m.addColorStop(i/3,v))
  c.fillStyle=m;c.fillRect(x-width*.5,top,width,len)
  dot(c,x,top,width*.55,gold);line(c,x-width*.85,y,x+width*.85,y,'#243040',width*.46)
 }
 return {load,draw,station}
})()

const Sky = (() => {
 const pictures={},pi=Math.PI, tau=pi*2, blue='#88e9ff'
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
 function load(redraw){
   for(const [id,src] of Object.entries({sun:'../ay/sun.webp',earth:'../ay/earth.webp',moon:'../ay/moon.jpg',corona:'corona.webp'})){
    const img=new Image()
    img.onload=()=>{pictures[id]=img;redraw()}
    img.src=src
   }
 }
 function context(c) {
   const w=c.clientWidth,h=c.clientHeight,d=Math.min(2,window.devicePixelRatio||1)
   if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){
     c.width=Math.round(w*d);c.height=Math.round(h*d)
   }
   const ctx=c.getContext('2d')
   ctx.setTransform(d,0,0,d,0,0)
   ctx.clearRect(0,0,w,h)
   return {ctx,w,h}
 }
 function disk(c,x,y,r,color,border,weight=1){
   c.beginPath();c.arc(x,y,r,0,tau)
   if(color){c.fillStyle=color;c.fill()}
   if(border){c.lineWidth=weight;c.strokeStyle=border;c.stroke()}
 }
 function line(c,x,y,X,Y,color,width=1) {
   c.beginPath();c.moveTo(x,y);c.lineTo(X,Y)
   c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function glow(c,x,y,r,stops){
   const gradient=c.createRadialGradient(x,y,0,x,y,r)
   for(const [place,tone] of stops)gradient.addColorStop(place,tone)
   disk(c,x,y,r,gradient)
 }
 function photo(c,id,x,y,r){
   const k={sun:1.266,moon:1.067,earth:1.18,corona:2.679}[id]
   const im=pictures[id]
   if(im)c.drawImage(im,x-r*k,y-r*k,2*r*k,2*r*k)
 }
 function sun(c,x,y,r,small=false){
   c.save()
   glow(c,x,y,r*2.55,[[0,'#ffb225e0'],[.36,'#ff791894'],[.52,'#ff620c41'],[.79,'#ff680315'],[1,'#ff900000']])
   if(!small){
     // Fade the bright limb into space without revealing the texture edges.
     c.save();disk(c,x,y,r*1.17);c.clip()
     c.globalCompositeOperation='screen';c.globalAlpha=.59;photo(c,'sun',x,y,r);c.restore()
   }
   c.restore()
   c.save()
   disk(c,x,y,r,'#ff9517');c.clip();photo(c,'sun',x,y,r)
   c.globalCompositeOperation='screen';disk(c,x,y,r,small?'#ffad24ba':'#ff941fa6')
   glow(c,x,y,r,[[0,'#ffd55482'],[.93,'#ffba4a22'],[1,'#fff58799']])
   c.restore()
 }
 function globe(c,id,x,y,r,a=0,eclipse=null){
   c.save()
   if(id==='earth'){
     glow(c,x,y,r*1.48,[[0,'#297df6'],[.65,'#2e92ff88'],[.78,'#1169ea23'],[1,'#134bd900']])
   }
   disk(c,x,y,r,id==='earth'?'#346caf':'#cdc6b9');c.clip()
   photo(c,id,x,y,r)
   c.save()
   c.translate(x,y);c.rotate(a)
   const g=c.createLinearGradient(-r,0,r,0)
   ;[[0,'#050b1900'],[.36,'#01041216'],[.49,'#020a1f7a'],[.55,'#02071aec'],[1,'#050e21db']].forEach(s=>g.addColorStop(...s))
   disk(c,0,0,r,g)
   c.restore()
   if(eclipse){
     if(id==='moon')shadowOnMoon(c,x,y,r,eclipse)
     else {
       // Project each solar shadow interval onto the illuminated limb.
       const R=eclipse.earth.r,step=Math.PI/240
       c.lineWidth=Math.max(1.6,r*.058)
       for(let j=0;j<240;j++){
         const a=-Math.PI/2+j*step,mid=a+step/2,X=-R*Math.cos(mid),Y=R*Math.sin(mid)
         const margin=eclipse.outer.clearance(X,Y)
         if(margin<=0)continue
         const depth=Math.min(1,margin/Math.max(1,eclipse.outer.width(X)))
         c.strokeStyle='rgba(3,5,19,'+(.48+.5*depth)+')'
         c.beginPath();c.arc(x,y,r-c.lineWidth*.47,Math.PI+a,Math.PI+a+step*1.08);c.stroke()
       }
     }
   }
   glow(c,x,y,r,[[0,'#00000000'],[.85,'#01132a00'],[.98,id==='earth'?'#4dbaff42':'#c8ebff19'],[1,id==='earth'?'#a3e4ffb0':'#eaf6ff42']])
   c.restore();if(r>4)disk(c,x,y,r,null,id==='earth'?'#a4e5ffb0':'#e2e9f969',.95)
 }
 function shadowOnMoon(c,x,y,r,g){
   const k=r/g.moon.r, ru=g.umbra*k,rp=g.penumbra*k
   c.save();disk(c,x,y,r);c.clip()
   c.globalCompositeOperation='multiply'
   glow(c,x,y+g.y*k,rp,[[0,'#872910f3'],[ru/rp*.65,'#b54117f2'],[ru/rp*.92,'#e15d22e0'],[ru/rp,'#391f1acb'],[ru/rp+.045,'#2018229a'],[.73,'#17152954'],[1,'#10122200']])
   c.restore()
 }
 function text(c,word,x,y,size,color='#eff7ff',align='center'){
   c.save()
   c.fillStyle=color;c.font='600 '+size+'px Twin, sans-serif';c.textAlign=align;c.textBaseline='middle'
   c.shadowColor='#000';c.shadowBlur=5;c.shadowOffsetY=1.5;c.fillText(word,x,y);c.restore()
 }
 function handle(c,x,y,r,lo,hi,labelSize){
   const R=Math.max(r+7,16)
   c.save()
   c.setLineDash([4,6])
   if(y-R>lo)line(c,x,lo,x,y-R,'#99eaff8c',1.6)
   if(y+R<hi)line(c,x,y+R,x,hi,'#99eaff8c',1.6)
   c.restore()
   disk(c,x,y,R,null,blue,2)
   for(const d of [-1,1]){
     const Y=y+(R+11)*d
     if((Y<lo+5&&d<0)||(Y>hi-5&&d>0))continue
     line(c,x-7,Y-d*6,x,Y,blue,2.4);line(c,x,Y,x+7,Y-d*6,blue,2.4)
   }
   if(c.canvas.clientWidth<465)text(c,'Ay',x-R-4,y,labelSize,blue,'right')
   else text(c,'Ay',x-R-9,y,labelSize,blue,'right')
 }
 // True-scale view. Project the physical tangents in a single coordinate system.
 function rays(c,g,from,to,x0,center,base,k,mini){
   const left=x0+(from-center)/k,right=x0+(to-center)/k
   const X=x=>center+(x-x0)*k,Y=y=>base-y*k
   for(const outer of [true,false]){
     const {up,down}=outer?g.outer:g.inner
     const start=Math.max(left,(up.bx+down.bx)/2)
     if(start<right){
       // The signed width changes sign at the cone tip for an annular eclipse.
       const tip=(down.at(0)-up.at(0))/(up.m-down.m)
       const edges=tip>start&&tip<right?[start,tip,right]:[start,right]
       for(let i=1;i<edges.length;i++){
         const a=edges[i-1],b=edges[i]
         c.beginPath();c.moveTo(X(a),Y(up.at(a)));c.lineTo(X(b),Y(up.at(b)))
         c.lineTo(X(b),Y(down.at(b)));c.lineTo(X(a),Y(down.at(a)));c.closePath()
         c.fillStyle=outer?'#a4a3ce70':a>=tip?'#3b2d45':'#030516ed';c.fill()
       }
     }
     for(const l of [up,down]){
       const end=Math.min(right,l.bx)
       if(left<end)line(c,from,Y(l.at(left)),X(end),Y(l.at(end)),outer?'#ffda8666':'#ffdd9cb5',mini?.55:1.4)
       if(l.bx<right){
         const x=Math.max(left,l.bx)
         line(c,X(x),Y(l.at(x)),to,Y(l.at(right)),outer?'#e4d9ffc4':'#ccc4ff',mini?.5:1)
       }
     }
   }
 }
 // In teaching view the diagram interpolates between the physical shadow
 // cross-sections through the two bodies. Only the horizontal gap is shortened.
 function guideLight(c,g,cam,mini){
   const {sun,earth,moon,base,scale}=cam
   const a=g.far?earth:moon,b=g.far?moon:earth
   const plane=g.far?g.moon.x:-g.earth.r
   const endX=g.far?b.x:b.x-b.r
   for(const outer of [true,false]){
     const cone=outer?g.outer:g.inner
     const yTop=base-cone.up.at(plane)*scale,yBottom=base-cone.down.at(plane)*scale
     const A=a.y-a.r,B=a.y+a.r
     const edge=mini?.5:1.15
     const grad=c.createLinearGradient(a.x,0,endX,0)
     grad.addColorStop(0,outer?'#172341bb':'#02061ae8')
     grad.addColorStop(1,outer?'#263753bb':'#02051bec')
     c.fillStyle=grad;c.beginPath()
     c.moveTo(a.x,A);c.lineTo(endX,yTop);c.lineTo(endX,yBottom);c.lineTo(a.x,B);c.closePath();c.fill()
     line(c,a.x,A,endX,yTop,outer?'#bedcf4b8':'#a5afd6',edge)
     line(c,a.x,B,endX,yBottom,outer?'#bedcf4b8':'#a5afd6',edge)
     if(!g.far){
       // Continue the cone to the edge for off-axis observers.
       const farX=b.x+b.r,planeX=g.earth.r
       line(c,endX,yTop,farX,base-cone.up.at(planeX)*scale,outer?'#bedcf4b8':'#a5afd6',edge)
       line(c,endX,yBottom,farX,base-cone.down.at(planeX)*scale,outer?'#bedcf4b8':'#a5afd6',edge)
     }
   }
   // A compressed Sun cannot define the actual shadow tangents. Use separate
   // direction arrows so incoming rays never appear to bend at the occulter.
   const w=c.canvas.clientWidth
   for(const side of [-1,1]){
     const off=.56*sun.r*side,y=base+off
     const label=clamp(w*.029,14,25)
     const room=!mini&&!g.far&&Math.abs(y-a.y)<label*.84?label*1.6:0
     const start=sun.x+sun.r*.88,end=a.x-(g.far?a.r*.94:Math.max(a.r+15,24)+room)-w*.012
     const n=Math.min(7,(end-start)*.31)
     if(n<2)continue
     const color='#ffda82e6',thickness=mini?.9:1.8
     line(c,start,y,end,y,color,thickness)
     for(const d of [-1,1])line(c,end-n,y+d*n*.62,end,y,color,thickness)
   }
 }
 function dimension(c,g,cam,w,h){
   const {earth,moon,base,scale,z,q}=cam,wide=z>.92
   const span=wide?Eclipse.AU:g.d, size=clamp(w*.023,13,20)
   const middle=wide?(cam.sun.x+earth.x)/2:(moon.x+earth.x)/2
   // The ruler is the center distance, not the horizontal projection of
   // the separation when the Moon has a non-zero vertical offset.
   const length=span*scale,x1=middle-length/2,x2=middle+length/2
   const y=base+Math.min(h*.17,88)
   c.save()
   c.globalAlpha*=wide?clamp((z-.92)/.08,0,1):clamp((q-.9)*10,0,1)*Math.max(0,1-z*5)
   line(c,x1,y,x2,y,'#92d6f1',1.4)
   for(const x of [x1,x2])line(c,x,y-7,x,y+7,blue,2)
   if(!wide){
     const step=g.earth.r*2*scale
     for(let i=1;i*step<length;i++)line(c,x1+i*step,y-3,x1+i*step,y+3,'#84afcf',1)
   }
   text(c,Eclipse.km(span),middle,y+size*1.27,size,blue)
   c.restore()
 }
 function locator(c,b,word,x,y,label,color){
   const direction=y>b.y?1:-1
   line(c,b.x,b.y+direction*(b.r+4),x,y-direction*(label*.77),'#b3d7edaa',1)
   text(c,word,x,y,label,color)
 }
 function system(canvas,g,trace,blank=false,mini=false,slot=0,reveal=true,value=0){
   const {ctx:c,w,h}=context(canvas)
   if(!w||!h)return {}
   const cam=Camera.project(g,w,h,blank||mini?0:value,mini)
   const {moon,earth,sun:star,base,scale,q,z}=cam
   const label=clamp(w*.029,14,25),slots=[.465*w,.814*w]
   const t=1-q
   if(blank){
     sun(c,star.x,base,star.r)
     text(c,'Güneş',star.x,base+star.r+1.14*label,label)
     for(let i=0;i<2;i++){
       c.setLineDash(i===slot?[]:[8,6])
       disk(c,slots[i],base,Math.max(30,scale*g.earth.r*.82),i===slot?'#11668099':'#062642bd',blue,i===slot?3:1.5)
       c.setLineDash([]);text(c,String(i+1),slots[i],base,label*1.24,blue)
     }
     return {slots,base}
   }
   c.save();c.setLineDash([6,7]);line(c,0,base,w,base,'#b5daf657');c.restore()
   if(trace&&t>0){
     c.save();c.globalAlpha=t*t
     guideLight(c,g,cam,mini);c.restore()
   }
   if(trace&&q>.97&&z<.22){
     c.save();c.globalAlpha=Math.min(1,(q-.97)/.03)*(1-z/.22)
     rays(c,g,0,Math.max(earth.x,moon.x),0,earth.x,base,scale,mini);c.restore()
   }
   if(star.x+star.r*2.6>0)sun(c,star.x,base,star.r)
   for(const [p,id] of [[earth,'earth'],[moon,'moon']]){
     const isMoon=id==='moon'
     if(p.r<.85)disk(c,p.x,p.y,p.r,isMoon?'#e0d8ce':'#6ccaff')
     else globe(c,id,p.x,p.y,p.r,isMoon?Math.atan2(-g.y,g.moon.x-g.sun.x):0,isMoon===g.far&&reveal?g:null)
   }
   if(!mini&&t>0){
     c.save();c.globalAlpha=t*t
     text(c,'Güneş',star.x,base+star.r+label*1.22,label)
     text(c,'Dünya',earth.x,base+earth.r+label*1.30,label)
     if(reveal){
       const ox=earth.x+g.observer*scale
       const oy=base-g.eye*scale
       disk(c,ox,oy,7,'#06182c',blue,2.5);disk(c,ox,oy,2.9,'#fff')
     }
     handle(c,moon.x,moon.y,moon.r,base-Eclipse.limit*scale,base+Eclipse.limit*scale,label)
     c.restore()
   }
   if(q>.36){
     c.save();c.globalAlpha=Math.min(1,(q-.36)/.64)
     const f=clamp(w*.026,14,23),lift=Math.min(h*.165,74)
     const left=1-Math.min(1,z*4)
     if(left>0){
       c.save();c.globalAlpha*=left
       const mid=(moon.x+earth.x)/2
       text(c,'Güneş ışığı',mid,base-28,f*.86,'#ffdc8f')
       for(let j=-1;j<=1;j++){
         const x=mid+j*w*.078,d=w*.026
         line(c,x-d,base,x+d,base,'#ffd887',1.8)
         for(const y of [-4,4])line(c,x+d-6,base+y,x+d,base,'#ffd887',1.8)
       }
       c.restore()
     }
     const center=(moon.x+earth.x)/2
     const shift=Math.min(62,w*.13),sign=earth.x>moon.x?1:-1
     const ex=clamp(sign>0?Math.max(earth.x,center+shift):Math.min(earth.x,center-shift),35,w-35)
     const mx=clamp(sign>0?Math.min(moon.x,center-shift):Math.max(moon.x,center+shift),26,w-26)
     locator(c,earth,'Dünya',ex,base-lift,f,'#f1f8ff')
     locator(c,moon,'Ay',mx,base-lift,f,blue)
     if(star.x>0&&q===1)locator(c,star,'Güneş',Math.max(34,star.x),base-lift,f,'#ffdc8f')
     if(q>.90)dimension(c,g,cam,w,h)
     c.restore()
   }
   return {slots,base,scale,mx:moon.x,my:moon.y}
 }
 // Independent continuous windows with no cuts. Symbols are never clamped to
 // a minimum pixel radius. Thin label lines locate unresolved objects.
 function ruler(canvas,g,mode){
   const {ctx:c,w,h}=context(canvas)
   if(!w||!h)return
   const font=clamp(w*.022,12,18),base=h*.5
   const bodies=[g.sun,g.earth,g.moon],names=['Güneş','Dünya','Ay']
   const sizes=mode==='sizes',all=mode==='all'
   const k=sizes?Math.min(.21*w,.40*h)/g.sun.r:all?.78*w/Eclipse.AU:.72*w/g.d
   const mid=all?w*.89:w*(g.far?.14:.86)
   const start=all?0:sizes?0:1
   if(!sizes){
     c.setLineDash([3,5]);line(c,0,base,w,base,'#87c4ff8c');c.setLineDash([])
   }
   for(let j=start;j<3;j++){
     const p=Eclipse.project(bodies[j],0,mid,base,k)
     if(sizes){p.x=w*[.26,.613,.875][j];p.y=base}
     if(j===0)sun(c,p.x,p.y,p.r)
     else if(p.r>3)globe(c,j===1?'earth':'moon',p.x,p.y,p.r)
     else disk(c,p.x,p.y,p.r,j===1?'#93d1ff':'#f6eadb')
     if(sizes&&j===0){text(c,names[j],p.x,base,font);continue}
     const sign=j===2?1:-1
     const tx=clamp(p.x,36,w-36)
     line(c,p.x,p.y+sign*(p.r+3),tx,base+sign*(h*.31-font),'#a5c6dd96',1)
     text(c,names[j],tx,base+sign*h*.32,font,j===0?'#ffd276':blue)
   }
   if(!sizes)text(c,Eclipse.km(all?Eclipse.AU:g.d),w*.5,h*.8,font,'#fff')
 }
 function view(canvas,g,mini=false,rim=null){
   const {ctx:c,w,h}=context(canvas)
   const stack=!mini&&matchMedia('(max-width:800px) and (orientation:portrait),(max-width:720px)').matches
   const x=stack?w*.226:w*.5,y=mini?h*.5:stack?h*.564:h*.462
   const r=(g.far?g.ratio:1)*(mini?Math.min(w,h)*.35:stack?Math.min(w*.166,h*.285):Math.min(w*.269,h*.207))
   if(r<=0)return
   if(g.far) {
     glow(c,x,y,r*1.65,[[0,'#e6f4ff33'],[.62,g.kind==='total'?'#fc6c1915':'#ccdbff1d'],[1,'#ccdfff00']])
     c.save();disk(c,x,y,r,'#ebf3fb');c.clip();photo(c,'moon',x,y,r);shadowOnMoon(c,x,y,r,g);c.restore()
     disk(c,x,y,r,null,'#fdedda65')
   } else {
     const off=g.shift*r
     if(g.kind==='total'){
       c.save();photo(c,'corona',x,y-off,r*g.ratio)
       c.globalCompositeOperation='destination-in'
       glow(c,x,y-off,r*g.ratio*2.62,[[0,'#fff'],[.50,'#fff'],[.79,'#ffffff75'],[1,'#ffffff00']])
       c.restore();disk(c,x,y-off,r*g.ratio,'#02050d','#fff1cb',1.5)
     }else{
       sun(c,x,y,r,true)
       // The foreground body is visible only against the Sun and its glow.
       c.save();disk(c,x,y,r);c.clip();disk(c,x,y-off,r*g.ratio,'#03091a');c.restore()
     }
     if(rim){c.save();c.setLineDash([5,4]);disk(c,x,y-rim.shift*r,r*rim.ratio,null,'#59f9e1',2);c.restore()}
   }
 }
 return {load,system,view,ruler}
})()

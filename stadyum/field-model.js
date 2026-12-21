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

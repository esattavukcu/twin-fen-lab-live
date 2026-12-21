'use strict'
// Grams, cubic centimetres and centimetres. z is the depth of the lowest point.
// The cube and its attached object stay upright. No water is trapped around them.
const PierPhysics=(()=>{
 const rho=.917, water=1, loads={
  stone:{name:'Çakıl',img:'cakil',m:20,v:8,aspect:.84},
  steel:{name:'Çelik bilye',img:'bilye',m:62.4,v:8,aspect:1},
  cork:{name:'Mantar',img:'mantar',m:2,v:8,aspect:1.2}
 }
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
 for(const [id,l] of Object.entries(loads)){
  // Oblate spheroid, sphere or vertical cylinder, respectively.
  l.w=Math.cbrt((id==='cork'?4:6)*l.v/(Math.PI*l.aspect));l.h=l.w*l.aspect
  l.wet=z=>{const f=clamp(z/l.h);return l.v*(id==='cork'?f:f*f*(3-2*f))}
 }
 function shape(q,grams=q.ice){
  const l=loads[q.obj],inside=grams>0&&q.mode==='in'&&!!l
  const iceVolume=grams/rho,voidV=q.air?iceVolume/9:0
  const v=iceVolume+voidV+(l?l.v:0),m=grams+(l?l.m:0)
  if(!v)return null
  const cube=iceVolume+voidV+(inside?l.v:0),side=Math.cbrt(cube)
  const height=side+(l&&!inside?l.h:0)
  function wet(z){return side*side*clamp(z,0,side)+(l&&!inside?l.wet(z-side):0)}
  const dens=m/v,sink=dens>water
  let lo=0,hi=height
  if(!sink)for(let i=0;i<44;i++){
   const z=(lo+hi)*.5
   if(wet(z)*water<m)lo=z
   else hi=z
  }
  return {m,v,dens,height,iceVolume,voidV,side,l,inside,wet,sink,equilibrium:hi,ratio:Math.min(1,dens/water)}
 }
 // Semi-implicit momentum integration. Drag represents dissipative losses.
 // z follows the bottom of the body. The floor carries any remaining weight.
 function move(b,s,floor,step){
  const f=clamp(s.wet(b.z)/s.v)
  const acc=981*(1-f*water/s.dens)
  b.v=(b.v+step*acc)/(1+step*(.12+f*(13+.68*Math.abs(b.v))))
  b.z+=step*b.v
  if(b.z>floor){b.z=floor;b.v=0}
  const target=s.sink?floor:s.equilibrium
  if(Math.abs(b.z-target)<.004&&Math.abs(b.v)<.075){b.z=target;b.v=0}
 }
 function valid(q){
  return !!q&&(q.ice===0||Number.isInteger(q.ice)&&q.ice>=100&&q.ice<=300&&q.ice%5===0)&&typeof q.air==='boolean'&&
   (q.obj===''||Object.hasOwn(loads,q.obj))&&['in','on','alone'].includes(q.mode)&&
   (q.ice>0?q.mode!=='alone':q.mode==='alone'&&!q.air)
 }
 return {shape,loads,clamp,move,valid,rho}
})()
if(typeof module!=='undefined')module.exports=PierPhysics

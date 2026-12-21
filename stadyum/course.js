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

'use strict'
const Ayna=(()=>{
 const rad=x=>x*Math.PI/180,polar=(a,r)=>[Math.sin(rad(a))*r,-Math.cos(rad(a))*r]
 const angle=(x,y)=>Math.round(Math.atan2(x,-y)*180/Math.PI)
 const base=()=>({a:-38,r:0,guess:null,mode:1,reveal:false,scale:true,star:52})
 function ray(s){
  const out=2*s.r-s.a
  return {out,inc:Math.abs(s.a-s.r),ref:Math.abs(out-s.r),distance:Math.abs(out-s.star),hit:s.mode===2&&Math.abs(out-s.star)<=4}
 }
 function bound(v,lo,hi){return Math.max(lo,Math.min(hi,Math.round(v)))}
 function move(s,k,v){
  const n={...s,[k]:k==='r'?bound(v,-12,12):k==='star'?bound(v,22,65):k==='guess'?bound(v,Math.max(-86,s.r-87),Math.min(86,s.r+87)):bound(v,-60,s.mode===2?-15:60)}
  if(s.mode===2)n.reveal=false
  if(s.mode===1){
   if(k!=='guess')n.guess=null
   n.reveal=false
  }
  return n
 }
 function arrange(w,h){
  const x=w/2,y=h*.736,S=Math.min(h,w*.71)
  const point=(a,r)=>{const [u,v]=polar(a,S*r);return [x+u,y+v]}
  return {x,y,S,point}
 }
 return {rad,polar,angle,base,ray,bound,move,arrange}
})()
if(typeof module!=='undefined')module.exports=Ayna

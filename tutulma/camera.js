// A camera is separate from the eclipse solver. 0 = teaching view, 1 = the
// Earth/Moon pair, 2 = the whole system. Both physical views share one
// isotropic map for all bodies. No minimum pixel sizes for unresolved disks.
const Camera=(()=>{
 const physics=typeof module!=='undefined'?require('./geometry.js'):Eclipse
 const mix=(a,b,t)=>a+(b-a)*t
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
 const smooth=t=>t*t*(3-2*t)
 function sample(from,to,elapsed,reduce=false){
   const duration=1250*Math.max(.3,Math.abs(to-from))
   if(reduce||elapsed>=duration||from===to)return to
   return mix(from,to,smooth(clamp(elapsed/duration,0,1)))
 }
 function project(g,w,h,value,mini=false){
   const q=clamp(value,0,1),z=clamp(value-1,0,1)
   const base=h*(mini?.50:.521)
   const near=Math.min(w/45300,(mini?h*.85:Math.max(h-158,h*.5))/26800)
   const pair=.747*w/405500
   const wide=.79*w/physics.AU
   const scale=q<1?near*Math.pow(pair/near,q):pair*Math.pow(wide/pair,z)
   // Recenter smoothly on Earth as the camera widens to include the Sun.
   const earthX=mix(w*(g.far?.465:.814),mix(.525*w-g.moon.x*(q<1?pair:scale)/2,.895*w,z),q)
   const earth=physics.project(g.earth,0,earthX,base,scale)
   const moon=physics.project(g.moon,0,earthX,base,scale)
   const sun=physics.project(g.sun,0,earthX,base,scale)
   if(q<1){
     moon.x=mix(w*(g.far?.814:.465),.525*w+g.moon.x*pair/2,q)
     // Move the stylized Sun beyond the frame before restoring its physical coordinates.
     const t=smooth(clamp(q/.8,0,1))
     sun.x=w*(.155-.56*t)
     sun.r=Math.min(w*.132,h*.205)*(1-.68*t)
   }
   return {sun,earth,moon,base,scale,q,z}
 }
 return {project,sample}
})()
if(typeof module!=='undefined')module.exports=Camera

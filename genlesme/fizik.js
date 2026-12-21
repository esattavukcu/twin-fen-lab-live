'use strict'
const Halka=(()=>{
 const materials=['Pirinç','Çelik','Alüminyum','Bakır','Demir'],alpha=[19,12,23,17,12]
 const initial=()=>({m:0,t:20,ball:20,gap:12,weather:55})
 function ring(s){
  // Diameters in millionths of a millimetre, to avoid an ambiguous contact test.
  const factor=1000000+alpha[s.m]*(s.t-20)
  const bore=50*factor,sphere=(50000+(s.offset??60))*(1000000+12*(s.ball-20))/1000
  const delta=(bore-sphere)/1e6
  let digits=3
  while(digits<6&&Math.abs(delta)>1e-10&&Math.abs(delta)<.5*10**(-digits))digits++
  while(digits<6&&Math.abs(delta)>1e-10&&(bore/1e6).toFixed(digits)===(sphere/1e6).toFixed(digits))digits++
  return {digits,inner:bore/1e6,outer:70*factor/1e6,ball:sphere/1e6,delta,clear:delta>1e-10,contact:Math.abs(delta)<1e-10}
 }
 function position(s,u){
  const r=ring(s),k=3.3,radius=k*r.ball/2,bore=k*r.inner/2,outer=k*r.outer/2
  const h=Math.sqrt(Math.max(0,radius*radius-bore*bore))
  const bottom=r.clear?437-radius:262-h*Math.sqrt(1-.2**2)
  return {radius,bore,outer,y:Math.min(bottom,108+292*u*u),bottom}
 }
 function rail(s,u=1){
  const temp=20+(s.weather-20)*u
  // Two 10 m segments, fixed at the remote ends. Only free movement up to contact.
  const raw=s.gap-2*10000*12e-6*(temp-20)
  const gap=Math.max(0,raw)
  return {temp,gap,touch:gap===0,trend:gap<s.gap?'Daralır':gap>s.gap?'Genişler':'Değişmez'}
 }
 return {materials,alpha,initial,ring,position,rail}
})()
if(typeof module!=='undefined')module.exports=Halka

'use strict'
const Lens=(()=>{
 const fresh=()=>({mode:0,type:1,f:20,z:9,x:494,y:283,screen:29,show:true,n:3,width:3,extensions:false})
 // Eye is aligned with the optical centre, 36 cm from the plane of the samples.
 function angular(s){
  if(s.z<0||s.z>12||s.f<15)throw RangeError()
  return 1/(1-s.type*s.z*(36-s.z)/(36*s.f))
 }
 function at(s,x,y){return y*(1-s.type*x/s.f)}
 function rays(s){
  const end=s.show?s.screen:41,list=[]
  for(let j=0;j<s.n;j++){
   const h=s.width*(2*j/(s.n-1)-1)
   list.push({h,end,y:at(s,end,h)})
  }
  return list
 }
 function result(s){
  if(!s.mode)return !s.type?'Doğrudan bakış':s.z===0?'Yüzeye bitişik · Aynı görünür boy':s.type===1?'Düz ve daha büyük':'Düz ve daha küçük'
  if(!s.type)return 'Demet paralel kaldı.'
  if(s.type<0)return 'Işınlar birbirinden uzaklaşıyor.'
  if(!s.show)return 'Işınlar kesişip ayrılıyor.'
  return s.screen<s.f?'Işınlar birbirine yaklaşıyor.':s.screen===s.f?'Işınlar perdede birleşti.':'Işınlar perdeye gelmeden kesişti.'
 }
 return {fresh,angular,at,rays,result}
})()
if(typeof module!=='undefined')module.exports=Lens

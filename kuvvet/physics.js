// Signed SI quantities. The cart's center is at the origin at release.
// Ideal track, zero drag, no rolling resistance or rotational inertia.
const Track=(()=>{
 const mass=8, duration=4
 // Both chassis have equal empty mass. Loads are secured to the flatbed.
 function massOf({vehicle='car',cargo=[]}){
  if(!['truck','car'].includes(vehicle)||!Array.isArray(cargo)||cargo.length>(vehicle==='truck'?2:0)||!cargo.every(v=>v===2||v===4))throw new RangeError('Araç veya yük')
  return mass+(cargo[0]||0)+(cargo[1]||0)
 }
 function forces({a,b,balanced}){
  const sum=a+b,c=balanced?-sum:0
  return {sum,c,net:sum+c}
 }
 function reading(setup,t){
  if(!(t>=0 && t<=duration))throw new RangeError('Süre')
  const {net}=forces(setup),a=net/massOf(setup),v=setup.start
  return {t,x:v*t+a*t*t/2,v:v+a*t,a}
 }
 function rows(setup){return [0,1,2,3,4].map(t=>reading(setup,t))}
 function summary(s){
  const {net}=forces(s)
  if(!net)return s.start?'Sabit hızla ilerledi.':'Durgun kaldı.'
  if(!s.start||s.start*net>0)return (net>0?'Sağa':'Sola')+' doğru hızlandı.'
  const t=-s.start*massOf(s)/net
  if(t<duration)return 'Yavaşladı, durdu ve yön değiştirdi.'
  if(t===duration)return 'Yavaşladı ve 4. saniyede durdu.'
  return 'Dört saniye boyunca yavaşladı.'
 }
 function motion(s){
   const a=forces(s).net/massOf(s),end=reading(s,duration).x
   const stop=s.start*a<0?-s.start/a:Infinity
   if(stop>duration)return {stop:null,length:Math.abs(end)}
   const x=s.start*stop/2
   return {stop,x,length:Math.abs(x)+Math.abs(end-x)}
 }
 return {forces,reading,rows,summary,duration,mass,massOf,motion}
})()
if(typeof module!=='undefined')module.exports=Track


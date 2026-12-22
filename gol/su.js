'use strict'
// 0 °C; atmospheric pressure; a mixture contains a specified frozen mass fraction.
// Adopted rounded classroom densities in grams per cubic centimetre.
const Water=(()=>{
 const liquid=1,solid=.917
 function sample(mass,frozen){
  if(!Number.isFinite(mass)||mass<=0||!Number.isFinite(frozen)||frozen<0||frozen>1)throw new RangeError('Numune')
  const waterV=mass*(1-frozen)/liquid,iceV=mass*frozen/solid
  return {mass,frozen,waterV,iceV,volume:waterV+iceV,density:mass/(waterV+iceV)}
 }
 // Six stages of an illustrative deep freshwater lake. Depth is in metres below
 // the upper edge of liquid water. Interpolate only between illustrative probes.
 const stages=[
  {name:'Sonbahar',temps:[8,7,6,5,4],ice:0},
  {name:'Karışım',temps:[4,4,4,4,4],ice:0},
  {name:'Soğuma',temps:[1,2.5,3.5,4,4],ice:0},
  {name:'Donma eşiği',temps:[0,1.5,3,4,4],ice:0},
  {name:'İlk buz',temps:[0,1,2.5,3.5,4],ice:5},
  {name:'Kış',temps:[0,.8,2,3.3,4],ice:10}
 ]
 function profile(surface,d){return 4+(surface-4)*(1-d/8)**7}
 for(const s of stages)s.temps=s.temps.map((_,i)=>profile(s.temps[0],i*2))
 function temperature(stage,depth){
  if(!stages[stage]||depth<0||depth>8||!Number.isFinite(depth))throw new RangeError('Derinlik')
  const levels=stages[stage].temps,i=Math.floor(depth/2)
  return profile(levels[0],depth)
 }
 return {profile,sample,stages,temperature,submerged:solid/liquid,solid,liquid}
})()
if(typeof module!=='undefined')module.exports=Water

// y is how far the bottom of a cube lies below the undisturbed surface,
// in edge lengths. Buoyancy is proportional to submerged volume. Damping
// is illustrative; neither waves nor the duration of melting are modelled.
function floatPath(mass,start=-.26){
 const size=Math.cbrt(mass/Water.solid)/100,dt=1/240,path=[]
 let y=start,v=0
 for(let i=0;i<=960;i++){
  path.push(y)
  const wet=Math.min(1,Math.max(0,y))
  v+=(9.81/size*(1-wet/Water.submerged)-14*wet*v)*dt
  y+=v*dt
 }
 return path
}
if(typeof module!=='undefined')module.exports.floatPath=floatPath

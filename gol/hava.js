'use strict'
// Lumped heat budget per square metre of a deep freshwater lake.
// The area under the anomaly (1-d/8)^7 over 0..8 m is exactly 1 m.
// This schematic profile is not a circulation model. The lower boundary is 4 °C.
// In the ice phase the water profile stays fixed. Ice heat storage, water-side
// flux, snow, shortwave radiation, wind variations and freeboard are neglected.
const Climate=(()=>{
 const conductance=15, thermal=2.2, capacity=1000*4186, fusion=917*334000
 const tau=capacity/conductance, a=thermal/conductance
 const limit=30*24
 function start(air=-8){
  if(!Number.isInteger(air)||air< -20||air>20)throw new RangeError('Hava sıcaklığı')
  return {air,hours:0,surface:4,ice:0,first:null}
 }
 function step(state,hours){
  const {air}=state
  if(!Number.isInteger(hours)||hours<0||!Number.isInteger(air)||Math.abs(air)>20)throw new RangeError('Zaman veya hava sıcaklığı')
  const end=Math.min(limit,state.hours+hours)
  let first=state.first??null
  let t=(end-state.hours)*3600,water=state.surface,ice=state.ice
  if(t<=0)return {...state}
  if(ice>0&&air>0){
   // Surface melt consumes energy before water warms.
   const toMelt=ice*fusion/(conductance*air)
   if(t<toMelt){ice-=t*conductance*air/fusion;t=0}
   else{ice=0;t-=toMelt}
  }
  if(t>0&&!ice){
   // Newton cooling. Integrate to the first freezing instant, then use
   // the remaining energy for phase change; there is no supercooling.
   const toZero=air<0?tau*Math.log1p(water/(-air)):Infinity
   if(t<toZero){water=air+(water-air)*Math.exp(-t/tau);t=0}
   else{water=0;t-=toZero}
  }
  if(t>0&&air<0){
   // First hourly sample with ice, including when skipping to a day boundary.
   if(first===null)first=Math.min(end,1+Math.floor(end-t/3600))
   // Quasi-steady Stefan growth, with air and ice resistances in series.
   ice=Math.sqrt((a+ice)**2-2*thermal*air*t/fusion)-a
  }
  return {air,hours:end,first,surface:Math.max(0,water),ice:Math.max(0,ice)}
 }
 function temperature(state,d){
  if(!Number.isFinite(d)||d<0||d>8)throw new RangeError('Derinlik')
  if(d===0)return state.surface
  return (typeof module==='undefined'?Water:require('./su.js')).profile(state.surface,d)
 }
 function replay(sample,at){
  if(!Number.isInteger(at)||at<0||at>sample.hours)throw new RangeError('Ölçüm aralığı')
  const log=JSON.parse(sample.history)
  let state=start(log.length?log[0].air:sample.air)
  for(const change of log){
   if(change.at>at)break
   state=step(state,change.at-state.hours)
   state.air=change.air
  }
  return step(state,at-state.hours)
 }
 return {start,step,temperature,limit,replay}
})()
if(typeof module!=='undefined')module.exports=Climate

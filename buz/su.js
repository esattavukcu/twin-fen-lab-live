'use strict'
const Durak=(F=>{
 const {q}=F.sample(0)
 function sample(material=0){
  return {m:0,h:[0,q[2]+20*4.18,q[5]][material],sign:material===2?-1:1,g:25,w:250,t:0}
 }
 function detail(s){
  const a=F.read(0,s.h,s.sign)
  const parts=[a.ice,a.water,a.gas]
  const labels=['Buz','Su','Su buharı']
  const phase=parts.includes(1)?labels[parts.indexOf(1)]:a.phase
  return {...a,phase:s.mixed&&a.ice&&a.water?'Buz + su':phase,parts}
 }
 function floating(ice,water){
  const side=Math.cbrt(ice),level=water>0?51*(water+ice):0
  const below=51*side
  return {side,level,height:below/.917,base:Math.max(0,level-below)}
 }
 function step(s,dt){
  const r=F.advance(s,dt,false)
  return {...s,h:r.h,t:r.t,mixed:false}
 }
 function stop(s){
  const targets=[q[0],q[1],q[1]+83.5,q[1]+167,q[1]+250.5,q[2],q[2]+83.6,q[2]+209,q[3],q[3]+564,q[3]+1128,q[3]+1692,q[4],q[5]]
  const z=targets.sort((a,b)=>(a-b)*s.sign).find(x=>(x-s.h)*s.sign>1e-8)
  return z==null?0:Math.abs(z-s.h)*s.g/s.w
 }
 function windowTest(t,wet){
  const solid=t<0
  return {t,wet,phase:solid?(wet?'Kırağılaşma':'Süblimleşme'):(wet?'Yoğuşma':'Buharlaşma'),from:wet?'Gaz':solid?'Katı':'Sıvı',to:wet?(solid?'Katı':'Sıvı'):'Gaz',heat:wet?'Isı verir':'Isı alır',file:solid?'kiragi':'su'}
 }
 function transition(a,b){
  if(Math.abs(b.h-a.h)<1e-8)return ''
  const mid=detail({...a,sign:b.h>a.h?1:-1,h:(a.h+b.h)/2})
  const up=b.h>a.h
  if(mid.i===1)return up?'Katı → Sıvı · Erime':'Sıvı → Katı · Donma'
  if(mid.i===3)return up?'Sıvı → Gaz · Kaynama':'Gaz → Sıvı · Yoğuşma'
  return mid.phase+(up?' ısınıyor':' soğuyor')
 }
 function addIce(s){
  if(s.g+5>35||s.h<=q[1]||s.h>q[3])return null
  return {...s,g:s.g+5,h:(s.g*s.h+5*q[1])/(s.g+5),mixed:true}
 }
 return {addIce,floating,sample,step,detail,stop,windowTest,transition}
})(typeof module!=='undefined'?require('../hal/enerji.js'):Faz)
if(typeof module!=='undefined')module.exports=Durak

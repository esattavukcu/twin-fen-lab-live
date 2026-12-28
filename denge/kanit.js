'use strict'
// Rebuild observations from the actions, including notebooks made with the original three glasses.
const Kanit = ((water)=>{
 const mixed=q=>q.m>0&&q.blue>1e-8&&q.m-q.blue>1e-8
 const source=q=>!q.m||mixed(q)?null:q.blue>q.m/2?0:2
 const art=t=>t==null?0:t<25-1e-9?1:t<45-1e-9?2:3
 function trace(r){
  let jars=water.initial(r.s),first=[null,null,null],known=[null,null,null],events=[],readings=[],last=null
  const byJar=[null,null,null]
  for(let [idx,o] of r.record.entries()){
   if(o.kind==='probe'){
    const q=jars[o.i],src=source(q)
    if(!q.m)continue
    known[o.i]=o.temperature
    if(!events.length&&src!=null&&first[src]==null)first[src]=o.temperature
    if(mixed(q)){
     const measurement={...o,blue:q.blue,idx}
     readings.push(measurement)
     const event=byJar[o.i]
     if(event){event.read=measurement;if(event===events[events.length-1])last=event}
    }
   }else if(o.kind==='pour'){
    last=null
    const {i,j,n}=o,after=water.transfer(jars,i,j,n)
    if(jars[j].m && mixed(after[j])){
     const from=source(jars[i]),into=source(jars[j])
     last={idx,i,j,n,m:jars[j].m,blue:after[j].blue,
      t1:water.temp(jars[i]),t2:water.temp(jars[j]),end:water.temp(after[j]),
      seen1:known[i]??first[from],seen2:known[j]??first[into],from,into,read:null}
     events.push(last);byJar[j]=last
    }else if(!jars[j].m)byJar[j]=byJar[i]
    known[j]=jars[j].m?null:known[i]
    if(!after[i].m){known[i]=null;byJar[i]=null}
    jars=after
   }
  }
  return {first,events,readings,last,result:last?.read||null}
 }
 // A normalized path in energy exchanged, not elapsed seconds. Both sides
 // approach their common equilibrium and exchange equal amounts of energy.
 function model(event,p){
  const {t1,t2,end}=event,f=water.clamp(p)
  const a=t1+(end-t1)*f,b=t2+(end-t2)*f
  return {a,b,sign:Math.abs(t1-t2)<1e-8||f===1?0:Math.sign(t1-t2)}
 }
 return {mixed,source,trace,model,art}
})(typeof module!=='undefined'?require('./su.js'):Su)
if(typeof module!=='undefined')module.exports=Kanit

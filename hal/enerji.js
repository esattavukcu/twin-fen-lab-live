'use strict'
const Faz=(()=>{
 // Specific enthalpy (J/g) at constant 1 atm. Average heat capacities over each interval.
 const data=[['Saf su',0,100,2.1,4.18,2,334,2256],['Etanol',-114,78.4,1.45,2.44,1.43,109,837]]
 function sample(m){
  const [name,melt,boil,solid,liquid,gas,fusion,vap]=data[m]
  const q=[0,15*solid,15*solid+fusion,15*solid+fusion+liquid*(boil-melt)]
  q.push(q[3]+vap,q[3]+vap+gas*15)
  return {name,q,temp:[melt-15,melt,melt,boil,boil,boil+15],middle:[(q[1]+q[2])/2,(q[3]+q[4])/2]}
 }
 function read(m,h,sign){
  const {temp,q}=sample(m)
  const u=Math.max(0,Math.min(q[5],h))
  let i=0
  while(i<4&&(u>q[i+1]||(sign===1&&u===q[i+1])))i++
  const f=(u-q[i])/(q[i+1]-q[i])
  const ice=i===0?1:i===1?1-f:0,gas=i===4?1:i===3?f:0
  return {temp:temp[i]+f*(temp[i+1]-temp[i]),phase:['Katı',sign===1?'Erime':'Donma','Sıvı',sign===1?'Kaynama':'Yoğuşma','Gaz'][i],ice,water:Math.max(0,1-ice-gas),gas,i}
 }
 // Keep the checkpoint fixed across frames, speed changes and manual pauses.
 // If the ordinary midpoint is behind us, sample halfway to the next boundary.
 function reversal(m,h,sign){
  const {q,middle}=sample(m)
  for(const [j,i] of [[0,1],[1,3]]){
   if(h<=q[i]||h>=q[i+1]||(middle[j]-h)*sign>1e-9)continue
   return (h+q[sign>0?i+1:i])/2
  }
  return null
 }
 function advance(d,seconds,pause){
  const {q,middle}=sample(d.m),s=d.sign
  if(pause&&Number.isFinite(d.checkpoint))middle.push(d.checkpoint)
  const knots=[...q,...middle].sort((a,b)=>(a-b)*s).filter(v=>(v-d.h)*s>1e-9)
  const points=[],rate=s*d.w/d.g
  let h=d.h,t=d.t,hold=false
  const target=d.h+rate*Math.max(0,seconds)
  for(const v of knots){
   if((v-target)*s>1e-9)break
   h=v;t=d.t+(h-d.h)/rate
   points.push({h,t})
   if(pause&&middle.includes(v)){hold=true;break}
  }
  const limit=s===1?q[5]:0
  if(!hold&&h!==limit&&(target-h)*s>1e-9){h=target;t=d.t+seconds}
  return {h,t,points,hold,end:h===limit}
 }
 function observation(d){
  const f=read(d.m,d.h,d.sign)
  const transition=f.i===1||f.i===3
  const pending=(d.applied!==d.sign||d.w!==d.power)&&(transition||d.t>0)
  if(transition){
   const other=f.i===1?f.ice:f.gas
   if(other<1e-9||f.water<1e-9){
    f.phase=other<1e-9?'Sıvı':f.i===1?'Katı':'Gaz'
    f.i=other<1e-9?2:f.i===1?0:4
   }else if(pending)f.phase=f.i===1?'Katı ve sıvı':'Sıvı ve gaz'
  }
  return {...f,pending}
 }
 function compare(a,b){
  if(![1,3].includes(a.i)||![1,3].includes(b.i))return 'Geçiş sıcaklığını karşılaştırmak için iki hâlin bir arada olduğu yatay bölümlerden ölçüm seç.'
  const changes=['m','w','g'].filter(k=>a[k]!==b[k])
  if(a.phase!==b.phase){
   if(a.m===b.m&&a.i===1&&b.i===1)return 'Aynı saf madde erirken ve donarken hangi sıcaklıkları ölçtün?'
   return 'Önce aynı hâl değişimini iki ayrı deneyde gözle.'
  }
  if(changes.length>1)return 'Birden çok koşul farklı. Diğerlerini eşitle ve yeniden ölç.'
  if(!changes.length){
   const share=o=>Number.isFinite(o.ice+o.gas)?(1000-Math.round(o.ice*1000)-Math.round(o.gas*1000))/10:Math.round(o.water*1000)/10,x=share(a),y=share(b)
   if(!Number.isFinite(x+y))return 'Aynı geçişte iki hâlin oranlarını karşılaştır.'
   if(x===y&&(x===0||x===100)&&Math.abs(a.water-b.water)>1e-9)return 'Uç noktaya çok yakın iki ölçüm. Daha uzak iki an seç.'
   if(x===y)return 'Sıvı yüzdeleri aynı görünüyor. Eğrinin aynı yatay bölümünden başka bir an seç.'
   return 'Sıvı oranları %'+x.toLocaleString('tr-TR')+' ve %'+y.toLocaleString('tr-TR')+' · İki ölçüm de '+String(a.temp).replace('.',',')+' °C. Aktarılan enerji neyi değiştirdi?'
  }
  if(changes[0]==='m')return 'Madde değişti. Geçiş sıcaklığı da değişti mi?'
  return (changes[0]==='g'?'Kütle':'Güç')+' farklı. Sıcaklık aynı mı? Süreyi kıyaslarken aynı başlangıçtan ilerle.'
 }
 return {sample,read,advance,compare,observation,reversal}
})()
if(typeof module!=='undefined')module.exports=Faz

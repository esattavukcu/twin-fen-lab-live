'use strict'
const Iz=(()=>{
 const media=['Buz','Sıkı kar','Pütürlü mat','Hava','Su']
 const start=()=>({m:0,v:6,w:1})
 const valid=c=>c&&Number.isInteger(c.m)&&c.m>=0&&c.m<5&&Number.isFinite(c.v)&&c.v>=2&&c.v<=8&&[1,2].includes(c.w)&&(c.pad==null||c.m<2&&Number.isInteger(c.pad)&&c.pad>=0&&[3,6,9].includes(c.span??6)&&c.pad<=40-(c.span??6))
 // Travel across each surface with a continuous speed at the boundary.
 function coast(c,t){
  const base=[.8,1.6,3.2][c.m]
  let x=0,v=c.v,total=0
  for(const [edge,a] of c.pad==null?[[Infinity,base]]:[[c.pad,base],[c.pad+(c.span??6),3.2],[Infinity,base]]){
   const exit=Math.sqrt(Math.max(0,v*v-2*a*(edge-x))),dt=(v-exit)/a
   if(t<dt)return {x:x+t*(v-a*t/2),v:v-a*t}
   t-=dt;total+=dt
   if(exit===0)return {x:x+v*v/(2*a),v:0,duration:total}
   x=edge;v=exit
  }
 }
 const duration=c=>c.m>=3?5:coast(c,Infinity).duration
 function read(c,time){
  if(!valid(c)||!Number.isFinite(time))throw Error('Geçersiz düzenek')
  const total=duration(c),t=Math.max(0,Math.min(time,total)),end=time>=total
  if(c.m<3){
   const {x,v}=coast(c,end?Infinity:t)
   return {x,v:end?0:v,t,end}
  }
  // Horizontal translation only. Quadratic drag with fixed mass and Cd.
  const k=(c.m===3 ? .00125 : 1)*(c.w===2?16:1)
  return {x:Math.log1p(k*c.v*t)/k,v:c.v/(1+k*c.v*t),t,end}
 }
 function contrast(a,b){
  const dry=a.m<3
  if(dry!==(b.m<3))return 'Kızak ve kapsül farklı araçlar. Aynı araçla iki ölçüm seç.'
  const vars=[a.m!==b.m,a.v!==b.v, !dry&&a.w!==b.w,dry&&(a.pad??null)!==(b.pad??null),dry&&a.pad!=null&&b.pad!=null&&(a.span??6)!==(b.span??6)]
  if(vars.filter(Boolean).length>1)return 'Birden fazla koşul değişti. Birini seç ve kalanları eşitle.'
  if(!vars.some(Boolean))return 'Koşullar aynı. Yeni bir koşul dene.'
  const change=[dry?'zemin':'ortam','ilk sürat','ön alan',a.pad==null||b.pad==null?'matın varlığı':'matın yeri','matın uzunluğu'][vars.indexOf(true)]
  const pos=c=>read(c,duration(c)).x
  if(Math.abs(pos(a)-pos(b))<1e-8)return 'İki yol eşit. '+(dry&&change.startsWith('mat')?([a,b].some(c=>c.pad!=null&&pos(c)>c.pad+1e-8)?'İki denemede mat üzerinde kaçar metre yol alındı?':'Kızak matın üzerinde yol aldı mı?'):'Hangi değişikliği yaptın? Sonuç neden aynı olabilir?')
  if(pos(a).toFixed(2)===pos(b).toFixed(2))return 'İki ölçüm de aynı değere yuvarlandı. Farkı görebilmek için değişkeni biraz daha değiştir.'
  return 'Yalnız '+change+' değişti. '+(dry?'Durma yollarından':'Beş saniyede alınan yollardan')+' hangisi daha kısa?'
 }
 const describe=c=>media[c.m]+(c.pad==null?'':' · mat '+c.pad+'–'+(c.pad+(c.span??6))+' m')+(c.m<3?'':c.w===1?' · dar':' · geniş')+' · '+String(c.v).replace('.',',')+' m/s'
 return {media,start,valid,duration,read,contrast,describe}
})()
if(typeof module!=='undefined')module.exports=Iz

// Non-leap teaching calendar. Each quarter runs between conventional school dates.
const Season=(()=>{
 const rad=Math.PI/180,tilt=23.44,AU=149597870.7,earth=6371,sun=695700
 const dates=[0,92,186,275,365],labels=['21 Mart','21 Haziran','23 Eylül','21 Aralık'],names=['İlkbahar','Yaz','Sonbahar','Kış']
 const norm=d=>((d%365)+365)%365
 const dayName=d=>new Date(Date.UTC(2025,2,21+Math.round(norm(d)))).toLocaleDateString('tr-TR',{day:'numeric',month:'long',timeZone:'UTC'})
 function phase(d){
  const n=norm(d),i=dates.findIndex(x=>x>n)-1
  return (i+(n-dates[i])/(dates[i+1]-dates[i]))*Math.PI/2
 }
 function fromAngle(a){
  const n=(a/(Math.PI/2)%4+4)%4,i=Math.floor(n)
  return norm(Math.round(dates[i]+(dates[i+1]-dates[i])*(n-i)))
 }
 function view(d,lat,tiltAngle=tilt){
  const a=phase(d),delta=Math.asin(Math.sin(tiltAngle*rad)*Math.sin(a))/rad
  const halves=[lat,-lat].map((phi,i)=>{
   const u=-Math.tan(phi*rad)*Math.tan(delta*rad)
   const hours=24/Math.PI*Math.acos(Math.min(1,Math.max(-1,u)))
   const angle=90-Math.abs(phi-delta),noSun=angle<=1e-9
   const shadow=noSun?null:angle>89.999999?0:1/Math.tan(angle*rad)
   const season=(!tiltAngle||!lat)?'':names[(Math.floor(a*2/Math.PI)+2*i)%4]
   return {phi,hours,angle,shadow,season,side:phi>=delta?-1:1}
  })
  return {a,delta,halves,x:-Math.sin(a),y:-Math.cos(a)}
 }
 function week(d,lat,tiltAngle=tilt){
  return Array.from({length:7},(_,i)=>{
   const date=norm(d+i)
   return {date,halves:view(date,lat,tiltAngle).halves}
  })
 }
 return {week,view,rad,tilt,AU,earth,sun,dates,labels,dayName,fromAngle,norm,phase}
})()
if(typeof module==='object')module.exports=Season


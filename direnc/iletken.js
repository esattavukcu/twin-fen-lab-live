'use strict'
const Tel=(()=>{
 const metals=['Bakır','Alüminyum','Nikrom'],areas=[.1,.25,.5,1],names=['Telin cinsi','Uzunluk','Kesit alanı']
 // Approximate room-temperature values in ohm mm²/m. Relative lamp power
 // referenced to an ideal zero-resistance jumper, not luminous intensity.
 const rho=[.0172,.0265,1.1]
 const start=()=>({m:0,l:6,s:0,on:true})
 const valid=x=>x&&[0,1,2].includes(x.m)&&[0,1,2,3].includes(x.s)&&Number.isInteger(x.l)&&x.l>=1&&x.l<=12&&(x.left==null||Number.isInteger(x.left)&&x.left>=0&&x.left+x.l<=12)&&typeof x.on==='boolean'
 function sample(d){
  if(!valid(d))throw Error('Geçersiz tel')
  const wire=rho[d.m]*d.l/areas[d.s],p=d.on?(5/(5+wire))**2:0
  return {p,wire,reading:Math.round(p*10000)/100,diameter:Math.sqrt(areas[d.s]/areas[3])}
 }
 function factor(a,b){
  if(!a.on||!b.on)return -1
  const changed=['m','l','s'].map((k,i)=>a[k]!==b[k]?i:-1).filter(x=>x>=0)
  return !changed.length?-2:changed.length===1?changed[0]:-3
 }
 function analyse(a,b){
   const k=factor(a,b)
   if(k===-1)return 'Anahtarı kapat ve iki ölçümü de elektrik yolu tamken al.'
   if(k===-2&&(a.left||0)!==(b.left||0))return 'Mandalların konumu değişti. Aralarındaki tel yine '+a.l+' m. Göreli güç aynı kaldı. Şimdi yalnız bir mandalı kaydır.'
   if(k===-2)return 'Özellikler aynı. Yalnız birini değiştirerek yeni ölçüm al.'
   if(k===-3)return 'Birden fazla özellik değişti. Diğer ikisini eşitle ve tekrar dene.'
   return names[k]+' değişti. Diğer iki özellik aynı. Hangi telde ampul daha parlak?'
 }
 function task(i){const [m,l,s]=[[2,4,2],[1,9,0],[0,8,1],[2,2,3],[0,11,0],[1,6,1]][i%6];return {m,l,s,on:true}}
 return {metals,areas,names,start,valid,sample,factor,analyse,task}
})()
if(typeof module!=='undefined')module.exports=Tel

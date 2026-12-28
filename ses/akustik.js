'use strict'
const Ses=(()=>{
 // Illustrative energy accounting at a single frequency, not measured coefficients.
 const surfaces=[
  {file:'duz',name:'Düz taş',definition:'Sert ve düzgün',r:84,a:10,t:6},
  {file:'puruz',name:'Pürüzlü taş',definition:'Sert ve pürüzlü',r:76,a:18,t:6},
  {file:'gozenek',name:'Sünger',definition:'Yumuşak, gözenekli ve girintili',r:8,a:52,t:40},
  {file:'dokuma',name:'İnce kumaş',definition:'İnce ve dokulu',r:8,a:16,t:76}
 ]
 const start=()=>({one:0,two:2,ratio:100,power:100})
 function read(s){
  const front=surfaces[s.one],back=surfaces[s.two]
  // Incoherent energy, symmetric faces, no lateral losses. Sum repeated internal returns.
  const factor=1/(1-front.r*back.r/10000)
  const r=front.r+front.t**2*back.r*factor/10000,t=front.t*back.t*factor/100
  const parts=s.ratio===100?[front.r,front.a,front.t]:[r,100-r-t,t]
  const energy=parts.map(p=>s.power*p/100)
  return {parts,energy}
 }
 function amplitude(power){return .07*Math.sqrt(power/100)}
 function same(a,b){
  return a.one===b.one&&(a.ratio===100&&b.ratio===100||a.ratio!==100&&b.ratio!==100&&a.two===b.two)
 }
 function compare(s,u){
  if(same(s,u))return s.power===u.power?'İki yüzey düzeni ve kaynak enerjisi aynı.':'Aynı panelde enerji miktarları değişti, yüzdeler aynı kaldı.'
  if(s.power!==u.power)return 'Hem yüzey hem kaynak değişti. Kaynağı sabit tutup tekrar karşılaştır.'
  const a=read(s).parts,b=read(u).parts
  const labels=['yansıma','soğurulma','iletim']
  return 'A → B · '+labels.map((l,i)=>l+' '+(a[i]===b[i]?'aynı':a[i]<b[i]?'arttı':'azaldı')+(a[i]!==b[i]&&a[i].toFixed(1)===b[i].toFixed(1)?' (bir ondalıkta iki değer de %'+a[i].toFixed(1).replace('.',',')+' görünür)':'')).join(' · ')
 }
 return {surfaces,start,read,amplitude,same,compare}
})()
if(typeof module!=='undefined')module.exports=Ses

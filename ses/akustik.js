'use strict'
const Ses=(()=>{
 // Illustrative energy accounting at a single frequency, not measured coefficients.
 const surfaces=[
  {file:'duz',name:'Düz taş',definition:'Sert ve düzgün',r:84,a:10,t:6},
  {file:'puruz',name:'Pürüzlü taş',definition:'Sert ve pürüzlü',r:76,a:18,t:6},
  {file:'gozenek',name:'Sünger',definition:'Yumuşak, gözenekli ve girintili',r:12,a:70,t:18},
  {file:'dokuma',name:'İnce kumaş',definition:'İnce ve dokulu',r:8,a:16,t:76}
 ]
 const start=()=>({one:0,two:2,ratio:100,power:100})
 function read(s){
  const parts=['r','a','t'].map(k=>(surfaces[s.one][k]*s.ratio+surfaces[s.two][k]*(100-s.ratio))/100)
  const energy=parts.map(p=>s.power*p/100)
  return {parts,energy}
 }
 function amplitude(power){return .07*Math.sqrt(power/100)}
 function same(a,b){
  const share=(d,i)=>(d.one===i?d.ratio:0)+(d.two===i?100-d.ratio:0)
  return surfaces.every((v,i)=>share(a,i)===share(b,i))
 }
 function compare(s,u){
  if(same(s,u))return s.power===u.power?'İki yüzey düzeni ve kaynak enerjisi aynı.':'Aynı panelde enerji miktarları değişti, yüzdeler aynı kaldı.'
  if(s.power!==u.power)return 'Hem yüzey hem kaynak değişti. Kaynağı sabit tutup tekrar karşılaştır.'
  const a=read(s).parts,b=read(u).parts
  const labels=['yansıma','soğurulma','iletim']
  return 'A → B · '+labels.map((l,i)=>l+' '+(a[i]===b[i]?'aynı':a[i]<b[i]?'arttı':'azaldı')).join(' · ')
 }
 return {surfaces,start,read,amplitude,same,compare}
})()
if(typeof module!=='undefined')module.exports=Ses

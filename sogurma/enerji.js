'use strict'
const Teras=(()=>{
 const covers=['Siyah','Mavi','Beyaz','Sarı'],files=['siyah','mavi','beyaz','sari']
 const alpha=[.92,.55,.18,.37],sky=['Güneşli','Bulutlu','Işık yok']
 const initial=()=>({minute:0,temp:[20,20],coat:[0,2],shade:[false,false],sky:0})
 const clone=s=>({...s,temp:[...s.temp],coat:[...s.coat],shade:[...s.shade]})
 const flux=(s,i)=>[800,360,0][s.sky]*(s.shade[i]?.12:1)
 function next(s,dt){
  const d=clone(s);d.minute+=dt
  for(const i of [0,1]){
   const end=20+.011*flux(s,i)*alpha[s.coat[i]]/.4
   d.temp[i]=end+(s.temp[i]-end)*Math.exp(-.4*60*dt/408)
  }
  return d
 }
 const equalSetup=(a,b)=>a.sky===b.sky&&a.coat.join()===b.coat.join()&&a.shade.join()===b.shade.join()
 function analysis(series){
  if(series.length<2)return 'Sıcaklık değişimini görmek için süreyi ilerlet.'
  const samples=series.slice(0,-1),first=samples[0]
  if(samples.some(s=>!equalSetup(s,first)))return 'Deney sırasında koşullar değişti. Grafikte her zaman aralığını ayrı incele.'
  if(!flux(first,0)&&!flux(first,1))return 'Işık gelmedi. Çevreyle aynı sıcaklıktaki suya bak.'
  const differentCoat=first.coat[0]!==first.coat[1],differentShade=first.shade[0]!==first.shade[1]
  if(differentCoat&&differentShade)return 'Hem ışık hem renk farklı. Tek başına rengin etkisini ayıramazsın.'
  if(!differentCoat&&!differentShade)return 'Aynı kılıf ve aynı ışık. İki sıcaklığın seyrini karşılaştır.'
  return differentCoat?'Yalnız kılıf rengi farklı. Hangi kap daha çok ısındı?':'Renk aynı. Yalnızca gölge etkisini karşılaştırıyorsun.'
 }
 return {covers,files,alpha,sky,initial,clone,flux,next,equalSetup,analysis}
})()
if(typeof module!=='undefined')module.exports=Teras

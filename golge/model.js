const Theatre=(()=>{
 const wall=120,screen=80,clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
 function set(a,b,h){
  const lamp=clamp(Math.round(a),0,75),object=clamp(Math.round(b),lamp+20,110)
  const ratio=(wall-lamp)/(object-lamp),projection=h*(wall-lamp)/(object-lamp)
  return {lamp,object,h,ratio,projection,gap:object-lamp,behind:wall-object}
 }
 function shift(s,who,value){
  return who==='lamp'?set(Math.min(s.object-20,value),s.object,s.h):set(s.lamp,value,s.h)
 }
 function aim(s,x,y){
  if(x<=s.lamp)return null
  return clamp(y*(wall-s.lamp)/(x-s.lamp),-screen/2,screen/2)
 }
 function compare(a,b){
  const parts=[['ışığın yeri','lamp'],['cismin yeri','object'],['cismin şekli','prop'],['cismin boyu','h']].filter(([k,id])=>id==='h'?(a.h??10)!==(b.h??10):a[id]!==b[id])
  if(!parts.length)return 'Aynı düzeneği yeniden ölçtün. Bir parçanın yerini değiştir.'
  if(parts.length===2&&parts.some(a=>a[1]==='h')&&a.prop===b.prop&&Math.abs(set(a.lamp,a.object,a.h??10).projection-set(b.lamp,b.object,b.h??10).projection)<.001)return 'İki ayrı boy, aynı gölge! Işık ile cisim arasındaki uzaklık nasıl değişti?'
  if(parts.length>1)return 'Birden fazla özellik değişti. İlk kaydı aç ve yalnız bir parçayı hareket ettir.'
  return 'Yalnız '+parts[0][0]+' değişti. Gölgenin boyu ve şekli nasıl değişti?'
 }
 return {wall,screen,clamp,set,shift,aim,compare}
})()
if(typeof module==='object')module.exports=Theatre

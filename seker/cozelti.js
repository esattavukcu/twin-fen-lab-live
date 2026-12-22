'use strict'
const Cozelti=(()=>{
 const names=['Su sıcaklığı','Temas yüzeyi','Karıştırma'],sugar=['Küp','Toz','İnce öğütülmüş']
 const initial=()=>[{t:20,g:1,mix:[false]},{t:20,g:0,mix:[false]}]
 // Illustrative surface-recession model, not measured chemistry data.
 // A switch event alters only the slope from that instant onward.
 function state(c,t){
  const base=48*[2,1,.52][c.g]/(1+.02*(c.t-20))
  let remaining=base,last=0,mixed=c.mix[0]
  for(const at of c.mix.slice(1)){
   if(at>t)break
   if(last+remaining/(mixed?2:1)<=at)break
   remaining-=(at-last)*(mixed?2:1);mixed=!mixed;last=at
  }
  const slope=mixed?2:1,done=last+remaining/slope
  const fraction=Math.max(0,remaining-(t-last)*slope)/base
  const mass=t>=done?0:5*fraction**2
  return {mass,dissolved:5-mass,complete:t>=done,done,mixed}
 }
 function stir(c,t){
  const mix=c.mix.slice()
  if(t===0)return {...c,mix:[!mix[0]]}
  if(state(c,t).complete)return c
  if(mix[mix.length-1]===t)mix.pop();else mix.push(t)
  return {...c,mix}
 }
 function variable([a,b]){
   if(a.mix.length>1||b.mix.length>1)return -3
   const diff=[a.t!==b.t,a.g!==b.g,a.mix[0]!==b.mix[0]]
   return diff.filter(Boolean).length>1?-2:diff.indexOf(true)
 }
 function check(pair){
  const i=variable(pair)
  if(i===-3)return 'Karıştırma deney sırasında değişti. Sabit koşullu bir çift için kaşığı başlangıçta ayarla.'
  if(i===-2)return 'Birden çok özellik farklı. Tek bir etkinin nedenini bu çiftle ayıramazsın.'
  if(i===-1)return 'İki örneğin koşulları aynı. Bir bardakta yalnız bir özelliği değiştir.'
  return names[i]+' farklı. İki bardakta da aynı kütlede şekerin çözünme süresini karşılaştır.'
 }
 return {initial,names,sugar,state,stir,variable,check}
})()
if(typeof module!=='undefined')module.exports=Cozelti

'use strict'
const Masa=(()=>{
 const make=(n=1,b=1)=>({n,lamps:Array(b).fill(true),on:true,open:[],pos:{}})
 const clone=d=>JSON.parse(JSON.stringify(d))
 const complete=d=>d.n>0&&d.on&&!d.open.length&&d.lamps.every(Boolean)
 // Each lamp is the same constant resistor. The source is an ideal series pack.
 // Unit index = luminous proxy of a single lamp driven by a single ideal cell.
 const power=d=>complete(d)?(d.n/d.lamps.length)**2:0
 const signal=d=>Math.round(power(d)*100)/100
 const count=d=>d.lamps.filter(Boolean).length
 const state=d=>[!d.n?'Pil yok':'',!d.on?'Anahtar açık':'',d.open.length?'Kablo ayrıldı':'',count(d)<d.lamps.length?'Boş duy var':''].filter(Boolean).join(' · ')||'Devre kapalı'
 const desc=d=>d.n+' pil · '+count(d)+' ampul'
 function change(d,op){
  const increase=op[0]==='+'
  if(op[1]==='n'){if((increase&&d.n>=3)||(!increase&&d.n<=0))return false;d.n+=increase?1:-1;return true}
  if(op==='fit'&&d.lamps.includes(false)){d.lamps[d.lamps.indexOf(false)]=true;return true}
  const add=increase||op==='fit', b=d.lamps.length
  if((!add&&b<=1)||(add&&b>=3))return false
  if(add)d.lamps.push(true)
  else {d.lamps.pop();d.open=d.open.filter(i=>i!==b+1)}
  for(let k of Object.keys(d.pos))if(k.startsWith('l'))delete d.pos[k]
  return true
 }
 function difference(a,b){
  if(!complete(a)||!complete(b))return 'off'
  if(a.n!==b.n)return a.lamps.length===b.lamps.length?'n':'both'
  return a.lamps.length===b.lamps.length?'equal':'b'
 }
 const compare=(a,b)=>Math.sign(power(b)-power(a))
 const describe=(a,b)=>['B’deki bir ampul daha sönük.','Birer ampul aynı parlaklıkta.','B’deki bir ampul daha parlak.'][1+compare(a,b)]
 function explain(a,b){
  const what=difference(a,b)
  if(what==='off')return 'Parlaklığı karşılaştırmak için iki devreyi de çalıştır.'
  if(what==='equal')return 'Devrelerde pil ve ampul sayıları aynı. Yalnız bir sayıyı değiştir.'
  if(what==='both')return describe(a,b)+' İki sayı da değişti. Hangisinin etkili olduğunu anlamak için birini sabit tut.'
  const more=what==='n'?b.n>a.n:b.lamps.length>a.lamps.length
  return describe(a,b)+' '+(what==='n'?'Ampul sayısı aynı. B’de '+(more?'daha fazla':'daha az')+' pil var.':'Pil sayısı aynı. B’de '+(more?'daha fazla':'daha az')+' ampul var.')
 }
 return {make,clone,complete,power,signal,count,state,desc,change,difference,compare,describe,explain}
})()
if(typeof module!=='undefined')module.exports=Masa

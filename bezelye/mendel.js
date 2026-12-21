'use strict'
const Bezelye=(()=>{
 // 0, 1 and 2 denote number of recessive alleles.
 const traits=[{label:'Renk',G:['AA','Aa','aa'],F:['Sarı','Yeşil']},{label:'Şekil',G:['BB','Bb','bb'],F:['Düz','Buruşuk']}]
 const start=(k=0)=>({k,a:0,b:2,seeds:[],parent:null})
 const gamete=(x,slot)=>x===2||x===1&&slot===1?1:0
 const cross=(a,b)=>[0,1,2,3].map(i=>gamete(a,i%2)+gamete(b,Math.floor(i/2)))
 const observe=(a,b,n,rand=Math.random)=>Array.from({length:n},()=>gamete(a,Math.floor(2*rand()))+gamete(b,Math.floor(2*rand())))
 function counts(seeds){
   const G=[0,0,0]
   for(const x of seeds)G[x]++
   return {G,F:[G[0]+G[1],G[2]]}
 }
 const gen=d=>d.parent?'F₂':'F₁'
 function children(d,picks){
  if(d.parent||!picks.length||picks.length>2||picks.some(i=>!Number.isInteger(i)||i<0||i>=d.seeds.length))throw Error('Geçersiz seçim')
  return {k:d.k,a:d.seeds[picks[0]],b:d.seeds[picks[picks.length-1]],seeds:[],parent:{...d,seeds:d.seeds.slice(),picks:picks.slice()}}
 }
 function same(d,e){return d.k===e.k&&Math.min(d.a,d.b)===Math.min(e.a,e.b)&&Math.max(d.a,d.b)===Math.max(e.a,e.b)}
 function valid(d,sub=false){
  return d&&[0,1].includes(d.k)&&[d.a,d.b].every(n=>[0,1,2].includes(n))&&Array.isArray(d.seeds)&&d.seeds.every(n=>cross(d.a,d.b).includes(n))&&(!d.parent||(!sub&&valid(d.parent,true)))
 }
 return {traits,start,gamete,cross,observe,counts,gen,children,same,valid}
})()
if(typeof module!=='undefined')module.exports=Bezelye

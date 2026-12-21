'use strict'
const Boncuk=(()=>{
 function make(white,red){
  const groups=[]
  for(let i=0;i<white;i++)groups.push([2*i+1,2*i+2])
  for(let i=0;i<red;i++)groups.push([-2*i-1,-2*i-2])
  return groups
 }
 function kind(group){return group.length===3?'su':group[0]>0?'beyaz':'kırmızı'}
 function scan(groups){
  const flat=groups.flat()
  const h=flat.filter(i=>i>0).length,o=flat.length-h
  return {h,o,water:groups.filter(g=>kind(g)==='su').length,white:groups.filter(g=>kind(g)==='beyaz').length,red:groups.filter(g=>kind(g)==='kırmızı').length}
 }
 function join(groups,chosen){
  const selection=groups.filter((g,i)=>chosen.includes(i)),c=scan(selection)
  if(chosen.length!==3||c.white!==2||c.red!==1)return null
  const h=selection.flat().filter(i=>i>0),o=selection.flat().filter(i=>i<0)
  return [[o[0],h[0],h[1]],[o[1],h[2],h[3]],...groups.filter((g,i)=>!chosen.includes(i))]
 }
 function weigh({vent,portion},fraction=1){
  // Integer tenths of a gram. The charge is already on the pan before mixing.
  const start=2490+10*portion,escaped=vent?Math.round(4*portion*Math.max(0,Math.min(1,fraction))):0
  return {start,escaped,left:start-escaped}
 }
 return {make,scan,kind,join,weigh}
})()
if(typeof module!=='undefined')module.exports=Boncuk

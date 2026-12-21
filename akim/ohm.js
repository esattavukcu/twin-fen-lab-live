'use strict'
const Ohm=(()=>{
 const initial=()=>({n:2,r:1,switchOn:true,u:6,src:0,a:true,v:true})
 const R=[4,8,12]
 function read(d){
  const resistance=R[d.r],supply=d.src?d.u:1.5*d.n
  const voltage=d.switchOn&&d.a?supply:0,current=voltage/resistance
  return {supply,voltage,current,power:current*current*resistance,A:d.a?current:null,V:d.v?voltage:null,valid:d.v&&d.a&&voltage>0}
 }
 function series(rows,r){
  const sample=rows.filter(o=>o.d.r===r&&read(o.d).valid)
  const unique=new Map()
  for(const o of sample)unique.set(read(o.d).V,o)
  return Array.from(unique.values()).sort((a,b)=>read(a.d).V-read(b.d).V)
 }
 function fit(items){
  if(!items.length||items.some(o=>o.d.r!==items[0].d.r))return null
  const set=series(items,items[0].d.r)
  if(set.length<3)return null
  let xy=0,xx=0
  for(const o of set){const {V,A}=read(o.d);xy+=V*A;xx+=A*A}
  return xy/xx
 }
 return {initial,R,read,series,fit}
})()
if(typeof module!=='undefined')module.exports=Ohm

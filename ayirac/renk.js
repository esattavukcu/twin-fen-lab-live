const Renk={
 samples:['Sirke','Saf su','Sabun çözeltisi','Limon suyu','Soda külü çözeltisi','Gizli örnek'],
 group:[0,1,2,0,2],label:['Asit','Nötr','Baz'],
 tests:['Mor lahana','Mavi turnusol','Kırmızı turnusol','Fenolftalein'],
 colors:[['Pembe','Mor','Mavi-yeşil'],['Kırmızı','Mavi','Mavi'],['Kırmızı','Kırmızı','Mavi'],['Renksiz','Renksiz','Pembe']],
 ink:{'Kırmızı':'#ed3a42','Mavi':'#235dc6','Pembe':'#fa3882','Mor':'#9246be','Mavi-yeşil':'#139790','Renksiz':'#c6f4fa55'},
 options(readings){return [0,1,2].filter(g=>readings.every(r=>this.colors[r.test][g]===r.color))},
 trial(id,test,mystery){const group=this.group[id===5?mystery:id];return {id,test,color:this.colors[test][group]}}
}
if(typeof module!=='undefined')module.exports=Renk
Renk.isPaper=t=>t===1||t===2
Renk.clean=id=>({id,reading:null,plan:null})
Renk.makeReading=function(c,t,secret,name,tube){
 const planned=c.plan?.test===t?c.plan:null
 return {...this.trial(c.id,t,secret),tube,name,guess:planned?.guess||'–',expect:planned?.expect||'–',why:planned?.why||''}
}
Renk.withObservation=function(c,r){
 return {id:c.id,reading:r,plan:c.plan?.test===r.test?null:c.plan}
}

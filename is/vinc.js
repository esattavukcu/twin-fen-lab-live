'use strict'
const Vinc=(()=>{
 const goods=[{name:'Sırt çantası',m:2,url:'canta.webp',w:82,h:99},{name:'Sandık',m:3,url:'../set/kutu.webp',w:95,h:96},{name:'Oyuncak kepçe',m:4,url:'kepce.webp',w:122,h:95}]
 const start=()=>({x:1,y:0,id:1,pull:false,force:10})
 const snap=(n,limit)=>Math.max(0,Math.min(limit,Math.round(n*2)/2))
 function plan(s,x,y){
  let a=snap(x,8)-s.x,b=snap(y,3)-s.y
  if(s.pull)b=0;else if(!s.y)a=0
  if(Math.abs(a)>Math.abs(b))b=0;else a=0
  const still=!a&&!b,fx=s.pull?(Math.sign(a)||1)*s.force:0,fy=s.pull?0:goods[s.id].m*10
  const kind=still?'Sabit tut':s.pull?'Yatay çek':a?'Yatay taşı':b>0?'Kaldır':'İndir'
  return {s:{...s},a,b,fx,fy,kind,length:Math.abs(a||b),work:fx*a+fy*b||0}
 }
 function frame(move,t){
  t=Math.min(1,Math.max(0,t))
  const {s,a,b,fx,fy}=move
  const dx=t*a,dy=t*b,W=fx*dx+fy*dy||0,gravity=-10*goods[s.id].m*dy||0
  return {x:s.x+dx,y:s.y+dy,dx,dy,W,gravity,drag:-fx*dx||0,length:Math.abs(dx||dy)}
 }
 return {goods,start,plan,frame}
})()
if(typeof module!=='undefined')module.exports=Vinc

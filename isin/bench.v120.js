const $=id=>document.getElementById(id),cv=$('scene'),c=cv.getContext('2d')
c.scale(2,2)
const fener=new Image(),mint='#7af8e1',gold='#ffda77',white='#eef9ff'
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))||f}catch{return f}}
const state=read('tunnel46',{log:[],text:''})
let target=null,priorAim=null
$('relay').onclick=()=>{
 if(target!==null){target=null;if(priorAim){({h,k,bulb,show,pen,traces,r}=priorAim);priorAim=null}}
 else{priorAim={h:h.slice(),k,r,bulb,pen,show,traces:traces.slice()};target=[-4,-2,2,4][Math.floor(Math.random()*4)]*10;bulb=false;show=true;pen=false;h=[0,0,0];k=0;traces=[]}
 change()
}
let solution=false;let h=[0,70,0],k=0,r=10,bulb=false,show=false,pen=false,traces=[],drag=null
function store(){try{localStorage.setItem('tunnel46',JSON.stringify(state))}catch{$('book').title='Kayıt bu oturumda saklanıyor'}}
function line(x,y,a,b,col,w=2){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
function label(s,x,y,col=white,n=19){c.fillStyle=col;c.font='600 '+n+'px T, sans-serif';c.textAlign='center';c.fillText(s,x,y)}
function solid(x,y,w,H,colors){
 const g=c.createLinearGradient(x,y,x+w,y);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));c.fillStyle=g;c.fillRect(x,y,w,H)
}
function glow(x,y,R,color){
 const g=c.createRadialGradient(x,y,1,x,y,R);g.addColorStop(0,'#fff');g.addColorStop(.25,color);g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)
}
function vector(x,y,col,w){line(200,250,x,y,col,w);let dx=x-200,dy=y-250
 c.save();c.translate(200+.62*dx,250+.62*dy);c.rotate(Math.atan2(dy,dx))
 line(-10,-6,0,0,col,w);line(-10,6,0,0,col,w);c.restore()
}
const fmt=v=>(v>0?'+':'')+v/10+' cm'
function render(){
 let t=Tunnel.trace(h,r,k),win=Tunnel.window(h,r),pass=bulb?!!win:t.i===4
 $('pathway').hidden=!show||!bulb||!win||t.i===4
 if($('pathway').hidden)solution=false
 $('pathway').textContent=solution?'İzi kaldır':'Geçeni bul'
 const msg=(bulb?'Seçili ışın':'Demet')+(t.i===4?' ekrana ulaştı.':' '+('ABC'[t.i-1])+' kartında durdu.')+(bulb?(pass?' Ekranda ışık var.':' Ekran karanlık.'):'')
 const guide=solution?' Pembe ışın geçiyor.':pen?(traces.length?' Turkuaz çizimini karşılaştır.':' Yön çizmek için sahneye dokun.'):''
 const ringRadius=17,hit=show&&target!==null&&t.i===4&&4*Math.abs(k-target)<=ringRadius
 $('relay').textContent=target===null?'Işığı yakala':'Hedefi kaldır'
 $('status').textContent=!show&&!solution?(pen?'Işın çizmek için dokun. Kartı taşımak için sürükle.':'Işık ekrana ulaşır mı?'):target===null?msg+guide:hit?'Tam isabet! Bir kartı kaydır. Işık hâlâ geçiyor mu?':pen?msg+guide:'Turkuaz hedefe yönel. Kartları kaydırarak yolu aç. '+msg
 for(let [id,b] of Object.entries({torch:!bulb,point:bulb,hole:r===20,sketch:pen,show}))$(id).setAttribute('aria-pressed',String(b))
 $('hole').textContent='Delik · '+(r===10?'2':'4')+' cm'
 $('show').textContent=show?'Işığı gizle':pen?'Karşılaştır':'Işığı aç'
 $('undo').disabled=!traces.length;$('book').textContent='Defterim · '+state.log.length
 $('aim').value=k/10
 c.fillStyle='#0a151ff5';c.fillRect(0,0,1120,500)
 for(let i=30;i<1100;i+=22)for(let j=50;j<470;j+=20){c.fillStyle='#698aa33d';c.fillRect(i,j,2,2)}
 line(40,460,1100,460,'#647480',8);line(40,466,1100,466,'#222d39',6)
 const brass=['#6b421a','#fbe7ac','#b67b37','#764621','#edbd72'],steel=['#334557','#c3d3d8','#5c6e75','#b2bec9','#223444']
 for(let i=0;i<3;i++){
 const x=Tunnel.x[i+1],y=250-h[i]
 $('o'+i).textContent='ABC'[i]+' '+fmt(h[i])
 $('a'+i).disabled=h[i]<=-160;$('b'+i).disabled=h[i]>=160
 solid(x-11,42,22,y-r-42,brass);solid(x-11,y+r,22,444-y-r,brass);solid(x-39,444,78,15,steel)
 for(let j=-16;j<=16;j++)line(x+12,250-10*j,x+(j%5?18:26),250-10*j,'#e5f4ff99',1)
 for(let sign of [-1,1]){solid(x-15,y+sign*r+(sign<0?-9:0),30,9,steel)}
 label('ABC'[i]+'   '+fmt(h[i]),x,28,mint,21)
 c.strokeStyle=mint;c.lineWidth=2;c.beginPath();c.arc(x,y,r+11,0,7);c.stroke();label('↕',x+46,y-17,mint,32)
 }
 solid(1080,18,22,464,['#fffcf0','#acc5cc','#8098ab'])
 label('Ekran',1061,496)
 if(target!==null){c.strokeStyle=hit?gold:mint;c.lineWidth=4;c.beginPath();c.arc(1080,250-4*target,ringRadius,0,Math.PI*2);c.stroke();line(1044,250-4*target,1060,250-4*target,mint,3)}
 if(bulb){
 if(show){
 c.save();c.beginPath();c.rect(0,18,1080,464);c.clip()
 for(let n=0;n<48;n++){const [x,y]=Tunnel.ray(h,r,n*Math.PI/24);vector(x,y,'#ffe29580',1.55)}
 if(win)for(let f of [.02,.5,.98])vector(1080,250-4*(win[0]+(win[1]-win[0])*f),'#fff4ba9c',1.8)
 c.restore()
 }
 if(pass&&(show||solution)){c.save();c.beginPath();c.rect(1080,18,22,464);c.clip();c.fillStyle='#fff49f';c.fillRect(1080,250-4*win[1],20,4*(win[1]-win[0]));glow(1086,250-2*(win[0]+win[1]),29,'#ffdc59');c.restore()}
 if(show||solution)glow(200,250,41,'#ffbc47')
 }else{
 c.save();c.translate(200,250);c.rotate(Math.atan2(-k,220))
 if(fener.naturalWidth)c.drawImage(fener,-179,-28,179,56)
 c.restore()
 }
 if(show||solution){
 c.shadowColor=gold;c.shadowBlur=16;vector(t.x,t.y,gold,3);c.shadowBlur=0
 }
 if(solution){const q=Tunnel.trace(h,r,(win[0]+win[1])/2);vector(q.x,q.y,'#ff94da',3.4)}
 if(show||solution)glow(t.x,t.y,t.i===4?29:16,'#ffda53')
 if(show||solution)glow(200,250,16,'#fff0a1')
 for(let pt of traces){c.setLineDash([9,5]);vector(pt[0],pt[1],mint,3);c.setLineDash([])}
 label(pen?'Çizim açık':bulb?'Her yöne':'Dar demet',200,423,gold)
 label('Kartları ↕ sürükle',180,494,white,17)
 if(traces.length)label('Turkuaz · çizimim',610,494,mint,17)
 return (!show&&!solution?'Tahmin':msg)+(solution?' Pembe ışın üç delikten de geçiyor.':'')+(traces.length?' Turkuaz çizim sayısı '+traces.length+'.':'')
}
function coord(e){let b=cv.getBoundingClientRect();return [(e.clientX-b.left)*1120/b.width,(e.clientY-b.top)*500/b.height]}
$('pathway').onclick=()=>{solution=!solution;render()}
function change(){solution=false;render()}
const height=(i,v)=>{h[i]=Math.max(-160,Math.min(160,Math.round(v/10)*10));change()}
let gesture11=null
cv.onpointerdown=e=>{
 if(gesture11||e.button!==0)return
 const [x,y]=coord(e)
 drag=h.findIndex((v,i)=>Math.abs(x-Tunnel.x[i+1])<70)
 if(!pen&&drag<0)return
 gesture11={x,y,id:e.pointerId,draw:pen}
 cv.setPointerCapture(e.pointerId)
 if(!pen)height(drag,250-y)
}
cv.onpointermove=e=>{
 if(e.pointerId!==gesture11?.id||drag<0)return
 const y=coord(e)[1]
 if(gesture11.draw&&Math.abs(y-gesture11.y)<9)return
 gesture11.draw=false
 height(drag,250-y)
}
cv.onlostpointercapture=cv.onpointercancel=e=>{
 if(e.pointerId===gesture11?.id){gesture11=null;drag=null}
}
cv.onpointerup=e=>{
 if(e.pointerId!==gesture11?.id)return
 cv.onpointermove(e)
 const {draw,x,y}=gesture11
 gesture11=null;drag=null
 if(draw&&Math.hypot(x-200,y-250)>15){traces.push([x,y]);render()}
}
h.forEach((v,i)=>{for(let a of ['a','b'])$(a+i).onclick=()=>height(i,h[i]+(a==='a'?-10:10))})
$('torch').onclick=()=>{bulb=false;change()};$('point').onclick=()=>{target=null;bulb=true;change()}
$('aim').oninput=e=>{k=Math.round(10*Number(e.target.value));change()}
$('hole').onclick=()=>{r=30-r;change()}
$('show').onclick=()=>{show=!show;pen=false;render()}
$('sketch').onclick=()=>{pen=!pen;show=!pen;render()}
$('undo').onclick=()=>{traces.pop();render()}
$('reset').onclick=()=>{target=null;h=[0,70,0];r=10;k=0;show=false;pen=bulb=false;traces=[];change()}
$('save').onclick=()=>{
 if(!show&&!traces.length){$('status').textContent='Önce bir ışın çiz veya ışığı aç.';return}
 const snap=document.createElement('canvas');snap.width=672;snap.height=300;snap.getContext('2d').drawImage(cv,0,0,672,300)
 const desc=(bulb?'Noktasal':'Fener')+' · A/B/C '+h.map(fmt).join(' / ')+' · Delik '+r/5+' cm · '+(k===0?'Yatay':k>0?'Yukarı ':'Aşağı ')+(k?Math.abs(k/10):'')+' · '+render()
 state.log.unshift({desc,h:h.slice(),r,k,bulb,show,pen,traces:traces.slice(),target,img:snap.toDataURL('image/webp',.84)})
 if(state.log.length>12)state.log.pop()
 store();render();$('status').textContent=show?'Gözlem kaydedildi. Bir kartı kaydırıp yeniden dene.':'Çizimin kaydedildi. Işığı açıp sına.'
}
$('book').onclick=()=>{
 $('records').replaceChildren()
 for(let row of state.log){let d=document.createElement('div');d.textContent=row.desc;let img=new Image();img.src=row.img;img.alt='Gözlem ve çizim';d.append(img);if(row.h){
 const again=document.createElement('button');again.textContent='Bu düzeneği kur';again.onclick=()=>{
 h=row.h.slice();k=row.k;r=row.r;bulb=row.bulb;pen=row.pen;show=row.show;traces=row.traces.slice();priorAim=null;target=row.target??null;solution=false;$('pad').close();render()
 };d.append(again)
 }$('records').append(d)}
 $('pad').showModal()
}
$('close').onclick=()=>$('pad').close()

for(let row of read('twin-lab-3-isin',[])){let d=document.createElement('p');d.textContent='Eski gözlem · '+[row.params,row.observation,row.note].join(' ');$('past').append(d)}
fener.onload=render;fener.src='../yansima/fener.webp'
document.fonts.ready.then(render)
render()

window.readPair11=()=>[(bulb?'Noktasal':'Fener'),'A/B/C '+h.map(fmt).join('/'),'Delik '+r/5+' cm','İlk kartta yön '+fmt(k),show?$('status').textContent:'Tahmin · '+traces.length+' çizim'].join(' · ')

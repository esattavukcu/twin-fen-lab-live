'use strict'
function cable(x,y,z,u,col='#e35349'){line(x,y,z,u,'#07111f',14);line(x,y,z,u,col,9);line(x,y-2,z,u-2,'#fff4',2)}
function lever(x,y){
 let z=v.on?y:y-48
 line(x,y,x+96,z,'#aa772c',14);line(x,y-2,x+96,z-2,'#fcd787',5)
 for(let a of [x,x+96])sphere(a,y,11,gold)
 tag(desc('on'),x+48,y+39,v.on?mint:gold,18);hot(x-16,y-61,135,120,()=>flip('on'))
}
function lamp(x,y,p,missing,k,label){
 box(x-46,y-21,92,40,'#06121f',10,'#8692a2')
 box(x-33,y-30,66,34,grad(x-33,0,x+33,0,'#946126','#fce199','#6f431c'),8)
 if(!missing){
 c.save();if(id==='kollar'&&v.p){c.translate(x,y);c.scale(.78,.78);c.translate(-x,-y)}
 let z=Math.pow(p,.39);c.globalAlpha=1
 if(p){c.globalAlpha=clip(Math.sqrt(p));halo(x,y-105,95+36*z,'#ffad256e');c.globalAlpha=1}
 asset('ampul',x,y-77,94,146)
 if(p){
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=clip(Math.sqrt(p),0,1);halo(x,y-110,44+27*z,'#fff58eff');halo(x,y-106,20+21*z,'#fff8ceff');c.restore()
 oval(x,y-104,clip(11*z,3,33),5*z,'#fffbdf');for(let i=-2;i<=2;i++){let a=i*.64;line(x+Math.sin(a)*55,y-107-54*Math.cos(a),x+Math.sin(a)*(56+z*19),y-107-(56+z*19)*Math.cos(a),'#ffe9a0',3)}
 }c.restore()}else oval(x,y-26,31,10,'#161f2a',gold,3)
 tag(label,x+(v.p?(k==='b'?-101:96):0),y+(v.p?26:46),p?gold:ice,17,163)
 if(k){hot(x-70,y-(v.p?142:171),140,v.p?190:237,()=>flip(k));if(v.p)hot(x+(k==="b"?-161:36),y+5,120,43,()=>flip(k))}
}
function light(){
 let {b,n,powers,wire}=circuit(id,v),parallel=!!v.p
 const left=158,right=1040,lower=393,u=parallel?158:222
 for(let a of [left,right])cable(a,u,a,lower,a===left?'#506884':'#e55348')
 cable(left,u,right,u);cable(left,lower,700,lower,'#506884');cable(796,lower,right,lower);lever(700,lower)
 for(let i=0;i<n;i++){let x=424+(i-(n-1)/2)*149;asset('pil',x,lower,145,57);hot(x-73,lower-40,146,80,()=>id==='lamba'?flip('n'):flip('on'))}
 tag(n+' pil',424,445,ice,18)
 if(parallel){cable(317,u,317,328);cable(862,u,862,328);cable(317,328,862,328);for(let x of [317,862])oval(x,u,9,9,gold)}
 if(id==='kollar')tag(desc('p')+' bağlama',202,54,mint)
 for(let j=0;j<b;j++){
 let x=parallel?(j?717:479):id==='direnc'?325:600+(j-(b-1)/2)*237,y=parallel&&j?328:u,k=id==='kollar'?(j?'b':'a'):id==='lamba'?'b':'on'
 let missing=id==='kollar'&&v[k]===1
 if(missing){line(x-29,y,x+29,y,ink,21);oval(x-31,y,7,7,gold);oval(x+31,y,7,7,gold)}
 lamp(x,y,powers[j],missing,k,id==='kollar'?(j?'B':'A')+(missing?' · Tak':' · Sök'):id==='lamba'?'Ampul '+(j+1):'Ampul')}
 if(id==='direnc'){
 box(553,90,398,237,'#11253a',16,'#abc7da');let col=['#eb9559','#dedee1','#9da9bd'][v.m],N=v.l,width=3+v.s*2
 cable(554,222,601,222);cable(899,222,951,222)
 c.beginPath();c.moveTo(600,222);for(let j=0;j<=N*2;j++)c.lineTo(600+j*300/(2*N),j===0||j===N*2?222:j%2?161:274)
 c.strokeStyle=col;c.lineWidth=width;c.lineJoin='round';c.stroke()
 txt(desc('m')+'   ·   '+desc('l'),752,123,22,mint);txt('Kesit  '+desc('s'),752,302,18);hot(551,89,400,240,()=>flip('m'))}
 let p=powers.reduce((a,b)=>Math.max(a,b),0)
 if(id!=='kollar'){let ratio=id==='lamba'?p/9:p;let x=id==='direnc'?785:915
 tag('Parlaklık',x,39,gold,18);box(x-99,66,198,10,'#071323');if(ratio)box(x-99,66,198*ratio,10,gold,5)}
 return !v.on?'Anahtar açık   ·   Akım yok':id==='kollar'?desc('p')+'   ·   A '+(powers[0]?'yanıyor':'sönük')+'   ·   B '+(powers[1]?'yanıyor':'sönük')+'   ·   Ampule dokunarak sök veya tak.':id==='direnc'?desc('m')+'   ·   '+desc('l')+'   ·   Tel direnci '+fmt(wire,3)+' Ω   ·   '+(p<.1?'Çok sönük':p<.6?'Sönük':'Parlak'):n+' pil   ·   '+b+' seri ampul   ·   '+(p===1?'Tek pil ve tek ampul düzeyi':p<1?'Bir pil ve bir ampulden daha sönük':'Bir pil ve bir ampulden daha parlak')
}
function meter(){
 const {R,U,I}=reading(v)
 cable(98,175,98,381);cable(98,381,418,381);cable(514,381,614,381);cable(614,175,614,381);cable(98,175,614,175)
 cable(343,175,343,65,'#7eafe4');cable(343,65,591,65,'#7eafe4');cable(591,65,591,175,'#7eafe4')
 for(let [x,y,k,s] of [[214,175,'A',fmt(I,3)+' A'],[467,65,'V',U+' V']]){oval(x,y,43,43,ink,mint,4);txt(k,x,y,31,mint);tag(s,x,y+(k==='V'?63:76),gold,21)}
 box(384,155,161,40,'#efd7a7',10);txt(R+' Ω',465,176,22,ink);hot(379,143,180,76,()=>flip('r'))
 box(157,344,179,77,'#243749',11,'#9bb6d4');box(168,353,157,56,'#b0d593',7);txt('−   '+v.u+' V   +',246,382,23,ink);hot(152,330,192,104,()=>flip('u'));lever(418,381)
 box(673,29,480,416,'#09182de6',25,'#486680');txt('Gerilim (V)',783,62,19);txt('Akım (A)',1064,414,19)
 const x=i=>751+i*118,y=u=>365-u*22
 for(let i=0;i<=3;i++){line(x(i),y(0),x(i),y(12),'#45627a',1);txt(String(i),x(i),388,17)}
 for(let i=0;i<=12;i+=3){line(x(0),y(i),x(3),y(i),'#45627a',1);txt(String(i),722,y(i),17)}
 line(x(0),y(0),x(12/R),y(12),mint,3)
 for(let o of notes.filter(o=>o.v.r===v.r&&o.v.on))oval(x(o.v.u/R),y(o.v.u),6,6,ice)
 oval(x(I),y(U),10,10,gold,ink);hot(746,93,375,280,(_,b)=>change('u',(365-b)/22),true)
 return U+' V   ·   '+fmt(I,3)+' A    ·    '+(I?'Gerilim / Akım = '+R+' Ω':v.on?'Gerilim sıfır':'Anahtar açık')
}

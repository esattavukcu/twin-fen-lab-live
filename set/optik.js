'use strict'
function beam(x,y,a,b,col=gold){c.save();c.shadowColor=col;c.shadowBlur=12;line(x,y,a,b,col,6);line(x,y,a,b,'#fffff2',2);c.restore()}
function dark(){box(18,13,1164,454,'#041120df',20,'#68839d6b')}
function mirror(){
 dark();let x=600,y=361,angle=v.a-v.r,r=mirrorAngles(v).reflected,pos=(a,s)=>[x+s*Math.sin(rad(a)),y-s*Math.cos(rad(a))]
 let P=(a)=>pos(a,Math.min(502,274/Math.cos(rad(a)))),[x1,y1]=P(v.a),[x2,y2]=P(r)
 let norm=pos(v.r,325)
 c.save();c.translate(x,y);c.rotate(rad(v.r));box(-423,0,846,21,grad(0,0,0,23,'#ffffff','#7daec8','#203f53'),5);line(-420,0,420,0,'#f4fcff',4);c.restore()
 line(x,y,...norm,ice,2,[7,7])
 if(!v.z){for(let j=-90;j<=90;j+=5)line(...pos(j+v.r,179),...pos(j+v.r,j%15?186:195),'#bcd1ed',j%15?1:3)
 for(let a of [v.a,r])if(a!==v.r)arc(x,y,97,rad(Math.min(a,v.r)-90),rad(Math.max(a,v.r)-90),a===v.a?gold:mint,4)
 if(Math.abs(angle)>21){for(let a of [v.a,r])txt(Math.abs(angle)+'°',...pos((a+v.r)/2,140),18,a===v.a?gold:mint)}}
 beam(x1,y1,x,y);beam(x,y,x2,y2,mint)
 arrow(...pos(v.a,139),...pos(v.a,117),gold,4);arrow(...pos(r,210),...pos(r,236),mint,4)
 c.save();c.translate(x1,y1);c.rotate(rad(v.a));box(-23,-42,46,72,grad(-23,0,23,0,'#704518','#ffe490','#b77817'),11);box(-27,14,54,23,ink,7,gold);line(-17,36,17,36,gold,5);c.restore()
 oval(x,y,6,6,ice);line(x,y,...pos(v.r,-49),ice,2,[5,6]);tag('Normal',pos(v.r,-49)[0],429,ice,18)
 if(!v.z){tag('Gelme   '+Math.abs(angle)+'°',161,52,gold);tag('Yansıma   '+Math.abs(angle)+'°',1029,52,mint)}
 hot(x1-66,y1-66,132,132,(a,b)=>change('a',Math.atan2(a-600,361-b)*180/pi),true)
 hot(175,332,840,71,(a,b)=>{if(Math.abs(a-x)>35)change('r',Math.atan((b-y)/(a-x))*180/pi)},true)
 return angle===0?'Işın normal boyunca kendi yolundan geri döndü.':v.z?'Feneri sürükle. Geri dönen ışının yolunu tahmin et.':'Normale göre    ·    Gelme '+Math.abs(angle)+'°    ·    Yansıma '+Math.abs(angle)+'°'
}
function lens(){
 dark();let x=581,y=240,f=v.f*10
 line(66,y,1134,y,'#a3bddc',2,[10,8])
 for(let k of [-1,0,1]){
 let h=v.h*10*k,dir=v.m===0?-1:v.m===1?1:0,L=Math.min(536,dir===1&&h?145*f/Math.abs(h):536)
 beam(112,y+h,x,y+h);arrow(232,y+h,262,y+h,gold)
 beam(x,y+h,x+L,y+lensAt(v,L,h),mint);arrow(x+90,y+lensAt(v,90,h),x+114,y+lensAt(v,114,h),mint)
 if(v.m===1&&h)line(x,y+h,x-f,y,gold,2,[7,9])
 }
 box(59,y-99,57,198,grad(60,0,116,0,'#1d4657','#5e8598','#13324d'),12);for(let j=-1;j<=1;j++)oval(111,y+v.h*10*j,9,9,gold)
 if(v.m!==2){
 let wide=v.m===0?5:48,mid=v.m===0?82:-25
 c.beginPath();c.moveTo(x-wide,81);c.quadraticCurveTo(x-mid,240,x-wide,399);c.lineTo(x+wide,399);c.quadraticCurveTo(x+mid,240,x+wide,81);c.closePath()
 c.fillStyle=grad(x-45,0,x+45,0,'#e6ffff9c','#60d6ff53','#a4dcf557','#c3fbffc0');c.fill();c.lineWidth=3;c.strokeStyle='#d7fbff';c.stroke()
 let a=x+(v.m?-f:f);oval(a,y,9,9,gold,ink);tag(v.m?'Sanal odak':'Odak',a,y+48,gold,18);hot(a-50,y-44,100,92,z=>change('f',Math.abs(z-x)/10),true)}
 tag(desc('m'),x,48,mint,22);hot(x-70,25,140,390,()=>flip('m'))
 tag('Paralel demet',173,56,gold,18)
 return v.m===2?'Işınlar doğrultusunu koruyor.':desc('m')+'   ·   '+desc('f')+'   ·   '+(v.m?'Kesikli çizgiler geriye uzantıdır.':'Paralel ışınlar odakta kesişiyor.')
}
function tunnel(){
 dark();let q=blocked(v),y=245,k=1-v.d
 const X=i=>122+238*(i+1),Y=i=>y-gate(v,i)*10
 if(v.light){
 for(let j=0;j<36;j++){
 let a=rad(10*j),dx=Math.cos(a),dy=Math.sin(a)
 let L=Math.min(dx>0?960/dx:-92/dx,dy>0?202/dy:dy<0?-212/dy:Infinity)
 if(dx>0)for(let i=0;i<3;i++){
 let dist=(X(i)-122)/dx,b=y+dist*dy
 if(dist<L&&b>=69&&b<=425&&Math.abs(b-(245-v['abc'[i]]*10))>10){L=dist;break}
 }
 let A=122+dx*L,B=y+dy*L
 line(122,y,A,B,'#fce17e8c',2)
 if(L>85)arrow(122+dx*42,y+dy*42,122+dx*68,y+dy*68,'#ffd8779f',1.8)
 }
}
 box(1082,49,29,385,grad(1082,0,1111,0,'#e4f2ee','#8b9da8'),6)
 for(let i=0;i<3;i++){let s='abc'[i],z=y-v[s]*10,a=X(i)
 for(let [low,hi] of [[69,z-14],[z+14,425]])box(a-14,low,28,hi-low,grad(a-14,0,a+14,0,'#668491','#d1e2ed','#6d7d87'),4)
 oval(a,z,29,29,'#65f8f326',mint);txt('↕',a+43,z,32,mint);tag(s.toUpperCase()+'    '+desc(s),a,43,ice,17);hot(a-57,68,114,360,(_,b)=>change(s,(y-b)/10),true)}
 let finish=q<0?3:q
 beam(122,y,X(finish),Y(finish));halo(X(finish),Y(finish),q<0?60:24,'#ffe783ee');oval(X(finish),Y(finish),8,8,ice)
 if(v.light){halo(122,y,43,'#ffbe47ff');oval(122,y,13,13,ice)}else{c.save();c.translate(122,y);c.rotate(Math.atan2(-40*k,238));box(-90,-22,87,44,'#dda543');box(-26,-32,27,64,'#40566c',8,gold);c.restore()}
 tag(desc('d'),111,331,gold,19);hot(29,185,170,174,()=>flip('d'))
 if(v.light)return 'Işık her yöne yayılır. Seçili ışın '+(q<0?'ekrana ulaştı.':'ABC'[q]+' perdesinde durdu.')
 return q<0?'Üç açıklık aynı doğrultuda. Işık ekrana ulaştı.':'Işık '+('ABC'[q])+' perdesinde durdu. Açıklığı yukarı veya aşağı sürükle.'
}

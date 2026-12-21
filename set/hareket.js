'use strict'
function race(){
 let time=t*(v.mode?6:v.v/.75)
 let len=v.mode?38:44,rows=[]
 for(let i=0;i<2;i++){let y=208+201*i,k=i?'b':'a',name=v.mode?(i?'Su':'Hava'):desc(k),[s,w]=travel(v,i,time),x=165+s/len*817
 let col=v.mode?(i?'#067fa7cf':'#ceeef33d'):['#a6deec','#ae774d','#d7b372'][v[k]]
 box(24,y,1152,47,col,8,'#ffffffba')
 if(!v.mode)for(let j=0;j<185;j++){let l=26+(j*799%1105),a=y+3+(j*653%41);line(l,a,l+[28,34,4][v[k]],a,j%2?'#ffffff50':'#251d132d',v[k]===2?4:1)}
 if(v.mode){box(24,y-103,1152,109,col,3);for(let j=1;j<48;j++)oval(32+(119*j%1121),y-(j*39%94),3,3,'#fff6')}
 for(let j=0;j<=10;j++){let z=165+81.7*j;line(z,y+3,z,y+16,ink,2)}
 line(165,y+26,x,y+26,i?gold:mint,6);oval(x,y+26,7,7,ink)
 tag((i?'B':'A')+'   ·   '+name,127,y-140,mint,20);hot(27,y-165,203,54,()=>flip(v.mode?'s':k))
 tag(fmt(s,2)+' m   ·   '+fmt(w,2)+' m/s',1003,y-140,ice,21)
 if(!v.mode){oval(x,y-4,83,9,'#0006');asset('../kuvvet/cart',x,y-31,174,99)}
 else {let h=v.s?44:27;oval(x,y-54,64,h,grad(0,y-54-h,0,y-54+h,'#f8fcff','#f6a849','#914009'),ink,2);oval(x+39,y-54,19,h*.79,ink,ice);if(time>0)arrow(x-65,y-54,x-66-Math.min(78,(i?.32:.015)*w*w*(v.s?2:1)*16),y-54,red,5)}
 hot(x-90,y-102,180,102,start);rows.push((i?'B':'A')+'  '+fmt(s,2)+' m')}
 tag(fmt(time,2)+' sn',586,42,gold,23)
 return (v.mode?'İlk 6 saniye':'Durma deneyi')+'   ·   '+rows.join('    ·    ')+'    ·    '+(v.mode?'Yatay hareket':'Yol adına dokunarak zemini değiştir.')
}
function crane(){
 let d=v.d*t,x=239+(v.m===1||v.m===3?134*d:0),y=339-(v.m===0?46*d:0),horiz=v.m===3
 tag(desc('m'),188,44,mint);tag('İşaretli kuvvetin işi   '+fmt(work(v,t))+' J',936,45,gold,22)
 if(!horiz){cable(x,0,x,y-108,'#8b9da8');line(x,y-108,x-61,y-61,ink,6);line(x,y-108,x+61,y-61,ink,6)}
 else {line(x+58,y,x+195,y,ink,7);line(70,412,1112,412,ink,7)}
 oval(x,411,85,10,'#12172e77');asset('kutu',x,y,157,147)
 let size=59+v.f*1.1
 if(!horiz){arrow(x+94,y,x+94,y-size,gold,7);tag(desc('f'),x+156,y-size/2,gold)}
 else {arrow(x+68,y,x+68+size,y,gold,7);tag(desc('f'),x+124,y-55,gold)}
 if(t>.05&&v.m!==2){if(!v.m)arrow(124,339,124,y,mint,5);else arrow(239,227,x,227,mint,5)}
 tag('Yer değiştirme    '+(v.m===2?'0':fmt(d))+' m',600,447,mint)
 hot(x-86,y-79,173,156,start)
 return desc('f')+'   ·   '+(v.m===2?'Yer değiştirme yok':v.m===1?'Kuvvet yukarı, hareket yatay':v.m===0?'Kuvvet ve hareket yukarı':'Kuvvet ve hareket sağa')+'   ·   İş '+fmt(work(v,t))+' J'
}
function balanceScale(){
 let N=weight(v),y=168+N*.97
 tag(desc('p'),600,43,gold,24);hot(498,14,205,62,()=>flip('p'))
 box(79,72,485,352,'#0b1b30c9',25,'#8b9cb8');box(634,72,489,352,'#0b1b30c9',25,'#8b9cb8')
 txt('Eşit kollu terazi',321,108,23);txt('Dinamometre',878,108,23)
 line(323,188,323,332,'#a5b5bd',17);line(269,333,377,333,'#b8d5dd',15)
 line(172,193,471,193,gold,10);sphere(323,193,15,mint)
 for(let x of [172,471]){for(let d of [-1,1])line(x,193,x+59*d,288,'#b7c5d6');oval(x,288,65,10,'#c19b55',gold)}
 asset('kutu',172,248,81,76);box(425,227,92,58,'#808d9d',10,'#c5d4db');txt(desc('g'),471,255,20)
 box(767,139,99,145,'#24506d',10,'#99bbde')
 for(let j=0;j<10;j++)line(844,168+9.7*j,863,168+9.7*j,ice,1.6)
 for(let i=0;i<17;i++)line(807+14*(i%2?1:-1),148+i*(y-148)/17,807-14*(i%2?1:-1),148+(i+1)*(y-148)/17,gold,3)
 line(790,y,862,y,red,6);line(807,y,807,y+43,ice,4);asset('kutu',807,y+65,70,65)
 arrow(955,177,955,197+N*1.15,gold,5);txt('Ağırlık',1026,194,20,gold)
 tag(desc('g'),323,378,mint,25);tag(fmt(N,2)+' N',882,378,gold,25)
 hot(98,200,169,115,()=>flip('g'));hot(720,122,212,218,()=>flip('p'))
 return desc('p')+'   ·   Kütle  '+desc('g')+'    ·    Ağırlık  '+fmt(N,2)+' N    ·    Konuma dokunarak yolculuk et.'
}
function sound(){
 let [ref,abs,tr]=portions[v.m],speed=t*2.55
 box(36,56,1128,366,'#081a30c9',21,'#9daac4')
 asset('hoparlor',185,256,196,232)
 let col=['#90d8eaa8','#297777','#ca9053','#bac2cf'][v.m]
 box(597,115,66,247,col,7,ice);for(let i=0;i<13;i++)line(603,122+19*i,656,122+19*i,'#ffffff77',2)
 tag(desc('m'),631,76,mint);hot(562,56,140,316,()=>flip('m'));hot(88,129,208,266,start)
 for(let j=0;j<4;j++){let r=speed-j*.11
 if(r>0&&r<1)arc(238+r*302,226,53,-.65,.65,gold,v.a?8:4)
 if(r>1&&r<2.4){arc(670+(r-1)*288,211,48,-.8,.8,mint,1+tr*(v.a?.12:.06));arc(587-(r-1)*185,295,46,pi-.72,pi+.72,gold,1+ref*(v.a?.12:.06));halo(629,228,abs+19,'#ff9062ca')}}
 arrow(311,185,559,185,ice);arrow(563,289,325,289,gold);arrow(696,187,1030,187,mint)
 if(t>=.39){tag('Yansıyan  %'+ref,418,349,gold);tag('Soğurulan  %'+abs,634,397,red,19);tag('İletilen  %'+tr,930,249,mint)}
 return t<.39?'Hoparlöre dokun. Bir panelin iki tarafını gözle.':'Örnek enerji payları   ·   Yansıyan %'+ref+'   ·   Soğurulan %'+abs+'   ·   İletilen %'+tr
}

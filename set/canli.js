'use strict'
function peas(){
 let cells=cross(v),n=8*2**v.n,m=Math.floor(n*t),yellow=seeds.slice(0,m).filter(x=>x!=='aa').length
 box(35,22,516,435,'#0a1d2ce8',23,'#89b8bc')
 tag(desc('a')+'   ×   '+desc('b'),298,63,mint,29);txt('Olası tohumlar',314,422,20,ice)
 for(let i=0;i<2;i++){
 tag(desc('a')[i],231+178*i,131,mint,23);tag(desc('b')[i],95,216+i*123,gold,23)}
 for(let j=0;j<4;j++){
 let x=231+178*(j%2),y=216+123*Math.floor(j/2),k=cells[(j%2)*2+Math.floor(j/2)]
 box(x-83,y-54,166,108,'#365064',16,'#638696');sphere(x-24,y,33,k==='aa'?'#89d048':'#ffdb43');txt(k,x+39,y,25)}
 hot(138,93,370,69,()=>flip('a'));hot(42,156,97,244,()=>flip('b'))
 box(578,49,588,384,'#071e2ce6',23,'#bcddcb');txt('Bahçem   ·   '+m+' / '+n,874,99,24,mint)
 for(let i=0;i<n;i++){let x=631+i%8*69,y=164+Math.floor(i/8)*63;oval(x,y,26,26,'#112131','#355866')
 if(i<m)sphere(x,y,25,seeds[i]==='aa'?'#85cb42':'#ffda35')}
 txt(m?'Sarı   '+yellow+'      Yeşil   '+(m-yellow):'Tohum tepsisine dokun',875,398,23,gold);hot(578,51,586,379,start)
 return 'Beklenen sarı %'+25*cells.filter(k=>k!=='aa').length+'    ·    Yeşil %'+25*cells.filter(k=>k==='aa').length+(m?'    ·    Gözlenen sarı %'+fmt(yellow/m*100):'    ·    A sarı, a yeşil aleli')
}
function reaction(){
 let products=chemistry(v)
 function atom(x,y,type){sphere(x,y,type?24:15,type?'#ed534d':'#e2ecff')}
 function molecule(x,y,type){if(type===2){for(let k of [-1,1]){line(x,y,x+k*30,y+23,ice,8);atom(x+k*30,y+23,0)}atom(x,y,1)}
 else {let u=type?24:15;atom(x-u,y,type);atom(x+u,y,type)}}
 for(let j=0;j<=1;j++){
 let x=57+j*583;box(x,77,504,312,'#0a1c32a9',26,'#defbf9');tag(j?'Sonra':'Önce',x+252,45,mint)
 let [a,b,z]=j?products:[v.h,v.o,0]
 if(j&&t<1){txt(t?'Bağlar yeniden düzenleniyor':'Sonucu tahmin et',x+252,205,22);box(x+94,249,316,9,'#243951');if(t)box(x+94,249,316*t,9,mint);hot(x,77,504,312,start);continue}
 let items=[...Array(z).fill(2),...Array(a).fill(0),...Array(b).fill(1)]
 for(let i=0;i<items.length;i++)molecule(x+92+(i%3)*160,134+Math.floor(i/3)*95,items[i])
 txt(a+' H₂   +   '+b+' O₂   +   '+z+' H₂O',x+252,429,23,gold)}
 tag('→',600,234,mint,26,78)
 return 'Kapalı sistem    ·    H  '+2*v.h+'    ·    O  '+2*v.o+'    ·    Toplam '+(2*v.h+32*v.o)+' u'+(t===1?'    ·    '+products[2]+' su molekülü oluştu.':'    ·    Beyaz H, kırmızı O')
}
const scenes={denge:mix,lamba:light,kollar:light,surtunme:race,direnc:light,hal:phases,bezelye:peas,yansima:mirror,seker:pour,akim:meter,is:crane,mercek:lens,ses:sound,tepkime:reaction,sogurma:sun,genlesme:metalRing,buz:phases,kutle:balanceScale,isin:tunnel,ayirac:dye}
setup()

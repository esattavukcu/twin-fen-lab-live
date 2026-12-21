'use strict'
const glass=(x,w,f,col,b=386,h=242)=>{
 const l=x-w/2,y=b-h,s=b-h*clip(f,0,.97)
 oval(x,b+9,w*.6,16,'#11223755')
 box(l,y,w,h,grad(l,0,l+w,0,'#123044a8','#f6ffffa0','#ffffff30','#ffffff74','#15364b70'),12,'#f4ffff')
 oval(x,b-2,w/2,12,'#abcddd75','#efffff')
 if(f>.001){box(l+4,s,w-8,b-s,col,4);oval(x,b-3,w/2-4,10,col);oval(x,s,w/2-4,11,col,'#e1ffffcf')}
 box(l+4,y+3,w-8,h-3,grad(l,0,l+w,0,'#14304270','#ffffff59','#e4f6ff07','#00000012','#ffffff67','#11223445'),8)
 line(l+19,y+18,l+19,b-21,'#ffffffa1',5);oval(x,y,w/2,12,'#c4f5fc2e','#ffffff',3)
 for(let i=1;i<10;i++)line(x+w/2-9,b-i*h/10,x+w/2-(i%2?23:36),b-i*h/10,'#efffff',2)
}
function mix(){
 const p=clip((t-.15)/.72),temp=balance(v),shade=d=>'hsla('+(209-clip((d-20)/40)*200)+',78%,52%,.82)'
 for(let [x,m,k,d,key,name] of [[245,v.a,'a',v.x,'x','A'],[955,v.b,'b',v.y,'y','B']]){
 tag(name+'   ·   '+desc(k)+'    '+desc(key),x,49,ice,23)
 c.save();c.translate(x,235-45*Math.sin(pi*t));c.rotate((x<600?1:-1)*Math.sin(pi*t)*.68)
 glass(0,182,m/350*(1-p),shade(d),145,254);c.restore()
 if(p>0&&p<1){let sign=x<600?1:-1;c.beginPath();c.moveTo(x+sign*(97+60*Math.sin(pi*t)),113+38*Math.sin(pi*t));c.quadraticCurveTo(x+sign*303,100,600-sign*56,367-p*175);c.strokeStyle=shade(d);c.lineWidth=12;c.stroke()}
 hot(x-106,121,212,264,(_,y)=>change(k,350*(380-y)/254),true);hot(x-99,405,198,56,()=>flip(k));hot(x-118,25,236,47,()=>flip(key))
 tag('↕  Su miktarı',x,432,mint,19)}
 glass(600,276,(v.a+v.b)/690*p,p<1?'#66bcded1':shade(temp),402,220)
 tag(p===1?deg(temp):'Karışım',600,312,gold,30)
 tag('Tahmin   '+deg(v.guess),600,49,gold,22);hot(478,18,248,60,()=>flip('guess'));hot(466,190,268,222,start)
 return t<1?(t?'Su örnekleri karışıyor…':'Suyu sürükleyerek miktarı ayarla. Son sıcaklığı tahmin et.'):'Denge  '+deg(temp)+'   ·   '+(v.x===v.y?'Net ısı aktarımı yok':(v.x>v.y?'A’dan B’ye':'B’den A’ya')+' ısı aktarıldı')+'   ·   Tahmin farkı '+deg(Math.abs(v.guess-temp))
}
function pour(){
 let end=sugar(v),time=t*120
 for(let i=0;i<2;i++){let x=322+556*i,a=i?end:48,frac=clip(time/a),f=i?v.g:1,turn=i&&v.s&&frac<1?Math.sin(time*1.7):0
 tag(i?'B   ·   '+deg(v.t)+'   ·   '+desc('g'):'A   ·   20 °C   ·   Toz',x,47,i?gold:mint,22)
 glass(x,245,.77,'#49b7dfa8',376,233)
 if(i&&v.s){line(x+83+turn*15,89,x+turn*60,338,'#34475c',16);line(x+82+turn*15,89,x+turn*60,338,'#d8e2e5',10);oval(x+turn*60,338,24,12,'#c6cbce','#fff')}
 let a1=1-frac
 if(!f){let w=52*Math.cbrt(a1);box(x-w/2,370-w,w,w,'#fffef9',4)}
 else for(let j=0;j<Math.ceil(a1*120);j++){let u=(j*731%184)-92;oval(x+u,368-j*953%23-85*Math.abs(turn*Math.sin(j)),f===1?4:2,3,'#fff')}
 tag(frac===1?'Bitti  ·  '+fmt(a)+' sn':fmt(5*a1,2)+' g  katı',x,433,ice)
 if(i)hot(x-120,128,240,250,()=>flip('s'))}
 tag('5 g şeker',600,205);tag('100 g su',600,255)
 return 'Örnek süre   '+fmt(time)+' sn   ·   '+(t===0?'A durgun. B bardağına dokunarak karıştırmayı değiştir.':time>=Math.max(48,end)?'Her iki bardakta da 5 g şeker çözündü.':'Katı şekeri karşılaştır.')
}
function sun(){
 for(let i=0;i<2;i++){
 let x=325+550*i,k=i?'b':'a',temp=heat(v,v[k],t),col=['#151a23','#2185cc','#efede6'][v[k]]
 tag((i?'B':'A')+'   ·   '+desc(k),x,49,i?gold:mint,23)
 if(v.l!==2)for(let j=-1;j<=1;j++)arrow(x+j*75-88,92,x+j*75-22,158,v.l?'#fffbd0aa':'#ffe483',5)
 oval(x,391,143,17,'#0b16244a');box(x-115,186,230,195,col,20);oval(x,374,115,19,col)
 box(x-115,190,230,185,grad(x-115,0,x+115,0,'#0005','#ffffff43','#fff0','#0003'),18)
 oval(x,191,115,20,'#75bfdc','#cbdde9',8);tag(deg(temp),x,289,ice,29)
 line(x+142,176,x+142,366,ink,22);line(x+142,181,x+142,366,'#f7f9f1',13);line(x+142,358,x+142,358-167*(temp-15)/30,red,8);oval(x+142,365,12,12,red,ink,3)
 hot(x-130,160,250,248,()=>flip(k))}
 tag(desc('l'),600,60,gold);hot(527,34,146,52,()=>flip('l'))
 return fmt(t*v.t)+' dk   ·   A  '+deg(heat(v,v.a,t))+'     B  '+deg(heat(v,v.b,t))+'   ·   Başlangıç 20 °C'
}
function phases(){
 let simple=id==='buz',model=curve(v,simple),{temp,i,f,state}=model.at(t),part=i===0?0:i===1?f:i===2?1:i===3?1-f:0
 tag(simple?'Su   ·   1 atm':desc('m')+'   ·   1 atm',269,39,ice,22)
 glass(270,288,.68*part,'#198fccb5',385,254)
 if(i<2)for(let k=0;k<9;k++){let size=65*Math.sqrt(1-part);let x=192+k%3*76,y=348-Math.floor(k/3)*size-116*part
 c.save();c.translate(x,y);c.rotate(.22*Math.sin(3*k));box(-size/2,-size/2,size,size,grad(0,-32,0,25,'#ffffff','#7ac8ee','#eaffff'),7,'#fff');c.restore()}
 if(i>2)for(let k=0;k<(i===4?45:Math.floor(45*f));k++)oval(154+k*77%230,371-177*part-((k*53+t*410)%(265-177*part)),6,6,'#d0f5ffcf','#227b99')
 if(i===3)for(let j=0;j<24;j++)oval(156+j*81%224,374-((51*j+1200*t)%(164*part||1)),5,5,'#fff8','#fff')
 tag(state+'   ·   '+deg(temp),270,281,gold,25)
 box(111,407,318,51,v.cold?'#12476b':'#78332b',13);txt(v.cold?'↓   Soğutma':'↑   Isıtma',270,433,22)
 hot(110,405,325,60,()=>flip('cold'))
 box(512,28,647,419,'#08192def',22,'#7dabc9');txt(simple?'Suyun sıcaklığı':'Sıcaklık  (°C)',840,63,22)
 let x=a=>614+504*a,y=d=>345-(d-model.T[0])/(model.T[5]-model.T[0])*240
 for(let d of [model.m,model.b]){line(614,y(d),1119,y(d),'#7c98b8',2,[5,8]);txt(fmt(d)+'°',565,y(d),19)}
 arrow(614,355,614,89,ice,2);arrow(614,355,1130,355,ice,2)
 c.beginPath();for(let j=0;j<=Math.ceil(t*400);j++){let s=Math.min(t,j/400);c.lineTo(x(s),y(model.at(s).temp))}c.strokeStyle=mint;c.lineWidth=5;c.stroke();oval(x(t),y(temp),9,9,gold)
 txt(fmt(model.total*t)+' sn',837,400,24,gold);txt('0',615,377,17);txt(fmt(model.total,0)+' sn',1070,380,17)
 hot(600,89,540,293,a=>{stop();t=clip((a-614)/504);draw()},true)
 if(!model.total)return state+'   ·   '+deg(temp)+'   ·   Isı akışını ters çevir.';return fmt(model.total*t)+' sn   ·   '+state+'   ·   '+deg(temp)+(i>=3?'   ·   Buhar tanecikleri temsili':model.total===0?'   ·   Bu yönde modelin sınırındasın.':'   ·   Grafiği sürükle')
}
function metalRing(){
 let d=hole(v),ok=d>50.06,inner=97+(d-50.06)*190,y=115+clip(t*1.4)*(ok?266:171-Math.sqrt(Math.max(0,97**2-inner**2)))
 let colors=v.m?['#697a8d','#ffffff','#8396a6','#e2e9ea','#566778']:['#986128','#ffe59b','#a45e1c','#ffe59b','#875519']
 tag('Küre  ·  50,060 mm',137,53,ice,18);tag(desc('m')+'  ·  '+deg(v.t),870,49,mint)
 line(75,286,350-inner-24,286,'#162b3a',23);line(75,281,350-inner-24,281,'#c0cdd1',10);line(80,286,80,423,'#253644',20);line(36,424,147,424,'#192837',16)
 oval(350,286,inner+35,26,grad(190,0,510,0,...colors));oval(350,283,inner,18,'#1b2b3a')
 sphere(350,y,97,'#a9b5be'); c.save();c.translate(350,286);c.scale(1,.20);arc(0,0,inner+17,0,pi,grad(-144,0,144,0,...colors),35);c.restore()
 box(691,87,452,367,'#081a30ea',24);oval(917,242,146,146,grad(775,90,1050,325,...colors));oval(917,242,inner,inner,ink);oval(917,242,97,97,null,'#fcfff4',2)
 txt(fmt(d,3)+' mm',917,239,23,gold);txt('Beyaz çizgi küre çapını gösterir',917,415,19)
 hot(700,91,430,320,(_,y)=>change('t',160-(y-90)*.6),true)
 return 'Değişim büyütüldü   ·   İç çap '+fmt(d,3)+' mm   ·   '+(t===1?(ok?'Küre geçti':'Küre takıldı'):'Halkayı ısıt veya soğut.')
}
function dye(){
 let sample=indicator(v),cols=v.a?['#e14146','#884ba9','#2475d4']:['#e43d80','#7e3ca7','#15a78a'],types=['Asit','Nötr','Baz'],names=v.a?['Kırmızı','Mor','Mavi']:['Pembe','Mor','Yeşil']
 for(let j=0;j<4;j++){let x=150+286*j,z=j===3?sample:j,show=j<3||t>.62
 tag(j===3?desc('m'):types[j],x,52,j===3?gold:ice)
 glass(x,158,.54,show?cols[z]+'dd':'#aeedff89',371,193)
 tag(show?names[z]:'?',x,418,ice,22)
 if(j===3){box(x-10,88,20,63,'#b1def9',7,ink);box(x-15,79,30,30,'#172537',7)
 if(t<.63)oval(x,155+Math.pow(t/.63,2)*123,8,11,cols[1]);hot(x-98,78,195,283,start)}}
 return desc('a')+'   ·   '+(t===1?desc('m')+'  ·  '+types[sample]+'   ·   Tahminin '+desc('g'):'Soldaki üç referansla karşılaştır. Her denemede taze örnek kullanılır.')
}

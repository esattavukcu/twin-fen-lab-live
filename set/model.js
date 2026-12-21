'use strict'
const table='tezgah',board='devretahta',opt='../golge/sahne',planet='../mevsim/uzay'
const pick=(label,s,d=0)=>[label,s.split('|'),d],slider=(label,lo,hi,step,d,u='')=>[label,lo,hi,step,d,u]
const count=s=>slider(s,1,3,1,1),metal=pick('Tel','Bakır|Alüminyum|Nikrom',2),panel='Siyah|Mavi|Beyaz'
const models={
 denge:[table,'Karıştır',2.6,{a:slider('A · Su',50,300,50,100,'g'),x:slider('A · Sıcaklık',5,85,5,20,'°C'),b:slider('B · Su',50,300,50,100,'g'),y:slider('B · Sıcaklık',5,85,5,60,'°C'),guess:slider('Tahmin',5,85,1,40,'°C')}],
 lamba:[board,'',0,{n:count('Pil sayısı'),b:count('Ampul sayısı'),on:pick('Anahtar','Açık|Kapalı',1)}],
 kollar:[board,'',0,{p:pick('Bağlantı','Seri|Paralel'),a:pick('Ampul A','Takılı|Söküldü'),b:pick('Ampul B','Takılı|Söküldü'),on:pick('Anahtar','Açık|Kapalı',1)}],
 direnc:[board,'',0,{m:metal,l:slider('Uzunluk',1,12,1,3,'m'),s:pick('Kesit alanı','0,1 mm²|0,25 mm²|0,5 mm²|1 mm²',2),on:pick('Anahtar','Açık|Kapalı',1)}],
 akim:[board,'',0,{u:slider('Gerilim',0,12,1,6,'V'),r:pick('Direnç','4 Ω|8 Ω|12 Ω',1),on:pick('Anahtar','Açık|Kapalı',1)}],
 surtunme:['pistler','Bırak',6,{mode:pick('Ortam','Yüzey|Hava ve su'),a:pick('A yolu','Buz|Tahta|Kum',1),b:pick('B yolu','Buz|Tahta|Kum',2),v:slider('İlk sürat',2,8,1,6,'m/s'),s:pick('Ön kesit','Dar|Geniş')}],
 hal:[table,'Başlat',18,{m:pick('Saf madde','Su|Etanol'),cold:pick('Isı akışı','Isıt|Soğut'),g:slider('Kütle',50,200,50,100,'g'),w:slider('Güç',100,500,100,300,'W')}],
 buz:[table,'Başlat',10,{m:pick('Başlangıç','Buz|Su|Buhar'),cold:pick('Isı akışı','Isı ver|Isı çek'),w:slider('Güç',100,500,100,300,'W')}],
 bezelye:['bahce','Yetiştir',1.15,{a:pick('Birinci ebeveyn','AA|Aa|aa',1),b:pick('İkinci ebeveyn','AA|Aa|aa',1),n:pick('Grup','8 tohum|16 tohum|32 tohum',1)}],
 yansima:[opt,'',0,{a:slider('Kaynak açısı',-52,52,1,38,'°'),r:slider('Ayna eğimi',-10,10,1,0,'°'),z:pick('Ölçüm','Açılar açık|Açılar gizli')}],
 seker:[table,'Şekeri ekle',10,{t:slider('B · Su',10,60,5,20,'°C'),g:pick('B · Şeker','Küp|Toz|Pudra',1),s:pick('B · Kaşık','Durgun|Karıştır')}],
 is:['depo','Hareket et',3.4,{m:pick('Eylem','Kaldır|Yatay taşı|Sabit tut|Yatay çek'),f:slider('Kuvvet',10,50,5,20,'N'),d:slider('Uzaklık',1,5,1,3,'m')}],
 mercek:[opt,'',0,{m:pick('Mercek','İnce kenarlı|Kalın kenarlı|Merceksiz'),f:slider('Odak uzaklığı',15,40,1,25,'cm'),h:slider('Demet aralığı',2,6,1,5,'cm')}],
 ses:['muzik','Ses gönder',3,{m:pick('Panel','Cam|Akustik keçe|İnce kumaş|Beton'),a:pick('Kaynak','Düşük|Yüksek',1)}],
 tepkime:[board,'Tepkime',2.2,{h:slider('H₂ molekülü',2,6,1,2),o:slider('O₂ molekülü',1,3,1,1)}],
 sogurma:['bahce','Başlat',8,{a:pick('A · Renk',panel),b:pick('B · Renk',panel,2),l:pick('Işık','Güneş|Bulutlu|Gölge'),t:slider('Süre',5,30,5,15,'dk')}],
 genlesme:[table,'Küreyi dene',1.6,{m:pick('Halka','Pirinç|Çelik|Alüminyum'),t:slider('Sıcaklık',-20,160,5,20,'°C'),g:pick('Tahmin','Geçer|Takılır')}],
 kutle:[planet,'',0,{p:pick('Konum','Dünya|Ay'),g:slider('Yük',1,10,1,4,'kg')}],
 isin:[opt,'',0,{light:pick('Kaynak','El feneri|Noktasal'),d:pick('Doğrultu','Yukarı|Yatay|Aşağı',1),a:slider('Perde A',-15,15,1,0,'cm'),b:slider('Perde B',-15,15,1,7,'cm'),c:slider('Perde C',-15,15,1,0,'cm')}],
 ayirac:[table,'Damlat',1.3,{a:pick('Ayıraç','Mor lahana|Turnusol'),m:pick('Gizemli örnek','K şişesi|L şişesi|M şişesi'),g:pick('Tahmin','Asit|Nötr|Baz')}]
}
function init(id){return Object.fromEntries(Object.entries(models[id][3]).map(([k,a])=>[k,Array.isArray(a[1])?a[2]:a[4]]))}
const clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
function balance(v){return (v.x*v.a+v.y*v.b)/(v.a+v.b)}
function circuit(id,v){
 let n=v.n||1,b=id==='kollar'?2:v.b||1,p=v.p,a=id!=='kollar'||!v.a,z=id!=='kollar'||!v.b
 let wire=id==='direnc'?[.0175,.028,1.1][v.m]*v.l/[.1,.25,.5,1][v.s]:0
 let power=v.on&&(p||a&&z)?(n/((p?1:b)+wire/5))**2:0
 return {b,n,wire,powers:Array.from({length:b},(_,i)=>(i?z:a)?power:0)}
}
function travel(v,i,t){
 if(v.mode){let k=[.015,.32][i]*(v.s?2:1);return [Math.log1p(k*v.v*t)/k,v.v/(1+k*v.v*t)]}
 let d=[.75,1.8,3.4][i?v.b:v.a],s=Math.min(t,v.v/d)
 return [s*v.v-d*s*s/2,Math.max(0,v.v-d*s)]
}
function curve(v,simple){
 const [m,b,cs,cl,cg,L,V]=!simple&&v.m?[-114,78.4,1.45,2.44,1.43,109,840]:[0,100,2.1,4.18,2,334,2256]
 let q=[0,cs*15,cs*15+L,cs*15+L+(b-m)*cl];q.push(q[3]+V,q[3]+V+cg*15)
 const T=[m-15,m,m,b,b,b+15],start=simple?[0,q[2]+20*cl,q[5]][v.m]:v.cold?q[5]:0
 const end=v.cold?0:q[5],total=Math.abs(end-start)*(simple?100:v.g)/v.w
 return {total,m,b,T,start,end,at(t){
 let e=start+(end-start)*clip(t),i=0;while(i<4&&e>=q[i+1])i++
 let f=(e-q[i])/(q[i+1]-q[i])
 return {temp:T[i]+f*(T[i+1]-T[i]),i,f,state:['Katı',v.cold?'Donma':'Erime','Sıvı',v.cold?'Yoğuşma':'Kaynama','Gaz'][i]}}}
}
const cross=(v)=>['AA','Aa','aa'][v.a].split('').flatMap(a=>['AA','Aa','aa'][v.b].split('').map(b=>[a,b].sort().join('')))
const group=(v,random=Math.random)=>Array.from({length:8*2**v.n},()=>cross(v)[Math.floor(random()*4)])
const sugar=v=>48*[2,1,.52][v.g]/((1+.02*(v.t-20))*(v.s?2:1))
const work=(v,t)=>v.f*v.d*t*Number(v.m===0||v.m===3)
const portions=[[60,10,30],[12,68,20],[8,17,75],[85,12,3]]
const heat=(v,i,t)=>20+22*[.92,.55,.18][i]*[1,.45,0][v.l]*(1-Math.exp(-v.t*t/17))
const hole=v=>50*(1+[19,12,23][v.m]*1e-6*(v.t-20))
const chemistry=v=>{let n=Math.min(Math.floor(v.h/2),v.o);return [v.h-2*n,v.o-n,2*n]}
const gate=(v,i)=> (1-v.d)*(i+1)*4
const blocked=v=>[v.a,v.b,v.c].findIndex((h,i)=>Math.abs(h-gate(v,i))>1)
const mirrorAngles=v=>({incident:Math.abs(v.a-v.r),reflected:2*v.r-v.a})
const lensAt=(v,x,h)=>h*(1+(v.m===2?0:v.m===1?1:-1)*x/(10*v.f))
const reading=v=>{let R=[4,8,12][v.r],U=v.on?v.u:0;return {U,R,I:U/R}}
const indicator=v=>[2,0,1][v.m]
const weight=v=>v.g*(v.p?1.62:9.81)
if(typeof module!=='undefined')module.exports={models,init,balance,circuit,travel,curve,cross,group,sugar,work,portions,heat,hole,chemistry,gate,blocked,weight,mirrorAngles,lensAt,reading,indicator}

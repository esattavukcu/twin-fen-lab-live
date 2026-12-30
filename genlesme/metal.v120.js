'use strict'
const g=id=>document.getElementById(id),el=t=>document.createElement(t),txt=(id,t)=>g(id).textContent=t
const set=(id,k,v)=>g(id).setAttribute(k,v),press=(id,b)=>set(id,'aria-pressed',b)
const number=(x,d=3)=>x.toFixed(d).replace('.',','),unit=(x,d)=>number(x,d)+' mm'
const key='twin-halka-43'
function load(k){try{return JSON.parse(localStorage.getItem(k))||[]}catch{return []}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{txt('result','Bu oturumda kayıtlar geçici olarak tutuluyor.')}}
let s=Halka.initial(),rail=false,done=false,choice='',raf=0,rows=load(key),memo=load(key+'-yorum')
g('reflection').value=typeof memo==='string'?memo:''
g('reflection').oninput=()=>write(key+'-yorum',g('reflection').value)
const colorSets=[
 ['#74461d','#eabb62','#99612c','#fbe6a4','#773c16'],
 ['#32495b','#bdcdd8','#50667a','#d2e2ea','#374e5e'],
 ['#607e8a','#f2fbff','#87999f','#f7fbfa','#587283'],
 ['#7e311d','#e38f6b','#89341f','#ffcaac','#8d361b'],
 ['#2d373e','#afbac1','#344152','#adb8c3','#4f5b62']
]
const ballSet=[['smallBall',-40],['equalBall',0],['largeBall',60]]
let previous11=null,lastDrop=null
const selectSound=()=>globalThis.temas?.([1280,.12,.078,0,980],[2570,.08,.032])
function impact(){
 if(rail){if(Halka.rail(s).touch)globalThis.temas?.([245,.18,.13,0,82,'triangle'],[800,.14,.05,0,420,'noise']);return}
 if(Halka.ring(s).clear)globalThis.temas?.([188,.18,.23,0,80,'triangle'],[740,.13,.09,0,250,'noise'],[384,.1,.05,.091,170])
 else globalThis.temas?.([1220,.45,.125],[2610,.32,.06],[3410,.11,.024],[810,.19,.045,.045])
}
function threshold(){
 if(rail)return ''
 const comparable=lastDrop&&lastDrop.m===s.m&&lastDrop.ball===s.ball&&(lastDrop.offset??60)===(s.offset??60)&&Math.abs(lastDrop.t-s.t)===5
 if(comparable&&Halka.ring(lastDrop).clear!==Halka.ring(s).clear){
   const lo=Math.min(lastDrop.t,s.t),hi=Math.max(lastDrop.t,s.t)
   return lo+' °C’de geçmedi, '+hi+' °C’de geçti. Aradaki hangi sıcaklıkları denemedik?'
 }
 if(s.m!==0||s.ball!==20||(s.offset??60)!==60)return ''
 const clear=Halka.ring(s).clear
 const lower=Halka.ring({...s,t:s.t-5}).clear
 return clear?(lower?'Küre geçti. Halka 5 °C daha soğukken de geçer mi?':'Geçti! Halkayı 5 °C soğut. Bu kez ne olacak?'):'Küre takıldı. Sadece halkayı ısıt. Geçebildiği en düşük ayarı bul.'
}
for(const [id,n] of ballSet)g(id).onclick=()=>{if(!raf){selectSound();s.offset=n;setup()}}
function picture(u){
 if(rail){
  const a=Halka.rail(s,u)
  // A 190 mm-wide detail of the joint, referenced to the same scale at every temperature.
  const w=50-a.gap/3.8
  g('east').style.width=g('west').style.width=w+'%'
  txt('clearance',unit(a.gap,1));g('line').style.width=a.gap/1.9+'cqw'
  return
 }
 const a=Halka.position(s,u),r=a.bore,b=a.outer
 const labelY=Math.min(205,a.y)
 set('ballTag','transform','translate(0 '+labelY+')')
 const angle=Math.atan2(a.y-labelY,390-234)
 const connector='M219 0L'+(390-a.radius*Math.cos(angle))+' '+(a.y-labelY-a.radius*Math.sin(angle))
 for(const id of ['ballLine','ballLine2'])set(id,'d',connector)
 txt('ballTemp',s.ball+' °C')
 txt('ringName',Halka.materials[s.m]+' halka')
 txt('ringTemp',s.t+' °C')
 set('ball','cy',a.y-262);set('ball','r',a.radius)
 const half=(size,k)=>'M-'+size+' 0A'+size+' '+size*.2+' 0 0 '+k+' '+size+' 0L'+r+' 0A'+r+' '+r*.2+' 0 0 '+(1-k)+' -'+r+' 0Z'
 const edge=(size,k)=>'M-'+size+' 0A'+size+' '+size*.2+' 0 0 '+k+' '+size+' 0v10A'+size+' '+size*.2+' 0 0 '+(1-k)+' -'+size+' 10Z'
 set('rim','d',edge(b,0));set('inside','d',edge(r,1))
 for(const id of ['back','front'])set(id,'fill',s.m===0?'url(#brass)':'url(#alloy)')
 set('back','d',half(b,1));set('front','d',half(b,0))
 colorSets[s.m].forEach((v,i)=>set('tone'+i,'stop-color',v))
 txt('caption',Halka.materials[s.m]+' halka · Çelik küre · Ölçüler aynı oranda')
}
const answer=(st,isRail)=>isRail?Halka.rail(st).trend:Halka.ring(st).clear?'Geçer':'Geçmez'
function numbers(st,isRail,observed){
 if(isRail){
  const a=Halka.rail(st)
  return 'Başlangıç 20 °C · '+unit(st.gap,1)+'\nHedef '+st.weather+' °C'+(observed?' · '+unit(a.gap,1)+(a.touch?' · Uçlar temas etti':''):'')
 }
 const r=Halka.ring(st)
 return 'Model · Halka iç çapı '+unit(r.inner,r.digits)+'\nKüre çapı '+unit(r.ball,r.digits)+(observed?'\nÇap farkı '+unit(r.delta,r.digits):'')
}
function ui(){
 g('table').hidden=g('metals').hidden=g('second').hidden=rail
 g('track').hidden=g('spacing').hidden=!rail
 for(const [id,n] of ballSet){press(id,n===(s.offset??60));g(id).disabled=!!raf}
 const hunt=done?threshold():''
 if(done&&!rail)lastDrop={...s}
 g('keep11').hidden=!previous11||rail||done
 if(previous11)txt('keep11','Önceki deneyi kaydet')
 g('previous').hidden=!lastDrop||done||rail
 if(lastDrop)txt('previous',(previous11?.choice?'Tahmin '+previous11.choice+' · ':'')+Halka.materials[lastDrop.m]+' '+lastDrop.t+' °C · Küre '+unit(Halka.ring(lastDrop).ball,3)+' · '+answer(lastDrop,false))
 press('lab',!rail);press('train',rail)
 g('material').selectedIndex=s.m;g('size').selectedIndex=s.gap/6-1
 const T=rail?s.weather:s.t;g('temp').max=rail?70:160;g('temp').value=T;g('warm').disabled=T>=(rail?70:160);g('cool').disabled=T<=-20
 txt('label',rail?'Ray sıcaklığı':'Halka');txt('reading',T+' °C');g('sphere').value=s.ball;txt('sphereValue',s.ball+' °C')
 txt('ask',rail?'Boşluk nasıl değişir?':'Küre geçer mi?')
 const opts=g('options');opts.replaceChildren()
 for(const t of rail?['Daralır','Genişler','Değişmez']:['Geçer','Geçmez']){
  const b=el('button');b.textContent=t;b.setAttribute('aria-pressed',choice===t);b.disabled=done||!!raf
  b.onclick=()=>{choice=choice===t?'':t;ui()};opts.append(b)
 }
 g('take').disabled=!done;txt('count',rows.length)
 txt('numbers',done?numbers(s,rail,true):'')
 g('zoom').disabled=!done
 g('holeQ').hidden=g('holeGuess').hidden=rail||done
 for(const btn of g('holeGuess').children){
  btn.setAttribute('aria-pressed',g('idea').value===btn.textContent)
  btn.disabled=!!raf||done;btn.onclick=()=>{if(raf||done)return;g('idea').value=btn.textContent;ui()}
 }
 if(done&&!rail){
  const m=Halka.ring(s)
  g('numbers').insertAdjacentHTML('beforeend','<div style="font-size:.84em">Çap farkı büyütüldü · halka / küre</div>'+[m.inner,m.ball].map((v,i)=>'<div style="height:8px;margin:4px 0;border-right:2px solid white;background:'+(i?'#abd5ff':'#ffca71')+';width:'+(50+190*(v-50))+'%"></div>').join(''))
 }
 let feedback=raf?'Hareketi izle.':rail?'Rayların ortadaki uçları serbest. Ölçümden önce bir tahmin seçebilirsin.':'Önce tahmin et, küreyi bırak. Sonra yalnız halkayı ısıt. + ve − ile 5 °C değiştir.'
 if(done){
  const result=answer(s,rail),match=choice===result
  const explanation=rail?'Isınan raylar uzayabilir. Soğuyan raylar kısalabilir.':Halka.ring(s).contact?'Çaplar eşit. Bu modelde boşluk gerekiyor.':Halka.ring(s).clear?'Küre için yeterli açıklık var.':'Küre açıklıktan daha büyük.'
  feedback=result+' · '+(choice?(match?'Tahmininle uyumlu. ':'Tahmininden farklı. '):'')+explanation+(!rail&&s.t===20&&s.ball===20?' Yalnız halkayı 100 °C’ye getirip tekrar dene.':'')
 }
 if(hunt)feedback=(choice?(choice===answer(s,false)?'Tahminin tuttu. ':'Tekrar düşün. '):'')+hunt
 if(done&&!rail){
   const expected=s.t>20?'Delik büyür':s.t<20?'Delik küçülür':'Değişmez'
   const said=g('idea').value
   feedback='Geçiş · '+feedback+' Delik (20 °C’ye göre) · '+expected+'. '+(said?said===expected?'Delik tahminin doğru.':'Delik tahminin farklıydı.':'')
  }
  txt('result',feedback);txt('run',raf?'Durdur':done?'Yeniden dene':rail?'Boşluğu ölç':'Küreyi bırak')
 g('idea').disabled=done||!!raf
}
function setup(clear=true){
 cancelAnimationFrame(raf);raf=0;done=false
 if(clear){choice='';g('idea').value=''}
 picture(0);ui()
}
function start(){
 if(raf||done)return setup(done)
 let begin=null,heard=false
 globalThis.temas?.([920,.04,.07,0,310,'triangle'])
 function tick(t){
  if(begin==null)begin=t
  const u=Math.min(1,(t-begin)/(rail?1550:880))
  picture(u)
  if(!heard&&(rail?Halka.rail(s,u).touch:Halka.position(s,u).y>=Halka.position(s,u).bottom)){impact();heard=true}
  if(u<1)raf=requestAnimationFrame(tick)
  else{done=true;raf=0
   if(!rail)previous11={s:{...s},rail:false,choice,reason:g('idea').value}
   ui()}
 }
 raf=requestAnimationFrame(tick);ui()
}
g('run').onclick=g('apparatus').onclick=start
g('lab').onclick=()=>{if(rail){rail=false;setup()}}
g('train').onclick=()=>{if(!rail){rail=true;setup()}}
g('warm').onclick=()=>adjust(5)
g('cool').onclick=()=>adjust(-5)
function adjust(by){g('temp').value=String(Math.max(-20,Math.min(rail?70:160,Number(g('temp').value)+by)));g('temp').oninput()}
function thermal(temp){globalThis.temas?.([460+Number(temp)*3,.064,.047,0,305,'triangle'])}
g('temp').oninput=()=>{thermal(g('temp').value);s[rail?'weather':'t']=Number(g('temp').value);setup(true)}
g('sphere').oninput=()=>{thermal(g('sphere').value);s.ball=Number(g('sphere').value);setup(true)}
g('material').onchange=()=>{selectSound();s.m=g('material').selectedIndex;setup()}
g('size').onchange=()=>{s.gap=(g('size').selectedIndex+1)*6;setup()}
g('reset').onclick=()=>{previous11=lastDrop=null;s=Halka.initial();setup()}
g('guide').onclick=()=>g('info').showModal()
g('take').onclick=()=>{
 if(!done)return
 rows.push({s:{...s},rail,choice,reason:g('idea').value})
 if(!rail){previous11=null;g('keep11').hidden=true}
 txt('count',rows.length);txt('result','Kaydedildi. Şimdi bir koşulu değiştirip yeni bir tahminde bulun.');write(key,rows)
}
function show(){
 const dest=g('records');dest.replaceChildren()
 for(const row of [...rows].reverse()){
  const a=row.s,item=el('div'),b=el('button'),del=el('button')
  item.className='item'
  const title=row.rail?'Ray':Halka.materials[a.m]+' '+a.t+' °C · '+unit(50+(a.offset??60)/1000,2)+' küre · '+a.ball+' °C'
  b.textContent=[title,row.choice?'Tahminim '+row.choice:'Geçiş tahmini yok',row.reason?'Delik tahminim · '+row.reason:'',numbers(a,row.rail,true).replaceAll('\n',' · '),'Gözlem · '+answer(a,row.rail)].filter(Boolean).join(' · ')
  b.onclick=()=>{rail=row.rail;s={...a};setup();g('book').close();txt('result','Kayıt geri geldi. Bu kez ne bekliyorsun?')}
  del.textContent='Sil';del.onclick=()=>{rows=rows.filter(o=>o!==row);write(key,rows);show();txt('count',rows.length)}
  item.append(b,del);dest.append(item)
 }
 for(const row of load('twin-lab-3-genlesme')){const p=el('p');p.textContent=['Önceki kayıt',row.params,row.observation,row.note].filter(Boolean).join(' · ');dest.append(p)}
}
g('notes').onclick=()=>{show();g('book').showModal()}
setup()

g('zoom').onclick=()=>{selectSound()
 const r=Halka.ring(s)
 g('bands').innerHTML='<svg style="width:100%;background:#152941" viewBox="0 0 670 172">'+[r.inner,r.ball].map((x,i)=>{
 const y=10+80*i,p=300+(x-50)*660
 return '<rect x="0" y="'+y+'" width="'+p+'" height="58" fill="'+(i?'#bed6ee':'#ffce85')+'"/><path d="M'+(300+(s.offset??60)*.66*i)+' '+(y-6)+'v70" stroke="#36b6a7" stroke-width="4" stroke-dasharray="7 4"/><text x="12" y="'+(y+36)+'" font-size="21" fill="#061628">'+(i?'Küre':'Delik')+' · '+unit(x,r.digits)+'</text>'
 }).join('')+'</svg>'
 txt('signedDiff','İç çap − küre çapı · '+(r.delta>0?'+':'')+unit(r.delta,r.digits))
 g('closeup').showModal()
}

g('keep11').onclick=()=>{
 if(!previous11||rail||done)return
 rows.push(previous11);previous11=null;g('keep11').hidden=true
 txt('count',rows.length);write(key,rows)
}
window.readPair11=()=>[
 rail?'Ray':Halka.materials[s.m]+' '+s.t+' °C · Küre '+s.ball+' °C',
 choice?'Tahmin '+choice:'',
 rail?numbers(s,true,done).replaceAll('\n',' · '):done?'Çap farkı '+unit(Halka.ring(s).delta,Halka.ring(s).digits):unit(50+(s.offset??60)/1000,2)+' (20 °C)',
 done?answer(s,rail):'Deneme bitmedi'
].filter(Boolean).join(' · ')

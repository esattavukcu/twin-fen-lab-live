'use strict'
const $=id=>document.getElementById(id),el=(tag,s='')=>{let n=document.createElement(tag);n.textContent=s;return n}
const C=Cozelti,fmt=(x,n=2)=>Number(x.toFixed(n)).toLocaleString('tr-TR',{maximumFractionDigits:n}),pressed=(e,b)=>e.setAttribute('aria-pressed',String(b))
const cv=$('sugar'),g=cv.getContext('2d'),panels=Array.from(document.querySelectorAll('.panel')),key='twin-seker-2'
let pair=C.initial(),t=0,rate=4,lens=false,running=false,raf=0,stamp=null,drop=-1,rows=[],old=[],permanent=true,undo=[],shift=false,trial=null,W,H
const pics=['kup','toz','ince','kasik'].map(name=>{const im=new Image();im.onload=()=>{if(W)scene()};im.src=name+'.webp';return im})
try{
 const a=JSON.parse(localStorage.getItem(key)||'[]'),b=JSON.parse(localStorage.getItem('twin-lab-3-seker')||'[]')
 if(Array.isArray(a))rows=a
 if(Array.isArray(b))old=b
}catch{permanent=false}
const setupKey=()=>JSON.stringify(pair.map(c=>[c.t,c.g,c.mix[0]]))
function showPrediction(q,when=setupKey()){
 const button=$('predict87')
 button.dataset.choice=q||'Tahmin';button.dataset.when=when
 button.textContent=q&&q!=='Tahmin'?'Tahminim · '+q:'Tahmin'
}
const fields=()=>({when:$('predict87').dataset.when,q:$('predict87').dataset.choice||'Tahmin',f:$('factor').value,fixed:$('constants').value})
$('predict87').onclick=()=>$('pick87').showModal()
$('pick87').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(i<3)showPrediction(b.textContent);$('pick87').close()})
const canLog=()=>drop===0&&t>0&&(done()||!running&&[...$('alarm').options].some(o=>+o.value>0&&Math.abs(t-Number(o.value))<1e-7))
const results=()=>pair.map(d=>C.state(d,t))
const done=()=>results().every(x=>x.complete)
function stop(){running=false;stamp=null;cancelAnimationFrame(raf)}
function recall(v,alarm){
 showPrediction(v?.q,v?.when);$('factor').value=v?.f??'';$('constants').value=v?.fixed||'';const select=$('alarm')
 if(+alarm>0&&![...select.options].some(o=>+o.value===+alarm))select.add(new Option('Kaşık · '+fmt(+alarm)+' s',String(alarm)))
 select.value=String(alarm??0)
}
function snap(){undo.push({pair,t,drop,trial,form:fields(),alarm:$('alarm').value});if(undo.length>60)undo.shift()}
function setup(p,keep=false){
 stop();snap();pair=p;t=0;trial=null;drop=-1;if(!keep)recall(null,$('alarm').value);sync()
 note(C.variable(pair)>=0?'Yalnız '+C.names[C.variable(pair)].toLocaleLowerCase('tr-TR')+' farklı. Bu hâliyle deneyebilir veya önce bardakları eşitleyebilirsin.':C.check(pair))
}
function note(txt){$('msg').textContent=txt}
const spoons=[null,null]
window.pauseExtra=()=>{if(running){stop();sync()}}
window.readPair11=()=> (drop<0?'Hazır':drop>0?'Ekleniyor':fmt(t)+' s')+' · '+pair.map((c,i)=>{
 const z=C.state(c,t)
 return 'AB'[i]+' '+c.t+' °C · '+C.sugar[c.g]+' · '+(z.complete?'Bitti '+fmt(z.done)+' s':z.mixed?'Karışıyor':'Durgun')+' · Katı '+mass(z.mass)+' g'
}).join(' / ')
function spoonTimes11(){
 const times=[...new Set(pair.flatMap(c=>c.mix.slice(1)))].sort((a,b)=>a-b)
 if(!times.length)return
 const alarm=$('alarm')

 for(const at of times){
  if([...alarm.options].some(o=>+o.value===at))continue
  const option=new Option('Önceki kaşık · '+fmt(at)+' s',String(at))
  option.dataset.spoon='1';alarm.add(option)
 }
}
function differences(){
 const [a,b]=pair
 const keys=C.names.filter((_,k)=>[a.t!==b.t,a.g!==b.g,JSON.stringify(a.mix)!==JSON.stringify(b.mix)][k])
 return keys.length?keys.length+' fark · '+keys.join(' + '):'Aynı koşullar'
}
let sound=false,audio
$('effect').onclick=()=>{sound=!sound;pressed($('effect'),sound);$('effect').textContent=sound?'Ses açık':'Ses kapalı'}
function contact(sugar){
 if(!sound||!globalThis.AudioContext)return
 try{
 const a=audio??=new AudioContext()
 for(let k=0;k<(sugar?21:2);k++){
  const o=a.createOscillator(),v=a.createGain(),t0=a.currentTime+(sugar?.16+k*.017:0)
  o.type=sugar?'triangle':'sine'
  o.frequency.value=sugar?850+Math.random()*2200:[1430,2127][k]
  v.gain.setValueAtTime(sugar?.027:.035,t0)
  v.gain.exponentialRampToValueAtTime(.0001,t0+(sugar?.033:.22))
  o.connect(v).connect(a.destination);o.start(t0);o.stop(t0+.23)
 }
 }catch{}
}
function stir(i){
 if(drop>=0&&t===0){note('Karıştırmayı değiştirmek için süre başlayana kadar bekle.');return}
 if(C.state(pair[i],t).complete)return
 contact(false);snap();pair=pair.map((c,k)=>i===k?C.stir(c,t):c)
 sync();note(drop>0?'AB'[i]+(pair[i].mix[0]?' · Şeker eklenince karıştırma başlayacak.':' · Kaşık seçimi kaldırıldı.'):t>0?'AB'[i]+' · '+Math.round(t)+' s · '+differences():C.check(pair))
}
panels.forEach((node,i)=>{
 node.append($('station').content.cloneNode(true))
 node.querySelector('.glassName').textContent='AB'[i]+' bardağı'
 const range=node.querySelector('input')
 range.setAttribute('aria-label','AB'[i]+' su sıcaklığı')
 range.oninput=()=>{
  if(drop>=0)return
  if(!shift){snap();shift=true}
  pair=pair.map((d,j)=>i===j?{...d,t:Number(range.value)}:d);sync();note(C.check(pair))
 }
 range.onchange=range.onblur=()=>shift=false
 for(let k=0;k<3;k++){
  const b=el('button'),img=el('img')
  img.src=pics[k].src;img.alt='';b.append(img,el('span',C.sugar[k]))
  b.onclick=()=>{if(drop<0){contact(false);snap();pair=pair.map((d,j)=>j===i?{...d,g:k}:d);sync();note(C.check(pair))}}
  let point=null,swiped=false
  b.onpointerdown=e=>{if(e.button||drop>=0)return;point=[e.clientX,e.clientY];swiped=false;b.setPointerCapture(e.pointerId)}
  b.onpointermove=e=>{
   if(!point||drop>=0)return
   if(!swiped&&Math.hypot(point[0]-e.clientX,point[1]-e.clientY)<7)return
   swiped=true
   const floater=$('portion')
   floater.src=img.src;floater.hidden=false;floater.style.left=e.clientX+'px';floater.style.top=e.clientY+'px'
  }
  const tap=b.onclick;b.onclick=e=>{if(!swiped||!e?.detail)tap();swiped=false}
  b.onpointerup=b.onlostpointercapture=b.onpointercancel=e=>{
   if(!point)return
   point=null;$('portion').hidden=true
   if(!swiped||drop>=0||e.type!=='pointerup')return
   const dest=['left','right'].findIndex(id=>{const r=$(id).getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom})
   if(dest<0){note('Şekeri bir bardağın üzerine bırak.');return}
   contact(false);snap();pair=pair.map((d,j)=>j===dest?{...d,g:k}:d);sync();note('AB'[dest]+' için 5 g '+C.sugar[k].toLocaleLowerCase('tr')+' şeker hazır. İkisini birlikte ekle.')
  }
  node.querySelector('.choices').append(b)
 }
 const cup=$(i?'right':'left')
 node.querySelector('.mix').onclick=()=>stir(i)
 let ignore=false
 cup.onclick=e=>{if(!ignore||!e?.detail)stir(i);ignore=false}
 cup.onpointerdown=e=>{
   ignore=false
   if(e.button||!running||drop!==0||results()[i].complete)return
   cup.setPointerCapture(e.pointerId);spoons[i]={id:e.pointerId,start:e.clientX,y:e.clientY,dx:null,was:results()[i].mixed}
 }
 cup.onpointermove=e=>{
   const hand=spoons[i]
   if(!hand||hand.id!==e.pointerId||!running||drop!==0||results()[i].complete)return
   if(hand.dx===null&&Math.hypot(hand.start-e.clientX,hand.y-e.clientY)<5)return
   const rect=cup.getBoundingClientRect()
   if(hand.dx===null&&!hand.was)stir(i)
   ignore=true;hand.dx=Math.min(.66,Math.max(-.66,2*(e.clientX-rect.left)/rect.width-1))
   scene()
 }
 cup.onpointercancel=cup.onlostpointercapture=cup.onpointerup=e=>{
   const hand=spoons[i]
   if(!hand||hand.id!==e.pointerId)return
   spoons[i]=null
   if(hand.dx!==null&&!hand.was&&drop===0&&results()[i].mixed&&!results()[i].complete)stir(i)
 }
})
function scene(){
 if(!W)return
 g.clearRect(0,0,W,H)
 pair.forEach((c,i)=>{
  const z=C.state(c,t),x=W*(i ? .678 : .317),half=W*.093,bottom=H*.805,top=H*.391
  {
   const side=i?1:-1,park=!z.mixed||z.complete
   const img=pics[3],dx=park?side*half*.39:(spoons[i]?.dx??Math.sin(t*1.32)*.46)*half
   g.save();g.translate(x+dx,bottom-H*.01);g.rotate(park?side*Math.atan(half*.44/(H*.63)):.07+dx/(H*1.8))
   if(img.naturalWidth){
    const h=H*(park?.66:.76),w=h*330/2016
    g.globalAlpha=.88;g.drawImage(img,-w/2,-h,w,h)
   }
   g.restore()
  }
  if(drop<0)return
  g.save();g.beginPath();g.rect(x-half,-H,2*half,bottom+H);g.clip()
  if(z.mass>0){
   const img=pics[c.g],f=Math.cbrt(z.mass/5),size=(c.g?1.4:.81)*Math.min(half,H*.22)*f
   const fall=drop>0?(1-drop)**2:1
   const y=H*.12+(bottom-H*.12)*fall
   if(img.naturalWidth){
    const h=size*img.naturalHeight/img.naturalWidth
    g.globalAlpha=.96
    g.drawImage(img,x-size/2,y-h,size,h)
   }
   if(c.g&&z.mixed&&t>0){
    g.fillStyle='#fffffbd9'
    for(let j=0;j<z.mass*8;j++){
     g.beginPath();g.arc(x+Math.sin(j*417+t*.8)*half*.78,bottom-H*(.05+.13*Math.abs(Math.cos(j*11+t*.74))),Math.max(1,W*.0019),0,2*Math.PI);g.fill()
    }
   }
  }
  if(lens){
   g.fillStyle='#06274473';g.fillRect(x-half,top,2*half,bottom-top)
   for(let j=0;j<Math.floor(z.dissolved*16);j++){
    const u=((j*73)%83)/83,v=((j*47)%89)/89
    g.beginPath();g.arc(x+half*((u-.5)*1.76+.035*Math.sin(j+t)),top+(bottom-top)*(.05+v*.88+.018*Math.cos(t+j)),Math.max(1.7,W*.0028),0,Math.PI*2)
    g.fillStyle='#ffe163';g.fill();g.lineWidth=1;g.strokeStyle='#644026';g.stroke()
   }
  }
  g.restore()
 })
}
function mass(x){return x>0&&x<.005?'< 0,01':x<5&&x>4.995?'> 4,99':fmt(x)}
function meter(){
 $('time').textContent=fmt(t)+' s'
 results().forEach((z,i)=>{
  const panel=panels[i]
  panel.querySelector('.meters').textContent=drop<0?'Hazır · 5 g şeker':'Katı · '+mass(z.mass)+' g\nÇözünmüş · '+mass(z.dissolved)+' g'
  panel.querySelector('.finish').textContent=z.complete?'Bitti · '+fmt(z.done)+' s':drop<0?'100 g su':drop>0?'Ekleniyor':pair[i].mix.length>1?'Kaşık · '+fmt(pair[i].mix.at(-1))+' s':'Çözünüyor'
  const b=panel.querySelector('.mix');b.disabled=z.complete||(drop>=0&&t===0);if(z.complete){b.textContent='Tamamlandı';pressed(b,false)}
 })
 scene()
}
function sync(){
 panels.forEach((panel,i)=>{
  const c=pair[i],range=panel.querySelector('input'),stir=panel.querySelector('.mix'),z=C.state(c,t)
  range.value=c.t;range.disabled=drop>=0;panel.querySelector('output').textContent=c.t+' °C'
  Array.from(panel.querySelector('.choices').children).forEach((b,k)=>{pressed(b,c.g===k);b.disabled=drop>=0})
  pressed(stir,z.mixed&&!z.complete);stir.textContent=z.complete?'Tamamlandı':z.mixed?'Karıştırmayı durdur':'Karıştır'
 })
 $('count').textContent=rows.length+old.length;$('undo').disabled=!undo.length;$('same').disabled=drop>=0
 $('run').textContent=running?'Duraklat':done()?'Yeniden':drop<0?'Şekeri ekle':'Sürdür'
 $('save').disabled=!canLog();$('predict87').disabled=drop>=0;$('rate').textContent='Hız '+rate+'×';pressed($('lens'),lens)
 $('lens').textContent=lens?'Tanecikleri gizle':'Tanecikleri göster';meter()
}
$('alarm').onchange=()=>{
 sync();const x=Number($('alarm').value)
 note(!x?'Saat serbest.':Math.abs(x-t)<1e-7?'Bu ölçüm anındasın. Ölçümü alabilirsin.':x<t?'O an geçti. Yeni denemede '+fmt(x)+' s anında veya ikisi de çözününce duracak.':fmt(x)+' s anında duracağız. İkisi de önce çözünürse deney erken biter.')
}
function frame(now){
 if(!running)return
 const dt=stamp===null?0:(now-stamp)/1000;stamp=now
 if(drop>0){drop=Math.max(0,drop-dt*1.7);if(drop===0)sync() }
 else{
  const first=t===0
  const limit=Math.max(...results().map(z=>z.done))
  const mark=Number($('alarm').value)
  if(mark>t&&mark<limit&&t+dt*rate>=mark){
   t=mark;stop();sync()
   note(fmt(mark)+' s · Katı şeker · '+results().map((z,i)=>'AB'[i]+' '+mass(z.mass)+' g').join(' · '))
   return
  }
  t=Math.min(limit,t+dt*rate)
  if(first&&t>0){sync();note('Kaşığı hareket ettir veya tek dokunuşla karıştır.')}
  if(t>=limit){stop();sync();note('5 g şekerin çözünme süresi · '+results().map((z,i)=>'AB'[i]+' '+fmt(z.done)+' s').join(' · ')+' · '+differences());return}
 }
 meter();$('save').disabled=!canLog();raf=requestAnimationFrame(frame)
}
function fresh(){return pair.map(c=>({...c,mix:[c.mix[0]]}))}
$('keepIdea').onclick=()=>{$('verifyIdea').close();showPrediction(fields().q);$('run').click()}
$('changeIdea').onclick=()=>{$('verifyIdea').close();$('pick87').showModal()}
$('returnPair').onclick=()=>$('verifyIdea').close()
$('run').onclick=()=>{
 if(running){stop();sync();return}
 if(done())setup(fresh())
 if(drop<0&&fields().q!=='Tahmin'&&fields().when!==setupKey()){
   $('currentPair').textContent=pair.map((c,i)=>'AB'[i]+' · '+c.t+' °C · '+C.sugar[c.g]+' · '+(c.mix[0]?'Karıştırılacak':'Durgun')).join(' / ')
   $('previousIdea').textContent='Önceki tahminin · '+fields().q
   $('verifyIdea').showModal();return
 }
 if(drop<0){snap();trial=fields();contact(true);drop=1;note('Şeker ekleniyor. Süre başlayınca karıştırmayı değiştirebilirsin.')}
 running=true;stamp=null;sync();raf=requestAnimationFrame(frame)
}
$('lens').onclick=()=>{lens=!lens;sync();note(lens?'Sarı noktalar çözünmüş şekeri temsil eder.':'Aynı miktar şekerin ne kadar sürede çözündüğüne bak.')}
$('same').onclick=()=>setup([pair[0],{...pair[0],mix:pair[0].mix.slice()}],true)
$('new').onclick=()=>{
 const first=Math.min(...pair.flatMap(c=>c.mix.slice(1)))
 if(Number.isFinite(first))spoonTimes11()
 setup(fresh())
 if(Number.isFinite(first)){
  $('alarm').value=String(first)
  note('İlk kaşık değişiminde duracak · '+fmt(first)+' s. Karıştırmayı o anda yeniden seçebilirsin.')
 }
}
$('reset').onclick=()=>{setup(C.initial());$('alarm').value='0'}
$('undo').onclick=()=>{if(!undo.length)return;stop();const last=undo.pop();({pair,t,drop,trial}=last);recall(last.form,last.alarm);sync();note('Önceki duruma döndün.')}
$('rate').onclick=()=>{rate=rate===1?4:rate===4?10:1;sync()}
function desc(pair,t){
 return pair.map((c,i)=>{
  const z=C.state(c,t)
  return 'AB'[i]+' · '+c.t+' °C · '+C.sugar[c.g]+' · '+(c.mix[0]?'karıştırarak':'durgun')+(c.mix.length>1?' · kaşık değişimi '+c.mix.slice(1).map(x=>fmt(x)+' s').join(', '):'')+'\n'+(z.complete?'Tamamı çözündü · '+fmt(z.done)+' s':mass(z.dissolved)+' g çözünmüş · '+mass(z.mass)+' g katı')
 }).join('\n')
}
function check(){
 const f=trial||fields(),k=C.variable(pair)
 return C.check(pair)+(f.f!==''&&k>=0&&Number(f.f)!==k?' Planındaki değişkenle düzenek farklı.':'')
}
function record(){
 if(!canLog())return
 stop()
 const now=fields(),v=trial||now,revision=trial&&(trial.f!==now.f||trial.fixed!==now.fixed)?now:null
 rows.unshift({pair:JSON.parse(JSON.stringify(pair)),t,v:{...v},revision,alarm:$('alarm').value,report:[check()].filter(Boolean).join('\n')})
 try{localStorage.setItem(key,JSON.stringify(rows))}catch{permanent=false}
 sync();note(permanent?'İki bardak tek kayıt olarak saklandı.':'Kayıt yalnızca bu oturumda saklandı.')
 $('modal').close()
}
function list(){
 const table=el('table')
 table.innerHTML='<tr><th>Değişen</th><th>A</th><th>B</th><th>A süresi</th><th>B süresi</th></tr>'
 for(const {pair:p,t:at,v,alarm,revision} of rows){
  const tr=table.insertRow(),k=C.variable(p)
  const feature=c=>[c.t+' °C',C.sugar[c.g],c.mix.length>1?'Kaşık değişti':c.mix[0]?'Karıştı':'Durgun']
  const end=c=>{const z=C.state(c,at);return z.complete?fmt(z.done)+' s':fmt(at)+' s · Katı '+mass(z.mass)+' g'}
  for(const value of [C.names[k]||C.check(p),...p.map(c=>feature(c)[k]||feature(c).join(' · ')),...p.map(end)])tr.insertCell().textContent=value
  if(v?.q&&v.q!=='Tahmin')tr.cells[0].append(el('small',' · Tahminim · '+v.q))
  if(v?.f!=null&&v.f!=='')tr.cells[0].append(el('small',' · Plan · '+C.names[v.f]))
  if(v?.fixed)tr.cells[0].append(el('small',' · '+v.fixed))
  p.forEach((c,i)=>{if(c.mix.length>1)tr.cells[i+1].append(el('small',' · '+(c.mix[0]?'Karıştı':'Durgun')+' → '+c.mix.slice(1).map(x=>fmt(x)+' s').join(' / ')))})
  if(revision)tr.cells[0].append(el('small',' · Sonraki düzenleme · '+([C.names[revision.f],revision.fixed].filter(Boolean).join(' · ')||'Alanlar temizlendi')))
  if(v?.f!=null&&v.f!==''&&k>=0&&Number(v.f)!==k)tr.cells[0].append(el('small',' · Planındaki değişkenle düzenek farklı.'))
  const open=el('button','Getir')
  open.setAttribute('aria-label','Getir · '+(table.rows.length-1)+'. satır · '+Math.round(at)+' saniye')
  tr.cells[0].append(open)
  tr.onclick=()=>{stop();snap();pair=JSON.parse(JSON.stringify(p));t=at;drop=0;trial=v?{...v}:null;recall(revision||v,alarm??([...$('alarm').options].some(o=>+o.value===at)?at:0));sync();$('modal').close()
   note(fmt(t)+' s · Kalan katı şeker · '+results().map((z,i)=>'AB'[i]+' '+mass(z.mass)+' g').join(' · ')+(done()?' · Deneme bitti.':' · Devam edebilir veya kaşığı kullanabilirsin.'))}
 }
 $('rows').replaceChildren(table)
 $('memory').textContent=rows.length?'Satıra dokunarak denemeye dön.':'Ölçüm bitince kaydet.'
 if(rows.length){
  const {pair:p,t:at}=rows[0],k=C.variable(p),[a,b]=p.map(c=>C.state(c,at))
  if(k>=0&&a.complete&&b.complete){
    const diff=+(a.done-b.done).toFixed(2)
    $('memory').textContent='Son çift · '+C.names[k]+' değişti. '+(diff?(diff>0?'B':'A')+' yaklaşık '+fmt(Math.abs(diff))+' s önce bitti.':'Aynı sürede bitti.')
  }
 }
 old.forEach(x=>$('rows').append(el('article',x.observation)))
}
function panel(help){
 stop();sync();$('head').textContent=help?'Şeker Mutfağı':'Deney defterim'
 $('book').hidden=help;$('guide').hidden=!help;if(!help)list();$('modal').showModal();$('modal').scrollTop=0
}
$('journal').onclick=()=>panel(false);$('help').onclick=()=>panel(true)
$('save').onclick=record
$('close').onclick=$('resume').onclick=()=>$('modal').close()
function resize(){const box=cv.getBoundingClientRect(),r=Math.min(window.devicePixelRatio||1,2);W=box.width;H=box.height;cv.width=Math.round(W*r);cv.height=Math.round(H*r);g.setTransform(r,0,0,r,0,0);scene()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();sync()}})
window.addEventListener('resize',resize)
if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(cv)
resize();sync();note('Hangi bardakta şeker önce çözünür?')

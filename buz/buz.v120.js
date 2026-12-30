'use strict'
const g=id=>document.getElementById(id),txt=(id,t)=>g(id).textContent=t,el=t=>document.createElement(t)
const press=(id,v)=>g(id).setAttribute('aria-pressed',v)
const fmt=v=>v.toLocaleString('tr-TR',{maximumFractionDigits:1}),C=t=>fmt(t)+' °C'
const key='twin-buz-44'
function load(k){try{return JSON.parse(localStorage.getItem(k))||[]}catch{return []}}
function store(k,d){try{localStorage.setItem(k,JSON.stringify(d))}catch{txt('result','Bu oturumda kayıtlar geçici olarak tutuluyor.')}}
let initialGuess=null,runId=Date.now()+'-'+Math.random()
let mode=0,s=Durak.sample(),from=0,pane={t:-12,wet:true},guess='',revealed=false,rows=load(key),memo=load(key+'-note'),timer=null,trail=''


let looking=false,step=1
for(const [i,id] of ['early','mid','late'].entries())g(id).onclick=()=>{step=i;showModel(!!pane.drop)}
function showModel(drop){
 const start=drop?[[90,139],[109,141],[128,143],[147,138],[166,142],[185,136],[204,144],[223,139],[123,123],[144,118],[164,119],[186,116]]:[[25,38],[70,98],[115,24],[151,73],[190,41],[219,102],[265,26],[292,121],[39,132],[87,57],[252,74],[156,12]]
 const ice=[[160,144],[140,133],[180,133],[140,111],[180,111],[160,100],[120,144],[100,133],[200,144],[220,133],[120,100],[200,100]]
 const n=step*6
 let svg='<path fill="#8eb4cb" d="M0 153H320V178H0Z"/><text x="160" y="171" fill="#082237" font-weight="700" text-anchor="middle">Cam</text>'
 if(drop&&step<2)svg+='<path d="M70 153 Q158 '+(step?'25':'48')+' 250 153Z" fill="#49bdf833" stroke="#85caff"/>'
 const fluid=[[91,134],[111,138],[200,138],[223,135],[143,88],[176,86]]
 for(let i=0;i<12;i++){
  const [x,y]=i<n?ice[i]:drop&&step===1?fluid[i-6]:start[i]
  if(i<n)for(let j=0;j<n;j++){const [a,b]=ice[j];if(Math.hypot(a-x,b-y)<24&&i<j)svg+='<path stroke="#e0ffff" stroke-width="3" d="M'+x+' '+y+'L'+a+' '+b+'"/>'}
  svg+='<circle cx="'+x+'" cy="'+y+'" r="7" fill="'+(i<n?'#ecfeff':drop?'#32bcff':'#a8e8ff')+'" stroke="#ccf9ff"/>'
 }
 g('slice').innerHTML=svg
 const label=(drop?['Camda bir damla var. Tanecikler birbirine yakın.','Damlanın bir bölümünde düzen oluştu. Kalan su hâlâ sıvı.','Damlanın tamamında düzenli buz yapısı oluştu.']:['Cam kuru. Su buharı tanecikleri birbirinden uzak.','Damlacık oluşmadan camda küçük bir kristal belirdi.','Buhardan gelen taneciklerle kristal büyüdü.'])[step]
 txt('microHint',label);g('slice').setAttribute('aria-label',label)
 ;['early','mid','late'].forEach((id,i)=>press(id,step===i))
}
const paneTest=p=>p.drop&&p.t<0&&p.wet?{t:p.t,phase:'Donma',from:'Sıvı',to:'Katı',heat:'Isı verir',file:'su'}:Durak.windowTest(p.t,p.wet)
g('drop').onclick=()=>{pane.drop=!pane.drop;clearTest();paint()}
const terms=['Buharlaşma','Yoğuşma','Kırağılaşma','Süblimleşme']
const previous=[]
const digits=v=>v.toLocaleString('tr-TR',{maximumFractionDigits:3})
function grams(a,mass){
 const parts=a.parts.map(v=>Math.round(v*mass*1000))
 const k=parts.indexOf(Math.max(...parts))
 parts[k]+=mass*1000-parts.reduce((x,y)=>x+y,0)
 return parts.map(v=>digits(v/1000))
}
const amounts=(a,mass)=>grams(a,mass).map((v,i)=>['Buz','Su','Buhar'][i]+' '+v+' g').join(' · ')
const directionWait=o=>/^(Soğutma|Isıtma) seçildi/.test(o.trail)
const waitText=o=>directionWait(o)?(o.s.sign>0?'Isıtma':'Soğutma')+' henüz başlamadı':o.s.awaitPower?'Yeni güçte süre 0 sn':'Henüz süre geçmedi'
function segment(s){
 const dt=s.t-(s.since||0)
 if(dt>0)s.periods=[...(s.periods||[]),{w:s.w,dt,sign:s.sign}]
 s.since=s.t
}
function durationLabel(s){
 if(!s.periods?.length&&!s.awaitPower)return fmt(s.t)+' sn · '+s.w+' W'
 const parts=[...(s.periods||[]),{w:s.w,dt:s.t-(s.since||0),sign:s.sign}]
 return 'Toplam '+fmt(s.t)+' sn · '+parts.map(p=>(p.sign>0?'ısıtma ':'soğutma ')+p.w+' W: '+fmt(p.dt)+' sn').join(' + ')
}
const flow=a=>a.sign===1?'Isı alır':'Isı verir'
function halt(){clearInterval(timer);timer=null}
window.pauseExtra=()=>{if(timer){halt();paint()}}
function windowScene(){
 const test=paneTest(pane),winter=pane.wet&&pane.t<0,drop=winter&&pane.drop,pic=test.file+'.webp'
 g('drop').hidden=!winter;txt('drop',drop?'Kuru camla dene':'Damlalı camla dene')
 g('micro').hidden=!looking
 if(looking)showModel(!!drop)
 g('iceDot').hidden=!(drop&&revealed);g('after').alt=drop&&revealed?'Büyütülmüş donmuş damla modeli':'Pencerenin sonraki görünümü'
 g('before').src=drop?'su.webp':pane.wet?'kuru.webp':pic
 g('after').src=pane.wet?pic:'kuru.webp'
 txt('veil',looking?'Yakından incele':revealed?'Sonra':'Tahminin ne?')
 g('veil').className=looking||revealed?'':'cover'
 press('low',pane.t<0);press('high',pane.t>0);press('dry',!pane.wet);press('wet',pane.wet)
 txt('title',C(pane.t)+' cam · '+(pane.wet?'Nemli':'Kuru')+' hava')
 txt('prompt',(drop?'Camda damlalar vardı.':pane.wet?'Cam başlangıçta kuru. Havada su buharı var.':pane.t<0?'Camda kırağı var.':'Camda damlalar var.')+' Hangi hâl değişimi gerçekleşebilir?')
 const list=g('choices');list.replaceChildren()
 for(const term of winter?[...terms,"Donma"]:terms){
  const b=el('button');b.textContent=term;b.disabled=revealed;b.setAttribute('aria-pressed',guess===term)
  b.onclick=()=>{guess=term;windowScene()};list.append(b)
 }
 txt('run',looking?'Adını göster':revealed?'Yeniden dene':'Gözle')
 txt('result',looking?'Üç anı karşılaştır. İlk anda camda sıvı var mıydı? Tahminini değiştirebilirsin.':revealed?(initialGuess?initialGuess===test.phase?'İlk tahminin doğrulandı. ':'İlk tahmininden farklı. ':'')+(guess!==initialGuess?'Son seçimin · '+guess+'. ':'')+test.from+' → '+test.to+' · '+test.phase+'. Su '+test.heat.toLocaleLowerCase('tr')+'.':'Önce bir tahmin seç veya doğrudan gözle.')
 g('save').disabled=!revealed
}
function paint(){
 for(const id of ['desk','water','heatControls','stop'])g(id).hidden=!!mode
 for(const id of ['view','case','paneControls'])g(id).hidden=!mode
 press('pane',mode===1);press('thermal',mode===0);txt('count',rows.length)
 txt('save',mode?'Gözlemi kaydet':'Ölçümü al')
 g('fresh11').hidden=!!mode||(!previous.length&&!s.t)
 txt('fresh11',['İlk buza dön','İlk suya dön','İlk buhara dön'][from])
 if(mode)return windowScene()
 const a=Durak.detail(s),end=!Durak.stop(s)
 press('hot',s.sign===1);press('cold',s.sign===-1);g('origin').selectedIndex=from
 txt('power',s.w+' W');txt('temp',C(a.temp));txt('phase',directionWait({trail})?(s.sign>0?'Isıtma seçildi':'Soğutma seçildi'):s.awaitPower?'Güç seçildi':a.phase);txt('time',fmt(s.t)+' sn');txt('amounts',amounts(a,s.g))
 txt('caption','Esnek hazne · '+s.g+' g su · 1 atm')
 g('bag').style.setProperty('--gas',a.gas)
 const recent=rows.filter(o=>!o.mode&&o.s).slice(-5)
 g('latest').innerHTML=recent.length?'<table><thead><tr><th>sn</th><th>°C</th><th>Buz (g)</th><th>Su (g)</th><th>Gaz (g)</th></tr></thead><tbody>'+recent.map(o=>{const d=Durak.detail(o.s);return '<tr>'+[fmt(o.s.t),fmt(d.temp),...grams(d,o.s.g)].map(v=>'<td>'+v+'</td>').join('')+'</tr>'}).join('')+'</tbody></table>':''
 g('cube').disabled=!Durak.addIce(s);g('preMix').hidden=!previous.length
 if(previous.length)txt('preMix','Son küpü geri al · '+previous.at(-1).s.g+' g')
 txt('clue',s.g>=35?'İki küp eklendi':a.gas>0&&a.water>0?'Buhar varken bu modelde buz eklenmez':g('cube').disabled?'Sıvı su gerekli':s.g===30?'Bir küp daha?':'')
 for(let j=0;j<3;j++)g(['solid','fluid','vapor'][j]).style.width=100*a.parts[j]+'%'
 const {side:iceSide,level,height,base}=Durak.floating(a.ice*s.g/35,a.water*s.g/35)
 g('liquid').style.height=level+'%'
 g('ice').style.height=height+'%'
 g('ice').style.width=50*iceSide+'%'
 g('ice').style.left=49-25*iceSide+'%'
 g('ice').style.bottom=11+base+'%'
 g('ice').style.setProperty('--free',height&&a.water?100*Math.max(0,Math.min(1,1-(level-base)/height))+'%':'100%')
 g('bubbles').style.height=level+'%'
 const bubble=a.phase==='Kaynama'&&!directionWait({trail})&&!s.awaitPower
 g('bubbles').style.setProperty('--motion',timer?'running':'paused')
 if(!bubble)g('bubbles').replaceChildren()
 else if(!g('bubbles').children.length)for(let j=0;j<14;j++){
  const b=el('i');b.style.left=(8+j*29%80)+'%';b.style.width=(3+j%5)+'%';b.style.animationDelay=-j/13+'s';g('bubbles').append(b)
 }
 g('plate').style.background=timer?(s.sign>0?'#ff6a28':'#52cbff'):'transparent'
 txt('trail',trail||'Isı yönünü seç ve başlangıç ölçümünü al.')
 txt('run',timer?'Duraklat':'Başlat');g('run').disabled=g('stop').disabled=end;g('save').disabled=false
 txt('result',s.mixed?'Dengeye geldi. '+(a.ice?'Buzun ne kadarı kaldı?':'Eklediğin buzun tamamı eridi.') :end?'Model sınırına geldin. Isı yönünü tersine çevir.':a.gas===1?'Buhar görünmez. Su sistemin içinde gaz hâlinde.':a.i===1||a.i===3?'Bir ölçüm al. Sonraki ölçümde sıcaklık ve miktarları karşılaştır.':'Isı alan suyun sıcaklığı hep artar mı?')
}
function clearTest(){initialGuess=null;step=1;looking=false;revealed=false;guess='';g('run').disabled=false}
g('pane').onclick=()=>{halt();mode=1;clearTest();paint()}
g('thermal').onclick=()=>{mode=0;paint()}
for(const [id,change] of Object.entries({high:{t:20},low:{t:-12},wet:{wet:true},dry:{wet:false}})){
 g(id).onclick=()=>{if(Object.entries(change).every(([k,v])=>pane[k]===v))return;pane.drop=false;Object.assign(pane,change);clearTest();paint()}
}
g('cube').onclick=()=>{
 const next=Durak.addIce(s);if(!next)return
 halt();previous.push({s:{...s},trail,runId})
 runId=Date.now()+'-'+Math.random()
 trail=C(Durak.detail(s).temp)+' · '+s.g+' g örneğe 5 g buz eklendi.'
 s=next;paint()
}
g('preMix').onclick=()=>{
 if(!previous.length)return
 halt();const p=previous.pop();s=p.s;trail=p.trail;runId=p.runId;paint()
}
function begin(k){runId=Date.now()+'-'+Math.random();halt();previous.length=0;s=Durak.sample(k);from=k;trail='';paint()}
g('origin').onchange=()=>begin(g('origin').selectedIndex)
g('power').onclick=()=>{halt();runId=Date.now()+'-'+Math.random();segment(s);s.awaitPower=s.t>0;s.w=s.w===250?500:s.w===500?100:250
 if(!directionWait({trail})&&s.awaitPower)trail='Yeni güç seçildi. Bu güçte geçen süre 0 sn.'
 paint()}
for(const [id,sign] of [['hot',1],['cold',-1]])g(id).onclick=()=>{
 halt()
 if(sign===s.sign && s.t>0){paint();return}
 if(sign!==s.sign){segment(s);runId=Date.now()+'-'+Math.random()}s.sign=sign;trail=sign===1?'Isıtma seçildi.':'Soğutma seçildi.';paint()
}
function progress(jump){
 const dt=Durak.stop(s)
 if(dt>0){
  const before=s
  const next=Durak.step(s,jump?dt:Math.min(dt,1.6))
  trail=Durak.transition(before,next);s=next;s.awaitPower=false
 }
 if(!Durak.stop(s))halt()
 paint()
}
g('stop').onclick=()=>{halt();progress(true)}
g('run').onclick=()=>{
 if(mode){if(!looking&&!revealed)initialGuess=guess;if(revealed)clearTest();else if(pane.wet&&pane.t<0&&!looking)looking=true;else{looking=false;revealed=true}}
 else if(timer)halt();else timer=setInterval(()=>progress(false),80)
 paint()
}
g('reset').onclick=()=>{if(mode){pane={t:-12,wet:true};clearTest();paint()}else begin(0)}
function pendingHeat(o){
 return (!o.s.mixed && !o.s.t) || o.s.awaitPower || directionWait(o)
}
function pairOK(x,y){
 if(x.mode||y.mode||!x.runId||x.runId!==y.runId||pendingHeat(x)||pendingHeat(y))return false
 const a=x.s,b=y.s
 if(a.t>=b.t||a.g!==b.g||a.sign!==b.sign||a.w!==b.w||a.mixed||b.mixed)return false
 const l=Durak.detail(a),r=Durak.detail(b)
 // Older records lack a segment id. Check the energy budget as well.
 return Math.abs(l.temp-r.temp)<1e-7 && Math.abs(l.water-r.water)>.001 &&
   Math.abs((b.h-a.h)*a.g-a.sign*a.w*(b.t-a.t))<1e-5
}
g('save').onclick=()=>{
 halt()
 if(mode&&!revealed)return
 rows.push(mode?{mode,...pane,guess:initialGuess??guess,revision:guess}:{mode,runId,s:{...s},from,trail})
 paint()
 const a=mode?null:Durak.detail(s)
 const paired=a&&rows.some(r=>pairOK(r,rows.at(-1)))
 txt('result',!mode&&!paired&&!Durak.stop(s)?'Kaydedildi. Yeni bir deneme başlatabilirsin.':!mode&&!paired?'Kaydedildi. Gücü değiştirmeden ilerle. Hâl değişimi sırasında iki farklı anda ölçüm al.':'Deftere kaydedildi. Bir koşulu değiştirip yeniden dene.');store(key,rows)
}
function records(){
 const list=g('records'),map=g('arrows'),arrows=new Set()
 list.replaceChildren();map.replaceChildren()
 for(const o of [...rows].reverse()){
  const tr=el('tr')
  function cell(v){const e=el('td');if(typeof v==='string')e.textContent=v;else e.append(v);tr.append(e)}
  const open=el('button'),del=el('button')
  open.textContent=o.mode?'Cam · '+(o.wet?'Nemli hava':'Kuru hava')+' · İlk anda '+(o.wet&&!o.drop?'kuru':o.wet||o.t>0?'damlalı':'kırağılı'):durationLabel(o.s)
  open.onclick=()=>{
   mode=o.mode;g('book').close()
   if(mode){pane={drop:o.drop,wet:o.wet,t:o.t};clearTest()}else{previous.length=0;runId=Date.now()+'-'+Math.random();s={...o.s};from=o.from;trail=o.trail}
   paint()
  }
  cell(open)
  if(o.mode){
   const p=paneTest(o)
   cell(p.heat);cell(C(p.t));cell((o.guess?'Tahminim '+o.guess+' · ':'')+(o.revision&&o.revision!==o.guess?'Son seçim '+o.revision+' · ':'')+p.phase)
   arrows.add(p.from+' → '+p.to+' · '+p.phase)
  }else{
   const a=Durak.detail(o.s)
   const pending=pendingHeat(o)
   cell(pending?(o.s.mixed?'Buz eklendi · ':'')+(o.trail||(o.s.sign>0?'Isıtma seçildi.':'Soğutma seçildi.')):o.s.mixed?'Buz eklendi':(o.s.periods?.length?'Son adım · ':'')+flow(o.s));cell(C(a.temp));cell((pending?waitText(o):a.phase)+' · '+amounts(a,o.s.g))
   if(o.trail.includes('→'))arrows.add(o.trail)
  }
  del.textContent='Sil';del.onclick=()=>{rows=rows.filter(r=>r!==o);store(key,rows);records();paint()}
  cell(del);list.append(tr)
 }
 const samples=rows.filter(o=>!o.mode).map(o=>({runId:o.runId,trail:o.trail,s:o.s,a:Durak.detail(o.s)}))
 for(let i=samples.length-1;i>0;i--){
  const y=samples[i],x=samples.slice(0,i).reverse().find(x=>pairOK(x,y))
  if(!x)continue
  arrows.add(C(y.a.temp)+' · Sıvı su '+grams(x.a,x.s.g)[1]+' g → '+grams(y.a,y.s.g)[1]+' g. Sıcaklık aynıyken ne değişti?')
  break
 }
 for(const t of arrows){const chip=el('span');chip.textContent=t;map.append(chip)}
 if(!arrows.size)map.textContent='Bir geçiş gözlemleyip kaydet. Haritan burada oluşacak.'
 const old=g('old');old.replaceChildren()
 for(const o of load('twin-lab-3-buz')){const p=el('p');p.textContent=['Önceki kayıt',o.params,o.observation,o.note].filter(Boolean).join(' · ');old.append(p)}
}
g('notes').onclick=()=>{halt();paint();records();g('book').showModal()}
g('info').onclick=()=>{halt();paint();g('guide').showModal()}
paint()

g('fresh11').onclick=()=>begin(from)
window.readPair11=()=>{
 if(mode)return [C(pane.t),pane.wet?'Nemli':'Kuru',pane.drop?'Damlalı cam':'',revealed?paneTest(pane).phase:'Gözlem sürüyor'].filter(Boolean).join(' · ')
 const a=Durak.detail(s)
 return [fmt(s.t)+' sn',C(a.temp),amounts(a,s.g),(s.sign>0?'Isıtma ':'Soğutma ')+s.w+' W'].join(' · ')
}

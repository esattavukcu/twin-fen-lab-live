'use strict'
const $=id=>document.getElementById(id),el=(tag,txt,cl='')=>{const n=document.createElement(tag);n.className=cl;n.textContent=txt;return n}
const set=(b,x)=>b.setAttribute('aria-pressed',String(x)),fmt=n=>String(n).replace('.',','),area=s=>fmt(Tel.areas[s])+' mm²'
const desc=d=>Tel.metals[d.m]+' · '+d.l+' m ('+(d.left||0)+'–'+((d.left||0)+d.l)+') · '+area(d.s)+(d.on?'':' · anahtar açık')
const value=d=>Tel.sample(d).reading.toFixed(2).replace('.',',')
const colors=['#df8750','#dae1e7','#7a818e'],key='twin-lab-3-direnc',reportsKey='twin-direnc-rapor'
let custom=null,d=Tel.start(),index=-1,past=[],rows=[],notes=[],chosen=[],durable=true,slide=false
try{
 const saved=JSON.parse(localStorage.getItem(key)||'[]')
 if(Array.isArray(saved))for(const item of saved){
  if(!item.v)continue
  const {m,l,s,on}=item.v,wire={m,l,s,on:!!on,left:item.v.left||0}
  if(Tel.valid(wire))rows.push({v:wire,idea:item.idea||item.note||'',old:!item.tel,original:item.original||item.observation||''})
 }
 const r=JSON.parse(localStorage.getItem(reportsKey)||'[]')
 if(Array.isArray(r))notes=r
}catch{durable=false}
function store(){try{localStorage.setItem(key,JSON.stringify(rows.map(r=>({...r,tel:!r.old}))));localStorage.setItem(reportsKey,JSON.stringify(notes))}catch{durable=false}}
let testedLength=null,lesson=0,goal=null,matchBefore=false,previousL=6
const fx=(...n)=>globalThis.temas?.(...n)
function saveState(){past.push({d:{...d},index,custom,lesson,goal,idea:$('idea').value});if(past.length>100)past.shift()}
function act(f){
 saveState();const old={...d};f()
 if(d.on!==old.on)fx([2040,.07,.28,0,440,'noise'],[635,.055,.14,.032,185])
 else if(d.m!==old.m||d.s!==old.s)fx([730,.145,.12,0,250,'triangle'],[2320,.14,.044,.04,1170])
 draw()
}
const reels=Tel.metals.map((name,i)=>{
 const b=el('button',''),img=el('img','');img.src='tel'+i+'.webp';img.alt='';img.draggable=false
 b.append(img,el('span',name));b.onclick=()=>{if(d.m!==i)act(()=>{d.m=i;if(index>=0)d.on=false})}
 let hold
 b.onpointerdown=e=>{if(e.button!==0)return;b.setPointerCapture(e.pointerId);hold={x:e.clientX,y:e.clientY}}
 b.onpointermove=e=>{if(hold)img.style.transform='translate('+(e.clientX-hold.x)+'px,'+(e.clientY-hold.y)+'px)'}
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{if(!hold)return;hold=null;img.style.transform=''}
 $('reels').append(b);return b
})
const buttons=Tel.areas.map((x,s)=>{
 const b=el('button',fmt(x));b.append(el('span','mm²'));b.style.setProperty('--disk',Math.round(23*Math.sqrt(x))+'px')
 b.onclick=()=>{if(s!==d.s&&index<0)act(()=>d.s=s)}
 $('areas').append(b);return b
})
const ticks=[]
for(let i=0;i<=12;i++){
 const b=el('button',String(i));b.setAttribute('aria-label',i+' metre')
 b.onclick=()=>{if(index<0&&i!==(d.left||0))act(()=>moveClip(i<(d.left||0),i))}
 $('ticks').append(b);ticks.push(b)
}
function moveClip(black,m){
 const a=d.left||0,b=a+d.l
 d.left=black?Math.min(b-1,Math.max(0,m)):a
 d.l=(black?b:Math.max(a+1,Math.min(12,m)))-d.left
}
let grab=null
for(const black of [true,false]){
 const clip=$(black?'leftclip':'rightclip')
 clip.onpointerdown=e=>{
   if(e.button!==0||index>=0||grab)return
   grab={id:e.pointerId,x:e.clientX,p:(d.left||0)+(black?0:d.l)}
   clip.setPointerCapture(e.pointerId)
 }
 clip.onpointermove=e=>{
  if(grab?.id!==e.pointerId)return
  const m=grab.p+Math.round(12*(e.clientX-grab.x)/$('sample').getBoundingClientRect().width)
  if(grab.p===m&&!grab.moved)return
  if(!grab.moved){saveState();grab.moved=true}
  moveClip(black,m);draw()
 }
 clip.onpointercancel=clip.onlostpointercapture=clip.onpointerup=e=>{if(grab?.id===e.pointerId)grab=null}
 clip.onkeydown=e=>{
  const step={ArrowRight:1,ArrowLeft:-1,Home:-12,End:12}[e.key]
  if(index<0&&step){e.preventDefault();act(()=>moveClip(black,(d.left||0)+(black?0:d.l)+step))}
 }
}
$('beacon').onclick=()=>{
 if(!d.on)return
 if(goal&&(!matchBefore||d.l!==goal)){testedLength=d.l;draw();return}
 act(()=>{
  const choices=[3,10,5,11,2,8].filter(n=>n!==d.l)
  goal=choices[Math.floor(Math.random()*choices.length)]
  matchBefore=false;testedLength=null
 })
 fx([645,.17,.065],[862,.14,.05,.099])
}
for(const [i,id] of ['distance','thick','typeOnly'].entries())$(id).onclick=()=>{index=-1;lesson=i;goal=null;draw()}
function draw(){
 const r=Tel.sample(d),mystery=index>=0,ref=mystery?(custom||Tel.task(index)):rows[0]?.v,match=ref&&r.reading===Tel.sample(ref).reading&&d.on
 const stage=mystery?3:lesson,locked=stage===1||stage===2
 ;['distance','thick','typeOnly','free'].forEach((id,i)=>set($(id),!mystery&&stage===i))
 $('lost').hidden=stage<2;$('mag').hidden=stage===0;$('sizes').hidden=stage===0||stage===2
 $('slidePair').hidden=locked
 reels.forEach((b,i)=>{b.hidden=stage<2&&i!==d.m})
 set($('lost'),mystery)
 $('lost').textContent=mystery?'Yeni etiket':'Kayıp etiket'
 $('setTask').hidden=mystery||stage<2;$('setTask').disabled=!d.on
 $('num').textContent=rows.length;$('book').setAttribute('aria-label','Defterim · '+rows.length+' kayıt');$('undo').disabled=!past.length
 $('circuit').style.setProperty('--metal',colors[d.m])
 $('circuit').style.setProperty('--th',r.diameter*22+'px')
 $('mag').querySelector('i').style.width=r.diameter*80+'%'
 $('section').textContent=area(d.s)
 const a=d.left||0,b=a+d.l,x=214+680*b/12
 $('strand').style.width=d.l/12*100+'%'
 $('strand').style.left=a/12*100+'%'
 for(const [k,m] of [['leftclip',a],['rightclip',b]]){
   const clip=$(k);clip.style.left=m/12*100+'%';clip.disabled=mystery||locked
   clip.setAttribute('aria-valuenow',m);clip.setAttribute('aria-valuetext',m+' metre')
 }
 $('leftclip').setAttribute('aria-valuemax',b-1)
 $('rightclip').setAttribute('aria-valuemin',a+1)
 $('returnwire').setAttribute('d','M175 311 H191 V367 H'+(214+680*a/12)+' V430')
 $('wire').setAttribute('d','M631 95 H695 V351 H'+x+' V430')
 $('sampleName').textContent=stage===0?'Mandallar arası · '+d.l+' m':desc(d)
 $('slidePair').disabled=mystery||d.l===12
 $('slidePair').textContent=a?'Başa taşı':'Birlikte kaydır'
 $('slidePair').onclick=()=>act(()=>{d.left=a?0:Math.min(3,12-d.l)})
 $('length').value=d.l;$('length').disabled=mystery||locked
 $('length').setAttribute('aria-valuetext',d.l+' metre')
 $('length').style.cursor=mystery?'default':'ew-resize'
 $('lamp').style.setProperty('--glow',Math.pow(r.p,.4))
 $('lamp').style.setProperty('--radius',.5+Math.sqrt(r.p)*.84)
 $('power').textContent=value(d)
 if(previousL!==d.l){
   previousL=d.l
   fx([640+25*d.l,.058,.06,0,365,'triangle'],[1420,.05,.08,0,920,'noise'])
 }
 const bar=$('track').querySelector('i'),mark=$('track').querySelector('b')
 bar.style.width=r.p*100+'%';mark.hidden=!ref
 if(ref)mark.style.left=Tel.sample(ref).p*100+'%'
 $('last').textContent=ref?(mystery?'Hedef · ':'Son ölçüm · ')+value(ref):'İdeal telde 100'
 $('lever').querySelector('span').textContent=d.on?'Kapalı · Akım var':'Açık · Akım yok'
 set($('lever'),d.on);$('lever').setAttribute('aria-label',d.on?'Anahtar kapalı. Aç ve akımı kes':'Anahtar açık. Kapat ve akımı başlat')
 reels.forEach((b,i)=>set(b,d.m===i))
 buttons.forEach((b,i)=>{set(b,d.s===i);b.disabled=mystery})
 ticks.forEach((b,i)=>{set(b,(d.left||0)+d.l===i);b.disabled=mystery||locked||i===(d.left||0)})
 $('notice').textContent=!d.on?'Anahtar açık. Tel bağlı olsa da elektrik yolu kesik.':mystery?(match?'Eşleşti! '+Tel.metals[d.m]+' aynı gösterge değerini verdi.':'Hedefi hangi makara verir? Uzunluk ve kesit sabit.'):['Ampule dokunmadan ışığı kısabilir misin? Sarı mandalı kaydır.','Uzunluk sabit. Telin ucuna bak. Kalınlığı artırınca ışık ne oluyor?','Aynı boy ve kalınlıkta başka bir makara dene.','İki mandal arasındaki tel devrede. Tek bir özelliği değiştir.'][stage]
 if(!mystery&&stage!==0&&ref&&Tel.factor(ref,d)>=0){
   const diff=Math.round(100*(r.reading-Tel.sample(ref).reading))/100
   $('notice').textContent=Tel.names[Tel.factor(ref,d)]+' değişti · Güç puanı '+value(ref)+' → '+value(d)+(diff===0?' · Gösterge hassasiyetinde fark yok.':' · Fark '+Math.abs(diff).toFixed(2).replace('.',','))
 }
 $('beacon').hidden=stage!==0
 $('beacon').disabled=!d.on
 if(stage===0){
  const target={...d,on:true,l:goal||d.l,left:Math.min(d.left||0,12-(goal||d.l))},sample=Tel.sample(target)
  $('beacon').style.setProperty('--intensity',goal?Math.sqrt(sample.p):.15)
  const solved=!!goal&&d.on&&goal===d.l&&testedLength===d.l
  set($('beacon'),!!goal)
  $('challengeName').textContent=!goal?'Feneri eşleştir':solved?'Yeni hedef':'Dene'
  if(goal){
   if(testedLength!==d.l)testedLength=null;mark.hidden=true;mark.style.left=(sample.p*100)+'%'
   $('last').textContent='Fenerle karşılaştır'
   if(d.on)$('notice').textContent=testedLength===null?'Mandalı taşı. Sonra fenerde Dene’ye dokun.':solved?'Sinyali yakaladın! '+d.l+' m tel kullandın. Fenerden başka hedef seç.':(d.l<goal?'Ampul daha güçlü.':'Ampul daha zayıf.')+' Mandalı hangi yöne kaydırmalısın?'
   if(solved&&!matchBefore)fx([658,.15,.08],[985,.26,.08,.11])
  }
  matchBefore=solved
 }
}
$('lever').onclick=()=>act(()=>d.on=!d.on)
$('length').oninput=e=>{
 if(index>=0)return
 if(!slide){saveState();slide=true}
 d.left=0;d.l=Number(e.target.value);draw()
}
$('length').onchange=$('length').onblur=()=>slide=false
$('reset').onclick=()=>act(()=>{custom=null;goal=null;lesson=0;d=Tel.start();index=-1})
$('setTask').onclick=()=>act(()=>{
 past.length=0;custom={...d};index=0;d={...d,m:(d.m+1+Math.floor(Math.random()*2))%3}
})
$('lost').onclick=()=>act(()=>{custom=null;index++;const u=Tel.task(index);d={...u,on:false,m:(u.m+1+(index%2))%3}})
$('free').onclick=()=>{act(()=>{lesson=3;goal=null;index=-1})}
$('undo').onclick=()=>{if(past.length){const old=past.pop();({d,index,custom,lesson,goal}=old);$('idea').value=old.idea;testedLength=null;matchBefore=false;draw()}}
$('record').onclick=()=>{
 rows.unshift({v:{...d},idea:$('idea').value.trim()});chosen=rows.slice(0,2).map((_,i)=>i)
 store();draw()
 $('notice').textContent=durable?(d.on?'Ölçüm defterinde. Bir özelliği değiştirip tekrar ölç.':'Açık devre kaydedildi. Anahtarı kapatıp iki ölçüm al.'):'Ölçüm yalnızca bu oturum için kaydedildi.'
}
const pairDrafts=new Map()
let lastPair=null
const pairOrder=()=>chosen.slice().sort((a,b)=>a-b)
function list(){
 const ordered=pairOrder()
 const keyPair=ordered.map(i=>rows.length-i).join('/')
 const field=$('comment')
 if(lastPair!==null)pairDrafts.set(lastPair,field.value)
 field.value=pairDrafts.get(keyPair)||''
 lastPair=keyPair
 const table=$('rows');table.replaceChildren()
 rows.forEach(({v,idea,old},i)=>{
  const row=el('div','','entry'),pick=el('button',String(rows.length-i)),bring=el('button','Kur')
  set(pick,chosen.includes(i));pick.setAttribute('aria-label','Ölçüm '+(rows.length-i)+(chosen.includes(i)?' seçimini kaldır':' seç'))
  pick.onclick=()=>{chosen=chosen.includes(i)?chosen.filter(x=>x!==i):[...chosen.slice(-1),i];list();table.children[i].firstChild.focus({preventScroll:true})}
  bring.onclick=()=>{act(()=>{index=-1;if(v.m!==d.m||v.s!==d.s)goal=null;testedLength=null;matchBefore=false;d={...v}});$('idea').value=idea;$('panel').close()}
  row.append(pick,el('span',desc(v)+(old?' · eski örnek, yeniden hesaplandı':'')),el('b','Göreli güç · '+value(v)),bring);table.append(row)
 })
 const pair=ordered.map(i=>rows[i].v)
 $('pairInfo').textContent=rows.length<2?(rows.length?'Bir ölçüm daha al.':'Önce iki ölçüm al.'):chosen.length===2?'Karşılaştırma sırası · Önce #'+(rows.length-ordered[0])+', sonra #'+(rows.length-ordered[1])+'. Sonuçlarını karşılaştır.':chosen.length?'Bir satır daha seç.':'İki satır seç.'
 $('advice').textContent=chosen.length===2?Tel.analyse(...pair):''
 for(const i of ordered)if(rows[i].idea)$('advice').append(el('p','#'+(rows.length-i)+' · '+rows[i].idea))
 $('write').disabled=pair.length!==2
 $('storage').textContent=durable?'Kayıtlar bu tarayıcıda saklanır.':'Kayıtlar bu oturumda tutulur.'
 $('saved').replaceChildren()
 for(const n of notes)$('saved').append(el('p',n.txt))
 $('evidence').textContent='Yorumladığım tek değişkenli deneyler · '+(Tel.names.filter((_,i)=>notes.some(n=>n.factor===i)).join(', ')||'Henüz yok')
}
$('write').onclick=()=>{
 const comment=$('comment').value.trim()
 if(!comment){$('comment').focus();return}
 const ordered=pairOrder(),pair=ordered.map(i=>rows[i].v),f=Tel.factor(...pair),title=ordered.map(i=>'#'+(rows.length-i)).join(' ve ')
 notes.unshift({txt:[title,...pair.map(x=>desc(x)+' → Göreli güç '+value(x)),comment].join('\n'),factor:f})
 store();$('comment').value='';list();$('saved').scrollIntoView({block:'nearest'})
}
function panel(help){
 $('heading').textContent=help?'Tel örnekleri':'Deney defterim'
 $('guide').hidden=!help;$('journal').hidden=help
 if(!help){if(!chosen.length)chosen=rows.slice(0,2).map((x,i)=>i);list()}
 $('panel').showModal();$('panel').scrollTop=0
}
$('book').onclick=()=>panel(false);$('help').onclick=()=>panel(true);$('close').onclick=$('back').onclick=()=>$('panel').close()
draw()

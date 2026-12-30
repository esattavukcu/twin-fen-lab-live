'use strict'
const jarButtons=[...document.querySelectorAll('[data-jar]')],storageKey='twin.denge.isi.1'
const defaults={a:150,b:150,x:20,y:60}
const fresh=(s,previous=null)=>({s:{...s},jars:initial(s),previous,guess:null,measured:[null,null,null],record:[],note:'',plan:'',cup:true})
let cupPhoto=null;let trial=fresh(defaults),stack=[],dose=0,selectJar=null,aim=false,drag=null,over=null,placed=null,pour=null,raf=0
let records=[],persistent=true
try{records=JSON.parse(localStorage.getItem(storageKey)||'[]');if(!Array.isArray(records))records=[]}catch{persistent=false}
const snapshot=a=>JSON.parse(JSON.stringify(a))
try{
 const cached=JSON.parse(sessionStorage.getItem(storageKey+'.table'))
 if(cached?.jars?.length===3&&cached.record&&cached.s){
   trial=cached
   if(trial.entryId&&records[0]?.entryId===trial.entryId){
      trial=records.shift()
      localStorage.setItem(storageKey+'.last',JSON.stringify(trial))
      localStorage.setItem(storageKey,JSON.stringify(records))
   }
 }
 const last=JSON.parse(localStorage.getItem(storageKey+'.last'))
 if(last?.jars?.length===3&&last.record&&last.s&&ready87(last)){
   if(!cached)trial=last
   else if(last.entryId!==trial.entryId&&!records.some(r=>r.entryId===last.entryId))records.unshift(last)
 }
}catch{}
trial.cup??=true
if(trial.s.goal===30)dose=50
let evidence=Kanit.trace(trial)
trial.previous=previousReading(false)
function saveTable(){
 try{
   if(pour)return
   const complete=ready87(trial)
   if(complete&&!trial.entryId)trial.entryId=Date.now()+'-'+Math.random()
   sessionStorage.setItem(storageKey+'.table',JSON.stringify(trial))
   if(complete)localStorage.setItem(storageKey+'.last',JSON.stringify(trial))
 }catch{persistent=false}
}
function save(){
 saveTable()
 try{localStorage.setItem(storageKey,JSON.stringify(records))}catch{persistent=false}
}
function head(msg){
 if(!msg&&evidence.first[0]!=null&&evidence.first[2]!=null)
   msg=ready87(trial)?'Ölçüm hazır. Defterini inceleyebilirsin.':trial.jars.some(Kanit.mixed)?'Karışımın sıcaklığını ölç.':'Dökmek için su olan bir kap seç.'
 $('message').textContent=(trial.s.goal&&!(msg||'').startsWith('30 °C')?'Hedef 30 °C · ':'')+(msg||(trial.cup?'İki suyu ölç. Kupada hangi desen çıkacak?':'Termometreyi suya sürükle ya da Ölç’e dokun.'))
}
function ready87(r){const e=Kanit.trace(r);return !!e.result&&e.first[0]!=null&&e.first[2]!=null}
function controls(){
 evidence=Kanit.trace(trial);showMaterials()
 const middle=trial.jars[1]
 $('photo').hidden=!trial.cup||!!pour||(!cupPhoto&&!Kanit.mixed(middle))
 $('photo').textContent=!cupPhoto?'Deseni tut':cupPhoto.first?(cupPhoto.v==null?'İlk kupayı ölç':'Yeni karışım'):'İlk desen · '+patterns[cupPhoto.art]
 $('notes').querySelector('b').textContent=records.filter(ready87).length+Number(ready87(trial))
 const both=evidence.first[0]!=null&&evidence.first[2]!=null
 const mixing=both&&!evidence.last&&!trial.jars.some(Kanit.mixed)
 $('pour87').hidden=!mixing
 $('pour87').onclick=()=>{if(!pour){clearAction();const k=[0,2].find(i=>trial.jars[i].m&&(!trial.jars[1].m||Kanit.source(trial.jars[i])!==Kanit.source(trial.jars[1])));if(k!=null)choose(k);else selectProbe()}}
 for(const id of ['read','pour87','new'])$(id).classList.toggle('focus87',id===(ready87(trial)?'new':mixing?'pour87':'read'))
 saveTable()
 $('undo').disabled=!stack.length||!!pour||!!(cupPhoto?.first&&cupPhoto.v==null)
 $('read').setAttribute('aria-pressed',String(aim))
 $('guess').querySelector('span').textContent=trial.guess==null?'Tahmin et':deg(trial.guess)
 $('guess').setAttribute('aria-label',trial.guess==null?'Tahmin et':'Tahminim '+deg(trial.guess))
 document.querySelectorAll('[data-amt]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.amt===dose)))
 $('scene').classList.toggle('busy',!!pour)
 $('summary').textContent=trial.jars.map((q,i)=>{
  let s=(i===1&&trial.cup?'Sihirli kupa':i===1?'Orta kap':names[i]+' kabı')+', '+(q.m?mass(q.m)+(trial.measured[i]!=null?', '+deg(trial.measured[i]):', ölçülmedi'):'boş')
  if(i===1&&trial.cup&&q.m)s+=', '+patterns[Kanit.art(temp(q))]+' deseni'
  jarButtons[i].setAttribute('aria-label',s);jarButtons[i].setAttribute('aria-pressed',String(selectJar===i));return s
 }).join('. ')
 layout();paint()
}
function clearAction(){selectJar=null;aim=false;over=null;drag=null}
function speak(msg){head(msg);controls()}
function cancel(){clearAction();speak()}
function archive(){
 if(!ready87(trial))return
 saveTable()
 const snap=snapshot(trial)
 if(JSON.stringify(records[0])!==JSON.stringify(snap)){records.unshift(snap);save()
   try{if(JSON.parse(localStorage.getItem(storageKey+'.last'))?.entryId===snap.entryId)localStorage.removeItem(storageKey+'.last')}catch{persistent=false}
   delete trial.entryId}
}
function previousReading(current=true){
 for(const r of current?[trial,...records]:records){
  const seen=Kanit.trace(r).readings
  if(seen.length)return seen[seen.length-1].temperature
 }
 return null
}
function guardDraft(next,setting=false){
 if(pour)return
 if(ready87(trial)||(!trial.record.length&&trial.guess==null&&!trial.note&&(!trial.plan||setting)))return next()
 dialog('Taslağın henüz defterde değil','<p>Devam edersen bu denemenin tamamlanmamış ölçümleri, planı ve tahmini silinebilir. Önceki kayıtlar korunur.</p><div class="row"><button id="stayHere">Deneye dön</button><button id="renew">Devam et</button></div>')
 $('stayHere').onclick=()=>{
   closeSheet()
   const missing=[0,2].find(i=>evidence.first[i]==null)
   if(missing!=null||evidence.last&&!evidence.result){
    clearAction();aim=true;placed=null
    speak((missing==null&&evidence.last.j===1?'Orta kaptaki':names[missing??evidence.last.j]+' kabındaki')+' suyu ölç. Önceki ölçümlerin korundu.')
   }
 }
 $('renew').onclick=()=>{closeSheet();next()}
}
function restart(s,setting=false){
 if(cupPhoto?.first){if(cupPhoto.v==null)cupPhoto=null;else cupPhoto.first=false}
 let past=previousReading(),cup=trial.cup
 const keepPlan=setting&&!trial.record.length&&!trial.note&&trial.plan
 if(!keepPlan)archive()
 clearAction();placed=null;stack=[];trial=fresh(s,past);trial.cup=cup;dose=s.goal===30?50:0
 if(keepPlan)trial.plan=keepPlan
 speak(past==null?'Yeni düzen hazır. İlk ölçümü nereden alırsın?':'Önceki karışım '+deg(past)+' idi. Tek bir koşulu değiştir.')
}
function promptMeasure(){
 clearAction();aim=true;trial.cup=true;speak('Desen saklandı. İlk kupayı ölçmek için kupaya dokun.')
}
function selectProbe(){
 if(pour)return
 if(aim){cancel();return}
 clearAction();placed=null;aim=true;speak('Sıcaklığını ölçmek istediğin suya dokun.')
}
function measure(i){
 clearAction()
 if(!trial.jars[i].m){placed=null;aim=true;speak('Kap boş. İçinde su olan bir kap seç.');return}
 let value=temp(trial.jars[i])
 placed=i;trial.measured[i]=value
 const e={kind:'probe',i,temperature:value,m:trial.jars[i].m,cup:i===1&&trial.cup}
 if(JSON.stringify(trial.record.at(-1))!==JSON.stringify(e))trial.record.push(e)
 let desc=(i===1&&trial.cup?'Kupa':names[i])+'   ·   '+deg(value)+'   ·   '+(Kanit.mixed(trial.jars[i])?'Gözlükle inceleyebilirsin.':'Ölçüm hazır. Üç ölçüm tamamlanınca deftere eklenecek.')
 if(Kanit.mixed(trial.jars[i])&&trial.guess!=null)desc='Ölçüm '+deg(value)+'   ·   Tahmin '+deg(trial.guess)+'   ·   Fark '+deg(Math.abs(value-trial.guess))
 if(i===1&&trial.s.goal&&Kanit.mixed(trial.jars[1])){
  const gap=value-trial.s.goal
  const source=[0,2].some(k=>trial.jars[k].m&&(temp(trial.jars[k])-value)*gap<0)
  desc=deg(value)+' · '+(+value.toFixed(1)===trial.s.goal?'Ölçüm hedefine ulaştın!':(gap>0?'Hedeften sıcak.':'Hedeften soğuk.')+(source&&trial.jars[1].m<Su.caps[1]?' Hangi mataradan eklemelisin?':' Geri al veya yeni bir deneme yap.'))
 }
 if(i===1&&cupPhoto?.first&&cupPhoto.v==null){cupPhoto.v=value;desc='İlk kupa · '+deg(value)+' · Hazır olunca Yeni karışım’a dokun.'}
 if(Kanit.mixed(trial.jars[i])){
   const r=Kanit.trace(trial).result
   desc+=r?.idx===trial.record.length-1&&r.i===i?(persistent?' · Defterde':' · Geçici kayıt'):' · Bu ölçüm tabloya eklenmedi.'
 }
 if(!evidence.last&&trial.measured[0]!=null&&trial.measured[2]!=null&&!trial.jars[1].m)desc='Dökmek için A kabına dokun.'
 speak(desc)
}
function choose(i){
 if(pour)return
 if(aim||evidence.first[0]==null||evidence.first[2]==null)return measure(i)
 if(selectJar===i){cancel();return}
 if(selectJar!==null){beginPour(selectJar,i);return}
 if(!trial.jars[i].m){speak('Önce içinde su olan bir kap seç.');return}
 selectJar=i

 speak('Şimdi suyu dökeceğin kaba dokun.')
}
function beginPour(i,j,from){
 if(evidence.first[0]==null||evidence.first[2]==null){clearAction();speak('Önce iki suyu ölç.');return}
 if(cupPhoto?.first&&cupPhoto.v==null)return promptMeasure()
 const n=plan(trial.jars,i,j,dose)
 clearAction()
 if(!n){speak(trial.jars[i]?.m?'Bu kapta yer kalmadı. Başka bir kap seç.':'Kaynak kap boş. Su olan bir kap seç.');return}
 if(cupPhoto)cupPhoto.first=false
 placed=null
 stack.push(snapshot(trial))
 if(ready87(trial)){const prev=records[0];archive();stack.at(-1)._archived=prev!==records[0];trial.exchange=null;trial.note=''}
 const moved={kind:'pour',i,j,n}
 const old=trial.jars
 pour={i,j,n,from:from||geometry[i],p:0}
 let start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1250+n*2
 controls()
 function frame(time){
  if(!pour)return
  pour.p=duration===0?1:clamp((time-start)/duration)
  if(pour.p<1){paint();raf=requestAnimationFrame(frame);return}
  trial.jars=transfer(old,i,j,n);trial.measured[j]=null
  if(!trial.jars[i].m)trial.measured[i]=null
  const prior=Kanit.trace(trial)
  trial.record.push(moved);pour=null
  const current=Kanit.trace(trial)
  if(prior.readings.length&&prior.events.length&&current.events.length>prior.events.length){
    const before=prior.events.at(-1),after=current.events.at(-1)
    if(Math.abs(before.blue/(before.m+before.n)-after.blue/(after.m+after.n))>1e-8)trial.guess=null
  }
  let full=trial.jars[j].m===Su.caps[j]&&trial.jars[i].m
  let msg=full?'Kap doldu. '+mass(trial.jars[i].m)+' su kaynakta kaldı.':!Kanit.mixed(trial.jars[j])?mass(n)+' su aktardın. Başka bir kaptan su ekleyebilirsin.':'Yeni sıcaklığı termometreyle ölç.'
  if(!full&&j===1&&trial.cup)msg=patterns[Kanit.art(temp(trial.jars[1]))]+' deseni. '+(Kanit.mixed(trial.jars[j])?'Şimdi sıcaklığı ölç.':'Diğer sudan da eklemeyi dene.')
  if(!full&&Kanit.mixed(trial.jars[j])&&!current.last)msg='Karışımı taşıdın. Şimdi sıcaklığını ölç.'
  speak(msg)
 }
 raf=requestAnimationFrame(frame)
}
function undo(){
 if(!stack.length||pour)return
 if(cupPhoto?.first&&cupPhoto.v==null)return promptMeasure()
 if(cupPhoto)cupPhoto.first=false
 if(ready87(trial))archive()
 clearAction();placed=null;const {cup}=trial;trial={...stack.pop(),cup};const archived=trial._archived
 delete trial._archived
 
 if(archived){const idx=records.findIndex(x=>x.entryId===trial.entryId);const row=idx<0?null:records.splice(idx,1)[0];if(row){trial.note=row.note??trial.note;trial.exchange=row.exchange??null}save()}
 speak('Son dökme işlemi geri alındı.')
}
function coords(e){
 let r=el.getBoundingClientRect();return {x:(e.clientX-r.left)/ratio,y:(e.clientY-r.top)/ratio}
}
function hit(point,exclude=-1){
 return geometry.findIndex((g,i)=>i!==exclude&&Math.abs(point.x-g.x)<g.w/2+46&&point.y>g.y-64&&point.y<g.y+g.h+92)
}
function attach(b,index){
 const sensor=index===-1
 b.addEventListener('click',e=>{if(e.detail===0&&!pour){if(sensor)selectProbe();else choose(index)}})
 b.onpointerdown=e=>{
  if(pour||drag||!e.isPrimary||e.button!==0)return
  b.setPointerCapture(e.pointerId)
  const p=coords(e),g=sensor?sensorLocation():geometry[index]
  drag={sensor,index,id:e.pointerId,point:{x:g.x,y:g.y},p,x0:g.x,y0:g.y,started:false}
 }
 b.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return
  let p=coords(e),dx=p.x-drag.p.x,dy=p.y-drag.p.y
  if(!drag.started&&Math.hypot(dx,dy)<9)return
  if(!sensor&&(aim||selectJar!==null||!trial.jars[index].m))return
  if(!drag.started){drag.started=true;placed=null;head(sensor?'Sıcaklığı ölçmek için termometreyi kabın üstünde bırak.':'Suyu dökmek için başka bir kabın üstünde bırak.')}
  drag.point={x:clamp(drag.x0+dx,65,width-65),y:clamp(drag.y0+dy,sensor?175:45,height-(sensor?5:180))}
  over=hit(p,index)
  if(over<0&&sensor)over=hit(drag.point)
  if(over<0&&!sensor)over=hit({x:drag.point.x,y:drag.point.y+geometry[index].h/2},index)
  paint()
 }
 b.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.id)return
  let d=drag,target=over;drag=null;over=null
  if(!d.started){sensor?selectProbe():choose(index);return}
  if(target==null||target<0){cancel();return}
  if(sensor)measure(target);else beginPour(index,target,d.point)
 }
 b.onpointercancel=b.onlostpointercapture=e=>{if(drag&&e.pointerId===drag.id)cancel()}
}
jarButtons.forEach(attach);attach($('handle'),-1)
function dialog(title,html){
 cancelAnimationFrame(clock);clock=0
 clearAction();speak()
 $('topic').textContent=title;$('contents').innerHTML=html
 if(!$('sheet').open)$('sheet').showModal()
 $('sheet').scrollTop=0
}
const closeSheet=()=>$('sheet').close()
function predict(){
 if(firstIdea())return
 let g=trial.guess
 dialog('Karışım kaç derece olur?','<p>İki suyu karıştırınca hangi sıcaklığı ölçmeyi bekliyorsun? İstersen tahminini işaretle.</p><article><output id="target">'+(g==null?'? °C':deg(g))+'</output><input type="range" id="prediction" aria-label="Karışım için tahmin" min="0" max="80" step="1" value="'+(g??0)+'"><div class="scale"><span>0 °C</span><span>20 °C</span><span>40 °C</span><span>60 °C</span><span>80 °C</span></div></article><div class="row spacing"><button id="remove" '+(trial.guess==null?'disabled':'')+'>İşareti kaldır</button><button id="mark" class="primary" '+(g==null?'disabled':'')+'>İşaretle</button></div>')
 $('prediction').oninput=$('prediction').onclick=()=>{g=+$('prediction').value;$('target').textContent=deg(g);$('mark').disabled=false}
 function apply(v){trial.guess=v;closeSheet();speak(v==null?'Tahmin işareti kaldırıldı.':'Tahminin cetvelde. Şimdi dene.')}
 $('mark').onclick=()=>apply(g);$('remove').onclick=()=>apply(null)
}
$('sheet').onclose=()=>{if(!$('sheet').open){cancelAnimationFrame(clock);clock=0};if(!pour)controls()}
$('closeButton').onclick=closeSheet
$('read').onclick=selectProbe;$('undo').onclick=undo
$('notes').onclick=()=>{if(!pour)notebook()}
$('guess').onclick=()=>{if(!pour)predict()}
$('setup').onclick=$('leftBottle').onclick=()=>{if(!pour)prepare(0)}
$('rightBottle').onclick=()=>{if(!pour)prepare(1)}
$('photo').onclick=()=>{
 const cup=trial.jars[1]
 if(!cupPhoto){
  if(!Kanit.mixed(cup))return
  cupPhoto={first:true,art:Kanit.art(temp(cup)),v:trial.measured[1],a:cup.blue,b:cup.m-cup.blue}
  if(cupPhoto.v==null)promptMeasure()
  else speak('İlk desen ve ölçüm saklandı. Hazır olunca Yeni karışım’a dokun.')
  return
 }
 if(cupPhoto.first){
  if(cupPhoto.v==null)return promptMeasure()
  restart(trial.s);head('Farklı miktarlarla dene. Kupayı ölç, ardından ilk desene dokun.');return
 }
 const art=Kanit.art(temp(cup)),v=trial.measured[1]
 const card=(p,caption)=>'<div><img alt="" width="104" src="kupa'+p+'.webp"><br>'+caption+' · '+patterns[p]+'</div>'
 const show=Kanit.mixed(cup)&&v!=null
 dialog('Aynı desen, aynı sıcaklık mı?', '<div style="display:flex;gap:2em">'+card(cupPhoto.art,'İlk')+card(art,'Şimdi')+'</div><p>'+(show?'İlk kupa · '+partMass(cupPhoto.a)+' + '+partMass(cupPhoto.b)+' · '+(cupPhoto.v==null?'ölçülmedi':deg(cupPhoto.v))+'<br>İkinci kupa · '+partMass(cup.blue)+' + '+partMass(cup.m-cup.blue)+' · '+deg(v):'İkinci karışımı yap ve termometreyle ölç.')+'</p><button id="clearPhoto">İlk deseni kaldır</button>')
 $('clearPhoto').onclick=()=>{cupPhoto=null;closeSheet();controls()}
}
$('cup').onclick=flipCup;$('lens').onclick=glasses
$('info').onclick=()=>{if(!pour)dialog('Deneyi keşfet',$('manual').innerHTML)}
$('new').onclick=()=>guardDraft(()=>restart(trial.s))
document.querySelectorAll('[data-amt]').forEach(b=>b.onclick=()=>{
 if(pour)return
 dose=+b.dataset.amt
 speak(dose?'En fazla '+mass(dose)+' su dökülecek.':'Alıcı kaba sığan suyun tamamı dökülecek.')
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('sheet').open&&!pour)cancel()})
for(const c of cups)c.onload=paint
beaker.onload=probe.onload=paint
new ResizeObserver(fit).observe($('scene'));fit();head();controls();document.fonts.ready.then(paint)


function portion11(){
 const mix=Kanit.trace(trial),event=mix.last
 const target=mix.result?.i??event?.j
 const q=trial.jars[target]
 if(q&&Kanit.mixed(q))return [q.blue,q.m-q.blue,trial.s.x,trial.s.y]
 return [trial.s.a,trial.s.b,trial.s.x,trial.s.y]
}
window.contact11=portion11
window.readPair11=()=>{
 if(pour)return 'Dökme sürüyor · Son sıcaklık için suyun durmasını bekle.'
 const {first,last,result}=Kanit.trace(trial),[a,b]=portion11()
 const fmt11=v=>v==null?'ölçülmedi':deg(v)
 const label=last?'Karışımdaki paylar':'Başlangıç'
 const out=label+' · A '+partMass(a)+' / '+fmt11(first[0])+' · B '+partMass(b)+' / '+fmt11(first[2])
 return out+(last?' · '+(names[result?.i??last.j])+' · '+fmt11(result?.temperature):'')
}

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
 if(cached?.jars?.length===3&&cached.record&&cached.s)trial=cached
}catch{}
trial.cup??=true
let evidence=Kanit.trace(trial)
trial.previous=previousReading(false)
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify(records))}catch{persistent=false}
}
function head(msg){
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
 const mixing=both&&!evidence.last
 $('pour87').hidden=!mixing
 $('pour87').onclick=()=>{if(!pour){clearAction();choose(!trial.jars[1].m?0:trial.jars[1].blue?2:0)}}
 for(const id of ['read','pour87','new'])$(id).classList.toggle('focus87',id===(ready87(trial)?'new':mixing?'pour87':'read'))
 try{sessionStorage.setItem(storageKey+'.table',JSON.stringify(trial))}catch{}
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
 const snap=snapshot(trial)
 if(JSON.stringify(records[0])!==JSON.stringify(snap)){records.unshift(snap);save()}
}
function previousReading(current=true){
 for(const r of current?[trial,...records]:records){
  const seen=Kanit.trace(r).readings
  if(seen.length)return seen[seen.length-1].temperature
 }
 return null
}
function restart(s,setting=false){
 if(cupPhoto?.first){if(cupPhoto.v==null){promptMeasure();return}cupPhoto.first=false}
 let past=previousReading(),cup=trial.cup
 const keepPlan=setting&&!trial.record.length&&!trial.note&&trial.plan
 if(!keepPlan)archive()
 clearAction();placed=null;stack=[];trial=fresh(s,past);trial.cup=cup;dose=0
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
 let desc=(i===1&&trial.cup?'Kupa':names[i])+'   ·   '+deg(value)+'   ·   '+(Kanit.mixed(trial.jars[i])?'Gözlükle inceleyebilirsin.':'Deftere işlendi')
 if(Kanit.mixed(trial.jars[i])&&trial.guess!=null)desc='Ölçüm '+deg(value)+'   ·   Tahmin '+deg(trial.guess)+'   ·   Fark '+deg(Math.abs(value-trial.guess))
 if(i===1&&trial.s.goal&&Kanit.mixed(trial.jars[1])){
  const gap=value-trial.s.goal
  desc=deg(value)+' · '+(Math.abs(gap)<1e-8?'Tam isabet! Aynı sıcaklığı başka miktarlarla elde edebilir misin?':(gap>0?'Hedeften sıcak.':'Hedeften soğuk.')+' Hangi mataradan eklemelisin?')
 }
 if(i===1&&cupPhoto?.first&&cupPhoto.v==null){cupPhoto.v=value;desc='İlk kupa · '+deg(value)+' · Hazır olunca Yeni karışım’a dokun.'}
 if(!evidence.last&&trial.measured[0]!=null&&trial.measured[2]!=null&&!trial.jars[1].m)desc='Dökmek için A kabına dokun.'
 speak(desc)
}
function choose(i){
 if(pour)return
 if(aim)return measure(i)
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
 if(!n){speak('Bu kapta yer kalmadı. Başka bir kap seç.');return}
 if(cupPhoto)cupPhoto.first=false
 placed=null
 stack.push(snapshot(trial))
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
  trial.record.push(moved);pour=null
  let full=trial.jars[j].m===Su.caps[j]&&trial.jars[i].m
  let msg=full?'Kap doldu. '+mass(trial.jars[i].m)+' su kaynakta kaldı.':!Kanit.mixed(trial.jars[j])?mass(n)+' su aktardın. Başka bir kaptan su ekleyebilirsin.':'Yeni sıcaklığı termometreyle ölç.'
  if(!full&&j===1&&trial.cup)msg=patterns[Kanit.art(temp(trial.jars[1]))]+' deseni. '+(Kanit.mixed(trial.jars[j])?'Şimdi sıcaklığı ölç.':'Diğer sudan da eklemeyi dene.')
  speak(msg)
 }
 raf=requestAnimationFrame(frame)
}
function undo(){
 if(!stack.length||pour)return
 if(cupPhoto?.first&&cupPhoto.v==null)return promptMeasure()
 if(cupPhoto)cupPhoto.first=false
 clearAction();placed=null;const {cup,note,plan}=trial;trial={...stack.pop(),cup,note,plan};speak('Son dökme işlemi geri alındı.')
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
  if(!drag.started){drag.started=true;placed=null;head(sensor?'Bırakınca sıcaklığı deftere yazacağım.':'Suyu dökmek için başka bir kabın üstünde bırak.')}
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
 dialog('Karışım kaç derece olur?','<p>İki suyu karıştırınca hangi sıcaklığı ölçmeyi bekliyorsun? İstersen tahminini işaretle.</p><article><output id="target">'+(g==null?'? °C':deg(g))+'</output><input type="range" id="prediction" aria-label="Karışım için tahmin" min="0" max="80" step="1" value="'+(g??0)+'"><div class="scale"><span>0 °C</span><span>20 °C</span><span>40 °C</span><span>60 °C</span><span>80 °C</span></div></article><div class="row spacing"><button id="remove">İşareti kaldır</button><button id="mark" class="primary" '+(g==null?'disabled':'')+'>İşaretle</button></div>')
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
 dialog('Aynı desen, aynı sıcaklık mı?', '<div style="display:flex;gap:2em">'+card(cupPhoto.art,'İlk')+card(art,'Şimdi')+'</div><p>'+(show?'İlk kupa · '+mass(cupPhoto.a)+' + '+mass(cupPhoto.b)+' · '+(cupPhoto.v==null?'ölçülmedi':deg(cupPhoto.v))+'<br>İkinci kupa · '+mass(cup.blue)+' + '+mass(cup.m-cup.blue)+' · '+deg(v):'İkinci karışımı yap ve termometreyle ölç.')+'</p><button id="clearPhoto">İlk deseni kaldır</button>')
 $('clearPhoto').onclick=()=>{cupPhoto=null;closeSheet();controls()}
}
$('cup').onclick=flipCup;$('lens').onclick=glasses
$('info').onclick=()=>{if(!pour)dialog('Deneyi keşfet',$('manual').innerHTML)}
$('new').onclick=()=>{if(!pour)restart(trial.s)}
document.querySelectorAll('[data-amt]').forEach(b=>b.onclick=()=>{
 if(pour)return
 dose=+b.dataset.amt
 speak(dose?'En fazla '+mass(dose)+' su dökülecek.':'Alıcı kaba sığan suyun tamamı dökülecek.')
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('sheet').open&&!pour)cancel()})
for(const c of cups)c.onload=paint
beaker.onload=probe.onload=paint
new ResizeObserver(fit).observe($('scene'));fit();head();controls();document.fonts.ready.then(paint)

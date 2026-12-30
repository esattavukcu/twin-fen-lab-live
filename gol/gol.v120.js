'use strict'
const $=id=>document.getElementById(id)
const fmt=(v,n=1)=>String(Number(v.toFixed(n))).replace('.',',')
const label=(id,v)=>$(id).textContent=v
const press=(id,v)=>$(id).setAttribute('aria-pressed',String(v))
const key='twin.lake.1',journal={samples:[],temps:[],traits:'',life:''}
try{const j=JSON.parse(sessionStorage.getItem(key));if(Array.isArray(j?.temps)&&Array.isArray(j.samples))Object.assign(journal,j)}catch{}
function store(){
 label('count',journal.samples.length+journal.temps.length+(journal.pier?.length||0))
 try{sessionStorage.setItem(key,JSON.stringify(journal))}catch{}
}
let dockApi=null
let stage=5,depth=0,other=8,bench=true,mass=200,f=0,dropped=false,auto=null,raf=null,dropFrame,notice,holding=null,estimate=null,target=1,sub=.917,releaseAt=null,settled=false
let dynamic=true,weather=Climate.start(),changes=[],startAfterInput=false
const signed=v=>(v>0?'+':v<0?'−':'')+Math.abs(v)+' °C'
function duration(h){
 const d=Math.floor(h/24),r=h%24
 return d?d+' gün'+(r?' '+r+' sa':''):r+' saat'
}
const iceTime=h=>'İlk buz · '+h+'. saat'
const thickness=h=>!h?'Yok':h<.001?'< 0,1 cm':fmt(100*h)+' cm'
const degrees=t=>t>0&&t<.05?'< 0,1 °C':fmt(t)+' °C'
window.readPair11=()=>{
 if(dockApi?.active())return dockApi.snapshot11()
 if(bench)return mass+' g · Buz oranı (kütle) %'+fmt(f*100)+' · Hacim '+fmt(Water.sample(mass,f).volume)+' cm³'
 if(dropped)return mass+' g buz · '+(settled?'Dengede ≈ %92 batmış':'Hareketli · '+initialPosition(sub))
 const read=d=>fmt(d)+' m '+degrees(dynamic?Climate.temperature(weather,d):Water.temperature(stage,d))
 return (dynamic?duration(weather.hours)+' · Hava '+signed(weather.air)+' · Buz '+thickness(weather.ice):Water.stages[stage].name)+' · '+read(depth)+' / '+read(other)
}
function repeatLake11(last,air){
 stop()
 dynamic=true
 depth=last.depth;other=last.other??8
 weather=Climate.step(Climate.start(air),last.hours)
 changes=[{at:0,air}]
 setMode(false)
}
window.pauseExtra=()=>{if(dockApi?.active())dockApi.freeze11();else if(raf!==null){cancelPhase();render()}else if(auto){stop();render()}else if(dropped&&!settled&&holding===null){window.freezeDrop11?.()}}
function weatherView(){
 const {air,ice,surface,hours}=weather,finish=hours>=Climate.limit
 const el=$('lake'),cold=Math.max(0,-air/20)
 const sheet=ice?1.05+11.5*ice/(.15+ice):0
 el.style.setProperty('--sheet',sheet+'%')
 el.style.setProperty('--show',ice?1:0)
 el.style.setProperty('--frost',Math.min(.97,.18+ice*7))
 el.style.setProperty('--dim',Math.min(.52,ice*2+cold*.19))
 el.style.setProperty('--cold',cold)
 $('atmosphere').style.setProperty('--thermal',air<0?'#80dcff':air>0?'#ffc17e':'#e8f4f5')
 if($('air').valueAsNumber!==air)$('air').value=air
 $('air').setAttribute('aria-valuetext',signed(air))
 label('degrees',signed(air));label('elapsed',duration(hours))
 $('firstIce').hidden=weather.first==null
 label('firstIce',weather.first==null?'':iceTime(weather.first))
 label('phase',ice?'Buz · '+thickness(ice):'Yüzey · '+degrees(surface))
 const action=ice?(air>0?'Eriyor':air<0?'Kalınlaşıyor':'Dengede'):(air<surface?'Soğuyor':air>surface?'Isınıyor':'Dengede')
 label('observation',!hours?'Başlangıçta açık su':ice?((auto?action:'Buz örtüsü')+' · büyütülmüş'):auto?action:'Açık su')
 $('nextDay').disabled=finish
 label('play',auto?'Duraklat':finish?'Yeniden':hours?'Sürdür':'Başlat')
 probe()
}
function advance(hours){
 if(!changes.length)changes.push({at:weather.hours,air:weather.air})
 const hadIce=weather.ice>0
 weather=Climate.step(weather,hours)
 if(weather.hours>=Climate.limit)stop()
 weatherView()
 if(!notice&&(hadIce!==!!weather.ice||weather.hours===1||!auto))label('hint',hint())
}
function runWeather(){
 stop()
 if(weather.hours===Climate.limit){weather=Climate.start(weather.air);changes=[]}
 auto=setInterval(()=>{if(!movingAir)advance(1)},100)
 render()
}
const airControl=$('air')
let movingAir=false
airControl.addEventListener('pointerdown',e=>{
 if(e.isPrimary&&e.button===0){movingAir=true;airControl.setPointerCapture(e.pointerId)}
})
airControl.addEventListener('lostpointercapture',()=>{movingAir=false})
airControl.addEventListener('pointercancel',()=>{movingAir=false})
airControl.oninput=()=>{
 if(!dynamic||bench||dropped)return
 if(!auto&&!weather.hours)startAfterInput=true
 if(changes.length&&changes[changes.length-1].at===weather.hours)changes.pop()
 const air=airControl.valueAsNumber
 if(!changes.length||changes[changes.length-1].air!==air)changes.push({at:weather.hours,air})
 weather={...weather,air}
 weatherView()
 clearTimeout(notice);notice=null;label('hint',hint())
}
airControl.onchange=()=>{
 if(startAfterInput&&!auto&&!weather.hours&&dynamic&&!bench&&!dropped)runWeather()
 startAfterInput=false
}
$('nextDay').onclick=()=>{
 stop();advance(24-weather.hours%24);render()
}
$('switchMode').onclick=()=>{
 stop();dynamic=!dynamic;render()
}
const hints=['Yüzey mi daha sıcak, dip mi?','İki ölçeri birbirinden uzaklaştır.','Yüzeye yakın su nasıl değişti?','Buzu nerede bekliyorsun?','Buzun hemen altında kaç derece?','Balığın olduğu derinlik kaç derece?']
for(let n=50;n<=350;n+=50)$('graduation').innerHTML+='<b style="bottom:'+n/3.5+'%">'+n+'</b>'
Water.stages.forEach((s,i)=>{
 const button=document.createElement('button')
 button.textContent=s.name;button.onclick=()=>{stop();stage=i;clearBlock();render()}
 $('stages').appendChild(button)
})
function stop(){clearInterval(auto);auto=null;startAfterInput=false}
function clearBlock(){
 cancelAnimationFrame(dropFrame);dropped=false;holding=null;settled=false;releaseAt=null
 $('sample').hidden=true;label('ratio','');$('release').hidden=true
}
function probe(){
 for(const [suffix,d] of [['',depth],['2',other]]){
  const T=dynamic&&!dropped?Climate.temperature(weather,d):Water.temperature(stage,d)
  $('gauge'+suffix).style.setProperty('--depth',d*12.5+'%')
  label('level'+suffix,d===8&&dynamic&&!dropped?'8 m · Modelde sabit':d?fmt(d)+' m':(dynamic&&!dropped?weather.ice:Water.stages[stage].ice)?'Buz altı':'Yüzey')
  label('temp'+suffix,degrees(T))
  $('thermo'+suffix).setAttribute('aria-valuenow',d)
  $('thermo'+suffix).setAttribute('aria-valuetext',fmt(d)+' m, '+degrees(T)+(d===8&&dynamic&&!dropped?', bu modelde sabit':''))
 }
}
for(const suffix of ['', '2']){
 const gauge=$('gauge'+suffix)
 let hand
 for(let d=0;d<=8;d+=2)$('scale'+suffix).innerHTML+='<span style="top:'+12.5*d+'%">'+d+' m</span>'
 function setDepth(v){
  const d=Math.max(0,Math.min(8,Math.round(2*v)/2))
  if(suffix)other=d;else depth=d
  probe()
 }
 function drag(e){const box=gauge.getBoundingClientRect();setDepth((e.clientY-box.top)*8/box.height)}
 gauge.onpointerdown=e=>{if(e.button===0){hand=e.pointerId;gauge.setPointerCapture(hand);drag(e)}}
 gauge.onpointermove=e=>{if(hand===e.pointerId)drag(e)}
 gauge.onlostpointercapture=()=>{hand=null}
 $('thermo'+suffix).onkeydown=e=>{
  const d=suffix?other:depth
  const steps={ArrowUp:d-.5,ArrowDown:d+.5,ArrowLeft:d-.5,ArrowRight:d+.5,End:8,Home:0}
  if(Object.hasOwn(steps,e.key)){e.preventDefault();setDepth(steps[e.key])}
 }
}
function setEstimate(value){
 estimate=value
 $('estimate').value=estimate??mass
 $('estimate').setAttribute('aria-valuetext',estimate===null?'Henüz tahmin yok':estimate+' cm³')
 $('prediction').hidden=estimate===null
 $('prediction').style.bottom=(14+67*(estimate??0)/350)+'%'
 $('prediction').firstChild.textContent=(estimate??0)+' cm³'
}
const slider=$('estimate')
slider.oninput=()=>{setEstimate(slider.valueAsNumber);label('hint',hint())}
function mark(e){
 const r=document.querySelector('.cavity').getBoundingClientRect()
 setEstimate(Math.round(350*Math.min(1,Math.max(0,(r.bottom-e.clientY)/r.height))))
 label('hint',hint())
}
slider.onpointerdown=e=>{
 if(e.isPrimary&&!e.button&&!slider.disabled){e.preventDefault();slider.setPointerCapture(e.pointerId);mark(e)}
}
slider.onpointermove=e=>{if(slider.hasPointerCapture(e.pointerId))mark(e)}
let densityKey=''
function updateWater(){
 const p=Water.sample(mass,f)
 $('fill').style.height=(p.volume/3.5)+'%'
 $('ice').style.height=(100*p.iceV/p.volume)+'%'
 $('ice').hidden=!f
 $('marker').style.bottom=(14+67*mass/350)+'%'
 label('massDisplay',mass+' g');label('mass',mass+' g')
 label('matter',f===0?'Sıvı su · 0 °C':f===1?'Buz · 0 °C':'Su ve buz · 0 °C')
 label('volume',fmt(p.volume)+' cm³')
 if(densityKey!==mass+'-'+f)densityKey=''
 label('density',f>0&&f<1?'—':densityKey?fmt(p.density,3)+' g/cm³':'?')
}
function hint(){
 if(bench){
  if((f>0&&f<1)||raf!==null)return 'İlk seviyeye göre ne değişti? Teraziyi de izle.'
  if(f===1)return estimate===null?'Buzun hacmini ilk seviye ile karşılaştır.':'Tahminin '+estimate+' cm³ · Buz '+fmt(Water.sample(mass,1).volume)+' cm³'
  return estimate===null?'Donunca nereye gelir? Kapta işaretle.':'Tahminin '+estimate+' cm³ · Dondur ve karşılaştır.'
 }
 if(dropped)return holding?'Bırakınca nerede duracak?':'Buzu suya bastırıp bırak. Sonra yukarıdan dene.'
 if(dynamic){
  if(weather.hours>=Climate.limit)return '30 gün doldu. Ölçümü kaydet veya yeni bir deneme başlat.'
  if(!weather.hours)return auto?'İki ölçeri sürükle. Hangisi önce değişiyor?':'Havayı değiştir veya zamanı başlat. İki ölçeri sürükleyebilirsin.'
  if(weather.ice)return weather.air>0?'Buz erirken alttaki suyun sıcaklığı değişiyor mu?':'Havayı değiştirirsen buzun kalınlığına ne olur?'
  if(weather.air<0)return 'Hava sıfırın altında. Yüzeydeki su kaç derece?'
  return 'İki farklı derinlikte neler değişti?'
 }
 return 'İki ölçeri sürükle. Bir evre seç veya suya buz bırak.'
}
function render(){
 clearTimeout(notice);notice=null
 const active=dynamic&&!bench&&!dropped
 $('day').hidden=!active;$('atmosphere').hidden=!active
 $('lake').classList.toggle('dynamic',active)
 $('weather').classList.toggle('active',active)
 $('stages').hidden=dynamic||dropped||bench
 label('switchMode',dynamic?'Evreler':'Hava deneyi')
 $('lake').hidden=bench;$('bench').hidden=!bench;$('weather').hidden=bench||dropped;$('labControls').hidden=!bench
 document.body.classList.toggle('work',bench);press('view',!bench);press('lab',bench)
 $('homeSample').hidden=!dropped
 $('amount').value=mass+' g'
 $('save').disabled=bench?(raf!==null||f>0&&f<1):dropped&&!settled
 $('amount').disabled=raf!==null
 $('calculate').disabled=$('save').disabled
 slider.disabled=f!==0||raf!==null
 setEstimate(estimate)
 label('play',bench?(raf!==null?'Duraklat':f===1?'Erit':f===0?'Dondur':'Sürdür'):auto?'Duraklat':'Kışı izle')
 $('drop').querySelector('span').textContent=bench?'Buzu yüzdür':dropped?'Tekrar bırak':'Buz bırak'
 $('drop').disabled=bench&&(f!==1||raf!==null)
 label('hint',hint())
 if(bench){updateWater();return}
 if(active){weatherView();return}
 $('lake').style.setProperty('--cold',0)
 if(dropped)label('play','Göle dön')
 const s=Water.stages[dropped?3:stage]
 label('phase',dropped?mass+' g buz':s.name);label('observation',dropped?'Ayrı deney · Büyütülmüş':hints[stage])
 $('lake').style.setProperty('--sheet',s.ice+'%')
 $('lake').style.setProperty('--show',s.ice?1:0)
 $('lake').style.setProperty('--dim',(dropped?3:stage)*.095)
 Array.from($('stages').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===stage))
 probe()
}
function cancelPhase(){if(raf!==null){cancelAnimationFrame(raf);raf=null}}
function setMode(m){
 dockApi?.leave()
 stop();cancelPhase();clearBlock();bench=m;render()
}
$('lab').onclick=$('homeSample').onclick=()=>setMode(true)
$('view').onclick=()=>setMode(false)
$('reset').onclick=()=>{
 if(bench){if(document.documentElement.dataset.g44)densityKey='';f=0;mass=200;estimate=null}
 else if(!dropped){depth=0;other=8;if(dynamic){weather=Climate.start(weather.air);changes=[]}else stage=5}
 setMode(bench)
}
$('amount').onchange=e=>{mass=parseInt(e.target.value);f=0;estimate=null;render()}
function changePhase(){
 if(raf!==null){cancelPhase();render();return}
 if(f===0||f===1)target=1-f
 const start=f,began=performance.now()
 function step(now){
  const progress=Math.min(1,Math.max(0,(now-began)/(4100*Math.abs(target-start))))
  f=start+(target-start)*progress
  if(progress===1){f=target;raf=null;render();return}
  updateWater();raf=requestAnimationFrame(step)
 }
 raf=requestAnimationFrame(step);render()
}
$('play').onclick=()=>{
 if(bench){changePhase();return}
 if(dropped){setMode(false);return}
 if(dynamic){if(auto){stop();render()}else runWeather();return}
 clearBlock()
 if(auto){stop();render();return}
 if(stage===5)stage=0
 auto=setInterval(()=>{stage++;if(stage>=5)stop();render()},1850)
 render()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&auto){stop();render()}})
function initialPosition(y){
 return y<=0?'Su üstü':y>=1?'Tam batmış':'%'+fmt(100*y)+' batmış'
}
function placeBlock(y){
 sub=y
 const wet=Math.max(0,Math.min(1,y)),block=$('block')
 block.style.transform='translateY('+((y-1)*100)+'%)'
 block.querySelector('i').style.height=100*wet+'%'
 block.setAttribute('aria-valuenow',Math.round(y*100))
 block.setAttribute('aria-valuetext','Hacmin yüzde '+fmt(wet*100)+' kadarı su altında')
}
function release(start,replay=false){
 cancelAnimationFrame(dropFrame);holding=null;releaseAt=start;settled=false
 $('release').style.transform='translateY('+((start-1)*100)+'%)'
 $('release').hidden=false
 label('ratio','');render()
 const path=floatPath(mass,start)
 let began=performance.now(),shown=0
 window.freezeDrop11=()=>{
  cancelAnimationFrame(dropFrame)
  window.resumeTrial11=()=>{began=performance.now()-shown;dropFrame=requestAnimationFrame(tick)}
 }
 function tick(now){
  shown=Math.max(0,now-began);const frame=Math.min(path.length-1,Math.floor(Math.max(0,now-began)*.24))
  if(replay||frame===path.length-1){
   settled=true;placeBlock(Water.submerged)
   label('ratio',initialPosition(start)+' → Dengede ≈ %92 batmış')
   $('save').disabled=false
  }else{placeBlock(path[frame]);dropFrame=requestAnimationFrame(tick)}
 }
 tick(began)
}
function drop(start=-.26,replay=false){
 dockApi?.leave()
 stop();clearBlock();bench=false;dropped=true
 $('sample').style.setProperty('--size',Math.cbrt(mass/200))
 $('sample').hidden=false;release(start,replay)
}
$('drop').onclick=()=>drop()
const block=$('block')
function take(hand){
 cancelAnimationFrame(dropFrame);settled=false;holding=hand
 $('release').hidden=true;label('ratio','');render()
}
function moveBlock(y){placeBlock(Math.max(-.26,Math.min(1.55,y)))}
block.onpointerdown=e=>{
 if(e.isPrimary&&!e.button){
  e.preventDefault();block.setPointerCapture(e.pointerId)
  take({id:e.pointerId,at:e.clientY,y:sub})
 }
}
block.onpointermove=e=>{
 if(holding?.id===e.pointerId)moveBlock(holding.y+(e.clientY-holding.at)/block.offsetHeight)
}
block.onlostpointercapture=block.onpointerup=block.onpointercancel=e=>{
 if(holding?.id===e.pointerId)release(sub)
}
block.onkeydown=e=>{
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){
  e.preventDefault();take({key:true});moveBlock(sub+(e.key==='ArrowDown' ? .1 : -.1))
 }else if(e.key===' '||e.key==='Enter'){e.preventDefault();release(sub)}
}
block.onblur=()=>{if(dropped&&holding?.key)release(sub)}
function toast(s){clearTimeout(notice);label('hint',s);notice=setTimeout(()=>{notice=null;label('hint',hint())},2600)}
$('save').onclick=()=>{
 stop();render()
 if(bench&&f>0&&f<1)return toast('Saf su veya buz için hâl değişiminin tamamlanmasını bekle.')
 const list=bench?journal.samples:journal.temps
 const record=bench?{mass,f,estimate}:dropped?{stage:3,mass,releaseAt}:dynamic?
  {...weather,depth,other,history:JSON.stringify(changes)}:{stage,depth,other}
 if(list.some(r=>Object.keys(record).every(k=>r[k]===record[k]))){toast('Bu ölçüm zaten defterinde.');return}
 list.unshift(record);list.length=Math.min(list.length,20);store();toast('Ölçüm defterine eklendi.')
}
function modal(title,html){
 if(auto){stop();render()}
 label('title',title);$('content').innerHTML=html;$('panel').showModal();$('panel').scrollTop=0
}
$('close').onclick=()=>$('panel').close()
$('panel').onclick=e=>{if(e.target===$('panel')){const r=$('panel').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('panel').close()}}
$('info').onclick=()=>dockApi?.active()?modal('Buz İskelesi',$('pierAbout').innerHTML):modal('Su, buz ve göldeki yaşam',$('about').innerHTML)
$('calculate').onclick=()=>{
 const p=Water.sample(mass,f),v=p.volume
 densityKey=mass+'-'+f
 label('density',fmt(p.density,3)+' g/cm³')
 modal('Yoğunluğu hesapla','<h3>'+mass+' g ÷ '+fmt(v)+' cm³ ≈ '+fmt(p.density,3)+' g/cm³</h3><p>Hacmi ekranda yuvarladık. Hesapta tam değeri kullandık.</p><p>'+(f===1?'Kütle '+mass+' g kaldı. Hacim yaklaşık '+fmt(v-mass)+' cm³ arttı. Bu değişim buzun sudaki konumunu nasıl etkiler?':'Bu su donarken kütlesi ve hacmi nasıl değişir?')+'</p>')
}
function table(head,rows){
 return rows.length?'<div class="scroll"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':''
}
$('log').onclick=()=>{
 const last=journal.temps.find(row=>row.hours>0)
 const rewind=!last?'':'<details id="hourly" open><summary>Son hava deneyini geri sar</summary><p>Kaydı bozmadan saat saat karşılaştır. İlk buz, buz saptanan ilk saatlik ölçümdür.</p><input aria-label="Kayıttaki saat" id="pastHours" type="range" min="0" max="'+last.hours+'" step="1" value="'+last.hours+'" style="width:100%;min-height:40px;accent-color:#79eddb"><p id="historyValue" aria-live="polite"></p>'+(last.first?'<button id="previousHour">Bir saat öncesi</button> <button id="firstHour">İlk buz ölçümü</button>':'')+'</details>'
 const a=journal.samples.map(({mass,f,estimate},i)=>{const p=Water.sample(mass,f);return ['<button data-sample="'+i+'">'+(f?'Buz':'Su')+'</button>',mass+' g',fmt(p.volume)+' cm³',fmt(p.density,3)+' g/cm³',estimate==null?'—':fmt(estimate)+' cm³']})
 const b=[],c=[],climateRows=[]
 journal.temps.forEach((record,i)=>{
  const {stage,depth,other,releaseAt,mass}=record
  if(record.hours!=null){
   const read=d=>fmt(d)+' m · '+degrees(Climate.temperature(record,d))
   const history=JSON.parse(record.history)
   const trace=history.length>1?'<small class="weather-note">'+history.map(h=>duration(Number(h.at))+' · '+signed(Number(h.air))).join('<br>')+'</small>':''
   climateRows.push(['<button data-lake="'+i+'">'+duration(record.hours)+'</button>',signed(record.air)+trace,read(depth),read(other),thickness(record.ice)+(record.first==null?'':'<small class="weather-note">'+iceTime(Number(record.first))+'</small>')])
  }else if(releaseAt!=null){
   const where=initialPosition(releaseAt)
   c.push(['<button data-lake="'+i+'">'+fmt(mass)+' g</button>',where,'≈ %92'])
  }else{
   const read=d=>d==null?'—':fmt(d)+' m · '+fmt(Water.temperature(stage,d))+' °C'
   b.push(['<button data-lake="'+i+'">'+Water.stages[stage].name+'</button>',read(depth),read(other)])
  }
 })
 const climateTable=climateRows.length?'<h3>Hava deneyi</h3>'+table(['Model süresi','Hava','Sol ölçer','Sağ ölçer','Buz'],climateRows)+'<p>Deneye kaldığın yerden dönmek için süreye dokun. Hava değiştiyse her ayarın başladığı zamanı da görebilirsin.</p>':''
 modal('Gözlem defterim',(dockApi?.notebook()||'')+rewind+climateTable+'<h3>Su ve buz · 0 °C</h3>'+(table(['Hâl','Kütle','Hacim','Yoğunluk','Buz tahminim'],a)||'<p>Ölçüm masasında aynı örneği önce sıvı, sonra katı hâlde kaydet.</p>')+
 '<label>Suyun ve buzun hangi özellikleri farklı? Hangi ölçüm bunu gösteriyor?</label>'+
 (b.length?'<h3>Hazır evreler</h3>'+table(['Evre','Sol ölçer','Sağ ölçer'],b):climateRows.length?'':'<p>Göl kesitinde ölçerleri yerleştirip bir ölçüm kaydet.</p>')+
 (c.length?'<h3>Yüzen buz</h3>'+table(['Kütle','Bıraktığımda','Dengede su altında'],c):'')+
 '<label>Buzun yüzeyde kalması göldeki canlılar için neden önemli? İki ölçümünü kullan.</label><p>Kayda dönmek için hâle veya evreye dokun. Ölçüm masası ve iskele ayrı ayrı son 20 kaydı tutar. Hava, evre ve yüzen buz ölçümleri birlikte son 20 kaydı paylaşır. Notlar bu sekmede saklanır.</p><label>Su ve buz için kanıtım<textarea id="traitsNote" rows="2" style="display:block;width:100%;font:inherit"></textarea></label><label>Canlılar için çıkarımım<textarea id="lifeNote" rows="2" style="display:block;width:100%;font:inherit"></textarea></label>')
 for(const k of ['traits','life']){const el=$(k+'Note');el.value=journal[k]||'';el.oninput=()=>{journal[k]=el.value;store()}}
 if(last){
  const slider=$('pastHours')
  function showAt(at){
   slider.value=at
   const v=Climate.replay(last,at)
   label('historyValue',at+'. saat · Hava '+signed(v.air)+' · '+(v.ice?'Buz altı ':'Yüzey ')+degrees(v.surface)+' · 8 m derinde '+degrees(Climate.temperature(v,8))+' · Buz '+thickness(v.ice))
  }
  slider.oninput=()=>showAt(slider.valueAsNumber)
  if(last.first){$('previousHour').onclick=()=>showAt(last.first-1);$('firstHour').onclick=()=>showAt(last.first)}
  showAt(last.hours)
  const label11=document.createElement('label'),air11=document.createElement('input'),again=document.createElement('button')
  label11.textContent='Aynı ölçerlerle başlangıçtan '+duration(last.hours)+' boyunca sabit hava sıcaklığı (°C) '
  air11.type='number';air11.step='1';air11.min='-20';air11.max='20';air11.required=true;air11.value=last.air
  again.textContent='Aynı süreyle yeniden dene'
  again.onclick=()=>{if(!air11.reportValidity())return;$('panel').close();repeatLake11(last,air11.valueAsNumber)}
  label11.append(air11);$('hourly').append(label11,again)
 }
 dockApi?.connectBook()

 $('content').querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>{
  const r=journal.samples[b.dataset.sample];$('panel').close();cancelPhase();mass=r.mass;f=r.f;estimate=r.estimate??null;setMode(true)
 })
 $('content').querySelectorAll('[data-lake]').forEach(b=>b.onclick=()=>{
  const r=journal.temps[b.dataset.lake];$('panel').close();if(r.releaseAt!=null){
   cancelPhase();if(mass!==r.mass){mass=r.mass;estimate=null}f=1;drop(r.releaseAt,true)
  }else{
   dynamic=r.hours!=null
   if(dynamic){
    const {surface,air,hours,ice,first}=r
    weather={surface,air,hours,ice,first};changes=JSON.parse(r.history)
   }else stage=r.stage
   depth=r.depth;other=r.other??8;setMode(false)
  }
 })
}
store();render()

$('deep').onclick=()=>{
 stop();weatherView()
 const d=other,log={...weather,history:JSON.stringify(changes)},h=weather.hours
 const records=Array.from({length:h+1},(_,i)=>Climate.replay(log,i))
 const y=t=>132-115*t/Math.max(5,...records.map(p=>p.surface)),x=i=>10+480*i/(h||1)
 const curve=(z,color)=>'<polyline fill="none" stroke="'+color+'" stroke-width="3" points="'+records.map((p,i)=>x(i)+','+y(Climate.temperature(p,z))).join(' ')+'"/>'
 label('dTitle','Üst su ve '+fmt(d)+' m · '+duration(h))
 $('dTrace').innerHTML='<svg viewBox="0 0 500 145" style="width:100%;background:#11243b;border-radius:12px"><path stroke="#8da1b5" d="M10 10V132H490" fill="none"/>'+curve(0,'#ffca70')+curve(d,'#66fbdf')+'<path id="dCursor" stroke="#f6fbff" stroke-dasharray="4 3" stroke-width="2" d="M0 8V134"/></svg><p>🟠 En üst sıvı su · 🟢 İkinci ölçer</p><input aria-label="Gözlem saati" style="width:100%" type="range" id="dHour" min="0" max="'+h+'" value="'+h+'">'
 const scrub=$('dHour')
 scrub.oninput=()=>{const p=records[+scrub.value];$('dCursor').setAttribute('transform','translate('+x(p.hours)+' 0)');label('dNote',duration(p.hours)+' · Hava '+signed(p.air)+' · Buz '+thickness(p.ice)+' · Üst su '+degrees(p.surface)+' · '+fmt(d)+' m derinde '+degrees(Climate.temperature(p,d))+(p.ice?' · Buz altında sıvı su var.':'')+(d===8?' Bu derin tatlı su gölü modelinde dip suyu 4 °C kabul edilir. Ölçeri daha sığ bir yere taşıyıp karşılaştır.':d===0?' İki ölçer de yüzeyde, çizgiler üst üste.':' İkinci ölçeri taşıyarak başka bir derinliği incele.'))}
 scrub.oninput();$('depthLog').showModal()
}

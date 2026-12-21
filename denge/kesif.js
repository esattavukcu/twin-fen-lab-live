'use strict'
const sources=['Karlı dağ','Buzdolabı','Oda','Ilık su','Kaplıca'],starts=[5,10,20,40,60]
const patterns=['Düz','Penguen','Orman','Volkan']
const originName=k=>sources[k]||'Özel ayar'
const icon=(key)=>'<svg aria-hidden="true"><use href="#'+key+'"/></svg>'
const flaskPath=k=>'matara'+k+'.webp'
function bottleOf(s,i){
 const id=i?'fb':'fa'
 return s[id]??starts.indexOf(i?s.y:s.x)
}
function showMaterials(){
 for(const [i,key] of [[0,'leftBottle'],[1,'rightBottle']]){
  const b=$(key),k=bottleOf(trial.s,i),im=b.querySelector('img')
  b.classList.toggle('custom',k===-1)
  const src=flaskPath(k===-1?2:k)
  if(im.getAttribute('src')!==src)im.src=src
  const title=(i?'B':'A')+' · '+originName(k)+' · Matara değiştir'
  b.setAttribute('aria-label',title);b.title=title
 }
 $('cup').setAttribute('aria-pressed',String(trial.cup))
 $('scene').classList.toggle('readingCup',placed===1&&trial.cup)
 $('lens').classList.toggle('ready',!!evidence.result)
}
function prepare(start=0){
 let s={...trial.s,fa:bottleOf(trial.s,0),fb:bottleOf(trial.s,1)},chosen=start
 const parts=[['a','x','fa','A'],['b','y','fb','B']]
 const tiles=starts.map((_,k)=>'<button class="pick" data-flask="'+k+'" aria-label="'+sources[k]+'"><img draggable="false" src="'+flaskPath(k)+'" alt=""><b>'+sources[k]+'</b><span></span></button>').join('')
 const slots=parts.map(([m,t,f,j],i)=>'<article class="dest"><button id="dest'+i+'" class="slot">'+
 '<span>'+j+'</span><strong id="name'+i+'"></strong>'+icon('gear')+'</button><label><span>Su miktarı <output id="v'+m+'"></output></span><input aria-label="Su miktarı '+j+'" type="range" min="50" max="300" step="50" id="p'+m+'"></label>'+
 '<label class="degrees" hidden><span>Sıcaklık <output id="v'+t+'"></output></span><input aria-label="Sıcaklık '+j+'" type="range" min="5" max="80" step="5" id="p'+t+'"></label></article>').join('')
 dialog('Mataralar','<div class="supply"><p id="selectHint" role="status"></p><div class="flasks">'+tiles+'</div><div class="pair receivers">'+slots+'</div>'+
 '<div class="row switches"><button id="manualTemp" aria-pressed="false">Kendi sıcaklıklarım</button><button id="equal">Sıcaklıkları eşitle</button><button id="swap">Yer değiştir</button><button id="warmCup">30 °C kupa</button></div>'+
 '<div class="supplyEnd"><span class="muted">Hepsi su. Her mataranın bu deneydeki sıcaklığını termometreyle keşfet.</span><button id="fill" class="primary">Masaya koy</button></div></div>')
 const items=[...document.querySelectorAll('.pick')],slotsEl=[...document.querySelectorAll('.slot')]
 let custom=false
 function update(){
  $('selectHint').textContent=custom?'İki suyun ilk sıcaklığını ve miktarını ayarla.':(chosen?'B':'A')+' için matara seç veya matarayı istediğin harfe sürükle.'
  $('manualTemp').setAttribute('aria-pressed',String(custom))
  $('manualTemp').textContent=custom?'Mataralara dön':'Kendi sıcaklıklarım'
  document.querySelector('.flasks').hidden=custom
  parts.forEach(([m,t,f,j],i)=>{
   $('p'+m).value=s[m];$('v'+m).textContent=mass(s[m])
   $('p'+t).value=s[t];$('v'+t).textContent=custom?deg(s[t]):''
   $('name'+i).textContent=originName(s[f])
   slotsEl[i].setAttribute('aria-pressed',String(chosen===i))
   slotsEl[i].setAttribute('aria-label',j+' için matara seç · '+originName(s[f]))
   $('p'+t).closest('label').hidden=!custom
  })
  items.forEach((el,k)=>{
   el.querySelector('span').textContent=[s.fa===k?'A':'',s.fb===k?'B':''].filter(Boolean).join(' · ')
   el.setAttribute('aria-pressed',String(k===s[parts[chosen][2]]))
  })
 }
 function pick(k,i=chosen){
  let [,t,f]=parts[i];s[t]=starts[k];s[f]=k;chosen=1-i;update()
 }
 slotsEl.forEach((b,i)=>b.onclick=()=>{chosen=i;update()})
 items.forEach((b,k)=>{
  let d
  b.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary)return
   b.setPointerCapture(e.pointerId);d={x:e.clientX,y:e.clientY,id:e.pointerId}
  }
  b.onpointermove=e=>{
   if(!d||d.id!==e.pointerId)return
   if(!d.ghost&&Math.hypot(d.x-e.clientX,d.y-e.clientY)>8){
    d.ghost=b.querySelector('img').cloneNode();d.ghost.className='carried';$('sheet').append(d.ghost)
   }
   if(!d.ghost)return
   d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px'
   d.target=slotsEl.findIndex(el=>{
    const r=el.parentElement.getBoundingClientRect()
    return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom
   })
   slotsEl.forEach((el,i)=>el.parentElement.classList.toggle('hover',d.target===i))
  }
  b.onpointercancel=b.onlostpointercapture=()=>{
   d?.ghost?.remove();d=null;slotsEl.forEach(el=>el.parentElement.classList.remove('hover'))
  }
  b.onpointerup=e=>{
   if(!d||e.pointerId!==d.id)return
   if(d.ghost){if(d.target>=0)pick(k,d.target)}
   else pick(k)
   b.onpointercancel()
  }
  b.onclick=e=>{if(e.detail===0)pick(k)}
 })
 for(const k of ['a','b','x','y'])$('p'+k).oninput=e=>{s[k]=+e.target.value;update()}
 let saved
 $('manualTemp').onclick=()=>{
  custom=!custom
  if(custom){
   saved={...s}
   if(s.fa!==-1)s.x=25
   if(s.fb!==-1)s.y=25
   s.fa=s.fb=-1
  }else s={...saved,a:s.a,b:s.b}
  update()
 }
 $('equal').onclick=()=>{s.y=s.x;s.fb=s.fa;update()}
 $('swap').onclick=()=>{[s.x,s.y]=[s.y,s.x];[s.fa,s.fb]=[s.fb,s.fa];update()}
 $('warmCup').onclick=()=>{
  closeSheet()
  restart({a:300,b:300,x:20,y:60,fa:2,fb:4,goal:30},true)
  if(trial.s.goal===30&&!cupPhoto?.first){
   dose=50;trial.cup=true
   speak('30 °C hedefle. Önce iki mataranın sıcaklığını ölç. Her döküş 50 g.')
  }
 }
 $('fill').onclick=()=>{closeSheet();delete s.goal;restart(s,true)}
 update()
}
function flipCup(){
 if(pour)return
 clearAction();placed=null;trial.cup=!trial.cup
 speak(trial.cup?'Kupa sıcaklığa göre desen değiştirir.':'Cam kapta su seviyesini izle. Suyun sıcaklığı değişmedi.')
}
function firstIdea(){
 const mix=evidence.last
 if(!mix)return false
 dialog('İlk tahminim','<article><h3>'+(trial.guess==null?'İlk karışımdan önce tahmin yok.':'Karıştırmadan önce '+deg(trial.guess)+' demiştin.')+'</h3><p>'+(mix.read?'Son karışımda '+deg(mix.read.temperature)+' ölçtün.':'Karışımın sıcaklığını termometreyle ölçebilirsin.')+'</p></article><p>Yeni bir tahmin için aynı sularla tekrar deneyebilirsin.</p><div class="row"><button id="stay">Deneye dön</button><button id="repeat" class="primary">Tekrar dene</button></div>')
 $('stay').onclick=closeSheet
 $('repeat').onclick=()=>{closeSheet();restart(trial.s);predict()}
 return true
}

function waterName(origin,i){
 return origin==null?names[i]+' içindeki karışım':names[origin]+' suyu'
}
function makeup(m,b){
 const a=Math.round(b*10)/10
 return 'A '+mass(a)+' + B '+mass(m-a)
}
let clock=0
function glasses(){
 if(pour)return
 const e=evidence.last
 const ready=e?.read
 if(!ready){
  let prompt=e?'Son karışımın sıcaklığını termometreyle ölç. Ardından gözlüğü aç.':'İki kaptaki suyu önce ayrı ayrı ölç. Birinden diğerine dök veya ikisinden de ortaya ekle. Son sıcaklığı ölçünce burada neler olduğunu inceleyebilirsin.'
  dialog('Bilim gözlüğü','<div class="waiting">'+icon('goggles')+'<h3>Isı hangi yöne gider?</h3><p>'+prompt+'</p><button class="primary" id="checkWater">Termometreyi al</button></div>')
  $('checkWater').onclick=()=>{closeSheet();selectProbe()}
  return
 }
 const full=e.seen1!=null&&e.seen2!=null
 const whenName=(side)=>side===0?waterName(e.from,e.i):waterName(e.into,e.j)
 const a=whenName(0),b=whenName(1)
 const same=Math.abs(e.t1-e.t2)<1e-8
 function gauge(side){
  const v=side?e.seen2:e.seen1
  return '<section class="gauge"><h3>'+(side?'Kapta olan':'Eklenen')+'</h3><b>'+(side?b:a)+' · '+mass(side?e.m:e.n)+'</b><div class="well"><i></i><small></small></div><strong></strong><span>İlk ölçüm · '+(v==null?'Yok':deg(v))+'</span></section>'
 }
 const caption='İlk sıcaklıklar farklı mıydı? Sence ısı alışverişi oldu mu?'
 dialog('Bilim gözlüğü','<div id="optics"><p class="question">'+caption+'</p>'+
 '<div class="heat">'+gauge(0)+'<section class="transfer"><span>Son ölçüm</span><b>'+deg(e.read.temperature)+'</b><div id="flow" aria-hidden="true"><svg viewBox="0 0 140 40"><path d="M6 20h122m-17-15 18 15-18 15"/><path class="motion" d="M6 20h113"/></svg></div><strong id="flowLabel">Net ısı aktarımı?</strong></section>'+gauge(1)+'</div>'+
 (!full?'<p class="muted">İlk ölçümlerin eksik. Modelde ölçmediğin sıcaklıkların sayısal değerleri gizli.</p>':'')+
 '<div class="row scienceButtons"><button id="myTake">'+icon('pencil')+'Fikrimi yaz</button><button id="reveal" class="primary">Modeli çalıştır</button></div>'+
 '<div id="replay" hidden><input type="range" min="0" max="100" value="0" id="fraction" aria-label="Dengeye ilerleme"><div class="scale"><span>İlk temas</span><span>Isıl denge</span></div><div class="row"><button id="playback">Duraklat</button><button id="collect">'+icon('book')+'Defterim</button></div></div>'+
 '<p class="muted">Son karışmanın modeli. Çubuklar sıcaklığı gösterir. Hareket gerçek süreyi temsil etmez.</p></div>')
 const gauges=[...document.querySelectorAll('.gauge')]
 const arrow=$('flow'),label=$('flowLabel'),line=document.querySelector('#optics .question')
 const slider=$('fraction'),toggle=$('playback')
 const hot=e.t1>e.t2?0:1
 const direction=(hot?'Kaptaki sudan eklenen suya':'Eklenen sudan kaptaki suya')
 function draw(f,open){
  const {a:x,b:y,sign}=Kanit.model(e,f)
  gauges.forEach((el,k)=>{
   const v=k?y:x,first=k?e.t2:e.t1
   let quant=open||full||(!k?e.seen1!=null:e.seen2!=null)
   let t=quant?v/80:0
   el.style.setProperty('--value',100*t+'%')
   el.style.setProperty('--start',100*(quant?first/80:0)+'%')
   el.classList.toggle('unknown',!quant)
   el.style.setProperty('--tint',open?('hsl('+Math.round(201-189*t)+' 88% 69%)'):'#83dfff')
   el.querySelector('strong').textContent=(full||(!open&&quant)||f===1)?deg(v):!open?'Ölçülmedi':same?'Aynı':k===hot?'Soğuyor':'Isınıyor'
  })
  arrow.classList.toggle('visible',open&&sign!==0)
  arrow.classList.toggle('reverse',hot===1)
  if(!open)return
  slider.value=Math.round(f*100)
  label.textContent=sign?'Net ısı aktarımı':'Net aktarım yok'
  if(same)line.textContent='İki su da aynı sıcaklıkta. Aralarında net ısı aktarımı olmadı.'
  else if(f===1)line.textContent='Isı, sıcak sudan soğuk suya aktarıldı. İki su '+deg(e.read.temperature)+' sıcaklığa ulaşınca net aktarım durdu.'
  else line.textContent=direction+' ısı aktarılıyor. Hangi su ısınıyor?'
 }
 let progress=0
 const stop=()=>{cancelAnimationFrame(clock);clock=0;arrow.classList.add('paused');toggle.textContent=progress===1?'Tekrar izle':'Devam et'}
 function play(){
  if(progress>=1)progress=0
  const begin=performance.now()-progress*5400
  toggle.textContent='Duraklat';arrow.classList.remove('paused')
  function tick(now){
   if(!$('sheet').open||!slider.isConnected){stop();return}
   progress=clamp((now-begin)/5400);draw(progress,true)
   if(progress<1)clock=requestAnimationFrame(tick);else stop()
  }
  clock=requestAnimationFrame(tick)
 }
 draw(0,false)
 $('myTake').onclick=()=>notebook(true)
 $('reveal').onclick=()=>{
  document.querySelector('.scienceButtons').hidden=true;$('replay').hidden=false
  if(same||matchMedia('(prefers-reduced-motion: reduce)').matches){progress=1;draw(1,true);stop()}
  else play()
 }
 slider.oninput=()=>{progress=+slider.value/100;stop();draw(progress,true)}
 toggle.onclick=()=>clock?stop():play()
 $('collect').onclick=()=>{stop();notebook(true)}
}


function observation(o){
 return o.kind==='probe'?(o.cup?'Kupa':names[o.i])+' · '+mass(o.m)+' · '+deg(o.temperature):
 names[o.i]+' → '+names[o.j]+' · '+mass(o.n)+' su ekledim.'
}
function notebook(focusNote=false){
 let all=[trial,...records],traces=all.map(r=>Kanit.trace(r))
 let html='<div id="logbook"><div id="entries"><table class="results"><thead><tr><th>Deneme</th><th>A (ilk)</th><th>B (ilk)</th><th>Son karışım</th><th>Tahmin</th></tr></thead><tbody>'
 all.forEach((r,i)=>{
  const {first,result,last}=traces[i]
  html+='<tr><td><button data-log="'+i+'">'+(i?'#'+(all.length-i):'Şimdi')+'</button></td>'
  for(let [k,a] of [[0,'a'],[2,'b']])html+='<td>'+mass(r.s[a])+'<br>'+deg(first[k])+'</td>'
  const reading=result?(result.cup?'Kupa':names[result.i])+' · '+mass(result.m)+' · '+deg(result.temperature)+'<small class="origin">'+makeup(result.m,result.blue)+'</small>':last?names[last.j]+' · Ölçülmedi':'Henüz yok'
  html+='<td>'+reading+'</td><td>'+deg(r.guess)+'</td></tr>'
 })
 html+='</tbody></table></div><p class="muted">A ve B için başlangıç miktarı ve ilk karışımdan önce ölçtüğün sıcaklık gösterilir. Çizgi, ölçüm veya tahmin olmadığını belirtir. '+(persistent?'Kayıtlar bu tarayıcıda kalır.':'Kayıtlar bu oturumda kalır.')+'</p><div id="detail"></div></div>'
 dialog('Deney defterim',html)
 function show(i){
  const r=all[i],{result,last,first}=traces[i]
  document.querySelectorAll('[data-log]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.log===i)))
  let tip=(!last?'İlk sıcaklıkları ölç ve iki suyu karıştır.':!result?'Karışımı termometreyle ölç.':first[0]==null||first[2]==null?'İlk ölçüm eksik. Yeniden denerken iki suyu da karıştırmadan önce ölç.':'Önce ve sonra ölçtüğün sıcaklıkları karşılaştır. Bir sonraki denemede neyi değiştirirsin?')
  const slot=(k)=>originName(bottleOf(r.s,k))
  $('detail').innerHTML='<article><h3>'+(i?'Deneme '+(all.length-i):'Masadaki deneme')+' · A '+slot(0)+' / B '+slot(1)+'</h3>'+
   '<details '+(!r.record.length?'open':'')+'><summary>Deneyimi planlıyorum</summary><label>Neyi değiştireceğim? Neyi aynı tutacağım?<textarea id="planInput" rows="2" maxlength="420" placeholder="Hangi araçla, ne zaman ölçüm yapacağım?"></textarea></label></details>'+
   (r.record.length?'<details><summary>Ölçümler ve döküşler ('+r.record.length+')</summary><ol>'+r.record.map(o=>'<li>'+observation(o)+'</li>').join('')+'</ol></details>':'')+
   '<p class="tip">'+tip+'</p><label>Isı alışverişi oldu mu? Hangi ölçümler bunu gösteriyor?<textarea id="memo" maxlength="520" rows="2" placeholder="Önce … ölçtüm. Karıştırınca … oldu. Bence …"></textarea></label></article>'+
   '<div class="row spacing">'+((i||last)?'<button id="redo">Aynı suları hazırla</button>':'')+(!i&&result?'<button id="seeHeat">'+icon('goggles')+'Bilim gözlüğü</button>':'')+'<button id="finish" class="primary">Deneye dön</button></div>'
  for(let [id,key] of [['planInput','plan'],['memo','note']]){
   $(id).value=r[key]||''
   $(id).oninput=()=>{r[key]=$(id).value;if(i)save();else controls()}
  }
  $('finish').onclick=closeSheet
  if($('seeHeat'))$('seeHeat').onclick=glasses
  if($('redo'))$('redo').onclick=()=>{closeSheet();restart(r.s)}
 }
 show(0)
 document.querySelectorAll('[data-log]').forEach(b=>b.onclick=()=>show(+b.dataset.log))
 if(focusNote)$('memo').focus()
}

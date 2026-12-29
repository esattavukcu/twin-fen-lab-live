'use strict'
const $=id=>document.getElementById(id)
const pressed=(id,v)=>$(id).setAttribute('aria-pressed',String(v))
const nameOf=far=>far?'Ay tutulması':'Güneş tutulması'
const phaseOf=far=>far?'Dolunay':'Yeni ay'
const orderOf=far=>far?'Güneş – Dünya – Ay':'Güneş – Ay – Dünya'
const positionOf=y=>y===0?'Hizada':(y>0?'Üstte':'Altta')+' ('+Eclipse.km(Math.abs(y))+')'
const siteName=v=>!v?'Merkez':(v>0?'Üst ':'Alt ')+Math.abs(v)+'°'
const recordKey='twin.eclipse.km.v2'
const books=(()=>{
 try{const data=JSON.parse(sessionStorage.getItem(recordKey));if(data&&Array.isArray(data.obs)&&data.models?.length===2&&data.notes?.length===3)return data}catch{}
 return {obs:[],models:[[],[]],notes:['','','']}
})()
let rim=null
$('rim').onclick=()=>{rim=rim?null:Eclipse.observe(false,observation.y,observation.index,observation.site);update();draw()}
let building=false,target=0,chosen=false,showShadow=true
const observation={far:false,y:1700,index:0,site:0}
const designs=[0,1].map(()=>({far:null,y:6600,index:0,test:false}))
const state=()=>building?designs[target]:observation
let layout={},timer,frame,bookPage=0,focusSlot=0
function notify(text){
 clearTimeout(timer);$('message').textContent=text;$('message').hidden=false
 timer=setTimeout(()=>$('message').hidden=true,1900)
}
function persist(){
 $('count').textContent=books.obs.length+books.models[0].length+books.models[1].length
 try{sessionStorage.setItem(recordKey,JSON.stringify(books))}catch{}
}
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
let zoom=0,goal=0,initial=0,started=0,refreshView=true
function moveCamera(destination){
 initial=zoom;goal=destination;started=performance.now()
 if(reduceMotion.matches)zoom=goal
 update()
}
function homeCamera(){goal=initial=zoom=0}
$('scale').onclick=()=>moveCamera(goal===0?1:0)
$('wide').onclick=()=>moveCamera(goal===1?2:1)
function paint(time){
 frame=null
 const s=state(),blank=s.far===null,trial=building&&!s.test
 const g=Eclipse.observe(!!s.far,s.y,s.index,s.site)
 const wasMoving=zoom!==goal
 if(wasMoving)zoom=Camera.sample(initial,goal,time-started,reduceMotion.matches)
 layout=Sky.system($('system'),g,showShadow&&!trial,blank,false,focusSlot,!trial,zoom)
 if(zoom!==goal)frame=requestAnimationFrame(paint)
 if(wasMoving&&zoom===goal)scaleStatus(s,blank,trial)
 if(!refreshView)return
 refreshView=false
 Sky.view($('view'),trial?Eclipse.observe(!!target,0):g,false,building||s.far?null:rim)
 if($('sheet').open)$('content').querySelectorAll('canvas').forEach(c=>{
  if(c.dataset.scale){Sky.ruler(c,g,c.dataset.scale);return}
  const o=Eclipse.observe(c.dataset.far==='true',Number(c.dataset.y),Number(c.dataset.index),Number(c.dataset.site||0))
  if(c.classList.contains('flash'))Sky.view(c,o,true)
  else Sky.system(c,o,true,false,true)
 })
}
function draw(){refreshView=true;if(!frame)frame=requestAnimationFrame(paint)}
function scaleStatus(s,blank,trial){
 const moving=zoom!==goal
 $('scale').hidden=blank
 $('shade').hidden=trial||goal!==0
 $('wide').hidden=goal===0||blank
 $('wide').textContent=goal===2?'Dünya ve Ay':'Güneş’i göster'
 $('scale').querySelector('span').textContent=goal===0?'Gerçek ölçek':'Deneye dön'
 $('zoomIn').style.display=goal===0?'none':''
 pressed('scale',goal!==0)
 $('space').classList.toggle('trueScale',goal!==0)
 $('space').classList.toggle('zooming',moving)
 const stage=goal===0?'Deney görünümü · Boyutlar ve uzaklıklar temsilidir.':goal===1?'Gerçek ölçek · Güneş kadrajın dışında.':'Gerçek ölçek · Güneş, Dünya ve Ay'
 const desc=moving?'Ölçek değişiyor…':stage
 if($('scaleNote').textContent!==desc)$('scaleNote').textContent=desc
 $('system').style.cursor=blank?'pointer':goal===0?'ns-resize':'default'
 if(goal){
  const ratio=Eclipse.distances[s.index]/(Eclipse.earth.r*2)
  $('hint').textContent=goal===2?'Dünya ve Ay bir pikselden küçük. Çizgiler yerlerini gösterir.':
    'İki merkez arası yaklaşık '+ratio.toLocaleString('tr-TR',{maximumFractionDigits:1})+' Dünya çapı.'
 }
}
function update(){
 const s=state(),blank=s.far===null,trial=building&&!s.test,g=Eclipse.observe(!!s.far,s.y,s.index,s.site)
 const far=building?!!target:s.far
 document.body.classList.toggle('building',building)
 pressed('observe',!building);pressed('model',building)
 pressed('near',!far);pressed('far',far)
 $('near').lastElementChild.textContent=building?nameOf(false):phaseOf(false)
 $('far').lastElementChild.textContent=building?nameOf(true):phaseOf(true)
 $('phaseLabel').textContent=building?'Modelin hedefi':'Ay’ın evresi'
 $('distance').value=s.index
 if(blank)homeCamera()
 $('ruler').hidden=blank
 $('orbit').hidden=blank
 $('space').classList.toggle('empty',blank)
 $('rim').hidden=building||s.far
 $('observer').hidden=building||s.far
 $('observer').value=g.site
 $('skyTitle').hidden=!$('rim').hidden
 $('rim').textContent=rim?'İzi sil':'Ay izini tut'
 $('rim').title='Kesikli çember, önceki Ay kenarını gösterir.'
 $('skyTitle').textContent=trial?'Hedef görüntü':'Dünya’dan'
 $('filter').textContent=(trial?target:g.far)?'Gece tarafı':trial||g.kind==='total'?'Tam örtülme anı':'Güneş filtreli'
 $('align').hidden=building
 $('tiltKey').hidden=building||goal!==0
 const fraction=s.y/Eclipse.limit
 $('moonMark').setAttribute('cx',80+68*fraction)
 $('moonMark').setAttribute('cy',18-68*7/76*fraction)
 $('result').textContent=trial?'Tam '+(target?'Ay':'Güneş')+' tutulması':g.result
 $('detail').textContent=trial?(blank?'Bu görüntü için cisimleri nasıl sıralarsın?':'Ay’ın yerini ayarla ve modelini sına.'):g.detail
 $('move').value=s.y
 $('move').setAttribute('aria-valuetext',positionOf(s.y))
 $('height').hidden=blank;$('build').hidden=!blank
 $('switch').hidden=!building||blank
 $('position').textContent=s.y===0?'Hizada':(s.y>0?'↑ ':'↓ ')+Eclipse.km(Math.abs(s.y))
 pressed('shade',showShadow)
 $('buildLabel').textContent=focusSlot===1?'İkinci konuma hangi cisim gelsin?':'İlk konuma hangi cisim gelsin?'
 $('save').disabled=blank
 $('save').querySelector('span').textContent=building?(s.test?'Modeli incele':'Modeli sına'):'Gözlemi kaydet'
 $('save').querySelector('use').setAttribute('href','#'+(building?(s.test?'book':'eye'):'plus'))
 $('hint').innerHTML=blank?'<b>'+(focusSlot+1)+'. konuma</b> alttan bir cisim seç.':
   building?(s.test?'Sonucu önceki gözlemlerinle karşılaştır.':'<b>Ay’ı sürükle</b> veya cisimlerin yerini değiştir.'):
   !chosen?'<b>Ay’ı yukarı veya aşağı sürükle.</b> Gölgeyi izle.':
   !g.far&&s.y===0&&s.site?'<b>Hiza aynı kaldı.</b> Merkeze dönersen ne görürsün?':!g.far&&s.y===0?'<b>Gözlemi kaydet.</b> Sonra Ay’ı en üste kaydır.':g.kind==='total'?'Ay’ı biraz kaydır. <b>Ne değişiyor?</b>':g.kind==='miss'?'<b>Hizala</b> düğmesine bas. Görüntü nasıl değişti?':'<b>Ay’ı sürükle.</b> Gölgeyi izle.'
 scaleStatus(s,blank,trial)
 $('system').setAttribute('aria-label',blank?'Güneş ve iki boş konum':orderOf(s.far)+'. Ay’ın konumu '+positionOf(s.y)+'. '+Eclipse.km(g.d))
 draw()
}
function go(toModel){
 $('message').hidden=true
 if(building!==toModel)homeCamera()
 building=toModel;focusSlot=0;update()
}
function select(far){
 if(building){target=Number(far);focusSlot=0}
 else {observation.far=far;chosen=true}
 update()
}
function position(value,snap=false){
 const s=state()
 if(s.far===null)return
 let y=Math.max(-Eclipse.limit,Math.min(Eclipse.limit,Math.round(value)))
 if(snap&&Math.abs(y)<=190)y=0
 if(s.y===y)return
 s.y=y;chosen=true
 if(building)s.test=false
 update()
}
function place(far){
 const s=state()
 s.far=focusSlot===1?!far:far
 s.test=false;focusSlot=0;update()
}
function save(){
 const s=state(),item={far:s.far,y:s.y,index:s.index,site:s.far?0:s.site||0}
 if(building){
   if(s.far===null)return
   if(s.test){openBook(target+1);return}
   const arr=books.models[target]
   const last=arr[arr.length-1]
   if(!last||last.far!==s.far||last.y!==s.y||last.index!==s.index){
     item.after=books.obs.length
     if(arr.length>=2){
       const note=books.notes[target+1],evidence=arr[0].evidence
       if(note||evidence!=null&&evidence!==''){
         const history=books.history||(books.history=[[],[]])
         history[target].unshift({model:arr[1],note,evidence})
       }
       arr[1]=item;delete arr[0].evidence;books.notes[target+1]=''
     }
     else arr.push(item)
   }
   s.test=true;showShadow=true;persist();update()
   notify(arr.length===1?'İlk modelin kaydedildi.':'Güncel modelin kaydedildi.')
 }else{
   if(books.obs.length&&!books.models.some(a=>a[0]?.after===books.obs.length)&&books.obs.slice(-1).some(o=>o.far===s.far&&o.y===s.y&&o.index===s.index&&(o.site||0)===item.site)){notify('Bu gözlemi daha önce kaydettin.');return}
   books.obs.push(item);persist()
   notify(books.obs.length+' gözlem kaydedildi. '+(books.obs.length===1?'Şimdi Ay’ın yerini değiştir.':''))
 }
}
function openSheet(title,html){
 $('title').textContent=title;$('content').innerHTML=html
 if(!$('sheet').open)$('sheet').showModal()
 $('sheet').scrollTop=0;draw()
}
function preview(item,title,idx=-1){
 const g=Eclipse.observe(item.far,item.y,item.index,item.site)
 return '<section class="record"><b>'+title+'</b><figure><canvas data-site="'+g.site+'" data-index="'+g.index+'" data-far="'+g.far+'" data-y="'+g.y+'" aria-hidden="true"></canvas><canvas class="flash" data-site="'+g.site+'" data-index="'+g.index+'" data-far="'+g.far+'" data-y="'+g.y+'" aria-hidden="true"></canvas></figure><strong>'+g.result+'</strong><span>'+orderOf(g.far)+'</span><small>'+phaseOf(g.far)+' · '+positionOf(g.y)+'<br>Dünya–Ay · '+Eclipse.km(g.d)+(g.far?'':' · '+siteName(g.site))+'<br>'+g.detail+'</small>'+(idx>=0?'<button data-show="'+idx+'">Tekrar gözle</button>':'')+'</section>'
}
function evidencePair(list){
 for(let i=list.length-1;i>0;i--)for(let j=i-1;j>=0;j--){
 const a=list[j],b=list[i]
 if(a.far!==b.far)continue
 const offset=a.y!==b.y,range=a.index!==b.index
 const moved=(a.site||0)!==(b.site||0)
 if(+offset+(+range)+(+moved)!==1)continue
 const observed=o=>Eclipse.observe(o.far,o.y,o.index,o.site).result
 const conditions=o=>moved?siteName(o.site):offset?positionOf(o.y):Eclipse.km(Eclipse.distances[o.index])
 return {i,j,changed:moved?'gözlem noktası':offset?'hiza':'uzaklık',fixed:moved?positionOf(a.y)+' · '+Eclipse.km(Eclipse.distances[a.index]):offset?Eclipse.km(Eclipse.distances[a.index]):positionOf(a.y),phase:phaseOf(a.far),before:conditions(a)+' · '+observed(a),after:conditions(b)+' · '+observed(b)}
 }
 return null
}
function openBook(page){
 bookPage=page
 const nav=['Gözlemler','Güneş modeli','Ay modeli'].map((word,i)=>'<button data-page="'+i+'" aria-pressed="'+(i===page)+'">'+word+'</button>').join('')
 const arr=page?books.models[page-1]:books.obs
 const pair=page?null:evidencePair(arr)
 const pairId=pair?pair.j+'-'+pair.i:''
 const pairNotes=books.pairNotes||(books.pairNotes={})
 let body=''
 if(arr.length){
   const list=arr.map((entry,i)=>preview(entry,page?(i===0?'İlk model':'Son model'):'Gözlem '+(i+1),page?-1:i))
   if(!page)list.reverse()
   body='<div class="records">'+list.join('')+'</div>'
   if(!page&&arr.length>1){
     const p=pair
     body='<p>'+(p?'<b>'+p.phase+' · '+(p.j+1)+'. ve '+(p.i+1)+'. gözlem</b><br>Yalnızca '+p.changed+' değişti. Sabit kalan '+(p.changed==='gözlem noktası'?'hiza ve uzaklık':p.changed==='hiza'?'uzaklık':'hiza')+' · '+p.fixed+'<br>'+p.before+' → '+p.after+'<br>Bu iki gözlemden hangi sonucu çıkarabilirsin?':'Aynı evrede kal. Yalnız hizayı, uzaklığı veya Güneş tutulmasında gözlem noktasını değiştirip yeniden kaydet.')+'</p>'+body
   }
   if(page){
     const relevant=books.obs.map((o,i)=>({o,i})).filter(({o,i})=>i>=arr[0].after&&o.far===!!(page-1))
     const options=relevant.filter(({i})=>arr.length===1||i<arr[1].after).map(({o,i})=>'<option value="'+i+'">'+(i+1)+'. gözlem · '+Eclipse.observe(o.far,o.y,o.index,o.site).result+' · '+positionOf(o.y)+' · '+Eclipse.km(Eclipse.distances[o.index])+(o.far?'':' · '+siteName(o.site))+'</option>').join('')
     body+='<h3>Modelimin kanıtı</h3>'
     if(!options)body+='<p>İlk modelinden sonra '+(page===1?'yeni ayda':'dolunayda')+' yeni bir gözlem kaydet. Bir koşulu değiştirip modelini tekrar sına.</p><div class="row"><button data-collect="1">Yeni gözlem al</button></div>'
     else body+='<label for="linkEvidence">Modelini değiştirirken hangi gözlemi kullandın?</label><select id="linkEvidence"><option value="">Kanıt seç</option>'+options+'</select>'
     if(arr.length>1&&relevant.some(({i})=>i>=arr[1].after))body+='<p>Son modelden sonra da gözlem yaptın. Bu yeni kanıt modelini destekliyor mu? Gerekirse yeniden sına.</p>'
     if(arr.length===1&&options)body+='<p>Şimdi bir koşulu değiştirip modelini yeniden sına. Son denemeni ilk modelinle yan yana göreceksin.</p>'
   }
   if(page&&books.obs.length)body+='<details><summary>Gözlemlerimi de göster</summary><div class="records">'+books.obs.map((v,i)=>preview(v,'Gözlem '+(i+1))).join('')+'</div></details>'
   if(!page&&!pair)body+='<p>Aynı evrede tek bir koşulu değiştirip ikinci bir gözlem kaydet. Ardından sonuçları karşılaştır.</p>'
   else body+='<h3><label for="note">'+(page?'Hangi gözlem modelini nasıl değiştirdi?':'Aynı evredeki iki gözlemden ne sonuç çıkardın?')+'</label></h3><textarea id="note" maxlength="400" rows="2" placeholder="Kanıtını sınıfa anlat veya buraya yaz."></textarea>'
 }else body='<p>'+(page?'Hedef görüntüyü incele, cisimleri yerleştir ve modelini sına. İlk ve son denemeni burada karşılaştırabilirsin.':'Henüz bir gözlemin yok. Gözlem alanında Ay’ın yerini değiştirip iki farklı görüntü kaydet.')+'</p>'
 const extra=arr.length?'<p>Parantezdeki uzaklık Ay’ın merkezinin Güneş–Dünya doğrusundan sapmasıdır. Küçük çizimler deney görünümündedir. Boyut ve uzaklıklar temsilidir.</p>':''
 openSheet('Gözlemler','<div class="row">'+nav+'</div>'+body+'<div class="row"><button class="gold" data-back="1">'+(page?'Modele dön':'Gözleme dön')+'</button><button data-clear="1">Kayıtları temizle</button></div>'+extra)
 if($('content').querySelector('details'))$('content').querySelector('details').ontoggle=draw
 if($('linkEvidence')){const sel=$('linkEvidence');sel.value=arr[0].evidence??'';if(sel.selectedIndex<0)sel.value='';sel.onchange=()=>{arr[0].evidence=sel.value;persist()}}
 if(page&&$('note')&&books.history?.[page-1]?.length){
   const archive=document.createElement('details'),title=document.createElement('summary')
   title.textContent='Önceki modellerim ve gerekçelerim';archive.append(title)
   for(const r of books.history[page-1]){
     const p=document.createElement('p'),m=r.model
     p.textContent='Hedef · '+nameOf(page===2)+' · '+orderOf(m.far)+' · '+Eclipse.observe(m.far,m.y,m.index,m.site||0).result+' · '+positionOf(m.y)+' · '+Eclipse.km(Eclipse.distances[m.index])+(r.evidence!=null&&r.evidence!==''?' · '+(+r.evidence+1)+'. gözlem':'')+' · '+(r.note||'Gerekçe yazılmadı.')
     archive.append(p)
   }
   $('note').after(archive)
 }
 if($('note')){
   const notes=page?books.notes:pairNotes,key=page||pairId
   $('note').value=notes[key]||''
   $('note').oninput=e=>{notes[key]=e.target.value;persist()}
 }
 if(!page&&arr.length){
   const previous=Object.entries(pairNotes).filter(([key,v])=>v&&key!==pairId)
   if(books.notes[0])previous.unshift(['',books.notes[0]])
   if(previous.length){
    const history=document.createElement('details'),summary=document.createElement('summary')
    summary.textContent='Önceki gözlem notlarım';history.append(summary)
    for(const [key,body] of previous){
     const caption=key?key.split('-').map(i=>+i+1).join('. ve ')+'. gözlem':'Eski not · Gözlem çifti belirtilmemiş'
     const text=document.createElement('p');text.textContent=caption+' · '+body;history.append(text)
    }
    $('content').append(history)
   }
 }
}
$('content').onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(d.page!=null)openBook(+d.page)
 if(d.show!=null){
  Object.assign(observation,{site:0},books.obs[+d.show]);chosen=true
  $('sheet').close();go(false)
 }
 if(d.collect){
  $('sheet').close();observation.far=bookPage===2;go(false)
 }
 if(d.back){$('sheet').close();if(bookPage)target=bookPage-1;go(!!bookPage)}
 if(d.clear)openSheet('Kayıtları temizle','<p>Bu oturumdaki gözlemler, modeller ve notlar silinsin mi?</p><div class="row"><button data-page="'+bookPage+'">Vazgeç</button><button data-remove="1">Evet, temizle</button></div>')
 if(d.remove){
  books.pairNotes={};books.history=[[],[]];books.obs=[];books.models=[[],[]];books.notes=['','','']
  designs.forEach(d=>d.test=false);persist();update();$('sheet').close();notify('Kayıtlar temizlendi.')
 }
}
$('close').onclick=()=>$('sheet').close()
$('notebook').onclick=()=>openBook(building?1+target:0)
$('about').onclick=()=>openSheet('Tutulma Atölyesi',$('explain').innerHTML)
$('observe').onclick=()=>go(false)
$('model').onclick=()=>go(true)
$('near').onclick=()=>select(false)
$('far').onclick=()=>select(true)
$('align').onclick=()=>position(0)
$('shade').onclick=()=>{showShadow=!showShadow;update()}
$('earth').onclick=()=>place(true)
$('moon').onclick=()=>place(false)
$('switch').setAttribute('aria-label','Dünya ile Ay’ın yerini değiştir')
$('switch').onclick=()=>place(!state().far)
$('save').onclick=save
$('move').oninput=e=>position(+e.target.value,true)
$('move').onkeydown=e=>{
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();position(state().y+(['ArrowUp','ArrowRight'].includes(e.key)?1:-1))
 }
}
for(const d of [-1,1])$(d<0?'lower':'higher').onclick=()=>{
 const y=state().y;position((y*(y+d*1000)<=0&&y!==0)?0:y+d*1000)
}
$('again').onclick=()=>{
 rim=null
 homeCamera()
 if(building)Object.assign(designs[target],{far:null,y:6600,index:0,test:false})
 else Object.assign(observation,{far:false,y:1700,index:0,site:0})
 chosen=false;focusSlot=0;showShadow=true;update()
}
const pad=$('system')
let pointer=null,offset=0
function point(e){
 const r=pad.getBoundingClientRect()
 return [e.clientX-r.left,e.clientY-r.top]
}
pad.onpointerdown=e=>{
 if(goal!==0||zoom!==0||!e.isPrimary||e.button!==0||pointer!==null)return
 const [x,y]=point(e)
 if(state().far===null){
  if(!layout.slots)return
  focusSlot=+(x>(layout.slots[0]+layout.slots[1])/2)
  update();notify((focusSlot+1)+'. konum için Dünya’yı veya Ay’ı seç.');return
 }
 if(!layout.scale||Math.abs(x-layout.mx)>Math.max(49,layout.scale*5200))return
 pointer=e.pointerId;pad.setPointerCapture(pointer)
 offset=Math.abs(y-layout.my)<Math.max(35,2500*layout.scale)?y-layout.my:0
 if(!offset)position((layout.base-y)/layout.scale,true)
}
pad.onpointermove=e=>{if(!goal&&!zoom&&e.pointerId===pointer)position((layout.base-point(e)[1]+offset)/layout.scale,true)}
pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===pointer)pointer=null}
function scaleSheet(){
 const s=state()
 const g=Eclipse.observe(!!s.far,s.y,s.index,s.site)
 const km=Eclipse.km,vertex=n=>'<canvas class="ruler" data-scale="'+n+'" role="img" aria-label="'+({sizes:'Çapların gerçek oranı',all:'Kesintisiz Güneş, Dünya ve Ay uzaklıkları',pair:'Kesintisiz Dünya ve Ay uzaklığı'})[n]+'"></canvas>'
 const angle=a=>(2*a*180/Math.PI).toLocaleString('tr-TR',{minimumFractionDigits:3,maximumFractionDigits:3})+'°'
 const rows=[['Güneş',g.sun],['Dünya',g.earth],['Ay',g.moon]].map(([n,b])=>'<div><b>'+n+'</b><br>'+km(2*b.r)+'</div>').join('')
 openSheet('Gerçek oranlar','<h3>Çapları karşılaştır</h3><p>Üç cismin çapları aynı ölçekte. Bu ilk çizimde yalnızca çapları karşılaştırıyoruz. Güneş’in çapı Dünya’nın yaklaşık 109, Dünya’nın çapı Ay’ın yaklaşık 3,7 katı.</p><div class="sizes">'+rows+'</div>'+vertex('sizes')+
 '<h3>Güneş’ten Dünya’ya</h3><p>Burada çaplar ve uzaklıklar aynı ölçekte. Güneş–Dünya arası 1 astronomik birim. Dünya ve Ay bu ölçekte birer pikselden küçük kalabilir. İnce çizgiler merkezlerini işaret eder.</p>'+vertex('all')+
 '<h3>Dünya ile Ay’a yaklaş</h3><p>Boşlukları kesmeden aynı bölgeyi büyüttük. İki merkez arası '+km(g.d)+'. Araya yan yana yaklaşık '+((g.d-g.earth.r-g.moon.r)/(2*g.earth.r)).toLocaleString('tr-TR',{maximumFractionDigits:1})+' Dünya sığar.</p>'+vertex('pair')+
 '<h3>Görünen çaplar</h3><p>Gündüz tarafındaki noktadan Güneş’in açısal çapı '+angle(g.solarAngle)+'. '+(g.far?'Gece tarafındaki noktadan':'Aynı noktadan')+' Ay’ın açısal çapı '+angle(g.beta)+'. Ay uzaklaştıkça gökyüzünde kapladığı açı küçülür.</p>'+
 '<h3>Deney ve gerçek ölçek</h3><p>Deney görünümünde Güneş küçültülür, uzaklıklar kısaltılır. Dünya ile Ay arasındaki çap oranı korunur. Gerçek ölçek düğmesiyle uzaklaşıp gerçek oranları görebilirsin. Güneş’i göster ile üçünü de aynı kadraja alırsın. Gökyüzü ve tutulma hesabı bu geçişten etkilenmez.</p>'+
 '<p>NASA · <a target="_blank" rel="noopener" href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html">Güneş ve Dünya</a> · <a target="_blank" rel="noopener" href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html">Ay</a> · <a target="_blank" rel="noopener" href="https://ssd.jpl.nasa.gov/astro_par.html">Astronomik birim</a></p>')
}
$('ruler').onclick=scaleSheet
$('observer').onchange=e=>{observation.site=Number(e.target.value);chosen=true;update()}
$('distance').onchange=e=>{
 const s=state()
 s.index=Number(e.target.value)
 if(building)s.test=false
 chosen=true;update()
}

window.addEventListener('resize',draw)
if('ResizeObserver' in window)new ResizeObserver(draw).observe(pad)
document.fonts.ready.then(draw)
Sky.load(draw)
persist();update()

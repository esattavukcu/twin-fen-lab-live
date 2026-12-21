'use strict'
const $=id=>document.getElementById(id),make=(tag,txt='',css='')=>{const e=document.createElement(tag);e.textContent=txt;e.className=css;return e}
const svg=(tag,attrs)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in attrs)e.setAttribute(k,attrs[k]);return e}
const pos=i=>[i%2?780:220,100+Math.floor(i/2)*200],names=['A sol','A sağ','B sol','B sağ','Pil eksi','Anahtar çıkışı']
const fmt=n=>String(n).replace('.',','),pressed=(el,b)=>el.setAttribute('aria-pressed',String(b)),clone=v=>JSON.parse(JSON.stringify(v))
const dataKey='twin-lab-3-kollar',analysisKey='liman-not-1'
let s=Liman.fresh(),undo=[],start=null,pointer=null,rows=[],comments=[],selection=[],persistent=true
let label=d=>d.n+' pil · '+Liman.read(d).mode+(!d.on?' · açık anahtar':'')+d.inPlace.map((x,i)=>x?'':' · '+('AB'[i])+' yok').join('')
function summary(d){const r=Liman.read(d);return label(d)+'   A '+fmt(r.power[0])+'   B '+fmt(r.power[1])}
try{
 const prev=JSON.parse(localStorage.getItem(dataKey)||'[]')
 if(Array.isArray(prev))for(const p of prev){
  if(Liman.validState(p.circuit))rows.push(p)
  else if(p.v&&[0,1].includes(+p.v.p)){
   const d=Liman.fresh(+p.v.p)
   d.on=!!p.v.on;d.inPlace=[!p.v.a,!p.v.b]
   rows.push({circuit:d,plan:p.note,legacy:true})
  }
 }
 const old=JSON.parse(localStorage.getItem(analysisKey)||'[]')
 if(Array.isArray(old))comments=old
}catch{persistent=false}
function store(){try{localStorage.setItem(dataKey,JSON.stringify(rows));localStorage.setItem(analysisKey,JSON.stringify(comments))}catch{persistent=false}}
function say(txt){$('tip').textContent=txt}
function mutate(f,msg){undo.push(clone(s));if(undo.length>100)undo.shift();f();start=null;draw();if(msg&&s.inPlace.every(Boolean))say(msg)}
function cable(i,j){
 const [x,y]=pos(i),[u,v]=pos(j)
 const left=x===220,sign=left?-1:1
 if(x===u){const gutter=x+sign*(Math.abs(y-v)===400?172:y+v<600?90:76);return 'M'+x+' '+y+' H'+gutter+' V'+v+' H'+u}
 const yy=Math.min(y,v)
 const y0=yy+(Math.abs(y-v)===400?3:1)*100+((y<v?x:u)===220?-1:1)*(Math.abs(y-v)===400?29:13)
 const offset=Math.abs(y-v)===400?153:114
 return 'M'+x+' '+y+' H'+(x+sign*offset)+' V'+y0+' H'+(u-sign*offset)+' V'+v+' H'+u
}
function select(i){
 if(start===null){start=i;say(names[i]+' seçildi. İkinci uca dokun. Aynı uç seçimi iptal eder.');mark();return}
 const prev=start;start=null;mark()
 if(prev===i){say('Bir uçtan diğerine tel çek.');return}
 const k=s.w.findIndex(a=>a.includes(prev)&&a.includes(i))
 if(k>=0){cut(k);return}
 const next=Liman.add(s.w,prev,i)
 if(typeof next==='string'){say(next);return}
 mutate(()=>s.w=next,'Tel takıldı. Çıkarmak için tele dokun.')
}
function cut(k){mutate(()=>s.w.splice(k,1),'Tel çıkarıldı. Yeni bir yol dene.')}
const pins=names.map((name,i)=>{
 const el=make('button','','pin'),[x,y]=pos(i)
 el.style.left=x/10+'%';el.style.top=y/6+'%';el.title=name
 el.setAttribute('aria-label',name)
 let skip=false
 el.onclick=e=>{if(!e.detail||!skip)select(i);skip=false}
 el.onpointerdown=e=>{
   if(pointer||e.button!==0)return
   skip=false;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId)
 }
 el.onpointermove=e=>{
   if(pointer?.id!==e.pointerId||Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<8)return
   pointer.drag=true
   const r=$('board').getBoundingClientRect()
   $('ghost').setAttribute('d','M'+x+' '+y+' L'+((e.clientX-r.left)*1000/r.width)+' '+((e.clientY-r.top)*600/r.height))
 }
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
   if(pointer?.id!==e.pointerId)return
   $('ghost').removeAttribute('d')
   if(pointer.drag&&e.type==='pointerup'){
    skip=true
    const j=pins.findIndex(p=>{const r=p.getBoundingClientRect();return Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<Math.max(29,r.width*.7)})
    if(j>=0){start=i;select(j)}else{start=null;mark();say('Teli bir bağlantı halkasına bırak.')}
   }
   pointer=null
 }
 $('board').append(el);return el
})
function mark(){pins.forEach((p,i)=>pressed(p,i===start))}
let trace=false
$('trace').onclick=()=>{trace=!trace;draw();if(trace&&s.inPlace.every(Boolean))say(Liman.routes(s).length?'Turkuaz kabloları izle. Bir ampulü sökersen hangi yol kalır?':'Kesintisiz yol yok. Anahtarı, duyları ve telleri kontrol et.')}
$('rescue').onclick=()=>{
 if(!s.inPlace.every(Boolean)){mutate(()=>s.inPlace=[true,true],'İki ampul takılı. Çizimler’den diğer bağlantıyı kur ve parlaklığı karşılaştır.');return}
 if(!Liman.read(s).valid){say('Fırtına öncesi iki feneri de yak.');return}
 const id=Math.random()<.5?0:1
 mutate(()=>{s.inPlace[id]=false},'AB'[id]+' fenerinin bağlantısı koptu. Diğer feneri gözle.')
}
function draw(){
 const r=Liman.read(s),paths=Liman.routes(s),active=new Set(paths.flat())
 pressed($('trace'),trace)
 pressed($('rescue'),!s.inPlace.every(Boolean))
 $('rescue').textContent=s.inPlace.every(Boolean)?'Fırtına':'Onar'
 $('view').classList.toggle('storm',!s.inPlace.every(Boolean))
 $('summary').textContent=r.mode+' · '+(s.on?r.count+' tamamlanmış yol'+(!s.inPlace.every(Boolean)?' · Boş duy var':''):'Anahtar açık')
 $('wires').replaceChildren()
 s.w.forEach(([i,j],k)=>{
   const d=cable(i,j),h=svg('path',{d,class:'hit'})
   h.onclick=()=>cut(k)
   $('wires').append(svg('path',{d,fill:'none',stroke:'#0d1c2f','stroke-width':22}),h,svg('path',{d,class:trace?active.has(k)?'live running':'live idle':'live'}))
 })
 mark()
 for(const [i,c] of ['a','b'].entries()){
   const lamp=$(c),beacon=$('f'+c),p=r.power[i],txt=c.toUpperCase()+' ampulünü '+(s.inPlace[i]?'sök':'tak')
   lamp.classList.toggle('off',!s.inPlace[i]);lamp.setAttribute('aria-label','Devre şeması · '+txt);beacon.setAttribute('aria-label','Liman feneri · '+txt)
   for(const b of [lamp,beacon]){
    const markPair=on=>[lamp,beacon].forEach(el=>el.classList.toggle('pairFocus',on))
    b.onfocus=b.onpointerenter=()=>markPair(true)
    b.onblur=b.onpointerleave=()=>markPair(false)
   }
   lamp.querySelector('img').src=s.inPlace[i]?'../lamba/takili.webp':'../lamba/duy.webp'
   lamp.style.setProperty('--shine',p===4?1:p===1?.76:p?.4:0)
   lamp.classList.toggle('lit',trace&&p>0)
   beacon.style.setProperty('--lit',p ? (p<1 ? .57 : p===1 ? .86 : 1) : 0)
   beacon.style.setProperty('--scale',p===4?1.5:p===1 ? .97 : .48)
   beacon.querySelector('em').textContent=c.toUpperCase()+(s.inPlace[i]?' · sök':' · tak')
   const meter=document.querySelectorAll('.read')[i]
   meter.querySelector('strong').textContent=fmt(p)
   meter.querySelector('i').style.width=p*25+'%'
 }
 const src=$('source');src.classList.toggle('two',s.n===2);src.querySelectorAll('img')[1].hidden=s.n===1
 src.title=s.n+' pil · '+(s.n===1?'Bir pil ekle':'Bir pil çıkar');src.setAttribute('aria-label',src.title)
 pressed($('key'),s.on);$('key').querySelector('span').textContent=s.on?'Kapalı':'Açık'
 $('key').setAttribute('aria-label',s.on?'Anahtarı aç':'Anahtarı kapat')
 $('clear').disabled=!s.w.length;$('undo').disabled=!undo.length
 $('num').textContent=rows.length
 $('last').textContent=rows.length?'Son ölçüm · '+summary(rows[0].circuit):'Bir ölçüm al. Sonra yalnız bağlantıyı değiştir.'
 const missing=s.inPlace.findIndex(v=>!v)
 if(missing>=0){
  const other=1-missing
  say('AB'[missing]+' boş. '+(!s.inPlace[other]?'İki ampulü de tak.':'AB'[other]+(r.power[other]?' hâlâ yanıyor.':' söndü.'))+' Yolu izle, sonra Onar’a dokun.')
 }else if(!s.on)say('Anahtarı kapat. İki fener de yanıyor mu?')
 else if(!r.valid)say('İki halkaya dokunarak tel bağla. Yardım için Çizimler’i aç.')
 else say(r.mode==='Seri'?'A fenerine dokunup ampulü sök. B yanmaya devam eder mi?':'İki ayrı yol var. Fırtına çıkarsa hangi fener yanmaya devam eder?')
}
for(const [i,k] of ['a','b'].entries())$(k).onclick=$('f'+k).onclick=()=>mutate(()=>s.inPlace[i]=!s.inPlace[i],k.toUpperCase()+(s.inPlace[i]?' söküldü. Diğer feneri gözle.':' takıldı. Çizimler’den diğer bağlantıyı dene.'))
$('source').onclick=()=>mutate(()=>s.n=3-s.n,s.n===1?'İki özdeş pil aynı yönde bağlı.':'Bir pil kaldı.')
$('key').onclick=()=>mutate(()=>s.on=!s.on)
$('clear').onclick=$('blank').onclick=()=>{mutate(()=>s.w=[],'İki halka seçerek bir tel tak. İpucu için Çizimler’e bak.');$('modal').close()}
$('reset').onclick=()=>mutate(()=>{s=Liman.fresh();trace=false},'')
$('undo').onclick=()=>{if(undo.length){start=null;s=undo.pop();draw()}}
$('save').onclick=()=>{
 rows.unshift({circuit:clone(s),plan:$('plan').value.trim()})
 selection=rows.slice(0,2).map((_,i)=>i);store();draw();say(persistent?'Ölçüm kaydedildi. Defterim’de iki ölçümü seçip karşılaştır.':'Ölçüm yalnızca bu oturumda saklanıyor.')
}
function example(p){
 const frame=make('figure'),d=Liman.fresh(p),a=svg('svg',{viewBox:'0 0 1000 600'})
 for(const [i,j] of d.w)a.append(svg('path',{d:cable(i,j),class:'live'}))
 for(let i=0;i<6;i++){const [x,y]=pos(i);a.append(svg('circle',{cx:x,cy:y,r:26,fill:'#8df4de'}))}
 for(const y of [100,300]){
  a.append(svg('path',{d:'M220 '+y+'H430 M570 '+y+'H780',stroke:'white','stroke-width':10}),svg('circle',{cx:500,cy:y,r:70,stroke:'white',fill:'none','stroke-width':10}),svg('path',{d:'M450 '+(y-50)+'l100 100m0 -100l-100 100',stroke:'white','stroke-width':10}))
 }
 a.append(svg('path',{d:'M220 500H400M400 463v74M444 435v130M444 500H600M600 500H780',stroke:'white','stroke-width':10}))
 for(const x of [600,721])a.append(svg('circle',{cx:x,cy:500,r:17,fill:'white'}))
 const use=make('button',p?'Paralel kur':'Seri kur')
 use.onclick=()=>{mutate(()=>{s.w=Liman.fresh(p).w},'Pil aynı. Parlaklığı karşılaştır. Sonra Fırtına’yı dene.');$('modal').close()}
 frame.append(a,use);$('examples').append(frame)
}
example(0);example(1)
function refresh(){
 const table=$('table');table.replaceChildren()
 const top=make('div','','record')
 for(const text of ['Seç','Düzenek','A','B','Kur'])top.append(make('b',text))
 table.append(top)
 rows.forEach(({circuit,plan,legacy},i)=>{
  const el=make('div','','record'),b=make('button',String(rows.length-i)),load=make('button','↗')
  pressed(b,selection.includes(i));b.setAttribute('aria-label','Ölçüm '+(rows.length-i)+' seç')
  b.onclick=()=>{selection=selection.includes(i)?selection.filter(x=>x!==i):[...selection.slice(-1),i];refresh();$('table').children[i+1].firstChild.focus({preventScroll:true})}
  load.setAttribute('aria-label','Düzeneği geri getir '+(rows.length-i))
  load.onclick=()=>{mutate(()=>s=clone(circuit));$('plan').value=plan||'';$('modal').close()}
  const [a,z]=Liman.read(circuit).power
  el.append(b,make('span',label(circuit)+(legacy?' · eski kayıt':'')),make('b',fmt(a)),make('b',fmt(z)),load)
  table.append(el)
 })
 $('write').disabled=selection.length!==2
 $('review').textContent=selection.length===2?selection.map(i=>'#'+(rows.length-i)).join(' ve ')+' · '+Liman.analyse(...selection.map(i=>rows[i].circuit)):'İki farklı ölçüm seç.'
 for(const i of selection)if(rows[i].plan)$('review').append(make('p',rows[i].plan))
 $('answers').replaceChildren()
 comments.forEach(c=>{const a=make('article');a.append(make('b',c.ids),make('p',c.comment));$('answers').append(a)})
 $('memory').textContent=persistent?'Kayıtlar bu tarayıcıda saklanır.':'Kayıtlar bu oturumda tutulur.'
}
$('write').onclick=()=>{
 const comment=$('analysis').value.trim()
 if(!comment){$('analysis').focus();return}
 comments.unshift({ids:selection.map(i=>'Ölçüm '+(rows.length-i)).join(' · '),comment})
 $('analysis').value='';store();refresh();$('answers').scrollIntoView({block:'nearest'})
}
for(const [id,part,title] of [['help','guide','Fenerlerin görevi'],['notes','book','Deney defterim'],['plans','blueprints','Bağlantı çizimleri']]){
 $(id).onclick=()=>{
  for(const k of ['guide','book','blueprints'])$(k).hidden=k!==part
  $('heading').textContent=title
  if(part==='book'){if(!selection.length)selection=rows.slice(0,2).map((_,i)=>i);refresh()}
  $('modal').showModal();$('modal').scrollTop=0
 }
}
$('exit').onclick=$('return').onclick=()=>$('modal').close()
draw()

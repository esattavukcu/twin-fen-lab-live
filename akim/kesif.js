'use strict'
;(()=>{
 const tabs=['serbest','pil','sir','kur']
 const bench=$('desk'),holder=$('holder')
 const ui={page:'pil',flow:false,points:[],tip:'',intro:true}
 const names=bulbNames,tints=['#ff805f','#69ccff','#74e1af']
 const previous={help:$('info').onclick,reset:$('reset').onclick,book:$('open').onclick}
 const ready=(kind=2,n=1,closed=false)=>({...Masa.start(true),kind,cells:Array(n).fill(1),closed})
 let lab=ready(),read=Masa.calc(lab),finger=null,prediction=null
 const benches={pil:lab,sir:ready(1,2,true)}
 const trials=new Map()
 function setSample(k){
   if(ui.page!=='sir')return
   ui.tip='';lab.kind=k;audio('lamp');render()
 }
 function comparison(){
   const k=lab.kind,done=trials.has(k),full=trials.size===3
   const sticker=$('bulb').querySelector('span')
   sticker.style.border='2px solid '+tints[k]
   sticker.textContent=names[k]+' · sabit direnç'
   $('bulb').style.setProperty('--tag',tints[k])
   $('meters').replaceChildren()
   names.forEach((name,i)=>{
    const value=trials.get(i)
    const box=button('',()=>setSample(i),'sampleRow')
    box.style.setProperty('--tag',tints[i]);pressed(box,i===k)
    box.append(elem('span',name),elem('b',value?val(value.i,'A'):'—'))
    const line=elem('i');line.style.width=(value?value.i/.75*100:0)+'%';box.append(line)
    $('meters').append(box)
    pressed($('samples').children[i],k===i)
   })
   put('comparison',full?'Ölçümler hazır. Akımları karşılaştır.':'Aynı gerilimde dene. '+trials.size+' / 3 ölçüm')
   const another=names.find((_,i)=>!trials.has(i))
   put('instruction',ui.tip||(!lab.closed?'Anahtarı kapat. İbreleri oku.':full?'Üçünü de denedin. Sonuçları karşılaştır.':done?another+' yazan ampulü duya sürükle veya ona dokun.':names[k]+' takılı. Akımı oku ve ölçümü al.'))
   $('log').disabled=lab.closed&&done&&!full
   $('log').querySelector('span').textContent=!lab.closed?'Anahtarı kapat':full?'Karşılaştır':done?'Kaydedildi':'Ölçümü al'
   $('log').firstElementChild.innerHTML='<use href="'+(!lab.closed?'#plug':full?'#graph':'#camera')+'"/>'
 }
 function showResults(){
   dialog('Aynı gerilim, farklı ampuller')
   text('İki pilin sağladığı gerilim her üç denemede de 3 V. Ampulleri değiştirdiğinde akım nasıl değişti?')
   const t=elem('table')
   t.innerHTML='<thead><tr><th>Ampul</th><th>U</th><th>I</th><th>U / I</th></tr></thead><tbody>'+names.map((name,k)=>{
    const m=trials.get(k)
    return '<tr><td>'+name+'</td><td>'+val(m.u,'V')+'</td><td>'+val(m.i,'A')+'</td><td>'+val(m.u/m.i,'Ω')+'</td></tr>'
   }).join('')+'</tbody>'
   $('content').append(t)
   text('3 V altında 4 Ω’luk ampulden geçen akım, 12 Ω’luk ampulden geçenin üç katı. Gerilim aynıyken direnç arttıkça akım azalıyor.','notice')
   choices().append(button('Tekrar dene',()=>{closePanel();reset()}),button('Devremi kur',()=>{closePanel();go('serbest')},'gold'))
 }
 names.forEach((name,k)=>{
   const b=button('',()=>setSample(k),'sample')
   b.style.setProperty('--tag',tints[k]);b.append(img('../set/ampul.webp'),elem('span',name))
   pickup(b,$('bulb'),()=>setSample(k));$('samples').append(b)
 })
 function logSample(){
   if(trials.size===3)return showResults()
   if(!read.valid||trials.has(lab.kind))return
   const entry={d:dup(lab),note,lab:'sir'}
   trials.set(lab.kind,{u:read.V,i:read.A,row:entry})
   rows.push(entry);ui.tip=store(key,rows)?'':'Yalnızca bu oturumda saklandı.'
   audio(trials.size===3?'match':'done');render()
 }
 const axis=(x,y,X,Y,c='#d6dfdf',t=1)=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" stroke="'+c+'" stroke-width="'+t+'"/>'
 const caption=(x,y,t,a='middle',sz=16)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" stroke="none" fill="#203c51" font-size="'+sz+'">'+t+'</text>'
 function plot(){
   const x=i=>47+i*348,y=u=>211-u*21
   let s='<svg viewBox="0 0 332 267" role="img" aria-label="Akım yatay, gerilim düşey eksende. '+ui.points.length+' ölçüm kaydedildi.">'+caption(12,21,'Gerilim (V)','start',18)
   for(let a=0;a<6;a++){
    let p=y(a*1.5)
    s+=axis(47,p,318,p)+caption(38,p+5,fmt(a*1.5),'end')
   }
   for(let a=0;a<=6;a++){
    const p=x(a*.125)
    s+=axis(p,211,p,35)
    if(a%2===0)s+=caption(p,231,fmt(a*.125))
   }
   s+=axis(47,211,47,32,'#1d4055',2)+axis(47,211,320,211,'#1d4055',2)+caption(321,258,'Akım (A)','end',18)
   const fit=Masa.fit(ui.points)
   if(fit)s+=axis(47,211,x(7.5/fit),y(7.5),'#00877b',3)
   if(read.valid){
    const a=x(read.A),b=y(read.V)
    s+='<path d="M47 '+b+'H'+a+'V211" stroke="#ce5612" stroke-dasharray="4 5" stroke-width="1.8"/>'
    s+='<rect x="'+(a-8)+'" y="'+(b-8)+'" width="16" height="16" transform="rotate(45 '+a+' '+b+')" fill="#ed7425" stroke="#fff" stroke-width="1.5"/>'
   }
   for(const p of ui.points)s+='<circle cx="'+x(p.i)+'" cy="'+y(p.u)+'" r="6" fill="#057e77" stroke="white" stroke-width="1.5"/>'
   return s+'</svg>'
 }
 function tableRow(n,u,i,cls){
   return '<div class="'+cls+'"><b>'+n+'</b><span>'+val(u,'V')+'</span><span>'+val(i,'A')+'</span></div>'
 }
 function live(){
   const n=lab.cells.length,points=ui.points
   const seen=points.some(p=>p.n===n)
   const last=points.filter(p=>p.n!==n).at(-1)
   $('chart').innerHTML=plot()
   $('results').innerHTML=tableRow(n+' pil',read.V,read.A,'now')+(last?tableRow(last.n+' pil',last.u,last.i,'recorded'):'')
   put('finding',!lab.closed?(ui.intro?'Aynı ampule bir pil daha bağlarsan akım nasıl değişir?':'Pil bağlı. Anahtar açıkken ampulün uçlarında 0 V ölçülür.'):
     !points.length?'Ölçüm alınca turuncu işaretin yerinde yeşil bir nokta kalır.':
     points.length<3?points.length+' ölçüm kaydettin. Üç farklı pil sayısını karşılaştır.':
     'Her ölçümde gerilimi akıma böl. Ne fark ettin?')
   if(prediction&&lab.closed){
    put('finding',prediction.n===n?'Tahminin '+val(prediction.i,'A')+' · Ölçtüğün '+val(read.A,'A'):(prediction.n+' pil için tahminin '+val(prediction.i,'A')))
   }
   $('log').disabled=lab.closed&&seen
   $('log').querySelector('span').textContent=!lab.closed?'Anahtarı kapat':seen?'Kaydedildi':'Ölçümü al'
   $('log').firstElementChild.innerHTML='<use href="'+(lab.closed?'#camera':'#plug')+'"/>'
   const hint=!lab.closed?(ui.intro?'Ampulü yakmak için anahtarın koluna dokun.':'Anahtar açık. Ampul sönünce ibrelere ne oldu?'):
     !seen?(!points.length?'İki ibreyi oku. İlk ölçümünü kaydet.':'İbreler değişti. Yeni ölçümünü kaydet.'):
     points.length>=3?'Grafiğe dokun. Noktaların nasıl sıralandığına bak.':
     n===5?'Bir pil çıkar. Akım nasıl değişecek?':'Bir pil daha ekle. Akım nasıl değişecek?'
   const predicted=prediction&&lab.closed
   put('instruction',ui.tip||(predicted?(prediction.n===n?'İbreyi tahmininle karşılaştır.':(prediction.n>n?'Pil ekle. ':'Pil çıkar. ')+prediction.n+' pile ulaşınca akımı oku.'):hint))
 }
 function magnify(){
   dialog('Aynı ampulde akım ve gerilim')
   const box=elem('div',null,'bigchart')
   box.innerHTML=plot();$('content').append(box)
   text('Turuncu işaret anlık ölçümü, yeşil noktalar kaydettiğin değerleri gösterir.')
   if(ui.points.length){
    const t=elem('table')
    t.innerHTML='<thead><tr><th>Pil</th><th>Akım</th><th>Gerilim</th><th>U / I</th></tr></thead><tbody>'+ui.points.slice().sort((a,b)=>a.n-b.n).map(p=>'<tr><td>'+p.n+'</td><td>'+val(p.i,'A')+'</td><td>'+val(p.u,'V')+'</td><td>'+val(p.u/p.i,'Ω')+'</td></tr>').join('')+'</tbody>'
    $('content').append(t)
   }
   if(Masa.fit(ui.points)){
    const next=[1,2,3,4,5].find(n=>!ui.points.some(p=>p.n===n))||(lab.cells.length===5?4:lab.cells.length+1)
    const n=prediction?.n||next
    const form=elem('form',null,'prediction')
    const request=elem('label',n+' pille akım kaç amper olur?')
    request.htmlFor='guessAmps'
    const answer=elem('input');answer.id='guessAmps';answer.inputMode='decimal';answer.autocomplete='off'
    answer.placeholder='Tahminim (A)';answer.required=true;answer.maxLength=10
    if(prediction)answer.value=fmt(prediction.i)
    const submit=elem('button','Masada sına','gold')
    form.append(request,answer,submit)
    form.onsubmit=e=>{
     e.preventDefault()
     const v=answer.value.trim().replace(',','.')
     if(!/^(?:[0-9]+(?:[.][0-9]+)?|[.][0-9]+)$/.test(v)){
      answer.setCustomValidity('Akımı sayı olarak yaz. Örneğin 0,25');answer.reportValidity();return
     }
     prediction={n,i:Number(v)}
     closePanel();ui.tip='';render()
    }
    answer.oninput=()=>answer.setCustomValidity('')
    $('content').append(form)
    if(prediction)choices().append(button('Tahmini kaldır',()=>{prediction=null;render();magnify()}))
    choices().append(button('Kuralı göster',ev=>{ev.currentTarget.hidden=true;const el=elem('p','Aynı sabit dirençte gerilim ve akım doğru orantılıdır. Gerilim iki katına çıkınca akım da iki katına çıkar. Burada U / I = '+fmt(Masa.fit(ui.points))+' Ω. Ohm Yasası  U = R × I.','notice');ev.currentTarget.parentNode.after(el);el.scrollIntoView({block:'nearest'})}))
   }else text('Aynı ampulle üç farklı pil sayısında ölçüm al. Noktalar nasıl sıralanacak?')
   choices().append(button('Defterim',book),button('Masaya dön',closePanel,'gold'))
 }
 function dial(el,amp,value,max){
   const unit=amp?'A':'V'
   if(el.dataset.max!==String(max)){
    const at=(k,r)=>[291+Math.sin(k*Math.PI/180)*r,273-Math.cos(k*Math.PI/180)*r]
    const seg=(k,r)=>at(k,r).join(' ')
    let s='<path d="M'+seg(-57,198)+' A198 198 0 0 1 '+seg(57,198)+'" fill="none" stroke="#263543" stroke-width="4"/>'
    for(let j=0;j<=20;j++){
     const a=-57+114*j/20,major=j%5===0
     s+='<path d="M'+seg(a,198)+' L'+seg(a,major?169:184)+'" stroke="#19262d" stroke-width="'+(major?5:3)+'"/>'
     if(major){
      const [x,y]=at(a,138)
      s+=caption(x,y+10,fmt(max*j/20),'middle',amp?29:35)
     }
    }
    s+=caption(291,236,unit,'middle',54)+'<g class="hand"><path d="M287 274L289 79H293L296 274Z" fill="#bc301b"/><circle cx="291" cy="273" r="13" fill="#152630"/></g>'
    el.querySelector('svg')?.remove()
    el.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 582 480" aria-hidden="true">'+s+'</svg>')
    el.dataset.max=max
   }
   el.querySelector('.hand').style.transform='rotate('+(-57+114*value/max)+'deg)'
   el.querySelector('strong').textContent=val(value,unit)
   label(el,(amp?'Ampermetre':'Voltmetre')+' · '+val(value,unit)+' · büyüt')
 }
 function zoomMeter(amp){
   dialog(amp?'Ampermetre':'Voltmetre')
   const copy=$(amp?'ammeter':'voltmeter').cloneNode(true)
   copy.removeAttribute('id');copy.className='gauge zoom';copy.onclick=closePanel;$('content').append(copy)
   text(amp?'Ampermetre, ampulle aynı yol üzerinde seri bağlı. Ampulden geçen akımı amper (A) cinsinden ölçer.':'Voltmetre, ampulün iki ucuna paralel bağlı. Bu uçlar arasındaki gerilimi volt (V) cinsinden ölçer.')
   if(!lab.closed)text('Anahtar açıkken akım yok. Pil grubunda '+val(read.E,'V')+' olmasına rağmen ampulün iki ucu aynı potansiyelde.')
   done()
 }
 function pack(){
   const n=lab.cells.length,ht=100*n+(n%2===0?29:0)
   if($('rack').dataset.count===String(n))return
   holder.style.setProperty('--packRatio',590/ht)
   const link=path=>'<path d="'+path+'" stroke="#4c2c14" stroke-width="18"/><path d="'+path+'" stroke="#b97838" stroke-width="14"/><path d="'+path+'" stroke="#ffdc8d" stroke-width="5"/>'
   let metal=link('M12 '+ht/2+'V50H82')
   for(let i=1;i<n;i++)metal+=link('M'+(i%2?508:82)+' '+(i*100-50)+'v100')
   metal+=link(n%2?'M508 '+(n*100-50)+'H578V'+ht/2:'M82 '+(n*100-50)+'V'+(ht-15)+'H578V'+ht/2)
   $('rack').innerHTML='<svg viewBox="0 0 590 '+ht+'" preserveAspectRatio="none">'+metal+'</svg>'
   for(let i=0;i<n;i++){
    const b=elem('div',null,'cellModule'+(i%2?' oppositeHolder':''))
    b.style.top=(i*100+50)/ht*100+'%';b.style.height=92/ht*100+'%'
    b.append(img('../lamba/pil.webp'));$('rack').append(b)
   }
   $('rack').dataset.count=n
   put('supplyValue',n+' pil · '+val(read.E,'V'))
   $('plus').disabled=n===5;$('minus').disabled=n===1
   $('spares').replaceChildren()
   for(let j=1;j<=4;j++){
    const item=button('',()=>add(1),'reserve')
    item.disabled=j<n
    label(item,item.disabled?'Yuva boş':'Yedek pili tak')
    if(!item.disabled){item.append(img('../lamba/pil.webp'));pickup(item,holder,()=>add(1))}
    $('spares').append(item)
   }
 }
 function cables(){
   if(ui.page==='kur'||ui.page==='serbest')return
   const box=bench.getBoundingClientRect(),w=box.width,h=box.height
   const point=(id,x,y)=>{const b=$(id).getBoundingClientRect();return [b.left-box.left+x*b.width,b.top-box.top+y*b.height]}
   const p=point('holder',.98,.5),n=point('holder',.02,.5),a=point('ammeter',.163,.837),b=point('ammeter',.84,.837),
   l=point('bulb',.135,.766),r=point('bulb',.865,.766),s=point('lever',.127,.65),t=point('lever',.87,.65),
   vp=point('voltmeter',.163,.837),vn=point('voltmeter',.84,.837)
   const path=(d,red,measure=false)=>{
    const width=Math.max(3,Math.min(14,w*.01))*(measure?.73:1)
    const stroke=(c,k,opt='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+k+'" '+opt+'/>'
    return stroke(red?'#7c0f0d':'#0c1019',width+2)+stroke(red?'#d7341c':'#272c34',width)+stroke(red?'#ffb299':'#8894a0',width*.25,'opacity=".63" transform="translate(0,-1)"')+
     (ui.flow&&read.flowing&&!measure?stroke('#ffec79',width*.63,'class="current"'):'')
   }
   const curve=(a,b,dy)=>'M'+a+' C'+[a[0]+(b[0]-a[0])*.34,a[1]+dy]+' '+[a[0]+(b[0]-a[0])*.66,b[1]+dy]+' '+b
   const edge=w*.943,low=h*.965,X=w*.035,Y=h*.59
   let base=path(curve(p,a,h*.018),true)+path(curve(b,l,h*.018),true)
   base+=path('M'+r+' C'+[edge,r[1]-h*.02]+' '+[edge,Y]+' '+[edge,low-h*.065]+' Q'+[edge,low]+' '+[edge-w*.04,low]+' H'+(t[0]+w*.041)+' Q'+[t[0]+w*.01,low]+' '+[t[0]+w*.01,low-h*.075]+' L'+t,false)
   base+=path('M'+s+' C'+[s[0]-w*.06,s[1]+h*.12]+' '+[X,low]+' '+[X,h*.78]+' V'+(n[1]+h*.065)+' Q'+[X,n[1]]+' '+n,false)
   let top=''
   for(const [q,lead,red] of [[l,vp,true],[r,vn,false]]){
    const dir=red?-1:1,side=lead[0]+dir*w*.062
    base+=path('M'+q+' C'+[side+dir*w*.026,q[1]+h*.067]+' '+[side+dir*w*.01,lead[1]+h*.025]+' '+lead,red,true)
    top+=path('M'+[lead[0]+dir*$('voltmeter').offsetWidth*.17,lead[1]]+' L'+lead,red,true)
   }
   for(const [q,red,dir] of [[a,true,-1],[b,true,1]]){
    const other=dir<0?p:l
    const dx=Math.min(Math.abs(other[0]-q[0]),$('ammeter').offsetWidth*.19)
    const frac=dx/Math.max(1,Math.abs(other[0]-q[0]))
    top+=path('M'+q+' L'+[q[0]+dir*dx,q[1]+(other[1]-q[1])*frac*frac*(3-2*frac)+h*.056*frac*(1-frac)],red)
   }
   for(const [q,red] of [[a,true],[b,false],[l,true],[r,false],[vp,true],[vn,false],[s,false],[t,false]]){
    top+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="'+Math.max(4,w*.0075)+'" fill="'+(red?'#a92818':'#242935')+'" stroke="#dbb572" stroke-width="2"/>'
   }
   $('circuit').innerHTML=base;$('connections').innerHTML=top
 }
 function render(){
   read=Masa.calc(lab);pack()
   $('bulb').style.setProperty('--power',read.power?(.14+.86*Math.sqrt(read.power)/2.3):0)
   $('bulb').style.setProperty('--light',read.power ? .27+.72*Math.sqrt(read.power)/2.3 : 0)
   $('bulb').querySelector('span').textContent='Sabit dirençli model'
   pressed($('lever'),lab.closed)
   $('lever').querySelector('span').textContent=lab.closed?'Anahtar kapalı':'Anahtarı kapat'
   label($('lever'),lab.closed?'Anahtarı aç':'Anahtarı kapat')
   dial($('ammeter'),true,read.A,ui.page==='pil'?1:2)
   dial($('voltmeter'),false,read.V,8)
   pressed($('flow'),ui.flow)
   $('flow').lastChild.nodeValue=ui.flow?'Akımı gizle':'Akımı göster'
   put('count',rows.length)
   if(ui.page==='sir')comparison()
   else{
    $('bulb').querySelector('span').style.border=''
    live()
   }
   cables()
 }
 function add(j){
   if(lab.cells.length+j<1||lab.cells.length+j>5)return
   if(j>0)lab.cells.push(1);else lab.cells.pop()
   ui.tip='';audio(j>0?'cell':'uncell');render()
 }
 function pickup(node,target,accept){
   const click=node.onclick
   let moved=false
   node.onpointerdown=e=>{
    if(e.button||finger)return
    finger={id:e.pointerId,x:e.clientX,y:e.clientY};moved=false;node.setPointerCapture(e.pointerId)
   }
   function inside(e){
    const r=target.getBoundingClientRect(),m=Math.max(30,r.width*.25)
    return e.clientX>=r.left-m&&e.clientX<=r.right+m&&e.clientY>=r.top-m&&e.clientY<=r.bottom+m
   }
   node.onpointermove=e=>{
    if(!finger||finger.id!==e.pointerId)return
    if(!moved&&Math.hypot(finger.x-e.clientX,finger.y-e.clientY)<7)return
    if(!moved){
     moved=true;target.classList.add('drop');finger.img=img(node.querySelector('img').src)
     finger.img.className='dragPic';document.body.append(finger.img)
    }
    finger.img.style.left=e.clientX+'px';finger.img.style.top=e.clientY+'px'
    target.classList.toggle('over',inside(e))
   }
   function release(e){
    if(!finger||finger.id!==e.pointerId)return
    finger.img?.remove();target.classList.remove('drop','over');finger=null
    if(e.type==='pointerup'&&moved){
     if(inside(e))accept()
     else{ui.tip=ui.page==='pil'?'Yedek pile dokun veya pili yuvaya sürükle.':'Ampule dokun veya ampulü duya sürükle.';render()}
    }
   }
   node.onpointerup=node.onpointercancel=node.onlostpointercapture=release
   node.onclick=e=>{if(!moved||!e.detail)click(e)}
 }
 function toggle(){ui.intro=false;ui.tip='';lab.closed=!lab.closed;audio('switch');render()}
 function log(){
   if(!lab.closed)return toggle()
   if(ui.page==='sir')return logSample()
   if(!read.valid||ui.points.some(p=>p.n===lab.cells.length))return
   const matched=prediction&&prediction.n===lab.cells.length
   const entry={d:dup(lab),note:matched?['Tahminim '+val(prediction.i,'A'),note].filter(Boolean).join(' · '):note,lab:'pil'}
   if(matched)prediction=null
   ui.points.push({n:lab.cells.length,u:read.V,i:read.A,row:entry})
   rows.push(entry)
   ui.tip=store(key,rows)?'':'Bu ölçüm yalnızca bu oturumda kalacak.'
   audio(ui.points.length===3?'match':'done')
   render()
 }
 function book(){
   previous.book()
 }
 function reset(){
   if(ui.page==='kur')return previous.reset()
   if(ui.page==='sir'){lab=ready(1,2,true);trials.clear()}else{lab=ready();ui.intro=true;ui.points=[];prediction=null}
   benches[ui.page]=lab;ui.tip='';ui.flow=false;render();audio('uncell')
 }
 function go(page){
   ui.page=page;document.body.dataset.lab=page
   for(const t of tabs)pressed($(t+'Mod'),page===t)
   $('compare').hidden=page!=='sir'
   const slug={pil:'pil',sir:'sir',kur:'adim',serbest:'kur'}[page]
   try{
    if(parent!==window && /^#deney\/akim(?:\/|$)/.test(parent.location.hash)){
     const url=page==='serbest'?'#deney/akim':'#deney/akim/'+slug
     if(parent.location.hash!==url)parent.history.replaceState(parent.history.state,'',url)
    }
   }catch{}
   if(page==='serbest'){
     stopPick()
     const desk=$('workbench')
     if(!desk.hasAttribute('src'))desk.src='serbest/index.html?v=80'
     else desk.contentWindow.dispatchEvent(new Event('station-visible'))
     return
   }
   if(page==='kur'){stopPick();draw();return}
   lab=benches[page];ui.tip=''
   render()
 }
 function tips(){
   if(ui.page==='kur')return previous.help()
   if(ui.page==='sir'){
    dialog('Ampul değiştir')
    text('Bu ek keşifte iki pil ve bağlantılar aynı kalıyor. Ω işareti direncin birimi olan ohmu gösterir. Alttaki ampullerden birini duya sürükle veya ona dokun. İbreleri oku ve ölçümünü kaydet.')
    text('4, 8 ve 12 Ω bu deney için seçilmiş örnek dirençlerdir. Her ampulün direncini sabit kabul ediyoruz. Renkler yalnızca ayırt etmek içindir. Üçünü de deneyince akımları ve dirençleri karşılaştır.')
    done();return
   }
   dialog('Bir pil daha takarsam ne olur?')
   text('Anahtara dokun, iki ibreyi oku ve ölçümü al. Yedek pili yuvasına sürükle veya Pil ekle düğmesine dokun. Bir aleti yakından görmek için üzerine dokun.')
   text('Üç farklı pil sayısında ölçüm al. Grafiği büyüt ve gerilim ile akımın nasıl değiştiğine bak. Tahminini defterine yaz, sonra bir pil daha takıp kontrol et.')
   text('Piller seri bağlı ve her biri 1,5 V. İdeal kablolar, ideal ölçü aletleri ve sabit dirençli bir ampul modeli kullanıyoruz. Gerçek bir akkor ampulün teli ısındıkça direnci değişebilir.')
   text('Sarı noktalar devredeki geleneksel akım yönünü gösterir. İdeal voltmetreden akım geçmez. Işığın şiddeti gücü nitel olarak gösterir.')
   done()
 }
 $('serbestMod').onclick=()=>go('serbest')
 $('kurMod').onclick=()=>go('kur')
 $('sirMod').onclick=()=>go('sir')
 $('pilMod').onclick=()=>go('pil')
 $('lever').onclick=toggle;$('log').onclick=log
 $('plus').onclick=()=>add(1);$('minus').onclick=()=>add(-1)
 $('flow').onclick=()=>{ui.flow=!ui.flow;audio('trace');render()}
 $('ammeter').onclick=()=>zoomMeter(true);$('voltmeter').onclick=()=>zoomMeter(false)
 $('chart').onclick=$('large').onclick=magnify
 $('reset').onclick=reset;$('info').onclick=tips;$('open').onclick=book
 if(window.ResizeObserver)new ResizeObserver(cables).observe(bench)
 else window.addEventListener('resize',cables)
 document.fonts.ready.then(cables)
 window.notebookReturn=(row)=>{
   if(row.lab==='pil'||row.lab==='sir'){
    benches[row.lab]=dup(row.d)
    go(row.lab)
    if(row.lab==='pil'&&!ui.points.some(p=>p.n===lab.cells.length)){
     ui.points.push({n:lab.cells.length,u:read.V,i:read.A,row})
    }else if(row.lab==='sir')trials.set(lab.kind,{i:read.A,u:read.V,row})
    render()
   }else{go('kur');start(dup(row.d))}
 }
 window.notebookDelete=(row)=>{
   ui.points=ui.points.filter(p=>p.row!==row)
   if(trials.get(row.d.kind)?.row===row)trials.delete(row.d.kind)
   if(ui.page==='pil'||ui.page==='sir')render()
 }
 window.notebookGraph=()=>ui.page==='pil'?magnify():ui.page==='sir'?(trials.size===3?showResults():closePanel()):graph()
 d=Masa.start()
 window.openStation=slug=>go(({pil:'pil',sir:'sir',adim:'kur'})[slug]||'serbest')
 window.openStation(location.hash.slice(1))
})()

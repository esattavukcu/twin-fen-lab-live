'use strict'
;(()=>{
 const tabs=['serbest','pil','sir','kur']
 const bench=$('desk'),holder=$('holder')
 const ui={page:'pil',flow:false,points:[],tip:'',intro:true}
 const names=bulbNames,tints=['#ff805f','#69ccff','#74e1af']
 const previous={help:$('info').onclick,reset:$('reset').onclick,book:$('open').onclick}
 const ready=(kind=2,n=1,closed=false)=>({...Masa.start(true),kind,cells:Array(n).fill(1),closed})
 let lab=ready(),read=Masa.calc(lab),finger=null,prediction=null
 const benches={pil:lab,sir:ready(2,2,true)}
 window.readPair11=()=>ui.page==='kur'?['powerLabel','ampReading','voltReading'].map(id=>$(id).textContent.trim()).filter(Boolean).join(' · '):ui.page==='sir'?(names[lab.kind]+' · '+(lab.closed&&read.valid?val(read.V,'V')+' / '+val(read.A,'A'):'Anahtar açık')):ui.page==='pil'?(lab.cells.length+' pil · '+(lab.closed&&read.valid?val(read.V,'V')+' / '+val(read.A,'A')+(read.A?' · '+(read.V/read.A).toLocaleString('tr-TR',{maximumFractionDigits:2})+' Ω':' · Oran tanımsız'):'Geçerli akım ölçümü yok')):''
 const trials=new Map()
 function setSample(k){
   if(ui.page!=='sir'||k===lab.kind)return
   ui.tip='';lab.kind=k;audio('lamp');render()
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches) $('bulb').querySelector('img').animate([{opacity:.52,transform:'translateY(-6%)'},{opacity:1,transform:'translateY(0)'}],{duration:180,easing:'ease-out'})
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
   put('comparison',full?'Üç ölçüm hazır. Akımları karşılaştır.':trials.size?trials.size+' / 3 ölçüm kaydedildi.':'İlk akımı oku ve ölçümü al.')
   const another=names.find((_,i)=>!trials.has(i))
   put('instruction',ui.tip||(!lab.closed?'Anahtarı kapat. Ekranları oku.':full?'Üçünü de denedin. Sonuçları karşılaştır.':done?another+' yazan ampule dokun ya da onu duya sürükle.':!trials.size?'Ampulü değiştirirsek akım nasıl değişir?':names[k]+' takılı. Akımı oku ve ölçümü al.'))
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
    return '<tr><td>'+name+'</td><td>'+val(m.u,'V')+'</td><td>'+val(m.i,'A')+'</td><td data-ratio>?</td></tr>'
   }).join('')+'</tbody>'
   $('content').append(t)
   const explanation=text('3 V altında 4 Ω’luk ampulden geçen akım, 12 Ω’luk ampulden geçenin üç katı. Gerilim aynıyken direnç arttıkça akım azalıyor.','notice')
   explanation.hidden=true
   choices().append(ratioControl(t,names.map((_,k)=>val(trials.get(k).u/trials.get(k).i,'Ω')),on=>explanation.hidden=!on),button('Tekrar dene',()=>{closePanel();reset()}),button('Devremi kur',()=>{closePanel();go('serbest')},'gold'))
 }
 names.forEach((name,k)=>{
   const b=button('',()=>setSample(k),'sample')
   b.style.setProperty('--tag',tints[k]);b.append(img('../set/ampul.webp'),elem('span',name))
   pickup(b,$('bulb'),()=>setSample(k));$('samples').append(b)
 })
 function logSample(){
   if(trials.size===3)return showResults()
   if(!read.valid||trials.has(lab.kind))return
   const entry={at:Date.now(),d:dup(lab),note:'',lab:'sir'}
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
   if(fit){const end=Math.max(...ui.points.map(p=>p.u));s+=axis(47,211,x(end/fit),y(end),'#00877b',3)}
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
   put('finding',!lab.closed?(ui.intro?'Anahtarın koluna dokun. İki ekranı izle.':'Pil bağlı. Anahtar açıkken ampulün uçlarında 0 V ölçülür.'):
     !points.length?'Ölçüm alınca turuncu işaretin yerinde yeşil bir nokta kalır.':
     points.length<3?points.length+' ölçüm kaydettin. Üç farklı pil sayısını karşılaştır.':
     'Her ölçümde gerilimi akıma böl. Ne fark ettin?')
   if(prediction&&lab.closed){
    put('finding',prediction.n===n?'Tahminin '+val(prediction.i,'A')+' · Ölçtüğün '+val(read.A,'A'):(prediction.n+' pil için tahminin '+val(prediction.i,'A')))
   }
   $('log').disabled=lab.closed&&!read.valid
   $('log').querySelector('span').textContent=!lab.closed?'Anahtarı kapat':seen?'Tekrar ölç':'Ölçümü al'
   $('log').firstElementChild.innerHTML='<use href="'+(lab.closed?'#camera':'#plug')+'"/>'
   const hint=!lab.closed?(ui.intro?'Pil eklersek akım nasıl değişir?':'Anahtar açık. İki ekranda ne görüyorsun?'):
     !seen?(!points.length?'İki ekranı oku. İlk ölçümünü kaydet.':'Değerler değişti. Yeni ölçümünü kaydet.'):
     points.length>=3?'Grafiğe dokun. Noktaların nasıl sıralandığına bak.':
     n===5?'Bir pil çıkar. Akım nasıl değişecek?':'Bir pil daha ekle. Akım nasıl değişecek?'
   const predicted=prediction&&lab.closed
   put('instruction',ui.tip||(predicted?(prediction.n===n?'Akımı tahmininle karşılaştır.':(prediction.n>n?'Pil ekle. ':'Pil çıkar. ')+prediction.n+' pile ulaşınca akımı oku.'):hint))
 }
 function magnify(){
   dialog('Aynı ampulde akım ve gerilim')
   const grid=elem('div',null,'graphGrid'),left=elem('div'),right=elem('div',null,'graphData')
   const box=elem('div',null,'bigchart')
   const points=ui.points.slice().sort((a,b)=>a.n-b.n),slope=Masa.fit(points)
   const pending11=[1,2,3,4,5].filter(k=>!points.some(p=>p.n===k))
   const n=pending11.includes(prediction?.n)?prediction.n:pending11.find(k=>!read.valid||k!==lab.cells.length)??pending11[0]
   const active=slope&&n&&(!read.valid||lab.cells.length!==n||prediction?.n===n)
   box.innerHTML=plot()
   left.append(box)
   const legend=elem('div',null,'plotKeys')
   legend.append(elem('span','◆ Şimdi'),elem('span','● Ölçüm'))
   if(active)legend.append(elem('span','○ Tahmin'))
   left.append(legend)
   grid.append(left,right);$('content').append(grid)
   const actions=elem('div',null,'graphActions')
   const back=button('Masaya dön',closePanel,'gold')
   if(active){
     const line=elem('div',null,'guessPrompt')
     const answer=elem('div',null,'guessValue');answer.setAttribute('aria-live','polite')
     line.append(elem('b',n+' pil · '+val(1.5*n,'V')+' için akım kaç olur?'),answer)
     right.append(line)
     const dots=[]
     const refresh=()=>{
       dots.forEach((b,i)=>pressed(b,prediction?.n===n&&prediction.i===i*.125))
       answer.textContent=prediction?.n===n?'Tahminin '+val(prediction.i,'A')+' · Değiştirmek için başka bir noktaya dokun.':'Mor noktalardan birine dokun.'
       back.textContent=prediction?.n===n?'Masada sına':'Masaya dön'
     }
     const band=elem('div',null,'guessBand')
     band.style.top=(211-1.5*n*21)/267*100+'%'
     box.append(band)
     for(let k=0;k<=6;k++){
       const i=k*.125
       const dot=button('',()=>{prediction={n,i};ui.tip='';refresh();render()},'guessDot')
       dot.style.left=(47+348*i)/332*100+'%';dot.style.top=band.style.top
       label(dot,n+' pil için '+val(i,'A'))
       dots.push(dot);box.append(dot)
     }
     refresh()
   }else if(!slope)right.append(elem('p','Aynı ampulle üç farklı pil sayısında ölçüm al. Noktalar nasıl sıralanacak?'))
   else if(n)right.append(elem('p','Şimdi ölçümü kaydet. Sonra bir sonraki noktanın yerini tahmin edebilirsin.'))
   if(points.length){
    const t=elem('table')
    t.innerHTML='<thead><tr><th>Pil</th><th>Akım</th><th>Gerilim</th><th>U / I</th></tr></thead><tbody>'+points.map(p=>'<tr><td>'+p.n+'</td><td>'+val(p.i,'A')+'</td><td>'+val(p.u,'V')+'</td><td data-ratio>?</td></tr>').join('')+'</tbody>'
    right.append(t)
    actions.append(ratioControl(t,points.map(p=>val(p.u/p.i,'Ω'))))
   }
   if(slope){
    const rule=elem('p','Bu sabit dirençli modelde gerilim iki katına çıkınca akım da iki katına çıkar. U / I = '+fmt(slope)+' Ω. Ohm Yasası · U = R × I.','notice')
    rule.hidden=true
    const toggleRule=button('Kuralı göster',()=>{
      rule.hidden=!rule.hidden
      toggleRule.textContent=rule.hidden?'Kuralı göster':'Kuralı gizle'
      pressed(toggleRule,!rule.hidden)
    })
    right.append(rule);actions.append(toggleRule)
   }
   actions.append(button('Defterim',book),back)
   $('content').append(actions)
 }

 function dial(el,amp,value){
   PilMasa.dial(el,amp,value)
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
   const n=lab.cells.length
   const signature=ui.page+'-'+n
   if($('rack').dataset.count===signature)return
   $('bulb').querySelector('img').setAttribute('src','pil/lamba.webp')
   PilMasa.pack(n)
   $('rack').dataset.count=signature
   put('supplyValue',n+' pil · '+val(read.E,'V'))
   $('plus').disabled=n===5;$('minus').disabled=n===1
   $('spares').replaceChildren()
   for(let j=1;j<=4;j++){
    const item=button('',()=>add(1),'reserve')
    item.disabled=j<n
    label(item,item.disabled?'Yuva boş':'Yedek pili tak')
    if(!item.disabled){item.append(img('pil/pil.webp'));pickup(item,holder,()=>add(1))}
    $('spares').append(item)
   }
 }
 function cables(){
   if(ui.page==='pil'||ui.page==='sir')PilMasa.cables(ui.flow&&read.flowing)
 }
 function render(){
   read=Masa.calc(lab);pack()
   $('bulb').style.setProperty('--power',read.power?(.14+.86*Math.sqrt(read.power)/2.3):0)
   $('bulb').style.setProperty('--light',read.power ? .27+.72*Math.sqrt(read.power)/2.3 : 0)
   $('bulb').querySelector('span').textContent='Sabit dirençli model'
   pressed($('lever'),lab.closed)
   $('lever').querySelector('span').textContent=lab.closed?'Anahtar kapalı':'Anahtarı kapat'
   label($('lever'),lab.closed?'Anahtarı aç':'Anahtarı kapat')
   dial($('ammeter'),true,read.A)
   dial($('voltmeter'),false,read.V)
   pressed($('flow'),ui.flow)
   $('flow').lastChild.nodeValue=ui.flow?'Akımı gizle':'Akımı göster'
   stationBook.sync()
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
   if(!read.valid)return
   const repeated=ui.points.some(p=>p.n===lab.cells.length)
   const matched=prediction&&prediction.n===lab.cells.length
   const entry={at:Date.now(),d:dup(lab),note:matched?'Tahminim '+val(prediction.i,'A'):'',lab:'pil'}
   if(matched)prediction=null
   if(repeated)entry.note=[entry.note,'Tekrar ölçümü'].filter(Boolean).join(' · ')
   else ui.points.push({n:lab.cells.length,u:read.V,i:read.A,row:entry})
   rows.push(entry)
   ui.tip=store(key,rows)?'':'Bu ölçüm yalnızca bu oturumda kalacak.'
   if(repeated&&!ui.tip)ui.tip='Tekrar defterde. Grafikte aynı noktada. Farklı gerilim için pil sayısını değiştir.'
   audio(!repeated&&ui.points.length===3?'match':'done')
   render()
 }
 function book(){
   previous.book()
 }
 function reset(){
   if(ui.page==='kur')return previous.reset()
   if(ui.page==='sir'){lab=ready(2,2,true);trials.clear()}else{lab=ready();ui.intro=true;ui.points=[];prediction=null}
   benches[ui.page]=lab;ui.tip='';ui.flow=false;render();audio('uncell')
 }
 function go(page){
   ui.page=page;document.body.dataset.lab=page
   for(const t of tabs)pressed($(t+'Mod'),page===t)
   $('compare').hidden=page!=='sir'
   const slug={pil:'pil',sir:'sir',kur:'adim',serbest:'kur'}[page]
   try{
    if(window.name!=="twin-demo-118" && parent!==window && /^#deney\/akim(?:\/|$)/.test(parent.location.hash)){
     const url=page==='pil'?'#deney/akim':'#deney/akim/'+slug
     if(parent.location.hash!==url)parent.history.replaceState(parent.history.state,'',url)
    }
   }catch{}
   if(page==='serbest'){
     stopPick()
     const desk=$('workbench')
     if(!desk.hasAttribute('src'))desk.src='serbest/index.html?v=120'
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
    text('Bu ek keşifte iki pil ve bağlantılar aynı kalıyor. Ω işareti direncin birimi olan ohmu gösterir. Alttaki ampullerden birini duya sürükle veya ona dokun. Ekranları oku ve ölçümünü kaydet.')
    text('4, 8 ve 12 Ω bu deney için seçilmiş örnek dirençlerdir. Her ampulün direncini sabit kabul ediyoruz. Renkler yalnızca ayırt etmek içindir. Üçünü de deneyince akımları ve dirençleri karşılaştır.')
    done();return
   }
   dialog('Bir pil daha takarsam ne olur?')
   text('Anahtara dokun, iki ekranı oku ve ölçümü al. Yedek pili yuvasına sürükle veya Pil ekle düğmesine dokun. Bir aleti yakından görmek için üzerine dokun.')
   text('Üç farklı pil sayısında ölçüm al. Grafiği büyüt ve gerilim ile akımın nasıl değiştiğine bak. Tahmin ettiğin noktaya dokun. Sonra pil sayısını değiştirip kontrol et.')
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
    if(row.lab==='pil'&&prediction?.n===row.d.cells.length)prediction=null
    go(row.lab)
    if(row.lab==='pil'&&!ui.points.some(p=>p.n===lab.cells.length)){
     ui.points.push({n:lab.cells.length,u:read.V,i:read.A,row})
    }else if(row.lab==='sir')trials.set(lab.kind,{i:read.A,u:read.V,row})
    render()
   }else{go('kur');start(dup(row.d))}
 }
 window.notebookDelete=(row)=>{
   ui.points=ui.points.flatMap(p=>{
     if(p.row!==row)return [p]
     const other=rows.findLast(r=>r!==row&&r.lab==='pil'&&r.d.kind===row.d.kind&&r.d.cells.length===p.n&&Masa.calc(r.d).valid)
     return other?[{...p,row:other}]:[]
   })
   if(trials.get(row.d.kind)?.row===row)trials.delete(row.d.kind)
   if(ui.page==='pil'||ui.page==='sir')render()
 }
 window.notebookGraph=()=>{
  if(!['sir','pil'].includes(ui.page))return graph()
  const found=new Map()
  for(const row of rows.filter(r=>r.lab===ui.page)){const m=Masa.calc(row.d);if(m.valid)found.set(ui.page==='pil'?row.d.cells.length:row.d.kind,{u:m.V,i:m.A,n:row.d.cells.length,row})}
  if(ui.page==='pil'&&found.size){const live=ui.points;ui.points=[...found.values()];try{return magnify()}finally{ui.points=live}}
  if(ui.page==='sir'&&found.size===3){const live=new Map(trials);found.forEach((v,k)=>trials.set(k,v));try{return showResults()}finally{trials.clear();live.forEach((v,k)=>trials.set(k,v))}}
  dialog('Ölçümleri karşılaştır')
  for(const [k,m] of found)text(names[k]+' · '+val(m.u,'V')+' · '+val(m.i,'A'))
  text(ui.page==='sir'?'Üç farklı ampulden '+found.size+' tanesini ölçtün. Kalan ampulleri de ölç.':'Grafik için önce bir ölçüm kaydet.')
  choices().append(button('Defterime dön',notebook),button('Masaya dön',closePanel))
 }
 d=Masa.start()
 window.openStation=slug=>go(({pil:'pil',sir:'sir',adim:'kur',kur:'serbest'})[slug]||'pil')
 window.openStation(location.hash.slice(1))
})()

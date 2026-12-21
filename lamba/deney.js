'use strict'
;(()=>{
const $=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s))
const boards=[$('A'),$('B')], panel=$('panel'), inside=$('inside')
const action=(x,t,css='')=>`<button data-do="${x}" class="${css}">${t}</button>`
const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const modes={solo:'Deney masası',duo:'Yan yana',secret:'Gizemli kutu'}
const initial=()=>({mode:'solo',pair:[Masa.make(),Masa.make()],pick:0,plan:null,phase:'hidden',puzzle:[Masa.make(2,1),Masa.make()],draft:Masa.make(2,1),attempt:'',touched:false})
let s=initial(), undo=[],notes=[],meter=false,night=false,toastTimer
const building=()=>s.mode==='secret'&&s.phase==='make'
const hidden=()=>s.mode==='secret'&&s.phase==='hidden'
const isDual=()=>s.mode!=='solo'&&!building()
const pair=()=>s.mode==='secret'?(building()?[s.draft]:s.puzzle):s.pair
const current=()=>pair()[s.pick]
function toast(t){
 clearTimeout(toastTimer);$('toast').hidden=!t;$('toast').textContent=t
 if(t)toastTimer=setTimeout(()=>{$('toast').hidden=true},3200)
}
function commit(before=s){
 undo.push(Masa.clone(before));if(undo.length>45)undo.shift()
}
function enter(mode){
 if(mode===s.mode)return
 commit()
 if(mode==='duo'&&s.mode==='solo'){s.pair[1]=Masa.clone(s.pair[0]);s.plan=null}
 if(mode==='solo'&&s.mode==='duo'){s.pair[0]=Masa.clone(current());s.plan=null}
 if(mode==="solo"&&s.mode==="secret")s.plan=null;
 s.mode=mode;s.pick=isDual()?1:0;Ses.play('lift');render()
}
function hint(){
 const d=current()
 if(!Masa.complete(d)){
  if(d.n===0)return 'Yuva boş. Alttan bir pil sürükle.'
  if(!d.on)return 'Anahtar açık. Kolu indirip devreyi kapat.'
  if(d.open.length)return 'Kablo ayrıldı. Boştaki kıskaca dokunup geri tak.'
  return 'Boş duyda yol kesildi. Duya dokunup ampulü tak.'
 }
 if(building())return 'Işığı ayarla. Sonra kutuyu arkadaşına ver.'
 if(hidden())return s.attempt||'B’deki bir ampulü A’daki kadar parlak yap.'
 if(s.mode==='secret')return 'Kutuyu açtın. Aynı parlaklığı başka nasıl elde edersin?'
 if(s.mode==='solo'){
  if(!s.touched&&!meter&&d.n===1&&d.lamps.length===1)return 'Bir pil daha tak. Ampulün ışığı nasıl değişecek?'
  if(meter)return 'Işık puanı tek bir ampulü gösterir. Bir pil ve bir ampul 1,00 puan.'
  if(d.lamps.length>1)return 'Bir ampulü sök. Devrede ne değişecek?'
  if(d.n>1)return 'Şimdi yanına bir ampul ekle. İlk ampulü izle.'
  return 'Pil ve ampul sayısını değiştir ya da bir kıskacı çıkar.'
 }
 const [a,b]=s.pair,what=Masa.difference(a,b)
 if(what==='off')return 'Önce sönük devreyi tamamla.'
 if(what==='both')return 'İki sayı da değişti. Birini eşit tutup tekrar dene.'
 if(what==='equal')return s.plan?'B’de yalnız '+(s.plan.what==='n'?'pil':'ampul')+' sayısını değiştir.':'Bir tarafta yalnız pil ya da ampul sayısını değiştir.'
 return Masa.describe(a,b)+' '+(what==='n'?'Ampul':'Pil')+' sayısı aynı.'
}
function actions(){
 if(s.mode==='secret'){
  if(building())return action('hide','Gizle ve arkadaşına ver','main')+action('cancel','Vazgeç')
  if(hidden())return action('check','Karşılaştır','main')+action('show','Kutuyu aç')+action('make','Kutu hazırla')
  return action('random','Yeni kutu','main')+action('make','Kutu hazırla')
 }
 return (isDual()?action('copy','A’yı B’ye kopyala'):'')+action('plan',s.plan?'Tahminim':'Tahmin et','main')
}
function draw(i){
 if(i&&!isDual())return
 Sahne.draw(boards[i],pair()[i],{slots:isDual()?Math.max(hidden()?1:pair()[0].lamps.length,pair()[1].lamps.length):pair()[0].lamps.length,dual:isDual(),active:s.pick===i,hidden:!i&&hidden(),meter,night})
}
function render(){
 const focus=document.activeElement, fid=focus?.dataset.obj, fboard=focus?.closest('.board'), fdo=focus?.dataset.do
 const keyboard=focus?.matches(':focus-visible')
 document.body.classList.toggle('dual',isDual());document.body.classList.toggle('night',night)
 all('[data-mode]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.mode===s.mode))
 $('B').hidden=!isDual()
 if(!isDual())$('B').replaceChildren()
 $('message').textContent=hint();$('message').classList.toggle('off',!Masa.complete(current()))
 $('actions').innerHTML=actions()
 const d=current()
 $('cells').textContent=d.n+' pil';$('bulbs').textContent=Masa.count(d)+' ampul'
 $('back').disabled=!undo.length
 $('count').textContent=notes.length
 $('meter').setAttribute('aria-pressed',meter);$('night').setAttribute('aria-pressed',night)
 $('night').querySelector('use').setAttribute('href',night?'#sun':'#moon')
 $('night').querySelector('b').textContent=night?'Aydınlat':'Loş ortam'
 for(const el of all('[data-step]'))el.disabled=!Masa.change(Masa.clone(d),el.dataset.step)
 draw(0);draw(1)
 if(keyboard&&fid)fboard.querySelector('[data-obj="'+fid+'"]')?.focus({preventScroll:true})
 if(keyboard&&fdo&&!panel.open)$('actions').querySelector('[data-do="'+fdo+'"]')?.focus({preventScroll:true})
}
const observer=new ResizeObserver(()=>{draw(0);draw(1)})
boards.forEach(el=>observer.observe(el))
function change(op,i=s.pick){
 if(hidden()&&i===0)return toast('Kutu gizli. B devresini değiştir.')
 const d=pair()[i],before=Masa.clone(s)
 if(!Masa.change(d,op)){
  toast(op.includes('n')?'En fazla üç pil takabilirsin.':'En fazla üç duy kullanabilirsin.');return
 }
 commit(before);s.pick=i;s.attempt='';s.touched=true
 Ses.play(op==='-n'?'remove':op==='+n'?'cell':op==='-b'?'loose':'bulb');render()
}
function probe(on=!meter){
 meter=on;Ses.play('meter');render()
 if(on)toast('Tek ampulün ışık puanı ölçülüyor. 1 pil ve 1 ampul = 1,00.')
}
function operate(i,key){
 if(key==='meter')return probe()
 if(hidden()&&!i)return
 if(key==='pack')return change(pair()[i].n===3?'-n':'+n',i)
 const d=pair()[i]
 if(key==='select'){s.pick=i;render();return}
 commit();s.pick=i;s.touched=true;s.attempt=''
 if(key==='key'){d.on=!d.on;Ses.play(d.on?'on':'off')}
 if(key.startsWith('l')){
  const j=Number(key.slice(1));d.lamps[j]=!d.lamps[j];Ses.play(d.lamps[j]?'bulb':'loose')
 }
 if(key.startsWith('clip')){
  const j=Number(key.slice(4))
  if(d.open.includes(j))d.open=d.open.filter(x=>x!==j);else d.open.push(j)
  Ses.play('clip')
 }
 render()
}
all('[data-mode]').forEach(b=>b.onclick=()=>enter(b.dataset.mode))
all('[data-step]').forEach(b=>b.onclick=()=>change(b.dataset.step))
$('cell').onclick=()=>change('+n');$('bulb').onclick=()=>change('fit');$('meter').onclick=()=>probe()
$('night').onclick=()=>{night=!night;Ses.play('lift');render()}
$('back').onclick=()=>{if(!undo.length)return;s=undo.pop();Ses.play('remove');render();toast('Geri alındı.')}
$('again').onclick=()=>{
 commit()
 if(s.mode==='secret'){
  if(building())s.draft=Masa.make()
  else{s.puzzle[1]=Masa.make();s.phase='hidden';s.pick=1;s.attempt='';if(!Masa.complete(s.puzzle[0]))s.puzzle[0]=Masa.make(2,1)}
 }else{const mode=s.mode;s=initial();s.mode=mode;s.pick=isDual()?1:0}
 meter=false;night=false;Ses.play('lift');render();toast('Düzenek sıfırlandı. Defterin duruyor.')
}
boards.forEach((el,i)=>el.onclick=e=>{const k=e.target.closest('[data-obj]')?.dataset.obj;if(k)operate(i,k);else if(!(hidden()&&!i)&&s.pick!==i){s.pick=i;render()}})
let drag=null, skip=false
document.addEventListener('click',e=>{if(skip&&e.detail){e.stopImmediatePropagation();e.preventDefault();skip=false}},true)
document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||panel.open)return
 skip=false;toast('')
 const b=e.target.closest('[data-drag],[data-obj]')
 if(!b||b.disabled)return
 const k=b.dataset.obj, i=boards.indexOf(b.closest('.board'))
 if(k==='select'||k==='meter')return
 drag={k,i,kind:b.dataset.drag,p:e.pointerId,x:e.clientX,y:e.clientY,origin:boards[i]?.parts[k],src:b.querySelector('img')?.src,moved:false}
})
function target(e){
 const i=boards.findIndex(el=>{const t=el.getBoundingClientRect();return !el.hidden&&e.clientX>=t.left&&e.clientX<=t.right&&e.clientY>=t.top&&e.clientY<=t.bottom})
 return i===0&&hidden()?-1:i
}
document.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.p)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.moved){
  if(Math.hypot(dx,dy)<9)return
  drag.before=Masa.clone(s);drag.moved=true;Ses.play('lift')
  if(drag.kind){drag.ghost=new Image();drag.ghost.src=drag.src;drag.ghost.className='dragging';document.body.append(drag.ghost)}
 }
 e.preventDefault()
 if(drag.ghost){
  drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'
  boards.forEach((el,i)=>el.classList.toggle('dropping',target(e)===i))
 }else if(drag.origin){
  const {x,y,W,usable}=drag.origin
  pair()[drag.i].pos[drag.k]=[(x+dx)/W,(y+dy)/usable];draw(drag.i)
 }
},{passive:false})
function drop(e){
 if(!drag||e.pointerId!==drag.p)return
 const f=drag;drag=null
 if(!f.moved)return
 skip=true;f.ghost?.remove();boards.forEach(el=>el.classList.remove('dropping'))
 if(e.type==='pointercancel'){s=f.before;render();return}
 if(f.kind){
  const i=target(e);if(i<0)return
  if(f.kind==='meter')probe(true);else change(f.kind==='cell'?'+n':'fit',i)
 }else if(f.k.startsWith('clip')||(f.k.startsWith('l')&&e.clientY>=$('tray').getBoundingClientRect().top)){
  s=f.before;operate(f.i,f.k)
 }else{
  commit(f.before);s.pick=f.i;Ses.play('lift');render()
 }
}
document.addEventListener('pointerup',drop);document.addEventListener('pointercancel',drop)
function dialog(title,html){
 $('title').textContent=title;inside.innerHTML=html
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
$('exit').onclick=()=>panel.close()
panel.onclick=e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()}}
function secret(op){
 const [a,b]=s.puzzle
 if(op==='check'){
  s.attempt=!Masa.complete(b)?'B devresini tamamla.':Masa.compare(a,b)===0?'Işıklar eşit! Kutuyu açıp parçaları karşılaştır.':Masa.compare(a,b)>0?'B daha parlak. Işığını biraz azalt.':'B daha sönük. Işığını biraz artır.'
  Ses.play(Masa.compare(a,b)?'meter':'success');render();return
 }
 if(op==='hide'&&!Masa.complete(s.draft))return toast('Önce ampulü yak.')
 commit();s.attempt=''
 if(op==='make'){s.draft=Masa.clone(Masa.complete(b)?b:Masa.make());s.phase='make';s.pick=0}
 if(op==='cancel'){s.phase='hidden';s.pick=1}
 if(op==='hide'||op==='random'){
  const pool=[]
  for(let n=1;n<=3;n++)for(let k=1;k<=3;k++)if(n!==k&&Masa.compare(Masa.make(n,k),a))pool.push(Masa.make(n,k))
  s.puzzle=[op==='hide'?Masa.make(s.draft.n,s.draft.lamps.length):pool[Math.floor(Math.random()*pool.length)],Masa.make()]
  s.phase='hidden';s.pick=1;meter=false
  if(op==='hide'){undo=[];s.draft=Masa.make();toast('Arkadaşın B devresini kullanabilir.')}
 }
 if(op==='show'){s.phase='shown';s.pick=1}
 Ses.play('clip');render()
 if(op==='show')toast('A’da '+Masa.desc(a)+'. '+(Masa.complete(b)?Masa.describe(a,b):'B devresini tamamla.'))
}

const factor=x=>x==='n'?'Pil sayısı':'Ampul sayısı'
const effect=['daha sönük olur','aynı kalır','daha parlak olur']
function prediction(){
 if(!Masa.complete(s.pair[0]))return toast('Tahmin için önce '+(isDual()?'A devresini':'devreyi')+' çalıştır.')
 const a=s.pair[0], old=s.plan
 dialog('Bir ampulün ışığı nasıl değişir?',`<p>A devresinde ${Masa.desc(a)} var. B’yi bununla aynı kuracağız.</p>
 <label for="var">Neyi değiştireceğim?</label><select id="var"><option value="n">Pil sayısını</option><option value="b">Ampul sayısını</option></select>
 <label for="fixed">Neyi aynı tutacağım?</label><select id="fixed"><option value="">Birini seç</option><option value="b">Ampul sayısını</option><option value="n">Pil sayısını</option></select>
 <label for="effect">${''}<span id="if"></span> bir ampulün ışığı…</label><select id="effect"><option value="">Tahminim</option>${effect.map((x,i)=>'<option value="'+(i-1)+'">'+x+'</option>').join('')}</select>
 <label for="why">Neden böyle düşünüyorsun?</label><textarea id="why" rows="2" maxlength="230" placeholder="Bence…">${escape(old?.why||'')}</textarea>
 <p id="warning" role="status"></p><div class="row">${action('begin','Yan yana dene','main')}${action('close','Masaya dön')}</div>`)
 if(old){$('var').value=old.what;$('fixed').value=old.what==='n'?'b':'n';$('effect').value=old.y}
 const refresh=()=>{const n=$('var').value==='n', count=n?a.n:a.lamps.length;$('if').textContent=(n?'Pil':'Ampul')+' sayısını '+(count<3?'artırırsam':'azaltırsam')}
 $('var').onchange=refresh;refresh()
}
function begin(){
 const what=$('var').value
 if(!$('fixed').value||$('fixed').value===what){$('warning').textContent='Aynı anda bir sayıyı değiştirebilirsin. Diğerini sabit tut.';return}
 if(!$('effect').value){$('warning').textContent='Işık için tahminini seç.';return}
 commit()
 s.mode='duo';s.pick=1;s.pair[1]=Masa.clone(s.pair[0])
 s.plan={what,y:Number($('effect').value),why:$('why').value.trim(),text:$('if').textContent,baseline:Masa.desc(s.pair[0])}
 panel.close();render();Ses.play('clip')
}
function evidence(st){
 const [a,b]=st.mode==='secret'?st.puzzle:st.pair,p=st.plan
 let out=st.mode==='duo'&&p?`<p><b>Tahminim</b> · ${p.text} bir ampulün ışığı ${effect[p.y+1]}. ${escape(p.why)}</p>`:''
 if(st.mode==='solo')return '<p>'+Masa.state(a)+'.</p>'
 if(st.mode==='secret'&&st.phase==='hidden')return '<p>Gizli düzenekle aynı ışığı elde etmeyi deniyorum.</p>'
 out+='<p>'+Masa.explain(a,b)+'</p>'
 if(st.mode==='duo'&&p){
  const base=p.what==='n'?a.n:a.lamps.length, next=p.what==='n'?b.n:b.lamps.length
  const tested=Masa.difference(a,b)===p.what&&p.baseline===Masa.desc(a)&&(base<3?next>base:next<base)
  out+='<p class="soft">'+(tested?(p.y===Masa.compare(a,b)?'Gözlemin tahminini destekliyor.':'Gözlemin tahmininden farklı. Bunun nedeni ne olabilir?'):'Tahminini sınamak için A’da '+p.baseline+' kullan. B’de yalnız '+factor(p.what).toLowerCase()+'nı '+(base<3?'artır.':'azalt.'))+'</p>'
 }
 return out
}
function mini(d,name,hide){
 return `<div class="mini"><b>${name}</b><img alt="" src="${hide?'kutu':Sahne.pack[d.n]}.webp"><span>${hide?'Gizemli kutu':Masa.desc(d)}${!Masa.complete(d)?' · '+Masa.state(d):''}</span><strong>${Sahne.fmt(d)}</strong></div>`
}
function snapshot(st){
 const secret=st.mode==='secret',both=st.mode!=='solo',[a,b]=secret?st.puzzle:st.pair
 return '<p class="soft">Sağdaki değer bir ampulün ışık puanıdır.</p>'+mini(a,both?'A':'',secret&&st.phase==='hidden')+(both?mini(b,'B',false):'')+evidence(st)
}
function record(){
 if(building())return toast('Önce kutunu gizle.')
 dialog('Gözlemimi kaydet',snapshot(s)+`<label for="obs">Ne fark ettin? Başka bir devre için ne önerirsin?</label><textarea id="obs" rows="2" maxlength="320" placeholder="Gözlemim ve yeni tahminim…"></textarea><div class="row">${action('save','Defterime ekle','main')}${action('close','Deneye dön')}</div>`)
}
function notebook(){
 dialog('Defterim',notes.length?'<p>Deneyden çıkana kadar kayıtların burada.</p>'+notes.map((v,i)=>`<section class="note"><div class="row"><span class="time">${notes.length-i}. ${modes[v.st.mode]}</span>${action('load'+i,'Masaya getir','main')}</div>${snapshot(v.st)}<p>${escape(v.text)}</p><div class="row">${action('del'+i,'Kaydı sil')}</div></section>`).join(''):'<p>Masada bir şey değiştir. Kaydet’e dokunup sonucu buraya ekle.</p>'+action('close','Masaya dön','main'))
}
$('record').onclick=record;$('notes').onclick=notebook
$('guide').onclick=()=>dialog('Parlaklık Masası',`<h3>Bir ampulü daha parlak yapabilir misin?</h3><p>Pili alttan yuvaya sürükle ya da + düğmesine dokun. Sonra yalnız ampul sayısını değiştir. Her defasında tek bir ampule bak.</p>
 <h3>Parçalar senin elinde</h3><p>Anahtara dokun. Bir kıskacı çıkarıp geri tak. Parçaları tutup kaydır. Ampule dokunursan boş duy kalır ve devre açılır. Boş duya dokunarak ampulü takabilirsin. Ampulün yanındaki − ise son duyu kaldırır ve kabloyu birleştirir.</p>
 <h3>Yan yana dene</h3><p>A ve B’den birine dokun. Alttaki düğmeler seçtiğin devreyi değiştirir. A’yı B’ye kopyala, yalnız bir sayıyı değiştir. Tahminini ve gözlemini defterine ekle.</p>
 <h3>Gizemli kutu</h3><p>Kutuda piller ve varsa diğer ampuller saklı. Görünen ampul de sayıya dahil. A’daki ışığı B’de yakala. Kutu hazırla ile kendi devreni gizleyip sırayı arkadaşına ver.</p>
 <h3>Işıkölçer ne gösterir?</h3><p>Bir pil ve bir ampulle puan 1,00. Puan, bu modelde bir ampulün aldığı gücü karşılaştırır. Gerçek bir lüks ölçümü yapmaz. Loş ortam yalnızca arka planı karartır.</p>
 <p class="soft">Piller özdeş ve aynı yönde seri bağlıdır. Özdeş, sabit dirençli ampuller tek yoldadır. Gerçekte tel ısındıkça direnç değişebilir, ampul bozulabilir ve piller tükenebilir. Bu etkiler modele dahil edilmedi.</p>${action('close','Masaya dön','main')}`)
document.addEventListener('click',e=>{
 const k=e.target.closest('[data-do]')?.dataset.do
 if(!k)return
 if(k==='close')return panel.close()
 if(k==='plan')return prediction()
 if(k==='begin')return begin()
 if(k==='copy'){commit();s.pair[1]=Masa.clone(s.pair[0]);s.pick=1;render();Ses.play('clip');return}
 if(k==='save'){
  notes.unshift({st:Masa.clone(s),text:$('obs').value.trim()})
  panel.close();Ses.play('save');render();toast('Defterine eklendi.');return
 }
 if(k.startsWith('load')){commit();s=Masa.clone(notes[+k.slice(4)].st);panel.close();render();Ses.play('clip');return}
 if(k.startsWith('del')){notes.splice(+k.slice(3),1);notebook();render();return}
 secret(k)
})
render()
})()

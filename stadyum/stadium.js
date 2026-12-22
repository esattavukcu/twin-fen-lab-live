'use strict'
const $=id=>document.getElementById(id),storeKey='twin.stadyum.1'
const number=(x,n=1)=>String(Number(x.toFixed(n))).replace('.',',')
const fmt=(v,unit,n=1)=>v===null?'—':(v!==0&&Number(v.toFixed(n))===0?'< '+number(10**(-n),n):number(v,n))+' '+unit
const data={observations:[],like:'',unlike:'',example:''}
try{const o=JSON.parse(sessionStorage.getItem(storeKey));if(Array.isArray(o?.observations))Object.assign(data,o)}catch{}
let t=0,b=5,path=true,tip=true,running=false,raf,epoch,flash
function persist(){
 $('count').textContent=data.observations.length
 try{sessionStorage.setItem(storeKey,JSON.stringify(data))}catch{}
}
function angle(p){
 if(!p.disp)return ''
 const name=(p.dx<0?'sola':p.dx>0?'sağa':'')+(p.dy<0?' yukarı':'')
 return ' <svg class="heading" role="img" aria-label="'+name.trim()+'" viewBox="0 0 24 24" style="transform:rotate('+p.bearing+'rad)"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
}
function values(p){
 const a=angle(p)
 return [fmt(p.d,'m',2),fmt(p.disp,'m',1)+a,fmt(p.speed,'m/s'),fmt(p.velocity,'m/s',2)+(p.t?a:'')]
}
const labels=['Alınan yol','Yer değiştirme','Ort. sürat','Ort. hız']
for(const k of ['a','b']){
 $('p'+k).innerHTML='<h2><b>'+k.toUpperCase()+'</b>'+(k==='a'?'Oval pist':'Git gel')+'</h2><div class="course">'+(k==='a'?'400 m <span>5 m/s</span>':'100 m <span id="pace"></span>')+'</div><dl>'+labels.map((l,i)=>'<div><dt>'+l+'</dt><dd id="'+k+i+'"></dd></div>').join('')+'</dl>'
}
const rows=()=>[Course.read('a',t,b),Course.read('b',t,b)]
let solo=true,cone=75,guess=null,last=null,prior=null
const lane=document.querySelector('.lane'),knob=lane.querySelector('.coneArea input'),pin=lane.querySelector('.forecast')
const legLines=Array.from({length:4},(_,i)=>{
 const el=document.createElement('div')
 el.className='leg'+(i%2?' back':'')
 el.style.top=(101+16*i)+'px'
 lane.querySelector('.trail').append(el)
 return el
})
for(let x=0;x<=100;x+=25){
 const mark=document.createElement('span')
 mark.style.left=x+'%'
 mark.textContent=x?x+' m':'Başlangıç'
 lane.querySelector('.labels').append(mark)
}
const until=()=>solo?20:80
const showX=(x)=>x?number(x)+' m sağa':'0 m'
function renderSolo(){
 const p=Course.sprint(t,cone,b),atEnd=t===20
 const idx=p.d?Math.ceil(p.d/cone)-1:0
 const one=selector=>lane.querySelector(selector)
 const move=(selector,v)=>one(selector).style.left=v+'%'
 move('.marker',(cone-25)*100/75);one('.marker b').textContent=cone+' m'
 move('.chalk',cone);move('.athlete',p.x)
 one('.athlete').style.top=(101+16*idx)+'px'
 for(const [i,w] of p.legs.entries()){
  const a=legLines[i]
  a.hidden=!w
  a.style.left=(i%2?cone-w:0)+'%'
  a.style.width=w+'%'
  a.classList.toggle('short',w<10)
 }
 one('.distance').style.width=p.x+'%'
 one('.distance').hidden=!p.x
 const ghost=one('.guess')
 ghost.style.display=guess===null?'none':'grid'
 ghost.style.left=(guess??50)+'%'
 const near=guess!==null&&Math.abs(guess-p.x)<=10
 ghost.style.top=(atEnd&&guess===p.x?101+16*idx:near?(idx<2?153:97):125)+'px'
 ghost.classList.toggle('exact',atEnd&&guess===p.x)
 values(p).forEach((v,i)=>{
  const el=$(['distance','shift','rate','velocity'][i])
  if(el.dataset.value!==v){el.innerHTML=v;el.dataset.value=v}
 })
}
function tune(){
 knob.value=cone;pin.value=guess??50
 knob.setAttribute('aria-valuetext',cone+' metre')
 pin.setAttribute('aria-valuetext',guess===null?'Henüz tahmin yok':guess+' metre')
 $('previous').textContent=prior?'Önceki koşu · Koni '+prior.c+' m · Yol '+prior.d+' m · Yer değiştirme '+showX(prior.x):''
}
function adjust(c,g){
 if(c===cone&&g===guess)return
 if(running)stop()
 if(t||g===null)prior=last
 cone=c;guess=g??guess;seek(0)
}
knob.oninput=()=>adjust(knob.valueAsNumber,null)
pin.oninput=()=>adjust(cone,pin.valueAsNumber)
let grip=null
function place(e){
 const r=lane.getBoundingClientRect()
 const v=Math.max(0,Math.min(100,Math.round(20*(e.clientX-r.left)/r.width)*5))
 if(grip.cone)adjust(Math.max(25,v),null)
 else adjust(cone,v)
}
lane.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return
 const r=lane.getBoundingClientRect(),y=(e.clientY-r.top)/r.height
 if(y>.865||y<.39&&e.clientX<r.left+r.width*.25-22)return
 e.preventDefault()
 lane.setPointerCapture(e.pointerId)
 grip={cone:y<.39,id:e.pointerId}
 place(e)
},true)
lane.onpointermove=e=>{if(grip?.id===e.pointerId)place(e)}
lane.onlostpointercapture=()=>{grip=null}
function changeView(useSolo){
 if(useSolo===solo)return
 stop()
 views[+solo]={t,b}
 solo=useSolo
 t=views[+solo].t;b=views[+solo].b
 document.body.classList.toggle('solo',solo)
 $('solo').setAttribute('aria-pressed',solo)
 $('duo').setAttribute('aria-pressed',!solo)
 $('time').max=10*until()
 document.querySelector('.rate').textContent=(solo?5:8)+'× oynatım'
 marks()
 resize();state()
}
const views=[{t:0,b:5},{t:0,b:5}]
$('solo').onclick=()=>changeView(true)
$('duo').onclick=()=>changeView(false)
function marks(){
 $('marks').replaceChildren()
 for(let m=0;m<=until();m+=until()/4){
  const btn=document.createElement('button')
  btn.style.left=100*m/until()+'%';btn.textContent=m+' s'
  btn.setAttribute('aria-label',m+'. saniyeye git')
  btn.onclick=()=>seek(m);$('marks').appendChild(btn)
 }
}
marks()

function message(){
 if(!solo)return !t?'Başlangıç noktalarını bul. İki koşucunun yolları nerede ayrılır?':'İzi ve oku karşılaştır. İki koşucunun nerede olduğunu göster.'
 if(t===20){
  const p=Course.sprint(t,cone,b)
  const note=guess===null?'':'Tahmin '+guess+' m · '
  return note+'Yol '+number(p.d)+' m · Yer değiştirme '+showX(p.x)+(p.x===0?' · Koştuğu hâlde hangi ortalama sıfır?':' · Koniyi taşı. Yol değişecek mi?')
 }
 if(t)return 'Koşunun izini incele. Koniyi taşıyarak yeniden dene.'
 return guess===null?'Koşucu 20 saniye sonra nerede olur? Piste dokun.':'Tahminin '+guess+' m · B, koni ile başlangıç arasında koşacak.'
}
function state(){
 if(solo)tune()
 $('run').querySelector('span').textContent=running?'Duraklat':t===until()?'Tekrar koş':t?'Devam et':solo?'Koş':'Başlat'
 $('run').querySelector('use').setAttribute('href',running?'#pause':'#play')
 $('save').disabled=t===0&&!running
 $('speed').value=b
 $('pace').textContent=fmt(b,'m/s')
 $('path').setAttribute('aria-pressed',path);$('tip').setAttribute('aria-pressed',tip)
 clearTimeout(flash)
 $('message').textContent=running?'Ölçmek istediğin anda duraklat.':message()
}
function frame(){

 $('clock').textContent=fmt(t,'s')
 $('time').value=Math.round(10*t)
 $('time').setAttribute('aria-valuetext',number(t)+' saniye')
 if(solo){renderSolo();return}
 const p=rows();Stadium.paint(p,path,tip)
 for(const r of p)values(r).forEach((v,i)=>{
  const out=$(r.k+i);if(out.dataset.value!==v){out.innerHTML=v;out.dataset.value=v}
 })
}
function stop(){cancelAnimationFrame(raf);running=false}
function finish(){
 if(!solo||t!==20)return
 const p=Course.sprint(t,cone,b)
 if(!last||last.c!==cone||last.d!==p.d){prior=last;last={c:cone,d:p.d,x:p.x}}
}
function seek(v){stop();t=v;finish();state();frame()}
function tick(now){
 if(!running)return
 const q=Math.min(until(),Math.max(t,Math.floor((now-epoch)*(solo ? .05 : .08))/10))
 if(q!==t){t=q;frame()}
 if(t>=until()){stop();finish();state()}else raf=requestAnimationFrame(tick)
}
$('run').onclick=()=>{
 if(running){stop();state();return}
 if(t>=until())t=0
 running=true;state();frame();epoch=performance.now()-(solo?200:125)*t;raf=requestAnimationFrame(tick)
}
$('speed').onchange=e=>{b=Number(e.target.value);if(solo){prior=last;guess=null}seek(solo?0:t)}
$('time').oninput=e=>seek(Number(e.target.value)/10)
$('path').onclick=()=>{path=!path;state();frame()}
$('tip').onclick=()=>{tip=!tip;state();frame()}
$('reset').onclick=()=>{b=5;path=tip=true;if(solo){cone=75;guess=null;last=prior=null}seek(0)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)seek(t)})

function save(){
 seek(t)
 if(!t)return
 const seen=data.observations.some(o=>!o.pitch&&o.t===t&&o.b===b&&(solo?o.c===cone&&o.guess===guess:!o.c))
 if(!seen){
  data.observations.unshift(solo?{t,b,c:cone,guess}:{t,b});data.observations.length=Math.min(16,data.observations.length);persist()
 }
 $('message').textContent=seen?'Bu ölçüm zaten defterinde.':data.observations.length===1?'Hiç durmadan koşup ortalama hızı sıfır yapabilir misin?':fmt(t,'s')+' · Ölçüm defterinde.'
 flash=setTimeout(()=>{$('message').textContent=message()},3000)
}
$('save').onclick=save
function show(title,html){
 if(Arena.active())Arena.pause()
 else seek(t)
 $('title').textContent=title;$('content').innerHTML=html
 $('panel').showModal();$('panel').scrollTop=0
}
$('info').onclick=()=>show('Pisti nasıl okurum?',$(Arena.active()?'fieldAbout':'about').innerHTML)
$('close').onclick=()=>$('panel').close()
$('panel').onclick=e=>{if(e.target===$('panel')){const r=$('panel').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('panel').close()}}
$('bookBtn').onclick=()=>{
 let html='<p>Her satır koşunun başından seçtiğin ana kadar olan ölçümü gösterir. Oklar yer değiştirme ve ortalama hızın yönünü belirtir.</p>'
 if(!data.observations.length)html+='<p class="hint">Bir koşu yap ve “Ölçümü al”a dokun. Sonra tek bir özelliği değiştir.</p>'
 else{
  html+='<div class="scroll"><table><thead><tr><th>Süre ve düzenek</th><th>Koşucu</th>'+labels.map(l=>'<th>'+l+'</th>').join('')+'</tr></thead>'
  data.observations.forEach((o,i)=>{
   if(o.pitch){html+=Arena.record(o,i);return}
   if(o.c){
    const res=values(Course.sprint(o.t,o.c,o.b))
    html+='<tbody><tr><td><button data-jump="'+i+'">'+fmt(o.t,'s')+' · Koni '+o.c+' m</button>'+(o.guess===null?'':'Tahmin (20 s) '+o.guess+' m')+'</td><th class="b">B</th>'+res.map(x=>'<td>'+x+'</td>').join('')+'</tr></tbody>'
    return
   }
   html+='<tbody>'+['a','b'].map(k=>{
    const v=values(Course.read(k,o.t,o.b))
    return '<tr>'+(k==='a'?'<td rowspan="2"><button data-jump="'+i+'" aria-label="'+number(o.t)+' saniyeye dön">'+fmt(o.t,'s')+'</button></td>':'')+'<th class="'+k+'">'+k.toUpperCase()+'</th>'+v.map(x=>'<td>'+x+'</td>').join('')+'</tr>'
   }).join('')+'</tbody>'
  })
  html+='</table></div><p>O ana dönmek için süresine dokun.</p>'
 }
 const concepts=['Yönü vardır','Alınan yolla bulunur','Yer değiştirmeyle bulunur','Birimi m/s olabilir'],cols=['Sürat','Hız','İkisi de']
 data.sorting??={}
 html+='<h3>Ortalama sürat ve ortalama hız</h3><p>Her özellik için bir sütuna dokun.</p><div class="scroll"><table><thead><tr><th>Özellik</th>'+cols.map(n=>'<th>'+n+'</th>').join('')+'</tr></thead><tbody>'+concepts.map((txt,i)=>'<tr><th>'+txt+'</th>'+cols.map((n,j)=>'<td><button class="sortChoice" data-i="'+i+'" data-j="'+j+'" aria-label="'+txt+' · '+n+'">○</button></td>').join('')+'</tr>').join('')+'</tbody></table></div><p id="ideaTip" role="status"></p>'
 show('Ölçüm defterim',html)
 const sortPaint=()=>document.querySelectorAll('.sortChoice').forEach(btn=>{
  const i=+btn.dataset.i,j=+btn.dataset.j,on=data.sorting[i]===j,ok=[1,0,1,2][i]===j
  btn.textContent=on?(ok?'✓':'↺'):'○';btn.setAttribute('aria-pressed',on)
  btn.onclick=()=>{data.sorting[i]=j;persist();sortPaint();$('ideaTip').textContent=ok?concepts[i]+' · '+cols[j]:['Hangi büyüklüğün yön oku var?','Koşucu geri dönerken yol artar mı?','Başlangıca dönünce hangi değer sıfır olur?','İki birime de bak.'][i]}
 })
 sortPaint()
 document.querySelectorAll('[data-jump]').forEach(btn=>btn.onclick=()=>{
  const o=data.observations[Number(btn.dataset.jump)];$('panel').close();if(o.pitch){Arena.recall(o);return}Arena.leave();changeView(!!o.c);if(o.c){cone=o.c;guess=o.guess}b=o.b;seek(o.t)
 })
}
function resize(){if(document.body.classList.contains('openField'))return;if(!solo)Stadium.resize();frame()}
new ResizeObserver(resize).observe($('field'))
persist();state();resize()

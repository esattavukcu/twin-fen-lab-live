'use strict'
const $=id=>document.getElementById(id)
const fmt=(v,d=3)=>String(Number(v.toFixed(d))).replace('.',',')
const direction=v=>v>0?'sağa':v<0?'sola':''
const signed=(v,unit)=>fmt(Math.abs(v))+' '+unit+(v?' '+direction(v):'')
const N=v=>signed(v,'N')
const position88=x=>Math.abs(x)<1e-9?'0 m':Math.abs(x)<.0005?'≈ 0 m':fmt(Math.abs(x))+(x<0?' m solda':' m sağda')
const code='twin.track.1'
const fresh=()=>({a:3,b:-1,start:0,balanced:false,vehicle:'car',cargo:[]})
let tries=0
let s=fresh(),t=0,playing=false,raf=0,startTime=0,mode=false,guess=0,checked=false,held=null,grab=0,finished=false
let signs={a:1,b:-1},data={runs:[],plan:'',note:'',serial:0},pick=[0,1]
try{const saved=JSON.parse(sessionStorage.getItem(code));if(Array.isArray(saved?.runs))data=saved}catch{}
function saveData(){
 $('count').textContent=data.runs.length
 try{sessionStorage.setItem(code,JSON.stringify(data))}catch{}
}
const read=()=>Track.reading(s,t)
let unit=3.08
const percent=m=>50+m*unit
const press=(id,v)=>$(id).setAttribute('aria-pressed',String(v))
const assign=(id,txt)=>{if($(id).textContent!==String(txt))$(id).textContent=txt}
const active=()=>Math.round(t*100)
function ruler(){
 const step=$('rail').clientWidth<470?6:$('rail').clientWidth<740?4:2
 let html=''
 for(let m=-12;m<=12;m++){
  const major=m%step===0
  html+='<span class="tick '+(major?'major ':'')+(!m?'center':'')+'" style="left:'+percent(m)+'%">'+(major?'<b>'+m+'</b>':'')+'</span>'
 }
 $('ruler').innerHTML=html+'<em>m</em>'
}
function vector(k,val,tag){
 const row=$('f'+k),len=val*4.25
 row.classList.toggle('zero',!val);row.classList.toggle('minus',val<0)
 row.style.setProperty('--shift',len+'%');row.style.setProperty('--len',Math.abs(len)+'%');row.style.setProperty('--dir',Math.sign(val)||1)
 row.querySelector('span').textContent=(tag?tag+' · ':'')+Math.abs(val)+' N'
 if(k!=='c'||mode){
  row.setAttribute('aria-valuenow',val)
  row.setAttribute('aria-valuetext',N(val))
 }
}
for(const k of ['a','b']){
 const name=k.toUpperCase(),box=$(name)
 box.innerHTML='<label id="'+k+'Label" for="turn'+k+'">'+name+' kuvveti</label><div class="group"><button class="turn" id="turn'+k+'" title="Yönü değiştir"><svg viewBox="0 0 24 24"><path d="M5 8h14l-4-4M19 16H5l4 4"/></svg><span></span></button><button class="step" id="less'+k+'" aria-label="'+name+' kuvvetini bir newton azalt">−</button><output id="value'+k+'"></output><button class="step" id="more'+k+'" aria-label="'+name+' kuvvetini bir newton artır">+</button></div>'
 $('turn'+k).onclick=()=>{if(playing)return;signs[k]*=-1;setValue(k,-s[k])}
 $('less'+k).onclick=()=>setValue(k,(Math.abs(s[k])-1)*signs[k])
 $('more'+k).onclick=()=>setValue(k,(Math.abs(s[k])+1)*signs[k])
}
function setValue(k,value){
 if(playing)return
 if(k==='c'){
  if(!mode)return
  guess=Math.max(-8,Math.min(8,value));checked=false;sync();return
 }
 s[k]=Math.max(-4,Math.min(4,value))
 if(s[k])signs[k]=Math.sign(s[k])
 s.balanced=false;resetTime();checked=false;guess=0;sync()
}
function adjust(k,x){
 const box=$('arrows').getBoundingClientRect()
 const d=(x-box.left-box.width*.5)/(.0425*box.width)
 setValue(k,Math.sign(d)*Math.round(Math.abs(d)))
}
for(const k of ['a','b','c']){
 const row=$('f'+k)
 row.onpointerdown=e=>{
  if(playing||!e.isPrimary||e.button||held!==null||k==='c'&&!mode)return
  held=e.pointerId;row.setPointerCapture(held)
  const tag=row.querySelector('span').getBoundingClientRect(),box=row.getBoundingClientRect()
  const tip=box.left+box.width*(.5+.0425*(k==='c'?guess:s[k]))
  grab=e.clientX>=tag.left&&e.clientX<=tag.right?e.clientX-tip:0
  adjust(k,e.clientX-grab)
 }
 row.onpointermove=e=>{if(held===e.pointerId&&row.hasPointerCapture(held))adjust(k,e.clientX-grab)}
 row.onlostpointercapture=()=>{held=null;grab=0}
 row.onkeydown=e=>{
  if(k==='c'&&!mode)return
  const val=k==='c'?guess:s[k],max=k==='c'?8:4
  const m={ArrowLeft:val-1,ArrowRight:val+1,ArrowUp:val+1,ArrowDown:val-1,Home:-max,End:max}
  if(Object.hasOwn(m,e.key)){e.preventDefault();setValue(k,m[e.key])}
 }
}
function sync(){
 showVehicle()
 const {net,c,sum}=Track.forces(s)
 document.body.classList.toggle('drawing',mode)
 press('lab',!mode);press('sketch',mode)
 $('v0').value=s.start;$('v0').disabled=playing||mode
 for(const k of ['a','b']){
  const v=s[k],abs=Math.abs(v),dir=signs[k]>0?'Sağa':'Sola'
  $('turn'+k).querySelector('span').textContent=dir
  $('turn'+k).setAttribute('aria-label',k.toUpperCase()+' kuvveti '+dir.toLowerCase()+'. Yönü değiştir')
  assign('value'+k,abs+' N')
  $('turn'+k).disabled=playing;$('less'+k).disabled=playing||!abs;$('more'+k).disabled=playing||abs===4
  $('f'+k).setAttribute('aria-disabled',playing)
  vector(k,v,k.toUpperCase())
 }
 $('balance').disabled=playing||!sum
 $('balance').hidden=mode;press('balance',s.balanced)
 assign('balance',s.balanced?'C’yi kaldır':'Dengeleyici ekle')
 $('arrows').classList.toggle('triple',s.balanced||mode)
 $('fc').hidden=!(s.balanced||mode)
 const row=$('fc')
 if(mode){row.tabIndex=0;row.setAttribute('role','slider');row.setAttribute('aria-valuemin','-8');row.setAttribute('aria-valuemax','8');row.setAttribute('aria-label','Bileşke çizimim')}
 else for(const attr of ['tabindex','role','aria-valuemin','aria-valuemax','aria-label','aria-valuenow','aria-valuetext'])row.removeAttribute(attr)
 vector('c',mode?guess:c,mode?'':'C')
 $('drawPanel').hidden=!mode;$('measure').hidden=mode
 assign('netLabel',mode&&!checked?'Çizimin':'Bileşke kuvvet')
 assign('net',!mode&&t<4?'?':N(mode&&!checked?guess:net))
 assign('status',!mode&&t<4?(net?'Hangi yönde?':s.start?'Hız değişir mi?':'Harekete geçer mi?'):mode&&!checked?'A ve B birlikte':net?'Dengelenmemiş':'Dengelenmiş')
 assign('guessValue',Math.abs(guess)+' N')
 if(mode){
  document.querySelectorAll('[data-step]').forEach(b=>b.disabled=guess*Number(b.dataset.step)>=8)
  assign('feedback',!checked?'Her aralık 1 N.':guess===sum?'Tam eşleşti. '+rule(s):'Çizimin '+N(guess)+'. '+rule(s))
 }
 $('zeroV').hidden=mode||Track.motion(s).stop==null
 $('timeline').style.visibility=mode?'hidden':'visible'
 $('run').querySelector('use').setAttribute('href',mode?'#pen':playing?'#pause':'#playIcon')
 $('run').querySelector('span').textContent=mode?(checked&&guess===sum?'Piste dön':'Kontrol et'):playing?'Duraklat':t===4?'Tekrar başlat':t?'Devam et':'Başlat'
 refreshReference();updateFrame()
}
function rule(o){
 const {sum}=Track.forces(o)
 if(!o.a||!o.b)return sum?'Tek kuvvetin etkisi kalır.':'İki kuvvet de sıfır.'
 return !sum?'Eşit ve zıt kuvvetler dengede.':o.a*o.b>0?'Aynı yönde büyüklükleri topla.':'Farkı bul. Büyük kuvvetin yönünü kullan.'
}
// Keep the original finish visible when changing force to reach it with a new load.
// Never use a different starting velocity as a target.
let trialLine=null
$('coast').onclick=()=>{
 if(playing||mode||Track.forces(s).net)return
 if(t>0)trialLine={...s}
 s.start=s.start?0:1;resetTime();sync()
}
let prior=null,baselineId=0
function refreshReference(){
 const k=finished?1:0
 const o=data.runs.slice(k).find(r=>r.id>baselineId&&r.start===s.start&&!sameCar(r,s))
 const target=prior&&prior.id>baselineId&&prior.start===s.start&&!sameCar(prior,s)?prior:o
 prior=target&&target.start===s.start&&!sameCar(target,s)?target:null
 const ref=$('reference')
 ref.hidden=!prior
 if(prior)ref.style.left=percent(Track.reading(prior,4).x)+'%'
}
function updateFrame(){
 const r=read(),box=$('cart'),dx=r.x*unit*trackWidth/100
 box.style.transform='translateX(calc(-50% + '+dx+'px))'
 $('needle').style.left=percent(r.x)+'%'
 const angle=dx/Math.max(cartWidth*(s.vehicle==='truck' ? .074 : .1005),1)
 for(const el of tires)el.style.transform='rotate('+angle+'rad)'
 $('time').value=active();$('time').setAttribute('aria-valuetext',fmt(t,3)+' saniye')
 assign('clock',t.toFixed(2).replace('.',',')+' s')
 assign('pos',position88(r.x));assign('speed',Math.abs(r.v)>1e-9?signed(r.v,'m/s'):'0 m/s')
 if(stamps!==Math.floor(t)||stampKey!==JSON.stringify(s)){
  stamps=Math.floor(t);stampKey=JSON.stringify(s)
  $('trail').innerHTML=Track.rows(s).slice(0,stamps+1).map(p=>'<i style="left:'+percent(p.x)+'%"></i>').join('')
 }
 const hint=t>0&&s.start&&Math.abs(r.v)<1e-9&&Track.forces(s).net?'Bu anda hız sıfır. Bileşke kuvvet sıfır mı?':mode?'A ile B’nin yerine geçecek tek kuvveti çiz.':
 prior&&t===4?'Önce '+Track.massOf(prior)+' kg · '+N(Track.forces(prior).net)+' · '+position88(Track.reading(prior,4).x)+' / Şimdi '+Track.massOf(s)+' kg · '+N(Track.forces(s).net)+' · '+position88(r.x):
 prior&&Track.forces(prior).net!==Track.forces(s).net?'Önceki konum · '+position88(Track.reading(prior,4).x):
 prior?'Halka, '+Track.massOf(prior)+' kg ile ulaştığın konum.':
 t===4?Track.summary(s)+(finished?' Sonuçlara eklendi.':''):
 playing?'Sarı noktalar birer saniye arayla bırakılıyor.':
 t?'Zamanı kaydırarak hareketi incele.':
 s.balanced?'C kuvveti, A ve B’nin bileşkesini dengeliyor.':
 !Track.forces(s).net?'Kuvvetler dengede. Araba nasıl hareket eder?':'Kuvvet oklarını sürükle.'
 const neutral=!mode&&!Track.forces(s).net
 $('coast').hidden=!neutral||playing
 if(neutral)assign('coast',s.start?'Aynı kuvvetlerle durgun başlat':'0 N · Sağa 1 m/s ile dene →')
 const match=trialLine&&!mode&&sameCar(s,trialLine)&&s.a===trialLine.a&&s.b===trialLine.b&&(s.start!==trialLine.start||s.balanced!==trialLine.balanced)
 $('pastTrail').hidden=!match
 if(match){
  const stamp=Math.floor(t)
  const line=Track.rows(trialLine).slice(0,stamp+1).map(p=>'<i style="left:'+percent(p.x)+'%"></i>').join('')
  if($('pastTrail').innerHTML!==line)$('pastTrail').innerHTML=line
 }
 assign('prompt',match&&playing?'Açık kareler önceki deneme · Sarı noktalar şimdi':hint)
 assign('learn',checked?'A ve B’nin bileşkesi '+N(Track.forces(s).sum)+'.':'Sarı noktayı sürükle veya − / + kullan.')
}
let trackWidth=0,cartWidth=0,stamps=-1,stampKey=''
const tires=document.querySelectorAll('.tire')
function resize(){
 trackWidth=$('rail').clientWidth;cartWidth=$('cart').offsetWidth
 unit=Math.min(3.34,(49-50*cartWidth/trackWidth)/12)
 $('rail').style.setProperty('--car',cartWidth+'px')
 stamps=-1
 ruler();refreshReference();updateFrame()
}
function stop(){
 cancelAnimationFrame(raf);playing=false
}
function resetTime(){stop();t=0;finished=false}
function tick(now){
 if(!playing)return
 t=Math.min(4,Math.max(0,Math.floor((now-startTime)/10)/100))
 if(t>=4){
  stop()
  data.runs.unshift({...s,signs:{...signs},id:++data.serial,draw:checked?guess:null})
  data.runs.length=Math.min(20,data.runs.length)
  pick=[0,1];finished=true;saveData();sync()
 }else{updateFrame();raf=requestAnimationFrame(tick)}
}
function changeMode(v){
 if(v===mode)return
 resetTime();mode=v
 if(mode){tries=0;s.balanced=false;guess=0;checked=false}
 sync()
}
$('sketch').onclick=()=>changeMode(true)
$('lab').onclick=()=>changeMode(false)
$('balance').onclick=()=>{if(t>0&&s.balanced)trialLine={...s};s.balanced=!s.balanced;resetTime();sync()}
$('run').onclick=()=>{
 if(mode){
  if(checked&&guess===Track.forces(s).sum){changeMode(false);return}
  if(guess!==Track.forces(s).sum&&tries++===0){assign('feedback','Oklar aynı yönde mi, zıt mı?');assign('learn','Bir kez daha çiz ve kontrol et.');return}
  checked=true;sync();return
 }
 if(playing){stop();sync();return}
 if(t===4)resetTime()
 finished=false;startTime=performance.now()-1000*t
 playing=true;sync();raf=requestAnimationFrame(tick)
}
$('zeroV').onclick=()=>{
 const at=Track.motion(s).stop
 if(mode||at==null)return
 stop();t=at;sync()
 assign('prompt',at<4?'Hız şu an sıfır. Biraz ilerlet. Araç hangi yöne gidiyor?':'Hız sıfır. Kuvvetler dengede mi?')
}
$('time').oninput=e=>{stop();t=Number(e.target.value)/100;sync()}
$('rewind').onclick=()=>{resetTime();sync()}
$('v0').onchange=e=>{s.start=Number(e.target.value);resetTime();sync()}
$('reset').onclick=()=>{prior=null;baselineId=data.serial||0;trialLine=null;resetTime();s=fresh();signs={a:1,b:-1};guess=0;checked=mode=false;sync()}
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>setValue('c',guess+Number(b.dataset.step)))
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){stop();sync()}})
function sheet(title,html){
 stop();sync();assign('title',title);$('inner').innerHTML=html
 if(!$('sheet').open)$('sheet').showModal()
 $('sheet').scrollTop=0
}
$('close').onclick=()=>$('sheet').close()
$('sheet').onclick=e=>{
 const d=$('sheet'),q=d.getBoundingClientRect()
 if(e.target===d&&(e.clientX<q.left||e.clientX>q.right||e.clientY<q.top||e.clientY>q.bottom))d.close()
}
$('info').onclick=()=>sheet('Kuvvet Pisti',$('about').innerHTML)
function record(o,idx){
 const c=Track.forces(o),path=Track.motion(o)
 return '<section><select aria-label="'+(idx+1)+'. denemeyi seç" data-pick="'+idx+'">'+data.runs.map((r,i)=>'<option value="'+i+'" '+(i===pick[idx]?'selected':'')+'>Deney '+r.id+' · '+Track.massOf(r)+' kg · '+N(Track.forces(r).net)+'</option>').join('')+'</select>'+
 '<p><b>'+description(o)+'</b><br>'+loadInfo(o)+'</p><p>A · '+N(o.a)+'<br>B · '+N(o.b)+(o.balanced?'<br>C · '+N(c.c):'')+'<br>Başlangıç · '+(o.start?signed(o.start,'m/s'):'Durgun')+'</p>'+
 '<b>'+Track.summary(o)+'</b><p>Alınan yol · '+fmt(path.length)+' m</p>'+(path.stop===null?'':'<button data-stop="'+idx+'">Durma anı · '+fmt(path.stop)+' s</button>')+(o.draw!==null?'<p>Çizimim · '+N(o.draw)+'</p>':'')+'<button data-apply="'+idx+'">Bu düzeneği kur</button></section>'
}
// Keep the investigation optional. Both trial buttons apply a real setup to the same track.
function planning(){
 const p=data.design||(data.design={which:'b',fixed:3,one:-3,two:-1,start:0,tools:'',method:'',measure:'both'})
 if(!p.car)p.car=chassis(s)
 const picklist=(label,key,items)=>'<label>'+label+'<select data-plan="'+key+'">'+items.map(([v,l])=>'<option value="'+v+'" '+(v===p[key]?'selected':'')+'>'+l+'</option>').join('')+'</select></label>'
 const forceList=Array.from({length:9},(_,i)=>[i-4,N(i-4)])
 const varied=p.which.toUpperCase(),fixed=p.which==='a'?'B':'A'
 const trial=(k,i)=>'<div>'+picklist(i+'. deneme · '+varied+' kuvveti',k,forceList)+'<p id="prediction'+k+'"></p><button data-trial="'+k+'">'+i+'. denemeyi kur</button></div>'
 return '<details id="design" '+(data.designOpen?'open':'')+'><summary>Deney tasarla</summary><p>Bir kuvveti değiştir. Aracı, yükleri, süreyi ve başlangıç hareketini iki denemede de aynı tut.</p><p><b>'+description(p.car)+'</b> · '+loadInfo(p.car)+'</p>'+(sameCar(s,p.car)?'':'<button id="useCar">Pistteki aracı ve yükü kullan</button>')+'<div class="planGrid">'+
 picklist('Değiştireceğim kuvvet','which',[['a','A kuvveti'],['b','B kuvveti']])+picklist('Sabit kuvvet · '+fixed,'fixed',forceList)+
 picklist('Başlangıç hareketi','start',[[0,'Durgun'],[-1,'Sola 1 m/s'],[1,'Sağa 1 m/s']])+picklist('Karşılaştıracağım ölçüm','measure',[['position','Konum'],['speed','Hız'],['both','Konum ve hız']])+
 trial('one',1)+trial('two',2)+'</div><p id="trialNote" aria-live="polite"></p><h3>Sınıfta nasıl sınarım?</h3><label for="tools">Hangi araçları kullanacağım?</label><textarea id="tools" maxlength="320" placeholder="Kuvvet, süre ve konum için ne seçerim?"></textarea><label for="method">Düzeneğim ve ölçüm yöntemim</label><textarea id="method" maxlength="520" placeholder="Başlangıcı nasıl işaretlerim? Ne zaman, neyi ve nasıl ölçerim?"></textarea></details>'
}
function bindDesign(){
 const p=data.design,d=$('design')
 d.ontoggle=()=>{data.designOpen=d.open;saveData()}
 for(const id of ['tools','method']){
  $(id).value=p[id]
  $(id).oninput=()=>{p[id]=$(id).value;saveData()}
 }
 if($('useCar'))$('useCar').onclick=()=>{p.car=chassis(s);data.designOpen=true;saveData();notebook()}
 const setup=k=>({...chassis(p.car),[p.which]:p[k],[p.which==='a'?'b':'a']:p.fixed,start:p.start,balanced:false})
 const match=k=>data.runs.findIndex(o=>sameCar(o,p.car)&&!o.balanced&&o.start===p.start&&o.a===setup(k).a&&o.b===setup(k).b)
 function reflect(){
  const same=p.one===p.two
  for(const btn of d.querySelectorAll('[data-trial]')){
   const k=btn.dataset.trial,i=match(k)
   assign('prediction'+k,i<0?'Henüz ölçülmedi':'Eşleşen kayıt · Deney '+data.runs[i].id)
   btn.disabled=same
   btn.onclick=()=>{
    s=setup(k);signs={a:Math.sign(s.a)||1,b:Math.sign(s.b)||-1}
    mode=false;checked=false;guess=0;resetTime();$('sheet').close();sync()
   }
  }
  const ids=['one','two'].map(match)
  const both=ids.every(i=>i!==-1)
  const balanced=Number(!Track.forces(setup('one')).net)+Number(!Track.forces(setup('two')).net)
  assign('trialNote',same?'İki deneme aynı. Bir değeri değiştir.':
   !balanced?'Her iki denemede de bileşke sıfırdan farklı. Dengeyi de sınamak için bir denemede eşit ve zıt kuvvetler seç.':
   both&&(pick[0]!==ids[0]||pick[1]!==ids[1])?'Planındaki iki deneyi tabloya almak için aşağıdaki düğmeye dokun.':both?'İki ölçüm de hazır. Aşağıdaki tabloda aynı saniyeleri karşılaştır.':'Her düzeni kurduktan sonra Başlat’a dokun. İkinci deneme için Karşılaştır’e dön.')
  if(!same&&both&&(pick[0]!==ids[0]||pick[1]!==ids[1])){
   const btn=document.createElement('button');btn.textContent='Planımdaki ölçümleri karşılaştır'
   btn.onclick=()=>{pick=ids;data.designOpen=false;saveData();notebook()}
   $('trialNote').appendChild(btn)
  }
 }
 d.querySelectorAll('[data-plan]').forEach(sel=>sel.onchange=()=>{
  const k=sel.dataset.plan
  p[k]=['which','measure'].includes(k)?sel.value:Number(sel.value)
  data.designOpen=true;saveData()
  if(k==='which'||k==='measure'){notebook();$('design').open=true}
  else reflect()
 })
 reflect()
}

function notebook(){
 const r=pick.map(i=>data.runs[i]).filter(Boolean)
 let html=planning()+'<label for="plan">Oturum planım · Tahminim ve sabit tutacağım koşullar</label><textarea id="plan" maxlength="500" placeholder="Kuvvetleri dengelersem…"></textarea>'
 if(!r.length)html+='<h3>İlk ölçümünü al</h3><p>Başlat’a dokun. Dört saniye sonunda ölçümlerin buraya gelir. Sonra tek bir değişkeni değiştirip tekrar dene.</p>'
 else {
  html+='<div class="records">'+r.map(record).join('')+(r.length<2?'<p>Aynı başlangıç hareketiyle bir kuvveti değiştir ve yeniden dene.</p>':'')+'</div>'
  const met=data.design.measure
  html+='<h3>'+(met==='both'?'Konum ve hız':met==='position'?'Konum':'Hız')+'</h3><div class="scroll"><table><thead><tr><th>Süre</th>'+r.map(o=>'<th>Deney '+o.id+'</th>').join('')+'</tr></thead><tbody>'
  for(const time of [0,1,2,3,4])html+='<tr><td>'+time+' s</td>'+r.map(o=>{const p=Track.reading(o,time);return '<td>'+(met!=='speed'?fmt(Math.abs(p.x))+' m'+(p.x<0?' solda':p.x>0?' sağda':''):'')+(met==='both'?'<br>':'')+(met!=='position'?signed(p.v,'m/s'):'')+'</td>'}).join('')+'</tr>'
  html+='</tbody></table></div>'
  if(r.length===2){
   const [x,y]=r,dx=Track.reading(x,4).x,dy=Track.reading(y,4).x
   html+='<p><b>'+(x.id===y.id?'Aynı deneyi iki kez seçtin.':x.start!==y.start?'Başlangıç hızları farklı. Kuvvetin etkisini tek başına incelemek için başlangıç hızını sabit tut.':Track.massOf(x)!==Track.massOf(y)&&(x.a!==y.a||x.b!==y.b||x.balanced!==y.balanced)?'Hem kütle hem kuvvetler değişti. Yükün etkisini görmek için kuvvetleri sabit tut.':met==='speed'?'Hızların yön ve büyüklüğünü aynı saniyelerde karşılaştır.':dx===dy?'Son konumlar eşit. Kuvvetlerin bileşkelerini karşılaştır.':'Dördüncü saniyede iki konum arasındaki fark '+fmt(Math.abs(dx-dy))+' m.')+'</b></p>'
  }
 }
 html+='<label for="note">Hangi ölçüm tahminini destekledi veya değiştirdi?</label><textarea id="note" maxlength="650" placeholder="Her saniye alınan yollara baktığımda…"></textarea><p>Son 20 deneme ve notlar bu sekmedeki oturumda tutulur.</p>'
 sheet('Karşılaştır',html)
 bindDesign()
 const pairKey=r.map(x=>x.id).sort((a,b)=>a-b).join('-')||'draft'
 data.notesByPair??={}
 $('plan').value=data.plan
 $('plan').oninput=()=>{data.plan=$('plan').value;saveData()}
 $('note').value=data.notesByPair[pairKey]||''
 $('note').oninput=()=>{data.notesByPair[pairKey]=$('note').value;saveData()}
 if(data.note){const prior=document.createElement('p');prior.textContent='Önceki oturum notu · '+data.note;$('note').after(prior)}
 $('inner').querySelectorAll('[data-pick]').forEach(b=>b.onchange=()=>{pick[+b.dataset.pick]=+b.value;notebook()})
 $('inner').querySelectorAll('[data-apply],[data-stop]').forEach(b=>b.onclick=()=>{
  const index=Number(b.dataset.apply??b.dataset.stop)
  const {a,b:v,balanced,start}=r[index]
  s={...chassis(r[index]),a,b:v,balanced,start};signs={a:Math.sign(a)||r[index].signs?.a||1,b:Math.sign(v)||r[index].signs?.b||-1};mode=checked=false;guess=0;resetTime();if(b.dataset.stop!==undefined)t=Track.motion(s).stop;$('sheet').close();sync()
 })
}
$('garage').onclick=openGarage
for(const btn of document.querySelectorAll('[data-fleet]')){
 btn.onclick=()=>{
  if(playing||s.vehicle===btn.dataset.fleet)return
  resetTime()
  Object.assign(s,{vehicle:btn.dataset.fleet,cargo:[]})
  sync()
 }
}
$('log').onclick=notebook
window.addEventListener('resize',resize)
saveData();resize();sync()


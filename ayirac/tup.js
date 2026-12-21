'use strict'
const $=id=>document.getElementById(id),R=Renk, ABC='ABC'
const art=['lahana','maviler','kirmizilar','fenol'], hands=['moruc','mavi','kirmizi','camuc']
const add=(p,tag,cls='',s='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=s;p.append(n);return n}
const pic=(p,s)=>{const n=add(p,'img');n.alt='';n.draggable=false;n.src=s+'.webp';return n}
const speak=s=>$('guide').textContent=s
const pressed=(b,v)=>b.setAttribute('aria-pressed',!!v)
const load=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))||f}catch{return f}}
const data=load('renk47',{log:[],round:0,idea:'',evidence:'',review:''})
let stored=true
function keep(){try{localStorage.setItem('renk47',JSON.stringify(data))}catch{stored=false;$('notes').title='Yalnız oturumda saklanıyor'}}
let idx=0,secret=Math.floor(Math.random()*5),round=++data.round,cups=[0,1,2].map(R.clean),armed=null,drag=null,busy=false,historyStack=[]
keep()
const tubes=[],buttons=[],nameOf=c=>R.samples[c.id]+(c.id===5?' №'+round:'')
function remember(){historyStack.push({idx,secret,round,cups:cups.map(c=>({...c}))});if(historyStack.length>20)historyStack.shift()}
function dot(parent,col){const d=add(parent,'i','dot');d.style.setProperty('--ink',R.ink[col]);return d}
function paper(n,t,col,animate){
 const p=add(n,'span','paper'+(animate?' new':''));pic(p,hands[t])
 if(col)add(p,'i').style.setProperty('--ink',R.ink[col])
 return p
}
function draw(i,animate=false){
 const n=tubes[i],c=cups[i],r=c.reading
 n.replaceChildren()
 const fluid=add(n,'span','fluid')
 if(r){
  if(R.isPaper(r.test))paper(n,r.test,r.color,animate)
  else if(r.color!=='Renksiz')add(fluid,'i','tint'+(animate?' rise':'')).style.setProperty('--ink',R.ink[r.color])
 }
 const name=add(n,'span','name')
 pic(name,'ornek'+c.id)
 add(name,'span','',ABC[i]+' · '+R.samples[c.id])
 const out=add(n,'span','read')
 if(r){dot(out,r.color);add(out,'span','',(R.isPaper(r.test)?'Uç':'Sıvı')+' · '+r.color)}
 else out.textContent=c.plan?'Tahmin hazır':'Taze örnek'
 n.setAttribute('aria-label',ABC[i]+' · '+nameOf(c)+' · '+(r?R.tests[r.test]+' '+r.color:out.textContent))
}
function mark(){
 tubes.forEach((n,i)=>{n.classList.toggle('chosen',i===idx);n.classList.toggle('ready',armed!=null)})
 for(const [k,b] of buttons.entries())pressed(b,armed===k)
 pressed($('ref'),cups.every((c,i)=>c.id===i));pressed($('mix'),cups.every(c=>c.id===5))
 $('notes').querySelector('b').textContent=data.log.length
 $('undo').disabled=!historyStack.length||busy
}
function render(s){armed=null;tubes.forEach((n,i)=>draw(i));mark();speak(s)}
function shelf(open){$('drawer').hidden=!open;$('shelf').setAttribute('aria-expanded',open)}
function block(){return busy||drag}
function select(i){
 if(block())return
 idx=i
 if(armed!=null)return apply(armed,i)
 shelf(false);mark()
 const c=cups[i]
 speak(c.reading?nameOf(c)+' · '+R.tests[c.reading.test]+' · '+c.reading.color+'. Sonraki testte taze örnek alınır.':nameOf(c)+' için bir ayıraç seç. Sonra tüpe dokun.')
}
for(let i=0;i<3;i++){
 const n=add($('rack'),'button','tube');n.style.setProperty('--x',[28.5,50,71.4][i]+'%')
 n.onclick=()=>select(i);tubes.push(n)
}
function over(x,y){
 let hit=-1
 tubes.forEach((n,i)=>{const r=n.getBoundingClientRect()
 if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)hit=i
 n.classList.toggle('target',hit===i)})
 return hit
}
function equip(b,id){
 buttons.push(b)
 const icon=id<4?hands[id]:'ornek'+(id-4),title=id<4?R.tests[id]:R.samples[id-4]
 let skip=false
 b.onpointerdown=e=>{
  if(block()||e.button!==0)return
  skip=false;drag={x:e.clientX,y:e.clientY,p:e.pointerId};b.setPointerCapture(e.pointerId)
 }
 b.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.p)return
  if(!drag.img&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){
   drag.img=pic(document.body,icon);drag.img.id='floating';skip=true;armed=id;mark()
   if(id>=4)$('drawer').style.opacity='.24'
  }
  if(!drag.img)return
  drag.img.style.left=e.clientX+'px';drag.img.style.top=e.clientY+'px'
  over(e.clientX,e.clientY)
 }
 b.onpointercancel=b.onlostpointercapture=b.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.p)return
  const moved=!!drag.img
  drag.img?.remove();drag=null;$('drawer').style.opacity=''
  if(!moved)return
  const i=e.type==='pointerup'?over(e.clientX,e.clientY):-1;over(-1,-1);shelf(false)
  if(i>=0)apply(id,i)
  else{armed=null;mark();speak('Bir tüpün üzerine bırak. Dilersen araca ve tüpe sırayla dokun.')}
 }
 b.onclick=e=>{
  if(block()||(skip&&e.detail)){skip=false;return}
  armed=armed===id?null:id;shelf(false);mark()
  speak(armed==null?'Bir araç seç.':title+' hazır. Hangi tüpte deneyeceksin?')
 }
}
R.tests.forEach((t,i)=>{
 const b=add($('tools'),'button')
 pic(b,art[i]);add(b,'span','',t);equip(b,i)
 add($('key'),'p','',t+' · '+R.colors[i].map((v,j)=>R.label[j]+' → '+v).join(' / '))
})
R.samples.forEach((s,i)=>{
 const b=add($('drawer'),'button');pic(b,'ornek'+i);add(b,'span','',s);equip(b,4+i)
})
const share=add($('drawer'),'button','','Üçüne paylaştır')
share.onclick=()=>{if(block())return;remember();shelf(false);cups=cups.map(()=>R.clean(cups[idx].id));render('Seçtiğin örnekten üç taze pay aldın. Farklı ayıraçlar dene.')}
$('shelf').onclick=()=>{if(block())return;armed=null;mark();shelf($('drawer').hidden);if(!$('drawer').hidden)speak('Şişeyi tüpe götür veya seçtiğin tüpteki örneği üçüne paylaştır.')}
const move=(n,frames,ms,easing='ease-in-out')=>n.animate(frames,{duration:ms,easing,fill:'forwards'}).finished.catch(()=>{})
async function apply(t,i){
 if(block())return
 shelf(false);remember();idx=i;armed=null;busy=true;mark()
 const c=cups[i],n=tubes[i]
 try{
  if(t>=4){
   cups[i]=R.clean(t-4);draw(i)
   await move(n.querySelector('.fluid'),[{transform:'scaleY(.02)',transformOrigin:'bottom'},{transform:'scaleY(1)',transformOrigin:'bottom'}],420)
   speak(nameOf(cups[i])+' hazır. Şimdi ayıracı tüpe götür.');return
  }
  if(c.reading){
   speak('Aynı sıvıdan yeni bir pay alınıyor.')
   await move(n.querySelector('.fluid'),[{opacity:1},{opacity:0}],210)
   c.reading=null;draw(i)
   await move(n.querySelector('.fluid'),[{opacity:0},{opacity:1}],200)
  }
  const r=R.makeReading(c,t,secret,nameOf(c),ABC[i])
  speak(R.isPaper(t)?'Kâğıdın ıslanan ucuna bak.':'Damlanın sıvıya değdiği anı izle.')
  n.querySelector('.name').style.visibility='hidden'
  if(R.isPaper(t)){
   const p=paper(n,t)
   await move(p,[{transform:'translateY(-82%) rotate(8deg)'},{transform:'translateY(-24.5%) rotate(4deg)'}],490)
   cups[i]=R.withObservation(c,r);draw(i,true)
   const q=n.querySelector('.paper')
   await move(q,[{transform:'translateY(-24.5%) rotate(4deg)'},{transform:'rotate(4deg)'}],205)
  }else{
   const p=add(n,'span','pipette');pic(p,hands[t])
   await move(p,[{transform:'translateY(-80%) rotate(13deg)'},{transform:'translateY(0) rotate(0)'}],380)
   const d=add(n,'i','drop');d.style.setProperty('--drop',t===0?'#711881':'#daf4ff')
   await move(d,[{top:'36%'},{top:'55.5%'}],410,'ease-in')
   d.remove();p.remove();cups[i]=R.withObservation(c,r);draw(i,true)
   await move(n.querySelector('.read'),[{opacity:0,offset:0},{opacity:0,offset:.73},{opacity:1}],790)
  }
  data.log.unshift([r]);keep()
  speak(ABC[i]+' · '+R.tests[t]+'. '+(R.isPaper(t)?'Kâğıdın ucu ':'Sıvı ')+r.color.toLocaleLowerCase('tr')+'. '+(stored?'Deftere eklendi.':'Bu oturumda saklandı.'))
 }finally{busy=false;mark()}
}
function set(ids,message){
 if(block())return
 remember();idx=0;shelf(false);cups=ids.map(R.clean);render(message)
}
$('ref').onclick=()=>set([0,1,2],'Üç farklı sıvıda aynı ayıracı dene.')
$('mix').onclick=()=>{
 if(block())return
 set([5,5,5],'Aynı gizli sıvıdan üç pay. Tek ayıraç yetmezse diğerini dene.')
 secret=(secret+1+Math.floor(Math.random()*4))%5;round=++data.round;keep();tubes.forEach((n,i)=>draw(i))
}
$('clean').onclick=()=>set(cups.map(c=>c.id),'Tüpler yenilendi. Gözlemlerin defterde duruyor.')
$('undo').onclick=()=>{if(block()||!historyStack.length)return;({idx,secret,round,cups}=historyStack.pop());shelf(false);render('Tezgâh önceki hâline döndü. Kayıtların korundu.')}
function modal(id,title){
 $('heading').textContent=title
 for(const key of ['plan','journal','manual'])$(key).hidden=key!==id
 shelf(false);$('sheet').showModal();$('sheet').scrollTop=0
}
$('close').onclick=()=>$('sheet').close()
$('help').onclick=()=>{if(!block())modal('manual','Deneyi keşfet')}
for(const [k,l] of Object.entries({reagent:R.tests,guess:['Belirsiz',...R.label],expect:['Seç',...Object.keys(R.ink)]}))l.forEach(v=>add($(k),'option','',v))
for(const k of ['idea','evidence','review']){
 $(k).value=data[k]||'';$(k).oninput=()=>{data[k]=$(k).value;keep()}
}
function plan(i){
 idx=i;mark();const c=cups[i],p=c.plan
 ;[...$('which').children].forEach((b,j)=>pressed(b,j===i))
 $('reagent').selectedIndex=armed!=null&&armed<4?armed:p?.test??0
 $('guess').value=p?.guess||'Belirsiz';$('expect').value=p?.expect||'Seç'
}
$('prediction').onclick=()=>{
 if(block())return
 $('which').replaceChildren()
 cups.forEach((c,i)=>add($('which'),'button','',ABC[i]+' · '+nameOf(c)).onclick=()=>plan(i))
 plan(idx);modal('plan','Sonraki denemem')
}
$('commit').onclick=()=>{
 const c=cups[idx],test=$('reagent').selectedIndex
 c.plan={test,guess:$('guess').value,expect:$('expect').value,why:$('idea').value}
 data.plans??=[];data.plans.unshift({...c.plan,name:nameOf(c),tube:ABC[idx]});keep()
 $('sheet').close();armed=test;draw(idx);mark()
 speak('Tahmin kaydedildi. '+R.tests[test]+' ile '+ABC[idx]+' tüpüne dokun.')
}
function book(focus){
 if(block())return
 const log=$('history'),ev=$('evidenceList');ev.replaceChildren();log.replaceChildren()
 const rows=data.log.flat(),active=new Set(cups.map(nameOf))
 if(!rows.length)add(ev,'p','','İlk testini yap. Sonuçlar buraya kendiliğinden gelecek.')
 for(const m of active){
  const rs=rows.filter(x=>x.name===m)
  if(!rs.length)continue
  const unique=[...new Map(rs.map(r=>[r.test,r])).values()],answers=R.options(unique)
  add(ev,'h3','',m)
  for(const r of unique){
   const line=add(ev,'p');dot(line,r.color);add(line,'span','',' '+R.tests[r.test]+' · '+r.color)
  }
  add(ev,'p','',answers.length===1?'Bu örneklerde kanıtın desteklediği sınıf · '+R.label[answers[0]]:'Hâlâ '+answers.map(a=>R.label[a]).join(' veya ')+' olabilir. Başka hangi test ayırt eder?')
 }
 add(log,'h3','','Gözlemlerim')
 for(const r of rows){
  const n=add(log,'div','record')
  add(n,'b','',r.tube+' · '+r.name+' · '+R.tests[r.test]+'  ');dot(n,r.color);add(n,'strong','',' '+r.color)
  if(r.guess!=='–'||r.expect!=='–')add(n,'p','','Önceki tahminim · '+r.guess+' / '+r.expect+(r.why?' · '+r.why:''))
 }
 if(data.plans?.length){
  const a=add(log,'details');add(a,'summary','','Önceki tahminler')
  for(const r of data.plans)add(a,'p','',r.name+' · '+R.tests[r.test]+' · '+r.guess+' / '+r.expect+' '+r.why)
 }
 for(const r of load('twin-lab-3-ayirac',[]))add(log,'p','',[r.params,r.observation,r.note].join(' '))
 modal('journal',focus?'Kanıtları karşılaştır':'Gözlem defterim')
 if(!focus&&rows.length)log.scrollIntoView({block:'start'})
}
$('notes').onclick=()=>book(false);$('look').onclick=()=>book(true)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!block()&&!$('sheet').open){shelf(false);armed=null;mark();speak('Yeni bir araç seçebilirsin.')}})
render('Mor lahanayı bir tüpe sürükle. Diğer ikisinde de aynı renk çıkar mı?')

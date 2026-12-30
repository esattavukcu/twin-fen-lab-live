'use strict'
const g=id=>document.getElementById(id),el=t=>document.createElement(t),txt=(id,v)=>g(id).textContent=v
function attrs(e,o){for(const k in o)e.setAttribute(k,o[k]);return e}
function visible(id,on){g(id).setAttribute('visibility',on?'visible':'hidden')}
function active(id,on){g(id).setAttribute('aria-pressed',!!on)}
function add(where,t,o){const n=attrs(document.createElementNS('http://www.w3.org/2000/svg',t),o);g(where).append(n)}
function stroke(x,y,u,v,virtual=false){
 const d={x1:x,y1:y,x2:u,y2:v,stroke:virtual?'#6bf0e3':'#ffdb76','stroke-width':virtual?2:3.2}
 if(virtual)d['stroke-dasharray']='9 8'
 else add('paths','line',{...d,'stroke-width':9,opacity:.14})
 add('paths','line',d)
 if(!virtual){
  const a=x+(u-x)*.43,b=y+(v-y)*.43
  add('paths','path',{d:'M-7 -6L8 0L-7 6Z',fill:'#ffe69c',transform:'translate('+a+' '+b+') rotate('+Math.atan2(v-y,u-x)*180/Math.PI+')'})
 }
}
let marker=null
g('mark').onclick=()=>{marker={x:s.x,y:s.y,z:s.z,f:s.f};paint('Sarı halkayı iki mercekle ve merceksiz incele.')}
g('jump').onclick=()=>{if(marker)set(marker,'İşaretli nokta, yükseklik ve eğrilik geri geldi. Mercek seçimin aynı kaldı.')}
const names=['Kalın kenarlı','Merceksiz','İnce kenarlı'],targets=[[225,278],[411,251],[856,199]]
function where(s){return s.x<385?'Yaprak':s.x<700?'Kelebek':'Tüy'}
function get(k){try{return JSON.parse(localStorage.getItem(k))||[]}catch{return []}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{txt('hint','Bu oturumda ölçümler geçici olarak tutuluyor.')}}
const key='twin-odak-39',memo=get(key+'-note')
const visited=new Set()
let s=Lens.fresh(),rows=get(key),history=[],mystery=false,drag=null
g('explanation').value=typeof memo==='string'?memo:''
g('explanation').oninput=()=>put(key+'-note',g('explanation').value)
const span=o=>Number((2*Math.abs(Lens.rays(o)[0].y)).toFixed(2)).toLocaleString('tr-TR')+' cm'
function matches(o){return o.mode&&o.show&&['type','f','n','width'].every(k=>o[k]===s[k])}
function plate(){
 const X=512,Y=270,K=12
 g('imprint').replaceChildren()
 g('targetRing').replaceChildren()
 if(s.goal&&!mystery){
  add('targetRing','circle',{cx:X+s.goal*K,cy:Y,r:13,fill:'none',stroke:s.show&&s.screen===s.goal&&s.f===s.goal&&s.type===1?'#8effcf':'#ff98d2','stroke-width':4})
 }
 const prev=!mystery&&s.show&&[...rows].reverse().find(o=>matches(o)&&o.screen!==s.screen)
 if(prev)for(const {y} of Lens.rays(prev))add('imprint','circle',{cx:X+prev.screen*K-3,cy:Y+y*K,r:8,fill:'none',stroke:'#a4fff0','stroke-width':3})
 attrs(g('measureBeam'),{x:Math.max(300,X+s.screen*K-10),'text-anchor':'end',y:67});txt('measureBeam',s.show?'Perdedeki açıklık '+span(s)+(prev?'   ○ '+prev.screen+' cm’deki iz · '+span(prev):''):'')
 g('paths').replaceChildren();g('hits').replaceChildren()
 const wide=18+(40-s.f)*.95
 const edge=s.type===1?5:wide,ctrl=s.type===1?2*wide-5:16-wide
 attrs(g('profile'),{transform:'translate(512 270)',d:mystery?'M-46 -144H46V144H-46Z':'M-'+edge+' -144Q'+(-ctrl)+' 0 '+(-edge)+' 144H'+edge+'Q'+ctrl+' 0 '+edge+' -144Z',fill:mystery?'#33495c':'url(#glass)'})
 visible('profile',s.type!==0);visible('screen',s.show);attrs(g('screen'),{transform:'translate('+(X+s.screen*K)+' 0)'})
 for(const {h,end,y} of Lens.rays(s)){
  const a=Y+h*K,b=Y+y*K,x=X+end*K
  if(s.extensions&&s.type===-1&&h)stroke(X,a,X-s.f*K,Y,true)
  stroke(77,a,X,a);stroke(X,a,x,b)
  if(s.show)add('hits','circle',{cx:x-3,cy:b,r:16,fill:'url(#hot)'})
 }
}
g('catch').onclick=()=>{
 const goal=s.goal===18?26:s.goal===26?36:s.goal===36?null:18
 set(goal?{goal,show:true,type:1,extensions:false}:{goal:null})
}
function paint(msg){
 const isLight=!!s.mode
 if(mystery)visited.add(isLight)
 for(const id of ['convex','concave'])g(id).disabled=mystery&&!visited.has(true)&&visited.size<2
 visible('light',isLight);g('light').style.display=isLight?'':'none';visible('samples',!isLight)
 g('study').hidden=isLight;g('beam').hidden=!isLight
 g('stage').style.background=isLight?'#102439':'#f5eede'
 if(isLight)plate()
 else{
  g('jump').disabled=!marker
  txt('jump',marker?'İşarete dön · '+marker.z+' cm':'İşarete dön')
  g('pointOnly11').hidden=!marker
  attrs(g('pointMark'),{transform:'translate('+(marker||s).x+' '+(marker||s).y+')'})
  visible('optic',s.type!==0)
  attrs(g('optic'),{transform:'translate('+s.x+' '+s.y+')'})
  attrs(g('view'),{transform:'scale('+Lens.angular(s)+') translate('+(-s.x)+' '+(-s.y)+')'})
  for(let i=0;i<3;i++)active('target'+i,where(s)===['Yaprak','Kelebek','Tüy'][i])
 }
 active('closeup',!isLight);active('rays',isLight)
 for(const [id,t] of [['none',0],['convex',1],['concave',-1]])active(id,!mystery&&s.type===t)
 active('mystery',mystery);active('show',s.show);active('extensions',s.extensions&&s.type===-1)
 g('none').disabled=mystery;g('extensions').disabled=s.type!==-1||mystery
 txt('mystery',mystery?'Gizemi bitir':'Gizemli mercek')
 txt('raysN',s.n+' ışın');txt('spread',s.width===3?'Demeti daralt':'Demeti genişlet')
 txt('depthTitle',isLight?'Perde uzaklığı':'Örnekten yükseklik')
 const slider=g('depth');slider.min=isLight?6:0;slider.max=isLight?41:12;slider.value=isLight?s.screen:s.z;slider.disabled=isLight?!s.show:!s.type
 g('power').disabled=!s.type;g('power').value=40-s.f
 txt('depthValue',slider.disabled?'—':slider.value+' cm')
 txt('curve',!s.type?'—':s.f<22?'Fazla':s.f<32?'Orta':'Az')
 txt('boundary',isLight?'Havada ideal ince mercek. Işığın yönünü sarı oklar gösterir.':'Yakın örnek · Merceği kaldırırken gözün örneğe uzaklığı sabit kalır.')
 txt('hint',msg||(mystery?'Işın masasında demetin çıkışına bak. Sonra alttan mercek türünü seç.':isLight?s.type===-1&&s.extensions?'Turkuaz kesikler ışınların geriye uzantılarıdır.':s.show?'Diğer merceği tak. Işınlara ne oldu?':'Perde yokken ışınların nasıl ilerlediğine bak.':'Merceği sürükle. Aynı ayrıntıyı iki mercekten incele.'))
 g('catch').hidden=mystery
 txt('catch',!s.goal?'Odak avı':s.goal===36?'Avı bitir':'Yeni hedef')
 if(s.goal&&isLight&&!mystery)txt('hint',!s.show?'Perdeyi aç.':s.screen!==s.goal?'Perdeyi pembe halkaya götür · '+s.goal+' cm':s.type===1&&s.f===s.goal?'Işınlar hedefte birleşti. Demeti genişletirsen ne olur?':'Tüm ışınları halkanın merkezinde birleştir. Merceği ve eğriliğini dene.')
 txt('count',rows.length);g('undo').disabled=!history.length;g('record').disabled=mystery
}
function save(){history.push({s:{...s},mystery,marker});if(history.length>100)history.shift()}
function set(o,feedback){save();Object.assign(s,o);paint(feedback)}
g('closeup').onclick=()=>set({mode:0});g('rays').onclick=()=>set({mode:1})
for(let i=0;i<3;i++)g('target'+i).onclick=()=>set({x:targets[i][0],y:targets[i][1]})
for(const [id,type] of [['none',0],['convex',1],['concave',-1]])g(id).onclick=()=>{
 if(mystery){
  if(type!==s.type)return txt('hint','Bir daha dene. Paralel ışınların birbirine yaklaşıp yaklaşmadığını incele.')
  save();mystery=false;paint(names[type+1]+' mercek. '+Lens.result(s));return
 }
 set({type,extensions:false})
}
g('mystery').onclick=()=>{
 save();mystery=!mystery
 if(mystery){visited.clear();s.goal=null;s.type=Math.random()<.5?-1:1;s.z=9;s.extensions=false}
 paint()
}
for(const id of ['depth','power']){
 const slider=g(id)
 let started=false
 slider.oninput=()=>{
  if(!started){save();started=true}
  if(id==='depth')s[s.mode?'screen':'z']=Number(slider.value)
  else s.f=40-Number(slider.value)
  paint(id==='power'&&s.mode&&s.type===1&&!mystery?'Perdeyi ışınların birleştiği yere taşı. Odak kaç cm’de?':undefined)
 }
 slider.onchange=slider.onblur=()=>started=false
}
g('extensions').onclick=()=>set({extensions:!s.extensions})
g('show').onclick=()=>set({show:!s.show});g('raysN').onclick=()=>set({n:s.n===3?5:3},mystery||s.type!==1?undefined:'Sayı değişti. Işınların birleştiği yere bak. Şimdi yalnız eğriliği değiştir.')
g('spread').onclick=()=>set({width:s.width===3?1.5:3},mystery||s.type!==1?undefined:'Demetin genişliğini sabit tut. Eğriliği değiştirip perdeyi odağa taşı.')
g('undo').onclick=()=>{const prev=history.pop();drag=null;s=prev.s;mystery=prev.mystery;marker=prev.marker;paint()}
g('reset').onclick=()=>{save();s=Lens.fresh();marker=null;drag=null;mystery=false;paint()}
const field=g('field')
function position(e){
 const r=field.getBoundingClientRect(),x=(e.clientX-r.left)*1080/r.width,y=(e.clientY-r.top)*540/r.height
 if(s.mode){s.show=true;s.screen=Math.min(41,Math.max(6,Math.round((x-512)/12)))}
 else{s.x=Math.round(Math.max(118,Math.min(x,962)));s.y=Math.round(Math.max(116,Math.min(y,424)))}
 paint()
}
field.onpointerdown=e=>{if(drag!==null||e.button!==0)return;field.setPointerCapture(e.pointerId);save();drag=e.pointerId;position(e)}
field.onpointermove=e=>{if(drag===e.pointerId)position(e)}
field.onpointerup=field.onpointercancel=field.onlostpointercapture=e=>{if(drag===e.pointerId)drag=null}
g('help').onclick=()=>g('guide').showModal()
const settings=o=>!o.type&&!o.mode?'Çıplak göz':o.mode?(o.n+' ışın · '+(o.show?'Perde '+o.screen+' cm':'Perdesiz')+' · '+(2*o.width)+' cm demet'):where(o)+' · '+o.z+' cm yükseklik'
g('record').onclick=()=>{
 if(mystery)return
 const linked=!s.mode?[...rows].reverse().filter(matches).filter((r,i,a)=>i===a.findIndex(o=>o.screen===r.screen)).slice(0,2).map(o=>o.screen+' cm → '+span(o)).join(' · '):''
 rows.push({...s,linked});paint(Lens.result(s)+' · Deftere eklendi.');put(key,rows)
}
function table(){
 const list=g('records');list.replaceChildren()
 let close=false,light=false
 for(const a of rows)if(a.type===1&&rows.some(b=>b.type===-1&&b.mode===a.mode&&b.f===a.f&&(a.mode?b.show===a.show&&(!b.show||a.screen===b.screen)&&a.n===b.n&&a.width===b.width:a.x===b.x&&a.y===b.y&&a.z===b.z&&a.z>0))){
  if(a.mode)light=true;else close=true
 }
 const current=rows[rows.length-1]
 const scans=current?.mode&&current.show?rows.filter(r=>r.mode&&r.show&&['type','f','width','n'].every(k=>r[k]===current[k])):[]
 const stops=[...new Map(scans.map(r=>[r.screen,r])).values()].sort((a,b)=>a.screen-b.screen)
 let message=''
 if(stops.length>=2){
  const sweep=stops.map(r=>r.screen+' cm’de '+span(r)).join(' · ')
  const q=current.type===1?(stops.some(r=>r.screen===r.f)?'Noktalar nerede birleşti? Perdeyi daha uzağa taşı.':'Noktaların birleştiği yeri bulabilir misin?'):current.type===-1?'Perde uzaklaştıkça aralık ne oldu?':'Perdeyi kaydırınca aralık değişti mi?'
  message='Yalnız perdeyi taşıdın. Dış ışınların aralığı '+sweep+'. '+q
 }
 txt('pairs',message?message+(close&&light?' İki masada da mercek çiftin var.':''):close&&light?'İki masada da karşılaştırılabilir kayıtların var.':!close?'Aynı noktada ve aynı yükseklikte yalnızca merceği değiştirip iki gözlem al.':'Işık masasında diğer ayarları koruyarak iki merceği karşılaştır.')
 for(const o of [...rows].reverse()){
  const div=el('div'),show=el('button'),del=el('button')
  div.className='entry';show.textContent=names[o.type+1]+' · '+settings(o)+' · '+Lens.result(o)+(o.mode&&o.show?' · Aralık '+span(o):o.linked?' · Perde izleri '+o.linked:'')
  if(o.mode&&o.show){
   const mini=document.createElementNS('http://www.w3.org/2000/svg','svg')
   attrs(mini,{viewBox:'0 0 170 94',width:170,height:94,role:'img','aria-label':'Perde '+o.screen+' cm, dış ışınların aralığı '+span(o)})
   mini.style.cssText='display:block;margin:auto;max-width:100%;background:#0a1830;border-radius:10px'
   const x=24+o.screen*3.2
   const draw=(x1,y1,x2,y2,stroke,w)=>{
     const line=document.createElementNS(mini.namespaceURI,'line')
     mini.append(attrs(line,{x1,y1,x2,y2,stroke,'stroke-width':w}))
   }
   if(o.type)draw(24,22,24,72,'#78e1fa',4)
   draw(x,4,x,90,'#aec9de',3)
   for(const r of Lens.rays(o)){draw(3,47-r.h*3.2,24,47-r.h*3.2,'#ffd075',1.6);draw(24,47-r.h*3.2,x,47-r.y*3.2,'#ffd075',1.6)}
   show.prepend(mini)
  }
  show.onclick=()=>{save();s={...o};mystery=false;paint();g('book').close()}
  del.textContent='Sil';del.onclick=()=>{rows=rows.filter(r=>r!==o);put(key,rows);const isLight=!!s.mode;g('catch').hidden=mystery
 txt('catch',!s.goal?'Odak avı':s.goal===36?'Avı bitir':'Yeni hedef')
 if(s.goal&&isLight&&!mystery)txt('hint',!s.show?'Perdeyi aç.':s.screen!==s.goal?'Perdeyi pembe halkaya götür · '+s.goal+' cm':s.type===1&&s.f===s.goal?'Işınlar hedefte birleşti. Demeti genişletirsen ne olur?':'Tüm ışınları halkanın merkezinde birleştir. Merceği ve eğriliğini dene.')
 txt('count',rows.length);table()}
  div.append(show,del);list.append(div)
 }
 for(const o of get('twin-lab-3-mercek')){const p=el('p');p.textContent=['Önceki defter',o.params,o.observation,o.note].filter(Boolean).join(' · ');list.append(p)}
}
g('notes').onclick=()=>{table();g('book').showModal()}
paint()

g('pointOnly11').onclick=()=>{if(marker)set({x:marker.x,y:marker.y})}
window.readPair11=()=>[
 mystery?'Gizemli mercek':names[s.type+1],
 s.mode?settings(s):where(s)+' ('+s.x+', '+s.y+')'+(s.type?' · '+s.z+' cm':''),
 s.type&&!mystery?'Odak uzaklığı '+s.f+' cm':'',
 s.mode?(s.show?'Açıklık '+span(s):''):Lens.angular(s).toLocaleString('tr-TR',{maximumFractionDigits:2})+'×'
].filter(Boolean).join(' · ')

'use strict'
const g=id=>document.getElementById(id),el=t=>document.createElement(t),txt=(id,t)=>g(id).textContent=t
function attrs(e,o){for(const k in o)e.setAttribute(k,o[k]);return e}
function add(id,t,o,label){const e=attrs(document.createElementNS('http://www.w3.org/2000/svg',t),o);if(label)e.textContent=label;g(id).append(e)}
const px=x=>150+100*x,py=y=>500-100*y
const num=n=>(Math.round(n*100)/100||0).toLocaleString('tr-TR'),dir=(x,y)=>x>0?'→':x<0?'←':y>0?'↑':y<0?'↓':''
const line=(x1,y1,x2,y2)=>({x1,y1,x2,y2,stroke:'#ffffff','stroke-dasharray':'6 6','stroke-width':2,opacity:.74})
const lettering={'font-size':22,'font-weight':800,fill:'white',stroke:'#152841','stroke-width':6,'paint-order':'stroke','text-anchor':'middle'}
for(let i=0;i<=8;i++){add('grid','line',line(px(i),130,px(i),500));add('grid','text',{...lettering,x:px(i),y:551},i+' m')}
for(let i=1;i<=3;i++){add('grid','line',line(90,py(i),1010,py(i)));add('grid','text',{...lettering,x:51,y:py(i)+7},i+' m')}
for(let i=0;i<=16;i++)for(let j=0;j<=6;j++)add('grid','circle',{cx:px(i/2),cy:py(j/2),r:3,fill:'#203646',opacity:.56})
function arrow(x,y,u,v,color){
 const L=Math.hypot(u,v)
 if(!L)return
 const h=Math.min(16,L*.42),w=h*.66
 add('vectors','path',{transform:'translate('+x+' '+y+') rotate('+Math.atan2(v,u)*180/Math.PI+')',d:'M0 -4H'+(L-h)+'V-'+w+'L'+L+' 0L'+(L-h)+' '+w+'V4H0Z',fill:color,stroke:'#0b2136','stroke-width':2.2,'stroke-linejoin':'round'})
}
const key='twin-hangar-38'
function read(k){try{return JSON.parse(localStorage.getItem(k))||[]}catch{return []}}
function store(k,value){try{localStorage.setItem(k,JSON.stringify(value))}catch{txt('status','Tarayıcı yalnızca geçici kayıt tutabiliyor.')}}
let dest=null
g('ship').onclick=()=>{
 dest=!dest?[6,2]:dest[0]===6?[4,1]:null
 ready()
}
function delivery(){
 const group=g('route');group.replaceChildren()
 attrs(g('dock'),{visibility:dest?'visible':'hidden',transform:dest?'translate('+px(dest[0])+' '+py(s.pull?0:dest[1])+')':''})
 txt('ship',!dest?'Teslim noktası':dest[0]===6?'Diğer hedef':'Hedefi kaldır')
 if(!dest)return
 for(const m of slip)add('route','line',{x1:px(m.s.x),y1:py(m.s.y),x2:px(m.s.x+m.a),y2:py(m.s.y+m.b),stroke:'#76ffe1','stroke-width':5,'stroke-dasharray':'10 7'})
 const y=s.pull?0:dest[1],distance=slip.reduce((u,z)=>u+z.length,0)
 txt('status',distance>0&&s.x===dest[0]&&s.y===y?'Teslim edildi · Yol '+num(distance)+' m · '+(s.pull?'Çekiş':'Vinç')+' işi '+num(sum())+' J':'Hedef · '+dest[0]+' m konum, '+y+' m yükseklik · Yol '+num(distance)+' m')
}
let slip=[];const sum=()=>slip.reduce((a,b)=>a+b.work,0)
let s=Vinc.start(),moves=[],now=null,trace=null,elapsed=0,raf=0,drag=null,showOthers=false
let rows=read(key),selected=[],memo=read(key+'-note')
g('note').value=typeof memo==='string'?memo:''
g('note').oninput=()=>store(key+'-note',g('note').value)
const stay=()=>Vinc.plan(s,s.x,s.y)
window.readPair11=()=>['name','mass','force','delta','which','work'].map(k=>g(k).textContent).join(' · ')
function scene(m,t,preview=false){
 const f=Vinc.frame(m,t),o=m.s,item=Vinc.goods[o.id],x=px(f.x),y=py(f.y),x0=px(o.x),y0=py(o.y)
 attrs(g('load'),{href:item.url,width:item.w,height:item.h,x:x-item.w/2,y:y-item.h})
 attrs(g('shadow'),{cx:x,opacity:.38-f.y*.085})
 attrs(g('ghost'),{href:item.url,width:item.w,height:item.h,x:x0-item.w/2,y:y0-item.h,opacity:preview?.5:0})
 attrs(g('hoist'),{transform:'translate('+x+' 0)',visibility:o.pull?'hidden':'visible'})
 const hook='M0 37V'+(y-124)+'L-32 '+(y-item.h+16)+'M0 '+(y-124)+'L32 '+(y-item.h+16)
 attrs(g('clasp'),{transform:'translate(0 '+(y-124)+')'})
 attrs(g('cable'),{d:hook});attrs(g('shine'),{d:hook})
 attrs(g('rope'),{d:o.pull?'M'+x+' '+(y-47)+'H'+(m.fx>0?1100:0):''})
 attrs(g('origin'),{cx:x0,cy:y0});attrs(g('track'),{d:'M'+x0+' '+y0+'L'+x+' '+y})
 g('vectors').replaceChildren()
 if(m.a)arrow(x0,y-131,f.dx*100,0,'#60ffde')
 if(m.b)arrow(x-84,y0,0,-100*f.dy,'#60ffde')
 const sign11=showOthers?-1:1
 if(showOthers&&!o.pull)arrow(x,Math.min(y-48,555-3*m.fy),0,3*m.fy,'#ffd361')
 else arrow(x,y-48,sign11*3*m.fx,-sign11*3*m.fy,'#ffd361')
 txt('name',item.name);txt('mass',item.m+' kg')
 txt('force',Math.abs(m.fx||m.fy)+' N '+dir(sign11*m.fx,sign11*m.fy))
 txt('delta',num(f.length)+' m '+dir(f.dx,f.dy))
 txt('which',(preview?'Öngörü · ':'')+(showOthers?(o.pull?'Direncin işi':'Ağırlığın işi'):(o.pull?'Çekme kuvvetinin işi':'Vinç · Bu adımın işi')))
 txt('work',(!trace&&!now&&!preview)?'—':num(showOthers?(o.pull?f.drag:f.gravity):f.W)+' J')
 if(showOthers){
  txt('detail',!f.length?'':(o.pull?'Çekme':'Vinç')+' '+num(f.W)+' J · Net iş '+num(f.W+(o.pull?f.drag:f.gravity))+' J')
  return
 }
 txt('detail',m.b<0?'Kuvvet yukarı, hareket aşağı.':!f.length?'':!f.W?'Kuvvetle hareket hangi yönlerde?':t===1?Math.abs(m.fx||m.fy)+' N × '+num(f.length)+' m = '+num(f.W)+' J':'Hareketi izle.')
}
function controls(){
 const busy=!!now||!!drag
 g('lifts').hidden=s.pull
 g('shortLift').disabled=busy||s.pull||s.y>2
 g('longLift').disabled=busy||s.pull||s.y>1
 for(const id of ['ship','crane','winch','item0','item1','item2','hold','notes','help','receipt'])g(id).disabled=busy
 g('crane').setAttribute('aria-pressed',!s.pull);g('winch').setAttribute('aria-pressed',s.pull)
 for(let i=0;i<3;i++)g('item'+i).setAttribute('aria-pressed',s.id===i)
 hall.setAttribute('aria-label',s.pull?'Yükü sağa veya sola çek.':'Yükü kaldır, sağa veya sola taşı, indir.');g('set').hidden=!s.pull;txt('resist',s.force+' N direnç')
 g('minus').disabled=busy||s.force===5;g('plus').disabled=busy||s.force===20
 g('up').disabled=busy||s.pull||s.y>=3;g('down').disabled=busy||s.pull||!s.y
 g('left').disabled=busy||(!s.pull&&!s.y)||s.x<=0;g('right').disabled=busy||(!s.pull&&!s.y)||s.x>=8
 g('undo').disabled=busy||!moves.length;g('take').disabled=busy||!trace
 g('other').setAttribute('aria-pressed',String(showOthers))
 txt('other',showOthers?'İşaretli kuvvete dön':'Diğer kuvvetlerin işi');txt('count',rows.length)
}
function ready(message){
 scene(trace||stay(),1);controls()
 txt('receipt','Sevk fişi · '+(slip.length?(trace.b<0?'İndirme · ':dir(trace.a,trace.b)+' '+num(trace.work)+' J · '):'')+(s.pull?'Çekiş':'Vinç')+' toplamı '+num(sum())+' J')
 g('receipt').onclick=()=>{if(now||drag)return;txt('history',Vinc.goods[s.id].name+' · '+(s.pull?'Yatay çekiş':'Vinç')+'\n'+slip.map((o,i)=>(i+1)+'. '+dir(o.a,o.b)+' '+o.kind+' · '+num(o.length)+' m · '+num(o.work)+' J · '+(o.s.pull?'Direnç':'Ağırlık')+' '+num(-o.work)+' J').join('\n')+'\nSeçili kuvvetin toplam işi '+num(sum())+' J · Net iş 0 J');g('bill').showModal()}
 g('pinBill').onclick=()=>txt('heldBill','Önceki fiş\n'+g('history').textContent)
 txt('status',message||(s.pull?'Yükü sağa ya da sola çek. Zemin direnci çekişi dengeliyor.':'Önce yükü kaldır. 1 m ve 2 m için ölçümleri karşılaştır.'));delivery()
}
function stop(){cancelAnimationFrame(raf);now=null;drag=null}
function saveState(){moves.push({s:{...s},trace,slip})}
function begin(m){
 if(now)return
 saveState();now=m;elapsed=0;controls()
 txt('status',m.kind+' · '+num(m.length)+' m')
 const duration=m.length?m.length*490:850
 let last=null
 function next(t){
  if(!now)return
  if(last!==null)elapsed+=Math.min(90,Math.max(t-last,0))
  last=t
  const progress=Math.min(1,elapsed/duration)
  scene(m,progress)
  if(progress<1)raf=requestAnimationFrame(next)
  else{
   slip=[...slip,m];trace=m;s={...m.s,x:m.s.x+m.a,y:m.s.y+m.b};now=null
   const prev=slip.at(-2)
   ready(m.b<0?'Yük indi. Ölçümü kaydet veya sevk fişini aç.':m.b===1&&s.y<=1?'1 m için '+num(m.work)+' J. Şimdi yükü 2 m daha kaldır.':m.b===2&&prev?.b===1&&prev.s.id===s.id?'Aynı yükle 1 m için '+num(prev.work)+' J, 2 m için '+num(m.work)+' J. İki ölçümü karşılaştır. Ne değişti?':m.kind+' · Ölçümü kaydet veya yükü sürükle.')
  }
 }
 raf=requestAnimationFrame(next)
}
function goal(e){
 const rect=g('hall').getBoundingClientRect()
 return Vinc.plan(s,((e.clientX-rect.left)*1100/rect.width-150)/100,(500-(e.clientY-rect.top)*570/rect.height)/100)
}
const hall=g('hall')
hall.onpointerdown=e=>{
 if(now||drag||e.button!==0)return
 hall.setPointerCapture(e.pointerId);drag={id:e.pointerId,fromLoad:e.target===g('load')||e.target.closest?.('#vectors')!=null,cx:e.clientX,cy:e.clientY};controls()
}
function proposed(e){
 if(!drag.fromLoad)return goal(e)
 const r=hall.getBoundingClientRect()
 return Vinc.plan(s,s.x+11*(e.clientX-drag.cx)/r.width,s.y-5.7*(e.clientY-drag.cy)/r.height)
}
hall.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 const m=proposed(e);scene(m,1,true);txt('status',m.kind+' · '+num(m.length)+' m · Başlatmak için bırak.')
}
hall.onpointerup=e=>{if(drag?.id!==e.pointerId)return;const m=proposed(e);drag=null;begin(m)}
hall.onpointercancel=hall.onlostpointercapture=e=>{if(drag?.id===e.pointerId){drag=null;ready()}}
for(const [k,dx,dy] of [['left',-1,0],['right',1,0],['up',0,1],['down',0,-1],['hold',0,0]])g(k).onclick=()=>begin(Vinc.plan(s,s.x+dx,s.y+dy))
g('shortLift').onclick=()=>begin(Vinc.plan(s,s.x,s.y+1))
g('longLift').onclick=()=>begin(Vinc.plan(s,s.x,s.y+2))
function config(o,msg){if('pull' in o&&o.pull===s.pull&&!('id' in o))return;if(slip.length&&!g('heldBill').textContent)txt('heldBill','Önceki rota · '+Vinc.goods[s.id].name+' · '+(s.pull?'Çekiş':'Vinç')+' · '+slip.map(o=>o.kind+' '+num(o.length)+' m').join(' / ')+' · '+num(sum())+' J')
 saveState();slip=[];s={...s,x:1,y:0,...o};trace=null;ready(msg)}
for(let id=0;id<3;id++)g('item'+id).onclick=()=>config({id,x:1,y:0})
g('crane').onclick=()=>config({pull:false})
g('winch').onclick=()=>config({pull:true,y:0},'Yeni deneme zeminde. Direnci seç ve yükü yatay çek.')
g('minus').onclick=()=>config({force:s.force-5});g('plus').onclick=()=>config({force:s.force+5})
g('undo').onclick=()=>{const last=moves.pop();slip=last.slip;s=last.s;trace=last.trace;ready()}
g('reset').onclick=()=>{dest=null;stop();moves=[];slip=[];txt('heldBill','');trace=null;s=Vinc.start();showOthers=false;ready()}
g('other').onclick=()=>{showOthers=!showOthers;controls();if(!now&&!drag)scene(trace||stay(),1)}
g('help').onclick=()=>g('guide').showModal()
g('take').onclick=()=>{
 if(!trace||now||drag)return
 rows.push({...trace,s:{...trace.s},opposite:showOthers});store(key,rows);txt('count',rows.length);txt('status','Ölçüm defterde. Tek bir koşulu değiştirerek yeniden dene.')
}
function force11(o){
 const sign=o.opposite?-1:1
 return {...o,kind:o.opposite?o.kind+' · '+(o.s.pull?'Direnç':'Ağırlık'):o.kind,fx:sign*o.fx,fy:sign*o.fy,work:sign*o.work}
}
function compare(){
 if(selected.length<2)return txt('comparison',selected.length?'Bir kayıt daha seç.':'')
 const [a,b]=selected.map(force11)
 const formula=o=>o.kind+' · '+num(Math.abs(o.fx||o.fy))+' N × '+num(o.fx?Math.sign(o.fx)*o.a:Math.sign(o.fy)*o.b)+' m = '+num(o.work)+' J'
 const output=formula(a)+' / '+formula(b)+'. '
 let explain='Birden fazla koşul değişti. Yalnızca birini değiştirip tekrar dene.'
 if(a.a===b.a&&a.b===b.b&&a.fx===-b.fx&&a.fy===-b.fy)explain='Aynı harekette zıt yönlü kuvvetlerin işlerini karşılaştır.'
 else if([a,b].some(o=>o.fy&&o.a&&!o.b))explain='Yük yatay giderken düşey kuvvet doğrultusunda kaç metre ilerledi?'
 else if(a.kind===b.kind&&a.a===b.a&&a.b===b.b)explain='Aynı yer değiştirmede kuvvetleri karşılaştır.'
 else if(a.fx===b.fx&&a.fy===b.fy)explain='Kuvvet aynı. Yer değiştirmenin yönü ve büyüklüğü işi nasıl etkiledi?'
 else if(a.work===b.work&&a.work)explain='Farklı koşullarla aynı işi elde ettin. İki çarpımı yaz.'
 txt('comparison',output+explain)
}
function table(){
 txt('guideBook',rows.length>1?'İki kaydı seç. Yapılan işi karşılaştır.':rows.length?'Bir hareket daha yap ve ikinci ölçümü al.':'Yükü hareket ettir ve “Ölçümü al” düğmesine dokun.')
 const list=g('entries');list.replaceChildren()
 for(const o of [...rows].reverse()){
  const tr=el('tr')
  function cell(v){const td=el('td');if(typeof v==='string')td.textContent=v;else td.append(v);tr.append(td)}
  function action(t,fn){const b=el('button');b.textContent=t;b.onclick=fn;return b}
  const i=selected.indexOf(o)
  const select=action(i<0?'Seç':String(i+1),()=>{if(i<0)selected=[...selected.slice(-1),o];else selected.splice(i,1);table()})
  select.setAttribute('aria-pressed',i>=0);cell(select)
  const view=force11(o)
  cell(action(Vinc.goods[o.s.id].name+' · '+view.kind,()=>{g('book').close();showOthers=!!o.opposite;config(o.s);begin(o)}))
  cell(Math.abs(o.fx||o.fy)+' N '+dir(view.fx,view.fy));cell(num(o.length)+' m '+dir(o.a,o.b));cell(num(view.work)+' J')
  cell(action('Sil',()=>{rows=rows.filter(v=>v!==o);selected=selected.filter(v=>v!==o);store(key,rows);table();controls()}))
  list.append(tr)
 }
 compare()
 g('archive').replaceChildren()
 for(const o of read('twin-lab-3-is')){let p=el('p');p.textContent=['Önceki defter',o.params,o.observation,o.note].filter(Boolean).join(' · ');g('archive').append(p)}
}
g('notes').onclick=()=>{table();g('book').showModal()}
ready()

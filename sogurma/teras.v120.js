'use strict'
const el=t=>document.createElement(t),g=id=>document.getElementById(id),txt=(id,v)=>g(id).textContent=v,fmt=v=>v.toFixed(1).replace('.',',')+' °C'
const key='twin-teras-42'
function load(k){try{return JSON.parse(localStorage.getItem(k))||[]}catch{return []}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{txt('tip','Kayıtlar yalnızca bu oturumda saklanıyor.')}}
let rays=false,priorSeries=null
g('rays').onclick=()=>{rays=!rays;render()}
let series=[Teras.initial()],rows=load(key),challenge=false,timer=null
const current=()=>series.at(-1),memo=load(key+'-note')
g('note').value=typeof memo==='string'?memo:''
g('note').oninput=()=>write(key+'-note',g('note').value)
const shade=(s,i)=>s.shade[i]?'Gölgede':'Açıkta'
const coat=(s,i)=>Teras.covers[s.coat[i]]
const sunny=(data,i)=>data.slice(0,-1).filter(s=>!s.sky&&!s.shade[i]).length
function mission(data){
 const a=sunny(data,0),b=sunny(data,1),s=data.at(-1)
 if(s.minute<30)return 'Kalan '+(30-s.minute)+' dk · 30. dakikada her kap en çok 25 °C. En az 10 dk güneş · A '+a+' dk, B '+b+' dk.'
 if(a<10||b<10)return 'Güneşte geçen süre yetersiz. A '+a+' dk, B '+b+' dk. Önce ışığı, sonra gölgeyi dene.'
 return s.temp.every(t=>Number(t.toFixed(1))<=25)?'Başardın. İki kap da süreyi ve sıcaklık hedefini karşıladı. Başka bir yol bulabilir misin?':'Güneş süresi tamam. Sıcak kalan kap için başka bir tente zamanı dene.'
}
let pinTime=null,tracked=null;let whole=false,fromMinute=0
function interval(s){
 let last=0
 for(let i=1;i<series.length;i++)if(!Teras.equalSetup(series[i-1],series[i]))last=i
 if(!last)whole=false
 if(tracked!==series||pinTime>s.minute){pinTime=null;tracked=series}
 fromMinute=pinTime??(whole?0:last)
 g('interval').hidden=!last&&pinTime==null
 txt('interval',pinTime!=null?'Otomatik aralığa dön':whole?'Son değişimden göster · '+last+' dk':'Başlangıçtan göster · 0 dk')
 return fromMinute
}
g('interval').onclick=()=>{whole=pinTime==null&&!whole;pinTime=null;render()}
function graph(){
 const chart=g('chart');chart.replaceChildren()
 const X=t=>43+9.3*t,Y=t=>201-(t-20)*8
 function mark(tag,attrs,label){
  const e=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const k in attrs)e.setAttribute(k,attrs[k])
  if(label!=null)e.textContent=label;chart.append(e)
 }
 function label(x,y,v){mark('text',{x,y,fill:'#123047','font-size':14,'text-anchor':'middle'},v)}
 for(let i=20;i<=40;i+=5){mark('line',{x1:43,x2:322,y1:Y(i),y2:Y(i),stroke:'#c2ccd6'});label(24,Y(i)+5,i)}
 for(let i=0;i<=30;i+=5)label(X(i),221,i)
 label(24,22,'°C');label(316,237,'dk')
 if(challenge)mark('line',{x1:43,x2:322,y1:Y(25),y2:Y(25),stroke:'#983427','stroke-dasharray':'4 3'})
 for(let i=1;i<series.length;i++)if(!Teras.equalSetup(series[i-1],series[i]))mark('line',{x1:X(i),x2:X(i),y1:29,y2:201,stroke:'#6d7e8e','stroke-dasharray':'4 4'})
 if(fromMinute){mark('line',{x1:X(fromMinute),x2:X(fromMinute),y1:30,y2:200,stroke:'#863516','stroke-width':2});label(X(fromMinute),21,fromMinute+'′')}
 for(const i of [0,1]){
  const color=i?'#a54f04':'#00756c'
  mark('polyline',{points:series.map(s=>X(s.minute)+','+Y(s.temp[i])).join(' '),fill:'none',stroke:color,'stroke-width':i?3:4,'stroke-dasharray':i?'6 4':'none'})
  mark('circle',{cx:X(current().minute),cy:Y(current().temp[i]),r:i?3:5,fill:color})
 }
}
function render(msg){
 const s=current(),end=s.minute===30,base=interval(s)
 g('sky').style.opacity=[0,.35,.79][s.sky]
 txt('weather','Hava · '+Teras.sky[s.sky]);txt('time',s.minute+' dk');g('elapsed').value=s.minute
 for(const i of [0,1]){
  const area=g(i?'B':'A'),pic=g('pic'+i),src=Teras.files[s.coat[i]]+'.webp'
  if(pic.getAttribute('src')!==src)pic.src=src
  const can=g('can'+i)
  can.disabled=challenge
  for(const b of g('colors'+i).children)b.disabled=challenge
  can.querySelector('.beamView')?.remove()
  if(rays&&s.minute>=10){
   const count=Math.round(Teras.alpha[s.coat[i]]*10),energy=Teras.flux(s,i)
   const marks=Array.from({length:10},(_,k)=>'<path d="M'+(13+8*k)+' 3l-8 26 -2 -5m2 5 5 -3" stroke="#ffcf50" stroke-width="1.6" fill="none"/>'+(k<count?'<circle cx="'+(5+8*k)+'" cy="32" r="2.4" fill="#fd9041"/>':'<path d="M'+(5+8*k)+' 32l16 -21 -1 6m1 -6 -6 2" fill="none" stroke="#7dffff" stroke-width="1.6"/>')).join('')
   can.insertAdjacentHTML('beforeend','<span class="beamView">'+(energy?'<svg viewBox="0 0 100 37" style="opacity:'+Math.max(.45,energy/800)+'">'+marks+'</svg>≈ '+count+' soğurulan · '+(10-count)+' yansıyan':'Işık yok')+'</span>')
  }
  pic.style.opacity=s.sky===2?.64:1
  area.className='station'+(s.shade[i]?' shaded':'')
  txt('temp'+i,fmt(s.temp[i]));const change=Number(s.temp[i].toFixed(1))-Number(series[base].temp[i].toFixed(1))
  txt('change'+i,(change>0?'+':change<0?'−':'')+fmt(Math.abs(change)))
  txt('shade'+i,(i?'B':'A')+(s.shade[i]?' · Tenteyi kaldır':' · Gölgele'))
  g('shade'+i).setAttribute('aria-pressed',s.shade[i])
  for(let j=0;j<4;j++)g('colors'+i).children[j].setAttribute('aria-pressed',s.coat[i]===j)
 }
 const gap=Math.abs(+s.temp[0].toFixed(1)-Number(s.temp[1].toFixed(1)))
 txt('coincide',base+'–'+s.minute+' dk · A düz, B kesikli · Son fark '+fmt(gap))
 g('coincide').title='Aralığı değiştirmek için grafikte sürükle.'
 txt('tip',msg||('A · '+coat(s,0)+'    /    B · '+coat(s,1)+'    /    Ortam 20 °C'))
 txt('observation',challenge?mission(series):series.length>1&&!Teras.equalSetup(s,series.at(-2))?'Koşul değişti. Yeni ayarı gözlemek için süreyi ilerlet.':Teras.analysis(series))
 g('rays').hidden=s.minute<10;txt('rays',rays?'Işığı gizle':'Işığı göster');g('trade').disabled=end||challenge;
 g('retry11').hidden=challenge||!s.minute||s.coat[0]===s.coat[1]
 txt('retry11','Kaydet ve ters dene · '+s.minute+' dk');g('weather').disabled=challenge;g('back').disabled=!s.minute;g('skip').disabled=g('step').disabled=end;g('save').disabled=!s.minute
 txt('play',end?'Tekrar dene':timer?'Duraklat':s.minute?'Devam et':'Başlat')
 g('challenge').setAttribute('aria-pressed',challenge);txt('count',rows.length);graph()
}
function stop(){clearInterval(timer);timer=null}
window.pauseExtra=()=>{if(timer){stop();render()}}
function advance(count){
 for(let i=0;i<count&&current().minute<30;i++)series.push(Teras.next(current(),1))
 if(current().minute>=30)stop()
 render()
}
function restart(){
 stop();const c=Teras.clone(current());c.temp=[20,20];c.minute=0;series=[c];render('Kılıflar ve ışık aynı kaldı. Sular yeniden 20 °C.')
}
for(const i of [0,1]){
 const choose=k=>{current().coat[i]=k;render()}
 g('can'+i).onclick=()=>choose((current().coat[i]+1)%4)
 g('shade'+i).onclick=()=>{current().shade[i]=!current().shade[i];render()}
 for(let j=0;j<4;j++){
  const b=el('button'),swatch=el('i')
  swatch.style.background=['#202124','#147dad','#f7f7fb','#fbb138'][j]
  b.title=Teras.covers[j];b.setAttribute('aria-label',(i?'B':'A')+' · '+b.title);b.append(swatch)
  b.onclick=()=>choose(j);g('colors'+i).append(b)
 }
}
g('trade').onclick=()=>{
 stop();const c=current()
 if(c.coat[0]===c.coat[1]){render('İki kılıf aynı renkte. Önce birini değiştir.');return}
 c.coat.reverse();render(c.minute+'. dakika · Kılıflar yer değiştirdi. Sular ve tenteler aynı yerde.')
}
g('weather').onclick=()=>{current().sky=(current().sky+1)%3;render()}
g('step').onclick=()=>{stop();advance(1)}
g('skip').onclick=()=>{stop();advance(5)}
g('play').onclick=()=>{
 if(current().minute===30)return restart()
 if(timer)stop();else timer=setInterval(()=>advance(1),800)
 render()
}
g('back').onclick=()=>{stop();if(series.length>1)series.pop();render()}
g('restart').onclick=restart
g('challenge').onclick=()=>{stop();challenge=!challenge;if(challenge){priorSeries=series;series=[{...Teras.initial(),coat:[0,0]}]}else series=priorSeries;pinTime=null;rays=false;render()}
g('reset').onclick=()=>{stop();series=[Teras.initial()];challenge=false;render()}
g('info').onclick=()=>{stop();render();g('guide').showModal()}
g('save').onclick=()=>{stop();rows.push(series.map(v=>({...Teras.clone(v),missionMode:challenge})));render('Dakika dakika kaydedildi. Defterimden tekrar açabilirsin.');write(key,rows)}
function swatch(s,i,prev){
 const span=el('span'),dot=el('i')
 const change=prev&&(s.sky!==prev.sky||s.coat[i]!==prev.coat[i]||s.shade[i]!==prev.shade[i])
 span.className='swatch'+(change?' changed':'')
 dot.style.background=['#151b20','#2977cd','#fff','#fdd347'][s.coat[i]]
 span.textContent=coat(s,i)+' '+(s.shade[i]?'⛱ Gölgede':s.sky===0?'☀ Güneşte':s.sky===1?'☁ Bulutlu':'Işık yok')+(change?' · ↻ Değişti':'')
 span.append(dot)
 return span
}
function records(){
 const viewport=g('current'),scroller=el('div'),table=el('table')
 scroller.className='scroll';scroller.append(table);viewport.replaceChildren(scroller)
 function row(values,head=false){
  const line=el('tr')
  for(const text of values){const cell=el(head?'th':'td');if(typeof text==='object')cell.append(text);else cell.textContent=text;line.append(cell)}
  table.append(line)
 }
 row(['dk','Işık','A koşulu','A sıcaklığı','B koşulu','B sıcaklığı'],true)
 for(const s of series)row([s.minute,Teras.sky[s.sky],swatch(s,0,series[s.minute-1]),fmt(s.temp[0]),swatch(s,1,series[s.minute-1]),fmt(s.temp[1])])
 const list=g('history');list.replaceChildren()
 for(const data of [...rows].reverse()){
  const end=data.at(-1),start=data[0],item=el('div'),loadRun=el('button'),del=el('button')
  item.className='row'
  loadRun.textContent=(start.missionMode?'Serin tut · ':'')+end.minute+' dk · İlk kılıflar '+coat(start,0)+' / '+coat(start,1)+' · Son '+fmt(end.temp[0])+' / '+fmt(end.temp[1])
  loadRun.setAttribute('aria-label',loadRun.textContent+' · Deneyi aç')
  for(const i of [0,1]){
   const entry=el('span');entry.className='condition';entry.textContent='AB'[i]+' · Başlangıç '
   entry.append(swatch(start,i));loadRun.append(entry)
  }
  loadRun.onclick=()=>{stop();if(!challenge)priorSeries=series;challenge=!!data[0].missionMode;pinTime=null;rays=false;series=data.map(Teras.clone);render();records();g('book').close()}
  del.textContent='Sil';del.onclick=()=>{rows=rows.filter(r=>r!==data);write(key,rows);records();render()}
  item.append(loadRun,del);list.append(item)
 }
 for(const d of load('twin-lab-3-sogurma')){const p=el('p');p.textContent=['Önceki defter',d.params,d.observation,d.note].filter(Boolean).join(' · ');list.append(p)}
}
g('notes').onclick=()=>{stop();render();records();g('book').showModal()}
render()

function selectTime(e){
 const box=g('chart').getBoundingClientRect(),k=Math.min(box.width/340,box.height/240)
 pinTime=Math.max(0,Math.min(current().minute,Math.round(((e.clientX-box.left-box.width/2)/k+170-43)/9.3)))
 render()
}
const graphNode=g('chart')
graphNode.onpointerdown=e=>{graphNode.setPointerCapture(e.pointerId);selectTime(e)}
graphNode.onpointermove=e=>{if(graphNode.hasPointerCapture(e.pointerId))selectTime(e)}
graphNode.setAttribute('tabindex','0');graphNode.setAttribute('aria-label','Sıcaklık grafiği. Başlangıç dakikasını sürükle veya sağ sol tuşlarını kullan.')
graphNode.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();pinTime=Math.max(0,Math.min(current().minute,fromMinute+(e.key==='ArrowLeft'?-1:1)));render()}}
graphNode.style.cursor='ew-resize';graphNode.style.touchAction='none'

g('retry11').onclick=()=>{
 const c=current()
 if(challenge||!c.minute||c.coat[0]===c.coat[1])return
 stop()
 if(series.some(v=>!Teras.equalSetup(c,v))||c.shade[0]!==c.shade[1]||c.sky===2){
   render('Tek renk karşılaştırması için ışığı aç, iki tenteyi aynı ayara getir ve 20 °C’den sabit koşullarla başla.')
   return
 }
 g('save').click()
 restart()
 current().coat.reverse()
 advance(c.minute)
 render('İlk seri defterde · A '+fmt(c.temp[0])+' / B '+fmt(c.temp[1])+'. Kılıfları değiştirip 20 °C’den aynı süreyi denedin.')
}
window.readPair11=()=>{
 const c=current()
 const changed=series.length>1&&!Teras.equalSetup(c,series.at(-2))
 return [c.minute+' dk',...(changed?['Yeni ayarda henüz süre geçmedi']:[]),Teras.sky[c.sky],...[0,1].map(i=>'AB'[i]+' '+coat(c,i)+' '+shade(c,i)+' '+fmt(c.temp[i]))].join(' · ')
}

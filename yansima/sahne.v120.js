'use strict'
const $=k=>document.getElementById(k),A=Ayna,press=(b,x)=>b.setAttribute('aria-pressed',String(x)),el=(t,v='',c='')=>{const n=document.createElement(t);n.textContent=v;n.className=c;return n}
const cv=$('scene'),g=cv.getContext('2d'),glass=new Image(),lamp=new Image(),star=new Image(),gold='#ffcb48',mint='#73ffe9',purple='#e9a9ff'
let s=A.base(),prior=[],drag=null,selection=[],rows=[],comments=[],old=[],storage=true,W,H,D,editing=false
const key='twin-ayna-sahnesi-1'
try{
 const d=JSON.parse(localStorage.getItem(key)||'{}')
 if(Array.isArray(d.rows))rows=d.rows
 if(Array.isArray(d.comments))comments=d.comments
 const o=JSON.parse(localStorage.getItem('twin-lab-3-yansima')||'[]')
 if(Array.isArray(o))old=o
}catch{storage=false}
function store(){try{localStorage.setItem(key,JSON.stringify({rows,comments}))}catch{storage=false}}
function save(){prior.push({...s});if(prior.length>60)prior.shift()}
function change(f){save();f();paint()}
function segment(a,b,color,width,dash=[]){
 g.beginPath();g.setLineDash(dash);g.moveTo(...a);g.lineTo(...b);g.strokeStyle=color;g.lineWidth=width;g.stroke();g.setLineDash([])
}
function beam(a,b,col){g.save();g.shadowBlur=13;g.shadowColor=col;segment(a,b,col,6);segment(a,b,'#fffce5',1.4);g.restore()}
function tip(angle,distance,c,back=false){
 const {S,point}=D,r=Math.max(S*.019,8)
 g.save();g.translate(...point(angle,distance));g.rotate(A.rad(angle)+(back?Math.PI:0))
 g.beginPath();g.moveTo(0,-r);g.lineTo(r*.8,r);g.lineTo(0,r*.47);g.lineTo(-r*.8,r);g.closePath()
 g.strokeStyle='#132239';g.lineWidth=1.5;g.stroke();g.fillStyle=c;g.fill();g.restore()
}
let pulseFrame=0
let clickAudio,effect=false
$('fx').onclick=()=>{effect=!effect;press($('fx'),effect);$('fx').textContent=effect?'Efekt açık':'Efekt kapalı'}
function tick(){
 if(!effect||!globalThis.AudioContext)return
 try{
  const a=clickAudio??=new AudioContext(),o=a.createOscillator(),v=a.createGain(),t=a.currentTime
  o.frequency.value=930;o.frequency.exponentialRampToValueAtTime(180,t+.045)
  v.gain.value=.07;v.gain.exponentialRampToValueAtTime(.0001,t+.05)
  o.connect(v).connect(a.destination);o.start();o.stop(t+.055)
 }catch{}
}
$('pulse').onclick=()=>{
 tick()
 cancelAnimationFrame(pulseFrame)
 const origin=performance.now(),key=JSON.stringify(s)
 function next(ms){
  paint()
  if(key!==JSON.stringify(s)||!s.reveal)return
  const t=(ms-origin)/1050
  if(t>=2)return
  const outward=t>=1,z=A.ray(s),p=D.point(outward?z.out:s.a,(outward&&s.mode===2&&z.hit?.548:.468)*Math.abs(1-t))
  g.save();g.beginPath();g.arc(p[0],p[1],9,0,Math.PI*2);g.fillStyle=outward?mint:gold;g.fill();g.lineWidth=3;g.strokeStyle='#061222';g.stroke();g.restore()
  pulseFrame=requestAnimationFrame(next)
 }
 pulseFrame=requestAnimationFrame(next)
}
function paint(){
 $('pulse').hidden=!s.reveal
 if(!D)return
 const {x,y,S,point}=D,o=[x,y],z=A.ray(s),draw=s.mode===1,aim=s.mode===2
 g.clearRect(0,0,W,H)
 let radius=r=>Math.min((W/2-9)/Math.abs(Math.sin(A.rad(r))),(y-8)/Math.cos(A.rad(r)))/S
 const before=s.trace,visible=before&&(s.mode===0||aim&&s.fixed)
 if(visible){
  const old=A.ray(before)
  segment(point(before.a,.468),o,'#ffe097ce',3,[7,6])
  segment(o,point(old.out,old.inc?radius(old.out):.468),'#b9fff5bf',3,[7,6])
  segment(point(before.r,-.12),point(before.r,.64),'#ffffff99',2,[3,8])
  segment(point(before.r-90,.51),point(before.r+90,.51),'#ffffff90',3,[4,4])
 }
 if(s.scale){
  for(let j=-90;j<=90;j+=5)segment(point(s.r+j,.29),point(s.r+j,j%10 ? .307 : .33),'#e3eeffbb',j%10?1:2)
  g.save();g.fillStyle='#f6f8ff';g.font='bold '+Math.max(15,S*.035)+'px sans-serif';g.textAlign='center'
  for(let j=-90;j<=90;j+=30)g.fillText(Math.abs(j)+'°',...point(s.r+j,.362))
  g.restore()
  if(s.reveal&&z.inc){
   for(const [a,col] of [[s.a,gold],[z.out,mint]]){
    g.beginPath();g.arc(x,y,.206*S,A.rad(Math.min(a,s.r)-90),A.rad(Math.max(a,s.r)-90))
    g.lineWidth=3;g.strokeStyle=col;g.stroke()
   }
  }
 }
 g.save();g.translate(x,y);g.rotate(A.rad(s.r))
 const grad=g.createLinearGradient(0,0,0,.046*S);grad.addColorStop(0,'#f4ffff');grad.addColorStop(.28,'#84b4c4');grad.addColorStop(.67,'#c4e9f3');grad.addColorStop(1,'#28485b')
 if(glass.naturalWidth)g.drawImage(glass,-.535*S,0,1.07*S,.055*S);else{g.fillStyle=grad;g.fillRect(-.535*S,0,1.07*S,.046*S)}
 for(const side of [-1,1]){
  const k=.515*side*S
  g.beginPath();g.arc(k,0,Math.max(15,S*.036),0,2*Math.PI);g.fillStyle='#0b2236';g.fill();g.strokeStyle='#9deedb';g.lineWidth=2;g.stroke()
  for(const d of [-1,1])segment([k-6,d*4],[k,d*10],mint,2),segment([k,d*10],[k+6,d*4],mint,2)
 }
 g.restore()
 segment(point(s.r,-.17),point(s.r,.694),'#e2f1fe',2,[7,6])
 const nl=point(s.r,-.18)
 $('normal').style.left=nl[0]+'px'
 const head=point(s.a,.468)
 beam(head,o,gold)
 if(s.reveal){
  const len=aim&&s.reveal&&z.hit ? .548 : z.inc===0 ? .468 : radius(z.out)
  beam(o,point(z.out,len),mint)
  tip(z.out,.375,mint)
 }
 tip(s.a,.248,gold,true)
 if(draw&&s.guess!==null)segment(o,point(s.guess,radius(s.guess)),purple,3,[9,7])
 if(aim){
  const mid=point(s.star,.548),size=S*.193
  g.save();g.translate(...mid)
  if(s.reveal&&z.hit){g.shadowBlur=38;g.shadowColor='#ffca34'}
  if(star.naturalWidth)g.drawImage(star,-size/2,-size/2,size,size)
  g.beginPath();g.arc(0,0,.548*S*Math.sin(A.rad(4)),0,2*Math.PI);g.strokeStyle=s.reveal&&z.hit?'#fffcaa':'#553d18';g.lineWidth=2;g.stroke()
  if(s.reveal&&z.hit){g.fillStyle='#fffac4';g.fill()}
  g.restore()
 }
 g.save();g.translate(...head);g.rotate(A.rad(s.a+90))
 if(lamp.naturalWidth)g.drawImage(lamp,-.22*S,-.035*S,.22*S,.07*S)
 g.restore()
 g.fillStyle='#fff';g.beginPath();g.arc(x,y,5,0,2*Math.PI);g.fill()
 g.save();g.beginPath();g.arc(...point(s.a,.575),Math.max(17,.05*S),0,Math.PI*2);g.strokeStyle='#feffff';g.lineWidth=2;g.stroke();g.restore()
 cv.style.cursor=draw&&!s.reveal?'crosshair':'default'
 $('stage').classList.toggle('swap',s.a>s.r)
 $('inc').textContent=s.scale?z.inc+'°':'—'
 $('ref').textContent=!s.reveal?'?':s.scale?z.ref+'°':'—'
 for(const [i,k] of ['free','draw','aim'].entries())press($(k),i===s.mode)
 press($('toggle'),s.scale)
 $('pinStar').hidden=!aim;$('pinStar').textContent=s.fixed?'Kilidi aç':'Yıldızı kilitle'
 $('star').disabled=!!s.fixed&&aim
 $('trace').hidden=draw||aim;press($('trace'),!!visible);$('trace').textContent=visible?'İzi sil':'İzi tut'
 $('student').hidden=!draw;$('deco').hidden=!aim;$('align').hidden=aim
 $('special').hidden=!aim&&(!draw||s.guess===null);$('special').disabled=!aim&&s.guess===null
 $('special').textContent=aim?(s.reveal?'Işığı gizle':'Işığı gönder'):s.reveal?'Tekrar çiz':'Tahminimi sına'
 $('angle').max=aim?-15:60;$('angle').value=s.a;$('mirror').value=s.r;$('guess').value=s.guess??0;$('star').value=s.star
 $('undo').disabled=!prior.length;$('count').textContent=rows.length+old.length;$('save').disabled=!s.reveal
 $('message').textContent=draw&&!s.reveal?(s.guess===null?'Yansıyan ışının geçeceğini düşündüğün noktaya dokun.':'Mor çizgi senin. “Tahminimi sına”ya dokun.'):aim&&!s.reveal?'Feneri ayarla ve ışığı gönder.':aim?(s.reveal&&z.hit?'Yıldız yandı! Aynı hedef için başka bir düzenek kurmayı dene.':'Yıldızı taşı. Feneri veya aynayı döndürerek ışını merkez halkasına getir.'):!z.inc&&!draw?'Dik gelişte iki yol çakışır. Oklar karşıt yönleri gösterir.':draw?(s.guess===z.out?'Tahminin ve yansıyan ışın çakıştı.':((s.guess-s.r)*(s.a-s.r)>0?'Mor çizgi gelen ışınla normalin aynı tarafında. Normalin iki yanını karşılaştır.':'İki ışın arasındaki fark '+Math.abs(s.guess-z.out)+'°. Normalden başlayıp tekrar ölç.')):'Feneri veya aynanın uçlarını sürükle. Ayna dönerken normal nasıl değişiyor?'
 if(aim&&s.fixed){
   if(s.reveal&&z.hit&&!s.trace)s.trace={a:s.a,r:s.r,star:s.star,mode:2}
   const first=s.trace
   $('message').textContent=!first?'Hedef kilitli. Şimdi fener ve aynayla yıldızı yak.':s.reveal&&z.hit&&(s.a!==first.a||s.r!==first.r)?'İki ayrı düzenekle aynı hedefi aydınlattın.':'İlk isabetin izini tuttuk. Fener ve aynayı çevirip başka bir yoldan ulaş.'
 }else if(visible){
  const old=A.ray(before)
  $('message').textContent=(before.a===s.a?'Fener sabit. ':before.r===s.r?'Ayna sabit. ':'İki ayar değişti. ')+(s.scale?'Gelme açısı '+old.inc+'° → '+z.inc+'°. Yansıyan ışının yönü '+Math.abs(z.out-old.out)+'° değişti.':'Kesikli çizgiler ilk konumu gösteriyor.')
 }
}
function size(){
 const rect=cv.getBoundingClientRect(),r=Math.min(2,window.devicePixelRatio||1)
 W=rect.width;H=rect.height;if(!W||!H)return
 cv.width=Math.round(W*r);cv.height=Math.round(H*r);g.setTransform(r,0,0,r,0,0);D=A.arrange(W,H);paint()
}
function xy(e){const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function shift(e){
 if(e.pointerId!==drag?.id)return
 const [u,v]=xy(e),x=u-D.x,y=v-D.y
 if(Math.hypot(x,y)<.07*D.S)return
 if(drag.k==='r'&&Math.abs(x)<.1*D.S)return
 if(drag.k==='guess'&&y*Math.cos(A.rad(s.r))-x*Math.sin(A.rad(s.r))>=0){$('message').textContent='Aynanın ışık alan tarafından bir nokta seç.';return}
 const angle=drag.k==='r'?Math.atan(y/x)*180/Math.PI:A.angle(x,y)
 s=A.move(s,drag.k,angle);paint()
}
function targetAt(e){
 const [u,v]=xy(e),{x,y,S,point}=D,near=(a,r,t)=>{const [px,py]=point(a,r);return Math.hypot(u-px,v-py)<=Math.max(t*S,24)}
 const dx=u-x,dy=v-y,ang=A.rad(s.r)
 return s.mode===2&&!s.fixed&&near(s.star,.548,.112)?'star':near(s.a,.575,.13)?'a':Math.abs(dx)>.105*S&&Math.abs(dy*Math.cos(ang)-dx*Math.sin(ang))<Math.max(.075*S,24)&&Math.abs(dx)<.59*S?'r':s.mode===1?'guess':null
}
cv.onpointerdown=e=>{
 if(drag||e.button!==0)return
 const k=targetAt(e)
 if(!k)return
 save();drag={k,id:e.pointerId};cv.setPointerCapture(e.pointerId)
 if(k==='guess')shift(e)
}
cv.onpointermove=e=>{
 if(drag)return shift(e)
 const k=targetAt(e)
 cv.style.cursor=k==='guess'?'crosshair':k?'grab':'default'
}
cv.onpointerup=cv.onlostpointercapture=cv.onpointercancel=e=>{if(e.pointerId===drag?.id){if(e.type==='pointercancel')s=prior.pop();drag=null;paint()}}
for(const [id,k] of [['angle','a'],['mirror','r'],['guess','guess'],['star','star']]){
 const input=$(id)
 input.oninput=()=>{if(!editing)save();editing=true;s=A.move(s,k,Number(input.value));paint()}
 input.onchange=input.onblur=()=>editing=false
}
$('trace').onclick=()=>change(()=>{s.trace=s.trace?null:{a:s.a,r:s.r,star:s.star,mode:0}})
$('free').onclick=()=>change(()=>s={...s,mode:0,guess:null,reveal:true,fixed:false,trace:null})
$('draw').onclick=()=>change(()=>s={...s,mode:1,fixed:false,trace:null,guess:null,reveal:false})
$('aim').onclick=()=>change(()=>s={...s,a:Math.min(-15,s.a),mode:2,fixed:false,trace:null,guess:null,reveal:false})
$('pinStar').onclick=()=>change(()=>{s.fixed=!s.fixed;s.trace=null})
$('toggle').onclick=()=>change(()=>s.scale=!s.scale)
$('align').onclick=()=>change(()=>s=A.move(s,'a',s.r))
$('special').onclick=()=>change(()=>{if(s.reveal&&s.mode===1&&s.guess!=null){
  if(!rows.some(r=>r.q.mode===1&&r.q.a===s.a&&r.q.r===s.r&&r.q.guess===s.guess&&r.idea===$('idea').value.trim()))$('save').onclick()
  s.guess=null
 }
 s.reveal=!s.reveal})
$('reset').onclick=()=>change(()=>s=A.base())
$('undo').onclick=()=>{if(prior.length){s=prior.pop();paint()}}
window.readPair11=()=>{
 const z=A.ray(s)
 return 'Ayna '+s.r+'° · Fener '+s.a+'°'+(s.guess==null?'':' · Tahmin '+Math.abs(s.guess-s.r)+'° '+(s.guess<s.r?'normalin solunda':s.guess>s.r?'normalin sağında':'normal üzerinde'))+(s.scale?' · Gelme '+z.inc+'° · Yansıma '+(s.reveal?z.ref+'°':'?'):' · Açı ölçeği kapalı')+(s.mode===2?' · Hedef '+s.star+'°'+(s.reveal?(z.hit?' · İsabet':' · Iska'):''):'')
}
function diagram(q){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 120 84')
 const line=(a,l,r,col,dash=false)=>{
  const p=document.createElementNS(svg.namespaceURI,'line')
  for(const [i,len] of [l,r].entries()){const [x,y]=A.polar(a,len);p.setAttribute('x'+(i+1),60+x);p.setAttribute('y'+(i+1),65+y)}
  p.setAttribute('stroke',col);p.setAttribute('stroke-width',2)
  if(dash)p.setAttribute('stroke-dasharray','3 2')
  svg.append(p)
 }
 line(q.r+90,-50,50,'#dceeff');line(q.r,0,61,'white',true);line(q.a,0,56,gold);line(A.ray(q).out,0,43,mint)
 if(q.guess!==null)line(q.guess,0,53,purple,true)
 return svg
}
function describe(q){const z=A.ray(q);return 'Gelme '+z.inc+'° · Yansıma '+z.ref+'°\nAyna eğimi '+q.r+'°'+(q.guess!==null?' · Tahmin '+Math.abs(q.guess-q.r)+'° · Işınlar arası fark '+Math.abs(q.guess-z.out)+'°':'')}
function list(){
 const div=$('rows');div.replaceChildren()
 rows.forEach(({q,idea},i)=>{
  const b=el('button',String(rows.length-i)),r=el('div','','row'),open=el('button','Kur')
  press(b,selection.includes(i));b.setAttribute('aria-label','Ölçüm '+(rows.length-i)+' seç')
  b.onclick=()=>{selection=selection.includes(i)?selection.filter(x=>x!==i):[...selection,i];list();div.children[i].firstChild.focus({preventScroll:true})}
  open.onclick=()=>{change(()=>s={...q});$('idea').value=idea;$('panel').close()}
  r.append(b,diagram(q),el('span',describe(q)+(idea?'\n'+idea:'')),open);div.append(r)
 })
 const unique=new Set(selection.map(i=>A.ray(rows[i].q).inc))
 $('feedback').textContent=unique.size+' farklı gelme açısı seçtin. '+(unique.size<3?'Üç farklı ölçümle bir örüntü ara.':'Açıları ve normalin konumunu kanıt olarak kullan.')
 $('write').disabled=!selection.length
 $('storage').textContent=storage?'Kayıtlar bu tarayıcıda tutulur.':'Kayıtlar bu oturumda tutulur.'
 $('notes').replaceChildren()
 for(const n of comments)$('notes').append(el('p',n))
 for(const n of old)$('notes').append(el('p',['Eski ölçüm',n.params,n.observation,n.note].filter(Boolean).join('\n')))
}
$('save').onclick=()=>{
 if(!s.reveal)return
 rows.unshift({q:{...s},idea:$('idea').value.trim()});selection=[0,...selection.map(i=>i+1)];store();paint()
 $('message').textContent=storage?'Çizim ve açı çifti kaydedildi. Yeni bir geliş yönü dene.':'Ölçüm yalnızca bu oturumda saklanıyor.'
}
$('write').onclick=()=>{
 const txt=$('comment').value.trim();
 if(!txt){$('feedback').textContent='Gözlemini kendi sözlerinle yaz. Ölçümler defterde kalır.';$('comment').focus();return}
 const kind=new Set(selection.map(i=>A.ray(rows[i].q).inc)).size>=3?'Üç veya daha fazla açı · yorum':'İlk gözlem · örüntü henüz sınanmadı'
 comments.unshift([kind,...selection.map(i=>'#'+(rows.length-i)+' · '+describe(rows[i].q)),txt].join('\n'))
 store();selection=[];$('comment').value='';list();$('notes').scrollIntoView({block:'nearest'})
}
function panel(help){$('heading').textContent=help?'Işık gösterisi':'Ölçüm defterim';$('guide').hidden=!help;$('journal').hidden=help;if(!help)list();$('panel').showModal();$('panel').scrollTop=0}
$('book').onclick=()=>panel(false);$('help').onclick=()=>panel(true);$('close').onclick=$('resume').onclick=()=>$('panel').close()
window.addEventListener('resize',size)
if(typeof ResizeObserver!=='undefined')new ResizeObserver(size).observe(cv)
glass.onload=lamp.onload=star.onload=paint;glass.src='cam.webp';lamp.src='fener.webp';star.src='yildiz.webp';size()

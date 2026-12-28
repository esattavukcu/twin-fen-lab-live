'use strict'
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)]
const fmt=(n,d=1)=>Number(n.toFixed(d)).toString().replace('.',','),clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const names=['Tek vadi','Çift vadi','Sarkaç'],balls=['mavi','amber','gumus'],mass=[.5,1,2],rates=[1,.5,.25]
const field=$('field'),D=document.querySelector('dialog')
let marks={},trackKey;let mode=0,id=1,rise=2,drag=false,rate=0,T=Energy.track(),start=-T.outer(4),R
let time=0,last=0,raf=0,moving=false,dragging=false,hint=true,notice,pointer=null,step=0
let w,h,cx,base,sy,sx,radius,visual
const storeKey='twin.enerji.v1'
let sumShown=false
function distinctMoments(){
 const key=o=>[o.mode,o.mode===1?o.rise:0,o.start,o.id,!!o.drag,Math.round(o.t*1000)].join('/')
 return new Set(saved.map(key)).size
}
$('revealSum').onclick=()=>{if(!sumShown&&distinctMoments()<3)return flash('Üç farklı ölçüm al. Başlangıç, iniş ve en alt noktayı dene.');sumShown=!sumShown;paint()}
let saved=[],note=''
try{let data=JSON.parse(localStorage.getItem(storeKey));if(data&&Array.isArray(data.saved)){saved=data.saved;note=data.note||''}}catch{}
function persist(){try{localStorage.setItem(storeKey,JSON.stringify({saved,note}))}catch{flash('Defter bu oturumda açık kalacak.')} $('count').textContent=saved.length}
function flash(msg){clearTimeout(notice);$('alert').textContent=msg;if(msg)notice=setTimeout(()=>$('alert').textContent='',3200)}
const X=x=>cx+sx*x,Y=y=>base-sy*y
function coords(q){
 const x=X(T.x(q)),y=Y(T.h(q)),d=T.slope(q)*sy/sx,f=radius/Math.hypot(1,d)
 return [x+d*f,y+f]
}
function attrs(id,o){for(const key in o)$(id).setAttribute(key,o[key])}
function layout(){
 w=field.clientWidth;h=field.clientHeight;cx=w/2
 if(w===0||h===0)return
 radius=Math.min(54,Math.max(15,Math.min(w*.031,h*.089)))
 base=h-Math.max(2.05*radius,h*.16)
 sy=(base-Math.max(1.55*radius,h*.135))/5
 if(mode===2)sy=Math.min(sy,(w*.5-radius-12)/5)
 sx=mode===2?sy:(w*.5-Math.max(w*.078,w>560?radius+56:radius+14))/9
 if(mode===2)base=(h+sy*5)/2
 else if(sy>w*.091){sy=w*.091;base=h*.56+sy*2.5}
 const stroke=Math.max(9,radius*.62),leg=Math.max(10,radius*.5)
 let out='<defs><linearGradient id="wood"><stop stop-color="#2a1b18"/><stop offset=".15" stop-color="#bc8960"/><stop offset=".24" stop-color="#daa370"/><stop offset=".6" stop-color="#845635"/><stop offset=".69" stop-color="#3d281e"/><stop offset="1" stop-color="#1b1918"/></linearGradient><linearGradient id="steel"><stop stop-color="#374d62"/><stop offset=".24" stop-color="#dae6ed"/><stop offset=".46" stop-color="#718799"/><stop offset=".53" stop-color="#e9f6fe"/><stop offset="1" stop-color="#465462"/></linearGradient><filter id="shade" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-opacity=".55"/></filter></defs>'
 function bar(x,y,a,b,depth,paint){
  let angle=Math.atan2(y-b,x-a)*180/Math.PI-90
  return '<rect transform="translate('+a+' '+b+') rotate('+angle+')" x="'+(-depth/2)+'" y="0" width="'+depth+'" height="'+Math.hypot(x-a,y-b)+'" fill="url(#'+paint+')" stroke="#1b222b" stroke-width="1"/>'
 }
 function bolt(x,y,r){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#steel)" stroke="#131d27" stroke-width="2"/>'}
 if(mode!==2){
  const legs=w<560?6:10
  for(let i=0;i<=legs;i++){
   const [x,y]=coords(-8.9+17.8*i/legs),next=coords(-8.9+17.8*(i+1)/legs)
   if(i<legs){
    const z=Math.max(y,next[1])+stroke
    if(h-z>leg*2)out+=bar(x,z,next[0],h+10,leg*.57,'wood')+bar(next[0],z,x,h+10,leg*.57,'wood')
   }
   out+=bar(x,h+5,x,y,leg,'wood')+'<rect x="'+(x-leg*.68)+'" y="'+y+'" width="'+leg*1.36+'" height="'+leg*1.5+'" rx="2" fill="url(#steel)"/>'+bolt(x,y+leg*1.1,leg*.19)
  }
  let path=''
  for(let i=0;i<=360;i++)path+=(i?'L':'M')+coords(-9+i/20).map(v=>v.toFixed(2)).join(' ')
  out+='<g filter="url(#shade)">'
  for(const [mult,dy,col] of [[1.26,.22,'#101d2b'],[1.03,.18,'#6e8597'],[.91,.12,'#d5e0e7'],[.85,0,'#314354'],[.54,-.07,'#8ca0b0'],[.18,-.24,'#f9ffff'],[.07,.36,'#bfc9cb']]){
   out+='<path transform="translate(0 '+(stroke*dy)+')" d="'+path+'" stroke="'+col+'" stroke-width="'+(stroke*mult)+'"/>'
  }
  out+='</g>'
  for(const q of [-9,9]){
   const [x,y]=coords(q)
   out+=bolt(x,y,stroke*.65)
  }
 }else{
  const x1=X(-5),x2=X(5),y=Y(5)
  out+=bar(cx,y,cx,-12,leg*1.8,'steel')+'<path d="M'+x1+' '+y+' A'+(5*sx)+' '+(5*sx)+' 0 0 0 '+x2+' '+y+'" stroke="#ffffff96" stroke-width="3" stroke-dasharray="4 10"/>'
 }
 // Thin datum ticks refer to the centre of the bead.
 if(w>560){
  const x=Math.max(24,w*.032),f=Math.min(20,Math.max(12,w*.011))
  out+='<rect x="'+(x-1.4*f)+'" y="'+(Y(5)-1.25*f)+'" width="'+2.8*f+'" height="'+(5*sy+2.5*f)+'" rx="'+f+'" fill="#08192dda"/>'
  for(let n=0;n<=5;n++)if(sy>=19||n===5||n===0)out+='<text x="'+x+'" y="'+(Y(n)+f*.34)+'" fill="white" stroke="none" font-size="'+f+'" text-anchor="middle">'+n+' m</text>'
 }
 $('rails').innerHTML=out
 attrs('cord',{visibility:mode===2?'visible':'hidden',x1:cx,y1:Y(5)})
 attrs('hinge',{visibility:mode===2?'visible':'hidden',cx,cy:Y(5),r:Math.max(8,radius*.38)})
 $('ball').style.width=$('ball').style.height=radius*2+'px'
 if(R)paint()
}
function paint(){
 const a=R.read(time),x=X(a.x),y=Y(a.y)
 $('ball').style.transform='translate3d('+(x-radius)+'px,'+(y-radius)+'px,0)'
 if(mode===2)attrs('cord',{x2:x,y2:y})
 if(R.apex&&time>=R.apex&&!dragging)marks[+drag]=R.read(R.apex).y
 const strokes=Object.keys(marks).map(k=>{
  const v=marks[k],py=Y(v),c=k==='1'?'#ffb678':'#7bffea',px=w*(k==='1'?.68:.34)
  return '<path d="M'+(w*.18)+' '+py+'H'+(w*.86)+'" stroke="'+c+'" stroke-width="3" stroke-dasharray="6 6"/><text x="'+px+'" y="'+Math.max(16,py-8)+'" font-size="'+clamp(w*.018,12,22)+'" text-anchor="middle" fill="'+c+'" stroke="#0a1b2e" style="paint-order:stroke;stroke-width:4px">'+(k==='1'?'Sürtünmeli ':'İdeal ')+fmt(v,2)+' m</text>'
 }).join('')
 if($('chalk').innerHTML!==strokes)$('chalk').innerHTML=strokes
 const sx0=X(T.x(start))
 attrs('level',{x1:w*.055,x2:w*.96,y1:Y(R.h0),y2:Y(R.h0)})
 attrs('mark',{cx:sx0,cy:Y(R.h0),r:radius+2})
 $('hold').hidden=!hint||moving||time!==0||dragging
 $('hold').textContent=mode===0&&R.h0>3.99&&R.h0<4.01?'4 m’den bırakınca nereye çıkar?':'Topu sürükle'
 $('hold').style.left=clamp(sx0,155,w-155)+'px'
 $('hold').style.top=Math.max(32,Y(R.h0)-radius-6)+'px'
 const total=Math.round(a.E*10),pot=Math.round(a.U*10),heat=a.K<1e-7&&drag?total-pot:Math.min(total-pot,Math.round(a.heat*10))
 $('revealSum').firstElementChild.textContent=distinctMoments()>=3&&!sumShown?'Toplamı göster':'Toplam'
 const vals=[pot,total-pot-heat,heat,total]
 for(const [i,key] of ['U','K','heat','E'].entries()){
  const s=i===3&&!sumShown?'?':fmt(vals[i]/10)+' J';if($(key).textContent!==s)$(key).textContent=s
 }
 for(const [i,key] of ['uBar','kBar','hBar'].entries())$(key).style.width=(total?100*vals[i]/total:0)+'%'
 $('height').textContent=fmt(a.y,2)+' m'
 $('speed').textContent=fmt(a.v,2)+' m/s'
 const span=R.apex||R.half
 $('seekLine').hidden=!span||R.stopped
 if(span){
   $('rewind').value=Math.round(1000*Math.min(1,time/span))
   $('rewind').setAttribute('aria-valuetext',fmt(Math.min(time,span),2)+' saniye')
   $('seekLine').querySelector('span').textContent=time>span?'İlk geçişe dön':fmt(time,2)+' sn · İleri geri'
 }
 return a
}
function refresh(){
 $('go').innerHTML='<svg><use href="#'+(moving?'pause':'play')+'"/></svg>'+(moving?'Duraklat':time===0?'Bırak':R.read(time).done?'Tekrar':'Sürdür')
 all('[data-seek]').forEach(b=>{const i=+b.dataset.seek;b.setAttribute('aria-pressed',!moving&&step===i);b.disabled=(i>0&&R.stopped)||(i===3&&!R.apex)})
}
function pause(){moving=false;cancelAnimationFrame(raf);refresh()}
function tick(now){
 if(!moving)return
 time+=Math.min((now-last)/1000,.08)*rates[rate];last=now
 const a=paint()
 if(a.done){pause();if(drag&&a.v>.01)flash('Model süresi doldu. Son hesaplanan anı görüyorsun.');if(!drag&&R.edge)flash('Top tepeye yaklaştıkça yavaşlar. Başlangıcı biraz yükselt.');return}
 raf=requestAnimationFrame(tick)
}
function go(){
 if(moving){pause();return}
 if(R.stopped){flash(R.h0<.01?'En altta duruyor. Topu biraz yükselt.':'Tam tepede dengede. Topu biraz yana kaydır.');return}
 if(R.read(time).done)time=0
 last=performance.now();step=-1;hint=false;moving=true;paint();refresh();raf=requestAnimationFrame(tick)
}
function prepare(){
 moving=false;cancelAnimationFrame(raf);time=0;step=0
 const same=[mode,rise,start,id].join('/')
 if(same!==trackKey){trackKey=same;marks={}}
 R=Energy.run(T,start,mass[id],drag&&!dragging)
 $('release').value=R.h0;$('meters').textContent=fmt(R.h0,2)+' m'
 $('drag').setAttribute('aria-pressed',drag);$('thermal').hidden=!drag
 $('hill').textContent=fmt(rise)+' m';$('less').disabled=rise<=1;$('more').disabled=rise>=4
 $('kg').textContent=fmt(mass[id])+' kg'
 $('chosen').src=$('ball').src=balls[id]+'.webp'
 $('peak').hidden=mode!==1
 all('[data-mode]').forEach((b,i)=>b.setAttribute('aria-pressed',mode===i))
 refresh();paint()
}
function switchTo(m,y=R.h0){
 mode=m;T=Energy.track(mode,rise);start=-T.outer(y);hint=false;prepare();layout()
}
all('[data-mode]').forEach((b,i)=>b.onclick=()=>switchTo(i))
for(const [key,n] of [['less',-.5],['more',.5]])$(key).onclick=()=>{rise=clamp(rise+n,1,4);switchTo(1)}
$('release').oninput=e=>{hint=false;start=(Math.sign(start)||-1)*T.outer(+e.target.value);prepare()}
$('drag').onclick=()=>{drag=!drag;prepare();flash(Object.keys(marks).length?'İlk dönüş izi kaldı. Aynı yükseklikten tekrar bırak.':drag?'Sürtünme açık. İlk dönüşü izle.':'Sürtünme kapalı. Aynı noktadan yeniden bırak.')}
$('rewind').oninput=e=>{pause();hint=false;step=-1;time=(R.apex||R.half)*Number(e.target.value)/1000;paint();refresh()}
$('go').onclick=go
$('slow').onclick=()=>{rate=(rate+1)%rates.length;$('slow').textContent=fmt(rates[rate],2)+'×'}
$('reset').onclick=()=>{sumShown=false;marks={};rise=2;id=1;drag=false;rate=0;$('slow').textContent='1×';flash('');switchTo(mode,4);hint=true;paint()}
all('[data-seek]').forEach(b=>b.onclick=()=>{
 const i=+b.dataset.seek;step=i;pause();hint=false;time=[0,R.down,R.low,R.apex,R.up][i];paint();refresh()
})
function place(e){
 const rect=field.getBoundingClientRect(),x=e.clientX-rect.left-cx,y=e.clientY-rect.top-Y(5)
 let q=mode===2?5*Math.atan2(x,Math.max(0,y)):x/sx
 start=clamp(q,-T.limit,T.limit)
 prepare()
}
field.onpointerdown=e=>{
 if(e.target.closest('button,#peak')||pointer!==null||e.button!==0)return
 pointer=e.pointerId;field.setPointerCapture(pointer);hint=false;dragging=true;flash('')
 place(e)
}
field.onpointermove=e=>{if(e.pointerId===pointer)place(e)}
field.onpointerup=e=>{if(e.pointerId!==pointer)return;pointer=null;dragging=false;place(e);go()}
field.onlostpointercapture=()=>{if(pointer!==null){dragging=false;pointer=null;prepare()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})

function openBox(title,html){
 pause();document.querySelector('h2').textContent=title;$('body').innerHTML=html;D.showModal();D.scrollTop=0
}
$('close').onclick=()=>D.close()
D.onclick=e=>{const b=D.getBoundingClientRect();if(e.target===D&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))D.close()}
$('masses').onclick=()=>{
 openBox('Top seç','<p>Dış boyutları aynı. İçlerindeki dolgu miktarı farklı. Aynı noktadan bırakınca hangisi daha hızlı iner?</p><div class="options">'+balls.map((b,i)=>'<button class="option" aria-pressed="'+(i===id)+'"><img src="'+b+'.webp" alt="">'+fmt(mass[i])+' kg</button>').join('')+'</div>')
 all('.option').forEach((b,i)=>b.onclick=()=>{id=i;D.close();prepare()})
}
$('help').onclick=()=>openBox('Enerji Pisti',$('instructions').innerHTML)
$('save').onclick=()=>{
 pause()
 const t=R.repeat?time%(2*R.half):time
 if(saved.some(o=>o.mode===mode&&(mode!==1||o.rise===rise)&&o.id===id&&o.start===start&&!!o.drag===!!drag&&Math.round(o.t*1000)===Math.round(t*1000)))return flash('Bu an zaten defterinde. Başka bir an seç.')
 saved.unshift({mode,rise,start,id,drag,t,step})
 saved=saved.slice(0,24);persist();paint();flash('Ölçüm defterine eklendi.')
}
function recall(s){
 mode=s.mode;rise=s.rise;id=s.id;drag=s.drag;T=Energy.track(mode,rise)
 start=s.start;hint=false;prepare();time=s.t;step=s.step;layout();refresh();D.close()
}
$('bookBtn').onclick=()=>{
 const rows=saved.map((s,i)=>{
  const tt=Energy.track(s.mode,s.rise),r=Energy.run(tt,s.start,mass[s.id],s.drag),z=r.read(s.t)
  const u=Math.round(z.U*10),e=Math.round(z.E*10),d=z.K<1e-7&&s.drag?e-u:Math.min(e-u,Math.round(z.heat*10))
  const title=['Başlangıç','İniş','En alt','Dönüş','Çıkış'][s.step]||'Anlık'
  return '<tr><td><button class="record" style="display:block;width:auto">'+title+' · Başlangıç '+fmt(r.h0,2)+' m'+(s.mode===1?' · Tepe '+fmt(s.rise)+' m':'')+' · '+names[s.mode]+' · '+fmt(mass[s.id])+' kg'+(s.drag?' · sürtünmeli':'')+'</button></td>'+[fmt(z.y,2),fmt(z.v,2),fmt(u/10),fmt((e-u-d)/10),fmt(d/10),sumShown?fmt(e/10):'?'].map(v=>'<td>'+v+'</td>').join('')+'</tr>'
 }).join('')
 openBox('Defterim','<p>İnişte ve çıkışta aynı yükseklikteki süratleri karşılaştır.</p><div style="overflow:auto"><table style="width:100%;text-align:center"><thead><tr><th>An</th><th>m</th><th>m/s</th><th>Potansiyel (J)</th><th>Kinetik (J)</th><th>Isıl (J)</th><th>Toplam (J)</th></tr></thead><tbody>'+rows+'</tbody></table></div>')
 all('.record').forEach((b,i)=>b.onclick=()=>recall(saved[i]))
}
$('count').textContent=saved.length
layout();prepare();new ResizeObserver(layout).observe(field)


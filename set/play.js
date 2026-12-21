'use strict'
const $=s=>document.getElementById(s),id=document.body.dataset.key,[bg,action,seconds,controls]=models[id],cv=$('stage'),c=cv.getContext('2d'),tau=Math.PI*2,mint='#74f0dc',gold='#ffdb86',ice='#e9f6ff',ink='#081a30',red='#ff846f'
let v=init(id),t=0,playing=false,raf=0,last=0,touch=[],active=null,observation='',seeds=[],noteKey='twin-lab-3-'+id,notes=[],storage=true,flash
try{notes=JSON.parse(localStorage.getItem(noteKey)||'[]')}catch{storage=false}
const fmt=(x,n=1)=>Number(x.toFixed(n)).toLocaleString('tr-TR',{maximumFractionDigits:n}),deg=x=>fmt(x)+' °C',pi=Math.PI,rad=a=>a*pi/180
function setFont(n){c.font='600 '+n+'px Be, system-ui';c.textAlign='center';c.textBaseline='middle'}
function txt(s,x,y,size=21,col=ice,width=1170){c.fillStyle=col;setFont(size);c.fillText(s,x,y,width)}
function box(x,y,w,h,col=ink,r=14,border=null){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fillStyle=col;c.fill();if(border){c.lineWidth=1.6;c.strokeStyle=border;c.stroke()}}
function tag(s,x,y,col=ice,size=21,mw=1100){setFont(size);let w=Math.min(c.measureText(s).width+32,mw);box(x-w/2,y-size*.89,w,size*1.78,'#08192cf2',11,'#b9e1fc44');txt(s,x,y+1,size,col,w-21)}
function line(x,y,a,b,col=ice,w=3,d=[]){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineCap='round';c.strokeStyle=col;c.lineWidth=w;c.setLineDash(d);c.stroke();c.setLineDash([])}
function arrow(x,y,a,b,col=gold,w=4){line(x,y,a,b,col,w);let z=Math.atan2(b-y,a-x);for(let u of [-.55,.55])line(a,b,a-15*Math.cos(z+u),b-15*Math.sin(z+u),col,w)}
function oval(x,y,r,h,col,edge=null,w=2){c.beginPath();c.ellipse(x,y,r,h,0,0,tau);if(col){c.fillStyle=col;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}}
function arc(x,y,r,a,b,col,w=3){c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function grad(x,y,u,z,...cols){let g=c.createLinearGradient(x,y,u,z);cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g}
function sphere(x,y,r,col){let g=c.createRadialGradient(x-r*.35,y-r*.43,1,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.3,col);g.addColorStop(.69,col);g.addColorStop(1,'#102438');oval(x,y,r,r,g)}
function halo(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');oval(x,y,r,r,g)}
function hot(x,y,w,h,fn,drag=false){touch.push({x,y,w,h,fn,drag})}
function flip(k){let a=controls[k];change(k,Array.isArray(a[1])?(v[k]+1)%a[1].length:v[k]+a[3]>a[2]?a[1]:v[k]+a[3])}
function desc(k){let a=controls[k];return Array.isArray(a[1])?a[1][v[k]]:fmt(v[k])+' '+a[5]}
function stop(){cancelAnimationFrame(raf);playing=false}
function change(k,val){let a=controls[k];if(!Array.isArray(a[1]))val=clip(a[1]+Math.round((val-a[1])/a[3])*a[3],a[1],a[2]);if(v[k]===val)return;stop()
 let next=0
 if(k==='cold'&&t>0){
 const simple=id==='buz',before=curve(v,simple),energy=before.start+t*(before.end-before.start)
 if(simple)v.m=val?2:0
 const after=curve({...v,cold:val},simple)
 next=clip((energy-after.start)/(after.end-after.start))
 }
 v[k]=val;t=next;sync();draw()}
function sync(){for(let [k,a] of Object.entries(controls)){let el=$('in'+k);el.value=v[k];if($('out'+k))$('out'+k).textContent=desc(k);el.parentNode.hidden=(id==='surtunme'&&((k==='s'&&!v.mode)||(['a','b'].includes(k)&&v.mode)))||(id==='is'&&k==='d'&&v.m===2)||(id==='mercek'&&k==='f'&&v.m===2)}$('counter').textContent=notes.length}
function say(s){clearTimeout(flash);$('toast').textContent=s;$('toast').hidden=false;flash=setTimeout(()=>$('toast').hidden=true,2350)}
function record(){let params=Object.keys(controls).filter(k=>!$('in'+k).parentNode.hidden).map(k=>controls[k][0]+' '+desc(k)).join(' · ')
 let row={v:{...v},t,seeds:[...seeds],params,observation,note:$('idea').value}; notes.unshift(row);persist();sync();draw();say(storage?'Ölçüm defterine eklendi':'Ölçüm bu oturum için kaydedildi')}
function persist(){try{localStorage.setItem(noteKey,JSON.stringify(notes))}catch{storage=false}}
function show(k){stop();draw();let book=k==='book';$('guide').hidden=book;$('book').hidden=!book;let list=$('list');list.replaceChildren()
 if(book)for(let [i,o] of notes.entries()){let a=document.createElement('article');for(let [tag,s] of [['b','Deneme '+(notes.length-i)],['p',o.params],['p',o.observation],['p',o.note]]){if(!s)continue;let p=document.createElement(tag);p.textContent=s;a.append(p)}
 let b=document.createElement('button');b.textContent='Düzeneği geri getir';b.onclick=()=>{v={...o.v};t=o.t;seeds=o.seeds;$('idea').value=o.note;sync();draw();$('modal').close()};a.append(b);list.append(a)}
 $('empty').hidden=!!notes.length;$('modal').showModal()}
function animationSeconds(){
 if(id==='buz'||id==='hal')return Math.max(.2,curve(v,id==='buz').total/90)
 if(id==='sogurma')return v.t/2
 if(id==='surtunme'&&!v.mode)return v.v/.75
 return seconds
}
function tick(now){if(!playing)return;t=clip(t+Math.min(150,now-last)/1000/animationSeconds());last=now;if(t>=1)stop();draw();if(playing)raf=requestAnimationFrame(tick)}
function start(){if(!action)return;if(id==='buz'&&!curve(v,true).total){say('Bu sıcaklıkta ısı akışını ters çevir.');return}if(playing){stop();draw();return}if(t>=1)t=0;if(id==='bezelye'&&t===0)seeds=group(v);playing=true;last=performance.now();raf=requestAnimationFrame(tick);draw()}
function setup(){for(let [k,a] of Object.entries(controls)){
 let l=document.createElement('label'),h=document.createElement('span'),isList=Array.isArray(a[1]);h.textContent=a[0];l.append(h)
 let el=document.createElement(isList?'select':'input');el.setAttribute('aria-label',a[0]);el.id='in'+k
 if(isList)a[1].forEach((s,j)=>el.add(new Option(s,j)));else {el.type='range';el.min=a[1];el.max=a[2];el.step=a[3];let out=document.createElement('output');out.id='out'+k;h.append(out)}
 el.oninput=()=>change(k,+el.value);l.append(el);$('controls').append(l)}
 $('go').hidden=!action;$('go').onclick=start;$('save').onclick=record;$('open').onclick=()=>show('book');$('help').onclick=()=>show('guide');$('reset').onclick=()=>{stop();v=init(id);t=0;seeds=[];$('idea').value='';sync();draw();say('Düzenek sıfırlandı. Defterin duruyor.')}
 $('scrub').oninput=e=>{stop();if(!seeds.length&&id==='bezelye')seeds=group(v);t=+e.target.value/1000;draw()}
 $('timeline').hidden=!action||seconds<3
 $('write').onclick=()=>{record();$('modal').close()};$('close').onclick=()=>$('modal').close()
 let pt=e=>{let r=cv.getBoundingClientRect();return [(e.clientX-r.left)*1200/r.width,(e.clientY-r.top)*480/r.height]}
 const hit=([x,y])=>touch.slice().reverse().find(a=>x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h)
 cv.onpointerdown=e=>{active=hit(pt(e));if(active){cv.setPointerCapture(e.pointerId);active.fn(...pt(e))}}
 cv.onpointermove=e=>{if(active?.drag)active.fn(...pt(e));let a=hit(pt(e));cv.style.cursor=a?a.drag?'grab':'pointer':'default'}
 cv.onlostpointercapture=cv.onpointercancel=cv.onpointerup=()=>active=null
 function resize(){let w=Math.min($('scene').clientWidth,$('scene').clientHeight*2.5);cv.style.width=w+'px';cv.style.height=w*.4+'px';let scale=clip(w*devicePixelRatio/1200,1,2);cv.width=1200*scale;cv.height=480*scale;c.setTransform(scale,0,0,scale,0,0);draw()}
 $('scene').style.backgroundImage='url(../set/'+bg+'.webp)';sync();new ResizeObserver(resize).observe($('scene'));document.fonts.ready.then(resize);resize()
}
const pics={}
function asset(key,x,y,w,h){if(!pics[key]){let a=pics[key]=new Image();a.onload=draw;a.src='../set/'+key+'.webp'}let a=pics[key];if(a.naturalWidth){let z=Math.min(w/a.naturalWidth,h/a.naturalHeight);c.drawImage(a,x-a.naturalWidth*z/2,y-a.naturalHeight*z/2,a.naturalWidth*z,a.naturalHeight*z)}}
function draw(){c.clearRect(0,0,1200,480);touch=[];c.save();observation=scenes[id]();c.restore();$('readout').textContent=observation;$('go').textContent=playing?'Duraklat':t>=1?'Yeniden':t?'Devam':action;$('scrub').value=t*1000}

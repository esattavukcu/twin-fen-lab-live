;(()=>{
 if(window.name!=='twin-demo-118'||parent===window||!new URLSearchParams(location.search).has('walk'))return
 // Isolated in-memory state, even if a pupil is in the middle of a comparison.
 function store(){
  const map=new Map()
  return {getItem:key=>map.get(String(key))??null,setItem:(k,v)=>map.set(String(k),String(v)),removeItem:k=>map.delete(String(k)),clear:()=>map.clear(),key:n=>Array.from(map.keys())[n]??null,get length(){return map.size}}
 }
 for(const k of ['localStorage','sessionStorage'])Object.defineProperty(window,k,{value:store()})
 for(const k of ['AudioContext','webkitAudioContext'])if(window[k]){
  const Original=window[k]
  window[k]=class extends Original{
   constructor(...params){super(...params);const silent=this.createGain();silent.gain.value=0;silent.connect(super.destination);Object.defineProperty(this,'destination',{value:silent})}
  }
 }
 // Virtual frames and timeouts advance only while the movie plays.
 let now=0,serial=0,running=true,loaded=false
 const handlers=new Map(),alarms=new Map(),native=window.requestAnimationFrame.bind(window)
 const start=Date.now()
 Object.defineProperty(performance,'now',{value:()=>now})
 Date.now=()=>start+Math.floor(now)
 window.requestAnimationFrame=fn=>{handlers.set(++serial,fn);return serial}
 window.cancelAnimationFrame=n=>handlers.delete(n)
 const alarm=period=>(fn,delay=0,...args)=>{
  const delta=Math.max(1,+delay||0)
  alarms.set(++serial,{fn,args,ms:now+delta,period:period?delta:0});return serial
 }
 window.setTimeout=alarm(false);window.setInterval=alarm(true)
 window.clearTimeout=window.clearInterval=n=>alarms.delete(n)
 function frame(dt){
  now+=dt
  for(const [id,a] of [...alarms])if(alarms.has(id)&&a.ms<=now){
   if(a.period)a.ms+=a.period;else alarms.delete(id)
   try{a.fn(...a.args)}catch(e){console.warn(e)}
  }
  for(const [id,fn] of [...handlers])if(handlers.delete(id)){try{fn(now)}catch(e){console.warn(e)}}
 }
 const notify=(op,extra={})=>parent.postMessage({twin118:op,...extra},location.protocol==='file:'?'*':location.origin)
 let steps=[],at=0,duration=0,move=null,previous=0,elapsed=0,waiting=0
 let cursor,halo,point=[632,320],requested=0
 function markers(){
  const root=document.querySelector('dialog[open]')||document.body
  if(!cursor){
   const obj=document.createElement('div')
   obj.style.cssText='position:fixed;z-index:2147483600;top:0;left:0;width:0;height:0;pointer-events:none;contain:layout style'
   const sh=obj.attachShadow({mode:'open'})
   sh.innerHTML='<div style="position:absolute;left:-18px;top:-18px;width:33px;height:33px;border-radius:50%;background:#f6b90045;border:2px solid #ffe175;box-shadow:0 0 0 1px #09142577"></div><svg width="37" height="45" viewBox="0 0 37 45" style="position:absolute;top:-3px;left:-3px;filter:drop-shadow(0 2px 2px #0008)"><path d="M3 3l29 20-13 1 8 14-7 4-7-15-9 9z" fill="white" stroke="#09192d" stroke-width="3" stroke-linejoin="round"/></svg>'
   cursor=obj;halo=sh.firstElementChild
  }
  if(cursor.parentElement!==root)root.append(cursor)
 }
 function pos(x,y){markers();point=[x,y];cursor.style.transform='translate3d('+x+'px,'+y+'px,0)'}
 function spot(node,v){
  const a=node.getBoundingClientRect()
  if(v==='B')return [a.x+a.width*640/1120,a.y+a.height*180/500]
  if(node.type==='range'){
   const min=Number(node.min||0),max=Number(node.max||100)
   return [a.x+10+(a.width-20)*(Number(node.value)-min)/(max-min),a.y+a.height/2]
  }
  return [a.x+a.width/2,a.y+a.height/2]
 }
 const ease=n=>n*n*(3-2*n)
 function select(sel){
  const original=document.querySelector(sel)
  if(!original)return null
  return window.twinRail?.target(original)||original
 }
 function tap(){
  halo.animate([{transform:'scale(.9)',opacity:1},{transform:'scale(2.3)',opacity:0}],{duration:480})
 }
 function tick(ms){
  frame(ms)
  if(!loaded)return
  elapsed+=ms
  if(at>=steps.length){markers();return}
  const [sec,sel,value]=steps[at],delay=sec*1000-elapsed
  if(delay>1080)return
  if(!move){
   window.twinRail?.sync()
   const target=select(sel),r=target?.getBoundingClientRect()
   if(!target||target.disabled||!r.width||!r.height){
    if(delay<0&&waiting<1400){waiting+=ms;elapsed-=ms;return}
    if(delay<0){notify('miss',{sel});at++;waiting=0}
    return
   }
   target.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
   move={origin:point,from:spot(target,value),node:target,initial:Number(target.value),clicked:false}
  }
  const {origin,from,node,initial}=move
  const u=ease(Math.max(0,Math.min(1,(1000-delay)/860)))
  pos(origin[0]+(from[0]-origin[0])*u,origin[1]+(from[1]-origin[1])*u)
  if(delay>0)return
  const v=ease(Math.min(1,-delay/1100))
  if(!move.clicked){tap();move.clicked=true}
  if(value==='B'){
   // The same height handler used by the B card's native drag.
   const r=node.getBoundingClientRect()
   pos(r.x+r.width*640/1120,r.y+r.height*(180+70*v)/500)
   const k=Math.round(v*7)
   while((move.k||0)<k){document.getElementById('a1').click();move.k=(move.k||0)+1}
   if(v<1)return
  }else if(typeof value==='number'){
   const current=select(sel)||node
   current.value=initial+(value-initial)*v
   current.dispatchEvent(new Event('input',{bubbles:true}));pos(...spot(current,value))
   if(v<1)return
   current.dispatchEvent(new Event('change',{bubbles:true}))
  }else{
   const current=select(sel)||node
   current.click()
  }
  notify('step',{sel});move=null;waiting=0;at++
 }
 function clock(t){
  const dt=previous?Math.min(70,t-previous):16;previous=t
  if(!loaded)frame(dt)
  else if(requested>elapsed+1){
   for(let j=0;j<12&&requested>elapsed+1;j++)tick(Math.min(40,requested-elapsed))
  }else if(running&&elapsed<duration)tick(dt)
  if(loaded){
   if(elapsed>=duration){notify('ended');return}
   if(running||requested>elapsed)notify('progress',{ms:elapsed})
  }
  native(clock)
 }
 addEventListener('message',e=>{
  if(e.source!==parent||!e.data?.twin118)return
  const a=e.data
  if(a.twin118==='start'&&!loaded&&Array.isArray(a.steps)){
   steps=a.steps;duration=a.duration;running=a.running;requested=a.seek||0
   pos(innerWidth*.49,innerHeight*.4);loaded=true;notify('ready')
  }else if(a.twin118==='play'){
   running=a.running
   for(const anim of document.getAnimations())running?anim.play():anim.pause()
  }else if(a.twin118==='seek')requested=a.seek
 })
 native(clock)
})()

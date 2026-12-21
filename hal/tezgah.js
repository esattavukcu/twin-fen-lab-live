'use strict'
let docked=false, connected=false
function installed(){return docked&&connected}
function setKit(on,probe){
 docked=on;connected=probe
 $('desk').classList.toggle('on',on);$('desk').classList.toggle('attached',probe)
 $('probe').setAttribute('aria-pressed',probe);$('vessel').setAttribute('aria-pressed',on)
 if(!installed()&&running)pause()
 paint()
 note(!on?'Beheri tablaya sürükle.':!probe?'Termometreyi behere götür.':'Hazırsın. Isıtırken termometreyi izle.')
}
function interactions(){
 const scene=$('desk'),cup=$('vessel'),plate=$('platform'),probe=$('probe')
 function drawer(open){$('chart').hidden=!open;pressed($('toggle'),open);scene.parentElement.classList.toggle('split',open);plot()}
 $('toggle').onclick=()=>drawer($('chart').hidden)
 $('dismiss').onclick=()=>drawer(false)
 plate.onclick=()=>{if(!docked){remember();setKit(true,connected)}else if(!connected)note('Termometreyi behere götür.');else $('go').click()}
 function handle(el,target){
  let grab=null,skip=false
  const isCup=el===cup
  const change=value=>{
   remember()
   if(isCup)setKit(value,connected);else setKit(docked,value)
  }
  el.onclick=e=>{if(skip&&e.detail){skip=false;return}change(isCup?!docked:!connected)}
  el.onpointerdown=e=>{
   if(e.button!==0||grab)return
   skip=false;const r=el.getBoundingClientRect()
   grab={id:e.pointerId,x:e.clientX,y:e.clientY,r}
   el.setPointerCapture(e.pointerId)
  }
  el.onpointermove=e=>{
   if(e.pointerId!==grab?.id)return
   const x=e.clientX-grab.x,y=e.clientY-grab.y
   if(!skip&&Math.hypot(x,y)<5)return
   if(!skip&&running)pause()
   skip=true;el.classList.add('carried')
   el.style.translate=x+'px '+y+'px'
   if(isCup&&connected){probe.style.translate=el.style.translate;probe.classList.add('carried')}
   target.classList.add('aim')
  }
  el.onpointerup=el.onlostpointercapture=el.onpointercancel=e=>{
   if(e.pointerId!==grab?.id)return
   grab=null
   if(!skip)return
   const r=target.getBoundingClientRect(),a=el.getBoundingClientRect(),x=e.clientX
   const above=(x>=r.left-25&&x<=r.right+25)||(Math.abs((a.left+a.right-r.left-r.right)/2)<r.width*.49)
   target.classList.remove('aim')
   for(const item of [el,probe]){item.style.translate='';item.classList.remove('carried')}
   if(e.type==='pointerup')change(above)
  }
 }
 handle(cup,plate);handle(probe,cup)
}
document.addEventListener('DOMContentLoaded',interactions)

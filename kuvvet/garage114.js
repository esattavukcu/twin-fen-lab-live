'use strict'
// Garage edits stay local until the child returns to the track.
const vehicleName=o=>o.vehicle==='truck'?'Kamyonet':'Otomobil'
const vehicleImage=o=>o.vehicle==='truck'?'truck.webp':'cart.webp'
const loadImage=m=>m===2?'wood.webp':'case.webp'
const loadName=m=>m===2?'Ahşap kasa':'Metal sandık'
const chassis=({vehicle='car',cargo=[]})=>({vehicle,cargo:cargo.slice()})
const sameCar=(x,y)=>vehicleName(x)===vehicleName(y)&&String(x.cargo||[])===String(y.cargo||[])
const description=o=>vehicleName(o)+' · '+Track.massOf(o)+' kg'
const loadInfo=o=>o.cargo?.length?o.cargo.map(m=>loadName(m)+' ('+m+' kg)').join(' + '):'Yüksüz'
function showVehicle(){
 const truck=s.vehicle==='truck',cart=$('cart'),frame=cart.querySelector('.frame')
 cart.classList.toggle('truck',truck)
 if(frame.getAttribute('src')!==vehicleImage(s))frame.src=vehicleImage(s)
 frame.alt=vehicleName(s)
 cart.setAttribute('aria-label',description(s)+'. '+loadInfo(s))
 assign('weight',Track.massOf(s)+' kg')
 $('garage').setAttribute('aria-label','Yükler · Garajı aç · '+description(s))
 $('garage').disabled=playing
 for(const btn of document.querySelectorAll('[data-fleet]')){
  btn.disabled=playing
  btn.setAttribute('aria-pressed',String(btn.dataset.fleet===s.vehicle))
 }
 const signature=String(s.cargo||[])
 if($('payload').dataset.loads!==signature){
  $('payload').dataset.loads=signature
  $('payload').innerHTML=(s.cargo||[]).map((m,i)=>'<img class="box slot'+i+'" src="'+loadImage(m)+'" draggable="false" alt="'+loadName(m)+'">').join('')
 }
}
function openGarage(){
 if(playing)return
 const draft=chassis(s)
 sheet('Garaj',$('workbench').innerHTML)
 const bay=$('bay'),buttons=Array.from($('inner').querySelectorAll('[data-add]'))
 function paint(){
  const truck=draft.vehicle==='truck',full=draft.cargo.length===2
  for(const el of $('inner').querySelectorAll('[data-vehicle]')){
   el.setAttribute('aria-pressed',String(el.dataset.vehicle===draft.vehicle))
   el.onclick=()=>{
    if(el.dataset.vehicle===draft.vehicle)return
    draft.vehicle=el.dataset.vehicle;draft.cargo=[];paint()
   }
  }
  $('parked').src=vehicleImage(draft)
  $('parked').alt=vehicleName(draft)
  assign('total','Toplam '+Track.massOf(draft)+' kg')
  assign('hint',!truck?'Yük seçersen kamyonete geçersin. Dokun veya yükü araca sürükle.':full?'Kamyonet dolu. İndirmek istediğin yüke dokun.':draft.cargo.length?'Bir yük daha ekle veya indirmek için yüke dokun.':'Yüke dokun veya yükü kamyonete sürükle.')
  buttons.forEach(el=>el.disabled=full)
  const slots=$('slots');slots.replaceChildren()
  if(truck)for(let i=0;i<2;i++){
   const m=draft.cargo[i],el=document.createElement(m?'button':'span')
   el.className='box slot'+i
   if(m){
    el.setAttribute('aria-label',loadName(m)+' · '+m+' kg indir')
    el.innerHTML='<img draggable="false" alt="" src="'+loadImage(m)+'">'
    el.onclick=()=>{draft.cargo.splice(i,1);paint();buttons[m===2?0:1].focus({preventScroll:true})}
   }else{el.textContent='+';el.setAttribute('aria-hidden','true')}
   slots.append(el)
  }
 }
 function add(m){
  if(draft.cargo.length===2)return
  draft.vehicle='truck';draft.cargo.push(m);paint()
  if(draft.cargo.length===2)$('drive').focus({preventScroll:true})
 }
 let drag=null
 function clean(){
  if(!drag)return
  drag.photo?.remove();bay.classList.remove('over');drag=null
 }
 function inside(e){
  const r=bay.getBoundingClientRect()
  return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom
 }
 for(const el of buttons){
  const m=Number(el.dataset.add)
  let moved=false
  el.onclick=e=>{if(!moved||e.detail===0)add(m);moved=false}
  el.onpointerdown=e=>{
   if(drag||!e.isPrimary||e.button)return
   moved=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY}
   el.setPointerCapture(e.pointerId)
  }
  el.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return
   if(!moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return
   if(!moved){
    moved=true;drag.photo=el.querySelector('img').cloneNode()
    drag.photo.className='carried';$('sheet').append(drag.photo)
   }
   drag.photo.style.left=e.clientX+'px';drag.photo.style.top=e.clientY+'px'
   bay.classList.toggle('over',inside(e))
  }
  el.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return
   const drop=moved&&inside(e)
   clean();if(drop)add(m)
  }
  el.onlostpointercapture=el.onpointercancel=e=>{if(drag?.id===e.pointerId)clean()}
 }
 $('sheet').addEventListener('close',clean,{once:true})
 $('drive').onclick=()=>{
  if(!sameCar(s,draft)){resetTime();Object.assign(s,chassis(draft))}
  $('sheet').close();sync()
 }
 paint()
}

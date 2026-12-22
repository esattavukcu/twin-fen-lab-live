
'use strict'
;(()=>{
 const box=g('builder'),pool=g('pool'),beds=g('beds')
 let atoms=[],slots=[],picked=null
 function draw(note){
  const free=atoms.filter(x=>!slots.includes(x))
  txt('audit',note||(picked!=null?'Boş bir yere veya değiştirmek istediğin boncuğa dokun.':!free.length?'İki gruptaki atomları karşılaştır. İki boncuğa sırayla dokunarak yerlerini değiştirebilirsin.':'Bir boncuğa, sonra alttaki + işaretine dokun. Sürükleyerek de taşıyabilirsin.'))
  const piece=(v,i)=>{
   const b=el('button')
   b.className='bead '+(!v?'socket':v>0?'white':'red')
   b.textContent=v?(v>0?'H':'O')+Math.abs(v):'+'
   b.setAttribute('aria-label',v?(v>0?'Hidrojen ':'Oksijen ')+Math.abs(v)+(i===null?' tepside':' grup '+(1+Math.floor(i/3))):'Boş yer '+(i+1))
   b.setAttribute('aria-pressed',v!==null&&picked===v)
   b.onclick=()=>{
    if(v===picked&&v!==null){if(i!==null)slots[i]=null;picked=null}
    else if(picked!==null&&i!==null)place(picked,i)
    else picked=v
    draw()
    if(picked!==null)box.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true})
   }
   if(v!==null)b.onpointerdown=e=>{
    const sx=e.clientX,sy=e.clientY
    b.setPointerCapture(e.pointerId)
    b.onpointermove=p=>{b.style.translate=(p.clientX-sx)+'px '+(p.clientY-sy)+'px';b.style.zIndex='3'}
    b.onpointercancel=()=>draw()
    b.onpointerup=p=>{
     b.style.translate='';b.onpointermove=null
     if(Math.hypot(p.clientX-sx,p.clientY-sy)<9)return
     b.style.pointerEvents='none'
     const target=document.elementFromPoint(p.clientX,p.clientY)?.closest('button[data-slot],#pool')
     if(target?.dataset.slot!==undefined)place(v,+target.dataset.slot)
     else if(target===pool&&i!==null)slots[i]=null
     picked=null;draw()
    }
   }
   if(i!==null)b.dataset.slot=i
   return b
  }
  pool.replaceChildren(...free.map(v=>piece(v,null)))
  if(!free.length)pool.textContent='Altı atomun da bir yeri var.'
  beds.replaceChildren()
  for(let i=0;i<2;i++){
   const group=el('div')
   group.className='cluster'
   for(let j=0;j<3;j++)group.append(piece(slots[i*3+j],i*3+j))
   beds.append(group)
  }
 }
 function place(v,i){let src=slots.indexOf(v);if(src!==-1)slots[src]=slots[i];slots[i]=v;picked=null}
 g('action').onclick=()=>{
  if(mode)return mix()
  const available=Boncuk.scan(groups)
  if(available.white<2||available.red<1)return txt('hint','Kalan çiftler yetmiyor. Başlangıç miktarlarını değiştir veya son grubu geri al.')
  if(chosen.length!==3)return txt('hint',chosen.length? (3-chosen.length)+' çift daha seç.':'Önce tezgâhtan üç çift seç.')
  atoms=chosen.flatMap(i=>groups[i])
  txt('original','Önce   '+chosen.map(i=>groups[i].map(v=>(v>0?'H':'O')+Math.abs(v)).join('–')).join('   ·   '))
  if(atoms.filter(v=>v<0).length!==2)return txt('hint','İki su molekülü için dört hidrojen ve iki oksijen gerekli. Bir çifte tekrar dokunup seçimini değiştir.')
  g('unpick').onclick();box.showModal()
 }
 g('unpick').onclick=()=>{slots=Array(6).fill(null);picked=null;draw()}
 g('commit').onclick=()=>{
  if(slots.includes(null))return draw('Henüz bütün atomları kullanmadın. Tepsiyi kontrol et.')
  const made=[slots.slice(0,3),slots.slice(3)]
  if(!atoms.every(v=>slots.includes(v)))return draw('Her atomu yalnızca bir kez kullan. Boncukları geri alıp tekrar dene.')
  if(made.some(m=>m.filter(x=>x<0).length!==1))return draw('İki gruptaki oksijen sayılarına bak. Hangi iki boncuğun yerini değiştirirsin?')
  past.push(groups);groups=[...made.map(m=>m.sort((a,b)=>a-b)),...groups.filter((_,i)=>!chosen.includes(i))]
  chosen=[];tracking=true;box.close();redraw('İki su molekülü kurdun. Atom sayıları aynı, bağlar değişti. Çift ekleyip yeniden dene.')
 }
 g('bench').onclick=()=>{chosen=[];box.close();redraw()}
 box.oncancel=()=>{chosen=[];redraw()}
 g('startSix').onclick=()=>{
  tracking=true;fresh(2,1);chosen=[0,1,2];redraw('Bu altı atomla iki su molekülü kurabilir misin?')
 }
 g('startSix').onclick()
})()

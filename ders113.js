;(()=>{
 const root=document.documentElement, id=root.dataset.lesson
 const el=n=>document.getElementById(n),bar=el('labBar'),full=el('labFull')
 let host
 try{if(parent!==window&&parent.sadeHost)host=parent.sadeHost}catch{}
 el('labHome').onclick=()=>{
  if(host)parent.location.hash='simulasyonlar'
  else location.assign('../index.html#simulasyonlar')
 }
 full.onclick=async()=>{
  if(host)return host.full()
  try{
   if(document.fullscreenElement)await document.exitFullscreen()
   else await root.requestFullscreen()
  }catch{full.title='Tarayıcının tam ekran seçeneğini kullan'}
 }
 const refresh=()=>{
  const on=!!(host?parent.document.fullscreenElement:document.fullscreenElement)
  full.title=on?'Tam ekrandan çık':'Tam ekran'
  full.setAttribute('aria-label',full.title)
  full.querySelector('path').setAttribute('d',on?'M9 3v6H3m12-6v6h6M9 21v-6H3m12 0h-6v6':'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5')
 }
 ;(host?parent.document:document).addEventListener('fullscreenchange',refresh)
 window.addEventListener('pagehide',()=>{(host?parent.document:document).removeEventListener('fullscreenchange',refresh)})
 refresh()
 // Aynı arka planı sahne araçlarının arkasına da uzat.
 const scene=document.querySelector(({kuvvet:'.scene',hal:'#desk',lamba:'#wood',tutulma:'#space'})[id])
 if(id!=='tutulma'&&scene){
  const bg=id==='lamba'?getComputedStyle(scene,'::before').backgroundImage:getComputedStyle(scene).backgroundImage
  const file=bg.match(/url\([^)]+\)/)?.[0]
  if(file){
   bar.style.setProperty('--surface',file)
   const fit=()=>{
    const h=scene.offsetHeight,w=scene.offsetWidth,t=bar.offsetHeight
    if(!h||!w)return
    if(id==='lamba'){
     scene.style.setProperty('--bar-height',t+'px')
     bar.style.setProperty('--surface-size',w+'px '+(h+t)*1.24+'px')
    }else{
     bar.style.setProperty('--surface-size',w+'px '+(h+t)+'px')
     bar.style.setProperty('--surface-pos','left top')
     bar.style.backgroundColor='#102137'
     scene.style.backgroundSize=w+'px '+(h+t)+'px'
     scene.style.backgroundPosition='left -'+t+'px'
    }
   }
   fit()
   if(window.ResizeObserver){const ro=new ResizeObserver(fit);ro.observe(bar);ro.observe(scene)}
   window.addEventListener('resize',fit)
  }
 }
 // Parlaklık Masası kendi efektlerini kullanır. Diğerlerinde ana işlemlere kısa dokunma sesi.
 const audio=el('labSound')
 if(audio){
  let ctx,on=false
  const clickSound=(pitch=520)=>{
   if(!on)return
   try{
    if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)()
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
    const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
    o.frequency.setValueAtTime(pitch,t);o.frequency.exponentialRampToValueAtTime(pitch*.45,t+.065)
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.08,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+.085)
    o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.09)
   }catch{}
  }
  audio.onclick=()=>{
   on=!on;audio.setAttribute('aria-pressed',String(on))
   audio.title=on?'Sesi kapat':'Sesi aç';audio.setAttribute('aria-label',audio.title)
   audio.querySelector('path').setAttribute('d','M3 9h4l5-5v16l-5-5H3z'+(on?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6'))
   clickSound()
  }
  document.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(b&&!b.disabled&&b!==audio&&b!==full&&b!==el('labHome'))clickSound(b.matches('#go,#run,#align,#save')?340:610)
  })
 }
})()

;(()=>{
 const dialog=document.createElement('dialog')
 dialog.id='demo118';dialog.setAttribute('aria-label','Nasıl kullanılır?')
 const css=document.createElement('style')
 css.textContent='#demo118{padding:0;margin:auto;color:#eff8ff;background:#081625;border:1px solid #33465e;border-radius:16px;box-sizing:border-box;width:min(96vw,154vh,154dvh,1520px);max-width:96vw;max-height:99dvh;overflow:hidden;box-shadow:0 24px 95px #0009}#demo118::backdrop{background:#010716d9;backdrop-filter:blur(4px)}#demo118 .view118{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;background:#091425;cursor:pointer}#demo118 .view118 :is(video,iframe){display:block;position:absolute;inset:0;border:0;pointer-events:none;transform-origin:0 0;max-width:none;max-height:none}#demo118 video{width:100%;height:100%;object-fit:contain}#demo118 .keys118{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:0 6px;min-height:48px}#demo118 button{display:grid;place-items:center;padding:0;margin:0;width:48px;height:48px;border:0;border-radius:10px;color:#f3faff;background:#0b1a30}#demo118 button:hover{background:#25405b;color:#8eecde}#demo118 input{flex:1;min-width:12px;min-height:36px;cursor:pointer;accent-color:#74eadd}#demo118 svg{width:23px;height:23px}#demo118 #again118{position:absolute;top:43%;left:calc(50% - 24px);font-size:25px}#demo118 [hidden]{display:none!important}#demo118 :focus-visible{outline:3px solid #7ff1df;outline-offset:-3px}@media(max-height:480px){#demo118{width:calc((96vh - 52px)*16/9)}}'
 document.head.append(css)
 dialog.innerHTML='<div class="view118"></div><div class="keys118"><button aria-label="Duraklat"><svg viewBox="0 0 24 24" fill="currentColor"><path/></svg></button><input type="range" aria-label="Video konumu" min="0" max="1000" value="0"><button aria-label="Rehberi kapat" autofocus title="Kapat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><button id="again118" hidden aria-label="Yeniden dene">↻</button>'
 document.body.append(dialog)
 const [toggle,exit,retry]=dialog.querySelectorAll('button'),area=dialog.firstElementChild,seek=dialog.querySelector('input'),walk=window.twinWalk118
 let dragging=false,media=null,id='',running=false,position=0,duration=0,url=null,controller,timer
 const post=message=>media?.contentWindow?.postMessage(message,location.protocol==='file:'?'*':location.origin)
 const update=()=>{
  toggle.setAttribute('aria-label',running?'Duraklat':'Oynat')
  toggle.querySelector('path').setAttribute('d',running?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3v18l15-9z')
 }
 function drop(){
  clearTimeout(timer);controller?.abort();controller=null
  if(media?.pause)media.pause()
  media?.remove();media=null
  if(url)URL.revokeObjectURL(url);url=null
 }
 function close(){
  drop();if(dialog.open)dialog.close()
  id=''
 }
 function failed(){drop();retry.hidden=false;running=false;update();seek.disabled=toggle.disabled=true}
 function fit(){if(media?.tagName==='IFRAME')media.style.transform='scale('+area.clientWidth/1440+')'}
 new ResizeObserver(fit).observe(area)
 function start(startAt=0){
  drop();dragging=false;position=0;seek.value=0;seek.disabled=toggle.disabled=false;retry.hidden=true
  update();timer=setTimeout(failed,18000)
  if(walk[id]){
   const f=media=document.createElement('iframe')
   f.title='Kullanım gösterimi';f.name='twin-demo-118';f.tabIndex=-1;f.setAttribute('aria-hidden','true')
   f.style.width='1440px';f.style.height='810px'
   duration=(walk[id].at(-1)[0]+5)*1000
   f.onload=()=>{if(media===f)post({twin118:'start',steps:walk[id],duration,running,seek:startAt})}
   f.src='./'+id+'/index.html?v=118&walk=1'
   area.append(f);fit()
  }else{
   const film=media=document.createElement('video')
   film.muted=true;film.playsInline=true;film.autoplay=true
   film.onended=()=>{if(film===media)close()}
   film.onerror=()=>{if(film===media)failed()}
   film.onloadedmetadata=()=>{if(film===media){clearTimeout(timer);duration=film.duration*1000}}
   film.ontimeupdate=()=>{if(film===media&&duration)seek.value=1000*film.currentTime/film.duration}
   const attach=path=>{film.autoplay=running;film.src=path;if(running)film.play().catch(()=>{if(media===film){running=false;update()}})}
   area.append(film)
   const path='./rehber/'+id+'.mp4?v=118'
   if(location.protocol==='file:')attach(path)
   else{
    controller=new AbortController()
    fetch(path,{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(b=>{
     if(film===media){url=URL.createObjectURL(new Blob([b],{type:'video/mp4'}));attach(url)}
    }).catch(()=>{if(film===media)failed()})
   }
  }
 }
 function open(key,active){
  if(dialog.open||!active||!(walk[key]||['yogunluk','tutulma','kuvvet','lamba','hal'].includes(key)))return
  id=key;running=true;duration=0
  dialog.setAttribute('aria-label',active.title+' kullanım videosu');dialog.showModal();start()
 }
 addEventListener('message',e=>{
  if(!media||e.source!==media.contentWindow||!dialog.open)return
  const m=e.data
  if(m?.twin118==='progress'){position=m.ms;if(!dragging)seek.value=1000*position/duration}
  if(m?.twin118==='ready')clearTimeout(timer)
  if(m?.twin118==='ended')close()
  if(m?.twin118==='miss')console.warn('Gösterim adımı bulunamadı',id,m.sel)
 })
 toggle.onclick=area.onclick=()=>{
  if(!media)return
  running=!running
  if(media.tagName==='VIDEO'){if(running)media.play().catch(()=>{running=false;update()});else media.pause()}
  else post({twin118:'play',running})
  update()
 }
 seek.onpointerdown=()=>{dragging=true};seek.onpointerup=seek.onpointercancel=seek.onblur=()=>{dragging=false}
 seek.oninput=()=>{if(media?.tagName==='VIDEO'&&media.duration)media.currentTime=media.duration*seek.value/1000}
 seek.onchange=()=>{
  if(media?.tagName!=='IFRAME')return
  const target=duration*seek.value/1000
  if(target<position)start(target);else post({twin118:'seek',seek:target})
 }
 exit.onclick=close;dialog.onclick=e=>{if(e.target===dialog)close()}
 dialog.onclose=()=>{if(!dialog.open)drop()}
 retry.onclick=()=>{running=true;start()}
 window.twinGuide={open,close}
 // Relative files in an unzipped preview have distinct opaque origins in some browsers.
 addEventListener('message',e=>{
  const frame=document.getElementById('sim')
  if(!frame||e.source!==frame.contentWindow||e.data?.channel!=='twin-local-118')return
  if(['how','home','plan','full'].includes(e.data.action))window.sadeHost?.[e.data.action]?.()
 })
})()

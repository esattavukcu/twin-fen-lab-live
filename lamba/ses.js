
'use strict'
;(()=>{
 const btn=document.getElementById('sound'),Audio=window.AudioContext||window.webkitAudioContext
 let ctx,on=true,master
 try{on=localStorage.getItem('twin-efektler')!=='off'}catch{}
 function paint(){btn.title=!Audio?'Ses yok':on?'Sesi kapat':'Sesi aç';btn.setAttribute('aria-label',btn.title);btn.setAttribute('aria-pressed',String(on&&!!Audio));btn.disabled=!Audio}
 function arm(){
  if(!Audio||!on)return
  try{
   if(!ctx){ctx=new Audio();master=ctx.createGain();master.gain.value=.55;master.connect(ctx.destination)}
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }catch{}
 }
 function fx(...notes){
  if(!on||!Audio)return
  arm();if(!ctx||!master)return
  try{
   for(const [freq,dur,amp=.10,delay=0,last=freq,type='sine'] of notes){
    const start=ctx.currentTime+.005+delay,g=ctx.createGain()
    g.gain.setValueAtTime(.00001,start);g.gain.exponentialRampToValueAtTime(amp,start+Math.min(.009,dur/5));g.gain.exponentialRampToValueAtTime(.00001,start+dur)
    let o
    if(type==='noise'){
     const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*dur),ctx.sampleRate),arr=b.getChannelData(0)
     for(let j=0;j<arr.length;j++)arr[j]=Math.random()*2-1
     o=ctx.createBufferSource();o.buffer=b
     const f=ctx.createBiquadFilter();f.type='bandpass';f.Q.value=.9;f.frequency.setValueAtTime(freq,start);f.frequency.exponentialRampToValueAtTime(last,start+dur)
     o.connect(f);f.connect(g)
    }else{
     o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(freq,start);o.frequency.exponentialRampToValueAtTime(last,start+dur);o.connect(g)
    }
    g.connect(master);o.start(start);o.stop(start+dur+.01)
   }
  }catch{}
 }
 window.temas=fx
 btn.onclick=()=>{on=!on;if(master)master.gain.value=on?.55:0;paint();try{localStorage.setItem('twin-efektler',on?'on':'off')}catch{}if(on)fx([1120,.09,.07],[880,.07,.035,.03])}
 document.addEventListener('pointerdown',arm,{passive:true})
 paint()
})()

;(()=>{
 const click=[2500,.036,.24,0,450,'noise'],tap=[450,.081,.15,0,128,'triangle']
 const bank={
  switch:[click,tap,[1250,.044,.11,.039,320,'noise']],
  cell:[[680,.122,.115,0,208,'triangle'],[3210,.047,.18,.039,680,'noise'],[1640,.12,.035,.045]],
  uncell:[[1620,.076,.089,0,2310,'noise'],[675,.059,.125,.03,129,'triangle']],
  lamp:[[1400,.13,.105,0,600,'noise'],[750,.086,.09,.053,2040,'noise'],[2310,.21,.046,.095],[3260,.12,.026,.095]],
  glass:[[2250,.17,.05],[3450,.094,.035],[560,.096,.108,.025,1150,'noise']],
  book:[[585,.24,.10,0,3210,'noise'],[2610,.36,.085,.13,510,'noise'],[235,.091,.085,.238,103]],
  trace:[[1100,.08,.1,0,250,'noise'],[3100,.06,.11,.055,750,'noise'],tap],
  match:[[523,.24,.081],[659,.23,.065,.115],[784,.46,.073,.224]],
  ready:[[620,.09,.06,0,790]], done:[[833,.13,.09],[1250,.19,.065,.10]]
 }
 window.ses=k=>{if(bank[k])window.temas(...bank[k])}
})()

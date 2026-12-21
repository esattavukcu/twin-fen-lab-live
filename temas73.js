
'use strict'
;(()=>{
 const btn=document.getElementById('audio73'),Audio=window.AudioContext||window.webkitAudioContext
 let ctx,on=true,master
 try{on=localStorage.getItem('twin-efektler')!=='off'}catch{}
 function paint(){btn.textContent=!Audio?'Ses yok':on?'Ses açık':'Ses kapalı';btn.setAttribute('aria-pressed',String(on&&!!Audio));btn.disabled=!Audio}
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
